# دليل Admin Panel - Celia Fashion

## نظرة عامة

تم تطوير نظام لوحة التحكم الإدارية (Admin Panel) لـ Celia Fashion باستخدام Next.js و TypeScript مع Tailwind CSS و Framer Motion.

## الميزات المطورة

### 1. Admin Layout (`components/Admin/Layout.tsx`)
- **شريط جانبي للتنقل**: يحتوي على روابط للوحة التحكم، المستخدمين، المنتجات، المقالات، والإعدادات
- **هيدر متجاوب**: يتضمن شريط البحث، الإشعارات، وقائمة المستخدم
- **تصميم متجاوب**: يعمل بشكل مثالي على الهاتف والحاسوب
- **رسوم متحركة**: استخدام Framer Motion للتفاعلات السلسة

### 2. Dashboard الرئيسية (`pages/admin/index.tsx`)
- **مؤشرات الأداء الرئيسية (KPIs)**: عرض إحصائيات مهمة مثل عدد المستخدمين والإيرادات
- **الرسوم البيانية**: 
  - نمو المستخدمين (Area Chart)
  - نمو الإيرادات (Line Chart)
  - توزيع المنتجات (Pie Chart)
  - المنتجات الأكثر مبيعاً (Bar Chart)
- **آخر الأنشطة**: عرض الأنشطة الحديثة في النظام
- **الإجراءات السريعة**: روابط سريعة للمهام الشائعة

### 3. الأنواع (Types) (`types/admin.ts`)
تم تعريف جميع الأنواع المطلوبة:
- `AdminUser`: معلومات المستخدم الإداري
- `AdminStats`: إحصائيات النظام
- `DashboardData`: بيانات لوحة التحكم
- `UserManagementData`: بيانات إدارة المستخدمين
- `ProductManagementData`: بيانات إدارة المنتجات
- `ArticleManagementData`: بيانات إدارة المقالات

### 4. إدارة الحالة (State Management) (`lib/store/admin.ts`)
- **Zustand Store**: إدارة حالة موحدة للوحة التحكم
- **الحفظ التلقائي**: حفظ الإعدادات في localStorage
- **إدارة الشريط الجانبي**: فتح/إغلاق الشريط الجانبي
- **إدارة الإشعارات**: تتبع الإشعارات غير المقروءة

### 5. Hooks المخصصة (`hooks/useAdmin.ts`)
- `useAdmin`: Hook رئيسي لإدارة حالة Admin
- `useAdminStats`: جلب إحصائيات النظام
- `useAdminUsers`: إدارة بيانات المستخدمين
- `useAdminProducts`: إدارة بيانات المنتجات
- `useAdminArticles`: إدارة بيانات المقالات
- `useKPIs`: حساب مؤشرات الأداء
- `useNotifications`: إدارة الإشعارات

### 6. التصميم والأسلوب (`styles/admin.css`)
- **Tailwind CSS**: استخدام Tailwind للتصميم
- **رسوم متحركة**: تعريف animations مخصصة
- **ألوان متناسقة**: نظام ألوان متسق للوحة التحكم
- **دعم RTL**: دعم الكتابة من اليمين إلى اليسار
- **تصميم متجاوب**: يعمل على جميع أحجام الشاشات

## كيفية الاستخدام

### تشغيل المشروع
```bash
npm install
npm run dev
```

### الوصول للوحة التحكم
```
http://localhost:3000/admin
```

### إضافة روابط جديدة في الشريط الجانبي
قم بتحديث مصفوفة `navigation` في `components/Admin/Layout.tsx`:

```typescript
const navigation = [
  {
    name: 'لوحة التحكم',
    href: '/admin',
    icon: HomeIcon,
    iconActive: HomeIconSolid,
  },
  // أضف الروابط الجديدة هنا
];
```

### إضافة KPIs جديدة
قم بتحديث دالة `generateKPIs` في `hooks/useAdmin.ts`:

```typescript
const generateKPIs = (stats: AdminStats): KPI[] => {
  return [
    // أضف KPIs جديدة هنا
  ];
};
```

## المكتبات المستخدمة

- **Next.js 14**: إطار العمل الأساسي
- **React 18**: مكتبة الواجهة الأمامية
- **TypeScript**: للتطوير الآمن
- **Tailwind CSS**: للتصميم
- **Framer Motion**: للرسوم المتحركة
- **Heroicons**: للأيقونات
- **Recharts**: للرسوم البيانية
- **Zustand**: لإدارة الحالة
- **React Query**: لإدارة البيانات
- **React Hot Toast**: للإشعارات

## هيكل الملفات

```
celia_frontend/
├── components/Admin/
│   └── Layout.tsx              # تخطيط لوحة التحكم
├── pages/admin/
│   ├── index.tsx               # لوحة التحكم الرئيسية
│   └── _app.tsx               # إعدادات Admin
├── hooks/
│   └── useAdmin.ts            # Hooks مخصصة
├── lib/store/
│   └── admin.ts               # Zustand Store
├── types/
│   └── admin.ts               # أنواع البيانات
└── styles/
    ├── globals.css            # التصميم العام
    └── admin.css             # تصميم لوحة التحكم
```

## الميزات المستقبلية

- [ ] نظام المصادقة والحماية
- [ ] إدارة المستخدمين
- [ ] إدارة المنتجات
- [ ] إدارة المقالات
- [ ] تقارير متقدمة
- [ ] تصدير البيانات
- [ ] إعدادات النظام
- [ ] تتبع الأنشطة
- [ ] نظام الإشعارات

## الدعم والمساعدة

لأي استفسارات أو مشاكل، يرجى مراجعة:
- ملف `README.md` الرئيسي للمشروع
- وثائق Next.js
- وثائق Tailwind CSS
- وثائق React

---

**ملاحظة**: هذا النظام يستخدم بيانات تجريبية للعرض. في البيئة الإنتاجية، ستحتاج إلى ربط APIs حقيقية لاستبدال البيانات التجريبية.