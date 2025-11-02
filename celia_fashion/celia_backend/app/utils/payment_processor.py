"""
معالجات المدفوعات متعددة البوابات
يدعم Stripe و PayPal و STC Pay
"""

import asyncio
import logging
from abc import ABC, abstractmethod
from datetime import datetime, timedelta
from decimal import Decimal
from typing import Dict, List, Optional, Any, Union
import httpx
import jwt
import hashlib
import hmac
from enum import Enum

from pydantic import BaseModel, Field, validator

from app.models.payments import PaymentTransaction, PaymentGateway, PaymentMethod
from app.utils.fraud_detection import FraudDetectionService

logger = logging.getLogger(__name__)


class PaymentStatus(Enum):
    """حالات المدفوعات"""
    PENDING = "pending"
    PROCESSING = "processing"
    SUCCEEDED = "succeeded"
    FAILED = "failed"
    CANCELLED = "cancelled"
    REFUNDED = "refunded"
    PARTIALLY_REFUNDED = "partially_refunded"
    DISPUTED = "disputed"


class CurrencyCode(Enum):
    """رموز العملات المدعومة"""
    USD = "USD"
    EUR = "EUR"
    SAR = "SAR"
    AED = "AED"
    KWD = "KWD"
    BHD = "BHD"
    QAR = "QAR"
    OMR = "OMR"
    GBP = "GBP"
    JOD = "JOD"
    LBP = "LBP"
    EGP = "EGP"


class PaymentRequest(BaseModel):
    """طلب معالجة المدفوعة"""
    amount: Decimal = Field(..., description="المبلغ")
    currency: CurrencyCode = Field(..., description="العملة")
    customer_id: Optional[str] = Field(None, description="معرف العميل")
    customer_email: Optional[str] = Field(None, description="البريد الإلكتروني للعميل")
    customer_phone: Optional[str] = Field(None, description="رقم الهاتف")
    order_id: Optional[str] = Field(None, description="معرف الطلب")
    description: Optional[str] = Field(None, description="وصف العملية")
    payment_method_type: str = Field(..., description="نوع طريقة الدفع")
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict, description="بيانات إضافية")
    billing_address: Optional[Dict[str, Any]] = Field(default_factory=dict, description="عنوان الفواتير")
    shipping_address: Optional[Dict[str, Any]] = Field(default_factory=dict, description="عنوان الشحن")
    
    @validator('amount')
    def validate_amount(cls, v):
        if v <= 0:
            raise ValueError("المبلغ يجب أن يكون أكبر من صفر")
        return v


class PaymentResponse(BaseModel):
    """استجابة معالجة المدفوعة"""
    transaction_id: str = Field(..., description="معرف العملية")
    status: PaymentStatus = Field(..., description="حالة المدفوعة")
    amount: Decimal = Field(..., description="المبلغ")
    currency: CurrencyCode = Field(..., description="العملة")
    gateway_response: Dict[str, Any] = Field(default_factory=dict, description="استجابة البوابة")
    error_message: Optional[str] = Field(None, description="رسالة الخطأ")
    created_at: datetime = Field(default_factory=datetime.utcnow, description="تاريخ الإنشاء")


class RefundRequest(BaseModel):
    """طلب استرداد"""
    transaction_id: str = Field(..., description="معرف العملية الأساسية")
    amount: Optional[Decimal] = Field(None, description="مبلغ الاسترداد (اختياري)")
    reason: Optional[str] = Field(None, description="سبب الاسترداد")
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict, description="بيانات إضافية")


class RefundResponse(BaseModel):
    """استجابة الاسترداد"""
    refund_id: str = Field(..., description="معرف الاسترداد")
    transaction_id: str = Field(..., description="معرف العملية الأساسية")
    status: PaymentStatus = Field(..., description="حالة الاسترداد")
    amount: Decimal = Field(..., description="مبلغ الاسترداد")
    gateway_response: Dict[str, Any] = Field(default_factory=dict, description="استجابة البوابة")


