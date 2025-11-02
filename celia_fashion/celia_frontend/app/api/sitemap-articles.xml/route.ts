import { NextRequest, NextResponse } from 'next/server';
import { createArticlesSitemap, ArticleSitemapItem } from '@/lib/seo/sitemap';

// إعدادات الموقع
const SITE_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://celia-fashion.com'
};

// بيانات المقالات الكاملة
const allArticles: ArticleSitemapItem[] = [
  // مقالات الموضة
  {
    url: `${SITE_CONFIG.baseUrl}/articles/fashion-trends-2024`,
    title: "أحدث اتجاهات الموضة لعام 2024",
    description: "اكتشفي أحدث صيحات الموضة والألوان الرائجة في عام 2024. من الألوان الجريئة إلى القصات الكلاسيكية، تعرفي على ما سيلهم إطلالتك هذا العام",
    author: "فريق CELIA",
    publishDate: new Date('2024-01-15'),
    category: "موضة",
    images: [
      `${SITE_CONFIG.baseUrl}/images/articles/fashion-trends-2024.jpg`,
      `${SITE_CONFIG.baseUrl}/images/articles/fashion-trends-2024-detail.jpg`
    ],
    tags: ["موضة", "اتجاهات", "2024", "أزياء", "ألوان", "صيحات"]
  },
  {
    url: `${SITE_CONFIG.baseUrl}/articles/spring-summer-collection`,
    title: "مجموعة ربيع صيف 2024",
    description: "اكتشفي المجموعة الجديدة من CELIA لربيع وصيف 2024، مجموعة مليئة بالألوان الزاهية والتصاميم العصرية",
    author: "سارة أحمد",
    publishDate: new Date('2024-02-10'),
    category: "مجموعات",
    images: [
      `${SITE_CONFIG.baseUrl}/images/articles/spring-summer-collection.jpg`,
      `${SITE_CONFIG.baseUrl}/images/articles/spring-summer-collection-2.jpg`
    ],
    tags: ["ربيع", "صيف", "مجموعة جديدة", "ألوان زاهية", "2024"]
  },
  {
    url: `${SITE_CONFIG.baseUrl}/articles/fall-winter-essentials`,
    title: "قطع أساسية للخريف والشتاء",
    description: "دليل شامل لأهم القطع الأساسية التي يجب أن تتوفر في خزانتك لموسم الخريف والشتاء",
    author: "ليلى محمد",
    publishDate: new Date('2024-01-28'),
    category: "موضة",
    images: [
      `${SITE_CONFIG.baseUrl}/images/articles/fall-winter-essentials.jpg`,
      `${SITE_CONFIG.baseUrl}/images/articles/fall-winter-essentials-2.jpg`
    ],
    tags: ["خريف", "شتاء", "قطع أساسية", "ملابس شتوية", "إكسسوارات"]
  },

  // نصائح التنسيق
  {
    url: `${SITE_CONFIG.baseUrl}/articles/styling-tips`,
    title: "نصائح تنسيق الأزياء - دليلك للتميز",
    description: "تعلمي كيفية تنسيق إطلالتك بأسلوب أنيق ومميز. نصائح عملية لكل امرأة تريد أن تبدو في أفضل حالاتها",
    author: "فاطمة العلي",
    publishDate: new Date('2024-01-20'),
    category: "نصائح",
    images: [
      `${SITE_CONFIG.baseUrl}/images/articles/styling-tips.jpg`,
      `${SITE_CONFIG.baseUrl}/images/articles/styling-tips-outfits.jpg`
    ],
    tags: ["نصائح", "تنسيق", "إطلالة", "أسلوب", "ملابس", "أناقة"]
  },
  {
    url: `${SITE_CONFIG.baseUrl}/articles/work-wardrobe-guide`,
    title: "دليل خزانة العمل المثالية",
    description: "كيفية بناء خزانة عمل احترافية ومتميزة تناسب بيئة العمل وتحافظ على أناقتك",
    author: "نور الهدى",
    publishDate: new Date('2024-01-25'),
    category: "نصائح",
    images: [
      `${SITE_CONFIG.baseUrl}/images/articles/work-wardrobe-guide.jpg`,
      `${SITE_CONFIG.baseUrl}/images/articles/work-wardrobe-guide-2.jpg`
    ],
    tags: ["عمل", "خزانة", "ملابس عمل", "احترافية", "سترات", "قمصان"]
  },
  {
    url: `${SITE_CONFIG.baseUrl}/articles/weekend-style`,
    title: "أسلوب الكاجوال للراحة والأناقة",
    description: "أفكار متنوعة لإطلالات كاجوال مريحة وعملية للعطل الأسبوعية والأنشطة اليومية",
    author: "مريم حسن",
    publishDate: new Date('2024-02-05'),
    category: "نصائح",
    images: [
      `${SITE_CONFIG.baseUrl}/images/articles/weekend-style.jpg`,
      `${SITE_CONFIG.baseUrl}/images/articles/weekend-style-2.jpg`
    ],
    tags: ["كاجوال", "عطلة نهاية الأسبوع", "راحة", "جينز", "قمصان"]
  },

  // الاستدامة
  {
    url: `${SITE_CONFIG.baseUrl}/articles/sustainable-fashion`,
    title: "الموضة المستدامة ومستقبل الأزياء",
    description: "استكشاف عالم الموضة المستدامة وكيفية المساهمة في حماية البيئة من خلال خياراتنا في الأزياء",
    author: "ليلى محمد",
    publishDate: new Date('2024-02-01'),
    category: "استدامة",
    images: [
      `${SITE_CONFIG.baseUrl}/images/articles/sustainable-fashion.jpg`,
      `${SITE_CONFIG.baseUrl}/images/articles/sustainable-fashion-2.jpg`
    ],
    tags: ["استدامة", "بيئة", "موضة", "مستقبل", "مواد طبيعية", "إعادة تدوير"]
  },
  {
    url: `${SITE_CONFIG.baseUrl}/articles/eco-friendly-materials`,
    title: "المواد الصديقة للبيئة في الأزياء",
    description: "تعرفي على المواد الصديقة للبيئة المستخدمة في صناعة الأزياء وفوائدها للبيئة",
    author: "ياسمين أحمد",
    publishDate: new Date('2024-02-08'),
    category: "استدامة",
    images: [
      `${SITE_CONFIG.baseUrl}/images/articles/eco-friendly-materials.jpg`,
      `${SITE_CONFIG.baseUrl}/images/articles/eco-friendly-materials-2.jpg`
    ],
    tags: ["مواد صديقة للبيئة", "أقطان عضوية", "حرير طبيعي", "إعادة تدوير"]
  },

  // الألوان والموضة
  {
    url: `${SITE_CONFIG.baseUrl}/articles/color-psychology-fashion`,
    title: "علم نفس الألوان في الموضة",
    description: "كيفية استخدام الألوان في الموضة للتعبير عن الشخصية وإيصال المشاعر",
    author: "د. سارة إبراهيم",
    publishDate: new Date('2024-01-30'),
    category: "ألوان",
    images: [
      `${SITE_CONFIG.baseUrl}/images/articles/color-psychology-fashion.jpg`
    ],
    tags: ["ألوان", "علم النفس", "شخصية", "مزاج", "تعبير"]
  },
  {
    url: `${SITE_CONFIG.baseUrl}/articles/neutral-vs-bold-colors`,
    title: "الألوان المحايدة مقابل الألوان الجريئة",
    description: "مقارنة شاملة بين الألوان المحايدة والجريئة وكيفية اختيار الألوان المناسبة للمناسبات المختلفة",
    author: "رانيا محمود",
    publishDate: new Date('2024-02-03'),
    category: "ألوان",
    images: [
      `${SITE_CONFIG.baseUrl}/images/articles/neutral-vs-bold-colors.jpg`,
      `${SITE_CONFIG.baseUrl}/images/articles/neutral-vs-bold-colors-2.jpg`
    ],
    tags: ["ألوان محايدة", "ألوان جريئة", "مناسبات", "تنسيق ألوان"]
  },

  // الاتجاهات والموضة العالمية
  {
    url: `${SITE_CONFIG.baseUrl}/articles/paris-fashion-week-2024`,
    title: "أسبوع الموضة في باريس 2024 - أبرز العروض",
    description: "ملخص شامل لأهم العروض والاتجاهات من أسبوع الموضة في باريس للموسم القادم",
    author: "ألكسندرا دوبوا",
    publishDate: new Date('2024-01-12'),
    category: "أسبوع الموضة",
    images: [
      `${SITE_CONFIG.baseUrl}/images/articles/paris-fashion-week-2024.jpg`,
      `${SITE_CONFIG.baseUrl}/images/articles/paris-fashion-week-2024-2.jpg`
    ],
    tags: ["أسبوع الموضة", "باريس", "عروض", "مصممين", "اتجاهات جديدة"]
  },
  {
    url: `${SITE_CONFIG.baseUrl}/articles/milan-designs`,
    title: "لمسات ميلانو الأنيقة في التصاميم",
    description: "استكشاف الروح الإيطالية في تصميم الأزياء وكيف تنعكس في مجموعة CELIA",
    author: "ماريا روسي",
    publishDate: new Date('2024-01-18'),
    category: "تصاميم",
    images: [
      `${SITE_CONFIG.baseUrl}/images/articles/milan-designs.jpg`,
      `${SITE_CONFIG.baseUrl}/images/articles/milan-designs-2.jpg`
    ],
    tags: ["ميلانو", "تصاميم إيطالية", "أناقة", "تقليد", "حديث"]
  },

  // العناية بالملابس
  {
    url: `${SITE_CONFIG.baseUrl}/articles/clothing-care-tips`,
    title: "نصائح العناية بالملابس",
    description: "كيفية العناية بملابسك للحفاظ على جودتها وجمالها لفترة أطول",
    author: "فريق CELIA",
    publishDate: new Date('2024-02-12'),
    category: "عناية",
    images: [
      `${SITE_CONFIG.baseUrl}/images/articles/clothing-care-tips.jpg`
    ],
    tags: ["عناية", "تنظيف", "تخزين", "إطالة العمر", "نصائح عملية"]
  },

  // المؤثرين والموضة
  {
    url: `${SITE_CONFIG.baseUrl}/articles/fashion-influencers-2024`,
    title: "مؤثرو الموضة المؤثرين في 2024",
    description: "قائمة بأهم مؤثري الموضة في 2024 وتأثيرهم على اتجاهات الأزياء العالمية",
    author: "كريم العشري",
    publishDate: new Date('2024-02-15'),
    category: "مؤثرين",
    images: [
      `${SITE_CONFIG.baseUrl}/images/articles/fashion-influencers-2024.jpg`,
      `${SITE_CONFIG.baseUrl}/images/articles/fashion-influencers-2024-2.jpg`
    ],
    tags: ["مؤثرين", "موضة", "شبكات اجتماعية", "اتجاهات", "شخصيات مؤثرة"]
  }
];

