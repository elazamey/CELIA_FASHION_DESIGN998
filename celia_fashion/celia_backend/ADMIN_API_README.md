# CELIA FASHION - Admin APIs Documentation

نظام Admin APIs الشامل لإدارة متجر CELIA FASHION

## 📋 نظرة عامة

هذا النظام يوفر واجهات برمجة تطبيقات كاملة لإدارة متجر التجارة الإلكترونية مع ميزات الأمان المتقدمة والتحليلات الشاملة.

## 🏗️ البنية

```
/api/admin/
├── dashboard          # لوحة التحكم والإحصائيات
├── stats             # إحصائيات مفصلة
├── users             # إدارة المستخدمين (CRUD + Ban/Unban)
├── products          # إدارة المنتجات (CRUD)
└── articles          # إدارة المقالات (CRUD)
```

## 🔐 نظام الأدوار والصلاحيات

### الأدوار المتاحة:
- **admin** - مدير النظام (صلاحيات كاملة)
- **moderator** - مشرف (إدارة المستخدمين والمنتجات)
- **editor** - محرر (إدارة المنتجات والمقالات)
- **viewer** - مراقب (عرض فقط)

### الصلاحيات الرئيسية:
- `users.view/create/update/delete/ban` - إدارة المستخدمين
- `products.view/create/update/delete` - إدارة المنتجات
- `orders.view/update/cancel` - إدارة الطلبات
- `articles.view/create/update/delete` - إدارة المقالات
- `analytics.view/export` - التحليلات والتقارير

## 🚀 البدء السريع

### 1. تسجيل الدخول
```python
import requests

# تسجيل الدخول
login_data = {
    "email": "admin@example.com",
    "password": "password123"
}

response = requests.post("/api/users/login", json=login_data)
token = response.json()["access_token"]

# إعداد headers
headers = {
    "Authorization": f"Bearer {token}",
    "Content-Type": "application/json"
}
```

### 2. الوصول للوحة التحكم
```python
# الحصول على إحصائيات لوحة التحكم
response = requests.get("/api/admin/dashboard", headers=headers)
dashboard = response.json()

print(f"إجمالي المستخدمين: {dashboard['stats']['total_users']}")
print(f"إجمالي المنتجات: {dashboard['stats']['total_products']}")
print(f"إجمالي الطلبات: {dashboard['stats']['total_orders']}")
```

## 📊 APIs المفصلة

### لوحة التحكم

#### GET `/api/admin/dashboard`
جلب لوحة التحكم الشاملة

**Response:**
```json
{
  "stats": {
    "total_users": 150,
    "active_users": 145,
    "total_products": 50,
    "total_orders": 75,
    "total_revenue": 12500.00
  },
  "quick_actions": [...],
  "recent_orders": [...],
  "low_stock_alerts": [...],
  "recent_users": [...],
  "system_health": {...}
}
```

#### GET `/api/admin/stats`
جلب الإحصائيات المفصلة

**Response:**
```json
{
  "total_users": 150,
  "active_users": 145,
  "banned_users": 2,
  "total_products": 50,
  "low_stock_products": 5,
  "out_of_stock_products": 2,
  "total_orders": 75,
  "pending_orders": 10,
  "total_revenue": 12500.00,
  "monthly_revenue": 3200.00,
  "user_growth_rate": 15.5,
  "revenue_growth_rate": 8.2
}
```

### إدارة المستخدمين

#### GET `/api/admin/users`
جلب قائمة المستخدمين مع تصفية وترقيم

**Parameters:**
- `page` (int): رقم الصفحة (افتراضي: 1)
- `limit` (int): عدد النتائج في الصفحة (افتراضي: 20)
- `search` (str): البحث بالاسم أو البريد الإلكتروني
- `role` (str): تصفية حسب الدور
- `status` (str): تصفية حسب الحالة (active, banned, verified)

**Response:**
```json
[
  {
    "id": 1,
    "email": "user@example.com",
    "full_name": "أحمد محمد",
    "admin_role": "viewer",
    "is_active": true,
    "is_verified": true,
    "is_admin": false,
    "order_count": 5,
    "total_spent": 250.00,
    "recent_orders": 2,
    "last_order_date": "2023-10-31T10:00:00Z"
  }
]
```

#### PUT `/api/admin/users/{id}/role`
تحديث دور وصلاحيات المستخدم

**Request:**
```json
{
  "admin_role": "editor",
  "permissions": ["products.view", "products.update"]
}
```

#### POST `/api/admin/users/{id}/ban`
حظر مستخدم

**Request:**
```json
{
  "reason": "انتهاك شروط الاستخدام",
  "duration_days": 30
}
```

#### POST `/api/admin/users/{id}/unban`
إلغاء حظر مستخدم

**Request:**
```json
{
  "reason": "انتهاء فترة الحظر"
}
```

### إدارة المنتجات

#### GET `/api/admin/products`
جلب قائمة المنتجات

**Parameters:**
- `page`, `limit`: ترقيم
- `search`: البحث بالاسم أو SKU
- `category`: تصفية حسب الفئة
- `status`: تصفية حسب الحالة (active, inactive, featured)
- `stock_status`: تصفية حسب المخزون (low, out, in)

#### POST `/api/admin/products`
إضافة منتج جديد

