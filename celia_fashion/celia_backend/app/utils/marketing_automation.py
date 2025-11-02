"""
نظام أتمتة التسويق - CELIA FASHION
Marketing Automation System مع Email, Push Notifications, والتقسيم الذكي
"""

import logging
import re
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, and_, or_
import json

from ..models import User, Product, Order, OrderItem
from ..models.marketing import (
    MarketingCampaign, Notification, AutomationRule, 
    PromotionalOffer, CustomerJourney, UserSegment,
    CampaignStatus, NotificationStatus
)

logger = logging.getLogger(__name__)


class MarketingAutomationEngine:
    """محرك أتمتة التسويق"""
    
    def __init__(self, db: Session):
        """تهيئة محرك الأتمتة"""
        self.db = db
    
    def create_campaign(
        self,
        campaign_name: str,
        campaign_type: str,
        content: str,
        target_segment_id: Optional[int] = None,
        target_criteria: Optional[Dict[str, Any]] = None,
        schedule_at: Optional[datetime] = None
    ) -> Dict[str, Any]:
        """
        إنشاء حملة تسويقية جديدة
        
        Args:
            campaign_name: اسم الحملة
            campaign_type: نوع الحملة (email, push, sms)
            content: محتوى الحملة
            target_segment_id: معرف قطاع العملاء المستهدف
            target_criteria: معايير إضافية
            schedule_at: موعد الإرسال (None للإرسال الفوري)
        
        Returns:
            معلومات الحملة المنشأة
        """
        try:
            # إنشاء الحملة
            campaign = MarketingCampaign(
                campaign_name=campaign_name,
                campaign_type=campaign_type,
                content=content,
                target_segment_id=target_segment_id,
                target_criteria=target_criteria,
                status=CampaignStatus.SCHEDULED if schedule_at else CampaignStatus.DRAFT,
                scheduled_at=schedule_at,
                created_at=datetime.utcnow()
            )
            
            self.db.add(campaign)
            self.db.commit()
            self.db.refresh(campaign)
            
            # حساب عدد المستلمين
            recipients_count = self._count_target_recipients(
                segment_id=target_segment_id,
                criteria=target_criteria
            )
            
            campaign.total_recipients = recipients_count
            self.db.commit()
            
            logger.info(f"تم إنشاء الحملة: {campaign_name} - {recipients_count} مستلم")
            
            return {
                'campaign_id': campaign.id,
                'campaign_name': campaign.campaign_name,
                'status': campaign.status.value,
                'total_recipients': recipients_count,
                'scheduled_at': campaign.scheduled_at.isoformat() if campaign.scheduled_at else None,
                'created_at': campaign.created_at.isoformat()
            }
        
        except Exception as e:
            logger.error(f"خطأ في إنشاء الحملة: {e}")
            self.db.rollback()
            return {'error': str(e)}
    
    def send_campaign(self, campaign_id: int) -> Dict[str, Any]:
        """إرسال حملة تسويقية"""
        try:
            campaign = self.db.query(MarketingCampaign).filter(
                MarketingCampaign.id == campaign_id
            ).first()
            
            if not campaign:
                return {'error': 'الحملة غير موجودة'}
            
            if campaign.status == CampaignStatus.RUNNING:
                return {'error': 'الحملة قيد التشغيل بالفعل'}
            
            # الحصول على المستلمين
            recipients = self._get_campaign_recipients(
                segment_id=campaign.target_segment_id,
                criteria=campaign.target_criteria
            )
            
            if not recipients:
                return {'error': 'لا يوجد مستلمين للحملة'}
            
            # تحديث حالة الحملة
            campaign.status = CampaignStatus.RUNNING
            campaign.started_at = datetime.utcnow()
            campaign.total_recipients = len(recipients)
            self.db.commit()
            
            # إرسال الإشعارات
            sent_count = 0
            failed_count = 0
            
            for user in recipients:
                try:
                    # إنشاء إشعار
                    notification = Notification(
                        campaign_id=campaign.id,
                        user_id=user.id,
                        notification_type=campaign.campaign_type,
                        title=campaign.subject or campaign.title,
                        message=self._personalize_content(campaign.content, user),
                        html_content=campaign.html_content,
                        status=NotificationStatus.PENDING,
                        created_at=datetime.utcnow()
                    )
                    
                    self.db.add(notification)
                    
                    # محاكاة الإرسال (في التطبيق الحقيقي سيتم استخدام مزود خدمة)
                    success = self._send_notification(notification, user)
                    
                    if success:
                        notification.status = NotificationStatus.SENT
                        notification.sent_at = datetime.utcnow()
                        sent_count += 1
                    else:
                        notification.status = NotificationStatus.FAILED
                        failed_count += 1
                
                except Exception as e:
                    logger.error(f"خطأ في إرسال الإشعار للمستخدم {user.id}: {e}")
                    failed_count += 1
            
            # تحديث إحصائيات الحملة
            campaign.sent_count = sent_count
            campaign.failed_count = failed_count
            campaign.status = CampaignStatus.COMPLETED if sent_count + failed_count == len(recipients) else CampaignStatus.RUNNING
            campaign.completed_at = datetime.utcnow() if campaign.status == CampaignStatus.COMPLETED else None
            
            self.db.commit()
            
            return {
                'campaign_id': campaign.id,
                'status': 'completed',
                'total_recipients': len(recipients),
                'sent_count': sent_count,
                'failed_count': failed_count,
                'success_rate': round((sent_count / len(recipients)) * 100, 2) if recipients else 0
            }
        
        except Exception as e:
            logger.error(f"خطأ في إرسال الحملة: {e}")
            self.db.rollback()
            return {'error': str(e)}
    
    def segment_users(
        self,
        segment_name: str,
        segment_type: str,
        criteria: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        تقسيم المستخدمين إلى قطاعات
        
        Args:
            segment_name: اسم القطاع
            segment_type: نوع التقسيم (behavioral, demographic, rfm, custom)
            criteria: معايير التقسيم
        
        Returns:
            معلومات القطاع المنشأ
        """
        try:
            # الحصول على المستخدمين المطابقين
            users = self._apply_segmentation_criteria(criteria)
            
            # حساب الإحصائيات
            user_ids = [u.id for u in users]
            
            # متوسط قيمة الطلب
            avg_order_value = self.db.query(
                func.avg(Order.total_amount)
            ).filter(
                Order.user_id.in_(user_ids),
                Order.status != 'cancelled'
            ).scalar() or 0.0
            
            # معدل التحويل
            total_users = len(users)
            users_with_orders = self.db.query(
                func.count(func.distinct(Order.user_id))
            ).filter(
                Order.user_id.in_(user_ids),
                Order.status != 'cancelled'
            ).scalar() or 0
            
            conversion_rate = (users_with_orders / total_users) * 100 if total_users > 0 else 0
            
            # إنشاء القطاع
            segment = UserSegment(
                segment_name=segment_name,
                segment_type=segment_type,
                criteria=criteria,
                user_count=total_users,
                avg_order_value=float(avg_order_value),
                conversion_rate=float(conversion_rate),
                is_active=True,
                is_dynamic=True,
                created_at=datetime.utcnow(),
                last_calculated_at=datetime.utcnow()
            )
            
            self.db.add(segment)
            self.db.commit()
            self.db.refresh(segment)
            
            return {
                'segment_id': segment.id,
                'segment_name': segment.segment_name,
                'segment_type': segment.segment_type,
                'user_count': segment.user_count,
                'avg_order_value': segment.avg_order_value,
                'conversion_rate': segment.conversion_rate,
                'created_at': segment.created_at.isoformat()
            }
        
        except Exception as e:
            logger.error(f"خطأ في تقسيم المستخدمين: {e}")
            self.db.rollback()
            return {'error': str(e)}
    
    def create_automation_rule(
        self,
        rule_name: str,
        trigger_event: str,
        action_type: str,
        action_config: Dict[str, Any],
        delay_value: Optional[int] = None,
        target_segment_id: Optional[int] = None
    ) -> Dict[str, Any]:
        """
        إنشاء قاعدة أتمتة
        
        Args:
            rule_name: اسم القاعدة
            trigger_event: الحدث المحفز (cart_abandoned, first_purchase, etc.)
            action_type: نوع الإجراء (send_email, send_push, etc.)
            action_config: تكوين الإجراء
            delay_value: التأخير بالساعات
            target_segment_id: قطاع العملاء المستهدف
        
        Returns:
            معلومات القاعدة المنشأة
        """
        try:
            rule = AutomationRule(
                rule_name=rule_name,
                rule_type='trigger',
                trigger_event=trigger_event,
                action_type=action_type,
                action_config=action_config,
                delay_type='hours' if delay_value else 'immediate',
                delay_value=delay_value,
                target_segment_id=target_segment_id,
                is_active=True,
                created_at=datetime.utcnow()
            )
            
            self.db.add(rule)
            self.db.commit()
            self.db.refresh(rule)
            
            return {
                'rule_id': rule.id,
                'rule_name': rule.rule_name,
                'trigger_event': rule.trigger_event,
                'action_type': rule.action_type,
                'is_active': rule.is_active,
                'created_at': rule.created_at.isoformat()
            }
        
        except Exception as e:
            logger.error(f"خطأ في إنشاء قاعدة الأتمتة: {e}")
            self.db.rollback()
            return {'error': str(e)}
    
    def trigger_automation_rule(
        self,
        event_name: str,
        user_id: int,
        event_data: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """تفعيل قواعد الأتمتة عند حدوث حدث معين"""
        try:
            # البحث عن القواعد المطابقة
            rules = self.db.query(AutomationRule).filter(
                AutomationRule.trigger_event == event_name,
                AutomationRule.is_active == True
            ).all()
            
            if not rules:
                return {'message': 'لا توجد قواعد مطابقة'}
            
            triggered_count = 0
            
            for rule in rules:
                # تحديث عداد التفعيل
                rule.triggered_count += 1
                rule.last_triggered_at = datetime.utcnow()
                
                # تنفيذ الإجراء
                try:
                    if rule.action_type == 'send_email':
                        self._send_automated_email(user_id, rule.action_config)
                    elif rule.action_type == 'send_push':
                        self._send_automated_push(user_id, rule.action_config)
                    elif rule.action_type == 'add_to_segment':
                        self._add_user_to_segment(user_id, rule.action_config.get('segment_id'))
                    
                    rule.success_count += 1
                    triggered_count += 1
                
                except Exception as e:
                    logger.error(f"خطأ في تنفيذ القاعدة {rule.id}: {e}")
                    rule.failed_count += 1
            
            self.db.commit()
            
            return {
                'event': event_name,
                'rules_triggered': triggered_count,
                'user_id': user_id
            }
        
        except Exception as e:
            logger.error(f"خطأ في تفعيل قواعد الأتمتة: {e}")
            self.db.rollback()
            return {'error': str(e)}
    
    def _count_target_recipients(
        self,
        segment_id: Optional[int],
        criteria: Optional[Dict[str, Any]]
    ) -> int:
        """حساب عدد المستلمين المستهدفين"""
        try:
            if segment_id:
                segment = self.db.query(UserSegment).filter(UserSegment.id == segment_id).first()
                if segment:
                    return segment.user_count
            
            if criteria:
                users = self._apply_segmentation_criteria(criteria)
                return len(users)
            
            # إرجاع عدد جميع المستخدمين النشطين
            return self.db.query(func.count(User.id)).filter(
                User.is_active == True,
                User.newsletter_subscribed == True
            ).scalar() or 0
        
        except Exception as e:
            logger.error(f"خطأ في حساب المستلمين: {e}")
            return 0
    
    def _get_campaign_recipients(
        self,
        segment_id: Optional[int],
        criteria: Optional[Dict[str, Any]]
    ) -> List[User]:
        """الحصول على قائمة المستلمين"""
        try:
            if segment_id:
                segment = self.db.query(UserSegment).filter(UserSegment.id == segment_id).first()
                if segment and segment.criteria:
                    return self._apply_segmentation_criteria(segment.criteria)
            
            if criteria:
                return self._apply_segmentation_criteria(criteria)
            
            # إرجاع جميع المستخدمين النشطين
            return self.db.query(User).filter(
                User.is_active == True,
                User.newsletter_subscribed == True
            ).all()
        
        except Exception as e:
            logger.error(f"خطأ في الحصول على المستلمين: {e}")
            return []
    
    def _apply_segmentation_criteria(
        self,
        criteria: Dict[str, Any]
    ) -> List[User]:
        """تطبيق معايير التقسيم"""
        query = self.db.query(User).filter(User.is_active == True)
        
        # معايير ديموغرافية
        if 'gender' in criteria:
            query = query.filter(User.gender == criteria['gender'])
        
        if 'city' in criteria:
            query = query.filter(User.city.in_(criteria['city']))
        
        # معايير سلوكية
        if 'has_purchased' in criteria and criteria['has_purchased']:
            query = query.filter(
                User.id.in_(
                    self.db.query(Order.user_id).distinct()
                )
            )
        
        if 'min_total_spent' in criteria:
            user_ids = self.db.query(Order.user_id).group_by(Order.user_id).having(
                func.sum(Order.total_amount) >= criteria['min_total_spent']
            ).all()
            user_ids = [u[0] for u in user_ids]
            query = query.filter(User.id.in_(user_ids))
        
        if 'last_purchase_days' in criteria:
            last_date = datetime.utcnow() - timedelta(days=criteria['last_purchase_days'])
            user_ids = self.db.query(Order.user_id).filter(
                Order.created_at >= last_date
            ).distinct().all()
            user_ids = [u[0] for u in user_ids]
            query = query.filter(User.id.in_(user_ids))
        
        return query.all()
    
    def _personalize_content(self, content: str, user: User) -> str:
        """تخصيص محتوى الرسالة"""
        # استبدال المتغيرات
        personalized = content.replace('{name}', user.full_name)
        personalized = personalized.replace('{first_name}', user.full_name.split()[0])
        personalized = personalized.replace('{email}', user.email)
        
        return personalized
    
    def _send_notification(self, notification: Notification, user: User) -> bool:
        """إرسال إشعار (محاكاة)"""
        # في التطبيق الحقيقي سيتم استخدام مزود خدمة
        # SendGrid للإيميل، Firebase للـ Push، Twilio للـ SMS
        
        try:
            if notification.notification_type == 'email':
                # محاكاة إرسال إيميل
                logger.info(f"إرسال إيميل إلى: {user.email}")
                return True
            
            elif notification.notification_type == 'push':
                # محاكاة إرسال إشعار
                logger.info(f"إرسال إشعار push إلى المستخدم: {user.id}")
                return True
            
            elif notification.notification_type == 'sms':
                # محاكاة إرسال SMS
                logger.info(f"إرسال SMS إلى: {user.phone}")
                return True
            
            return False
        
        except Exception as e:
            logger.error(f"خطأ في الإرسال: {e}")
            return False
    
    def _send_automated_email(self, user_id: int, config: Dict[str, Any]):
        """إرسال إيميل تلقائي"""
        user = self.db.query(User).filter(User.id == user_id).first()
        
        if user:
            notification = Notification(
                user_id=user_id,
                notification_type='email',
                title=config.get('subject', 'رسالة من CELIA FASHION'),
                message=config.get('content', ''),
                html_content=config.get('html_content'),
                status=NotificationStatus.PENDING
            )
            
            self.db.add(notification)
            self._send_notification(notification, user)
    
    def _send_automated_push(self, user_id: int, config: Dict[str, Any]):
        """إرسال إشعار تلقائي"""
        user = self.db.query(User).filter(User.id == user_id).first()
        
        if user:
            notification = Notification(
                user_id=user_id,
                notification_type='push',
                title=config.get('title', 'إشعار من CELIA FASHION'),
                message=config.get('message', ''),
                status=NotificationStatus.PENDING
            )
            
            self.db.add(notification)
            self._send_notification(notification, user)
    
    def _add_user_to_segment(self, user_id: int, segment_id: int):
        """إضافة مستخدم إلى قطاع"""
        # تحديث عدد المستخدمين في القطاع
        segment = self.db.query(UserSegment).filter(UserSegment.id == segment_id).first()
        
        if segment:
            segment.user_count += 1
            self.db.commit()


# وظائف مساعدة

def get_marketing_engine(db: Session) -> MarketingAutomationEngine:
    """الحصول على instance من محرك التسويق"""
    return MarketingAutomationEngine(db)