/**
 * GET /api/sitemap-articles.xml
 * إنشاء sitemap للمقالات فقط
 */
export async function GET(request: NextRequest) {
  try {
    // التحقق من cache headers
    const etag = `"articles-sitemap-${Date.now()}"`;
    const ifNoneMatch = request.headers.get('if-none-match');
    
    if (ifNoneMatch === etag) {
      return new NextResponse(null, { status: 304 });
    }

    // الحصول على معاملات الاستعلام
    const url = new URL(request.url);
    const category = url.searchParams.get('category');
    const author = url.searchParams.get('author');
    const tag = url.searchParams.get('tag');
    const limit = parseInt(url.searchParams.get('limit') || '0');

    let filteredArticles = [...allArticles];

    // تطبيق الفلاتر
    if (category) {
      filteredArticles = filteredArticles.filter(article => 
        article.category.toLowerCase().includes(category.toLowerCase())
      );
    }

    if (author) {
      filteredArticles = filteredArticles.filter(article => 
        article.author.toLowerCase().includes(author.toLowerCase())
      );
    }

    if (tag) {
      filteredArticles = filteredArticles.filter(article => 
        article.tags.some(t => t.toLowerCase().includes(tag.toLowerCase()))
      );
    }

    // تطبيق الحد الأقصى إذا وُجد
    if (limit > 0) {
      filteredArticles = filteredArticles.slice(0, limit);
    }

    // ترتيب حسب تاريخ النشر (الأحدث أولاً)
    filteredArticles.sort((a, b) => 
      new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime()
    );

    // إنشاء sitemap المقالات
    const sitemap = createArticlesSitemap(filteredArticles);

    // إعدادات Caching للمقالات
    const response = new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600', // ساعة واحدة للمقالات
        'ETag': etag,
        'X-Generated-At': new Date().toISOString(),
        'X-Article-Count': filteredArticles.length.toString(),
        'X-Last-Modified': new Date().toISOString(),
        ...(category && { 'X-Filter-Category': category }),
        ...(author && { 'X-Filter-Author': author }),
        ...(tag && { 'X-Filter-Tag': tag })
      }
    });

    return response;
  } catch (error) {
    console.error('خطأ في إنشاء sitemap المقالات:', error);
    
    return new NextResponse(
      `<?xml version="1.0" encoding="UTF-8"?>
      <error>
        <message>حدث خطأ في إنشاء sitemap المقالات</message>
        <timestamp>${new Date().toISOString()}</timestamp>
      </error>`,
      {
        status: 500,
        headers: {
          'Content-Type': 'application/xml; charset=utf-8'
        }
      }
    );
  }
}

