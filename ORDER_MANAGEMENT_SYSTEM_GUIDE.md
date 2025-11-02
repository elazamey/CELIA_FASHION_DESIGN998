# دليل نظام إدارة الطلبات الشامل - CELIA FASHION DESIGN

## نظرة عامة

نظام إدارة الطلبات الشامل لمتجر CELIA FASHION DESIGN يدعم التجارة الدولية مع العملاء العرب والغربيين، ويوفر إدارة متقدمة للطلبات الجملة والقطاعية مع دعم العملات المتعددة ومعالجة اللغات المختلفة.

## 🏗️ المعمارية العامة

### Backend Architecture
```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   FastAPI       │───▶│   PostgreSQL     │───▶│   Redis Cache   │
│   REST API      │    │   Database       │    │   Sessions      │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │
         ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   WebSocket     │───▶│   Notification   │───▶│   File Storage  │
│   Real-time     │    │   Service        │    │   (PDF, Reports)│
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

### Frontend Architecture
```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Next.js       │───▶│   React Hooks    │───▶│   Real-time UI  │
│   Admin Panel   │    │   State Mgmt     │    │   Updates       │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │
         ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   i18next       │───▶│   Multi-currency │───▶│   Export/Print  │
│   Translation   │    │   Calculator     │    │   Functions     │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## 🔧 المكونات الأساسية

### 1. Backend Services

#### Order Management APIs (`/app/routes/orders.py`)
- إدارة الطلبات المزدوجة (جملة + قطاعي)
- نظام الموافقات للطلبات الكبيرة
- حدود ائتمانية للعملاء
- شروط دفع مختلفة

#### Currency Converter (`/app/utils/currency_converter.py`)
- تحويل العملات المباشر
- دعم 20+ عملة عالمية
- تحديث أسعار الصرف الآلي
- حساب متعدد العملات

#### Multi-language Processor (`/app/utils/multilang_processor.py`)
- ترجمة تلقائية للنصوص
- تنسيق التواريخ والأرقام حسب المنطقة
- دعم الاتجاهات (RTL/LTR)
- سياقات ترجمة متقدمة

#### Invoice Generator (`/app/utils/invoice_generator.py`)
- إنتاج فواتير PDF متعددة اللغات
- قوالب احترافية قابلة للتخصيص
- دعم العملات والرموز المختلفة
- أرشيف الفواتير

#### Real-time Tracking Service (`/app/services/tracking_service.py`)
- تتبع الطلبات في الوقت الفعلي
- تحديثات WebSocket مباشرة
- إشعارات آلية للعملاء
- خرائط تفاعلية للتوصيل

#### Notification Service (`/app/services/notification_service.py`)
- إرسال البريد الإلكتروني
- رسائل نصية للعملاء
- إشعارات مباشرة
- قوالب مخصصة للغات

#### Advanced Report Service (`/app/services/report_service.py`)
- تقارير مبيعات شاملة
- تحليل الأداء حسب المنطقة
- إحصائيات المنتجات والعملاء
- تصدير بصيغ متعددة (PDF, Excel, CSV)

### 2. Frontend Components

#### Order Management Interface (`/pages/admin/orders/index.tsx`)
- واجهة إدارة متقدمة
- فلاتر ذكية متعددة
- بحث قوي بالكلمات المفتاحية
- عرض تفصيلي للطلبات

#### Advanced Order Components (`/components/Orders/AdvancedOrderComponents.tsx`)
- مكونات React قابلة للإعادة
- تحويل العملات المباشر
- إحصائيات مرئية
- واجهات تفاعلية

#### Order Tracking Hooks (`/hooks/useOrders.ts`)
- إدارة حالة الطلبات
- طلبات API منظمة
- معالجة الأخطاء
- تحديثات تلقائية

### 3. Database Schema

#### Orders Table
```sql
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    user_id INTEGER REFERENCES users(id),
    wholesale_customer_id INTEGER REFERENCES wholesale_customers(id),
    order_type VARCHAR(20) CHECK (order_type IN ('retail', 'wholesale')),
    status VARCHAR(30) DEFAULT 'pending',
    approval_status VARCHAR(20) DEFAULT 'not_required',
    billing_name VARCHAR(255),
    billing_email VARCHAR(255),
    billing_phone VARCHAR(50),
    billing_address TEXT,
    billing_city VARCHAR(100),
    billing_country VARCHAR(100),
    subtotal DECIMAL(12,2),
    shipping_cost DECIMAL(12,2),
    tax_amount DECIMAL(12,2),
    total_amount DECIMAL(12,2),
    currency VARCHAR(3) DEFAULT 'SAR',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    confirmed_at TIMESTAMP,
    shipped_at TIMESTAMP,
    delivered_at TIMESTAMP
);
```

