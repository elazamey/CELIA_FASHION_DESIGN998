import { NextRequest, NextResponse } from 'next/server';
import { createSitemap, SitemapUrl, validateSitemap } from '@/lib/seo/sitemap';

// إعدادات الموقع
const SITE_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://celia-fashion.com',
  siteName: 'CELIA Fashion Store'
};

/**
 * GET /api/sitemap-archive.xml
 * إنشاء sitemap للأرشيف والمحتوى القديم
 */
export async function GET(request: NextRequest) {
  try {
    const archiveUrls = await generateArchiveUrls();
    
    const sitemap = createSitemap(archiveUrls, {
      news: 'http://www.google.com/schemas/sitemap-news/0.9'
    });

    // التحقق من صحة sitemap
    const validation = validateSitemap(sitemap);
    if (!validation.isValid) {
      console.warn('مشاكل في sitemap:', validation.errors);
    }

    const response = new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=86400, s-maxage=86400', // 24 ساعة
        'ETag': `"archive-sitemap-${Date.now()}"`,
        'X-Generated-At': new Date().toISOString()
      }
    });

    return response;
  } catch (error) {
    console.error('خطأ في إنشاء sitemap الأرشيف:', error);
    
    return new NextResponse(
      `<?xml version="1.0" encoding="UTF-8"?>
      <error>
        <message>حدث خطأ في إنشاء sitemap الأرشيف</message>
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
 * POST /api/sitemap-archive.xml
 * إنشاء sitemap أرشيف مخصص
 */
export async function POST(request: NextRequest) {
  try {
    const { 
      startDate, 
      endDate, 
      includeProducts = true, 
      includeArticles = true,
      includeCategories = false 
    } = await request.json();

    const archiveUrls = await generateCustomArchiveUrls({
      startDate,
      endDate,
      includeProducts,
      includeArticles,
      includeCategories
    });
    
    const sitemap = createSitemap(archiveUrls);

    return new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=43200', // 12 ساعة
        'X-Generated-At': new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('خطأ في إنشاء sitemap أرشيف مخصص:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في إنشاء sitemap أرشيف مخصص',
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
 * إنشاء URLs الأرشيف
 */
async function generateArchiveUrls(): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  
  // إضافة صفحات الأرشيف الشهرية
  const monthlyArchives = await generateMonthlyArchives();
  urls.push(...monthlyArchives);

  // إضافة صفحات الأرشيف السنوية
  const yearlyArchives = await generateYearlyArchives();
  urls.push(...yearlyArchives);

  // إضافة صفحات المحتوى القديم
  const oldContent = await generateOldContentUrls();
  urls.push(...oldContent);

  // إضافة صفحات المبيعات والخصومات القديمة
  const oldPromotions = await generateOldPromotionsUrls();
  urls.push(...oldPromotions);

  // إضافة صفحات المواسم السابقة
  const seasonalPages = await generateSeasonalArchiveUrls();
  urls.push(...seasonalPages);

  // إضافة صفحات المجموعات المتوقفة
  const discontinuedCollections = await generateDiscontinuedCollectionsUrls();
  urls.push(...discontinuedCollections);

  return urls;
}

/**
 * إنشاء أرشيف شهري
 */
async function generateMonthlyArchives(): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  const currentDate = new Date();
  
  // إنشاء أرشيف للـ 24 شهر الماضية
  for (let i = 0; i < 24; i++) {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const monthName = date.toLocaleDateString('ar-SA', { month: 'long', year: 'numeric' });
    
    // أرشيف المنتجات الشهرية
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/archive/products/${year}/${month}`,
      lastModified: date,
      changeFrequency: 'monthly',
      priority: 0.4,
    });

    // أرشيف المقالات الشهرية
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/archive/articles/${year}/${month}`,
      lastModified: date,
      changeFrequency: 'monthly',
      priority: 0.4,
    });
  }

  return urls;
}

/**
 * إنشاء أرشيف سنوي
 */
async function generateYearlyArchives(): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  const currentYear = new Date().getFullYear();
  
  // إنشاء أرشيف للـ 5 سنوات الماضية
  for (let year = currentYear - 5; year <= currentYear; year++) {
    // أرشيف المنتجات السنوي
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/archive/products/${year}`,
      lastModified: new Date(year, 11, 31),
      changeFrequency: 'yearly',
      priority: 0.3,
    });

    // أرشيف المقالات السنوي
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/archive/articles/${year}`,
      lastModified: new Date(year, 11, 31),
      changeFrequency: 'yearly',
      priority: 0.3,
    });

    // أرشيف المبيعات السنوي
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/archive/sales/${year}`,
      lastModified: new Date(year, 11, 31),
      changeFrequency: 'yearly',
      priority: 0.3,
    });
  }

  return urls;
}

