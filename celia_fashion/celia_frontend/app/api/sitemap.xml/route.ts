import { NextRequest, NextResponse } from 'next/server';
import { createCompleteSitemap, ProductSitemapItem, ArticleSitemapItem, CategorySitemapItem, TagSitemapItem } from '@/lib/seo/sitemap';

// إعدادات الموقع
const SITE_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://celia-fashion.com',
  siteName: 'CELIA Fashion Store',
  description: 'متجر الأزياء الراقي CELIA - تسوقي أجمل الملابس والإكسسوارات'
};

// محاكاة بيانات المنتجات
const mockProducts: ProductSitemapItem[] = [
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
    gtin: "1234567890123"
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
    sku: "CEL-LB-001"
  },
  {
    url: `${SITE_CONFIG.baseUrl}/products/silk-blouse`,
    title: "بلوزة حريرية",
    description: "بلوزة من الحرير الطبيعي مريحة وأنيقة",
    brand: "CELIA",
    category: "قمصان",
    price: 149.99,
    currency: "SAR",
    availability: "in stock",
    images: [
      `${SITE_CONFIG.baseUrl}/images/products/silk-blouse-1.jpg`
    ],
    sku: "CEL-SB-001"
  }
];

// محاكاة بيانات المقالات
const mockArticles: ArticleSitemapItem[] = [
  {
    url: `${SITE_CONFIG.baseUrl}/articles/fashion-trends-2024`,
    title: "أحدث اتجاهات الموضة لعام 2024",
    description: "اكتشفي أحدث صيحات الموضة والألوان الرائجة في عام 2024",
    author: "فريق CELIA",
    publishDate: new Date('2024-01-15'),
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
    category: "نصائح",
    images: [
      `${SITE_CONFIG.baseUrl}/images/articles/styling-tips.jpg`
    ],
    tags: ["نصائح", "تنسيق", "إطلالة", "أسلوب"]
  },
  {
    url: `${SITE_CONFIG.baseUrl}/articles/sustainable-fashion`,
    title: "الموضة المستدامة والمستقبل",
    description: "استكشاف عالم الموضة المستدامة وكيفية المساهمة في حماية البيئة",
    author: "ليلى محمد",
    publishDate: new Date('2024-02-01'),
    category: "استدامة",
    images: [
      `${SITE_CONFIG.baseUrl}/images/articles/sustainable-fashion.jpg`
    ],
    tags: ["استدامة", "بيئة", "موضة", "مستقبل"]
  }
];

// محاكاة بيانات الفئات
const mockCategories: CategorySitemapItem[] = [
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

// محاكاة بيانات العلامات
const mockTags: TagSitemapItem[] = [
  { url: `${SITE_CONFIG.baseUrl}/tags/elegant`, title: "أنيق", count: 15 },
  { url: `${SITE_CONFIG.baseUrl}/tags/casual`, title: "كاجوال", count: 23 },
  { url: `${SITE_CONFIG.baseUrl}/tags/formal`, title: "رسمي", count: 12 },
  { url: `${SITE_CONFIG.baseUrl}/tags/evening`, title: "سهرة", count: 8 },
  { url: `${SITE_CONFIG.baseUrl}/tags/summer`, title: "صيفي", count: 18 }
];

/**
 * GET /api/sitemap.xml
 * إنشاء sitemap شامل للموقع
 */
export async function GET(request: NextRequest) {
  try {
    // التحقق من cache headers
    const etag = `"sitemap-${Date.now()}"`;
    const ifNoneMatch = request.headers.get('if-none-match');
    
    if (ifNoneMatch === etag) {
      return new NextResponse(null, { status: 304 });
    }

    // إنشاء sitemap شامل
    const sitemap = await createCompleteSitemap({
      baseUrl: SITE_CONFIG.baseUrl,
      products: mockProducts,
      articles: mockArticles,
      categories: mockCategories,
      tags: mockTags,
      useIndex: mockProducts.length + mockArticles.length > 50, // استخدام index للمتاجر الكبيرة
      compress: true
    });

    // إعدادات Caching
    const response = new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600', // ساعة واحدة
        'ETag': etag,
        'X-Generated-At': new Date().toISOString(),
        'Last-Modified': new Date().toISOString()
      }
    });

    return response;
  } catch (error) {
    console.error('خطأ في إنشاء sitemap:', error);
    
    return new NextResponse(
      `<?xml version="1.0" encoding="UTF-8"?>
      <error>
        <message>حدث خطأ في إنشاء sitemap</message>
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
 * POST /api/sitemap.xml
 * إعادة إنشاء sitemap ببيانات مخصصة
 */
export async function POST(request: NextRequest) {
  try {
    const { products, articles, categories, tags, useIndex, compress } = await request.json();

    // التحقق من صحة البيانات
    const validatedProducts = Array.isArray(products) ? products : mockProducts;
    const validatedArticles = Array.isArray(articles) ? articles : mockArticles;
    const validatedCategories = Array.isArray(categories) ? categories : mockCategories;
    const validatedTags = Array.isArray(tags) ? tags : mockTags;

    const sitemap = await createCompleteSitemap({
      baseUrl: SITE_CONFIG.baseUrl,
      products: validatedProducts,
      articles: validatedArticles,
      categories: validatedCategories,
      tags: validatedTags,
      useIndex: useIndex || false,
      compress: compress || false
    });

    return new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=1800', // 30 دقيقة
        'X-Generated-At': new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('خطأ في إعادة إنشاء sitemap:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في إعادة إنشاء sitemap',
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