# 🚀 البدء السريع - نظام Analytics

## خطوات التثبيت والنشغيل في 5 دقائق

### الخطوة 1: التحقق من المتطلبات

```bash
# التحقق من Python
python --version  # يجب أن يكون 3.8+

# التحقق من Node.js
node --version    # يجب أن يكون 16+

# التحقق من npm
npm --version     # يجب أن يكون 8+
```

### الخطوة 2: إعداد Backend

```bash
# الانتقال لمجلد Backend
cd celia_fashion/celia_backend

# تثبيت المتطلبات
pip install fastapi uvicorn sqlalchemy websockets reportlab openpyxl

# إنشاء قاعدة البيانات (إذا لزم الأمر)
python -c "from app.database import engine; from app import models; models.Base.metadata.create_all(bind=engine)"

# تشغيل الخادم
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

**✅ التحقق من Backend**: فتح http://localhost:8000/docs

### الخطوة 3: إعداد Frontend

```bash
# فتح terminal جديد
cd celia_fashion/celia_frontend

# تثبيت الحزم
npm install chart.js react-chartjs-2 @heroicons/react

# تشغيل التطوير
npm run dev
```

**✅ التحقق من Frontend**: فتح http://localhost:3000/admin/analytics

### الخطوة 4: اختبار النظام

#### 4.1 اختبار APIs
```bash
# اختبار API الرئيسي
curl -X GET "http://localhost:8000/api/admin/analytics/dashboard?range=30d"

# اختبار البيانات المباشرة
curl -X GET "http://localhost:8000/api/admin/analytics/real-time"
```

#### 4.2 اختبار الواجهة
1. فتح http://localhost:3000/admin/analytics
2. التحقق من ظهور KPIs
3. اختبار التحديث التلقائي
4. تجربة التصدير (PDF, Excel)

#### 4.3 اختبار WebSocket
```javascript
// فتح console المتصفح
const ws = new WebSocket('ws://localhost:8000/api/admin/analytics/realtime');

ws.onopen = () => console.log('✅ متصل');
ws.onmessage = (event) => console.log('📨 رسالة:', event.data);
ws.onclose = () => console.log('❌ منقطع');
```

## 🔧 الإعدادات السريعة

### متغيرات البيئة (Backend)

إنشاء ملف `.env` في `celia_fashion/celia_backend/`:

```bash
# Database
DATABASE_URL=sqlite:///./analytics.db

# API Security
API_SECRET_KEY=your-super-secret-key-change-this

# Export Settings
EXPORT_DIR=/tmp/celia_exports
REPORTS_DIR=/tmp/celia_reports

# Email Settings (اختياري)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Rate Limiting
RATE_LIMIT_PER_MINUTE=100
```

### متغيرات البيئة (Frontend)

إنشاء ملف `.env.local` في `celia_fashion/celia_frontend/`:

```bash
# API URLs
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000

# App Settings
NEXT_PUBLIC_APP_NAME=CELIA Fashion Analytics
NEXT_PUBLIC_APP_VERSION=1.0.0

# Analytics
NEXT_PUBLIC_ANALYTICS_ENABLED=true
NEXT_PUBLIC_REAL_TIME_INTERVAL=30000
```

## 📊 اختبار سريع للبيانات

### إنشاء بيانات تجريبية

```python
# إنشاء ملف create_sample_data.py في Backend
import random
from datetime import datetime, timedelta
from app import models, database

def create_sample_data():
    db = database.SessionLocal()
    
    # إنشاء مستخدمين تجريبيين
    for i in range(50):
        user = models.User(
            email=f"user{i}@example.com",
            full_name=f"مستخدم {i}",
            is_active=True,
            created_at=datetime.now() - timedelta(days=random.randint(1, 365))
        )
        db.add(user)
    
    # إنشاء منتجات تجريبية
    categories = ['ملابس نسائية', 'إكسسوارات', 'أحذية', 'حقائب']
    for i in range(100):
        product = models.Product(
            name=f"منتج {i}",
            price=random.uniform(50, 500),
            quantity=random.randint(0, 100),
            category_id=1,  # افتراضي
            is_active=True,
            created_at=datetime.now() - timedelta(days=random.randint(1, 365))
        )
        db.add(product)
    
    # إنشاء طلبات تجريبية
    for i in range(200):
        order = models.Order(
            order_number=f"ORD-{i:05d}",
            user_id=random.randint(1, 50),
            total_amount=random.uniform(100, 1000),
            status=random.choice(['pending', 'confirmed', 'processing', 'shipped', 'delivered']),
            created_at=datetime.now() - timedelta(days=random.randint(1, 365))
        )
        db.add(order)
    
    db.commit()
    db.close()
    print("✅ تم إنشاء البيانات التجريبية")

