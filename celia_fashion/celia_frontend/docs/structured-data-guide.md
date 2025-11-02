# دليل استخدام نظام Structured Data JSON-LD في متجر CELIA

## نظرة عامة

تم تطوير نظام شامل لإضافة البيانات المنظمة (Structured Data) لمتجر CELIA Fashion باستخدام JSON-LD schema. هذا النظام يساعد محركات البحث في فهم محتوى موقعك بشكل أفضل وعرض نتائج غنية في صفحات البحث.

## المحتويات

- [الأنواع المدعومة](#الأنواع-المدعومة)
- [المكونات المتاحة](#المكونات-المتاحة)
- [الـ Hooks المخصصة](#ال-hooks-المخصصة)
- [أمثلة الاستخدام](#أمثلة-الاستخدام)
- [دمج البيانات في الصفحات](#دمج-البيانات-في-الصفحات)
- [أفضل الممارسات](#أفضل-الممارسات)

## الأنواع المدعومة

### 1. Product Schema
- معلومات المنتج (الاسم، الوصف، السعر)
- حالة التوفر
- التقييمات والمراجعات
- معلومات البائع
- صور المنتج

### 2. Article Schema
- معلومات المقال (العنوان، المحتوى، الكاتب)
- تاريخ النشر والتعديل
- صورة المقال المميزة
- الكلمات المفتاحية
- معلومات الكاتب والفئة

### 3. Organization Schema
- معلومات المتجر
- معلومات الاتصال
- وسائل التواصل الاجتماعي
- الشعار والهوية البصرية

### 4. Local Business Schema
- معلومات المتجر الفيزيائي
- العنوان والموقع الجغرافي
- ساعات العمل
- طرق الدفع المقبولة

### 5. Website Schema
- معلومات الموقع
- البحث في الموقع
- رابط البحث

### 6. BreadcrumbList Schema
- مسار التنقل في الصفحات
- ترتيب العناصر
- روابط الصفحات

### 7. FAQ Schema
- الأسئلة الشائعة
- إجابات تفصيلية

## المكونات المتاحة

### 1. StructuredData
مكون أساسي لإضافة البيانات المنظمة:

```tsx
import { StructuredData } from '@/lib/seo';

<StructuredData schemas={productStructuredData}>
  <div>محتوى الصفحة</div>
</StructuredData>
```

### 2. PageStructuredData
مكون للصفحات العامة مع Meta tags:

```tsx
import { PageStructuredData } from '@/lib/seo';

<PageStructuredData
  title="عنوان الصفحة"
  description="وصف الصفحة"
  canonical="https://example.com/page"
  openGraph={{
    title: "عنوان Open Graph",
    description: "وصف Open Graph",
    image: "/image.jpg",
    url: "https://example.com/page",
    type: "website"
  }}
  breadcrumbs={breadcrumbItems}
>
  <div>محتوى الصفحة</div>
</PageStructuredData>
```

### 3. ProductStructuredData
مكون مخصص لصفحات المنتجات:

```tsx
import { ProductStructuredData } from '@/lib/seo';

<ProductStructuredData 
  product={productData}
  breadcrumbs={productBreadcrumbs}
  reviews={productReviews}
/>
```

### 4. ArticleStructuredData
مكون مخصص لصفحات المقالات:

```tsx
import { ArticleStructuredData } from '@/lib/seo';

<ArticleStructuredData 
  article={articleData}
  breadcrumbs={articleBreadcrumbs}
  readingTime={estimatedTime}
  wordCount={article.word_count}
/>
```

### 5. BreadcrumbsStructuredData
مكون لمسار التنقل:

```tsx
import { BreadcrumbsStructuredData } from '@/lib/seo';

<BreadcrumbsStructuredData 
  breadcrumbs={breadcrumbItems}
  className="container mx-auto px-4 py-2"
/>
```

### 6. FAQStructuredData
مكون للأسئلة الشائعة:

```tsx
import { FAQStructuredData } from '@/lib/seo';

<FAQStructuredData 
  faqs={faqData}
  title="الأسئلة الشائعة"
  className="mb-12"
/>
```

## الـ Hooks المخصصة

### 1. usePageStructuredData
Hook أساسي للصفحات:

```tsx
import { usePageStructuredData } from '@/lib/seo';

const { organization, localBusiness, website } = usePageStructuredData();
```

### 2. useProductStructuredData
Hook لصفحات المنتجات:

```tsx
import { useProductStructuredData } from '@/lib/seo';

const { 
  productSchema, 
  breadcrumbsSchema, 
  jsonLd, 
  fullStructuredData 
} = useProductStructuredData(product, breadcrumbs);
```

### 3. useArticleStructuredData
Hook لصفحات المقالات:

```tsx
import { useArticleStructuredData } from '@/lib/seo';

const { 
  articleSchema, 
  faqSchema, 
  jsonLd, 
  fullStructuredData 
} = useArticleStructuredData(article, breadcrumbs);
```

### 4. useHomePageStructuredData
Hook للصفحة الرئيسية:

```tsx
import { useHomePageStructuredData } from '@/lib/seo';

const { 
  homePageSchema, 
  searchResultsSchema, 
  jsonLd, 
  fullStructuredData 
} = useHomePageStructuredData();
```

### 5. useFAQStructuredData
Hook للأسئلة الشائعة:

```tsx
import { useFAQStructuredData } from '@/lib/seo';

const { 
  faqSchema, 
  jsonLd 
} = useFAQStructuredData(faqData);
```

## أمثلة الاستخدام

### 1. صفحة منتج

```tsx
// pages/products/[id].tsx
import React from 'react';
import { ProductStructuredData } from '@/lib/seo';
import { useProductStructuredData } from '@/lib/seo';

const ProductPage = ({ product }) => {
  const breadcrumbs = [
    { name: 'الرئيسية', url: '/', position: 1 },
    { name: 'المنتجات', url: '/products', position: 2 },
    { name: product.name, url: `/products/${product.id}`, position: 3 }
  ];

  const { jsonLd } = useProductStructuredData(product, breadcrumbs);

  return (
    <>
      <ProductStructuredData 
        product={product}
        breadcrumbs={breadcrumbs}
        reviews={product.reviews}
      />
      
      <div className="container mx-auto px-4 py-8">
        {/* محتوى الصفحة */}
      </div>
    </>
  );
};
```

### 2. صفحة مقال

```tsx
// pages/articles/[slug].tsx
import React from 'react';
import { ArticleStructuredData, BreadcrumbsStructuredData, FAQStructuredData } from '@/lib/seo';

const ArticlePage = ({ article }) => {
  const breadcrumbs = [
    { name: 'الرئيسية', url: '/', position: 1 },
    { name: 'المدونة', url: '/articles', position: 2 },
    { name: article.title, url: `/articles/${article.slug}`, position: 3 }
  ];

  const faqs = [
    {
      question: "ما هو موضوع هذا المقال؟",
      answer: article.excerpt
    }
  ];

  return (
    <>
      <ArticleStructuredData 
        article={article}
        breadcrumbs={breadcrumbs}
        readingTime={article.ai_reading_time}
        wordCount={article.word_count}
      />
      
      <BreadcrumbsStructuredData 
        breadcrumbs={breadcrumbs}
        className="container mx-auto px-4 py-4"
      />
      
      <FAQStructuredData 
        faqs={faqs}
        title="الأسئلة الشائعة"
        className="container mx-auto px-4 py-8"
      />
      
      <div className="container mx-auto px-4 py-8">
        {/* محتوى المقال */}
      </div>
    </>
  );
};
```

### 3. الصفحة الرئيسية

```tsx
// pages/index.tsx
import React from 'react';
import { PageStructuredData, FAQStructuredData } from '@/lib/seo';
import { useHomePageStructuredData, useFAQStructuredData } from '@/lib/seo';

const HomePage = () => {
  const { jsonLd } = useHomePageStructuredData();
  
  const faqs = [
    {
      question: "ما هي سياسة التوصيل؟",
      answer: "نوفر خدمة توصيل مجاني للطلبات فوق 200 ريال."
    }
  ];
  
  const { faqSchema } = useFAQStructuredData(faqs);

  const breadcrumbs = [
    { name: 'الرئيسية', url: '/', position: 1 }
  ];

  return (
    <>
      <PageStructuredData
        title="CELIA Fashion - متجر الأزياء الراقي"
        description="اكتشفي أحدث صيحات الموضة في متجر CELIA"
        canonical="https://celia-fashion.com"
        openGraph={{
          title: "CELIA Fashion",
          description: "متجرك الموثوق للأزياء العصرية",
          image: "/og-image.jpg",
          url: "https://celia-fashion.com",
          type: "website"
        }}
        breadcrumbs={breadcrumbs}
      />
      
      <FAQStructuredData 
        faqs={faqs}
        title="الأسئلة الشائعة"
        className="container mx-auto px-4 py-12"
      />
      
      <div>
        {/* محتوى الصفحة الرئيسية */}
      </div>
    </>
  );
};
```

## دمج البيانات في الصفحات

### 1. استخدام _document.tsx
البيانات الأساسية تتم إضافتها في `_document.tsx`:

```tsx
// pages/_document.tsx
import { structuredDataGenerator } from '@/lib/seo';

export default function MyDocument({ structuredData }) {
  return (
    <Html lang="ar" dir="rtl">
      <Head>
        {/* Organization Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData.organization)
          }}
        />
        
        {/* Local Business Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData.localBusiness)
          }}
        />
        
        {/* Website Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData.website)
          }}
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
```

### 2. إضافة Meta Tags
تحسين SEO مع meta tags مناسبة:

```tsx
import Head from 'next/head';

const ProductPage = ({ product }) => {
  return (
    <>
      <Head>
        <title>{product.name} - CELIA Fashion</title>
        <meta name="description" content={product.description} />
        <meta name="keywords" content={product.tags?.join(', ')} />
        
        {/* Open Graph */}
        <meta property="og:title" content={product.name} />
        <meta property="og:description" content={product.description} />
        <meta property="og:image" content={product.images[0]} />
        <meta property="og:type" content="product" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={product.name} />
        <meta name="twitter:description" content={product.description} />
      </Head>
      
      <div>{/* محتوى الصفحة */}</div>
    </>
  );
};
```

## أفضل الممارسات

### 1. البيانات الأساسية
- تأكد من أن البيانات الأساسية (Organization, Local Business, Website) موجودة في `_document.tsx`
- استخدم بيانات حقيقية ومحدثة

### 2. البيانات الديناميكية
- أضف البيانات الديناميكية في الصفحات المخصصة
- استخدم البيانات الحقيقية من قاعدة البيانات

### 3. التحقق من البيانات
- تأكد من صحة البيانات قبل إضافتها
- استخدم البيانات المرفقة في الشروط

### 4. الأداء
- استخدم React.memo للصفحات المعقدة
- تجنب إعادة الحساب غير الضرورية

### 5. إمكانية الوصول
- تأكد من دعم RTL للعربية
- استخدم semantic HTML elements

### 6. فحص النتائج
- استخدم Google Rich Results Test لفحص النتائج
- راقب Search Console لمتابعة الأداء

## الملفات المرجعية

- `lib/seo/structured-data.ts` - المولد الرئيسي
- `lib/seo/use-structured-data.ts` - React hooks
- `components/SEO/StructuredDataComponents.tsx` - React components
- `pages/_document.tsx` - دمج البيانات الأساسية
- `pages/products/[id].tsx` - مثال صفحة منتج
- `pages/articles/[slug].tsx` - مثال صفحة مقال
- `pages/enhanced-home.tsx` - مثال صفحة رئيسية

## الدعم والصيانة

- راجع Google Search Central للمعايير الحديثة
- حدث schemas حسب احتياجات المشروع
- اختبر البيانات بانتظام
- راقب أي أخطاء في console

---

هذا النظام يوفر أساساً قوياً لتحسين محركات البحث في متجر CELIA Fashion باستخدام أفضل الممارسات في Structured Data.