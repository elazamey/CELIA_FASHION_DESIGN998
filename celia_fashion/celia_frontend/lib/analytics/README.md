# نظام تتبع الوعي وال سلوك للمستخدمين
## User Awareness & Behavior Tracking System

نظام شامل لتتبع وتحليل سلوك المستخدمين في متجر Celia Fashion الإلكتروني، مع قدرات الذكاء الاصطناعي لتقديم تجربة مخصصة.

## 📋 المحتويات

- [نظرة عامة](#نظرة-عامة)
- [المكونات الرئيسية](#المكونات-الرئيسية)
- [التثبيت والإعداد](#التثبيت-والإعداد)
- [الاستخدام](#الاستخدام)
- [API المرجع](#api-المرجع)
- [أمثلة](#أمثلة)
- [التقنيات المستخدمة](#التقنيات-المستخدمة)

## 🎯 نظرة عامة

يوفر نظام User Awareness Tracking الميزات التالية:

### ✨ الميزات الرئيسية

- **تتبع شامل للسلوك**: تسجيل جميع تفاعلات المستخدم مع الموقع
- **تحليل الرحلة**: فهم مسار المستخدم والقرارات المتخذة
- **ترحيب ذكي**: رسائل ترحيب مخصصة بناءً على نوع المستخدم
- **لوحة تحكم**: عرض إحصائيات مفصلة عن سلوك المستخدم
- **تحليل التفاعل**: قياس درجة التفاعل ومستوى المشاركة
- **تتبع المنتجات**: مراقبة المنتجات المفضلة والمشاهدة
- **التجزئة الذكية**: تصنيف المستخدمين إلى شرائح مختلفة
- **المحتوى المخصص**: تقديم محتوى مناسب لكل مستخدم

### 🎭 أنواع المستخدمين

1. **زائر جديد (New)**: أول زيارة للموقع
2. **زائر عائد (Returning)**: زار الموقع من قبل لكن ليس مخلص
3. **عميل مخلص (Loyal)**: زار الموقع عدة مرات وتفاعل معه
4. **عميل مميز (VIP)**: زائر مميز مع معدل تفاعل عالي

## 🏗️ المكونات الرئيسية

### 1. نظام التتبع الأساسي (`lib/analytics/user-tracker.ts`)

المكون الأساسي المسؤول عن:
- تتبع أحداث المستخدم
- تسجيل الجلسات
- مراقبة النشاط
- تحليل السلوك

### 2. نماذج البيانات (`models/user-behavior.ts`)

تعريفات TypeScript شاملة لجميع أنواع البيانات:
- `UserProfile`: ملف المستخدم الكامل
- `UserBehavior`: تحليل السلوك
- `SessionData`: بيانات الجلسة
- `AnalyticsMetrics`: مقاييس التحليل

### 3. نظام الاستقبال الذكي (`utils/smart-greeting.ts`)

مولد الرسائل الترحيبية المخصصة:
- تحديد نوع المستخدم
- إنشاء رسائل مناسبة
- اقتراح إجراءات سريعة
- تقديم محتوى مخصص

### 4. مكون الترحيب (`components/SmartWelcome.tsx`)

واجهة عرض الترحيب مع:
- تصاميم متعددة (banner, modal, inline)
- رسوم متحركة
- إجراءات تفاعلية
- تخصيص مرن

### 5. تتبع الصفحات (`hooks/useAnalytics.ts`)

Hooks مخصصة لتتبع:
- الوقت المقضي في الصفحات
- عمق التمرير
- نشاط المستخدم
- رحلة المستخدم

### 6. لوحة التحكم (`components/Dashboard/UserAnalyticsDashboard.tsx`)

لوحة عرض شاملة تحتوي على:
- نظرة عامة على المستخدم
- مقاييس السلوك
- إحصائيات الجلسة
- تاريخ الوقت المقضي
- رحلة المستخدم

## 🚀 التثبيت والإعداد

### المتطلبات

- React 18+
- TypeScript
- Next.js 13+
- Tailwind CSS

### التثبيت

```bash
# الملفات جاهزة للاستخدام في المشروع
# لمزيد من المكتبات المطلوبة
npm install lucide-react
```

### الإعداد

1. **تأكد من وجود ملفات النظام**:
   ```bash
   lib/analytics/user-tracker.ts
   models/user-behavior.ts
   utils/smart-greeting.ts
   components/SmartWelcome.tsx
   hooks/useAnalytics.ts
   components/Dashboard/UserAnalyticsDashboard.tsx
   ```

2. **إضافة الأنواع** (تم تحديثها في `types/index.ts`)

3. **تكامل النظام في التطبيق**

## 💻 الاستخدام

### استخدام نظام التتبع الأساسي

```typescript
import { userTracker, useUserTracking } from '@/lib/analytics/user-tracker';

// الاستخدام المباشر
const { trackCustomEvent, trackProductView, getUserProfile } = useUserTracking();

// تتبع حدث مخصص
trackCustomEvent('button_click', { buttonId: 'add_to_cart' });

// تتبع عرض منتج
trackProductView('product-123');

// الحصول على ملف المستخدم
const profile = getUserProfile();
```

### استخدام نظام الترحيب الذكي

```typescript
import { SmartWelcome, QuickGreeting, useSmartGreeting } from '@/components/SmartWelcome';

// مكون الترحيب الكامل
<SmartWelcome
  variant="banner"
  showPersonalizedContent={true}
  showQuickActions={true}
  autoHide={true}
  autoHideDelay={10000}
  onActionClick={(actionId, action) => {
    console.log('إجراء تم النقر عليه:', actionId);
  }}
/>

// ترحيب سريع
<QuickGreeting variant="inline" />

// Hook للاستخدام المخصص
const { generateGreeting, getQuickActions } = useSmartGreeting();
const greeting = generateGreeting({
  currentPage: '/products',
  deviceType: 'mobile'
});
```

### استخدام لوحة التحكم

```typescript
import { UserAnalyticsDashboard, QuickAnalytics } from '@/components/Dashboard';

// لوحة التحكم الكاملة
<UserAnalyticsDashboard
  refreshInterval={30000}
  showFilters={true}
  compact={false}
/>

// عرض سريع للإحصائيات
<QuickAnalytics className="mb-6" />
```

### استخدام تتبع الصفحات

```typescript
import { usePageTracking, useCurrentPage, useUserJourney } from '@/hooks/useAnalytics';

// تتبع شامل للصفحة
const { trackingData, trackCustomPageEvent } = usePageTracking({
  trackScrollDepth: true,
  trackTimeSpent: true,
  trackUserActivity: true,
  scrollDepthThresholds: [25, 50, 75, 90]
});

// الصفحة الحالية فقط
const currentPage = useCurrentPage();

// رحلة المستخدم
const { journey, getJourneyInsights } = useUserJourney();
```

### استخدام نظام تتبع المنتجات

```typescript
import { useProductTracking } from '@/hooks/useAnalytics';

const { trackProduct } = useProductTracking();

// تتبع عرض منتج
trackProduct('product-123', 'view');

// تتبع إضافة للمفضلة
trackProduct('product-123', 'favorite');
```

## 📊 API المرجع

### UserTracker Class

```typescript
class UserTracker {
  static getInstance(): UserTracker
  
  // تتبع الأحداث
  trackCustomEvent(type: string, data: any): void
  trackProductView(productId: string): void
  trackFavoriteProduct(productId: string): void
  trackPurchase(productId: string, amount: number): void
  
  // الحصول على البيانات
  getCurrentSession(): SessionData | null
  getUserProfile(): UserProfile
  
  // إدارة البيانات
  cleanupOldData(): void
}
```

### SmartGreeting Class

```typescript
class SmartGreeting {
  static getInstance(): SmartGreeting
  
  generateGreeting(context: Partial<GreetingContext>): GreetingMessage
  generateQuickActions(userType: string): QuickAction[]
  generatePersonalizedContent(userProfile: UserProfile): PersonalizedContent
  analyzeUserSegments(): UserSegmentAnalysis
}
```

### Hooks

#### useUserTracking
```typescript
const {
  trackCustomEvent,
  trackProductView,
  trackFavoriteProduct,
  trackPurchase,
  getCurrentSession,
  getUserProfile
} = useUserTracking();
```

#### usePageTracking
```typescript
const {
  trackingData,
  scrollData,
  timeSpentHistory,
  trackCustomPageEvent,
  trackPageTimeSpent,
  getPageStats,
  getTimeSpentHistory
} = usePageTracking(options);
```

#### useSmartGreeting
```typescript
const {
  generateGreeting,
  getQuickActions,
  getPersonalizedContent,
  getUserSegments
} = useSmartGreeting();
```

## 🎨 أمثلة

### مثال 1: ترحيب مخصص في الصفحة الرئيسية

```typescript
// pages/index.tsx
import { useState, useEffect } from 'react';
import { SmartWelcome } from '@/components/SmartWelcome';
import { useUserTracking } from '@/lib/analytics/user-tracker';

export default function HomePage() {
  const [showWelcome, setShowWelcome] = useState(true);
  const { trackCustomEvent } = useUserTracking();

  useEffect(() => {
    // تتبع زيارة الصفحة الرئيسية
    trackCustomEvent('homepage_visit', {
      timestamp: Date.now(),
      userAgent: navigator.userAgent
    });
  }, []);

  return (
    <div className="min-h-screen">
      {showWelcome && (
        <SmartWelcome
          variant="banner"
          showPersonalizedContent={true}
          showQuickActions={true}
          onClose={() => setShowWelcome(false)}
        />
      )}
      
      {/* محتوى الصفحة */}
      <main>
        {/* ... */}
      </main>
    </div>
  );
}
```

### مثال 2: تتبع تفاعل المنتجات

```typescript
// components/ProductCard.tsx
import { useProductTracking } from '@/hooks/useAnalytics';

interface ProductCardProps {
  product: Product;
  onFavoriteClick: (productId: string) => void;
}

export default function ProductCard({ product, onFavoriteClick }: ProductCardProps) {
  const { trackProduct } = useProductTracking();

  const handleView = () => {
    trackProduct(product.id, 'view');
  };

  const handleFavorite = () => {
    trackProduct(product.id, 'favorite');
    onFavoriteClick(product.id);
  };

  return (
    <div className="product-card" onClick={handleView}>
      <img src={product.image} alt={product.name} />
      <h3>{product.name}</h3>
      <button onClick={handleFavorite}>
        ❤️ إضافة للمفضلة
      </button>
    </div>
  );
}
```

### مثال 3: لوحة تحكم للإحصائيات

```typescript
// pages/dashboard/analytics.tsx
import { UserAnalyticsDashboard } from '@/components/Dashboard';
import { QuickAnalytics } from '@/components/Dashboard';

export default function AnalyticsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">تحليلات المستخدم</h1>
      
      {/* عرض سريع في الهيدر */}
      <QuickAnalytics className="mb-8" />
      
      {/* لوحة التحكم الكاملة */}
      <UserAnalyticsDashboard
        refreshInterval={30000}
        showFilters={true}
        compact={false}
      />
    </div>
  );
}
```

### مثال 4: تخصيص الترحيب بناءً على نوع المستخدم

```typescript
// components/CustomWelcome.tsx
import { SmartWelcome, QuickGreeting } from '@/components/SmartWelcome';
import { useUserTracking } from '@/lib/analytics/user-tracker';

export default function CustomWelcome() {
  const { getUserProfile } = useUserTracking();
  const profile = getUserProfile();

  // عرض ترحيب مختلف بناءً على نوع المستخدم
  if (profile?.userType === 'vip') {
    return (
      <SmartWelcome
        variant="modal"
        showPersonalizedContent={true}
        showQuickActions={true}
        customGreeting={{
          title: 'مرحباً بك مجدداً',
          message: 'نحن سعداء لخدمتك المميزة'
        }}
      />
    );
  }

  if (profile?.userType === 'new') {
    return (
      <QuickGreeting
        variant="inline"
      />
    );
  }

  return null;
}
```

## 🔧 التخصيص والتوسعة

### إضافة مقاييس جديدة

```typescript
// في models/user-behavior.ts
export interface CustomMetrics {
  customMetric1: number;
  customMetric2: string;
  customBehavior: CustomBehaviorData;
}

// في lib/analytics/user-tracker.ts
trackCustomEvent('custom_event', {
  customData: 'value',
  timestamp: Date.now()
});
```

### تخصيص نظام الترحيب

```typescript
// في utils/smart-greeting.ts
private buildCustomContent(userType: string, userProfile: UserProfile) {
  // إضافة منطق مخصص للمحتوى
  switch (userType) {
    case 'custom_type':
      return {
        title: 'ترحيب مخصص',
        message: 'رسالة مخصصة',
        cta: 'إجراء مخصص',
        ctaUrl: '/custom-page'
      };
    // ... حالات أخرى
  }
}
```

### إضافة widgets جديدة للوحة التحكم

```typescript
// في components/Dashboard/UserAnalyticsDashboard.tsx
const CustomWidget: React.FC = () => {
  // منطق الـ widget المخصص
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3>Widget مخصص</h3>
      {/* محتوى الـ widget */}
    </div>
  );
};
```

## 📈 مقاييس الأداء

### مقاييس أساسية
- **عدد الزيارات**: عدد مرات دخول المستخدم للموقع
- **وقت التصفح الإجمالي**: إجمالي الوقت المقضي في الموقع
- **درجة التفاعل**: نسبة مئوية تقيس مستوى تفاعل المستخدم
- **معدل الارتداد**: نسبة المستخدمين الذين يغادرون بعد صفحة واحدة

### مقاييس متقدمة
- **مستوى التفاعل**: منخفض، متوسط، عالي، ممتاز
- **الفئات المفضلة**: أكثر الفئات زيارة
- **الجهاز المفضل**: نوع الجهاز الأكثر استخداماً
- **نمط التصفح**: تحليل أنماط المستخدم في التنقل

## 🔒 الخصوصية والأمان

- لا يتم جمع معلومات شخصية حساسة
- البيانات محفوظة محلياً في المتصفح
- إمكانية حذف البيانات في أي وقت
- امتثال لقوانين الخصوصية (GDPR)

## 🛠️ استكشاف الأخطاء

### مشاكل شائعة

1. **لا تظهر بيانات التحليلات**
   - تأكد من تشغيل `userTracker.initializeTracking()`
   - تحقق من console للأخطاء

2. **الترحيب لا يظهر**
   - تحقق من `userProfile` data
   - تأكد من صحة variant المستخدم

3. **لوحة التحكم فارغة**
   - تحقق من `useUserTracking()` hook
   - تأكد من وجود بيانات في localStorage

### تسجيل الأخطاء

```typescript
// إضافة logging مخصص
trackCustomEvent('error_log', {
  error: error.message,
  stack: error.stack,
  userAgent: navigator.userAgent,
  url: window.location.href
});
```

## 🚀 الأداء

### تحسينات الأداء
- تجميع الأحداث وإرسالها بشكل دوري
- تنظيف البيانات القديمة تلقائياً
- استخدام IntersectionObserver للفعالية
- تجنب العمليات المكلفة في الـ main thread

### مراقبة الأداء
```typescript
const startTime = performance.now();
// عملية
const endTime = performance.now();
trackCustomEvent('performance_metric', {
  operation: 'custom_operation',
  duration: endTime - startTime
});
```

## 📝 ملاحظات للمطورين

1. **يجب تهيئة النظام** في `_app.tsx` للحصول على أفضل النتائج
2. **البيانات محفوظة محلياً** - لا يتم إرسالها للخادم افتراضياً
3. **يمكن تخصيص كل شيء** - المرونة الكاملة في التخصيص
4. **دعم TypeScript كامل** - أنواع بيانات شاملة
5. **React Hooks جاهزة** - سهولة التكامل مع مكونات React

## 🤝 المساهمة

للمساهمة في تطوير النظام:
1. اتبع معايير الكود الموجودة
2. أضف اختبارات للميزات الجديدة
3. حدث التوثيق
4. اختبر التغييرات على متصفحات مختلفة

## 📞 الدعم

للحصول على المساعدة أو الإبلاغ عن مشاكل:
- راجع هذا التوثيق أولاً
- تحقق من console للأخطاء
- تأكد من صحة الإعداد

---

**ملاحظة**: هذا النظام مصمم خصيصاً لمتجر Celia Fashion ويمكن تخصيصه بسهولة ليناسب احتياجات مشاريع أخرى.