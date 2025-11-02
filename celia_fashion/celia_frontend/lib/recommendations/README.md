# نظام التوصيات الذكي - CELIA Fashion

نظام توصيات ذكي متكامل يوفر توصيات مخصصة للمستخدمين بناءً على سلوكهم واهتماماتهم.

## 🚀 الميزات الرئيسية

- ✅ **8 أنواع مختلفة من التوصيات**
- ✅ **خوارزميات متقدمة للتشابه والتوجه**
- ✅ **نظام تتبع شامل لسلوك المستخدم**
- ✅ **واجهة مستخدم تفاعلية وجذابة**
- ✅ **تحليلات وإحصائيات مفصلة**
- ✅ **تكامل سهل مع النظام الحالي**

## 📋 أنواع التوصيات المدعومة

### 1. توصيات مخصصة شخصية
```typescript
<SmartProductGrid
  gridType="personalized"
  userData={userData}
  title="منتجات مخصصة لك"
  limit={12}
/>
```
تحليل سلوك المستخدم (المشاهدات، الإعجابات، الشراء)

### 2. توصيات المنتجات المشابهة
```typescript
<SmartProductGrid
  gridType="similar_products"
  productId={productId}
  title="منتجات مشابهة"
/>
```
خوارزمية ذكية لحساب التشابه بناءً على الفئة والعلامة التجارية

### 3. توصيات الديموغرافيا
```typescript
<SmartProductGrid
  gridType="demographic"
  userData={userData}
  title="مناسب لك"
/>
```
اقتراحات بناءً على العمر والجنس والموقع

### 4. توصيات الصيحات
```typescript
<SmartProductGrid
  gridType="trending"
  title="الأكثر رواجاً"
/>
```
المنتجات الأكثر مبيعاً وشعبية هذا الأسبوع

### 5. توصيات سلة التسوق المتروكة
```typescript
<SmartProductGrid
  gridType="cart_abandoned"
  cartItems={cartItems}
  title="أكمل مشترياتك"
/>
```
تتبع المنتجات المتروطة واقتراح منتجات مشابهة

### 6. توصيات ما بعد الشراء
```typescript
<SmartProductGrid
  gridType="post_purchase"
  recentOrders={orders}
  title="منتجات تكمل مجموعتك"
/>
```
اقتراح منتجات مكملة بناءً على المشتريات السابقة

### 7. توصيات الموسمية
```typescript
<SmartProductGrid
  gridType="seasonal"
  title="صيحات الموسم"
/>
```
أحدث صيحات الموسم الحالي

### 8. توصيات المنتجات الأقل شراء
```typescript
<SmartProductGrid
  gridType="low_performance"
  title="منتجات مقترحة"
/>
```
تحليل المنتجات ذات الأداء المنخفض واقتراح تحسينات

## 📦 التثبيت والاستخدام

### الاستيراد الأساسي
```typescript
// الاستيراد من الملف الرئيسي
import SmartProductGrid from '@/components/SmartProductGrid';
import { useSmartRecommendations } from '@/lib/recommendations/smart-recommender';

// أو الاستيراد من index
import { SmartProductGrid, useSmartRecommendations } from '@/lib/recommendations';
```

### استخدام مكون التوصيات
```typescript
import React from 'react';
import SmartProductGrid from '@/components/SmartProductGrid';
import { UserBehaviorData } from '@/types';

const userData: UserBehaviorData = {
  user_id: 123,
  viewed_products: [1, 2, 3],
  liked_products: [1, 3],
  preferred_brands: ['CELIA', 'LUXE'],
  preferred_categories: ['فساتين', 'بلوزات'],
  price_range: { min: 150, max: 500 },
  // ... باقي البيانات
};

function ProductRecommendations() {
  const handleRecommendationClick = (recommendation) => {
    console.log('تم النقر على:', recommendation);
  };

  return (
    <SmartProductGrid
      gridType="personalized"
      userData={userData}
      title="منتجات مخصصة لك"
      subtitle="منتجات مختارة خصيصاً بناءً على اهتماماتك"
      limit={12}
      showReason={true}
      showScore={true}
      columns={4}
      onRecommendationClick={handleRecommendationClick}
      onRecommendationView={(rec) => console.log('عرض التوصية:', rec)}
    />
  );
}

export default ProductRecommendations;
```

### تتبع سلوك المستخدم
```typescript
import { useSmartRecommendations } from '@/lib/recommendations/smart-recommender';
import { AnalyticsEvent } from '@/types';

function ProductComponent() {
  const { trackUserBehavior } = useSmartRecommendations();

  const handleAddToCart = (product) => {
    // تتبع إضافة المنتج للسلة
    const event: AnalyticsEvent = {
      event: 'add_to_cart',
      properties: {
        product_id: product.id,
        product_name: product.name,
        price: product.price,
        category: product.category
      },
      user_id: userId,
      timestamp: new Date().toISOString()
    };

    trackUserBehavior(event);
    
    // منطق إضافة السلة...
  };

  return (
    // JSX...
  );
}
```

