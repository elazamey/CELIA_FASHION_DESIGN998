import { NextRequest, NextResponse } from 'next/server';
import { createProductsSitemap, ProductSitemapItem } from '@/lib/seo/sitemap';

// إعدادات الموقع
const SITE_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://celia-fashion.com'
};

// بيانات المنتجات الكاملة
const allProducts: ProductSitemapItem[] = [
  // فساتين
  {
    url: `${SITE_CONFIG.baseUrl}/products/elegant-evening-dress`,
    title: "فستان سهرة أنيق",
    description: "فستان سهرة أنيق باللون الأسود مثالي للمناسبات الخاصة والحفلات",
    brand: "CELIA",
    category: "فساتين",
    price: 299.99,
    currency: "SAR",
    availability: "in stock",
    images: [
      `${SITE_CONFIG.baseUrl}/images/products/elegant-evening-dress-1.jpg`,
      `${SITE_CONFIG.baseUrl}/images/products/elegant-evening-dress-2.jpg`,
      `${SITE_CONFIG.baseUrl}/images/products/elegant-evening-dress-3.jpg`
    ],
    sku: "CEL-ED-001",
    gtin: "1234567890123",
    modifiedDate: new Date('2024-01-20')
  },
  {
    url: `${SITE_CONFIG.baseUrl}/products/casual-day-dress`,
    title: "فستان كاجوال يومي",
    description: "فستان كاجوال مريح للاستخدام اليومي بتصميم عصري",
    brand: "CELIA",
    category: "فساتين",
    price: 159.99,
    currency: "SAR",
    availability: "in stock",
    images: [
      `${SITE_CONFIG.baseUrl}/images/products/casual-day-dress-1.jpg`,
      `${SITE_CONFIG.baseUrl}/images/products/casual-day-dress-2.jpg`
    ],
    sku: "CEL-CD-001",
    modifiedDate: new Date('2024-01-18')
  },
  {
    url: `${SITE_CONFIG.baseUrl}/products/floral-summer-dress`,
    title: "فستان زهور صيف",
    description: "فستان صيفي بنقوش الزهور اللطيفة مثالي للطقس الحار",
    brand: "CELIA",
    category: "فساتين",
    price: 189.99,
    currency: "SAR",
    availability: "in stock",
    images: [
      `${SITE_CONFIG.baseUrl}/images/products/floral-summer-dress-1.jpg`,
      `${SITE_CONFIG.baseUrl}/images/products/floral-summer-dress-2.jpg`,
      `${SITE_CONFIG.baseUrl}/images/products/floral-summer-dress-3.jpg`
    ],
    sku: "CEL-FSD-001",
    modifiedDate: new Date('2024-01-22')
  },
  {
    url: `${SITE_CONFIG.baseUrl}/products/little-black-dress`,
    title: "الفستان الأسود الكلاسيكي",
    description: "الفستان الأسود الكلاسيكي قطعة أساسية في خزانة كل امرأة",
    brand: "CELIA",
    category: "فساتين",
    price: 249.99,
    currency: "SAR",
    availability: "in stock",
    images: [
      `${SITE_CONFIG.baseUrl}/images/products/little-black-dress-1.jpg`,
      `${SITE_CONFIG.baseUrl}/images/products/little-black-dress-2.jpg`
    ],
    sku: "CEL-LBD-001",
    modifiedDate: new Date('2024-01-19')
  },
  
  // إكسسوارات
  {
    url: `${SITE_CONFIG.baseUrl}/products/luxury-handbag`,
    title: "حقيبة يد فاخرة",
    description: "حقيبة يد فاخرة من الجلد الطبيعي بتصميم عصري وأنيق",
    brand: "CELIA",
    category: "إكسسوارات",
    price: 199.99,
    currency: "SAR",
    availability: "in stock",
    images: [
      `${SITE_CONFIG.baseUrl}/images/products/luxury-handbag-1.jpg`,
      `${SITE_CONFIG.baseUrl}/images/products/luxury-handbag-2.jpg`,
      `${SITE_CONFIG.baseUrl}/images/products/luxury-handbag-3.jpg`
    ],
    sku: "CEL-LB-001",
    modifiedDate: new Date('2024-01-21')
  },
  {
    url: `${SITE_CONFIG.baseUrl}/products/silk-scarf`,
    title: "وشاح حريري",
    description: "وشاح من الحرير الطبيعي بألوان زاهية أنيقة",
    brand: "CELIA",
    category: "إكسسوارات",
    price: 79.99,
    currency: "SAR",
    availability: "in stock",
    images: [
      `${SITE_CONFIG.baseUrl}/images/products/silk-scarf-1.jpg`,
      `${SITE_CONFIG.baseUrl}/images/products/silk-scarf-2.jpg`
    ],
    sku: "CEL-SS-001",
    modifiedDate: new Date('2024-01-17')
  },
  {
    url: `${SITE_CONFIG.baseUrl}/products/statement-necklace`,
    title: "عقد مميز",
    description: "عقد statement بتصميم فريد يلفت الأنظار",
    brand: "CELIA",
    category: "إكسسوارات",
    price: 129.99,
    currency: "SAR",
    availability: "in stock",
    images: [
      `${SITE_CONFIG.baseUrl}/images/products/statement-necklace-1.jpg`,
      `${SITE_CONFIG.baseUrl}/images/products/statement-necklace-2.jpg`
    ],
    sku: "CEL-SN-001",
    modifiedDate: new Date('2024-01-16')
  },
  
  // قمصان وبلوزات
  {
    url: `${SITE_CONFIG.baseUrl}/products/silk-blouse`,
    title: "بلوزة حريرية",
    description: "بلوزة من الحرير الطبيعي مريحة وأنيقة للمناسبات المختلفة",
    brand: "CELIA",
    category: "قمصان",
    price: 149.99,
    currency: "SAR",
    availability: "in stock",
    images: [
      `${SITE_CONFIG.baseUrl}/images/products/silk-blouse-1.jpg`,
      `${SITE_CONFIG.baseUrl}/images/products/silk-blouse-2.jpg`
    ],
    sku: "CEL-SB-001",
    modifiedDate: new Date('2024-01-23')
  },
  {
    url: `${SITE_CONFIG.baseUrl}/products/cotton-shirt`,
    title: "قميص قطني",
    description: "قميص قطني مريح عالي الجودة للاستخدام اليومي",
    brand: "CELIA",
    category: "قمصان",
    price: 99.99,
    currency: "SAR",
    availability: "in stock",
    images: [
      `${SITE_CONFIG.baseUrl}/images/products/cotton-shirt-1.jpg`,
      `${SITE_CONFIG.baseUrl}/images/products/cotton-shirt-2.jpg`
    ],
    sku: "CEL-CS-001",
    modifiedDate: new Date('2024-01-24')
  },
  {
    url: `${SITE_CONFIG.baseUrl}/products/formal-blazer`,
    title: "سترة رسمية",
    description: "سترة رسمية أنيقة للمكتب والمناسبات الرسمية",
    brand: "CELIA",
    category: "سترات",
    price: 189.99,
    currency: "SAR",
    availability: "in stock",
    images: [
      `${SITE_CONFIG.baseUrl}/images/products/formal-blazer-1.jpg`,
      `${SITE_CONFIG.baseUrl}/images/products/formal-blazer-2.jpg`,
      `${SITE_CONFIG.baseUrl}/images/products/formal-blazer-3.jpg`
    ],
    sku: "CEL-FB-001",
    modifiedDate: new Date('2024-01-25')
  },
  
  // أحذية
  {
    url: `${SITE_CONFIG.baseUrl}/products/high-heels`,
    title: "حذاء بكعب عالي",
    description: "حذاء أنيق بكعب عالي مثالي للمناسبات المسائية",
    brand: "CELIA",
    category: "أحذية",
    price: 179.99,
    currency: "SAR",
    availability: "in stock",
    images: [
      `${SITE_CONFIG.baseUrl}/images/products/high-heels-1.jpg`,
      `${SITE_CONFIG.baseUrl}/images/products/high-heels-2.jpg`
    ],
    sku: "CEL-HH-001",
    modifiedDate: new Date('2024-01-26')
  },
  {
    url: `${SITE_CONFIG.baseUrl}/products/casual-sneakers`,
    title: "حذاء رياضي كاجوال",
    description: "حذاء رياضي مريح للاستخدام اليومي والأنشطة المختلفة",
    brand: "CELIA",
    category: "أحذية",
    price: 139.99,
    currency: "SAR",
    availability: "in stock",
    images: [
      `${SITE_CONFIG.baseUrl}/images/products/casual-sneakers-1.jpg`,
      `${SITE_CONFIG.baseUrl}/images/products/casual-sneakers-2.jpg`
    ],
    sku: "CEL-CS-002",
    modifiedDate: new Date('2024-01-27')
  },
  
  // منتجات خارج المخزون للعرض
  {
    url: `${SITE_CONFIG.baseUrl}/products/exclusive-gown`,
    title: "فستان حصري",
    description: "فستان حصري محدود الإصدار للمناسبات الخاصة",
    brand: "CELIA",
    category: "فساتين",
    price: 499.99,
    currency: "SAR",
    availability: "out of stock",
    images: [
      `${SITE_CONFIG.baseUrl}/images/products/exclusive-gown-1.jpg`,
      `${SITE_CONFIG.baseUrl}/images/products/exclusive-gown-2.jpg`
    ],
    sku: "CEL-EG-001",
    modifiedDate: new Date('2024-01-15')
  },
  {
    url: `${SITE_CONFIG.baseUrl}/products/preorder-dress`,
    title: "فستان ما قبل الطلب",
    description: "فستان جديد متاح للطلب المسبق",
    brand: "CELIA",
    category: "فساتين",
    price: 219.99,
    currency: "SAR",
    availability: "preorder",
    images: [
      `${SITE_CONFIG.baseUrl}/images/products/preorder-dress-1.jpg`,
      `${SITE_CONFIG.baseUrl}/images/products/preorder-dress-2.jpg`
    ],
    sku: "CEL-PO-001",
    modifiedDate: new Date('2024-01-28')
  }
];