class BasePaymentProcessor(ABC):
    """المعالج الأساسي للمدفوعات"""
    
    def __init__(self, gateway: PaymentGateway, config: Dict[str, Any]):
        self.gateway = gateway
        self.config = config
        self.fraud_detector = FraudDetectionService()
        
    @abstractmethod
    async def process_payment(self, request: PaymentRequest) -> PaymentResponse:
        """معالجة المدفوعة"""
        pass
        
    @abstractmethod
    async def refund_payment(self, request: RefundRequest) -> RefundResponse:
        """استرداد المدفوعة"""
        pass
        
    @abstractmethod
    async def verify_webhook(self, payload: str, signature: str) -> bool:
        """التحقق من صحة Webhook"""
        pass
        
    async def detect_fraud(self, request: PaymentRequest) -> Dict[str, Any]:
        """كشف الاحتيال"""
        return await self.fraud_detector.analyze_transaction(request)


class StripeProcessor(BasePaymentProcessor):
    """معالج Stripe"""
    
    def __init__(self, config: Dict[str, Any]):
        super().__init__(PaymentGateway.STRIPE, config)
        self.base_url = "https://api.stripe.com/v1"
        self.webhook_secret = config.get('webhook_secret')
        
    async def process_payment(self, request: PaymentRequest) -> PaymentResponse:
        """معالجة المدفوعة عبر Stripe"""
        try:
            # فحص الاحتيال
            fraud_check = await self.detect_fraud(request)
            if fraud_check.get('risk_level') == 'high':
                return PaymentResponse(
                    transaction_id="",
                    status=PaymentStatus.FAILED,
                    amount=request.amount,
                    currency=request.currency,
                    error_message="تم رفض المعاملة بسبب مخاطر عالية للاحتيال"
                )
            
            headers = {
                'Authorization': f"Bearer {self.config.get('api_key')}",
                'Content-Type': 'application/x-www-form-urlencoded'
            }
            
            data = {
                'amount': str(int(request.amount * 100)),  # تحويل إلى centavos
                'currency': request.currency.value.lower(),
                'description': request.description or f"دفع لطلب {request.order_id}",
                'metadata[order_id]': request.order_id or '',
                'metadata[customer_id]': request.customer_id or ''
            }
            
            # إضافة بيانات العميل
            if request.customer_email:
                data['receipt_email'] = request.customer_email
            if request.customer_phone:
                data['metadata[phone]'] = request.customer_phone
                
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.base_url}/payment_intents",
                    headers=headers,
                    data=data
                )
                
            result = response.json()
            
            if response.status_code == 200:
                return PaymentResponse(
                    transaction_id=result['id'],
                    status=PaymentStatus.PROCESSING,
                    amount=request.amount,
                    currency=request.currency,
                    gateway_response=result
                )
            else:
                return PaymentResponse(
                    transaction_id="",
                    status=PaymentStatus.FAILED,
                    amount=request.amount,
                    currency=request.currency,
                    error_message=result.get('error', {}).get('message', 'خطأ غير معروف')
                )
                
        except Exception as e:
            logger.error(f"خطأ في معالجة مدفوعة Stripe: {e}")
            return PaymentResponse(
                transaction_id="",
                status=PaymentStatus.FAILED,
                amount=request.amount,
                currency=request.currency,
                error_message=str(e)
            )
    
    async def refund_payment(self, request: RefundRequest) -> RefundResponse:
        """استرداد المدفوعة عبر Stripe"""
        try:
            headers = {
                'Authorization': f"Bearer {self.config.get('api_key')}",
                'Content-Type': 'application/x-www-form-urlencoded'
            }
            
            data = {'payment_intent': request.transaction_id}
            if request.amount:
                data['amount'] = str(int(request.amount * 100))
            if request.reason:
                data['metadata[reason]'] = request.reason
                
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.base_url}/refunds",
                    headers=headers,
                    data=data
                )
                
            result = response.json()
            
            if response.status_code == 200:
                return RefundResponse(
                    refund_id=result['id'],
                    transaction_id=request.transaction_id,
                    status=PaymentStatus.SUCCEEDED,
                    amount=request.amount or Decimal(result['amount']) / 100,
                    gateway_response=result
                )
            else:
                return RefundResponse(
                    refund_id="",
                    transaction_id=request.transaction_id,
                    status=PaymentStatus.FAILED,
                    amount=Decimal(0),
                    gateway_response=result
                )
                
        except Exception as e:
            logger.error(f"خطأ في استرداد Stripe: {e}")
            return RefundResponse(
                refund_id="",
                transaction_id=request.transaction_id,
                status=PaymentStatus.FAILED,
                amount=Decimal(0),
                gateway_response={"error": str(e)}
            )
    
    async def verify_webhook(self, payload: str, signature: str) -> bool:
        """التحقق من Webhook Stripe"""
        try:
            if not self.webhook_secret:
                return False
                
            # استخدام Stripe webhook verification
            expected_signature = hmac.new(
                self.webhook_secret.encode('utf-8'),
                payload.encode('utf-8'),
                hashlib.sha256
            ).hexdigest()
            
            # تحويل التوقيع
            signature_header = signature.split(',')
            timestamp = signature_header[0].split('=')[1]
            signatures = [sig.split('=')[1] for sig in signature_header[1:]]
            
            for sig in signatures:
                if hmac.new(
                    f"{timestamp}.{payload}".encode('utf-8'),
                    self.webhook_secret.encode('utf-8'),
                    hashlib.sha256
                ).hexdigest() == sig:
                    return True
                    
            return False
            
        except Exception as e:
            logger.error(f"خطأ في التحقق من webhook Stripe: {e}")
            return False