#### Order Items Table
```sql
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES orders(id),
    product_id INTEGER REFERENCES products(id),
    product_name VARCHAR(255),
    product_sku VARCHAR(100),
    product_image TEXT,
    quantity INTEGER,
    unit_price DECIMAL(12,2),
    total_price DECIMAL(12,2),
    color VARCHAR(50),
    size VARCHAR(50),
    customizations TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Currency Rates Table
```sql
CREATE TABLE currency_rates (
    id SERIAL PRIMARY KEY,
    from_currency VARCHAR(3),
    to_currency VARCHAR(3),
    rate DECIMAL(15,6),
    source VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🚀 الميزات الرئيسية

### 1. Multi-Currency Order System
- **دعم 20+ عملة عالمية**
- **تحويل فوري للأسعار**
- **حفظ معدلات الصرف**
- **عرض أسعار محلية**

```python
# مثال على استخدام محول العملات
from app.utils.currency_converter import CurrencyService

async def create_multicurrency_order(order_data):
    currency_service = CurrencyService(db)
    
    # تحويل أسعار العناصر
    converted_items = []
    for item in order_data['items']:
        converted_price = await currency_service.convert_amount(
            item['price'], 
            item['currency'], 
            'SAR'
        )
        converted_items.append({
            **item,
            'converted_price': converted_price,
            'display_price': currency_service.format_currency(
                converted_price, 'SAR'
            )
        })
    
    return converted_items
```

### 2. Multi-Language Processing
- **ترجمة تلقائية للنصوص**
- **تنسيق محلي للتواريخ والأرقام**
- **دعم اتجاهات مختلفة (RTL/LTR)**
- **سياقات ترجمة ذكية**

```python
# مثال على معالجة اللغات المتعددة
from app.utils.multilang_processor import language_processor

def format_order_for_language(order_data, language='ar'):
    # ترجمة حالة الطلب
    order_data['status_display'] = language_processor.translate_order_status(
        order_data['status'], language
    )
    
    # تنسيق العملة
    order_data['total_display'] = language_processor.format_currency(
        order_data['total_amount'], 
        order_data['currency'], 
        language
    )
    
    # تنسيق التاريخ
    order_data['created_display'] = language_processor.format_date(
        order_data['created_at'], 
        language
    )
    
    return order_data
```

### 3. Advanced Order Approval System
- **موافقة تلقائية للطلبات الصغيرة**
- **تدقيق بشري للطلبات الكبيرة**
- **حدود ائتمانية ذكية**
- **تذكيرات ومتابعة**

```python
# نظام الموافقات المتقدم
@router.post("/orders", response_model=Dict[str, Any])
async def create_order(order_data: Dict[str, Any]):
    # حساب إجمالي الطلب
    total_amount = calculate_order_total(order_data)
    
    # تحديد الحاجة للموافقة
    approval_threshold = 5000  # دولار
    if total_amount >= approval_threshold:
        order_data['approval_status'] = 'pending'
        
        # إرسال إشعار للمراجعة
        await notification_service.send_approval_notification(
            order_data, 
            'financial_limit'
        )
    
    return order_data
```

### 4. Real-time Order Tracking
- **تتبع فوري للطلبات**
- **خرائط توصيل تفاعلية**
- **إشعارات تلقائية**
- **مشاركة رابط التتبع**

```javascript
// تتبع الطلبات في الوقت الفعلي
const useOrderTracking = (orderId) => {
  const [tracking, setTracking] = useState(null);
  
  useEffect(() => {
    // الاتصال بـ WebSocket
    const ws = new WebSocket(`ws://api/orders/${orderId}/track`);
    
    ws.onmessage = (event) => {
      const update = JSON.parse(event.data);
      setTracking(update);
      
      // إشعار فوري للعميل
      showNotification(`تحديث طلبك: ${update.status_display}`);
    };
    
    return () => ws.close();
  }, [orderId]);
  
  return tracking;
};
```

### 5. Comprehensive Reporting
- **تقارير مبيعات شاملة**
- **تحليل الأداء حسب المنطقة**
- **إحصائيات المنتجات والعملاء**
- **تصدير بصيغ متعددة**

```python
# إنتاج تقرير مبيعات شامل
@router.get("/reports/sales")
async def generate_sales_report(
    date_from: str,
    date_to: str,
    region: Optional[str] = None,
    currency: Optional[str] = None,
    format_type: str = "pdf"
):
    config = ReportConfig(
        report_type='sales',
        date_from=datetime.strptime(date_from, '%Y-%m-%d'),
        date_to=datetime.strptime(date_to, '%Y-%m-%d'),
        region_filter=region,
        currency_filter=currency,
        format_type=format_type
    )
    
    report_service = AdvancedReportService(db)
    report_path = await report_service.generate_comprehensive_report(config)
    
    return {
        "download_url": report_service.get_report_url(report_path),
        "generated_at": datetime.utcnow().isoformat()
    }
