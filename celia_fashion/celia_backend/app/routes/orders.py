"""
مسارات الطلبات المزدوجة (جملة + قطاعي) - CELIA FASHION
إدارة متقدمة للطلبات مع دعم التجارة الدولية والأسعار المتدرجة
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query, BackgroundTasks
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import and_, or_, func, desc
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import json
import uuid

from ..database import get_db
from ..models import (
    User, Order, OrderItem, OrderApproval, WholesaleCustomer, 
    PricingTier, Currency, CreditTransaction, Product, BulkDiscount
)
from ..services.wholesale_pricing_service import WholesalePricingService
from ..schemas import ErrorResponse
from ..auth import get_current_active_user

router = APIRouter(prefix="/api/orders", tags=["الطلبات المزدوجة"])

# ==================== مسارات الطلبات الأساسية ====================

@router.get("/", response_model=Dict[str, Any])
async def get_orders(
    order_type: Optional[str] = Query(None, description="نوع الطلب (retail, wholesale)"),
    status: Optional[str] = Query(None, description="حالة الطلب"),
    skip: int = Query(0, ge=0, description="عدد الطلبات المراد تجاوزها"),
    limit: int = Query(20, ge=1, le=100, description="عدد الطلبات في الصفحة"),
    start_date: Optional[str] = Query(None, description="تاريخ البداية"),
    end_date: Optional[str] = Query(None, description="تاريخ النهاية"),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """الحصول على قائمة الطلبات مع فلترة متقدمة"""
    
    query = db.query(Order).options(
        joinedload(Order.user),
        joinedload(Order.wholesale_customer),
        joinedload(Order.items).joinedload(OrderItem.product)
    )
    
    # فلترة حسب نوع العميل
    if current_user.is_admin:
        # الأدمن يمكنه رؤية جميع الطلبات
        pass
    else:
        # المستخدم العادي يرى طلباته فقط
        query = query.filter(or_(
            Order.user_id == current_user.id,
            Order.guest_email == current_user.email
        ))
    
    # فلترة حسب نوع الطلب
    if order_type:
        query = query.filter(Order.order_type == order_type)
    
    # فلترة حسب الحالة
    if status:
        query = query.filter(Order.status == status)
    
    # فلترة حسب التاريخ
    if start_date:
        try:
            start_date = datetime.fromisoformat(start_date)
            query = query.filter(Order.created_at >= start_date)
        except ValueError:
            pass
    
    if end_date:
        try:
            end_date = datetime.fromisoformat(end_date)
            query = query.filter(Order.created_at <= end_date)
        except ValueError:
            pass
    
    # ترتيب وجلب النتائج
    total = query.count()
    orders = query.order_by(desc(Order.created_at)).offset(skip).limit(limit).all()
    
    # تنسيق النتائج
    orders_data = []
    for order in orders:
        orders_data.append({
            "id": order.id,
            "order_number": order.order_number,
            "order_type": order.order_type,
            "status": order.status,
            "total_amount": order.total_amount,
            "currency": order.currency,
            "customer_name": order.billing_name,
            "customer_email": order.billing_email,
            "item_count": len(order.items),
            "created_at": order.created_at.isoformat(),
            "wholesale_customer": order.wholesale_customer.company_name if order.wholesale_customer else None,
            "approval_status": order.approval_status
        })
    
    return {
        "orders": orders_data,
        "total": total,
        "page": skip // limit + 1 if limit > 0 else 1,
        "per_page": limit,
        "total_pages": (total + limit - 1) // limit
    }

@router.post("/", response_model=Dict[str, Any])
async def create_order(
    order_data: Dict[str, Any],
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """إنشاء طلب جديد مع دعم الطلبات المزدوجة"""
    
    try:
        # التحقق من البيانات المطلوبة
        required_fields = ['order_type', 'items', 'billing_info']
        for field in required_fields:
            if field not in order_data:
                raise HTTPException(status_code=400, detail=f"الحقل {field} مطلوب")
        
        order_type = order_data['order_type']
        items = order_data['items']
        billing_info = order_data['billing_info']
        
        # التحقق من عناصر الطلب
        if not items or len(items) == 0:
            raise HTTPException(status_code=400, detail="يجب أن يحتوي الطلب على عناصر")
        
        # التحقق من نوع العميل وإعدادات الجملة
        wholesale_customer_id = None
        customer_id = None
        
        if order_type == 'wholesale':
            # التحقق من عميل الجملة
            if 'wholesale_customer_id' not in order_data:
                raise HTTPException(status_code=400, detail="معرف عميل الجملة مطلوب للطلبات بالجملة")
            
            wholesale_customer_id = order_data['wholesale_customer_id']
            wholesale_customer = db.query(WholesaleCustomer).filter(
                WholesaleCustomer.id == wholesale_customer_id
            ).first()
            
            if not wholesale_customer:
                raise HTTPException(status_code=400, detail="عميل الجملة غير موجود")
            
            customer_id = wholesale_customer.user_id
        
        # إنشاء خدمة التسعير
        pricing_service = WholesalePricingService(db)
        
        # حساب إجمالي الطلب
        pricing_result = pricing_service.calculate_order_total(
            order_items=items,
            customer_type=order_type,
            customer_id=wholesale_customer_id,
            target_currency=order_data.get('currency', 'USD')
        )
        
        # التحقق من حد الائتمان للجملة
        if order_type == 'wholesale':
            credit_check = pricing_service.validate_credit_limit(
                customer_id=wholesale_customer_id,
                order_amount=pricing_result['total_amount']
            )
            
            if not credit_check['valid']:
                raise HTTPException(
                    status_code=400, 
                    detail=credit_check['message']
                )
        
        # إنشاء رقم الطلب
        order_number = f"ORD-{datetime.utcnow().strftime('%Y%m%d')}-{str(uuid.uuid4())[:8].upper()}"
        
        # إنشاء الطلب
        order = Order(
            order_number=order_number,
            user_id=customer_id,
            wholesale_customer_id=wholesale_customer_id,
            order_type=order_type,
            billing_name=billing_info.get('name'),
            billing_email=billing_info.get('email'),
            billing_phone=billing_info.get('phone'),
            billing_address=billing_info.get('address'),
            billing_city=billing_info.get('city'),
            billing_state=billing_info.get('state'),
            billing_postal_code=billing_info.get('postal_code'),
            billing_country=billing_info.get('country'),
            subtotal=pricing_result['subtotal'],
            shipping_cost=pricing_result['shipping_cost'],
            tax_amount=pricing_result['tax_amount'],
            discount_amount=pricing_result['total_discount'],
            total_amount=pricing_result['total_amount'],
            currency=pricing_result['currency'],
            status='pending'
        )
        
        # إضافة معلومات الشحن إذا وُجدت
        if 'shipping_info' in order_data:
            shipping_info = order_data['shipping_info']
            order.shipping_name = shipping_info.get('name')
            order.shipping_address = shipping_info.get('address')
            order.shipping_city = shipping_info.get('city')
            order.shipping_state = shipping_info.get('state')
            order.shipping_postal_code = shipping_info.get('postal_code')
            order.shipping_country = shipping_info.get('country')
        
        # تحديد حالة الموافقة
        approval_threshold = 5000  # دولار
        if order.total_amount >= approval_threshold:
            order.approval_status = 'pending'
        
        db.add(order)
        db.flush()  # للحصول على معرف الطلب
        
        # إنشاء عناصر الطلب
        for item_data, pricing in zip(items, pricing_result['items']):
            product = db.query(Product).filter(Product.id == item_data['product_id']).first()
            
            order_item = OrderItem(
                order_id=order.id,
                product_id=item_data['product_id'],
                product_name=product.name,
                product_sku=product.sku,
                product_image=product.main_image,
                quantity=item_data['quantity'],
                unit_price=pricing['unit_price'],
                total_price=pricing['total_price'],
                color=item_data.get('color'),
                size=item_data.get('size'),
                customizations=item_data.get('customizations')
            )
            
            db.add(order_item)
        
        # إنشاء سجل موافقة إذا لزم الأمر
        if order.approval_status == 'pending':
            approval = OrderApproval(
                order_id=order.id,
                approval_type='financial_limit',
                amount=order.total_amount,
                status='pending'
            )
            db.add(approval)
        
        # حجز الائتمان للطلبات بالجملة
        if order_type == 'wholesale':
            wholesale_customer.credit_balance += order.total_amount
            credit_transaction = CreditTransaction(
                customer_id=wholesale_customer_id,
                transaction_type='charge',
                amount=order.total_amount,
                order_id=order.id,
                description=f"حجز ائتمان للطلب {order_number}"
            )
            db.add(credit_transaction)
        
        db.commit()
        db.refresh(order)
        
        # إضافة مهام خلفية
        if order.approval_status == 'pending':
            background_tasks.add_task(
                send_approval_notification, order.id, db
            )
        
        background_tasks.add_task(
            update_inventory_async, order.id, db
        )
        
        return {
            "message": "تم إنشاء الطلب بنجاح",
            "order_id": order.id,
            "order_number": order.order_number,
            "status": order.status,
            "approval_status": order.approval_status,
            "total_amount": order.total_amount,
            "currency": order.currency,
            "requires_approval": order.approval_status == 'pending',
            "created_at": order.created_at.isoformat()
        }
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"خطأ في إنشاء الطلب: {str(e)}")

@router.get("/{order_id}", response_model=Dict[str, Any])
async def get_order(
    order_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """الحصول على تفاصيل طلب واحد"""
    
    query = db.query(Order).options(
        joinedload(Order.user),
        joinedload(Order.wholesale_customer),
        joinedload(Order.items).joinedload(OrderItem.product).joinedload(Product.categories),
        joinedload(Order.approvals),
        joinedload(Order.shipments)
    )
    
    # التحقق من الصلاحيات
    if current_user.is_admin:
        order = query.filter(Order.id == order_id).first()
    else:
        order = query.filter(and_(
            Order.id == order_id,
            or_(
                Order.user_id == current_user.id,
                Order.guest_email == current_user.email
            )
        )).first()
    
    if not order:
        raise HTTPException(status_code=404, detail="الطلب غير موجود")
    
    return format_order_response(order)

@router.put("/{order_id}", response_model=Dict[str, Any])
async def update_order(
    order_id: int,
    order_data: Dict[str, Any],
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """تحديث طلب موجود"""
    
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="الطلب غير موجود")
    
    # التحقق من الصلاحيات
    if not current_user.is_admin and order.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="غير مصرح لك بتحديث هذا الطلب")
    
    # الحقول المسموح بتحديثها
    allowed_fields = ['status', 'customer_notes', 'admin_notes']
    
    for field in allowed_fields:
        if field in order_data:
            setattr(order, field, order_data[field])
    
    order.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(order)
    
    return {
        "message": "تم تحديث الطلب بنجاح",
        "order_id": order.id,
        "updated_at": order.updated_at.isoformat()
    }

@router.delete("/{order_id}", response_model=Dict[str, Any])
async def cancel_order(
    order_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """إلغاء طلب"""
    
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="الطلب غير موجود")
    
    # التحقق من الصلاحيات
    if not current_user.is_admin and order.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="غير مصرح لك بإلغاء هذا الطلب")
    
    # التحقق من حالة الطلب
    if order.status in ['shipped', 'delivered', 'cancelled']:
        raise HTTPException(status_code=400, detail="لا يمكن إلغاء طلب في هذه الحالة")
    
    # تحديث حالة الطلب
    order.status = 'cancelled'
    order.approval_status = 'not_required'
    order.updated_at = datetime.utcnow()
    
    # إعادة تحرير الائتمان للجملة
    if order.order_type == 'wholesale' and order.wholesale_customer_id:
        wholesale_customer = db.query(WholesaleCustomer).filter(
            WholesaleCustomer.id == order.wholesale_customer_id
        ).first()
        
        if wholesale_customer:
            wholesale_customer.credit_balance -= order.total_amount
            
            # إنشاء سجل معاملة الائتمان
            credit_transaction = CreditTransaction(
                customer_id=order.wholesale_customer_id,
                transaction_type='refund',
                amount=-order.total_amount,
                order_id=order.id,
                description=f"استرداد ائتمان للطلب الملغي {order.order_number}"
            )
            db.add(credit_transaction)
    
    db.commit()
    
    return {
        "message": "تم إلغاء الطلب بنجاح",
        "order_id": order.id,
        "status": order.status
    }

# ==================== مسارات إضافية للطلبات المزدوجة ====================

@router.get("/wholesale/credit-status/{customer_id}", response_model=Dict[str, Any])
async def get_wholesale_credit_status(
    customer_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """الحصول على حالة الائتمان لعميل الجملة"""
    
    # التحقق من الصلاحيات
    if not current_user.is_admin:
        wholesale_customer = db.query(WholesaleCustomer).filter(
            and_(
                WholesaleCustomer.id == customer_id,
                WholesaleCustomer.user_id == current_user.id
            )
        ).first()
        
        if not wholesale_customer:
            raise HTTPException(status_code=403, detail="غير مصرح لك بعرض هذه المعلومات")
    
    pricing_service = WholesalePricingService(db)
    credit_status = pricing_service.get_wholesale_customer_credit_status(customer_id)
    
    return credit_status

@router.get("/pricing/currencies", response_model=Dict[str, Any])
async def get_supported_currencies(
    db: Session = Depends(get_db)
):
    """الحصول على العملات المدعومة وأسعار الصرف"""
    
    pricing_service = WholesalePricingService(db)
    currencies = pricing_service.get_currency_rates()
    
    return {
        "currencies": currencies,
        "default_currency": "USD"
    }

@router.post("/pricing/calculate", response_model=Dict[str, Any])
async def calculate_order_pricing(
    pricing_data: Dict[str, Any],
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """حساب سعر الطلب بدون إنشاؤه"""
    
    required_fields = ['order_type', 'items']
    for field in required_fields:
        if field not in pricing_data:
            raise HTTPException(status_code=400, detail=f"الحقل {field} مطلوب")
    
    pricing_service = WholesalePricingService(db)
    
    wholesale_customer_id = None
    if pricing_data['order_type'] == 'wholesale':
        wholesale_customer_id = pricing_data.get('wholesale_customer_id')
    
    result = pricing_service.calculate_order_total(
        order_items=pricing_data['items'],
        customer_type=pricing_data['order_type'],
        customer_id=wholesale_customer_id,
        target_currency=pricing_data.get('currency', 'USD')
    )
    
    return result

@router.post("/{order_id}/approve", response_model=Dict[str, Any])
async def approve_order(
    order_id: int,
    approval_data: Dict[str, Any],
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """موافقة على طلب كبير"""
    
    # التحقق من الصلاحيات (الأدمن فقط)
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="مطلوب صلاحيات الأدمن للموافقة")
    
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="الطلب غير موجود")
    
    if order.approval_status != 'pending':
        raise HTTPException(status_code=400, detail="الطلب لا يتطلب موافقة أو تم رفضه بالفعل")
    
    # إنشاء الموافقة
    approval = OrderApproval(
        order_id=order.id,
        approval_type=approval_data.get('approval_type', 'financial_limit'),
        amount=order.total_amount,
        status='approved',
        approved_by=current_user.id,
        approved_at=datetime.utcnow(),
        approval_notes=approval_data.get('notes')
    )
    
    # تحديث الطلب
    order.approval_status = 'approved'
    order.approved_by = current_user.id
    order.approved_at = datetime.utcnow()
    order.approval_notes = approval_data.get('notes')
    order.status = 'confirmed'
    order.confirmed_at = datetime.utcnow()
    
    db.add(approval)
    db.commit()
    
    return {
        "message": "تمت الموافقة على الطلب بنجاح",
        "order_id": order.id,
        "approved_at": order.approved_at.isoformat(),
        "approved_by": current_user.full_name
    }

@router.post("/{order_id}/reject", response_model=Dict[str, Any])
async def reject_order(
    order_id: int,
    rejection_data: Dict[str, Any],
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """رفض طلب كبير"""
    
    # التحقق من الصلاحيات
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="مطلوب صلاحيات الأدمن للرفض")
    
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="الطلب غير موجود")
    
    if order.approval_status != 'pending':
        raise HTTPException(status_code=400, detail="الطلب لا يتطلب موافقة أو تم رفضه بالفعل")
    
    # إنشاء الرفض
    approval = OrderApproval(
        order_id=order.id,
        approval_type=rejection_data.get('approval_type', 'financial_limit'),
        amount=order.total_amount,
        status='rejected',
        approved_by=current_user.id,
        approved_at=datetime.utcnow(),
        rejection_reason=rejection_data.get('reason')
    )
    
    # تحديث الطلب
    order.approval_status = 'rejected'
    order.status = 'cancelled'
    order.updated_at = datetime.utcnow()
    
    # إعادة تحرير الائتمان
    if order.order_type == 'wholesale' and order.wholesale_customer_id:
        wholesale_customer = db.query(WholesaleCustomer).filter(
            WholesaleCustomer.id == order.wholesale_customer_id
        ).first()
        
        if wholesale_customer:
            wholesale_customer.credit_balance -= order.total_amount
            
            credit_transaction = CreditTransaction(
                customer_id=order.wholesale_customer_id,
                transaction_type='refund',
                amount=-order.total_amount,
                order_id=order.id,
                description=f"استرداد ائتمان للطلب المرفوض {order.order_number}"
            )
            db.add(credit_transaction)
    
    db.add(approval)
    db.commit()
    
    return {
        "message": "تم رفض الطلب",
        "order_id": order.id,
        "rejection_reason": rejection_data.get('reason')
    }

# ==================== دوال مساعدة ====================

def format_order_response(order: Order) -> Dict[str, Any]:
    """تنسيق استجابة الطلب"""
    return {
        "id": order.id,
        "order_number": order.order_number,
        "order_type": order.order_type,
        "status": order.status,
        "approval_status": order.approval_status,
        "total_amount": order.total_amount,
        "subtotal": order.subtotal,
        "shipping_cost": order.shipping_cost,
        "tax_amount": order.tax_amount,
        "discount_amount": order.discount_amount,
        "currency": order.currency,
        "customer_info": {
            "name": order.billing_name,
            "email": order.billing_email,
            "phone": order.billing_phone,
            "address": {
                "line1": order.billing_address,
                "city": order.billing_city,
                "state": order.billing_state,
                "postal_code": order.billing_postal_code,
                "country": order.billing_country
            }
        },
        "shipping_info": {
            "name": order.shipping_name,
            "address": order.shipping_address,
            "city": order.shipping_city,
            "state": order.shipping_state,
            "postal_code": order.shipping_postal_code,
            "country": order.shipping_country
        } if order.shipping_address else None,
        "items": [
            {
                "id": item.id,
                "product_id": item.product_id,
                "product_name": item.product_name,
                "sku": item.product_sku,
                "quantity": item.quantity,
                "unit_price": item.unit_price,
                "total_price": item.total_price,
                "color": item.color,
                "size": item.size,
                "image": item.product_image
            }
            for item in order.items
        ],
        "approvals": [
            {
                "id": approval.id,
                "approval_type": approval.approval_type,
                "status": approval.status,
                "amount": approval.amount,
                "approved_at": approval.approved_at.isoformat() if approval.approved_at else None,
                "notes": approval.approval_notes,
                "rejection_reason": approval.rejection_reason
            }
            for approval in order.approvals
        ],
        "wholesale_customer": {
            "id": order.wholesale_customer.id,
            "company_name": order.wholesale_customer.company_name,
            "credit_limit": order.wholesale_customer.credit_limit,
            "credit_balance": order.wholesale_customer.credit_balance
        } if order.wholesale_customer else None,
        "created_at": order.created_at.isoformat(),
        "updated_at": order.updated_at.isoformat(),
        "confirmed_at": order.confirmed_at.isoformat() if order.confirmed_at else None,
        "shipped_at": order.shipped_at.isoformat() if order.shipped_at else None,
        "delivered_at": order.delivered_at.isoformat() if order.delivered_at else None,
        "customer_notes": order.customer_notes,
        "admin_notes": order.admin_notes
    }

async def send_approval_notification(order_id: int, db: Session):
    """إرسال إشعار الموافقة (مهمة خلفية)"""
    # تنفيذ إرسال الإشعار
    pass

async def update_inventory_async(order_id: int, db: Session):
    """تحديث المخزون (مهمة خلفية)"""
    # تنفيذ تحديث المخزون
    pass