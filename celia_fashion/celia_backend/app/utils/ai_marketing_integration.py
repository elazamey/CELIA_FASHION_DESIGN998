"""
خدمة التكامل لنظام التسويق الذكي
AI Marketing Integration Service - CELIA FASHION
"""

import os
import sys
import json
import asyncio
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
from sqlalchemy.orm import Session
from sqlalchemy import func

# إضافة مسار نظام التسويق الذكي
marketing_ai_path = "/workspace/celia_fashion/marketing_ai"
if marketing_ai_path not in sys.path:
    sys.path.append(marketing_ai_path)

# استيراد نظام التسويق الذكي
try:
    from main_system import CeliaFashionMarketingAI as MarketingAISystem
    from content_generator import ContentGenerator as AIContentGenerator
    from social_automation import SocialMediaAutomation
    from email_marketing import EmailMarketingSystem as EmailMarketing
    from seo_optimizer import SEOOptimizer
    from loyalty_program import LoyaltyProgram
    from analytics_dashboard import AnalyticsDashboard
    from promotion_generator import PromotionGenerator
except ImportError as e:
    print(f"تحذير: لا يمكن استيراد نظام التسويق الذكي: {e}")

from ..models.marketing import (
    MarketingCampaign, 
    Notification, 
    AutomationRule, 
    PromotionalOffer,
    CustomerJourney,
    EmailTemplate
)