class PayPalProcessor(BasePaymentProcessor):
    """معالج PayPal"""
    
    def __init__(self, config: Dict[str, Any]):
        super().__init__(PaymentGateway.PAYPAL, config)
        self.base_url = "https://api-m.sandbox.paypal.com"  # للإنتاج: https://api-m.paypal.com
        self.client_id = config.get('client_id')
        self.client_secret = config.get('client_secret')
        self.access_token = None
        self.token_expiry = None
        
    async def _get_access_token(self) -> str:
        """الحصول على access token"""
        if self.access_token and self.token_expiry > datetime.utcnow():
            return self.access_token
            
        auth = httpx.BasicAuth(self.client_id, self.client_secret)
        data = {'grant_type': 'client_credentials'}
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/v1/oauth2/token",
                auth=auth,
                data=data
            )
            
        result = response.json()
        self.access_token = result['access_token']
        self.token_expiry = datetime.utcnow() + timedelta(seconds=result['expires_in'])
        
        return self.access_token
    
    async def process_payment(self, request: PaymentRequest) -> PaymentResponse:
        """معالجة المدفوعة عبر PayPal"""
        try:
            # فحص الاحتيال
            fraud_check = await self.detect_fraud(request)
            if fraud_check.get('risk_level') == 'high':
                return PaymentResponse(
                    transaction_id="",
                    status=PaymentStatus.FAILED,
                    amount=request.amount,
                    currency=request.currency,
                    error_message="تم رفض المعاملة بسبب مخاطر عالية للاحتيال"
                )
            
            token = await self._get_access_token()
            headers = {
                'Authorization': f"Bearer {token}",
                'Content-Type': 'application/json',
                'PayPal-Request-Id': f"order-{request.order_id or 'unknown'}"
            }
            
            # إنشاء الطلب
            order_data = {
                'intent': 'CAPTURE',
                'purchase_units': [{
                    'reference_id': request.order_id or 'order-001',
                    'amount': {
                        'currency_code': request.currency.value,
                        'value': str(request.amount)
                    },
                    'description': request.description or f"دفع لطلب {request.order_id}"
                }]
            }
            
            # إضافة بيانات العميل
            if request.customer_email:
                order_data['payer'] = {'email_address': request.customer_email}
            if request.billing_address:
                order_data['payment_source'] = {
                    'paypal': {
                        'experience_context': {
                            'payment_method_preference': 'UNRESTRICTED',
                            'brand_name': 'CELIA FASHION',
                            'locale': 'ar-SA',
                            'user_action': 'PAY_NOW'
                        }
                    }
                }
            
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.base_url}/v2/checkout/orders",
                    headers=headers,
                    json=order_data
                )
                
            result = response.json()
            
            if response.status_code == 201:
                return PaymentResponse(
                    transaction_id=result['id'],
                    status=PaymentStatus.PROCESSING,
                    amount=request.amount,
                    currency=request.currency,
                    gateway_response=result
                )
            else:
                return PaymentResponse(
                    transaction_id="",
                    status=PaymentStatus.FAILED,
                    amount=request.amount,
                    currency=request.currency,
                    error_message=result.get('message', 'خطأ غير معروف')
                )
                
        except Exception as e:
            logger.error(f"خطأ في معالجة مدفوعة PayPal: {e}")
            return PaymentResponse(
                transaction_id="",
                status=PaymentStatus.FAILED,
                amount=request.amount,
                currency=request.currency,
                error_message=str(e)
            )
    
    async def refund_payment(self, request: RefundRequest) -> RefundResponse:
        """استرداد المدفوعة عبر PayPal"""
        try:
            token = await self._get_access_token()
            headers = {
                'Authorization': f"Bearer {token}",
                'Content-Type': 'application/json'
            }
            
            refund_data = {}
            if request.amount:
                refund_data['amount'] = {
                    'value': str(request.amount),
                    'currency_code': 'USD'  # يمكن تحديد العملة حسب الطلب
                }
            if request.reason:
                refund_data['note_to_payer'] = request.reason
            
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.base_url}/v2/payments/captures/{request.transaction_id}/refund",
                    headers=headers,
                    json=refund_data
                )
                
            result = response.json()
            
            if response.status_code == 201:
                return RefundResponse(
                    refund_id=result['id'],
                    transaction_id=request.transaction_id,
                    status=PaymentStatus.SUCCEEDED,
                    amount=Decimal(result['amount']['value']),
                    gateway_response=result
                )
            else:
                return RefundResponse(
                    refund_id="",
                    transaction_id=request.transaction_id,
                    status=PaymentStatus.FAILED,
                    amount=Decimal(0),
                    gateway_response=result
                )
                
        except Exception as e:
            logger.error(f"خطأ في استرداد PayPal: {e}")
            return RefundResponse(
                refund_id="",
                transaction_id=request.transaction_id,
                status=PaymentStatus.FAILED,
                amount=Decimal(0),
                gateway_response={"error": str(e)}
            )
    
    async def verify_webhook(self, payload: str, signature: str) -> bool:
        """التحقق من Webhook PayPal"""
        try:
            # PayPal webhook verification
            token = await self._get_access_token()
            headers = {
                'Authorization': f"Bearer {token}",
                'Content-Type': 'application/json'
            }
            
            verification_data = {
                'auth_algo': 'SHA256withRSA',  # يمكن أن يختلف
                'cert_url': 'https://api.sandbox.paypal.com/v1/notifications/verify-webhook-signature',
                'transmission_id': signature,
                'transmission_sig': signature,
                'transmission_time': datetime.utcnow().isoformat(),
                'webhook_id': self.config.get('webhook_id'),
                'webhook_event': payload
            }
            
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.base_url}/v1/notifications/verify-webhook-signature",
                    headers=headers,
                    json=verification_data
                )
                
            result = response.json()
            return result.get('verification_status') == 'SUCCESS'
            
        except Exception as e:
            logger.error(f"خطأ في التحقق من webhook PayPal: {e}")
            return False


