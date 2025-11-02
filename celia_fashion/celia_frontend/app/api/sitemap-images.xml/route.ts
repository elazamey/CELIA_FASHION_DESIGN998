import { NextRequest, NextResponse } from 'next/server';
import { createImagesSitemap, SitemapImage } from '@/lib/seo/sitemap';

// إعدادات الموقع
const SITE_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://celia-fashion.com'
};

// بيانات الصور الكاملة
const allImages: SitemapImage[] = [
  // صور المنتجات
  {
    url: `${SITE_CONFIG.baseUrl}/images/products/elegant-evening-dress-1.jpg`,
    title: "فستان سهرة أنيق - الصورة الرئيسية",
    caption: "فستان سهرة أنيق باللون الأسود مثالي للمناسبات الخاصة",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  },
  {
    url: `${SITE_CONFIG.baseUrl}/images/products/elegant-evening-dress-2.jpg`,
    title: "فستان سهرة أنيق - الصورة الجانبية",
    caption: "عرض جانبي للفستان يوضح القص والتدرج الأنيق",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  },
  {
    url: `${SITE_CONFIG.baseUrl}/images/products/elegant-evening-dress-3.jpg`,
    title: "فستان سهرة أنيق - صورة التفصيل",
    caption: "تفاصيل الجودة والخياطة الراقية في الفستان",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  },
  
  // صور الإكسسوارات
  {
    url: `${SITE_CONFIG.baseUrl}/images/products/luxury-handbag-1.jpg`,
    title: "حقيبة يد فاخرة - الصورة الرئيسية",
    caption: "حقيبة يد فاخرة من الجلد الطبيعي بتصميم عصري",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  },
  {
    url: `${SITE_CONFIG.baseUrl}/images/products/luxury-handbag-2.jpg`,
    title: "حقيبة يد فاخرة - صورة المكونات",
    caption: "مكونات الحقيبة من الداخل والخارج",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  },
  {
    url: `${SITE_CONFIG.baseUrl}/images/products/luxury-handbag-3.jpg`,
    title: "حقيبة يد فاخرة - صورة الاستخدام",
    caption: "الحقيبة في الاستخدام العملي مع الإكسسوارات",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  },

  // صور الفئات
  {
    url: `${SITE_CONFIG.baseUrl}/images/categories/dresses.jpg`,
    title: "فئة الفساتين",
    caption: "تشكيلة واسعة من الفساتين الأنيقة لجميع المناسبات",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  },
  {
    url: `${SITE_CONFIG.baseUrl}/images/categories/accessories.jpg`,
    title: "فئة الإكسسوارات",
    caption: "مجموعة متنوعة من الإكسسوارات الراقية",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  },
  {
    url: `${SITE_CONFIG.baseUrl}/images/categories/tops.jpg`,
    title: "فئة القمصان والبلوزات",
    caption: "تشكيلة من القمصان والبلوزات العصرية والمريحة",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  },

  // صور المقالات
  {
    url: `${SITE_CONFIG.baseUrl}/images/articles/fashion-trends-2024.jpg`,
    title: "اتجاهات الموضة 2024",
    caption: "صورة رئيسية لأحدث اتجاهات الموضة لعام 2024",
    geoLocation: "باريس، فرنسا",
    license: "CELIA Fashion Store"
  },
  {
    url: `${SITE_CONFIG.baseUrl}/images/articles/fashion-trends-2024-detail.jpg`,
    title: "تفاصيل اتجاهات الموضة",
    caption: "تفاصيل وصور إضافية حول اتجاهات الموضة الجديدة",
    geoLocation: "ميلانو، إيطاليا",
    license: "CELIA Fashion Store"
  },
  {
    url: `${SITE_CONFIG.baseUrl}/images/articles/sustainable-fashion.jpg`,
    title: "الموضة المستدامة",
    caption: "استكشاف عالم الموضة المستدامة والمواد الصديقة للبيئة",
    geoLocation: "كوبنهاغن، الدنمارك",
    license: "CELIA Fashion Store"
  },
  {
    url: `${SITE_CONFIG.baseUrl}/images/articles/styling-tips.jpg`,
    title: "نصائح التنسيق",
    caption: "دليل شامل لنصائح تنسيق الأزياء والألوان",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  },

  // صور المنزل والمتجر
  {
    url: `${SITE_CONFIG.baseUrl}/images/storefront.jpg`,
    title: "متجر CELIA Fashion",
    caption: "الواجهة الخارجية لمتجر CELIA Fashion الرئيسي",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  },
  {
    url: `${SITE_CONFIG.baseUrl}/images/interior-showroom.jpg`,
    title: "العرض الداخلي",
    caption: "الداخل الرئيسي للمتجر مع التشكيلة المعروضة",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  },

  // صور الواجهة الرئيسية
  {
    url: `${SITE_CONFIG.baseUrl}/images/hero-banner.jpg`,
    title: "البانر الرئيسي",
    caption: "البانر الرئيسي لموقع CELIA Fashion Store",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  },
  {
    url: `${SITE_CONFIG.baseUrl}/images/about-us.jpg`,
    title: "حولنا",
    caption: "صورة تعريفية بفريق CELIA Fashion",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  },

  // صور إضافية للمنتجات
  {
    url: `${SITE_CONFIG.baseUrl}/images/products/silk-blouse-1.jpg`,
    title: "بلوزة حريرية - الصورة الرئيسية",
    caption: "بلوزة من الحرير الطبيعي مريحة وأنيقة",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  },
  {
    url: `${SITE_CONFIG.baseUrl}/images/products/silk-blouse-2.jpg`,
    title: "بلوزة حريرية - صورة التفاصيل",
    caption: "تفاصيل النسيج والخياطة في البلوزة الحريرية",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  },
  {
    url: `${SITE_CONFIG.baseUrl}/images/products/formal-blazer-1.jpg`,
    title: "سترة رسمية - الصورة الرئيسية",
    caption: "سترة رسمية أنيقة للمكتب والمناسبات الرسمية",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  },
  {
    url: `${SITE_CONFIG.baseUrl}/images/products/formal-blazer-2.jpg`,
    title: "سترة رسمية - صورة الخلف",
    caption: "العرض الخلفي للسترة يوضح القص المثالي",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  },
  {
    url: `${SITE_CONFIG.baseUrl}/images/products/formal-blazer-3.jpg`,
    title: "سترة رسمية - صورة التفصيل",
    caption: "تفاصيل الأزرار والجيوب في السترة الرسمية",
    geoLocation: "الرياض، المملكة العربية السعودية",
    license: "CELIA Fashion Store"
  }
];

