# دليل استخدام Meta Tags الديناميكية - CELIA FASHION

## نظرة عامة

تم تطوير نظام Meta Tags ديناميكي شامل لمتجر CELIA FASHION باستخدام Next.js وNext SEO. يوفر النظام إدارة متقدمة ومحسنة لجميع الـ meta tags لتحسين محركات البحث (SEO).

## الميزات الرئيسية

### ✅ تم إنشاء:

1. **lib/seo/meta.ts** - مكتبة شاملة لتوليد meta tags
2. **hooks/useSEO.ts** - Hook مخصص للتحكم في meta tags
3. **pages/_document.tsx** - محدث مع Next SEO
4. **أمثلة عملية** - صفحات المنتجات والمقالات

### 🎯 Types المدعومة:

- **Home Page** - صفحة رئيسية
- **Product Page** - صفحة منتج
- **Article Page** - صفحة مقال
- **Category Page** - صفحة فئة
- **Custom Page** - صفحة مخصصة
- **Error Pages** - صفحات الأخطاء

## كيفية الاستخدام

### 1. الاستخدام الأساسي - الصفحة الرئيسية

```tsx
import { MetaTags } from '../hooks/useSEO';

export default function HomePage() {
  return (
    <>
      <MetaTags type="home" />
      {/* محتوى الصفحة */}
    </>
  );
}
```

### 2. صفحة منتج ديناميكية

```tsx
import { MetaTags, useDynamicSEO } from '../hooks/useSEO';

export default function ProductPage({ product }) {
  const seoData = useDynamicSEO('product', product);
  
  return (
    <>
      <MetaTags 
        type="product"
        data={product}
        breadcrumbs={[
          { name: 'الرئيسية', href: '/' },
          { name: 'المنتجات', href: '/products' },
          { name: product.category },
          { name: product.name }
        ]}
        faqs={[
          {
            question: 'ما هي سياسة الإرجاع؟',
            answer: 'يمكنك إرجاع المنتج خلال 30 يوماً...'
          }
        ]}
      />
      {/* محتوى الصفحة */}
    </>
  );
}
```

### 3. صفحة مقال

```tsx
import { MetaTags } from '../hooks/useSEO';

export default function ArticlePage({ article }) {
  return (
    <>
      <MetaTags 
        type="article"
        data={article}
        breadcrumbs={[
          { name: 'الرئيسية', href: '/' },
          { name: 'المقالات', href: '/articles' },
          { name: article.category?.name },
          { name: article.title }
        ]}
      />
      {/* محتوى المقال */}
    </>
  );
}
```

### 4. صفحة فئة

```tsx
import { MetaTags } from '../hooks/useSEO';

export default function CategoryPage({ category, productCount }) {
  return (
    <>
      <MetaTags 
        type="category"
        data={{ ...category, product_count: productCount }}
        breadcrumbs={[
          { name: 'الرئيسية', href: '/' },
          { name: 'المنتجات', href: '/products' },
          { name: category.name }
        ]}
      />
      {/* محتوى الصفحة */}
    </>
  );
}
```

### 5. استخدام الـ Hook مباشرة

```tsx
import { useSEO } from '../hooks/useSEO';

export default function CustomPage() {
  const { seoData, structuredData } = useSEO({
    type: 'custom',
    title: 'عنوان مخصص',
    description: 'وصف مخصص',
    keywords: ['كلمة1', 'كلمة2', 'كلمة3'],
    canonical: 'https://example.com/custom-page'
  });

  return (
    <>
      {/* المحتوى */}
      <pre>{JSON.stringify(seoData, null, 2)}</pre>
    </>
  );
}
```

## Functions المتاحة في lib/seo/meta.ts

### Functions الأساسية:

```typescript
// Meta tags أساسية
generateBaseMeta()

// Meta tags للصفحة الرئيسية  
generateHomeSEO()

// Meta tags للمنتجات
generateProductSEO(product: ProductSEO)

// Meta tags للمقالات
generateArticleSEO(article: ArticleSEO)

// Meta tags للفئات
generateCategorySEO(category: CategorySEO, productCount?: number)

// Meta tags للأخطاء
generateErrorSEO(errorType: '404' | '500', customMessage?: string)

// Meta tags مخصصة
generateCustomSEO(options: SEOOptions)
```

### Functions مساعدة:

```typescript
// توليد breadcrumbs
generateBreadcrumbSEO(items: Array<{ name: string; url?: string }>)

// توليد FAQ Schema
generateFAQSchema(faqs: Array<{ question: string; answer: string }>)

// Schema المنظمة
generateOrganizationSchema()
```

## Hooks المتاحة في hooks/useSEO.ts

### Hooks الرئيسية:

```typescript
// Hook الرئيسي
useSEO(options: UseSEOOptions)

// مكون MetaTags للـ JSX
<MetaTags {...options} />

// Hook مبسط
usePageSEO(type, data)

// Hook للبيانات المخصصة
useCustomSEO(options)

// Hook للصفحات الديناميكية
useDynamicSEO(type, data)

// Hook للصور
useOGImage(imageUrl?, title?)

// Hook للـ breadcrumbs
useBreadcrumbs(items)

// Hook للتحميل التدريجي
useLazySEO(options)
```