class STCPayProcessor(BasePaymentProcessor):
    """معالج STC Pay"""
    
    def __init__(self, config: Dict[str, Any]):
        super().__init__(PaymentGateway.STC_PAY, config)
        self.base_url = config.get('base_url', 'https://api.stc-pay.com')
        self.client_id = config.get('client_id')
        self.client_secret = config.get('client_secret')
        self.merchant_id = config.get('merchant_id')
        
    async def process_payment(self, request: PaymentRequest) -> PaymentResponse:
        """معالجة المدفوعة عبر STC Pay"""
        try:
            # فحص الاحتيال
            fraud_check = await self.detect_fraud(request)
            if fraud_check.get('risk_level') == 'high':
                return PaymentResponse(
                    transaction_id="",
                    status=PaymentStatus.FAILED,
                    amount=request.amount,
                    currency=request.currency,
                    error_message="تم رفض المعاملة بسبب مخاطر عالية للاحتيال"
                )
            
            # التحقق من صحة رقم الهاتف
            if not request.customer_phone or not request.customer_phone.startswith('966'):
                return PaymentResponse(
                    transaction_id="",
                    status=PaymentStatus.FAILED,
                    amount=request.amount,
                    currency=request.currency,
                    error_message="رقم الهاتف مطلوب ويدعم فقط أرقام السعودية"
                )
            
            headers = {
                'Content-Type': 'application/json',
                'Client-Id': self.client_id,
                'Client-Secret': self.client_secret,
                'Merchant-Id': self.merchant_id
            }
            
            payment_data = {
                'amount': {
                    'value': str(request.amount),
                    'currency': request.currency.value
                },
                'phone_number': request.customer_phone,
                'order_id': request.order_id or f"order-{datetime.utcnow().timestamp()}",
                'callback_url': self.config.get('callback_url'),
                'description': request.description or f"دفع لطلب {request.order_id}",
                'language': 'ar',
                'auto_capture': True
            }
            
            # إضافة بيانات إضافية
            if request.customer_email:
                payment_data['customer_email'] = request.customer_email
            if request.billing_address:
                payment_data['billing_address'] = request.billing_address
            if request.metadata:
                payment_data['metadata'] = request.metadata
            
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.base_url}/v1/payments",
                    headers=headers,
                    json=payment_data,
                    timeout=30.0
                )
                
            result = response.json()
            
            if response.status_code == 200:
                return PaymentResponse(
                    transaction_id=result['payment_id'],
                    status=PaymentStatus.PROCESSING,
                    amount=request.amount,
                    currency=request.currency,
                    gateway_response=result
                )
            else:
                error_message = result.get('error', {}).get('message', 'خطأ غير معروف')
                return PaymentResponse(
                    transaction_id="",
                    status=PaymentStatus.FAILED,
                    amount=request.amount,
                    currency=request.currency,
                    error_message=error_message
                )
                
        except Exception as e:
            logger.error(f"خطأ في معالجة مدفوعة STC Pay: {e}")
            return PaymentResponse(
                transaction_id="",
                status=PaymentStatus.FAILED,
                amount=request.amount,
                currency=request.currency,
                error_message=str(e)
            )
    
    async def refund_payment(self, request: RefundRequest) -> RefundResponse:
        """استرداد المدفوعة عبر STC Pay"""
        try:
            headers = {
                'Content-Type': 'application/json',
                'Client-Id': self.client_id,
                'Client-Secret': self.client_secret,
                'Merchant-Id': self.merchant_id
            }
            
            refund_data = {
                'payment_id': request.transaction_id,
                'reason': request.reason or 'استرداد تلقائي'
            }
            
            if request.amount:
                refund_data['amount'] = {
                    'value': str(request.amount),
                    'currency': 'SAR'  # STC Pay يدعم SAR أساسياً
                }
            
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.base_url}/v1/refunds",
                    headers=headers,
                    json=refund_data,
                    timeout=30.0
                )
                
            result = response.json()
            
            if response.status_code == 200:
                return RefundResponse(
                    refund_id=result['refund_id'],
                    transaction_id=request.transaction_id,
                    status=PaymentStatus.SUCCEEDED,
                    amount=Decimal(result.get('amount', {}).get('value', request.amount or 0)),
                    gateway_response=result
                )
            else:
                return RefundResponse(
                    refund_id="",
                    transaction_id=request.transaction_id,
                    status=PaymentStatus.FAILED,
                    amount=Decimal(0),
                    gateway_response=result
                )
                
        except Exception as e:
            logger.error(f"خطأ في استرداد STC Pay: {e}")
            return RefundResponse(
                refund_id="",
                transaction_id=request.transaction_id,
                status=PaymentStatus.FAILED,
                amount=Decimal(0),
                gateway_response={"error": str(e)}
            )
    
    async def verify_webhook(self, payload: str, signature: str) -> bool:
        """التحقق من Webhook STC Pay"""
        try:
            # التحقق من التوقيع باستخدام HMAC-SHA256
            expected_signature = hmac.new(
                self.client_secret.encode('utf-8'),
                payload.encode('utf-8'),
                hashlib.sha256
            ).hexdigest()
            
            return hmac.compare_digest(signature, expected_signature)
            
        except Exception as e:
            logger.error(f"خطأ في التحقق من webhook STC Pay: {e}")
            return False


