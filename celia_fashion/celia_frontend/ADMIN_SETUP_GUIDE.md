# تعليمات التشغيل - Admin Panel

## 1. تثبيت المكتبات المطلوبة

قم بتشغيل الأوامر التالية لتثبيت المكتبات المفقودة:

```bash
cd /workspace/celia_fashion/celia_frontend

# تثبيت recharts للرسوم البيانية
npm install recharts

# تثبيت zustand لإدارة الحالة
npm install zustand

# أو إذا كان لديك مشاكل في الصلاحيات، استخدم yarn:
yarn add recharts zustand
```

## 2. تشغيل المشروع

```bash
npm run dev
```

## 3. الوصول للوحة التحكم

افتح المتصفح وانتقل إلى:
```
http://localhost:3000/admin
```

## 4. اختبار الميزات

### الميزات المتاحة:
- ✅ Dashboard مع KPIs
- ✅ رسوم بيانية تفاعلية
- ✅ قائمة جانبية متجاوبة
- ✅ آخر الأنشطة
- ✅ إجراءات سريعة
- ✅ تصميم متجاوب

### الروابط:
- الصفحة الرئيسية: `/`
- لوحة التحكم: `/admin`
- Admin link في الهيدر

## 5. ملاحظات مهمة

1. **البيانات التجريبية**: النظام يستخدم بيانات mock حالياً
2. **المصادقة**: غير مطبقة بعد (مخطط للمستقبل)
3. **RTL Support**: مدعوم بالكامل
4. **Responsive**: يعمل على جميع الأجهزة

## 6. استكشاف الأخطاء

### مشاكل شائعة:

**خطأ في imports**:
```bash
# تأكد من تشغيل npm install
npm install
```

**مشاكل في TypeScript**:
```bash
# تشغيل type-check
npm run type-check
```

**مشاكل في CSS**:
```bash
# تأكد من بناء Tailwind
npm run build:css
```

## 7. ملفات التوثيق

- `ADMIN_README.md` - دليل شامل للـ Admin Panel
- `ADMIN_DEVELOPMENT_REPORT.md` - تقرير التطوير المفصل
- `types/admin.ts` - توثيق جميع الأنواع
- `styles/admin.css` - دليل CSS المتقدم