**Request:**
```json
{
  "name": "قميص قطني فاخر",
  "slug": "luxury-cotton-shirt",
  "description": "قميص قطني فاخر عالي الجودة",
  "short_description": "قميص قطني فاخر",
  "price": 99.99,
  "compare_at_price": 129.99,
  "sku": "SHIRT-001",
  "quantity": 50,
  "min_stock_level": 10,
  "main_image": "https://example.com/shirt.jpg",
  "gallery_images": ["https://example.com/shirt1.jpg"],
  "category_ids": [1, 2],
  "is_active": true,
  "is_featured": false,
  "brand": "CELIA",
  "color": "أزرق",
  "size": "L",
  "material": "قطن 100%"
}
```

#### PUT `/api/admin/products/{id}`
تحديث منتج

#### DELETE `/api/admin/products/{id}`
حذف منتج

### إدارة المقالات

#### GET `/api/admin/articles`
جلب قائمة المقالات

#### POST `/api/admin/articles`
إضافة مقال جديد

**Request:**
```json
{
  "title": "أحدث صيحات الموضة 2023",
  "content": "محتوى المقال هنا...",
  "excerpt": "مقتطف من المقال",
  "author_id": 1,
  "featured_image": "https://example.com/fashion.jpg",
  "keywords": ["موضة", "صيحات", "2023"],
  "tags": ["أزياء", "موضة"],
  "category": "موضة",
  "is_published": false,
  "is_featured": false,
  "meta_title": "أحدث صيحات الموضة 2023",
  "meta_description": "اكتشف أحدث صيحات الموضة لهذا العام"
}
```

#### PUT `/api/admin/articles/{id}`
تحديث مقال

#### DELETE `/api/admin/articles/{id}`
حذف مقال

## 🛡️ الأمان

### نظام المصادقة
- جميع endpoints محمية بـ JWT tokens
- التحقق من الصلاحيات في كل طلب
- نظام أدوار متدرج

### معالجة الأخطاء
```json
{
  "error": true,
  "message": "ليس لديك صلاحية للوصول",
  "status_code": 403
}
```

## 📈 التحليلات والإحصائيات

النظام يوفر تحليلات شاملة:

### إحصائيات المستخدمين
- إجمالي المستخدمين والنشطين
- معدل النمو الشهري
- المستخدمين المحظورين
- معدل التحويل

### إحصائيات المنتجات
- إجمالي المنتجات والمخزون
- المنتجات منخفضة المخزون
- المنتجات الأكثر مبيعاً
- متوسط التقييمات

### إحصائيات الطلبات
- إجمالي الطلبات لكل حالة
- الإيرادات اليومية والشهرية
- متوسط قيمة الطلب
- معدل الإلغاء

### إحصائيات المقالات
- المقالات المنشورة والمؤقتة
- عدد المشاهدات والإعجابات
- معدل القراءة
- المقالات المميزة

## 🔧 التثبيت والتشغيل

### متطلبات النظام
- Python 3.8+
- FastAPI
- SQLAlchemy
- PostgreSQL/MySQL

### التشغيل
```bash
cd celia_backend/
python run_backend.py
```

### الاختبار
```bash
python test_admin_api.py
```

## 📚 أمثلة الاستخدام

### مثال: إنشاء مدير جديد
```python
# تحديث دور مستخدم إلى مدير
update_data = {
    "admin_role": "admin",
    "permissions": ["*"]  # جميع الصلاحيات
}

response = requests.put(
    f"/api/admin/users/123/role",
    json=update_data,
    headers=headers
)
```

### مثال: مراقبة المخزون
```python
# جلب المنتجات منخفضة المخزون
response = requests.get(
    "/api/admin/products?stock_status=low&limit=10",
    headers=headers
)

low_stock = response.json()
for product in low_stock:
    if product['low_stock']:
        print(f"⚠️ {product['name']}: {product['quantity']} متبقي")
```

### مثال: تحليل الإيرادات
```python
# جلب إحصائيات الإيرادات
response = requests.get("/api/admin/stats", headers=headers)
stats = response.json()

print(f"💰 إجمالي الإيرادات: ${stats['total_revenue']:,.2f}")
print(f"📈 نمو الإيرادات: {stats['revenue_growth_rate']:+.1f}%")
print(f"🎯 متوسط قيمة الطلب: ${stats['average_order_value']:.2f}")
```

## 🆘 الدعم والمساعدة

### الوثائق
- Swagger UI: `http://localhost:8000/api/docs`
- ReDoc: `http://localhost:8000/api/redoc`

### أخطاء شائعة

#### 403 - Forbidden
- تأكد من تسجيل الدخول كمدير
- تحقق من صلاحياتك للدور المطلوب

#### 422 - Validation Error
- تحقق من صحة البيانات المرسلة
- راجع المخططات المطلوبة

#### 500 - Internal Error
- تحقق من اتصال قاعدة البيانات
- راجع سجلات الخادم

## 🔄 التحديثات المستقبلية

- [ ] نظام التقارير PDF
- [ ] إشعارات فورية
- [ ] تحليلات متقدمة بالذكاء الاصطناعي
- [ ] نظام النسخ الاحتياطي
- [ ] لوحة تحكم مخصصة لكل دور

---

**تم تطوير هذا النظام بواسطة فريق CELIA FASHION**  
**الإصدار: 1.0.0 | التاريخ: 2025-10-31**