class AIMarketingIntegrationService:
    """خدمة التكامل بين نظام التسويق الذكي وقاعدة البيانات"""
    
    def __init__(self, db: Session):
        self.db = db
        self.ai_system = MarketingAISystem()
        self.content_generator = AIContentGenerator()
        self.social_automation = SocialMediaAutomation()
        self.email_marketing = EmailMarketing()
        self.seo_optimizer = SEOOptimizer()
        self.loyalty_program = LoyaltyProgram()
        self.analytics_dashboard = AnalyticsDashboard()
        self.promotion_generator = PromotionGenerator()
        
        # مجلد البيانات
        self.data_path = "/workspace/celia_fashion/marketing_ai"
    
    def sync_ai_system_with_database(self) -> Dict[str, Any]:
        """مزامنة نظام التسويق الذكي مع قاعدة البيانات"""
        try:
            # 1. مزامنة الحملات
            campaigns_synced = self._sync_campaigns()
            
            # 2. مزامنة قوالب البريد الإلكتروني
            templates_synced = self._sync_email_templates()
            
            # 3. مزامنة العروض الترويجية
            offers_synced = self._sync_promotional_offers()
            
            # 4. مزامنة رحلة العملاء
            journeys_synced = self._sync_customer_journeys()
            
            # 5. تحديث الإحصائيات
            stats_updated = self._update_system_stats()
            
            return {
                'success': True,
                'campaigns_synced': campaigns_synced,
                'templates_synced': templates_synced,
                'offers_synced': offers_synced,
                'journeys_synced': journeys_synced,
                'stats_updated': stats_updated,
                'sync_time': datetime.now().isoformat()
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    def _sync_campaigns(self) -> int:
        """مزامنة الحملات من ملفات AI إلى قاعدة البيانات"""
        campaigns_synced = 0
        
        try:
            # قراءة الحملات من ملف النظام
            campaign_file = os.path.join(self.data_path, "sample_campaign.json")
            if os.path.exists(campaign_file):
                with open(campaign_file, 'r', encoding='utf-8') as f:
                    campaign_data = json.load(f)
                
                # التحقق من وجود الحملة في قاعدة البيانات
                existing_campaign = self.db.query(MarketingCampaign).filter(
                    MarketingCampaign.campaign_name == campaign_data.get('campaign_name')
                ).first()
                
                if not existing_campaign:
                    # إنشاء حملة جديدة
                    new_campaign = MarketingCampaign(
                        campaign_name=campaign_data.get('campaign_name', 'حملة AI'),
                        campaign_type=campaign_data.get('campaign_type', 'ai_generated'),
                        description=campaign_data.get('description', 'حملة مولدة بالذكاء الاصطناعي'),
                        content=json.dumps(campaign_data.get('content', {}), ensure_ascii=False),
                        status='running' if campaign_data.get('status') == 'active' else 'draft',
                        total_recipients=campaign_data.get('target_reach', 0),
                        sent_count=campaign_data.get('sent_count', 0),
                        opened_count=campaign_data.get('opened_count', 0),
                        clicked_count=campaign_data.get('clicked_count', 0),
                        open_rate=campaign_data.get('engagement_rate', 0),
                        created_at=datetime.now()
                    )
                    
                    self.db.add(new_campaign)
                    campaigns_synced += 1
            
            self.db.commit()
            return campaigns_synced
            
        except Exception as e:
            self.db.rollback()
            print(f"خطأ في مزامنة الحملات: {e}")
            return 0
    
    def _sync_email_templates(self) -> int:
        """مزامنة قوالب البريد الإلكتروني"""
        templates_synced = 0
        
        try:
            # قراءة قوالب البريد الإلكتروني
            templates_file = os.path.join(self.data_path, "email_templates.json")
            if os.path.exists(templates_file):
                with open(templates_file, 'r', encoding='utf-8') as f:
                    templates_data = json.load(f)
                
                for template_name, template_content in templates_data.items():
                    # التحقق من وجود القالب
                    existing_template = self.db.query(EmailTemplate).filter(
                        EmailTemplate.template_name == template_name
                    ).first()
                    
                    if not existing_template:
                        # إنشاء قالب جديد
                        new_template = EmailTemplate(
                            template_name=template_name,
                            template_type='ai_generated',
                            description=f'قالب مولد بالذكاء الاصطناعي - {template_name}',
                            subject=template_content.get('subject', ''),
                            html_content=template_content.get('content', ''),
                            variables=json.dumps(template_content.get('variables', []), ensure_ascii=False),
                            is_active=True,
                            created_at=datetime.now()
                        )
                        
                        self.db.add(new_template)
                        templates_synced += 1
            
            self.db.commit()
            return templates_synced
            
        except Exception as e:
            self.db.rollback()
            print(f"خطأ في مزامنة القوالب: {e}")
            return 0
    
    def _sync_promotional_offers(self) -> int:
        """مزامنة العروض الترويجية"""
        offers_synced = 0
        
        try:
            # إنشاء عرض ترويجي من نظام AI
            ai_promotion = self.promotion_generator.generate_seasonal_campaign()
            
            if ai_promotion and 'campaign_name' in ai_promotion:
                # التحقق من وجود العرض
                existing_offer = self.db.query(PromotionalOffer).filter(
                    PromotionalOffer.offer_name == ai_promotion['campaign_name']
                ).first()
                
                if not existing_offer:
                    # إنشاء عرض جديد
                    new_offer = PromotionalOffer(
                        offer_name=ai_promotion['campaign_name'],
                        offer_type=ai_promotion.get('type', 'discount'),
                        description=ai_promotion.get('description', ''),
                        discount_type=ai_promotion.get('discount_type', 'percentage'),
                        discount_value=ai_promotion.get('discount_value', 10.0),
                        promo_code=ai_promotion.get('promo_code', ''),
                        start_date=datetime.now(),
                        end_date=datetime.now() + timedelta(days=7),
                        is_active=True,
                        is_automated=True,
                        created_at=datetime.now()
                    )
                    
                    self.db.add(new_offer)
                    offers_synced += 1
            
            self.db.commit()
            return offers_synced
            
        except Exception as e:
            self.db.rollback()
            print(f"خطأ في مزامنة العروض: {e}")
            return 0
    
    def _sync_customer_journeys(self) -> int:
        """تحديث رحلات العملاء بناءً على تحليلات AI"""
        journeys_updated = 0
        
        try:
            # الحصول على تحليلات العملاء من نظام AI
            from ..models import User
            
            # جلب العملاء النشطين
            active_users = self.db.query(User).filter(
                User.is_active == True
            ).limit(50).all()
            
            for user in active_users:
                # البحث عن رحلة العميل الحالية
                journey = self.db.query(CustomerJourney).filter(
                    CustomerJourney.user_id == user.id
                ).first()
                
                if not journey:
                    # إنشاء رحلة جديدة
                    journey = CustomerJourney(
                        user_id=user.id,
                        stage='awareness',
                        total_visits=0,
                        total_purchases=0,
                        total_revenue=0.0,
                        is_active_customer=True,
                        churn_risk_score=0.0,
                        first_visit_at=user.created_at,
                        created_at=datetime.now()
                    )
                    self.db.add(journey)
                
                # تحديث رحلة العميل بناءً على تحليلات AI
                ai_analysis = self._analyze_customer_behavior(user)
                if ai_analysis:
                    journey.stage = ai_analysis.get('current_stage', journey.stage)
                    journey.churn_risk_score = ai_analysis.get('churn_risk', 0.0)
                    journey.customer_lifetime_value = ai_analysis.get('lifetime_value', 0.0)
                    journey.updated_at = datetime.now()
                
                journeys_updated += 1
            
            self.db.commit()
            return journeys_updated
            
        except Exception as e:
            self.db.rollback()
            print(f"خطأ في مزامنة رحلات العملاء: {e}")
            return 0
    
    def _analyze_customer_behavior(self, user) -> Optional[Dict[str, Any]]:
        """تحليل سلوك العميل بالذكاء الاصطناعي"""
        try:
            # محاكاة تحليل سلوك العميل
            days_since_registration = (datetime.now() - user.created_at).days
            
            if days_since_registration < 7:
                stage = 'awareness'
                churn_risk = 0.1
            elif days_since_registration < 30:
                stage = 'consideration'
                churn_risk = 0.3
            else:
                stage = 'retention'
                churn_risk = 0.5
            
            return {
                'current_stage': stage,
                'churn_risk': churn_risk,
                'lifetime_value': days_since_registration * 10.0,
                'engagement_score': min(days_since_registration / 30, 1.0)
            }
            
        except Exception as e:
            print(f"خطأ في تحليل سلوك العميل: {e}")
            return None
    
    def _update_system_stats(self) -> bool:
        """تحديث إحصائيات النظام"""
        try:
            # تحديث ملف حالة النظام
            status_file = os.path.join(self.data_path, "system_state.json")
            
            # إحصائيات من قاعدة البيانات
            total_campaigns = self.db.query(func.count(MarketingCampaign.id)).scalar() or 0
            active_campaigns = self.db.query(func.count(MarketingCampaign.id)).filter(
                MarketingCampaign.status == 'running'
            ).scalar() or 0
            
            total_templates = self.db.query(func.count(EmailTemplate.id)).scalar() or 0
            total_offers = self.db.query(func.count(PromotionalOffer.id)).scalar() or 0
            
            # تحديث ملف الحالة
            system_status = {
                'system_active': True,
                'last_sync': datetime.now().isoformat(),
                'database_stats': {
                    'total_campaigns': total_campaigns,
                    'active_campaigns': active_campaigns,
                    'total_templates': total_templates,
                    'total_offers': total_offers
                },
                'content_generator': {'status': 'active'},
                'social_automation': {'status': 'active'},
                'email_marketing': {'status': 'active'},
                'seo_optimizer': {'status': 'active'},
                'loyalty_program': {'status': 'active'},
                'analytics_dashboard': {'status': 'active'},
                'promotion_generator': {'status': 'active'},
                'daily_tasks_completed': 1,
                'campaigns_running': active_campaigns,
                'last_update': datetime.now().strftime('%Y-%m-%d %H:%M')
            }
            
            with open(status_file, 'w', encoding='utf-8') as f:
                json.dump(system_status, f, ensure_ascii=False, indent=2)
            
            return True
            
        except Exception as e:
            print(f"خطأ في تحديث إحصائيات النظام: {e}")
            return False
    
    def create_ai_campaign(self, campaign_type: str, target_data: Dict[str, Any]) -> Dict[str, Any]:
        """إنشاء حملة بالذكاء الاصطناعي وحفظها في قاعدة البيانات"""
        try:
            # إنشاء المحتوى بالذكاء الاصطناعي
            if campaign_type == 'social_media':
                content = self.content_generator.generate_instagram_post(target_data.get('product', {}))
                campaign_name = f"حملة إنستجرام - {datetime.now().strftime('%Y-%m-%d')}"
            elif campaign_type == 'email':
                content = self.email_marketing.create_newsletter()
                campaign_name = f"حملة بريد إلكتروني - {datetime.now().strftime('%Y-%m-%d')}"
            elif campaign_type == 'promotion':
                content = self.promotion_generator.generate_seasonal_campaign()
                campaign_name = f"عرض ترويجي - {datetime.now().strftime('%Y-%m-%d')}"
            else:
                raise ValueError("نوع الحملة غير مدعوم")
            
            # حفظ الحملة في قاعدة البيانات
            new_campaign = MarketingCampaign(
                campaign_name=campaign_name,
                campaign_type=campaign_type,
                description=f'حملة مولدة بالذكاء الاصطناعي - {campaign_type}',
                content=json.dumps(content, ensure_ascii=False),
                status='draft',
                created_at=datetime.now()
            )
            
            self.db.add(new_campaign)
            self.db.commit()
            
            return {
                'success': True,
                'campaign_id': new_campaign.id,
                'campaign_name': campaign_name,
                'content': content
            }
            
        except Exception as e:
            self.db.rollback()
            return {
                'success': False,
                'error': str(e)
            }
    
    def get_ai_insights(self) -> Dict[str, Any]:
        """الحصول على رؤى ذكية من النظام"""
        try:
            # تحليلات من نظام AI
            analytics_report = self.analytics_dashboard.smart_insights()
            
            # إحصائيات من قاعدة البيانات
            db_stats = self._get_database_insights()
            
            return {
                'success': True,
                'ai_insights': analytics_report,
                'database_insights': db_stats,
                'generated_at': datetime.now().isoformat()
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    def _get_database_insights(self) -> Dict[str, Any]:
        """استخراج رؤى من قاعدة البيانات"""
        try:
            # أداء الحملات
            campaign_performance = self.db.query(
                func.avg(MarketingCampaign.open_rate),
                func.avg(MarketingCampaign.click_rate),
                func.count(MarketingCampaign.id)
            ).first()
            
            # العروض الترويجية النشطة
            active_offers = self.db.query(func.count(PromotionalOffer.id)).filter(
                PromotionalOffer.is_active == True,
                PromotionalOffer.end_date > datetime.now()
            ).scalar() or 0
            
            return {
                'campaign_performance': {
                    'avg_open_rate': round(campaign_performance[0] or 0, 2),
                    'avg_click_rate': round(campaign_performance[1] or 0, 2),
                    'total_campaigns': campaign_performance[2] or 0
                },
                'active_offers': active_offers,
                'recommendations': [
                    'يُنصح بتحسين معدلات فتح البريد الإلكتروني',
                    'العروض الترويجية تحتاج لمتابعة أكثر',
                    'تحليل سلوك العملاء يظهر فرص تحسين'
                ]
            }
            
        except Exception as e:
            print(f"خطأ في استخراج رؤى قاعدة البيانات: {e}")
            return {}


def get_ai_marketing_service(db: Session) -> AIMarketingIntegrationService:
    """الحصول على خدمة التكامل للتسويق الذكي"""
    return AIMarketingIntegrationService(db)