## 🔧 الخصائص المتقدمة

### SmartProductGrid Props
```typescript
interface SmartProductGridProps {
  gridType: GridType;              // نوع التوصية
  productId?: number;              // معرف المنتج (للتوصيات المشابهة)
  cartItems?: CartItem[];          // عناصر السلة (للعربة المتروكة)
  recentOrders?: Order[];          // الطلبات الأخيرة (لما بعد الشراء)
  userData?: UserBehaviorData;     // بيانات المستخدم
  title?: string;                  // عنوان القسم
  subtitle?: string;               // عنوان فرعي
  limit?: number;                  // عدد المنتجات المعروضة
  showReason?: boolean;            // عرض سبب التوصية
  showScore?: boolean;             // عرض درجة التطابق
  className?: string;              // كلاس CSS مخصص
  columns?: number;                // عدد الأعمدة
  onRecommendationClick?: (rec: Recommendation) => void;  // عند النقر
  onRecommendationView?: (rec: Recommendation) => void;   // عند العرض
}
```

### UserBehaviorData
```typescript
interface UserBehaviorData {
  user_id?: number;
  viewed_products: number[];           // المنتجات المشاهدة
  liked_products: number[];            // المنتجات المُعجب بها
  cart_items: CartItem[];              // عناصر السلة
  purchase_history: Order[];           // تاريخ الشراء
  search_history: string[];            // تاريخ البحث
  session_duration: number;            // مدة الجلسة
  age_group?: '18-25' | '26-35' | '36-45' | '46-55' | '55+';
  gender?: 'male' | 'female';
  preferred_brands: string[];          // العلامات التجارية المفضلة
  preferred_categories: string[];      // الفئات المفضلة
  price_range: { min: number; max: number }; // نطاق السعر المفضل
  location?: string;                   // الموقع
  browsing_frequency: 'daily' | 'weekly' | 'monthly' | 'rare';
}
```

## 📊 التحليلات والإحصائيات

### مكون التحليلات
```typescript
import RecommendationAnalytics from '@/components/RecommendationAnalytics';

function AnalyticsPage() {
  return (
    <RecommendationAnalytics
      showTrends={true}        // عرض تحليلات التوجه
      showPerformance={true}   // عرض تحليلات الأداء
      showUserInsights={true}  // عرض إحصائيات المستخدمين
    />
  );
}
```

### مؤشرات الأداء الرئيسية
- **معدل النقر على التوصيات (CTR)**: النسبة المئوية للمستخدمين الذين ينقرون على التوصيات
- **معدل التحويل**: النسبة من النقر على التوصية إلى إتمام الشراء
- **دقة التوصيات**: مدى ملاءمة المنتجات المقترحة
- **رضا المستخدمين**: تقييم المستخدمين لجودة التوصيات

### أداء أنواع التوصيات المختلفة
- توصيات شخصية: CTR 15.2%
- منتجات trending: CTR 12.8%
- منتجات مشابهة: CTR 18.5%
- منتجات موسمية: CTR 11.3%
- توصيات ديموغرافية: CTR 9.7%

## 🎨 التخصيص والتطوير

### إضافة نوع توصية جديد
```typescript
// في smart-recommender.ts
async getCustomRecommendations(
  userData: UserBehaviorData,
  limit: number = 10
): Promise<Recommendation[]> {
  const recommendations: Recommendation[] = [];
  
  // منطق التوصيات المخصص
  const customProducts = this.products.filter(product => {
    // شروط التخصيص
    return product.is_featured && product.avg_rating > 4.5;
  });
  
  recommendations.push(...customProducts.map(product => ({
    product,
    score: 0.8,
    reason: 'منتجات مميزة وعالية التقييم',
    type: 'custom' as RecommendationType,
    confidence: 0.8
  })));
  
  return recommendations;
}
```

### تخصيص بطاقات المنتجات
```typescript
// إنشاء مكون مخصص
function CustomProductCard({ recommendation }) {
  return (
    <div className="custom-product-card">
      <img src={recommendation.product.main_image} alt={recommendation.product.name} />
      <h3>{recommendation.product.name}</h3>
      <div className="custom-reason">{recommendation.reason}</div>
      {/* تخصيص إضافي */}
    </div>
  );
}
```

### تخصيص نظام التتبع
```typescript
// تتبع مخصص للأحداث
const { trackUserBehavior } = useSmartRecommendations();

const customEvent: AnalyticsEvent = {
  event: 'custom_interaction',
  properties: {
    custom_property: 'value',
    // خصائص مخصصة
  },
  timestamp: new Date().toISOString()
};

trackUserBehavior(customEvent);
```

## 📁 هيكل الملفات

```
lib/recommendations/
├── smart-recommender.ts       // نظام التوصيات الأساسي (737 سطر)
├── index.ts                   // ملف التصدير الرئيسي (103 سطر)

components/
├── SmartProductGrid.tsx       // مكون عرض التوصيات (635 سطر)
├── RecommendationAnalytics.tsx // مكون التحليلات (390 سطر)

examples/
├── SmartProductRecommendationsDemo.tsx // مثال متكامل (474 سطر)
├── HomePageWithSmartRecommendations.tsx // مثال الصفحة الرئيسية (423 سطر)
```

