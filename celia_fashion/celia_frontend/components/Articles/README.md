# ArticleCard Component

## نظرة عامة

مكون ArticleCard هو كارت مقال فاخر ثلاثي الأبعاد مبني باستخدام React و TypeScript و Tailwind CSS. يتميز بتصميم أنيق متطور مع تأثيرات بصرية سلسة وإمكانيات متقدمة لعرض محتوى الذكاء الاصطناعي.

## المميزات

### 🎨 التصميم ثلاثي الأبعاد
- تأثيرات ثلاثية الأبعاد متطورة
- انتقالات سلسة عند التحويم والنقر
- تأثيرات الإضاءة والظلال
- تصميم responsive لجميع الأجهزة

### 🤖 دعم الذكاء الاصطناعي
- عرض المحتوى المولد بالذكاء الاصطناعي
- مؤشر المشاعر مع ألوان مختلفة
- الكلمات المفتاحية المولدة
- وقت القراءة المقدر
- إحصائيات التفاعل المتقدمة

### 🎯 تخصيص متقدم
- 4 variants مختلفة: `default`, `featured`, `compact`, `minimal`
- خيارات عرض مرنة للمحتوى
- معالجات أحداث قابلة للتخصيص
- دعم RTL للغة العربية

## التثبيت

```bash
npm install framer-motion lucide-react clsx tailwind-merge
```

## الاستخدام الأساسي

```tsx
import { ArticleCard } from '@/components/Articles';
import { ArticleSummary } from '@/types/article';

const ArticleExample = () => {
  const handleArticleClick = (article: ArticleSummary) => {
    console.log('تم النقر على المقال:', article.title);
  };

  return (
    <ArticleCard
      article={articleData}
      variant="default"
      showImage={true}
      showExcerpt={true}
      showAuthor={true}
      showCategory={true}
      showStats={true}
      showAI={true}
      onClick={handleArticleClick}
    />
  );
};
```

## API Reference

### ArticleCard Props

| الخاصية | النوع | مطلوب | القيمة الافتراضية | الوصف |
|---------|------|-------|-----------------|--------|
| `article` | `ArticleSummary` | ✅ | - | بيانات المقال |
| `variant` | `'default' \| 'featured' \| 'compact' \| 'minimal'` | ❌ | `'default'` | نوع التصميم |
| `showImage` | `boolean` | ❌ | `true` | عرض الصورة الرئيسية |
| `showExcerpt` | `boolean` | ❌ | `true` | عرض الملخص |
| `showAuthor` | `boolean` | ❌ | `true` | عرض معلومات الكاتب |
| `showCategory` | `boolean` | ❌ | `true` | عرض الفئة |
| `showStats` | `boolean` | ❌ | `true` | عرض الإحصائيات |
| `showAI` | `boolean` | ❌ | `true` | عرض محتوى الذكاء الاصطناعي |
| `className` | `string` | ❌ | `''` | CSS classes إضافية |
| `onClick` | `(article: ArticleSummary) => void` | ❌ | - | معالج النقر |
| `onLike` | `(article: ArticleSummary) => void` | ❌ | - | معالج الإعجاب |
| `onShare` | `(article: ArticleSummary) => void` | ❌ | - | معالج المشاركة |

## Variants

### Default
- الحجم: `min-h-[400px] max-w-sm`
- يعرض جميع العناصر الأساسية
- مناسب للاستخدام العام

### Featured
- الحجم: `min-h-[500px] max-w-lg`
- أكبر مع تأثيرات خاصة
- للمقالات المميزة

### Compact
- الحجم: `min-h-[280px] max-w-xs`
- مصمم للشاشات الصغيرة
- يعرض المعلومات الأساسية فقط

### Minimal
- الحجم: `min-h-[320px] max-w-md`
- تصميم مبسط
- بدون صورة رئيسية

## البيانات المطلوبة

```typescript
interface ArticleSummary {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  featured_image?: string;
  is_published: boolean;
  is_featured: boolean;
  author_name: string;
  author_id: number;
  category_name?: string;
  category_id?: number;
  created_at: string;
  published_at?: string;
  view_count: number;
  like_count: number;
  comment_count: number;
  word_count: number;
  ai_reading_time?: number;
  ai_generated_tags?: string[];
  ai_sentiment_score?: number;
}
```

## مميزات الذكاء الاصطناعي