```

## 📊 التقارير المدعومة

### 1. تقرير المبيعات الشامل
- الإيرادات الإجمالية
- عدد الطلبات ومتوسط القيمة
- تحليل العملات والمناطق
- نمو المبيعات عبر الزمن
- أكثر المنتجات مبيعاً

### 2. تقرير الطلبات
- حالة الطلبات وتوزيعها
- أنواع الطلبات (جملة/قطاعي)
- معدلات الإلغاء والإرجاع
- أوقات المعالجة

### 3. تقرير المناطق الجغرافية
- أداء المبيعات حسب المنطقة
- تكاليف الشحن
- أوقات التوصيل
- تفضيلات العملاء

### 4. تقرير المنتجات
- أكثر المنتجات مبيعاً
- تحليل الفئات
- مستويات المخزون
- مراجعات العملاء

### 5. تقرير العملاء
- عملاء جدد مقابل عائدين
- قيمة العميل مدى الحياة
- تحليل السلوك الشرائي
- معدلات الاحتفاظ

## 🔗 نقاط النهاية (API Endpoints)

### إدارة الطلبات
```
GET    /api/orders/                 # جلب قائمة الطلبات
POST   /api/orders/                 # إنشاء طلب جديد
GET    /api/orders/{order_id}       # جلب تفاصيل طلب
PUT    /api/orders/{order_id}       # تحديث طلب
DELETE /api/orders/{order_id}       # إلغاء طلب
POST   /api/orders/{order_id}/approve   # موافقة على طلب
POST   /api/orders/{order_id}/reject    # رفض طلب
```

### التتبع والمراقبة
```
GET    /api/orders/{order_id}/tracking      # خط زمني للتتبع
GET    /api/orders/{order_id}/tracking-info # معلومات التتبع الحالية
POST   /api/orders/{order_id}/update-status # تحديث حالة الطلب
```

### أسعار الصرف والعملات
```
GET    /api/orders/pricing/currencies       # أسعار الصرف المتاحة
POST   /api/orders/pricing/calculate        # حساب سعر الطلب
```

### الائتمان والجملة
```
GET    /api/orders/wholesale/credit-status/{customer_id}  # حالة الائتمان
GET    /api/orders/wholesale/customers                     # عملاء الجملة
```

### التقارير
```
GET    /api/reports/sales                     # تقرير المبيعات
GET    /api/reports/orders                    # تقرير الطلبات
GET    /api/reports/regions                   # تقرير المناطق
GET    /api/reports/products                  # تقرير المنتجات
POST   /api/reports/custom                    # تقرير مخصص
GET    /api/reports/templates                 # قوالب التقارير
```

## 🛠️ التثبيت والإعداد

### Backend Setup
```bash
# تثبيت المتطلبات
pip install -r requirements.txt

# إعداد متغيرات البيئة
cp .env.example .env
# تحديث DATABASE_URL و SMTP settings

# تشغيل migrations
alembic upgrade head

# بدء الخادم
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Frontend Setup
```bash
# تثبيت dependencies
npm install

# إعداد متغيرات البيئة
cp .env.local.example .env.local
# تحديث NEXT_PUBLIC_API_URL

# بدء خادم التطوير
npm run dev
```

### Environment Variables
```env
# Database
DATABASE_URL=postgresql://username:password@localhost/celia_fashion

# JWT
SECRET_KEY=your-secret-key-here
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24

# Email SMTP
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=sayedelazameydesign@gmail.com
SMTP_PASSWORD=your-app-password

# Currency Exchange API
CURRENCY_API_KEY=your-currency-api-key
CURRENCY_API_URL=https://api.exchangerate-api.com/v4/latest

# File Storage
UPLOAD_PATH=/static/uploads
REPORTS_PATH=/static/reports
```

## 🔐 الأمان والحماية