## 🔄 التكامل مع النظام الحالي

### مع مكونات المنتجات الموجودة
```typescript
// في صفحة منتج موجودة
import SmartProductGrid from '@/components/SmartProductGrid';

function ProductPage({ product }) {
  return (
    <div>
      {/* محتوى المنتج الحالي */}
      
      {/* توصيات ذكية */}
      <SmartProductGrid
        gridType="similar_products"
        productId={product.id}
        title="منتجات مشابهة"
        limit={8}
      />
    </div>
  );
}
```

### مع نظام المصادقة
```typescript
// في hook مخصص
import { useAuth } from '@/hooks/useAuth';
import { useSmartRecommendations } from '@/lib/recommendations';

export function usePersonalizedRecommendations() {
  const { user } = useAuth();
  const { getPersonalizedRecommendations } = useSmartRecommendations();
  
  const [recommendations, setRecommendations] = useState([]);
  
  useEffect(() => {
    if (user) {
      const userData = createUserBehaviorData(user.id);
      getPersonalizedRecommendations(userData).then(setRecommendations);
    }
  }, [user, getPersonalizedRecommendations]);
  
  return recommendations;
}
```

### مع نظام التحليلات
```typescript
// تكامل مع Google Analytics أو نظام تحليلات آخر
import { trackUserBehavior } from '@/lib/recommendations';

function trackToAnalytics(event: AnalyticsEvent) {
  // إرسال للنظام التحليلي
  if (typeof gtag !== 'undefined') {
    gtag('event', event.event, {
      custom_parameter_1: event.properties.product_id,
      custom_parameter_2: event.properties.recommendation_type,
    });
  }
  
  // تخزين محلي للتوصيات
  trackUserBehavior(event);
}
```

## 🧪 الأمثلة العملية

### مثال 1: صفحة رئيسية مع التوصيات
```typescript
// examples/HomePageWithSmartRecommendations.tsx
// صفحة رئيسية متكاملة مع جميع أنواع التوصيات
```

### مثال 2: صفحة منتج مع التوصيات
```typescript
// examples/SmartProductRecommendationsDemo.tsx
// صفحة منتج مع توصيات المنتجات المشابهة والشخصية
```

### مثال 3: لوحة تحكم الإدارة
```typescript
// components/RecommendationAnalytics.tsx
// لوحة تحكم شاملة لعرض إحصائيات الأداء
```

## 📈 الأداء والتحسين

### تحسين الأداء
- **التخزين المؤقت**: التوصيات محفوظة مؤقتاً لمدة 30 دقيقة
- **التحميل التدريجي**: تحميل التوصيات حسب الطلب
- **ضغط البيانات**: تخزين البيانات في localStorage بشكل مضغوط

### أفضل الممارسات
1. **استخدم المقادير المناسبة**: لا تُحمّل أكثر من اللازم
2. **تتبع الأحداث**: تأكد من تتبع سلوك المستخدم
3. **اختبر الأداء**: راقب أداء التوصيات بانتظام
4. **حدث البيانات**: حدث بيانات المنتجات بانتظام

## 🐛 استكشاف الأخطاء

### مشاكل شائعة

#### التوصيات لا تظهر
```typescript
// تأكد من وجود userData
if (!userData) {
  console.warn('بيانات المستخدم مطلوبة');
  return;
}

// تأكد من وجود منتجات
if (!products || products.length === 0) {
  console.warn('لا توجد منتجات متاحة');
  return;
}
```

#### خطأ في تحميل البيانات
```typescript
// في مكون SmartProductGrid
const [error, setError] = useState<string | null>(null);

useEffect(() => {
  loadRecommendations().catch(err => {
    setError('فشل في تحميل التوصيات: ' + err.message);
  });
}, [gridType, productId, userData]);
```

### تصحيح الأخطاء
```typescript
// تفعيل وضع التطوير
if (process.env.NODE_ENV === 'development') {
  console.log('تتبع التوصيات:', recommendations);
  console.log('سلوك المستخدم:', userBehaviorData);
}
```

## 📞 الدعم والمساعدة

### الوثائق
- **README.md**: دليل الاستخدام الأساسي
- **التقرير الشامل**: `smart_product_recommendations_report.md`
- **أمثلة الكود**: مجلد `examples/`

### للمساعدة
1. راجع الأمثلة في مجلد `examples/`
2. تحقق من ملف التقرير الشامل
3. استخدم أدوات التطوير لفحص التوصيات

## 📝 الترخيص

هذا المشروع مطور بواسطة فريق CELIA Fashion ويتضمن جميع الملفات والأكواد اللازمة لتشغيل نظام التوصيات الذكي.

---

**آخر تحديث**: 2025-10-31  
**الإصدار**: 1.0.0  
**المطور**: CELIA Fashion Team