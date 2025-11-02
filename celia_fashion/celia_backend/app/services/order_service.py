"""
خدمة إدارة الطلبات الشاملة - CELIA FASHION
توفر خدمات متقدمة لإدارة الطلبات وحالاتها وتتبعها
"""

from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc, asc, func
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime, timedelta
from enum import Enum
import uuid
import json
import logging
from decimal import Decimal

from ..models import User, Order, OrderItem, Product, CartItem
from ..database import get_db

# إعداد نظام السجلات
logger = logging.getLogger(__name__)

class OrderStatus(Enum):
    """حالات الطلب"""
    PENDING = "pending"           # في انتظار التأكيد
    CONFIRMED = "confirmed"       # تم التأكيد
    PROCESSING = "processing"     # جاري المعالجة
    SHIPPED = "shipped"           # تم الشحن
    DELIVERED = "delivered"       # تم التسليم
    CANCELLED = "cancelled"       # ملغي
    REFUNDED = "refunded"         # مُسترد

class PaymentStatus(Enum):
    """حالات الدفع"""
    PENDING = "pending"           # في انتظار الدفع
    PAID = "paid"                 # مدفوع
    FAILED = "failed"             # فشل الدفع
    REFUNDED = "refunded"         # مُسترد

class OrderPriority(Enum):
    """أولويات الطلب"""
    NORMAL = "normal"             # عادي
    URGENT = "urgent"             # عاجل
    VIP = "vip"                   # مميز
    EXPRESS = "express"           # سريع

