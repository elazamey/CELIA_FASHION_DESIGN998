import { NextRequest, NextResponse } from 'next/server';
import { createSitemap, SitemapUrl, validateSitemap } from '@/lib/seo/sitemap';

// إعدادات الموقع
const SITE_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://celia-fashion.com',
  siteName: 'CELIA Fashion Store'
};

/**
 * GET /api/sitemap-search.xml
 * إنشاء sitemap لصفحات البحث والفلاتر
 */
export async function GET(request: NextRequest) {
  try {
    const searchUrls = await generateSearchUrls();
    
    const sitemap = createSitemap(searchUrls);

    // التحقق من صحة sitemap
    const validation = validateSitemap(sitemap);
    if (!validation.isValid) {
      console.warn('مشاكل في sitemap البحث:', validation.errors);
    }

    const response = new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600', // ساعة واحدة
        'ETag': `"search-sitemap-${Date.now()}"`,
        'X-Generated-At': new Date().toISOString()
      }
    });

    return response;
  } catch (error) {
    console.error('خطأ في إنشاء sitemap البحث:', error);
    
    return new NextResponse(
      `<?xml version="1.0" encoding="UTF-8"?>
      <error>
        <message>حدث خطأ في إنشاء sitemap البحث</message>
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
 * POST /api/sitemap-search.xml
 * إنشاء sitemap بحث مخصص
 */
export async function POST(request: NextRequest) {
  try {
    const {
      query,
      category,
      priceRange,
      brand,
      color,
      size,
      sortBy = 'relevance',
      page = 1,
      limit = 20
    } = await request.json();

    const searchUrls = await generateCustomSearchUrls({
      query,
      category,
      priceRange,
      brand,
      color,
      size,
      sortBy,
      page,
      limit
    });
    
    const sitemap = createSitemap(searchUrls);

    return new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=1800', // 30 دقيقة
        'X-Generated-At': new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('خطأ في إنشاء sitemap بحث مخصص:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في إنشاء sitemap بحث مخصص',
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
 * إنشاء URLs البحث الشائعة
 */
async function generateSearchUrls(): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  
  // إضافة صفحات البحث الأساسية
  urls.push({
    url: `${SITE_CONFIG.baseUrl}/search`,
    changeFrequency: 'daily',
    priority: 0.8,
  });

  // إضافة صفحات البحث بالفئات
  const categories = await generateCategorySearchUrls();
  urls.push(...categories);

  // إضافة صفحات البحث بالعلامات
  const tagSearches = await generateTagSearchUrls();
  urls.push(...tagSearches);

  // إضافة صفحات البحث المتقدمة
  const advancedSearches = await generateAdvancedSearchUrls();
  urls.push(...advancedSearches);

  // إضافة صفحات البحث التجارية
  const commercialSearches = await generateCommercialSearchUrls();
  urls.push(...commercialSearches);

  // إضافة صفحات البحث الموسمية
  const seasonalSearches = await generateSeasonalSearchUrls();
  urls.push(...seasonalSearches);

  return urls;
}

/**
 * إنشاء URLs البحث بالفئات
 */
async function generateCategorySearchUrls(): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  
  const categories = [
    'فساتين',
    'إكسسوارات',
    'قمصان',
    'بناطيل',
    'معاطف',
    'أحذية',
    'حقائب',
    'مجوهرات'
  ];

  categories.forEach(category => {
    const encodedCategory = encodeURIComponent(category);
    
    // صفحة البحث بالفئة
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/search?category=${encodedCategory}`,
      changeFrequency: 'daily',
      priority: 0.7,
    });

    // ترتيب حسب الشعبية
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/search?category=${encodedCategory}&sort=popularity`,
      changeFrequency: 'daily',
      priority: 0.6,
    });

    // ترتيب حسب السعر المنخفض
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/search?category=${encodedCategory}&sort=price-asc`,
      changeFrequency: 'daily',
      priority: 0.6,
    });

    // ترتيب حسب السعر المرتفع
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/search?category=${encodedCategory}&sort=price-desc`,
      changeFrequency: 'daily',
      priority: 0.6,
    });
  });

  return urls;
}

/**
 * إنشاء URLs البحث بالعلامات
 */
async function generateTagSearchUrls(): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  
  const popularTags = [
    'أنيق',
    'كاجوال',
    'رسمي',
    'سهرة',
    'صيفي',
    'شتوي',
    'رسمي',
    'عصري',
    'كلاسيكي',
    'مMinimal',
    'وردي',
    'أحمر',
    'أزرق',
    'أسود',
    'أبيض'
  ];

  popularTags.forEach(tag => {
    const encodedTag = encodeURIComponent(tag);
    
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/search?tags=${encodedTag}`,
      changeFrequency: 'weekly',
      priority: 0.6,
    });
  });

  // بحث متعدد العلامات
  const tagCombinations = [
    'أنيق+رسمي',
    'كاجوال+صيفي',
    'سهرة+أسود',
    'عصري+وردي'
  ];

  tagCombinations.forEach(combination => {
    const encodedCombination = encodeURIComponent(combination);
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/search?tags=${encodedCombination}`,
      changeFrequency: 'weekly',
      priority: 0.5,
    });
  });

  return urls;
}

/**
 * إنشاء URLs البحث المتقدم
 */
async function generateAdvancedSearchUrls(): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  
  // بحث بالنطاق السعري
  const priceRanges = [
    '0-100',
    '100-200',
    '200-300',
    '300-500',
    '500-1000',
    '1000+'
  ];

  priceRanges.forEach(priceRange => {
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/search?price=${priceRange}`,
      changeFrequency: 'daily',
      priority: 0.6,
    });
  });

  // بحث بالماركة
  const brands = ['CELIA', 'Fashion Plus', 'Style Hub', 'Trendy Wear'];
  brands.forEach(brand => {
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/search?brand=${encodeURIComponent(brand)}`,
      changeFrequency: 'weekly',
      priority: 0.5,
    });
  });

  // بحث بالحجم
  const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  sizes.forEach(size => {
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/search?size=${size}`,
      changeFrequency: 'weekly',
      priority: 0.4,
    });
  });

  // بحث باللون
  const colors = ['أحمر', 'أزرق', 'أخضر', 'أصفر', 'وردي', 'بنفسجي', 'أسود', 'أبيض'];
  colors.forEach(color => {
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/search?color=${encodeURIComponent(color)}`,
      changeFrequency: 'weekly',
      priority: 0.4,
    });
  });

  return urls;
}

/**
 * إنشاء URLs البحث التجاري
 */
async function generateCommercialSearchUrls(): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  
  // العروض والخصومات
  urls.push({
    url: `${SITE_CONFIG.baseUrl}/search?on-sale=true`,
    changeFrequency: 'daily',
    priority: 0.7,
  });

  // المنتجات الجديدة
  urls.push({
    url: `${SITE_CONFIG.baseUrl}/search?new-arrivals=true`,
    changeFrequency: 'daily',
    priority: 0.7,
  });

  // الأكثر مبيعاً
  urls.push({
    url: `${SITE_CONFIG.baseUrl}/search?bestsellers=true`,
    changeFrequency: 'daily',
    priority: 0.7,
  });

  // المنتجات المميزة
  urls.push({
    url: `${SITE_CONFIG.baseUrl}/search?featured=true`,
    changeFrequency: 'daily',
    priority: 0.6,
  });

  // المنتجات المتوفرة
  urls.push({
    url: `${SITE_CONFIG.baseUrl}/search?in-stock=true`,
    changeFrequency: 'daily',
    priority: 0.6,
  });

  return urls;
}

/**
 * إنشاء URLs البحث الموسمي
 */
async function generateSeasonalSearchUrls(): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  
  const currentMonth = new Date().getMonth();
  const seasons = [
    { name: 'spring', months: [2, 3, 4] },
    { name: 'summer', months: [5, 6, 7] },
    { name: 'autumn', months: [8, 9, 10] },
    { name: 'winter', months: [11, 0, 1] }
  ];

  seasons.forEach(season => {
    // بحث المنتجات الموسمية
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/search?season=${season.name}`,
      changeFrequency: 'monthly',
      priority: 0.5,
    });

    // البحث بالملابس المناسبة للطقس
    if (season.months.includes(currentMonth)) {
      urls.push({
        url: `${SITE_CONFIG.baseUrl}/search?current-season=true`,
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }
  });

  return urls;
}