/**
 * GET /api/sitemap-images.xml
 * إنشاء sitemap للصور فقط
 */
export async function GET(request: NextRequest) {
  try {
    // التحقق من cache headers
    const etag = `"images-sitemap-${Date.now()}"`;
    const ifNoneMatch = request.headers.get('if-none-match');
    
    if (ifNoneMatch === etag) {
      return new NextResponse(null, { status: 304 });
    }

    // الحصول على معاملات الاستعلام
    const url = new URL(request.url);
    const category = url.searchParams.get('category'); // products, articles, categories
    const productId = url.searchParams.get('productId');
    const articleId = url.searchParams.get('articleId');
    const limit = parseInt(url.searchParams.get('limit') || '0');

    let filteredImages = [...allImages];

    // تطبيق الفلاتر
    if (category) {
      const categoryPatterns: Record<string, RegExp> = {
        'products': /\/products\//,
        'articles': /\/articles\//,
        'categories': /\/categories\//,
        'store': /(storefront|interior-showroom|hero-banner|about-us)/
      };
      
      const pattern = categoryPatterns[category.toLowerCase()];
      if (pattern) {
        filteredImages = filteredImages.filter(image => pattern.test(image.url));
      }
    }

    if (productId) {
      filteredImages = filteredImages.filter(image => 
        image.url.includes(`/products/${productId}`)
      );
    }

    if (articleId) {
      filteredImages = filteredImages.filter(image => 
        image.url.includes(`/articles/${articleId}`)
      );
    }

    // تطبيق الحد الأقصى
    if (limit > 0) {
      filteredImages = filteredImages.slice(0, limit);
    }

    // إنشاء sitemap الصور
    const sitemap = createImagesSitemap(filteredImages, SITE_CONFIG.baseUrl);

    // إعدادات Caching للصور
    const response = new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=7200, s-maxage=7200', // ساعتين للصور
        'ETag': etag,
        'X-Generated-At': new Date().toISOString(),
        'X-Image-Count': filteredImages.length.toString(),
        'X-Last-Modified': new Date().toISOString(),
        ...(category && { 'X-Filter-Category': category }),
        ...(productId && { 'X-Filter-ProductId': productId }),
        ...(articleId && { 'X-Filter-ArticleId': articleId })
      }
    });

    return response;
  } catch (error) {
    console.error('خطأ في إنشاء sitemap الصور:', error);
    
    return new NextResponse(
      `<?xml version="1.0" encoding="UTF-8"?>
      <error>
        <message>حدث خطأ في إنشاء sitemap الصور</message>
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
 * POST /api/sitemap-images.xml
 * إعادة إنشاء sitemap الصور ببيانات مخصصة
 */
export async function POST(request: NextRequest) {
  try {
    const { 
      images, 
      category, 
      productId, 
      articleId, 
      limit,
      sortBy = 'url',
      sortOrder = 'asc'
    } = await request.json();

    let filteredImages = Array.isArray(images) ? images : allImages;

    // تطبيق الفلاتر
    if (category) {
      const categoryPatterns: Record<string, RegExp> = {
        'products': /\/products\//,
        'articles': /\/articles\//,
        'categories': /\/categories\//,
        'store': /(storefront|interior-showroom|hero-banner|about-us)/
      };
      
      const pattern = categoryPatterns[category.toLowerCase()];
      if (pattern) {
        filteredImages = filteredImages.filter(image => pattern.test(image.url));
      }
    }

    if (productId) {
      filteredImages = filteredImages.filter(image => 
        image.url.includes(`/products/${productId}`)
      );
    }

    if (articleId) {
      filteredImages = filteredImages.filter(image => 
        image.url.includes(`/articles/${articleId}`)
      );
    }

    // تطبيق الحد الأقصى
    if (limit && limit > 0) {
      filteredImages = filteredImages.slice(0, limit);
    }

    // الترتيب
    filteredImages.sort((a, b) => {
      let aValue = a[sortBy as keyof SitemapImage];
      let bValue = b[sortBy as keyof SitemapImage];
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        const comparison = aValue.localeCompare(bValue);
        return sortOrder === 'desc' ? -comparison : comparison;
      }
      
      return 0;
    });

    // إنشاء sitemap المفلتر
    const sitemap = createImagesSitemap(filteredImages, SITE_CONFIG.baseUrl);

    return new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600', // ساعة واحدة للنتائج المخصصة
        'X-Generated-At': new Date().toISOString(),
        'X-Image-Count': filteredImages.length.toString(),
        'X-Sort-By': sortBy,
        'X-Sort-Order': sortOrder
      }
    });
  } catch (error) {
    console.error('خطأ في إعادة إنشاء sitemap الصور:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في إعادة إنشاء sitemap الصور',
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
 * PUT /api/sitemap-images.xml
 * تحديث sitemap الصور
 */
export async function PUT(request: NextRequest) {
  try {
    const { imageUpdates } = await request.json();
    
    if (!Array.isArray(imageUpdates)) {
      return new NextResponse(
        JSON.stringify({ error: 'imageUpdates يجب أن يكون مصفوفة' }),
        { status: 400 }
      );
    }

    // هنا يمكن إضافة منطق تحديث الصور
    // هذا مجرد مثال
    
    return new NextResponse(
      JSON.stringify({
        message: 'تم تحديث sitemap الصور بنجاح',
        updatedCount: imageUpdates.length,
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
    console.error('خطأ في تحديث sitemap الصور:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في تحديث sitemap الصور',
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