/**
 * GET /api/sitemap-products.xml
 * إنشاء sitemap للمنتجات فقط
 */
export async function GET(request: NextRequest) {
  try {
    // التحقق من cache headers
    const etag = `"products-sitemap-${Date.now()}"`;
    const ifNoneMatch = request.headers.get('if-none-match');
    
    if (ifNoneMatch === etag) {
      return new NextResponse(null, { status: 304 });
    }

    // فلترة المنتجات المتوفرة فقط (اختياري)
    const url = new URL(request.url);
    const includeOutOfStock = url.searchParams.get('includeOutOfStock') === 'true';
    const includePreorder = url.searchParams.get('includePreorder') === 'true';
    
    let filteredProducts = allProducts;
    
    if (!includeOutOfStock) {
      filteredProducts = filteredProducts.filter(p => p.availability === 'in stock');
    }
    
    if (!includePreorder) {
      filteredProducts = filteredProducts.filter(p => p.availability !== 'preorder');
    }

    // إنشاء sitemap المنتجات
    const sitemap = createProductsSitemap(filteredProducts);

    // إعدادات Caching للمنتجات
    const response = new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=1800, s-maxage=1800', // 30 دقيقة للمنتجات
        'ETag': etag,
        'X-Generated-At': new Date().toISOString(),
        'X-Product-Count': filteredProducts.length.toString(),
        'X-Last-Modified': new Date().toISOString()
      }
    });

    return response;
  } catch (error) {
    console.error('خطأ في إنشاء sitemap المنتجات:', error);
    
    return new NextResponse(
      `<?xml version="1.0" encoding="UTF-8"?>
      <error>
        <message>حدث خطأ في إنشاء sitemap المنتجات</message>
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
 * POST /api/sitemap-products.xml
 * إعادة إنشاء sitemap المنتجات ببيانات مخصصة
 */
export async function POST(request: NextRequest) {
  try {
    const { products, category, includeOutOfStock, includePreorder } = await request.json();

    let filteredProducts = Array.isArray(products) ? products : allProducts;

    // تطبيق الفلاتر
    if (category) {
      filteredProducts = filteredProducts.filter(p => 
        p.category.toLowerCase().includes(category.toLowerCase())
      );
    }
    
    if (!includeOutOfStock) {
      filteredProducts = filteredProducts.filter(p => p.availability === 'in stock');
    }
    
    if (!includePreorder) {
      filteredProducts = filteredProducts.filter(p => p.availability !== 'preorder');
    }

    // إنشاء sitemap المفلتر
    const sitemap = createProductsSitemap(filteredProducts);

    return new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=900', // 15 دقيقة للنتائج المخصصة
        'X-Generated-At': new Date().toISOString(),
        'X-Product-Count': filteredProducts.length.toString()
      }
    });
  } catch (error) {
    console.error('خطأ في إعادة إنشاء sitemap المنتجات:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في إعادة إنشاء sitemap المنتجات',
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
 * PUT /api/sitemap-products.xml
 * تحديث sitemapProducts
 */
export async function PUT(request: NextRequest) {
  try {
    const { productUpdates } = await request.json();
    
    if (!Array.isArray(productUpdates)) {
      return new NextResponse(
        JSON.stringify({ error: 'productUpdates يجب أن يكون مصفوفة' }),
        { status: 400 }
      );
    }

    // هنا يمكن إضافة منطق تحديث المنتجات
    // هذا مجرد مثال
    
    return new NextResponse(
      JSON.stringify({
        message: 'تم تحديث sitemap المنتجات بنجاح',
        updatedCount: productUpdates.length,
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
    console.error('خطأ في تحديث sitemap المنتجات:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في تحديث sitemap المنتجات',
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