class PaymentProcessorManager:
    """مدير معالجات المدفوعات"""
    
    def __init__(self):
        self.processors: Dict[PaymentGateway, BasePaymentProcessor] = {}
        self._initialize_processors()
    
    def _initialize_processors(self):
        """تهيئة المعالجات"""
        # إعدادات Stripe
        stripe_config = {
            'api_key': 'sk_test_...',  # يجب تعيينها من متغيرات البيئة
            'webhook_secret': 'whsec_...'  # يجب تعيينها من متغيرات البيئة
        }
        self.processors[PaymentGateway.STRIPE] = StripeProcessor(stripe_config)
        
        # إعدادات PayPal
        paypal_config = {
            'client_id': '...',  # يجب تعيينها من متغيرات البيئة
            'client_secret': '...',  # يجب تعيينها من متغيرات البيئة
            'webhook_id': '...'  # يجب تعيينها من متغيرات البيئة
        }
        self.processors[PaymentGateway.PAYPAL] = PayPalProcessor(paypal_config)
        
        # إعدادات STC Pay
        stc_pay_config = {
            'client_id': '...',  # يجب تعيينها من متغيرات البيئة
            'client_secret': '...',  # يجب تعيينها من متغيرات البيئة
            'merchant_id': '...',  # يجب تعيينها من متغيرات البيئة
            'callback_url': 'https://your-domain.com/api/payments/webhook/stc-pay'
        }
        self.processors[PaymentGateway.STC_PAY] = STCPayProcessor(stc_pay_config)
    
    def get_processor(self, gateway: PaymentGateway) -> Optional[BasePaymentProcessor]:
        """الحصول على معالج محدد"""
        return self.processors.get(gateway)
    
    async def process_payment(self, gateway: PaymentGateway, request: PaymentRequest) -> PaymentResponse:
        """معالجة المدفوعة باستخدام بوابة محددة"""
        processor = self.get_processor(gateway)
        if not processor:
            raise ValueError(f"البوابة {gateway} غير مدعومة")
        
        return await processor.process_payment(request)
    
    async def refund_payment(self, gateway: PaymentGateway, request: RefundRequest) -> RefundResponse:
        """استرداد المدفوعة باستخدام بوابة محددة"""
        processor = self.get_processor(gateway)
        if not processor:
            raise ValueError(f"البوابة {gateway} غير مدعومة")
        
        return await processor.refund_payment(request)
    
    async def verify_webhook(self, gateway: PaymentGateway, payload: str, signature: str) -> bool:
        """التحقق من Webhook"""
        processor = self.get_processor(gateway)
        if not processor:
            return False
        
        return await processor.verify_webhook(payload, signature)


# مثيل عام للمعالج
payment_manager = PaymentProcessorManager()