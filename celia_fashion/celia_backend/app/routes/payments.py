"""
API routes للمدفوعات - Payment API Routes for CELIA FASHION DESIGN
نظام آمن لإدارة المدفوعات والطلبات
"""

from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta
import json

# استيراد المكونات المحلية
from ..database import get_db
from ..services.payment_service import PaymentGatewayManager
from ..models.payments import (
    PaymentTransaction, PaymentRefund, PaymentMethodToken,
    PaymentGateway, PaymentDispute, PaymentStatus, PaymentMethod
)

# إعداد الأمان
security = HTTPBearer()

# إنشاء router
router = APIRouter(prefix="/api/payments", tags=["payments"])

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    """التحقق من المستخدم الحالي"""
    # في التطبيق الحقيقي، يتم التحقق من صحة التوكن
    # هنا نستخدم مثال مبسط
    return {"user_id": "demo_user", "is_admin": True}

def get_payment_manager(db: Session = Depends(get_db)) -> PaymentGatewayManager:
    """إنشاء مدير المدفوعات"""
    return PaymentGatewayManager(db)

# ================================
# مسارات معالجة المدفوعات
# ================================

@router.post("/process", response_model=Dict[str, Any])
async def process_payment(
    payment_data: Dict[str, Any],
    current_user: dict = Depends(get_current_user),
    payment_manager: PaymentGatewayManager = Depends(get_payment_manager),
    db: Session = Depends(get_db)
):
    """
    معالجة مدفوعة جديدة
    """
    try:
        # التحقق من صحة البيانات
        required_fields = ['order_id', 'user_id', 'amount', 'payment_method']
        for field in required_fields:
            if field not in payment_data:
                raise HTTPException(status_code=400, detail=f"حقل {field} مطلوب")
        
        # إضافة معرف المستخدم إذا لم يكن موجود
        if payment_data['user_id'] != current_user['user_id'] and not current_user['is_admin']:
            raise HTTPException(status_code=403, detail="غير مخول للوصول")
        
        # معالجة المدفوعة
        result = await payment_manager.process_payment(payment_data)
        
        return {
            "success": result['success'],
            "data": result,
            "timestamp": datetime.now().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في معالجة المدفوعة: {str(e)}")

@router.post("/refund", response_model=Dict[str, Any])
async def refund_payment(
    refund_data: Dict[str, Any],
    background_tasks: BackgroundTasks,
    current_user: dict = Depends(get_current_user),
    payment_manager: PaymentGatewayManager = Depends(get_payment_manager),
    db: Session = Depends(get_db)
):
    """
    استرداد مدفوعة
    """
    try:
        # التحقق من الصلاحيات (الاسترداد يتطلب صلاحيات إدارية)
        if not current_user['is_admin']:
            raise HTTPException(status_code=403, detail="مطلوب صلاحيات إدارية للاسترداد")
        
        required_fields = ['transaction_id', 'amount', 'reason']
        for field in required_fields:
            if field not in refund_data:
                raise HTTPException(status_code=400, detail=f"حقل {field} مطلوب")
        
        # معالجة الاسترداد
        result = await payment_manager.refund_payment(
            refund_data['transaction_id'],
            refund_data['amount'],
            refund_data['reason'],
            current_user['user_id']
        )
        
        # إضافة مهمة في الخلفية لمعالجة الإشعارات
        if result['success']:
            background_tasks.add_task(
                send_refund_notifications,
                refund_data['transaction_id'],
                result['refund_id']
            )
        
        return {
            "success": result['success'],
            "data": result,
            "timestamp": datetime.now().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في الاسترداد: {str(e)}")

@router.get("/transaction/{transaction_id}", response_model=Dict[str, Any])
def get_transaction(
    transaction_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    استعلام تفاصيل معاملة
    """
    try:
        transaction = db.query(PaymentTransaction).filter(
            PaymentTransaction.transaction_id == transaction_id
        ).first()
        
        if not transaction:
            raise HTTPException(status_code=404, detail="المعاملة غير موجودة")
        
        # التحقق من الصلاحيات
        if (transaction.user_id != current_user['user_id'] and 
            not current_user['is_admin']):
            raise HTTPException(status_code=403, detail="غير مخول للوصول")
        
        return {
            "success": True,
            "data": {
                "transaction_id": transaction.transaction_id,
                "order_id": transaction.order_id,
                "user_id": transaction.user_id,
                "amount": transaction.amount,
                "currency": transaction.currency.value,
                "payment_method": transaction.payment_method.value,
                "status": transaction.status.value,
                "card_last_four": transaction.card_last_four,
                "card_brand": transaction.card_brand,
                "gateway_name": transaction.gateway_name,
                "fraud_score": transaction.fraud_score,
                "risk_level": transaction.risk_level,
                "refund_amount": transaction.refund_amount,
                "created_at": transaction.created_at.isoformat(),
                "completed_at": transaction.completed_at.isoformat() if transaction.completed_at else None,
                "metadata": json.loads(transaction.metadata) if transaction.metadata else {}
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في استعلام المعاملة: {str(e)}")

@router.get("/user/history", response_model=Dict[str, Any])
def get_user_payment_history(
    user_id: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    current_user: dict = Depends(get_current_user),
    payment_manager: PaymentGatewayManager = Depends(get_payment_manager),
    db: Session = Depends(get_db)
):
    """
    استعلام تاريخ معاملات المستخدم
    """
    try:
        # إذا لم يتم تحديد user_id، استخدم المستخدم الحالي
        target_user_id = user_id or current_user['user_id']
        
        # التحقق من الصلاحيات
        if (target_user_id != current_user['user_id'] and 
            not current_user['is_admin']):
            raise HTTPException(status_code=403, detail="غير مخول للوصول")
        
        # استعلام المعاملات
        transactions = db.query(PaymentTransaction).filter(
            PaymentTransaction.user_id == target_user_id
        ).order_by(PaymentTransaction.created_at.desc()).limit(limit).offset(offset).all()
        
        transaction_history = payment_manager.get_transaction_history(target_user_id, limit)
        
        return {
            "success": True,
            "data": {
                "transactions": transaction_history,
                "pagination": {
                    "limit": limit,
                    "offset": offset,
                    "total": len(transaction_history)
                }
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في استعلام التاريخ: {str(e)}")

# ================================
# مسارات إدارة المحفظة
# ================================

@router.post("/save-payment-method", response_model=Dict[str, Any])
async def save_payment_method(
    payment_method_data: Dict[str, Any],
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    حفظ طريقة دفع جديدة
    """
    try:
        required_fields = ['card_token', 'card_last_four', 'card_brand']
        for field in required_fields:
            if field not in payment_method_data:
                raise HTTPException(status_code=400, detail=f"حقل {field} مطلوب")
        
        # إنشاء رمز طريقة الدفع
        payment_method = PaymentMethodToken(
            user_id=current_user['user_id'],
            card_token=payment_method_data['card_token'],
            card_last_four=payment_method_data['card_last_four'],
            card_brand=payment_method_data['card_brand'],
            card_type=payment_method_data.get('card_type', 'credit'),
            expiry_month=payment_method_data.get('expiry_month'),
            expiry_year=payment_method_data.get('expiry_year'),
            cardholder_name=payment_method_data.get('cardholder_name'),
            is_default=payment_method_data.get('is_default', False)
        )
        
        db.add(payment_method)
        
        # إذا كان الطريقة الافتراضية، اجعل باقي الطرق غير افتراضية
        if payment_method_data.get('is_default', False):
            db.query(PaymentMethodToken).filter(
                PaymentMethodToken.user_id == current_user['user_id'],
                PaymentMethodToken.id != payment_method.id
            ).update({PaymentMethodToken.is_default: False})
        
        db.commit()
        db.refresh(payment_method)
        
        return {
            "success": True,
            "data": {
                "payment_method_id": payment_method.id,
                "card_last_four": payment_method.card_last_four,
                "card_brand": payment_method.card_brand,
                "is_default": payment_method.is_default,
                "created_at": payment_method.created_at.isoformat()
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"خطأ في حفظ طريقة الدفع: {str(e)}")

@router.get("/payment-methods", response_model=Dict[str, Any])
def get_user_payment_methods(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    استعلام طرق الدفع المحفوظة للمستخدم
    """
    try:
        payment_methods = db.query(PaymentMethodToken).filter(
            PaymentMethodToken.user_id == current_user['user_id'],
            PaymentMethodToken.is_active == True
        ).all()
        
        methods_data = [{
            "id": method.id,
            "card_last_four": method.card_last_four,
            "card_brand": method.card_brand,
            "card_type": method.card_type,
            "expiry_month": method.expiry_month,
            "expiry_year": method.expiry_year,
            "cardholder_name": method.cardholder_name,
            "is_default": method.is_default,
            "created_at": method.created_at.isoformat()
        } for method in payment_methods]
        
        return {
            "success": True,
            "data": {
                "payment_methods": methods_data,
                "total": len(methods_data)
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في استعلام طرق الدفع: {str(e)}")

@router.delete("/payment-method/{method_id}", response_model=Dict[str, Any])
def delete_payment_method(
    method_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    حذف طريقة دفع
    """
    try:
        payment_method = db.query(PaymentMethodToken).filter(
            PaymentMethodToken.id == method_id,
            PaymentMethodToken.user_id == current_user['user_id']
        ).first()
        
        if not payment_method:
            raise HTTPException(status_code=404, detail="طريقة الدفع غير موجودة")
        
        payment_method.is_active = False
        db.commit()
        
        return {
            "success": True,
            "message": "تم حذف طريقة الدفع بنجاح"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"خطأ في حذف طريقة الدفع: {str(e)}")

# ================================
# مسارات التحليلات والتقارير
# ================================

@router.get("/analytics", response_model=Dict[str, Any])
def get_payment_analytics(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    current_user: dict = Depends(get_current_user),
    payment_manager: PaymentGatewayManager = Depends(get_payment_manager)
):
    """
    تحليلات المدفوعات (للإدارة فقط)
    """
    try:
        # التحقق من الصلاحيات
        if not current_user['is_admin']:
            raise HTTPException(status_code=403, detail="مطلوب صلاحيات إدارية")
        
        # تحديد التواريخ
        if not start_date:
            start_date = (datetime.now() - timedelta(days=30)).isoformat()
        if not end_date:
            end_date = datetime.now().isoformat()
        
        start_dt = datetime.fromisoformat(start_date.replace('Z', '+00:00'))
        end_dt = datetime.fromisoformat(end_date.replace('Z', '+00:00'))
        
        # الحصول على التحليلات
        analytics = payment_manager.get_analytics(start_dt, end_dt)
        
        return {
            "success": True,
            "data": analytics
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في تحليلات المدفوعات: {str(e)}")

@router.get("/reports/daily", response_model=Dict[str, Any])
def get_daily_payment_report(
    date: Optional[str] = None,
    current_user: dict = Depends(get_current_user),
    payment_manager: PaymentGatewayManager = Depends(get_payment_manager),
    db: Session = Depends(get_db)
):
    """
    تقرير يومي للمدفوعات
    """
    try:
        # التحقق من الصلاحيات
        if not current_user['is_admin']:
            raise HTTPException(status_code=403, detail="مطلوب صلاحيات إدارية")
        
        # تحديد التاريخ
        if not date:
            target_date = datetime.now().date()
        else:
            target_date = datetime.fromisoformat(date).date()
        
        # استعلام المعاملات لليوم المحدد
        start_of_day = datetime.combine(target_date, datetime.min.time())
        end_of_day = datetime.combine(target_date, datetime.max.time())
        
        transactions = db.query(PaymentTransaction).filter(
            PaymentTransaction.created_at >= start_of_day,
            PaymentTransaction.created_at <= end_of_day
        ).all()
        
        # إحصائيات اليوم
        daily_stats = {
            'date': target_date.isoformat(),
            'total_transactions': len(transactions),
            'successful_transactions': len([t for t in transactions if t.status == PaymentStatus.COMPLETED]),
            'failed_transactions': len([t for t in transactions if t.status == PaymentStatus.FAILED]),
            'pending_transactions': len([t for t in transactions if t.status == PaymentStatus.PENDING]),
            'total_amount': sum(t.amount for t in transactions if t.status == PaymentStatus.COMPLETED),
            'total_refunds': sum(t.refund_amount for t in transactions),
            'gateway_fees': sum(t.gateway_fee for t in transactions if t.gateway_fee)
        }
        
        return {
            "success": True,
            "data": daily_stats
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في التقرير اليومي: {str(e)}")

# ================================
# مسارات إعدادات البوابات
# ================================

@router.get("/gateways", response_model=Dict[str, Any])
def get_payment_gateways(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    استعلام إعدادات بوابات الدفع (للإدارة فقط)
    """
    try:
        # التحقق من الصلاحيات
        if not current_user['is_admin']:
            raise HTTPException(status_code=403, detail="مطلوب صلاحيات إدارية")
        
        gateways = db.query(PaymentGateway).filter(
            PaymentGateway.is_active == True
        ).all()
        
        gateways_data = [{
            "id": gateway.id,
            "name": gateway.name,
            "display_name": gateway.display_name,
            "environment": gateway.environment,
            "supported_currencies": json.loads(gateway.supported_currencies) if gateway.supported_currencies else [],
            "supported_payment_methods": json.loads(gateway.supported_payment_methods) if gateway.supported_payment_methods else [],
            "minimum_amount": gateway.minimum_amount,
            "maximum_amount": gateway.maximum_amount,
            "requires_3ds": gateway.requires_3ds,
            "sort_order": gateway.sort_order,
            "created_at": gateway.created_at.isoformat()
        } for gateway in gateways]
        
        return {
            "success": True,
            "data": {
                "gateways": gateways_data,
                "total": len(gateways_data)
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في استعلام البوابات: {str(e)}")

# ================================
# وظائف مساعدة
# ================================

async def send_refund_notifications(transaction_id: str, refund_id: str):
    """إرسال إشعارات الاسترداد (مهمة في الخلفية)"""
    # يمكن تطوير نظام إشعارات متقدم هنا
    print(f"إرسال إشعارات الاسترداد للمعاملة {transaction_id} - الاسترداد {refund_id}")

@router.post("/webhook/stripe", response_model=Dict[str, Any])
async def stripe_webhook(
    request: Request,
    db: Session = Depends(get_db)
):
    """
    استقبال webhooks من Stripe
    """
    try:
        # في التطبيق الحقيقي، يتم التحقق من صحة التوقيع
        payload = await request.json()
        
        # معالجة أحداث مختلفة من Stripe
        event_type = payload.get('type')
        
        if event_type == 'payment_intent.succeeded':
            # تحديث حالة المعاملة
            payment_intent_id = payload['data']['object']['id']
            await update_transaction_status(payment_intent_id, PaymentStatus.COMPLETED, db)
        
        elif event_type == 'payment_intent.payment_failed':
            # تحديث حالة المعاملة
            payment_intent_id = payload['data']['object']['id']
            await update_transaction_status(payment_intent_id, PaymentStatus.FAILED, db)
        
        return {"success": True, "message": "Webhook تم معالجته بنجاح"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في معالجة webhook: {str(e)}")

async def update_transaction_status(gateway_transaction_id: str, status: PaymentStatus, db: Session):
    """تحديث حالة المعاملة"""
    transaction = db.query(PaymentTransaction).filter(
        PaymentTransaction.gateway_transaction_id == gateway_transaction_id
    ).first()
    
    if transaction:
        transaction.status = status
        if status == PaymentStatus.COMPLETED:
            transaction.completed_at = datetime.now()
        db.commit()

@router.post("/webhook/paypal", response_model=Dict[str, Any])
async def paypal_webhook(
    request: Request,
    db: Session = Depends(get_db)
):
    """
    استقبال webhooks من PayPal
    """
    try:
        payload = await request.json()
        
        # معالجة أحداث PayPal
        event_type = payload.get('event_type')
        
        if event_type == 'PAYMENT.CAPTURE.COMPLETED':
            # تحديث حالة المعاملة
            # معالجة منطق PayPal
            pass
        
        return {"success": True, "message": "Webhook PayPal تم معالجته بنجاح"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في معالجة webhook PayPal: {str(e)}")