if __name__ == "__main__":
    create_sample_data()
```

```bash
# تشغيل إنشاء البيانات التجريبية
cd celia_fashion/celia_backend
python create_sample_data.py
```

## 🎯 اختبار الميزات الأساسية

### 1. اختبار KPIs
```tsx
// إضافة اختبار بسيط في AdvancedAnalytics.tsx
useEffect(() => {
  if (data?.summary) {
    console.log('📊 KPIs محملة:', {
      revenue: data.summary.total_revenue,
      orders: data.summary.total_orders,
      users: data.summary.total_users
    });
  }
}, [data]);
```

### 2. اختبار التصدير
```tsx
// اختبار تصدير سريع
const testExport = async () => {
  try {
    await exportData({
      format: 'pdf',
      date_range: '7d',
      include_charts: true
    });
    console.log('✅ تصدير PDF نجح');
  } catch (error) {
    console.error('❌ خطأ في التصدير:', error);
  }
};
```

### 3. اختبار WebSocket
```tsx
// اختبار الاتصال المباشر
useEffect(() => {
  if (isWebSocketConnected) {
    console.log('🌐 WebSocket متصل - التحديثات المباشرة مفعلة');
  } else {
    console.log('🔌 WebSocket منقطع - محاولة إعادة الاتصال...');
  }
}, [isWebSocketConnected]);
```

## 🐛 حل المشاكل الشائعة

### مشكلة: WebSocket لا يعمل
```javascript
// في المتصفح - فحص console
console.log('WebSocket URL:', wsUrl);

// التحقق من CORS في Backend
# إضافة في main.py
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### مشكلة: أخطاء التصدير
```bash
# إنشاء مجلدات التصدير
mkdir -p /tmp/celia_exports
mkdir -p /tmp/celia_reports

# إعطاء صلاحيات الكتابة
chmod 755 /tmp/celia_exports
chmod 755 /tmp/celia_reports
```

### مشكلة: بطء في التحميل
```python
# إضافة التخزين المؤقت في analytics.py
from functools import lru_cache
import time

@lru_cache(maxsize=100)
def get_cached_analytics(date_range: str, cache_duration: int = 300):
    # cache لمدة 5 دقائق
    end_time = time.time() + cache_duration
    
    while time.time() < end_time:
        # تنفيذ العملية المكلفة
        result = expensive_operation(date_range)
        return result
```

### مشكلة: أخطاء قاعدة البيانات
```python
# إضافة فحص الاتصال
from sqlalchemy import text

def test_db_connection():
    try:
        db.execute(text("SELECT 1"))
        print("✅ اتصال قاعدة البيانات سليم")
    except Exception as e:
        print(f"❌ خطأ في قاعدة البيانات: {e}")
        # إعادة إنشاء الاتصال
        recreate_database_connection()
```

## 📋 قائمة التحقق النهائية

### ✅ Backend
- [ ] خادم FastAPI يعمل على http://localhost:8000
- [ ] API docs متاح على /docs
- [ ] قاعدة البيانات تحتوي على بيانات تجريبية
- [ ] WebSocket يعمل على /realtime
- [ ] مجلدات التصدير موجودة

### ✅ Frontend
- [ ] خادم Next.js يعمل على http://localhost:3000
- [ ] صفحة analytics تحمل بدون أخطاء
- [ ] KPIs تظهر قيم صحيحة
- [ ] المخططات تعرض بيانات
- [ ] أزرار التصدير تعمل

### ✅ الوظائف
- [ ] التحديث التلقائي يعمل كل 30 ثانية
- [ ] WebSocket يظهر "متصل"
- [ ] تصدير PDF/Excel يعمل
- [ ] اختيار النطاق الزمني يعمل
- [ ] الرسوم البيانية تفاعلية

## 🎉 تهانينا!

إذا وصلت إلى هنا والنظام يعمل، فأنت قد نجحت في تشغيل نظام Analytics المتقدم! 

**الخطوات التالية:**
1. 📖 قراءة [دليل النظام الشامل](ANALYTICS_SYSTEM_GUIDE.md)
2. 🔧 تخصيص التقرير حسب احتياجاتك
3. 📊 إضافة البيانات الحقيقية
4. 🚀 نشر النظام للإنتاج

**للحصول على المساعدة:**
- 📧 analytics@celia-fashion.com
- 📞 الدعم: +966-12-345-6789
- 📋 التوثيق: docs/ folder

---
**🚀 تم بنجاح! نظام Analytics جاهز للاستخدام!**