## أنواع البيانات المطلوبة

### ProductSEO
```typescript
interface ProductSEO {
  id: string;
  name: string;
  description: string;
  short_description?: string;
  brand?: string;
  price?: number;
  compare_at_price?: number;
  discount_percentage?: number;
  category?: string;
  tags?: string[];
  main_image?: string;
  images?: string[];
  slug: string;
  availability?: 'in_stock' | 'out_of_stock' | 'on_preorder';
  rating?: number;
  review_count?: number;
  sku?: string;
}
```

### ArticleSEO
```typescript
interface ArticleSEO {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  featured_image?: string;
  published_at: string;
  updated_at?: string;
  category?: string;
  tags?: string[];
  read_time?: number;
  author?: string;
}
```

### CategorySEO
```typescript
interface CategorySEO {
  id: string;
  name: string;
  description: string;
  image?: string;
  product_count?: number;
  slug: string;
}
```

## Meta Tags المولدة

### Meta Tags الأساسية:
- `title` - عنوان محسن للصفحة
- `description` - وصف محسن للصفحة
- `keywords` - كلمات مفتاحية
- `canonical` - الرابط الأساسي
- `robots` - إرشادات محركات البحث
- `author` - مؤلف الصفحة
- `language` - لغة الصفحة

### Open Graph:
- `og:type` - نوع المحتوى
- `og:title` - عنوان الشبكة الاجتماعية
- `og:description` - وصف الشبكة الاجتماعية
- `og:image` - صورة الشبكة الاجتماعية
- `og:url` - رابط الصفحة
- `og:site_name` - اسم الموقع

### Twitter Cards:
- `twitter:card` - نوع البطاقة
- `twitter:title` - عنوان تويتر
- `twitter:description` - وصف تويتر
- `twitter:image` - صورة تويتر
- `twitter:site` - حساب تويتر
- `twitter:creator` - منشئ المحتوى

### JSON-LD Structured Data:
- **Organization** - معلومات المنظمة
- **Product** - معلومات المنتج (للصفحات)
- **Article** - معلومات المقال (للمقالات)
- **BreadcrumbList** - مسار التنقل
- **FAQPage** - الأسئلة الشائعة
- **Store** - معلومات المتجر (للصفحة الرئيسية)

## تحسين الأداء

### CSS تحسين:
- Critical CSS inline
- Preload للموارد المهمة
- DNS Prefetch للموارد الخارجية
- Font optimization

### JavaScript:
- Performance Monitoring
- Service Worker registration
- Error handling
- Loading states

### الصور:
- Next.js Image optimization
- WebP format support
- Responsive images
- OG image generation

## إمكانية الوصول

- Skip navigation links
- High contrast support
- Focus management
- RTL language support
- Screen reader compatibility
- Keyboard navigation

## أفضل الممارسات

### ✅ افعل:
1. استخدم MetaTags في كل صفحة
2. أضف breadcrumbs للمحتوى العميق
3. استخدم FAQ schema للأسئلة الشائعة
4. حافظ على أطوال meta tags مناسبة:
   - Title: 30-60 حرف
   - Description: 120-160 حرف
   - Keywords: 3-10 كلمات
5. استخدم images عالية الجودة
6. اختبر النتائج مع Google Rich Results Test

### ❌ تجنب:
1. تكرار meta tags
2. استخدام كلمات مفتاحية مفرطة
3. صور منخفضة الجودة
4. محتوى مكرر
5. إغفال structured data

## اختبار وتحليل

### أدوات فحص:
- Google Search Console
- Google Rich Results Test
- Schema.org validator
- SEO checkers
- Lighthouse SEO audit

### KPIs للتتبع:
- CTR في نتائج البحث
- ترتيب الكلمات المفتاحية
- زيارات organic
- Time on page
- Bounce rate

## استكشاف الأخطاء

### مشاكل شائعة:

1. **Meta tags لا تظهر**
   - تأكد من استخدام `<MetaTags>`
   - تحقق من `_document.tsx`

2. **Structured data خطأ**
   - تأكد من صحة البيانات
   - استخدم Schema validator

3. **صور لا تظهر**
   - تأكد من وجود الصور
   - تحقق من المسارات

4. **أداء بطيء**
   - استخدم lazy loading
   - اضغط الصور
   - استخدم CDN

## الخلاصة

تم إنشاء نظام Meta Tags ديناميكي شامل يوفر:

1. ✅ إدارة متقدمة للـ SEO
2. ✅ Structured data كامل
3. ✅ Social media optimization
4. ✅ Performance optimization
5. ✅ Accessibility features
6. ✅ Error handling
7. ✅ Development tools
8. ✅ TypeScript support
9. ✅ RTL language support
10. ✅ Production-ready

النظام جاهز للاستخدام في الإنتاج ويحسن من أداء الموقع في محركات البحث بشكل كبير.

---

**تم إنشاء هذا النظام بواسطة MiniMax Agent**  
**التاريخ: 2025-10-31**  
**الإصدار: 1.0.0**