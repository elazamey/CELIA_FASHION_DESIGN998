# دليل نظام الشحن والمدفوعات الدولي - CELIA FASHION

## نظرة عامة

نظام شامل للشحن الدولي ومعالجة المدفوعات يدعم العملات المتعددة والرسوم الجمركية للعملاء العرب والغربيين. يوفر تكاملاً متعدد البوابات مع دعم شامل للشفافية والتتبع.

## المحتويات

1. [المقدمة](#المقدمة)
2. [البنية التقنية](#البنية-التقنية)
3. [إعداد البيئة](#إعداد-البيئة)
4. [نماذج قاعدة البيانات](#نماذج-قاعدة-البيانات)
5. [خدمات Backend](#خدمات-backend)
6. [معالجات المدفوعات](#معالجات-المدفوعات)
7. [واجهات API](#واجهات-api)
8. [مكونات Frontend](#مكونات-frontend)
9. [أمثلة الاستخدام](#أمثلة-الاستخدام)
10. [التكاملات الخارجية](#التكاملات-الخارجية)
11. [الأمان والحماية](#الأمان-والحماية)
12. [مراقبة الأخطاء](#مراقبة-الأخطاء)
13. [أفضل الممارسات](#أفضل-الممارسات)

---

## المقدمة

### الأهداف الرئيسية

- **الشحن الدولي المتعدد**: دعم DHL، FedEx، أرامكس، وشركات شحن محلية
- **المدفوعات متعددة البوابات**: Stripe، PayPal، STC Pay
- **العملات المتعددة**: 12 عملة مع أسعار صرف ديناميكية
- **الرسوم الجمركية**: حساب تلقائي للرسوم والضرائب
- **التتبع المباشر**: مراقبة الشحنات في الوقت الفعلي
- **إدارة الائتمان**: شروط دفع مرنة للعملاء الكبار

### الميزات المتقدمة

- **كشف الاحتيال**: نظام ذكي لحماية المعاملات
- **التقارير المتقدمة**: إحصائيات شاملة ومفصلة
- **الإشعارات الذكية**: تحديثات تلقائية للعملاء
- **دعم اللغات**: عربي وإنجليزي مع RTL/LTR

---

## البنية التقنية

### التقنيات المستخدمة

```yaml
Backend:
  - FastAPI: إطار عمل APIs سريع
  - SQLAlchemy: ORM مع نماذج معقدة
  - PostgreSQL: قاعدة بيانات رئيسية
  - Redis: التخزين المؤقت
  - Celery: معالجة المهام الخلفية

Frontend:
  - Next.js: إطار عمل React متقدم
  - TypeScript: برمجة آمنة
  - Tailwind CSS: تصميم مرن
  - Chart.js: الرسوم البيانية

التكاملات:
  - Stripe API: المدفوعات الدولية
  - PayPal API: المدفوعات العالمية
  - STC Pay API: المدفوعات السعودية
  - DHL/FedEx APIs: خدمات الشحن
  - Currency APIs: أسعار الصرف
```

### هيكل المشروع

```
celia_fashion/
├── celia_backend/
│   ├── app/
│   │   ├── models/
│   │   │   ├── shipping.py (517 سطر)
│   │   │   ├── payments.py (312 سطر)
│   │   │   └── currency_models.py (452 سطر)
│   │   ├── routes/
│   │   │   ├── shipping.py (472 سطر)
│   │   │   └── payments.py (562 سطر)
│   │   ├── services/
│   │   │   ├── shipping_service.py (970+ سطر)
│   │   │   └── payment_service.py (496+ سطر)
│   │   └── utils/
│   │       ├── customs_calculator.py (481 سطر)
│   │       └── payment_processor.py (735 سطر)
│   └── requirements.txt
├── celia_frontend/
│   ├── components/
│   │   ├── Shipping/
│   │   │   ├── ShippingCalculator.tsx (626 سطر)
│   │   │   ├── ShipmentTracker.tsx (661 سطر)
│   │   │   ├── CarrierManagement.tsx (964 سطر)
│   │   │   └── index.ts (8 سطور)
│   │   ├── Payments/
│   │   │   ├── PaymentDashboard.tsx (801 سطر)
│   │   │   ├── InvoiceManagement.tsx (863 سطر)
│   │   │   └── index.ts (7 سطور)
│   └── pages/
│       └── admin/
│           ├── shipping/index.tsx (337 سطر)
│           └── payments/index.tsx (416 سطر)
└── docs/
    └── SHIPPING_PAYMENTS_SYSTEM_GUIDE.md
```

---

## إعداد البيئة

### متغيرات البيئة المطلوبة

```bash
# إعداد قاعدة البيانات
DATABASE_URL=postgresql://user:password@localhost/celia_fashion
REDIS_URL=redis://localhost:6379

# إعدادات Stripe
STRIPE_API_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

# إعدادات PayPal
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
PAYPAL_WEBHOOK_ID=...
PAYPAL_MODE=sandbox  # أو live للإنتاج

# إعدادات STC Pay
STC_PAY_CLIENT_ID=...
STC_PAY_CLIENT_SECRET=...
STC_PAY_MERCHANT_ID=...
STC_PAY_CALLBACK_URL=https://yourdomain.com/api/payments/webhook/stc-pay

# شركات الشحن
DHL_API_KEY=...
DHL_API_SECRET=...
FEDEX_API_KEY=...
FEDEX_SECRET_KEY=...
ARAMEX_API_KEY=...
ARAMEX_API_SECRET=...

# إعدادات البريد الإلكتروني
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# إعدادات الأمان
JWT_SECRET_KEY=your-jwt-secret-key
ENCRYPTION_KEY=your-32-char-encryption-key
```

### تثبيت المتطلبات

```bash
# Backend
cd celia_fashion/celia_backend
pip install -r requirements.txt

# Frontend
cd celia_fashion/celia_frontend
npm install
```

### تشغيل النظام

```bash
# تشغيل Backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# تشغيل Frontend
npm run dev
```

---

## نماذج قاعدة البيانات

### نماذج الشحن (Shipping Models)

```python
# ShippingCarrier - شركات الشحن
class ShippingCarrier(BaseModel):
    id: int
    name: str
    code: str  # DHL, FEDEX, ARAMEX
    api_endpoint: str
    tracking_url_template: str
    supported_countries: List[str]
    service_types: List[str]
    is_active: bool
    created_at: datetime

# ShippingZone - مناطق الشحن
class ShippingZone(BaseModel):
    id: int
    name: str
    countries: List[str]
    shipping_rates: List[ShippingRate]
    customs_requirements: str
    delivery_time_min: int
    delivery_time_max: int

# Shipment - الشحنة
class Shipment(BaseModel):
    id: str
    order_id: str
    carrier_code: str
    tracking_number: str
    status: ShipmentStatus
    origin_address: Address
    destination_address: Address
    package_details: PackageInfo
    shipping_cost: Decimal
    customs_cost: Decimal
    total_cost: Decimal
    estimated_delivery: datetime
    actual_delivery: Optional[datetime]

# TrackingEvent - أحداث التتبع
class TrackingEvent(BaseModel):
    id: str
    shipment_id: str
    event_type: TrackingEventType
    description: str
    location: str
    timestamp: datetime
    is_public: bool
```

### نماذج المدفوعات (Payment Models)

```python
# PaymentTransaction - معاملات الدفع
class PaymentTransaction(BaseModel):
    id: str
    order_id: str
    gateway: PaymentGateway
    amount: Decimal
    currency: str
    status: PaymentStatus
    gateway_transaction_id: str
    customer_id: Optional[str]
    payment_method: PaymentMethod
    metadata: Dict[str, Any]
    created_at: datetime
    processed_at: Optional[datetime]

# PaymentGateway - بوابات الدفع
class PaymentGateway(BaseModel):
    id: int
    name: str
    gateway_type: PaymentGatewayType
    api_key: str
    api_secret: str
    webhook_url: str
    supported_currencies: List[str]
    is_active: bool
    config: Dict[str, Any]

# PaymentRefund - استردادات المدفوعات
class PaymentRefund(BaseModel):
    id: str
    transaction_id: str
    amount: Decimal
    reason: str
    status: PaymentStatus
    gateway_refund_id: str
    processed_at: Optional[datetime]
```

### نماذج العملات (Currency Models)

```python
# Currency - العملات
class Currency(BaseModel):
    code: str  # USD, SAR, EUR
    name: str
    symbol: str
    decimal_places: int
    is_base_currency: bool
    is_active: bool

# ExchangeRate - أسعار الصرف
class ExchangeRate(BaseModel):
    id: int
    from_currency: str
    to_currency: str
    rate: Decimal
    source: str  # API مصدر السعر
    last_updated: datetime
    is_base_pair: bool

# CurrencyConversion - تحويلات العملات
class CurrencyConversion(BaseModel):
    id: str
    amount: Decimal
    from_currency: str
    to_currency: str
    exchange_rate: Decimal
    converted_amount: Decimal
    conversion_fee: Decimal
    total_cost: Decimal
    created_at: datetime
```

---

## خدمات Backend

### خدمة الشحن (Shipping Service)

```python
from app.services.shipping_service import ShippingService

# إنشاء مثيل الخدمة
shipping_service = ShippingService()

# حساب تكاليف الشحن
async def calculate_shipping_cost(
    origin_country: str,
    destination_country: str,
    weight: float,
    dimensions: Dict[str, float],
    service_type: str = "standard"
) -> ShippingCalculation:
    return await shipping_service.calculate_shipping_cost(
        origin_country=origin_country,
        destination_country=destination_country,
        weight=weight,
        dimensions=dimensions,
        service_type=service_type
    )

# إنشاء شحنة
async def create_shipment(
    order_id: str,
    carrier_code: str,
    sender_info: Address,
    recipient_info: Address,
    package_info: PackageInfo
) -> Shipment:
    return await shipping_service.create_shipment(
        order_id=order_id,
        carrier_code=carrier_code,
        sender_info=sender_info,
        recipient_info=recipient_info,
        package_info=package_info
    )

# تتبع الشحنة
async def track_shipment(tracking_number: str, carrier_code: str) -> List[TrackingEvent]:
    return await shipping_service.track_shipment(
        tracking_number=tracking_number,
        carrier_code=carrier_code
    )
```

### خدمة المدفوعات (Payment Service)

```python
from app.services.payment_service import PaymentService

# إنشاء مثيل الخدمة
payment_service = PaymentService()

# معالجة الدفع
async def process_payment(
    order_id: str,
    amount: Decimal,
    currency: str,
    gateway: PaymentGateway,
    payment_method: Dict[str, Any]
) -> PaymentResult:
    return await payment_service.process_payment(
        order_id=order_id,
        amount=amount,
        currency=currency,
        gateway=gateway,
        payment_method=payment_method
    )

# استرداد المدفوعة
async def refund_payment(
    transaction_id: str,
    amount: Optional[Decimal] = None,
    reason: str = ""
) -> RefundResult:
    return await payment_service.refund_payment(
        transaction_id=transaction_id,
        amount=amount,
        reason=reason
    )

# فحص الاحتيال
async def check_fraud_risk(payment_data: Dict[str, Any]) -> FraudCheckResult:
    return await payment_service.check_fraud_risk(payment_data)
```

### حاسبة الرسوم الجمركية

```python
from app.utils.customs_calculator import CustomsCalculator

# إنشاء مثيل الحاسبة
customs_calc = CustomsCalculator()

# حساب الرسوم الجمركية
async def calculate_customs_duties(
    product_value: Decimal,
    product_category: str,
    origin_country: str,
    destination_country: str,
    hs_code: str
) -> CustomsCalculation:
    return await customs_calc.calculate_duties(
        product_value=product_value,
        product_category=product_category,
        origin_country=origin_country,
        destination_country=destination_country,
        hs_code=hs_code
    )

# حساب ضريبة القيمة المضافة
async def calculate_vat(
    subtotal: Decimal,
    customs_duties: Decimal,
    destination_country: str
) -> VATCalculation:
    return await customs_calc.calculate_vat(
        subtotal=subtotal,
        customs_duties=customs_duties,
        destination_country=destination_country
    )
```

---

## معالجات المدفوعات

### معالج Stripe

```python
from app.utils.payment_processor import StripeProcessor

# إعداد المعالج
stripe_config = {
    'api_key': 'sk_test_...',
    'webhook_secret': 'whsec_...'
}
stripe_processor = StripeProcessor(stripe_config)

# معالجة الدفع
async def process_stripe_payment(
    amount: Decimal,
    currency: CurrencyCode,
    customer_email: str,
    order_id: str
) -> PaymentResponse:
    request = PaymentRequest(
        amount=amount,
        currency=currency,
        customer_email=customer_email,
        order_id=order_id,
        payment_method_type="card"
    )
    return await stripe_processor.process_payment(request)

# استرداد المدفوعة
async def refund_stripe_payment(transaction_id: str, amount: Decimal) -> RefundResponse:
    request = RefundRequest(
        transaction_id=transaction_id,
        amount=amount,
        reason="عميل يطلب الاسترداد"
    )
    return await stripe_processor.refund_payment(request)
```

### معالج PayPal

```python
from app.utils.payment_processor import PayPalProcessor

# إعداد المعالج
paypal_config = {
    'client_id': '...',
    'client_secret': '...',
    'webhook_id': '...'
}
paypal_processor = PayPalProcessor(paypal_config)

# معالجة الدفع
async def process_paypal_payment(
    amount: Decimal,
    currency: CurrencyCode,
    customer_email: str,
    order_id: str
) -> PaymentResponse:
    request = PaymentRequest(
        amount=amount,
        currency=currency,
        customer_email=customer_email,
        order_id=order_id,
        payment_method_type="paypal"
    )
    return await paypal_processor.process_payment(request)
```

### معالج STC Pay

```python
from app.utils.payment_processor import STCPayProcessor

# إعداد المعالج
stc_pay_config = {
    'client_id': '...',
    'client_secret': '...',
    'merchant_id': '...',
    'callback_url': 'https://yourdomain.com/api/payments/webhook/stc-pay'
}
stc_pay_processor = STCPayProcessor(stc_pay_config)

# معالجة الدفع
async def process_stc_pay_payment(
    amount: Decimal,
    customer_phone: str,
    order_id: str
) -> PaymentResponse:
    request = PaymentRequest(
        amount=amount,
        currency=CurrencyCode.SAR,
        customer_phone=customer_phone,
        order_id=order_id,
        payment_method_type="mobile_wallet"
    )
    return await stc_pay_processor.process_payment(request)
```

---

## واجهات API

### APIs الشحن

```http
# حساب تكاليف الشحن
POST /api/shipping/calculate-cost
Content-Type: application/json

{
  "origin_country": "SA",
  "destination_country": "US", 
  "weight": 2.5,
  "dimensions": {
    "length": 30,
    "width": 20,
    "height": 10
  },
  "service_type": "express"
}

# إنشاء شحنة
POST /api/shipments/create
Content-Type: application/json

{
  "order_id": "ORD-123456",
  "carrier_code": "DHL",
  "sender_info": {
    "name": "متجر سيليا للأزياء",
    "address": "الرياض، المملكة العربية السعودية",
    "phone": "+966501234567"
  },
  "recipient_info": {
    "name": "أحمد محمد",
    "address": "New York, USA",
    "phone": "+1234567890"
  },
  "package_info": {
    "weight": 2.5,
    "dimensions": {"length": 30, "width": 20, "height": 10},
    "description": "ملابس نسائية",
    "value": 500.00
  }
}

# تتبع الشحنة
GET /api/shipping/track/{tracking_number}?carrier={carrier_code}

# الحصول على شركات الشحن المتاحة
GET /api/shipping/carriers

# الحصول على مناطق الشحن
GET /api/shipping/zones
```

### APIs المدفوعات

```http
# معالجة الدفع
POST /api/payments/process
Content-Type: application/json

{
  "order_id": "ORD-123456",
  "amount": 500.00,
  "currency": "SAR",
  "gateway": "STRIPE",
  "payment_method": {
    "type": "card",
    "card_number": "4242424242424242",
    "expiry_month": 12,
    "expiry_year": 2025,
    "cvc": "123"
  },
  "customer_info": {
    "email": "customer@example.com",
    "name": "أحمد محمد"
  }
}

# استرداد المدفوعة
POST /api/payments/refund
Content-Type: application/json

{
  "transaction_id": "pi_1234567890",
  "amount": 100.00,
  "reason": "إرجاع منتج"
}

# التحقق من حالة الدفع
GET /api/payments/status/{transaction_id}

# الحصول على فواتير العميل
GET /api/payments/invoices?customer_id={customer_id}

# إنشاء فاتورة جديدة
POST /api/payments/invoices
Content-Type: application/json

{
  "customer_id": "CUST-123",
  "order_id": "ORD-456",
  "items": [
    {
      "description": "فستان سهرة",
      "quantity": 1,
      "unit_price": 299.99,
      "total": 299.99
    }
  ],
  "currency": "SAR",
  "due_date": "2025-11-15",
  "payment_terms": "NET_30"
}
```

### APIs العملات والرسوم الجمركية

```http
# الحصول على أسعار الصرف
GET /api/currency/exchange-rates?base=SAR&symbols=USD,EUR,AED

# تحويل العملات
POST /api/currency/convert
Content-Type: application/json

{
  "from": "SAR",
  "to": "USD", 
  "amount": 1000.00
}

# حساب الرسوم الجمركية
POST /api/customs/calculate
Content-Type: application/json

{
  "product_value": 500.00,
  "product_category": "apparel",
  "origin_country": "SA",
  "destination_country": "US",
  "hs_code": "6204.62"
}

# حساب ضريبة القيمة المضافة
POST /api/customs/vat
Content-Type: application/json

{
  "subtotal": 500.00,
  "customs_duties": 25.00,
  "destination_country": "US"
}
```

---

## مكونات Frontend

### مكون حساب تكاليف الشحن

```tsx
import { ShippingCalculator } from '@/components/Shipping/ShippingCalculator';

// استخدام المكون
<ShippingCalculator
  onShippingCalculated={(calculation) => {
    console.log('تكاليف الشحن:', calculation);
  }}
  defaultOrigin="SA"
  defaultWeight={2.5}
/>
```

### مكون تتبع الشحنات

```tsx
import { ShipmentTracker } from '@/components/Shipping/ShipmentTracker';

// استخدام المكون
<ShipmentTracker
  trackingNumber="1234567890"
  carrierCode="DHL"
  showTrackingHistory={true}
  onStatusUpdate={(status) => {
    console.log('تحديث حالة الشحنة:', status);
  }}
/>
```

### مكون إدارة شركات الشحن

```tsx
import { CarrierManagement } from '@/components/Shipping/CarrierManagement';

// استخدام المكون
<CarrierManagement
  onCarrierCreated={(carrier) => {
    console.log('تم إنشاء شركة شحن:', carrier);
  }}
  onCarrierUpdated={(carrier) => {
    console.log('تم تحديث شركة شحن:', carrier);
  }}
/>
```

### مكون لوحة تحكم المدفوعات

```tsx
import { PaymentDashboard } from '@/components/Payments/PaymentDashboard';

// استخدام المكون
<PaymentDashboard
  dateRange={{
    start: new Date('2025-01-01'),
    end: new Date('2025-12-31')
  }}
  selectedGateways={['STRIPE', 'PAYPAL', 'STC_PAY']}
  onTransactionSelect={(transaction) => {
    console.log('تم اختيار معاملة:', transaction);
  }}
/>
```

### مكون إدارة الفواتير

```tsx
import { InvoiceManagement } from '@/components/Payments/InvoiceManagement';

// استخدام المكون
<InvoiceManagement
  customerId="CUST-123"
  onInvoiceCreated={(invoice) => {
    console.log('تم إنشاء فاتورة:', invoice);
  }}
  onInvoicePaid={(invoice) => {
    console.log('تم دفع الفاتورة:', invoice);
  }}
/>
```

---

## أمثلة الاستخدام

### مثال: حساب تكاليف الشحن الكامل

```python
from app.services.shipping_service import ShippingService
from app.utils.customs_calculator import CustomsCalculator

async def calculate_total_shipping_cost():
    # حساب تكاليف الشحن
    shipping_service = ShippingService()
    
    shipping_cost = await shipping_service.calculate_shipping_cost(
        origin_country="SA",
        destination_country="US",
        weight=2.5,
        dimensions={"length": 30, "width": 20, "height": 10},
        service_type="express"
    )
    
    # حساب الرسوم الجمركية
    customs_calc = CustomsCalculator()
    
    customs_cost = await customs_calc.calculate_duties(
        product_value=500.00,
        product_category="apparel",
        origin_country="SA",
        destination_country="US",
        hs_code="6204.62"
    )
    
    # حساب ضريبة القيمة المضافة
    vat_cost = await customs_calc.calculate_vat(
        subtotal=500.00,
        customs_duties=customs_cost.duties_amount,
        destination_country="US"
    )
    
    # إجمالي التكلفة
    total_cost = (
        shipping_cost.total_cost +
        customs_cost.total_cost +
        vat_cost.total_amount
    )
    
    return {
        "shipping_cost": shipping_cost,
        "customs_cost": customs_cost,
        "vat_cost": vat_cost,
        "total_cost": total_cost
    }
```

### مثال: معالجة مدفوعة متعددة البوابات

```python
from app.utils.payment_processor import payment_manager
from app.services.payment_service import PaymentService

async def process_multi_gateway_payment():
    # اختيار أفضل بوابة حسب عملة العميل
    customer_currency = "SAR"
    customer_location = "SA"
    
    # اختيار STC Pay للعملاء السعوديين
    if customer_location == "SA" and customer_currency == "SAR":
        gateway = PaymentGateway.STC_PAY
    else:
        gateway = PaymentGateway.STRIPE
    
    # إعداد طلب الدفع
    from app.utils.payment_processor import PaymentRequest, CurrencyCode
    
    payment_request = PaymentRequest(
        amount=Decimal("299.99"),
        currency=CurrencyCode.SAR,
        customer_email="customer@example.com",
        customer_phone="+966501234567",
        order_id="ORD-123456",
        description="طلب ملابس نسائية",
        payment_method_type="card"
    )
    
    # معالجة الدفع
    payment_result = await payment_manager.process_payment(
        gateway=gateway,
        request=payment_request
    )
    
    if payment_result.status == PaymentStatus.SUCCEEDED:
        # حفظ المعاملة في قاعدة البيانات
        payment_service = PaymentService()
        await payment_service.save_transaction(payment_result)
        
        return payment_result
    else:
        # معالجة الخطأ
        raise Exception(f"فشل في معالجة المدفوعة: {payment_result.error_message}")
```

### مثال: إنشاء فاتورة بنظام الائتمان

```python
from app.services.payment_service import PaymentService

async def create_credit_invoice():
    payment_service = PaymentService()
    
    # إنشاء فاتورة للعملاء الكبار
    invoice = await payment_service.create_invoice(
        customer_id="CUST-BIG-001",
        items=[
            {
                "description": "مجموعة ملابس راقية",
                "quantity": 5,
                "unit_price": Decimal("599.99"),
                "total": Decimal("2999.95")
            }
        ],
        currency="SAR",
        payment_terms="NET_60",  # دفع خلال 60 يوم
        credit_limit=Decimal("10000.00"),
        discount_percentage=5.0
    )
    
    return invoice
```

---

## التكاملات الخارجية

### DHL API

```python
import httpx

class DHLService:
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.base_url = "https://api.dhl.com"
    
    async def create_shipment(self, shipment_data: Dict) -> Dict:
        headers = {
            "DHL-API-Key": self.api_key,
            "Content-Type": "application/json"
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/shipments",
                headers=headers,
                json=shipment_data
            )
        
        return response.json()
    
    async def track_shipment(self, tracking_number: str) -> Dict:
        headers = {"DHL-API-Key": self.api_key}
        
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/track/shipments",
                headers=headers,
                params={"trackingNumber": tracking_number}
            )
        
        return response.json()
```

### FedEx API

```python
import httpx

class FedExService:
    def __init__(self, api_key: str, secret_key: str):
        self.api_key = api_key
        self.secret_key = secret_key
        self.base_url = "https://apis.fedex.com"
    
    async def get_rates(self, rate_request: Dict) -> Dict:
        headers = {
            "X-API-Key": self.api_key,
            "Content-Type": "application/json"
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/rate/v1/rates/quotes",
                headers=headers,
                json=rate_request
            )
        
        return response.json()
```

### أسعار الصرف

```python
import httpx

class ExchangeRateService:
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.base_url = "https://api.exchangerate-api.com/v4"
    
    async def get_latest_rates(self, base_currency: str = "USD") -> Dict:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/latest/{base_currency}"
            )
        
        return response.json()
    
    async def convert_currency(
        self, 
        from_currency: str, 
        to_currency: str, 
        amount: float
    ) -> Dict:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/latest/{from_currency}",
                params={"symbols": to_currency}
            )
        
        rates = response.json()
        rate = rates["rates"][to_currency]
        converted_amount = amount * rate
        
        return {
            "from": from_currency,
            "to": to_currency,
            "original_amount": amount,
            "exchange_rate": rate,
            "converted_amount": converted_amount
        }
```

---

## الأمان والحماية

### تشفير البيانات الحساسة

```python
from cryptography.fernet import Fernet
import base64

class EncryptionService:
    def __init__(self, key: str):
        self.key = base64.urlsafe_b64encode(key.encode()[:32])
        self.cipher_suite = Fernet(self.key)
    
    def encrypt_sensitive_data(self, data: str) -> str:
        encrypted_data = self.cipher_suite.encrypt(data.encode())
        return base64.urlsafe_b64encode(encrypted_data).decode()
    
    def decrypt_sensitive_data(self, encrypted_data: str) -> str:
        decoded_data = base64.urlsafe_b64decode(encrypted_data.encode())
        decrypted_data = self.cipher_suite.decrypt(decoded_data)
        return decrypted_data.decode()
```

### التحقق من صحة البيانات

```python
from pydantic import validator, BaseModel
import re

class PaymentValidation:
    @staticmethod
    def validate_card_number(card_number: str) -> bool:
        # خوارزمية Luhn للتحقق من صحة رقم البطاقة
        card_number = re.sub(r'\s+', '', card_number)
        if not card_number.isdigit() or len(card_number) < 13:
            return False
        
        checksum = 0
        for i, digit in enumerate(reversed(card_number)):
            n = int(digit)
            if i % 2 == 0:
                checksum += n
            else:
                checksum += n // 5 + (n % 5) * 2
        
        return checksum % 10 == 0
    
    @staticmethod
    def validate_saudi_phone(phone: str) -> bool:
        # التحقق من رقم هاتف سعودي
        pattern = r'^(\+966|966|0)?5[0-9]{8}$'
        return bool(re.match(pattern, phone))
```

### حماية Webhooks

```python
import hmac
import hashlib

class WebhookValidator:
    @staticmethod
    def validate_stripe_webhook(payload: bytes, signature: str, secret: str) -> bool:
        expected_signature = hmac.new(
            secret.encode('utf-8'),
            payload,
            hashlib.sha256
        ).hexdigest()
        
        return hmac.compare_digest(f"v1={expected_signature}", signature)
    
    @staticmethod
    def validate_paypal_webhook(payload: str, signature: str, cert_url: str) -> bool:
        # التحقق من شهادة PayPal
        # يمكن استخدام مكتبة requests للتحقق من الشهادة
        pass
```

---

## مراقبة الأخطاء

### إعداد Logging

```python
import logging
from logging.handlers import RotatingFileHandler

def setup_logging():
    # إعداد logger رئيسي
    logger = logging.getLogger('celia_shipping_payments')
    logger.setLevel(logging.INFO)
    
    # ملف التسجيل
    file_handler = RotatingFileHandler(
        'logs/celia_system.log',
        maxBytes=10*1024*1024,  # 10MB
        backupCount=5
    )
    
    # تنسيق الرسائل
    formatter = logging.Formatter(
        '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    file_handler.setFormatter(formatter)
    
    logger.addHandler(file_handler)
    return logger

# استخدام Logger
logger = setup_logging()

try:
    result = await process_payment(request)
    logger.info(f"تم معالجة المدفوعة بنجاح: {result.transaction_id}")
except Exception as e:
    logger.error(f"خطأ في معالجة المدفوعة: {str(e)}", exc_info=True)
```

### مراقبة الأداء

```python
import time
import functools

def monitor_performance(func):
    @functools.wraps(func)
    async def wrapper(*args, **kwargs):
        start_time = time.time()
        try:
            result = await func(*args, **kwargs)
            execution_time = time.time() - start_time
            
            logger.info(
                f"تم تنفيذ {func.__name__} في {execution_time:.2f} ثانية"
            )
            return result
        except Exception as e:
            execution_time = time.time() - start_time
            logger.error(
                f"فشل في تنفيذ {func.__name__} بعد {execution_time:.2f} ثانية: {str(e)}"
            )
            raise
    return wrapper

# استخدام المراقب
@monitor_performance
async def process_payment(request: PaymentRequest) -> PaymentResponse:
    # معالجة المدفوعة
    pass
```

---

## أفضل الممارسات

### 1. إدارة الأخطاء

```python
from typing import Optional
import httpx
import asyncio

class PaymentError(Exception):
    """خطأ عام في معالجة المدفوعات"""
    pass

class InsufficientFundsError(PaymentError):
    """خطأ عدم كفاية الرصيد"""
    pass

class InvalidCardError(PaymentError):
    """خطأ في صحة البطاقة"""
    pass

async def handle_payment_with_retry(
    payment_request: PaymentRequest,
    max_retries: int = 3,
    backoff_factor: float = 1.0
):
    for attempt in range(max_retries):
        try:
            result = await process_payment(payment_request)
            return result
        except (httpx.TimeoutException, httpx.ConnectError) as e:
            if attempt == max_retries - 1:
                raise PaymentError(f"فشل بعد {max_retries} محاولات: {str(e)}")
            
            # انتظار متزايد
            await asyncio.sleep(backoff_factor * (2 ** attempt))
        except InvalidCardError as e:
            # خطأ لا يمكن حله بإعادة المحاولة
            raise e
```

### 2. تحسين الأداء

```python
import asyncio
from typing import List

async def process_multiple_payments(payment_requests: List[PaymentRequest]):
    # معالجة متوازية للمدفوعات
    tasks = [
        process_payment(request) for request in payment_requests
    ]
    
    results = await asyncio.gather(*tasks, return_exceptions=True)
    
    # معالجة النتائج
    successful_payments = []
    failed_payments = []
    
    for i, result in enumerate(results):
        if isinstance(result, Exception):
            failed_payments.append({
                "request": payment_requests[i],
                "error": str(result)
            })
        else:
            successful_payments.append(result)
    
    return {
        "successful": successful_payments,
        "failed": failed_payments
    }
```

### 3. التخزين المؤقت

```python
from functools import lru_cache
import redis

redis_client = redis.Redis(host='localhost', port=6379, db=0)

@lru_cache(maxsize=1000)
def get_shipping_rate_cached(
    origin: str,
    destination: str,
    weight: float,
    service_type: str
) -> Decimal:
    # حساب معدل الشحن مع التخزين المؤقت
    return calculate_shipping_rate(origin, destination, weight, service_type)

async def get_shipping_rate_with_cache(
    origin: str,
    destination: str,
    weight: float,
    service_type: str
) -> Decimal:
    cache_key = f"shipping_rate:{origin}:{destination}:{weight}:{service_type}"
    
    # البحث في التخزين المؤقت
    cached_rate = redis_client.get(cache_key)
    if cached_rate:
        return Decimal(cached_rate.decode())
    
    # حساب جديد
    rate = get_shipping_rate_cached(origin, destination, weight, service_type)
    
    # حفظ في التخزين المؤقت (انتهاء الصلاحية: ساعة واحدة)
    redis_client.setex(
        cache_key, 
        3600,  # ثانية واحدة
        str(rate)
    )
    
    return rate
```

### 4. تحسين قاعدة البيانات

```python
from sqlalchemy.orm import sessionmaker
from sqlalchemy import create_engine

# إعداد قاعدة بيانات مع connection pooling
engine = create_engine(
    DATABASE_URL,
    pool_size=20,          # عدد الاتصالات المستمرة
    max_overflow=30,       # إضافات مؤقتة
    pool_pre_ping=True,    # فحص الاتصال قبل الاستخدام
    pool_recycle=3600      # إعادة تدوير الاتصال كل ساعة
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# استخدام معاملات قريبة من البيانات
async def get_customer_payments(customer_id: str):
    with get_db() as db:
        # استخدام pagination للنتائج الكبيرة
        payments = db.query(PaymentTransaction)\
            .filter(PaymentTransaction.customer_id == customer_id)\
            .order_by(PaymentTransaction.created_at.desc())\
            .limit(50)\
            .all()
        return payments
```

---

## الخلاصة

هذا النظام يوفر حلاً شاملاً للشحن الدولي ومعالجة المدفوعات مع:

### المميزات الرئيسية
- **تكامل متعدد البوابات**: Stripe، PayPal، STC Pay
- **دعم العملات المتعددة**: 12 عملة مع أسعار صرف ديناميكية
- **حساب الرسوم الجمركية**: نظام ذكي لتقدير التكاليف
- **التتبع المباشر**: مراقبة الشحنات في الوقت الفعلي
- **أمان عالي**: تشفير وحماية متقدمة
- **واجهات سهلة**: APIs واضحة ومفهومة

### طرق الاستخدام
1. **التطوير**: استخدم البيئة المحلية مع SQLite
2. **الاختبار**: استخدم APIs التجريبية لجميع البوابات
3. **الإنتاج**: قم بإعداد PostgreSQL و Redis
4. **المراقبة**: استخدم نظام التسجيل والمراقبة

### الدعم والتطوير
- **التوثيق**: شامل مع أمثلة واضحة
- **الدعم**: نظام مراقبة أخطاء متقدم
- **التطوير**: وثائق شاملة للمطورين

---

*تم إنشاء هذا الدليل بواسطة نظام CELIA FASHION الشامل للشحن والمدفوعات الدولية*

**© 2025 CELIA FASHION - جميع الحقوق محفوظة**