"""
خدمة تتبع الطلبات في الوقت الفعلي - Real-time Order Tracking Service
نظام متقدم لتتبع الطلبات مع تحديثات مباشرة ومشاركة مع العملاء
"""

import asyncio
import json
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Callable
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc
import logging
from dataclasses import dataclass, asdict
from enum import Enum

from ..models import Order, OrderItem, OrderTracking, User, ShippingCompany
from .notification_service import NotificationService

logger = logging.getLogger(__name__)

class TrackingStatus(Enum):
    """حالات التتبع"""
    CREATED = "created"           # تم إنشاء الطلب
    CONFIRMED = "confirmed"       # تم التأكيد
    PROCESSING = "processing"     # جاري المعالجة
    PACKED = "packed"             # تم التعبئة
    SHIPPED = "shipped"           # تم الشحن
    IN_TRANSIT = "in_transit"     # في الطريق
    OUT_FOR_DELIVERY = "out_for_delivery"  # خارج للتسليم
    DELIVERED = "delivered"       # تم التسليم
    DELIVERY_FAILED = "delivery_failed"    # فشل التسليم
    RETURNED = "returned"         # تم الإرجاع

@dataclass
class TrackingEvent:
    """حدث تتبع"""
    status: TrackingStatus
    timestamp: datetime
    location: str
    description: str
    notes: str = ""
    tracking_number: Optional[str] = None
    carrier_info: Optional[Dict[str, Any]] = None

@dataclass
class CustomerNotification:
    """إشعار العميل"""
    customer_id: int
    order_id: int
    event_type: str
    message_ar: str
    message_en: str
    email_sent: bool = False
    sms_sent: bool = False
    push_sent: bool = False