### مؤشر المشاعر
```typescript
// قيمة من -1.0 إلى 1.0
ai_sentiment_score: 0.8 // إيجابي جداً
ai_sentiment_score: 0.4 // إيجابي
ai_sentiment_score: 0.0 // محايد
ai_sentiment_score: -0.4 // سلبي
```

### الألوان
- أخضر فاتح: مشاعر إيجابية جداً
- أخضر: مشاعر إيجابية
- أصفر: محايد
- أحمر: مشاعر سلبية

### الكلمات المفتاحية
تعرض بشكل تلقائي من `ai_generated_tags` مع تنسيق جميل.

## التخصيص المتقدم

### CSS Classes
```tsx
<ArticleCard
  article={article}
  className="shadow-xl hover:shadow-2xl transition-shadow duration-300"
/>
```

### الانيميشن
المكون يستخدم Framer Motion مع:
- تأثيرات Hover متقدمة
- انتقالات سلسة
- تأثيرات ثلاثية الأبعاد
- تأثيرات الإضاءة

### التصميم المتجاوب
- تصميم تلقائي للشاشات المختلفة
- تخطيط مرن
- صور متجاوبة

## أمثلة للاستخدام

### صفحة المقالات
```tsx
const ArticlesPage = () => {
  const [articles, setArticles] = useState<ArticleSummary[]>([]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {articles.map((article) => (
        <ArticleCard
          key={article.id}
          article={article}
          variant="default"
          onClick={(article) => router.push(`/articles/${article.slug}`)}
          onLike={(article) => handleLike(article.id)}
          onShare={(article) => handleShare(article.slug)}
        />
      ))}
    </div>
  );
};
```

### المقالات المميزة
```tsx
const FeaturedSection = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
    {featuredArticles.map((article) => (
      <ArticleCard
        key={article.id}
        article={article}
        variant="featured"
        showImage={true}
        showExcerpt={true}
        onClick={handleArticleClick}
      />
    ))}
  </div>
);
```

### قائمة مقالات مدمجة
```tsx
const CompactList = () => (
  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
    {articles.slice(0, 4).map((article) => (
      <ArticleCard
        key={article.id}
        article={article}
        variant="compact"
        showImage={true}
        showExcerpt={false}
        showAuthor={false}
        showStats={true}
      />
    ))}
  </div>
);
```

## البيانات التجريبية

```typescript
const sampleArticle: ArticleSummary = {
  id: 1,
  title: "أحدث صيحات الموضة النسائية لعام 2024",
  slug: "latest-women-fashion-trends-2024",
  excerpt: "اكتشفي أحدث صيحات الموضة النسائية...",
  featured_image: "https://example.com/image.jpg",
  is_published: true,
  is_featured: true,
  author_name: "سارة أحمد",
  author_id: 1,
  category_name: "الموضة النسائية",
  category_id: 1,
  created_at: "2024-01-15T10:00:00Z",
  view_count: 15420,
  like_count: 892,
  comment_count: 156,
  word_count: 1200,
  ai_reading_time: 5,
  ai_generated_tags: ["موضة", "أزياء", "صيحات"],
  ai_sentiment_score: 0.8
};
```

## ملاحظات مهمة

1. **الأداء**: تأكد من تحسين الصور للويب
2. **SEO**: استخدم الـ slug للنقر على المقال
3. **الوصولية**: يدعم قارئات الشاشة
4. **RTL**: تصميم يدعم اللغة العربية بشكل كامل

## استكشاف الأخطاء

### مشاكل شائعة

1. **الصور لا تظهر**: تحقق من صحة رابط الصورة
2. **الخطوط لا تعمل**: تأكد من تحميل فونت Arabic
3. **التأثيرات لا تعمل**: تأكد من تثبيت Framer Motion

### التبعيات المطلوبة
```bash
npm install framer-motion lucide-react clsx tailwind-merge
```

## التحديثات المستقبلية

- [ ] دعم المزيد من variants
- [ ] تحسين أداء التحميل
- [ ] إضافة المزيد من تأثيرات AI
- [ ] دعم PWA
- [ ] تحسين الوصولية

## المساهمة

نرحب بالمساهمات! يرجى قراءة دليل المساهمة قبل تقديم Pull Request.

## الترخيص

هذا المشروع مرخص تحت MIT License.