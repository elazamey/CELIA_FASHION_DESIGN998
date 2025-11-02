/**
 * CELIA Fashion - API Routes for Dynamic OG Images
 * مسارات API لتوليد صور Open Graph الديناميكية
 */

import { NextRequest, NextResponse } from 'next/server';
import { 
  generateProductOGImage, 
  generateArticleOGImage, 
  generateCategoryOGImage, 
  generateHomepageOGImage,
  size,
  OGImageType 
} from '@/lib/seo/og-image-generator';

// Route للتوليد الديناميكي لصور المنتجات
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') as OGImageType;
    const id = searchParams.get('id');

    if (!type) {
      return NextResponse.json(
        { error: 'نوع الصورة مطلوب (type parameter)' },
        { status: 400 }
      );
    }

    let imageResponse;

    switch (type) {
      case 'product':
        if (!id) {
          return NextResponse.json(
            { error: 'معرف المنتج مطلوب للمنتجات' },
            { status: 400 }
          );
        }
        // في التطبيق الحقيقي، جلب بيانات المنتج من قاعدة البيانات
        const productData = {
          name: searchParams.get('name') || 'منتج CELIA مميز',
          price: parseFloat(searchParams.get('price') || '299'),
          originalPrice: parseFloat(searchParams.get('originalPrice') || '399'),
          currency: searchParams.get('currency') || 'SAR',
          brand: searchParams.get('brand') || 'CELIA',
          category: searchParams.get('category') || 'ملابس نسائية'
        };
        imageResponse = await generateProductOGImage(request, productData);
        break;

      case 'article':
        if (!id) {
          return NextResponse.json(
            { error: 'معرف المقال مطلوب للمقالات' },
            { status: 400 }
          );
        }
        const articleData = {
          title: searchParams.get('title') || 'مقال مميز عن الموضة',
          excerpt: searchParams.get('excerpt') || 'اكتشف أحدث صيحات الموضة والأناقة مع CELIA Fashion',
          author: searchParams.get('author') || 'فريق CELIA',
          publishedAt: searchParams.get('publishedAt') || new Date().toISOString(),
          category: searchParams.get('category') || 'الموضة والأناقة'
        };
        imageResponse = await generateArticleOGImage(request, articleData);
        break;

      case 'category':
        const categoryData = {
          name: searchParams.get('name') || 'مجموعة الموضة',
          description: searchParams.get('description') || 'اكتشف مجموعتنا الرائعة من الأزياء العصرية',
          itemCount: parseInt(searchParams.get('itemCount') || '50')
        };
        imageResponse = await generateCategoryOGImage(request, categoryData);
        break;

      case 'homepage':
        imageResponse = await generateHomepageOGImage(request);
        break;

      default:
        return NextResponse.json(
          { error: 'نوع الصورة غير مدعوم' },
          { status: 400 }
        );
    }

    // تعيين Headers مناسبة للصورة
    const headers = new Headers();
    headers.set('Content-Type', 'image/png');
    headers.set('Cache-Control', 'public, max-age=86400, immutable'); // تخزين لمدة يوم
    headers.set('Content-Length', '1024000'); // حجم تقريبي

    return new NextResponse(imageResponse, {
      status: 200,
      headers,
    });

  } catch (error) {
    console.error('خطأ في توليد صورة Open Graph:', error);
    return NextResponse.json(
      { error: 'فشل في توليد الصورة' },
      { status: 500 }
    );
  }
}