/**
 * إنشاء URLs للمحتوى القديم
 */
async function generateOldContentUrls(): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  
  // المنتجات المتوقفة (تم إيقاف إنتاجها)
  const discontinuedProducts = [
    'vintage-dress-2020',
    'classic-blazer-2019',
    'summer-collection-2021'
  ];
  
  discontinuedProducts.forEach(productId => {
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/products/discontinued/${productId}`,
      lastModified: new Date('2024-01-01'),
      changeFrequency: 'yearly',
      priority: 0.2,
    });
  });

  // المقالات القديمة المميزة
  const featuredOldArticles = [
    'fashion-history-timeline',
    'classic-styles-guide',
    'vintage-inspiration-2020'
  ];
  
  featuredOldArticles.forEach(articleId => {
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/articles/archive/${articleId}`,
      lastModified: new Date('2023-12-01'),
      changeFrequency: 'yearly',
      priority: 0.3,
    });
  });

  return urls;
}

/**
 * إنشاء URLs للعروض والخصومات القديمة
 */
async function generateOldPromotionsUrls(): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  
  // العروض الموسمية القديمة
  const seasonalPromotions = [
    { year: 2024, season: 'winter', name: 'winter-sale-2024' },
    { year: 2024, season: 'summer', name: 'summer-sale-2024' },
    { year: 2023, season: 'winter', name: 'winter-sale-2023' },
    { year: 2023, season: 'summer', name: 'summer-sale-2023' }
  ];
  
  seasonalPromotions.forEach(promo => {
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/promotions/archive/${promo.name}`,
      lastModified: new Date(promo.year, promo.season === 'winter' ? 11 : 5, 31),
      changeFrequency: 'yearly',
      priority: 0.3,
    });
  });

  // عروض الجمع الأعظم
  const blackFridaySales = [2022, 2023, 2024];
  
  blackFridaySales.forEach(year => {
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/promotions/black-friday/${year}`,
      lastModified: new Date(year, 10, 30), // نوفمبر
      changeFrequency: 'yearly',
      priority: 0.4,
    });
  });

  return urls;
}

/**
 * إنشاء URLs للمواسم السابقة
 */
async function generateSeasonalArchiveUrls(): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  
  const seasons = ['spring', 'summer', 'autumn', 'winter'];
  const currentYear = new Date().getFullYear();
  
  seasons.forEach(season => {
    // أرشيف الموسمين السابقين
    for (let year = currentYear - 2; year <= currentYear - 1; year++) {
      urls.push({
        url: `${SITE_CONFIG.baseUrl}/collections/archive/${season}-${year}`,
        lastModified: new Date(year, getSeasonMonth(season), 31),
        changeFrequency: 'yearly',
        priority: 0.3,
      });
    }
  });

  return urls;
}

/**
 * إنشاء URLs للمجموعات المتوقفة
 */
