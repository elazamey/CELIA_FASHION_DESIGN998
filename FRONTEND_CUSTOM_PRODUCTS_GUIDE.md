# دليل نظام طلب المنتجات المخصصة - Frontend

## المكونات المُطورة

### 1. SpecificationBuilder (منشئ المواصفات)
**الملف:** `components/SpecBuilder/SpecificationBuilder.js`

**المميزات:**
- اختيار المواد (قطن، حرير، بوليستر، صوف، جلد)
- منتقي الألوان التفاعلي مع عينات بصرية
- حاسبة المقاسات (ملابس، أحذية، مقاسات مخصصة)
- معاينة مباشرة للمواصفات والتسعير
- التحقق من الحد الأدنى للكمية (MOQ)
- خيارات الجودة (عادية، مميزة، فاخرة)
- دعم القياسات المخصصة

### 2. DesignUploader (رفع التصاميم)
**الملف:** `components/CustomOrders/DesignUploader.js`

**المميزات:**
- سحب وإفلات الملفات
- دعم متعدد للملفات (حتى 10 ملفات)
- معاينة الصور قبل الرفع
- شريط تقدم الرفع
- التحقق من أنواع وأحجام الملفات
- معالجة الأخطاء والرسائل
- دعم الصور والمستندات والأرشيف

### 3. QuoteViewer (عارض عروض الأسعار)
**الملف:** `components/CustomOrders/QuoteViewer.js`

**المميزات:**
- عرض تفصيلي لعروض الأسعار
- تفصيل التكاليف (مواد، عمالة، شحن، ضرائب)
- نظام موافقة/رفض العروض
- تحميل PDF للعروض
- تتبع انتهاء صلاحية العروض
- طلب تعديل العروض
- معلومات المصنع

### 4. ProductionTimeline (الجدول الزمني للإنتاج)
**الملف:** `components/CustomOrders/ProductionTimeline.js`

**المميزات:**
- عرض بصري لمراحل الإنتاج
- تتبع التقدم العام
- أوضاع عرض متعددة (خط زمني، قائمة، تقويم)
- إدارة مراحل الإنتاج (بدء، إيقاف، إتمام)
- تقدير الوقت المتبقي
- إضافة التعليقات والملاحظات
- أيقونات ملونة لكل مرحلة

### 5. CustomOrderDetail (تفاصيل الطلب)
**الملف:** `pages/admin/custom-orders/[id].js`

**المميزات:**
- عرض شامل لتفاصيل الطلب
- تبويبات منظمة (التفاصيل، المواصفات، عروض الأسعار، الإنتاج، الملفات)
- معلومات العميل والطلب
- تتبع حالة الطلب
- إحصائيات الإنتاج
- عرض الملاحظات والتعليقات

### 6. CustomOrdersPage (إدارة الطلبات)
**الملف:** `pages/admin/custom-orders/index.js`

**المميزات:**
- لوحة تحكم شاملة
- إحصائيات الطلبات والإيرادات
- بحث وفلترة متقدمة
- قائمة الطلبات مع معاينة سريعة
- تبويبات منظمة
- إنشاء طلبات جديدة

## مكونات UI الأساسية

### Card, Button, Badge, Input, Label
مكونات أساسية لواجهة المستخدم مع دعم RTL و Tailwind CSS

### Select, Slider, Progress, Tabs
مكونات تفاعلية متقدمة للتفاعل مع البيانات

### Dialog, Textarea
مكونات للتعامل مع النماذج والنوافذ المنبثقة

## التكامل مع Backend

### APIs المستخدمة:
- `GET /api/custom-products/` - جلب قائمة الطلبات
- `POST /api/custom-products/` - إنشاء طلب جديد
- `GET /api/custom-products/{id}` - جلب تفاصيل الطلب
- `PUT /api/custom-products/{id}` - تحديث الطلب
- `POST /api/custom-products/{id}/upload` - رفع الملفات
- `POST /api/custom-products/{id}/quote` - توليد عرض سعر
- `GET /api/custom-products/{id}/quotes` - جلب عروض الأسعار
- `POST /api/custom-products/quotes/{id}/approve` - الموافقة على عرض
- `POST /api/custom-products/{id}/production-start` - بدء الإنتاج
- `POST /api/custom-products/{id}/production-update` - تحديث الإنتاج

## الاستخدام

```jsx
// استيراد المكونات
import { SpecificationBuilder } from '@/components/SpecBuilder';
import { DesignUploader, QuoteViewer, ProductionTimeline } from '@/components/CustomOrders';
import { Card, Button, Badge } from '@/components/ui';

// استخدام منشئ المواصفات
<SpecificationBuilder
  onSpecificationChange={handleSpecificationChange}
  initialSpecification={initialSpec}
/>

// استخدام رافع الملفات
<DesignUploader
  onFilesChange={handleFilesChange}
  customProductId={orderId}
/>

// استخدام عارض عروض الأسعار
<QuoteViewer
  quotes={quotes}
  onQuoteAction={handleQuoteAction}
/>

// استخدام الجدول الزمني للإنتاج
<ProductionTimeline
  productionData={productionData}
  onStepAction={handleStepAction}
/>
```

## المتطلبات التقنية

- React 18+
- Next.js (للتوجيه)
- Tailwind CSS (للتصميم)
- Lucide React (للأيقونات)
- دعم RTL للعربية

## ملاحظات مهمة

1. جميع النصوص والواجهات باللغة العربية
2. دعم كامل للـ RTL
3. تصميم متجاوب (Responsive Design)
4. معالجة الأخطاء الشاملة
5. واجهات مستخدم تفاعلية وسهلة الاستخدام
6. تكامل كامل مع Backend APIs
7. بيانات وهمية للاختبار والتطوير

تم تطوير النظام بالكامل مع جميع المكونات المطلوبة لتوفير تجربة مستخدم متكاملة لطلب وإدارة المنتجات المخصصة.