class RealTimeTrackingService:
    """خدمة التتبع في الوقت الفعلي"""
    
    def __init__(self, db: Session):
        self.db = db
        self.notification_service = NotificationService()
        self.active_tracking = {}  # تتبع الطلبات النشطة
        self.subscribers = {}      # المشتركين في التحديثات
        self.update_intervals = {
            TrackingStatus.PROCESSING: timedelta(minutes=30),
            TrackingStatus.PACKED: timedelta(hours=1),
            TrackingStatus.SHIPPED: timedelta(hours=2),
            TrackingStatus.IN_TRANSIT: timedelta(hours=6),
            TrackingStatus.OUT_FOR_DELIVERY: timedelta(minutes=30),
            TrackingStatus.DELIVERED: None,  # لا تحديث بعد التسليم
        }
    
    async def create_tracking_entry(self, order_id: int, initial_status: TrackingStatus = TrackingStatus.CREATED) -> Dict[str, Any]:
        """إنشاء دخول تتبع جديد"""
        try:
            # إنشاء سجل تتبع في قاعدة البيانات
            tracking_entry = OrderTracking(
                order_id=order_id,
                status=initial_status.value,
                timestamp=datetime.utcnow(),
                location="المستودع الرئيسي",
                description=self._get_status_description(initial_status, 'ar'),
                notes="تم إنشاء الطلب في النظام"
            )
            
            self.db.add(tracking_entry)
            self.db.commit()
            self.db.refresh(tracking_entry)
            
            # تسجيل للمراقبة النشطة
            self.active_tracking[order_id] = {
                'current_status': initial_status,
                'last_update': datetime.utcnow(),
                'tracking_id': tracking_entry.id,
                'location': tracking_entry.location,
                'estimated_delivery': self._calculate_estimated_delivery(order_id)
            }
            
            # إرسال إشعار للعميل
            await self._send_status_notification(order_id, initial_status, is_initial=True)
            
            logger.info(f"تم إنشاء تتبع للطلب {order_id} بحالة {initial_status.value}")
            
            return {
                'success': True,
                'tracking_id': tracking_entry.id,
                'status': initial_status.value,
                'message': 'تم إنشاء متابعة الطلب بنجاح'
            }
            
        except Exception as e:
            logger.error(f"خطأ في إنشاء متابعة الطلب: {e}")
            raise
    
    async def update_tracking_status(self, order_id: int, new_status: TrackingStatus, 
                                   location: str = "", notes: str = "",
                                   tracking_number: str = None) -> Dict[str, Any]:
        """تحديث حالة التتبع"""
        try:
            # التحقق من صحة الانتقال
            if not self._is_valid_status_transition(order_id, new_status):
                raise ValueError(f"انتقال غير صحيح من {self.active_tracking.get(order_id, {}).get('current_status')} إلى {new_status.value}")
            
            # إنشاء سجل جديد
            tracking_entry = OrderTracking(
                order_id=order_id,
                status=new_status.value,
                timestamp=datetime.utcnow(),
                location=location or "غير محدد",
                description=self._get_status_description(new_status, 'ar'),
                notes=notes,
                tracking_number=tracking_number
            )
            
            self.db.add(tracking_entry)
            
            # تحديث الطلب الرئيسي
            order = self.db.query(Order).filter(Order.id == order_id).first()
            if order:
                order.status = new_status.value
                
                # تحديث التواريخ حسب الحالة
                if new_status == TrackingStatus.CONFIRMED:
                    order.confirmed_at = datetime.utcnow()
                elif new_status == TrackingStatus.SHIPPED:
                    order.shipped_at = datetime.utcnow()
                elif new_status == TrackingStatus.DELIVERED:
                    order.delivered_at = datetime.utcnow()
            
            self.db.commit()
            self.db.refresh(tracking_entry)
            
            # تحديث بيانات المراقبة النشطة
            if order_id in self.active_tracking:
                self.active_tracking[order_id].update({
                    'current_status': new_status,
                    'last_update': datetime.utcnow(),
                    'tracking_id': tracking_entry.id,
                    'location': location,
                    'estimated_delivery': self._calculate_estimated_delivery(order_id, new_status)
                })
            
            # إرسال إشعارات
            await self._send_status_notification(order_id, new_status, notes=notes)
            
            # إشعار المتابعين المباشرين
            await self._notify_subscribers(order_id, new_status, tracking_entry)
            
            logger.info(f"تم تحديث حالة الطلب {order_id} إلى {new_status.value}")
            
            return {
                'success': True,
                'tracking_id': tracking_entry.id,
                'status': new_status.value,
                'location': location,
                'timestamp': tracking_entry.timestamp.isoformat(),
                'message': 'تم تحديث حالة الطلب بنجاح'
            }
            
        except Exception as e:
            logger.error(f"خطأ في تحديث حالة الطلب: {e}")
            raise
    
    def subscribe_to_order_updates(self, order_id: int, customer_id: int, 
                                 callback: Callable) -> str:
        """الاشتراك في تحديثات الطلب"""
        subscription_id = f"{order_id}_{customer_id}_{datetime.utcnow().timestamp()}"
        
        if order_id not in self.subscribers:
            self.subscribers[order_id] = {}
        
        self.subscribers[order_id][subscription_id] = {
            'customer_id': customer_id,
            'callback': callback,
            'subscribed_at': datetime.utcnow()
        }
        
        logger.info(f"تم تسجيل اشتراك {subscription_id} لتحديثات الطلب {order_id}")
        return subscription_id
    
    def unsubscribe_from_order_updates(self, order_id: int, subscription_id: str) -> bool:
        """إلغاء الاشتراك من تحديثات الطلب"""
        try:
            if order_id in self.subscribers and subscription_id in self.subscribers[order_id]:
                del self.subscribers[order_id][subscription_id]
                
                # إزالة الطلب إذا لم تعد هناك اشتراكات
                if not self.subscribers[order_id]:
                    del self.subscribers[order_id]
                
                logger.info(f"تم إلغاء اشتراك {subscription_id} من تحديثات الطلب {order_id}")
                return True
            
            return False
            
        except Exception as e:
            logger.error(f"خطأ في إلغاء الاشتراك: {e}")
            return False
    
    async def get_tracking_timeline(self, order_id: int) -> Dict[str, Any]:
        """الحصول على الخط الزمني للتتبع"""
        try:
            # جلب جميع سجلات التتبع
            tracking_records = self.db.query(OrderTracking).filter(
                OrderTracking.order_id == order_id
            ).order_by(OrderTracking.timestamp).all()
            
            # تحويل إلى تنسيق مناسب
            timeline = []
            for record in tracking_records:
                timeline.append({
                    'status': record.status,
                    'timestamp': record.timestamp.isoformat(),
                    'location': record.location,
                    'description': record.description,
                    'notes': record.notes or "",
                    'tracking_number': record.tracking_number
                })
            
            # معلومات الطلب الحالية
            order = self.db.query(Order).filter(Order.id == order_id).first()
            current_status = order.status if order else 'unknown'
            
            # تقدير موعد التسليم
            estimated_delivery = self._calculate_estimated_delivery(order_id)
            
            return {
                'order_id': order_id,
                'order_number': order.order_number if order else '',
                'current_status': current_status,
                'current_status_display': self._get_status_description(TrackingStatus(current_status), 'ar'),
                'timeline': timeline,
                'estimated_delivery': estimated_delivery,
                'is_delivered': current_status == TrackingStatus.DELIVERED.value,
                'last_updated': max([record.timestamp for record in tracking_records]) if tracking_records else None
            }
            
        except Exception as e:
            logger.error(f"خطأ في جلب الخط الزمني: {e}")
            raise
    
    async def get_tracking_info(self, order_id: int) -> Dict[str, Any]:
        """الحصول على معلومات التتبع الحالية"""
        try:
            if order_id not in self.active_tracking:
                # محاولة إنشاء تتبع إذا لم يكن موجوداً
                await self.create_tracking_entry(order_id)
            
            tracking_data = self.active_tracking[order_id]
            order = self.db.query(Order).filter(Order.id == order_id).first()
            
            # معلومات شركة الشحن
            shipping_info = self._get_shipping_company_info(order)
            
            return {
                'order_id': order_id,
                'order_number': order.order_number if order else '',
                'current_status': tracking_data['current_status'].value,
                'status_display': self._get_status_description(tracking_data['current_status'], 'ar'),
                'location': tracking_data['location'],
                'last_update': tracking_data['last_update'].isoformat(),
                'estimated_delivery': tracking_data.get('estimated_delivery'),
                'tracking_number': order.tracking_number if order else None,
                'shipping_info': shipping_info,
                'can_update': tracking_data['current_status'] not in [TrackingStatus.DELIVERED, TrackingStatus.RETURNED]
            }
            
        except Exception as e:
            logger.error(f"خطأ في جلب معلومات التتبع: {e}")
            raise
    
    async def start_tracking_updates(self):
        """بدء خدمة التحديثات الدورية"""
        logger.info("بدء خدمة التحديثات الدورية للطلبات")
        
        while True:
            try:
                await self._process_pending_updates()
                await asyncio.sleep(60)  # فحص كل دقيقة
            except Exception as e:
                logger.error(f"خطأ في خدمة التحديثات الدورية: {e}")
                await asyncio.sleep(60)
    
    async def _process_pending_updates(self):
        """معالجة التحديثات المعلقة"""
        current_time = datetime.utcnow()
        
        for order_id, tracking_data in self.active_tracking.items():
            last_update = tracking_data['last_update']
            current_status = tracking_data['current_status']
            
            # التحقق من الحاجة لتحديث
            if current_status in self.update_intervals:
                interval = self.update_intervals[current_status]
                if interval and (current_time - last_update) > interval:
                    # إرسال تحديث تلقائي
                    await self._send_auto_status_update(order_id, current_status)
    
    async def _send_status_notification(self, order_id: int, status: TrackingStatus, 
                                      is_initial: bool = False, notes: str = ""):
        """إرسال إشعار حالة الطلب"""
        try:
            order = self.db.query(Order).filter(Order.id == order_id).first()
            if not order:
                return
            
            # إنشاء رسائل الإشعار
            status_messages = self._get_status_messages(status, order, is_initial)
            
            # إرسال الإشعار
            notification = CustomerNotification(
                customer_id=order.user_id or 0,
                order_id=order_id,
                event_type=f"order_{status.value}",
                message_ar=status_messages['ar'],
                message_en=status_messages['en']
            )
            
            await self.notification_service.send_order_notification(notification)
            
            logger.info(f"تم إرسال إشعار للطلب {order_id} بحالة {status.value}")
            
        except Exception as e:
            logger.error(f"خطأ في إرسال إشعار الحالة: {e}")
    
    async def _notify_subscribers(self, order_id: int, status: TrackingStatus, tracking_entry):
        """إشعار المشتركين المباشرين"""
        try:
            if order_id not in self.subscribers:
                return
            
            for subscription_id, subscriber_data in self.subscribers[order_id].items():
                try:
                    callback = subscriber_data['callback']
                    
                    # تحضير بيانات التحديث
                    update_data = {
                        'order_id': order_id,
                        'status': status.value,
                        'status_display': self._get_status_description(status, 'ar'),
                        'location': tracking_entry.location,
                        'timestamp': tracking_entry.timestamp.isoformat(),
                        'notes': tracking_entry.notes or ""
                    }
                    
                    # إرسال التحديث
                    if asyncio.iscoroutinefunction(callback):
                        await callback(update_data)
                    else:
                        callback(update_data)
                    
                except Exception as e:
                    logger.error(f"خطأ في إشعار مشترك {subscription_id}: {e}")
            
        except Exception as e:
            logger.error(f"خطأ في إشعار المشتركين: {e}")
    
    async def _send_auto_status_update(self, order_id: int, current_status: TrackingStatus):
        """إرسال تحديث حالة تلقائي"""
        # يمكن تنفيذ منطق التحديث التلقائي هنا
        # مثل: تحديث موقع الشحن، حالة التسليم، إلخ
        logger.info(f"تحديث تلقائي للطلب {order_id} بحالة {current_status.value}")
    
    def _is_valid_status_transition(self, order_id: int, new_status: TrackingStatus) -> bool:
        """التحقق من صحة انتقال الحالة"""
        if order_id not in self.active_tracking:
            return True  # أول حالة
        
        current_status = self.active_tracking[order_id]['current_status']
        
        # قواعد الانتقال المسموحة
        valid_transitions = {
            TrackingStatus.CREATED: [TrackingStatus.CONFIRMED],
            TrackingStatus.CONFIRMED: [TrackingStatus.PROCESSING, TrackingStatus.CANCELLED],
            TrackingStatus.PROCESSING: [TrackingStatus.PACKED, TrackingStatus.CANCELLED],
            TrackingStatus.PACKED: [TrackingStatus.SHIPPED, TrackingStatus.CANCELLED],
            TrackingStatus.SHIPPED: [TrackingStatus.IN_TRANSIT, TrackingStatus.DELIVERY_FAILED],
            TrackingStatus.IN_TRANSIT: [TrackingStatus.OUT_FOR_DELIVERY, TrackingStatus.DELIVERY_FAILED],
            TrackingStatus.OUT_FOR_DELIVERY: [TrackingStatus.DELIVERED, TrackingStatus.DELIVERY_FAILED],
            TrackingStatus.DELIVERED: [],
            TrackingStatus.DELIVERY_FAILED: [TrackingStatus.RETURNED],
            TrackingStatus.RETURNED: [],
            TrackingStatus.CANCELLED: []
        }
        
        return new_status in valid_transitions.get(current_status, [])
    
    def _get_status_description(self, status: TrackingStatus, language: str = 'ar') -> str:
        """الحصول على وصف الحالة"""
        descriptions = {
            TrackingStatus.CREATED: {
                'ar': 'تم إنشاء الطلب في النظام',
                'en': 'Order created in system'
            },
            TrackingStatus.CONFIRMED: {
                'ar': 'تم تأكيد الطلب',
                'en': 'Order confirmed'
            },
            TrackingStatus.PROCESSING: {
                'ar': 'جاري تحضير الطلب',
                'en': 'Processing order'
            },
            TrackingStatus.PACKED: {
                'ar': 'تم تعبئة الطلب',
                'en': 'Order packed'
            },
            TrackingStatus.SHIPPED: {
                'ar': 'تم شحن الطلب',
                'en': 'Order shipped'
            },
            TrackingStatus.IN_TRANSIT: {
                'ar': 'الطلب في الطريق',
                'en': 'Order in transit'
            },
            TrackingStatus.OUT_FOR_DELIVERY: {
                'ar': 'الطلب خارج للتسليم',
                'en': 'Out for delivery'
            },
            TrackingStatus.DELIVERED: {
                'ar': 'تم تسليم الطلب',
                'en': 'Order delivered'
            },
            TrackingStatus.DELIVERY_FAILED: {
                'ar': 'فشل في تسليم الطلب',
                'en': 'Delivery failed'
            },
            TrackingStatus.RETURNED: {
                'ar': 'تم إرجاع الطلب',
                'en': 'Order returned'
            }
        }
        
        return descriptions.get(status, {}).get(language, status.value)
    
    def _get_status_messages(self, status: TrackingStatus, order: Order, is_initial: bool = False) -> Dict[str, str]:
        """الحصول على رسائل الحالة"""
        base_messages = {
            TrackingStatus.CREATED: {
                'ar': f"تم إنشاء طلبك رقم {order.order_number} بنجاح. سنبدأ في معالجته قريباً.",
                'en': f"Your order {order.order_number} has been created successfully. We will start processing it soon."
            },
            TrackingStatus.CONFIRMED: {
                'ar': f"تم تأكيد طلبك رقم {order.order_number} وبدأنا في تحضيره.",
                'en': f"Your order {order.order_number} has been confirmed and we started preparing it."
            },
            TrackingStatus.DELIVERED: {
                'ar': f"تم تسليم طلبك رقم {order.order_number} بنجاح. شكراً لك على ثقتك بنا!",
                'en': f"Your order {order.order_number} has been delivered successfully. Thank you for your trust!"
            }
        }
        
        return base_messages.get(status, {
            'ar': f"حالة طلبك رقم {order.order_number} محدثة: {self._get_status_description(status, 'ar')}",
            'en': f"Your order {order.order_number} status updated: {self._get_status_description(status, 'en')}"
        })
    
    def _calculate_estimated_delivery(self, order_id: int, status: TrackingStatus = None) -> Optional[Dict[str, Any]]:
        """حساب موعد التسليم المقدر"""
        try:
            order = self.db.query(Order).filter(Order.id == order_id).first()
            if not order:
                return None
            
            # منطق حساب موعد التسليم حسب الحالة والموقع
            base_days = 7  # افتراض 7 أيام
            
            if status:
                if status == TrackingStatus.SHIPPED:
                    delivery_date = datetime.utcnow() + timedelta(days=3)
                elif status == TrackingStatus.IN_TRANSIT:
                    delivery_date = datetime.utcnow() + timedelta(days=2)
                elif status == TrackingStatus.OUT_FOR_DELIVERY:
                    delivery_date = datetime.utcnow() + timedelta(hours=4)
                else:
                    delivery_date = datetime.utcnow() + timedelta(days=base_days)
            else:
                delivery_date = order.created_at + timedelta(days=base_days)
            
            return {
                'estimated_date': delivery_date.date().isoformat(),
                'formatted_date': delivery_date.strftime('%d/%m/%Y'),
                'days_remaining': max(0, (delivery_date.date() - datetime.utcnow().date()).days),
                'time_remaining': str(delivery_date - datetime.utcnow()).split('.')[0]
            }
            
        except Exception as e:
            logger.error(f"خطأ في حساب موعد التسليم: {e}")
            return None
    
    def _get_shipping_company_info(self, order: Order) -> Dict[str, Any]:
        """الحصول على معلومات شركة الشحن"""
        # منطق جلب معلومات شركة الشحن
        return {
            'name': 'شركة الشحن المحلية',
            'tracking_url': f"https://tracking.example.com/{order.tracking_number}",
            'phone': '+966500000000',
            'estimated_delivery_time': '2-3 أيام عمل'
        }

# إنشاء مثيل عام للخدمة
tracking_service = None

def get_tracking_service(db: Session) -> RealTimeTrackingService:
    """إنشاء مثيل خدمة التتبع"""
    global tracking_service
    if not tracking_service:
        tracking_service = RealTimeTrackingService(db)
    return tracking_service