class OrderService:
    """خدمة إدارة الطلبات"""
    
    def __init__(self):
        self.states = {
            OrderStatus.PENDING: {
                'next': [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
                'prev': [],
                'display_name': 'في انتظار التأكيد'
            },
            OrderStatus.CONFIRMED: {
                'next': [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
                'prev': [OrderStatus.PENDING],
                'display_name': 'تم التأكيد'
            },
            OrderStatus.PROCESSING: {
                'next': [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
                'prev': [OrderStatus.CONFIRMED],
                'display_name': 'جاري المعالجة'
            },
            OrderStatus.SHIPPED: {
                'next': [OrderStatus.DELIVERED],
                'prev': [OrderStatus.PROCESSING],
                'display_name': 'تم الشحن'
            },
            OrderStatus.DELIVERED: {
                'next': [],
                'prev': [OrderStatus.SHIPPED],
                'display_name': 'تم التسليم'
            },
            OrderStatus.CANCELLED: {
                'next': [],
                'prev': [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PROCESSING],
                'display_name': 'ملغي'
            },
            OrderStatus.REFUNDED: {
                'next': [],
                'prev': [OrderStatus.DELIVERED],
                'display_name': 'مُسترد'
            }
        }

    def create_order_from_cart(self, user_id: int, db: Session) -> Dict[str, Any]:
        """إنشاء طلب من سلة التسوق"""
        try:
            # جلب عناصر السلة
            cart_items = db.query(CartItem).filter(
                CartItem.user_id == user_id
            ).all()
            
            if not cart_items:
                raise ValueError("سلة التسوق فارغة")
            
            # التحقق من توفر المخزون
            for item in cart_items:
                if item.product.quantity < item.quantity:
                    raise ValueError(f"كمية غير كافية من المنتج {item.product.name}")
            
            # حساب إجمالي الطلب
            subtotal = 0
            order_items_data = []
            
            for item in cart_items:
                item_total = item.quantity * item.product.price
                subtotal += item_total
                
                order_items_data.append({
                    'product_id': item.product_id,
                    'product_name': item.product.name,
                    'product_sku': item.product.sku,
                    'product_image': item.product.main_image,
                    'quantity': item.quantity,
                    'unit_price': item.product.price,
                    'total_price': item_total,
                    'color': item.color,
                    'size': item.size,
                    'customizations': item.customizations
                })
            
            # حساب تكاليف الشحن والضرائب (يمكن تحسينها)
            shipping_cost = self.calculate_shipping_cost(subtotal)
            tax_amount = self.calculate_tax(subtotal)
            total_amount = subtotal + shipping_cost + tax_amount
            
            # إنشاء رقم الطلب
            order_number = self.generate_order_number()
            
            # إنشاء الطلب
            order = Order(
                order_number=order_number,
                user_id=user_id,
                billing_name=cart_items[0].user.full_name if cart_items[0].user else "",
                billing_email=cart_items[0].user.email if cart_items[0].user else "",
                billing_phone=cart_items[0].user.phone if cart_items[0].user else "",
                billing_address=cart_items[0].user.address_line1 or "",
                billing_city=cart_items[0].user.city or "",
                billing_state=cart_items[0].user.state or "",
                billing_postal_code=cart_items[0].user.postal_code or "",
                billing_country=cart_items[0].user.country or "",
                subtotal=subtotal,
                shipping_cost=shipping_cost,
                tax_amount=tax_amount,
                total_amount=total_amount,
                status=OrderStatus.PENDING.value,
                payment_status=PaymentStatus.PENDING.value
            )
            
            db.add(order)
            db.flush()  # للحصول على ID الطلب
            
            # إنشاء عناصر الطلب
            for item_data in order_items_data:
                order_item = OrderItem(
                    order_id=order.id,
                    **item_data
                )
                db.add(order_item)
            
            # مسح عناصر السلة
            for cart_item in cart_items:
                db.delete(cart_item)
            
            db.commit()
            
            logger.info(f"تم إنشاء الطلب {order_number} بنجاح")
            
            return {
                'success': True,
                'order_id': order.id,
                'order_number': order_number,
                'total_amount': total_amount,
                'status': order.status,
                'message': 'تم إنشاء الطلب بنجاح'
            }
            
        except Exception as e:
            db.rollback()
            logger.error(f"خطأ في إنشاء الطلب: {str(e)}")
            raise

    def update_order_status(self, order_id: int, new_status: OrderStatus, 
                          user_id: int = None, db: Session = None) -> Dict[str, Any]:
        """تحديث حالة الطلب مع التحقق من صحة الانتقال"""
        try:
            # جلب الطلب
            order = db.query(Order).filter(Order.id == order_id).first()
            if not order:
                raise ValueError("الطلب غير موجود")
            
            # التحقق من صحة الانتقال
            current_status = OrderStatus(order.status)
            allowed_next = self.states[current_status]['next']
            
            if new_status not in allowed_next:
                raise ValueError(
                    f"لا يمكن الانتقال من حالة {current_status.value} إلى {new_status.value}"
                )
            
            # تحديث الحالة
            old_status = order.status
            order.status = new_status.value
            order.updated_at = datetime.utcnow()
            
            # تحديث التواريخ حسب الحالة
            if new_status == OrderStatus.CONFIRMED:
                order.confirmed_at = datetime.utcnow()
            elif new_status == OrderStatus.SHIPPED:
                order.shipped_at = datetime.utcnow()
            elif new_status == OrderStatus.DELIVERED:
                order.delivered_at = datetime.utcnow()
            
            db.commit()
            
            # إضافة حدث تتبع
            self.add_tracking_event(
                order_id=order_id,
                status=new_status.value,
                user_id=user_id,
                notes=f"تم تغيير الحالة من {old_status} إلى {new_status.value}",
                db=db
            )
            
            logger.info(f"تم تحديث حالة الطلب {order.order_number} إلى {new_status.value}")
            
            return {
                'success': True,
                'order_id': order_id,
                'old_status': old_status,
                'new_status': new_status.value,
                'status_name': self.states[new_status]['display_name'],
                'updated_at': order.updated_at.isoformat(),
                'message': 'تم تحديث حالة الطلب بنجاح'
            }
            
        except Exception as e:
            db.rollback()
            logger.error(f"خطأ في تحديث حالة الطلب: {str(e)}")
            raise

    def get_order_tracking_timeline(self, order_id: int, db: Session) -> Dict[str, Any]:
        """الحصول على خط زمني لتتبع الطلب"""
        try:
            order = db.query(Order).filter(Order.id == order_id).first()
            if not order:
                raise ValueError("الطلب غير موجود")
            
            # جمع الأحداث
            events = []
            
            # إضافة الأحداث الأساسية
            events.append({
                'status': order.status,
                'timestamp': order.created_at.isoformat(),
                'title': 'تم إنشاء الطلب',
                'description': 'تم تسجيل الطلب في النظام',
                'type': 'creation',
                'completed': True
            })
            
            if order.confirmed_at:
                events.append({
                    'status': 'confirmed',
                    'timestamp': order.confirmed_at.isoformat(),
                    'title': 'تم تأكيد الطلب',
                    'description': 'تم تأكيد الطلب ويبدأ التحضير',
                    'type': 'confirmation',
                    'completed': True
                })
            
            if order.shipped_at:
                events.append({
                    'status': 'shipped',
                    'timestamp': order.shipped_at.isoformat(),
                    'title': 'تم شحن الطلب',
                    'description': 'تم شحن الطلب وهو في الطريق',
                    'type': 'shipping',
                    'completed': True,
                    'tracking_info': self.get_tracking_info(order)
                })
            
            if order.delivered_at:
                events.append({
                    'status': 'delivered',
                    'timestamp': order.delivered_at.isoformat(),
                    'title': 'تم تسليم الطلب',
                    'description': 'تم تسليم الطلب بنجاح',
                    'type': 'delivery',
                    'completed': True
                })
            
            # إضافة الأحداث المخصصة
            custom_events = self.get_custom_tracking_events(order_id, db)
            events.extend(custom_events)
            
            # ترتيب الأحداث حسب الوقت
            events.sort(key=lambda x: x['timestamp'])
            
            # تحديد حالة التتبع الحالية
            current_status = OrderStatus(order.status)
            if current_status in [OrderStatus.DELIVERED, OrderStatus.CANCELLED, OrderStatus.REFUNDED]:
                tracking_status = 'completed'
            else:
                tracking_status = 'in_progress'
            
            return {
                'order_id': order_id,
                'order_number': order.order_number,
                'current_status': order.status,
                'status_name': self.states[current_status]['display_name'],
                'tracking_status': tracking_status,
                'timeline': events,
                'estimated_delivery': self.get_estimated_delivery(order, db),
                'last_updated': order.updated_at.isoformat()
            }
            
        except Exception as e:
            logger.error(f"خطأ في جلب خط زمني للطلب: {str(e)}")
            raise

    def generate_invoice_pdf(self, order_id: int, db: Session) -> Dict[str, Any]:
        """إنشاء فاتورة PDF للطلب"""
        try:
            from ..utils.reports import InvoiceGenerator
            
            order = db.query(Order).filter(Order.id == order_id).first()
            if not order:
                raise ValueError("الطلب غير موجود")
            
            # إنشاء المولد
            invoice_generator = InvoiceGenerator()
            
            # تحضير بيانات الفاتورة
            invoice_data = {
                'order_number': order.order_number,
                'order_date': order.created_at,
                'customer': {
                    'name': order.billing_name,
                    'email': order.billing_email,
                    'phone': order.billing_phone,
                    'address': order.billing_address,
                    'city': order.billing_city,
                    'state': order.billing_state,
                    'postal_code': order.billing_postal_code,
                    'country': order.billing_country
                },
                'items': []
            }
            
            # إضافة عناصر الطلب
            for item in order.items:
                invoice_data['items'].append({
                    'name': item.product_name,
                    'sku': item.product_sku,
                    'quantity': item.quantity,
                    'unit_price': item.unit_price,
                    'total_price': item.total_price,
                    'image': item.product_image
                })
            
            # تحضير ملخص المبلغ
            invoice_data['summary'] = {
                'subtotal': order.subtotal,
                'shipping_cost': order.shipping_cost,
                'tax_amount': order.tax_amount,
                'total_amount': order.total_amount,
                'currency': order.currency
            }
            
            # إنشاء ملف PDF
            pdf_path = invoice_generator.generate_invoice(invoice_data)
            
            return {
                'success': True,
                'pdf_path': pdf_path,
                'download_url': f'/api/orders/{order_id}/download-invoice',
                'message': 'تم إنشاء الفاتورة بنجاح'
            }
            
        except Exception as e:
            logger.error(f"خطأ في إنشاء الفاتورة: {str(e)}")
            raise

    def search_orders(self, search_params: Dict[str, Any], db: Session) -> Tuple[List[Dict], int]:
        """البحث المتقدم في الطلبات مع فلاتر"""
        try:
            query = db.query(Order)
            
            # تطبيق الفلاتر
            if search_params.get('order_number'):
                query = query.filter(Order.order_number.ilike(f"%{search_params['order_number']}%"))
            
            if search_params.get('customer_email'):
                query = query.filter(Order.billing_email.ilike(f"%{search_params['customer_email']}%"))
            
            if search_params.get('status'):
                query = query.filter(Order.status.in_(search_params['status']))
            
            if search_params.get('payment_status'):
                query = query.filter(Order.payment_status.in_(search_params['payment_status']))
            
            if search_params.get('date_from'):
                date_from = datetime.fromisoformat(search_params['date_from'])
                query = query.filter(Order.created_at >= date_from)
            
            if search_params.get('date_to'):
                date_to = datetime.fromisoformat(search_params['date_to'])
                query = query.filter(Order.created_at <= date_to)
            
            if search_params.get('amount_min'):
                query = query.filter(Order.total_amount >= search_params['amount_min'])
            
            if search_params.get('amount_max'):
                query = query.filter(Order.total_amount <= search_params['amount_max'])
            
            # ترتيب النتائج
            sort_by = search_params.get('sort_by', 'created_at')
            sort_order = search_params.get('sort_order', 'desc')
            
            if sort_order == 'desc':
                query = query.order_by(desc(getattr(Order, sort_by)))
            else:
                query = query.order_by(asc(getattr(Order, sort_by)))
            
            # حساب إجمالي النتائج
            total_count = query.count()
            
            # تطبيق التصفح
            limit = search_params.get('limit', 20)
            offset = search_params.get('offset', 0)
            
            orders = query.offset(offset).limit(limit).all()
            
            # تحويل النتائج
            results = []
            for order in orders:
                results.append({
                    'id': order.id,
                    'order_number': order.order_number,
                    'customer_name': order.billing_name,
                    'customer_email': order.billing_email,
                    'total_amount': order.total_amount,
                    'currency': order.currency,
                    'status': order.status,
                    'status_name': self.states[OrderStatus(order.status)]['display_name'],
                    'payment_status': order.payment_status,
                    'items_count': len(order.items),
                    'created_at': order.created_at.isoformat(),
                    'updated_at': order.updated_at.isoformat()
                })
            
            return results, total_count
            
        except Exception as e:
            logger.error(f"خطأ في البحث في الطلبات: {str(e)}")
            raise

    def get_order_analytics(self, period: str = '30d', db: Session = None) -> Dict[str, Any]:
        """إحصائيات وتحليلات الطلبات"""
        try:
            # تحديد الفترة الزمنية
            if period == '7d':
                start_date = datetime.utcnow() - timedelta(days=7)
            elif period == '30d':
                start_date = datetime.utcnow() - timedelta(days=30)
            elif period == '90d':
                start_date = datetime.utcnow() - timedelta(days=90)
            elif period == '1y':
                start_date = datetime.utcnow() - timedelta(days=365)
            else:
                start_date = datetime.utcnow() - timedelta(days=30)
            
            # إحصائيات أساسية
            total_orders = db.query(Order).filter(
                Order.created_at >= start_date
            ).count()
            
            completed_orders = db.query(Order).filter(
                and_(
                    Order.created_at >= start_date,
                    Order.status.in_([OrderStatus.DELIVERED.value, OrderStatus.REFUNDED.value])
                )
            ).count()
            
            cancelled_orders = db.query(Order).filter(
                and_(
                    Order.created_at >= start_date,
                    Order.status == OrderStatus.CANCELLED.value
                )
            ).count()
            
            # إجمالي المبيعات
            total_sales = db.query(func.sum(Order.total_amount)).filter(
                and_(
                    Order.created_at >= start_date,
                    Order.status != OrderStatus.CANCELLED.value
                )
            ).scalar() or 0
            
            # متوسط قيمة الطلب
            avg_order_value = total_sales / total_orders if total_orders > 0 else 0
            
            # معدل التحويل
            conversion_rate = (completed_orders / total_orders * 100) if total_orders > 0 else 0
            
            # الطلبات حسب الحالة
            status_distribution = {}
            for status in OrderStatus:
                count = db.query(Order).filter(
                    and_(
                        Order.created_at >= start_date,
                        Order.status == status.value
                    )
                ).count()
                status_distribution[status.value] = count
            
            # الطلبات حسب اليوم (آخر 30 يوم)
            daily_orders = []
            daily_sales = []
            
            for i in range(30):
                day = (datetime.utcnow() - timedelta(days=29-i)).date()
                day_start = datetime.combine(day, datetime.min.time())
                day_end = datetime.combine(day, datetime.max.time())
                
                day_order_count = db.query(Order).filter(
                    and_(
                        Order.created_at >= day_start,
                        Order.created_at <= day_end
                    )
                ).count()
                
                day_sales = db.query(func.sum(Order.total_amount)).filter(
                    and_(
                        Order.created_at >= day_start,
                        Order.created_at <= day_end,
                        Order.status != OrderStatus.CANCELLED.value
                    )
                ).scalar() or 0
                
                daily_orders.append({
                    'date': day.isoformat(),
                    'orders': day_order_count,
                    'sales': float(day_sales)
                })
            
            return {
                'period': period,
                'total_orders': total_orders,
                'completed_orders': completed_orders,
                'cancelled_orders': cancelled_orders,
                'total_sales': float(total_sales),
                'avg_order_value': float(avg_order_value),
                'conversion_rate': round(conversion_rate, 2),
                'status_distribution': status_distribution,
                'daily_data': daily_orders
            }
            
        except Exception as e:
            logger.error(f"خطأ في جلب إحصائيات الطلبات: {str(e)}")
            raise

    def calculate_shipping_cost(self, subtotal: float) -> float:
        """حساب تكلفة الشحن"""
        # منطق حساب الشحن - يمكن تحسينه
        if subtotal >= 200:  # شحن مجاني للطلبات الكبيرة
            return 0
        else:
            return 15.0  # تكلفة ثابتة

    def calculate_tax(self, subtotal: float) -> float:
        """حساب الضريبة"""
        return subtotal * 0.15  # ضريبة 15%

    def generate_order_number(self) -> str:
        """إنشاء رقم طلب فريد"""
        timestamp = datetime.utcnow().strftime("%Y%m%d%H%M%S")
        random_part = str(uuid.uuid4().int)[:6]
        return f"CELIA-{timestamp}-{random_part}"

    def add_tracking_event(self, order_id: int, status: str, user_id: int = None, 
                          notes: str = "", db: Session = None):
        """إضافة حدث تتبع مخصص"""
        # يمكن تنفيذ هذا في جدول منفصل للأحداث
        logger.info(f"Order {order_id} tracking event: {status} - {notes}")

    def get_custom_tracking_events(self, order_id: int, db: Session) -> List[Dict]:
        """جلب الأحداث المخصصة للطلب"""
        # يمكن جلب الأحداث من جدول منفصل
        return []

    def get_tracking_info(self, order: Order) -> Dict[str, Any]:
        """معلومات تتبع الشحن"""
        # يمكن ربط هذا مع نظام الشحن
        return {
            'tracking_number': f"TRK{order.order_number.replace('CELIA-', '')}",
            'carrier': 'شركة الشحن المحلية',
            'estimated_delivery': '2-3 أيام عمل'
        }

    def get_estimated_delivery(self, order: Order, db: Session) -> Dict[str, Any]:
        """تقدير موعد التسليم"""
        # منطق تقدير التسليم حسب الموقع والوقت
        if order.created_at:
            estimated_date = order.created_at + timedelta(days=7)
            return {
                'estimated_date': estimated_date.isoformat(),
                'method': 'شحن قياسي',
                'duration': '5-7 أيام عمل'
            }
        return None

# إنشاء مثيل عام للخدمة
order_service = OrderService()