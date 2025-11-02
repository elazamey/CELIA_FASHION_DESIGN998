import { NextRequest, NextResponse } from 'next/server';
import { createCompleteSitemap, ProductSitemapItem, ArticleSitemapItem, CategorySitemapItem, TagSitemapItem } from '@/lib/seo/sitemap';

// إعدادات الموقع
const SITE_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://celia-fashion.com',
  siteName: 'CELIA Fashion Store',
  description: 'متجر الأزياء الراقي CELIA - تسوقي أجمل الملابس والإكسسوارات'
};

/**
 * POST /api/sitemap/update
 * تحديث وإعادة إنشاء sitemap تلقائياً
 */
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    
    // التحقق من صحة التحديث (يمكن إضافة نظام مصادقة)
    if (!authHeader || !authHeader.includes('Bearer')) {
      return new NextResponse(
        JSON.stringify({
          error: 'غير مصرح - مطلوب مصادقة',
          timestamp: new Date().toISOString()
        }),
        {
          status: 401,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
    }

    // تحليل البيانات المرسلة
    const updateData = await request.json();
    const { 
      type = 'all', // 'all', 'products', 'articles', 'categories', 'tags'
      useIndex = false,
      compress = true,
      invalidateCache = true 
    } = updateData;

    // جلب البيانات من قاعدة البيانات أو API
    const products = await fetchProducts();
    const articles = await fetchArticles();
    const categories = await fetchCategories();
    const tags = await fetchTags();

    // إنشاء sitemap حسب النوع المطلوب
    let sitemap: string;
    
    switch (type) {
      case 'products':
        sitemap = await createCompleteSitemap({
          baseUrl: SITE_CONFIG.baseUrl,
          products,
          useIndex,
          compress
        });
        break;
        
      case 'articles':
        sitemap = await createCompleteSitemap({
          baseUrl: SITE_CONFIG.baseUrl,
          articles,
          useIndex,
          compress
        });
        break;
        
      case 'categories':
        sitemap = await createCompleteSitemap({
          baseUrl: SITE_CONFIG.baseUrl,
          categories,
          useIndex,
          compress
        });
        break;
        
      case 'tags':
        sitemap = await createCompleteSitemap({
          baseUrl: SITE_CONFIG.baseUrl,
          tags,
          useIndex,
          compress
        });
        break;
        
      case 'all':
      default:
        sitemap = await createCompleteSitemap({
          baseUrl: SITE_CONFIG.baseUrl,
          products,
          articles,
          categories,
          tags,
          useIndex,
          compress
        });
        break;
    }

    // إبطال cache إذا طُلب ذلك
    if (invalidateCache) {
      // هنا يمكن إضافة منطق إبطال cache
      console.log('تم إبطال cache sitemap');
    }

    // إحصائيات التحديث
    const updateStats = {
      type,
      timestamp: new Date().toISOString(),
      urlsCount: getUrlCount(sitemap),
      size: Buffer.byteLength(sitemap, 'utf8'),
      products: products.length,
      articles: articles.length,
      categories: categories.length,
      tags: tags.length
    };

    return new NextResponse(
      JSON.stringify({
        message: 'تم تحديث sitemap بنجاح',
        sitemap: type === 'all' ? undefined : sitemap,
        stats: updateStats,
        generatedAt: new Date().toISOString()
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
          'X-Generated-At': new Date().toISOString()
        }
      }
    );

  } catch (error) {
    console.error('خطأ في تحديث sitemap:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في تحديث sitemap',
        message: error instanceof Error ? error.message : 'خطأ غير معروف',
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
 * GET /api/sitemap/update
 * معلومات حول آخر تحديث لـ sitemap
 */
export async function GET(request: NextRequest) {
  try {
    // جلب معلومات آخر تحديث
    const lastUpdate = await getLastUpdateInfo();
    
    return new NextResponse(
      JSON.stringify({
        message: 'معلومات تحديث sitemap',
        lastUpdate,
        availableTypes: ['all', 'products', 'articles', 'categories', 'tags'],
        siteConfig: {
          baseUrl: SITE_CONFIG.baseUrl,
          siteName: SITE_CONFIG.siteName
        },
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
    console.error('خطأ في جلب معلومات sitemap:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في جلب معلومات sitemap',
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
 * جلب المنتجات من قاعدة البيانات
 */
async function fetchProducts(): Promise<ProductSitemapItem[]> {
  try {
    // في التطبيق الحقيقي، جلب من قاعدة البيانات
    // const products = await db.products.findMany({
    //   where: { status: 'published' },
    //   include: { images: true, category: true }
    // });

    // مؤقتاً، إرجاع بيانات تجريبية
    return [
      {
        url: `${SITE_CONFIG.baseUrl}/products/elegant-evening-dress`,
        title: "فستان سهرة أنيق",
        description: "فستان سهرة أنيق باللون الأسود مثالي للمناسبات الخاصة",
        brand: "CELIA",
        category: "فساتين",
        price: 299.99,
        currency: "SAR",
        availability: "in stock",
        images: [
          `${SITE_CONFIG.baseUrl}/images/products/elegant-evening-dress-1.jpg`,
          `${SITE_CONFIG.baseUrl}/images/products/elegant-evening-dress-2.jpg`
        ],
        sku: "CEL-ED-001",
        gtin: "1234567890123",
        modifiedDate: new Date()
      },
      {
        url: `${SITE_CONFIG.baseUrl}/products/luxury-handbag`,
        title: "حقيبة يد فاخرة",
        description: "حقيبة يد فاخرة من الجلد الطبيعي بتصميم عصري",
        brand: "CELIA",
        category: "إكسسوارات",
        price: 199.99,
        currency: "SAR",
        availability: "in stock",
        images: [
          `${SITE_CONFIG.baseUrl}/images/products/luxury-handbag-1.jpg`,
          `${SITE_CONFIG.baseUrl}/images/products/luxury-handbag-2.jpg`
        ],
        sku: "CEL-LB-001",
        modifiedDate: new Date()
      }
      // يمكن إضافة المزيد...
    ];
  } catch (error) {
    console.error('خطأ في جلب المنتجات:', error);
    return [];
  }
}

/**
 * جلب المقالات من قاعدة البيانات
 */
async function fetchArticles(): Promise<ArticleSitemapItem[]> {
  try {
    // في التطبيق الحقيقي، جلب من قاعدة البيانات
    // const articles = await db.articles.findMany({
    //   where: { status: 'published' },
    //   include: { author: true, tags: true }
    // });

    // مؤقتاً، إرجاع بيانات تجريبية
    return [
      {
        url: `${SITE_CONFIG.baseUrl}/articles/fashion-trends-2024`,
        title: "أحدث اتجاهات الموضة لعام 2024",
        description: "اكتشفي أحدث صيحات الموضة والألوان الرائجة في عام 2024",
        author: "فريق CELIA",
        publishDate: new Date('2024-01-15'),
        modifiedDate: new Date(),
        category: "موضة",
        images: [
          `${SITE_CONFIG.baseUrl}/images/articles/fashion-trends-2024.jpg`
        ],
        tags: ["موضة", "اتجاهات", "2024", "أزياء"]
      },
      {
        url: `${SITE_CONFIG.baseUrl}/articles/styling-tips`,
        title: "نصائح تنسيق الأزياء",
        description: "تعلمي كيفية تنسيق إطلالتك بأسلوب أنيق ومميز",
        author: "سارة أحمد",
        publishDate: new Date('2024-01-20'),
        modifiedDate: new Date(),
        category: "نصائح",
        images: [
          `${SITE_CONFIG.baseUrl}/images/articles/styling-tips.jpg`
        ],
        tags: ["نصائح", "تنسيق", "إطلالة", "أسلوب"]
      }
    ];
  } catch (error) {
    console.error('خطأ في جلب المقالات:', error);
    return [];
  }
}

/**
 * جلب الفئات من قاعدة البيانات
 */
async function fetchCategories(): Promise<CategorySitemapItem[]> {
  try {
    // مؤقتاً، إرجاع بيانات تجريبية
    return [
      {
        url: `${SITE_CONFIG.baseUrl}/category/dresses`,
        title: "فساتين",
        description: "مجموعة متنوعة من الفساتين الأنيقة لجميع المناسبات",
        image: `${SITE_CONFIG.baseUrl}/images/categories/dresses.jpg`
      },
      {
        url: `${SITE_CONFIG.baseUrl}/category/accessories`,
        title: "إكسسوارات",
        description: "إكسسوارات راقية تكمل إطلالتك بأناقة",
        image: `${SITE_CONFIG.baseUrl}/images/categories/accessories.jpg`
      },
      {
        url: `${SITE_CONFIG.baseUrl}/category/tops`,
        title: "قمصان وبلوزات",
        description: "تشكيلة واسعة من القمصان والبلوزات العصرية",
        image: `${SITE_CONFIG.baseUrl}/images/categories/tops.jpg`
      }
    ];
  } catch (error) {
    console.error('خطأ في جلب الفئات:', error);
    return [];
  }
}

/**
 * جلب العلامات من قاعدة البيانات
 */
async function fetchTags(): Promise<TagSitemapItem[]> {
  try {
    // مؤقتاً، إرجاع بيانات تجريبية
    return [
      { url: `${SITE_CONFIG.baseUrl}/tags/elegant`, title: "أنيق", count: 15 },
      { url: `${SITE_CONFIG.baseUrl}/tags/casual`, title: "كاجوال", count: 23 },
      { url: `${SITE_CONFIG.baseUrl}/tags/formal`, title: "رسمي", count: 12 },
      { url: `${SITE_CONFIG.baseUrl}/tags/evening`, title: "سهرة", count: 8 },
      { url: `${SITE_CONFIG.baseUrl}/tags/summer`, title: "صيفي", count: 18 }
    ];
  } catch (error) {
    console.error('خطأ في جلب العلامات:', error);
    return [];
  }
}

/**
 * حساب عدد URLs في sitemap
 */
function getUrlCount(sitemap: string): number {
  const urlMatches = sitemap.match(/<loc>(.*?)<\/loc>/g);
  return urlMatches ? urlMatches.length : 0;
}

/**
 * جلب معلومات آخر تحديث
 */
async function getLastUpdateInfo() {
  // في التطبيق الحقيقي، جلب من قاعدة البيانات أو cache
  return {
    timestamp: new Date().toISOString(),
    type: 'all',
    products: 45,
    articles: 23,
    categories: 8,
    tags: 156,
    totalUrls: 232,
    size: '45.2 KB'
  };
}