/**
 * POST /api/sitemap-articles.xml
 * إعادة إنشاء sitemap المقالات ببيانات مخصصة
 */
export async function POST(request: NextRequest) {
  try {
    const { 
      articles, 
      category, 
      author, 
      tag, 
      limit,
      sortBy = 'publishDate',
      sortOrder = 'desc'
    } = await request.json();

    let filteredArticles = Array.isArray(articles) ? articles : allArticles;

    // تطبيق الفلاتر
    if (category) {
      filteredArticles = filteredArticles.filter(article => 
        article.category.toLowerCase().includes(category.toLowerCase())
      );
    }

    if (author) {
      filteredArticles = filteredArticles.filter(article => 
        article.author.toLowerCase().includes(author.toLowerCase())
      );
    }

    if (tag) {
      filteredArticles = filteredArticles.filter(article => 
        article.tags.some(t => t.toLowerCase().includes(tag.toLowerCase()))
      );
    }

    // تطبيق الحد الأقصى
    if (limit && limit > 0) {
      filteredArticles = filteredArticles.slice(0, limit);
    }

    // الترتيب
    filteredArticles.sort((a, b) => {
      let aValue = a[sortBy as keyof ArticleSitemapItem];
      let bValue = b[sortBy as keyof ArticleSitemapItem];
      
      if (sortBy === 'publishDate' || sortBy === 'modifiedDate') {
        aValue = new Date(aValue as Date).getTime();
        bValue = new Date(bValue as Date).getTime();
      }
      
      return sortOrder === 'desc' 
        ? (bValue as number) - (aValue as number)
        : (aValue as number) - (bValue as number);
    });

    // إنشاء sitemap المفلتر
    const sitemap = createArticlesSitemap(filteredArticles);

    return new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=1800', // 30 دقيقة للنتائج المخصصة
        'X-Generated-At': new Date().toISOString(),
        'X-Article-Count': filteredArticles.length.toString(),
        'X-Sort-By': sortBy,
        'X-Sort-Order': sortOrder
      }
    });
  } catch (error) {
    console.error('خطأ في إعادة إنشاء sitemap المقالات:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في إعادة إنشاء sitemap المقالات',
        timestamp: new Date().toISOString()
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
  }
}

/**
 * PUT /api/sitemap-articles.xml
 * تحديث sitemap المقالات
 */
export async function PUT(request: NextRequest) {
  try {
    const { articleUpdates } = await request.json();
    
    if (!Array.isArray(articleUpdates)) {
      return new NextResponse(
        JSON.stringify({ error: 'articleUpdates يجب أن يكون مصفوفة' }),
        { status: 400 }
      );
    }

    // هنا يمكن إضافة منطق تحديث المقالات
    // هذا مجرد مثال
    
    return new NextResponse(
      JSON.stringify({
        message: 'تم تحديث sitemap المقالات بنجاح',
        updatedCount: articleUpdates.length,
        timestamp: new Date().toISOString()
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
  } catch (error) {
    console.error('خطأ في تحديث sitemap المقالات:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في تحديث sitemap المقالات',
        timestamp: new Date().toISOString()
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
  }
}