async function generateDiscontinuedCollectionsUrls(): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  
  const discontinuedCollections = [
    { id: 'elegant-classics', name: 'الكلاسيكيات الأنيقة', year: 2022 },
    { id: 'modern-minimalist', name: 'البساطة العصرية', year: 2021 },
    { id: 'romantic-vintage', name: 'الطابع الرومانسي', year: 2020 }
  ];
  
  discontinuedCollections.forEach(collection => {
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/collections/archive/${collection.id}`,
      lastModified: new Date(collection.year, 11, 31),
      changeFrequency: 'yearly',
      priority: 0.2,
    });
  });

  return urls;
}

/**
 * إنشاء أرشيف مخصص حسب المعايير
 */
async function generateCustomArchiveUrls(options: {
  startDate?: string;
  endDate?: string;
  includeProducts?: boolean;
  includeArticles?: boolean;
  includeCategories?: boolean;
}): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  const {
    startDate,
    endDate,
    includeProducts = true,
    includeArticles = true,
    includeCategories = false
  } = options;

  const start = startDate ? new Date(startDate) : new Date(Date.now() - 365 * 24 * 60 * 60 * 1000); // سنة واحدة للوراء
  const end = endDate ? new Date(endDate) : new Date();

  // أرشيف المنتجات المخصص
  if (includeProducts) {
    // هنا يمكن جلب المنتجات من قاعدة البيانات حسب التاريخ
    const archivedProducts = await fetchArchivedProducts(start, end);
    urls.push(...archivedProducts);
  }

  // أرشيف المقالات المخصص
  if (includeArticles) {
    const archivedArticles = await fetchArchivedArticles(start, end);
    urls.push(...archivedArticles);
  }

  // أرشيف الفئات المخصص
  if (includeCategories) {
    const archivedCategories = await fetchArchivedCategories(start, end);
    urls.push(...archivedCategories);
  }

  return urls;
}

/**
 * جلب المنتجات المؤرشفة من قاعدة البيانات
 */
async function fetchArchivedProducts(startDate: Date, endDate: Date): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  
  // في التطبيق الحقيقي، جلب من قاعدة البيانات
  // const products = await db.products.findMany({
  //   where: {
  //     status: 'archived',
  //     createdAt: {
  //       gte: startDate,
  //       lte: endDate
  //     }
  //   }
  // });

  // مؤقتاً، إنشاء بعض المنتجات المؤرشفة
  for (let i = 0; i < 10; i++) {
    const productDate = new Date(startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime()));
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/archive/products/archived-product-${i + 1}`,
      lastModified: productDate,
      changeFrequency: 'yearly',
      priority: 0.2,
    });
  }

  return urls;
}

/**
 * جلب المقالات المؤرشفة من قاعدة البيانات
 */
async function fetchArchivedArticles(startDate: Date, endDate: Date): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  
  // مؤقتاً، إنشاء بعض المقالات المؤرشفة
  for (let i = 0; i < 5; i++) {
    const articleDate = new Date(startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime()));
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/archive/articles/archived-article-${i + 1}`,
      lastModified: articleDate,
      changeFrequency: 'yearly',
      priority: 0.3,
    });
  }

  return urls;
}

/**
 * جلب الفئات المؤرشفة من قاعدة البيانات
 */
async function fetchArchivedCategories(startDate: Date, endDate: Date): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  
  // مؤقتاً، إنشاء بعض الفئات المؤرشفة
  for (let i = 0; i < 3; i++) {
    const categoryDate = new Date(startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime()));
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/archive/categories/archived-category-${i + 1}`,
      lastModified: categoryDate,
      changeFrequency: 'yearly',
      priority: 0.2,
    });
  }

  return urls;
}

/**
 * الحصول على رقم الشهر للموسم
 */
function getSeasonMonth(season: string): number {
  switch (season.toLowerCase()) {
    case 'spring': return 2; // مارس
    case 'summer': return 5; // يونيو
    case 'autumn': return 8; // سبتمبر
    case 'winter': return 11; // ديسمبر
    default: return 0;
  }
}