/**
 * إنشاء URLs البحث المخصص
 */
async function generateCustomSearchUrls(options: {
  query?: string;
  category?: string;
  priceRange?: string;
  brand?: string;
  color?: string;
  size?: string;
  sortBy?: string;
  page?: number;
  limit?: number;
}): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  const {
    query,
    category,
    priceRange,
    brand,
    color,
    size,
    sortBy = 'relevance',
    page = 1,
    limit = 20
  } = options;

  // بناء URL البحث
  const searchParams = new URLSearchParams();
  
  if (query) searchParams.set('q', query);
  if (category) searchParams.set('category', category);
  if (priceRange) searchParams.set('price', priceRange);
  if (brand) searchParams.set('brand', brand);
  if (color) searchParams.set('color', color);
  if (size) searchParams.set('size', size);
  if (sortBy) searchParams.set('sort', sortBy);
  if (page > 1) searchParams.set('page', page.toString());

  const searchUrl = `${SITE_CONFIG.baseUrl}/search?${searchParams.toString()}`;
  
  urls.push({
    url: searchUrl,
    changeFrequency: 'daily',
    priority: 0.6,
  });

  // إضافة صفحات إضافية إذا لزم الأمر
  const totalPages = Math.ceil(limit / 20);
  for (let i = 2; i <= Math.min(totalPages, 10); i++) {
    searchParams.set('page', i.toString());
    const paginatedUrl = `${SITE_CONFIG.baseUrl}/search?${searchParams.toString()}`;
    
    urls.push({
      url: paginatedUrl,
      changeFrequency: 'weekly',
      priority: 0.4,
    });
  }

  return urls;
}

/**
 * إنشاء صفحات البحث الشائعة للفهرسة
 */
export async function generatePopularSearchPages(): Promise<SitemapUrl[]> {
  const urls: SitemapUrl[] = [];
  
  // الكلمات المفتاحية الشائعة
  const popularKeywords = [
    'فساتين سهرة',
    'إكسسوارات أنيقة',
    'ملابس كاجوال',
    'أحذية نسائية',
    'حقائب جلدية',
    'مجوهرات ذهبية',
    'ملابس صيفيه',
    'معاطف شتوية'
  ];

  popularKeywords.forEach(keyword => {
    const encodedKeyword = encodeURIComponent(keyword);
    
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/search?q=${encodedKeyword}`,
      changeFrequency: 'daily',
      priority: 0.7,
    });

    // ترتيب حسب الصلة
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/search?q=${encodedKeyword}&sort=relevance`,
      changeFrequency: 'daily',
      priority: 0.6,
    });

    // ترتيب حسب السعر
    urls.push({
      url: `${SITE_CONFIG.baseUrl}/search?q=${encodedKeyword}&sort=price-asc`,
      changeFrequency: 'weekly',
      priority: 0.5,
    });
  });

  return urls;
}