### Authentication & Authorization
- **مصادقة JWT** للـ API
- **دور المستخدم** (Admin, Wholesale, Retail)
- **حماية الـ endpoints** حسب الصلاحيات
- **تدقيق العمليات** الحساسة

### Data Protection
- **تشفير كلمات المرور** باستخدام bcrypt
- **تشفير البيانات الحساسة** في قاعدة البيانات
- **HTTPS mandatory** للإنتاج
- **Rate limiting** لمنع الهجمات

### Financial Security
- **التحقق من الحدود الائتمانية**
- **تشفير بيانات الدفع**
- **تسجيل جميع المعاملات المالية**
- **نظام مراجعة للطلبات الكبيرة**

## 📈 التحسين والمراقبة

### Performance Optimization
- **Database indexing** للجداول الرئيسية
- **Redis caching** لجلب البيانات السريع
- **Connection pooling** لقاعدة البيانات
- **Async processing** للعمليات الثقيلة

### Monitoring & Analytics
- **Application logs** شاملة
- **Performance metrics** مفصلة
- **Error tracking** وإشعارات فورية
- **Business intelligence** للتحليلات

### Scalability
- **Horizontal scaling** للخادم
- **CDN integration** للملفات الثابتة
- **Database sharding** حسب المنطقة
- **Microservices architecture** قابلة للتوسع

## 🚀 الاستخدام العملي

### إنشاء طلب جملة
```javascript
const createWholesaleOrder = async (orderData) => {
  const response = await fetch('/api/orders/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      order_type: 'wholesale',
      wholesale_customer_id: 123,
      items: [
        {
          product_id: 456,
          quantity: 50,
          customizations: { color: 'red', size: 'L' }
        }
      ],
      billing_info: {
        name: 'شركة الأزياء المتقدمة',
        email: 'orders@fashion-company.com',
        address: 'الرياض، المملكة العربية السعودية'
      },
      currency: 'SAR'
    })
  });
  
  const result = await response.json();
  
  if (result.requires_approval) {
    showMessage('الطلب في انتظار الموافقة');
  } else {
    showMessage('تم تأكيد الطلب مباشرة');
  }
};
```

### تتبع طلب في الوقت الفعلي
```javascript
const trackOrder = (orderId) => {
  const ws = new WebSocket(`wss://api/orders/${orderId}/track`);
  
  ws.onopen = () => {
    console.log('متصل بنظام التتبع');
  };
  
  ws.onmessage = (event) => {
    const tracking = JSON.parse(event.data);
    
    updateTrackingUI(tracking);
    
    // إشعار للعميل
    if (tracking.status === 'delivered') {
      showNotification('تم تسليم طلبك بنجاح!');
    }
  };
  
  ws.onerror = (error) => {
    console.error('خطأ في الاتصال:', error);
  };
};
```

### إنتاج تقرير مبيعات
```python
@router.post("/reports/custom")
async def generate_custom_report(
    report_request: CustomReportRequest,
    current_user: User = Depends(get_current_active_user)
):
    config = ReportConfig(
        report_type=report_request.report_type,
        language=report_request.language,
        date_from=report_request.date_from,
        date_to=report_request.date_to,
        region_filter=report_request.region,
        format_type=report_request.format_type
    )
    
    report_service = get_report_service(db)
    report_path = await report_service.generate_comprehensive_report(config)
    
    return {
        "download_url": report_service.get_report_url(report_path),
        "expires_at": (datetime.utcnow() + timedelta(days=7)).isoformat()
    }
```

## 🎯 الخلاصة

نظام إدارة الطلبات الشامل لـ CELIA FASHION DESIGN يوفر:

✅ **إدارة الطلبات المزدوجة** (جملة + قطاعي)  
✅ **دعم العملات المتعددة** مع تحويل فوري  
✅ **معالجة اللغات المتعددة** والترجمة التلقائية  
✅ **تتبع الطلبات في الوقت الفعلي** مع إشعارات فورية  
✅ **نظام الموافقات الذكي** للطلبات الكبيرة  
✅ **تقارير شاملة** قابلة للتصدير  
✅ **واجهة إدارة متقدمة** مع فلاتر ذكية  
✅ **نظام أمان متطور** وحماية البيانات المالية  
✅ **تكامل سهل** مع الأنظمة الخارجية  
✅ **قابلية التوسع** للنمو المستقبلي  

---

**تم التطوير بواسطة:** فريق CELIA FASHION DESIGN  
**التاريخ:** 31 أكتوبر 2025  
**الإصدار:** 1.0.0  
**للاستفسارات:** sayedelazameydesign@gmail.com | +9661126212452