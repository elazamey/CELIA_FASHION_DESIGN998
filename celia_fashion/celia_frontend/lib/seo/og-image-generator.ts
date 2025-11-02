/**
 * CELIA Fashion - Open Graph Image Generator
 * مولد الصور الديناميكية لـ Open Graph
 */

import { NextRequest } from 'next/server';
import { ImageResponse } from '@vercel/og';
import { ProductSEOData, ArticleSEOData, defaultSEOConfig } from '@/lib/seo/social-meta';

// تحديد حجم الصورة
export const size = {
  width: 1200,
  height: 630,
};

// أنواع الصور المختلفة
export type OGImageType = 'product' | 'article' | 'category' | 'homepage' | 'brand';

interface ProductOGData {
  name: string;
  price: number;
  originalPrice?: number;
  currency: string;
  brand: string;
  category: string;
  image?: string;
}

interface ArticleOGData {
  title: string;
  excerpt: string;
  author: string;
  publishedAt: string;
  category: string;
  featuredImage?: string;
}

interface CategoryOGData {
  name: string;
  description: string;
  itemCount?: number;
}

/**
 * دالة مساعدة لتلوين النص العربي
 */
function ArabicText({ 
  children, 
  fontSize = 32, 
  fontWeight = 400, 
  color = '#1E293B',
  textAlign = 'center' as const,
  maxLines = 3,
  lineHeight = 1.2,
  fontFamily = 'Arial, sans-serif'
}: {
  children: React.ReactNode;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  textAlign?: 'left' | 'center' | 'right';
  maxLines?: number;
  lineHeight?: number;
  fontFamily?: string;
}) {
  return (
    <div
      style={{
        fontSize,
        fontWeight,
        color,
        textAlign,
        maxLines,
        lineHeight,
        fontFamily,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        display: '-webkit-box',
        WebkitBoxOrient: 'vertical' as const,
        WebkitLineClamp: maxLines,
      }}
    >
      {children}
    </div>
  );
}

/**
 * توليد صورة Open Graph للمنتجات
 */
export async function generateProductOGImage(
  request: NextRequest,
  product: ProductOGData
): Promise<ImageResponse> {
  const { searchParams } = new URL(request.url);
  
  // تحديد الألوان وفقاً لهوية CELIA
  const goldColor = '#F4D04B';
  const purpleColor = '#7C3AED';
  const darkColor = '#1E293B';
  const lightColor = '#F8FAFC';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: `linear-gradient(135deg, ${lightColor} 0%, #FEF3C7 100%)`,
          position: 'relative',
          fontFamily: 'Arial, sans-serif',
          padding: '60px',
        }}
      >
        {/* CELIA Logo في الخلفية */}
        <div
          style={{
            position: 'absolute',
            top: '40px',
            right: '60px',
            fontSize: '32px',
            fontWeight: 'bold',
            color: goldColor,
            textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
          }}
        >
          CELIA
        </div>

        {/* العنوان الرئيسي */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            gap: '40px',
          }}
        >
          {/* اسم المنتج */}
          <ArabicText
            fontSize={48}
            fontWeight={700}
            color={darkColor}
            maxLines={2}
            lineHeight={1.1}
          >
            {product.name}
          </ArabicText>

          {/* معلومات المنتج */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '20px',
            }}
          >
            {/* العلامة التجارية والفئة */}
            <div
              style={{
                display: 'flex',
                gap: '30px',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  padding: '12px 24px',
                  backgroundColor: purpleColor,
                  color: 'white',
                  borderRadius: '25px',
                  fontSize: '24px',
                  fontWeight: '600',
                }}
              >
                {product.brand}
              </div>
              <div
                style={{
                  padding: '12px 24px',
                  backgroundColor: goldColor,
                  color: darkColor,
                  borderRadius: '25px',
                  fontSize: '24px',
                  fontWeight: '600',
                }}
              >
                {product.category}
              </div>
            </div>

            {/* السعر */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '20px',
                marginTop: '20px',
              }}
            >
              {product.originalPrice && (
                <div
                  style={{
                    fontSize: '32px',
                    fontWeight: '400',
                    color: '#94A3B8',
                    textDecoration: 'line-through',
                  }}
                >
                  {product.originalPrice} {product.currency}
                </div>
              )}
              <div
                style={{
                  fontSize: '56px',
                  fontWeight: 'bold',
                  color: purpleColor,
                }}
              >
                {product.price} {product.currency}
              </div>
              {product.originalPrice && (
                <div
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#EF4444',
                    color: 'white',
                    borderRadius: '20px',
                    fontSize: '20px',
                    fontWeight: '600',
                  }}
                >
                  وفر {product.originalPrice - product.price} {product.currency}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* دعوة للعمل في الأسفل */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: '30px',
            borderTop: `3px solid ${goldColor}`,
          }}
        >
          <div
            style={{
              fontSize: '24px',
              fontWeight: '600',
              color: darkColor,
            }}
          >
            اكتشف المزيد من الموضة الأنيقة
          </div>
          <div
            style={{
              fontSize: '28px',
              fontWeight: 'bold',
              color: purpleColor,
            }}
          >
            celia-fashion.com
          </div>
        </div>

        {/* عناصر زخرفية */}
        <div
          style={{
            position: 'absolute',
            top: '0',
            left: '0',
            width: '200px',
            height: '200px',
            background: `radial-gradient(circle, ${goldColor}20 0%, transparent 70%)`,
            borderRadius: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '0',
            right: '0',
            width: '150px',
            height: '150px',
            background: `radial-gradient(circle, ${purpleColor}20 0%, transparent 70%)`,
            borderRadius: '50%',
            transform: 'translate(50%, 50%)',
          />
        </div>
    ),
    {
      width: size.width,
      height: size.height,
      fonts: [
        {
          name: 'Arial',
          data: await fetch(new URL('../fonts/arial.ttf', import.meta.url)).then(res => res.arrayBuffer()),
          style: 'normal',
          weight: 400,
        },
      ],
    }
  );
}

/**
 * توليد صورة Open Graph للمقالات
 */
export async function generateArticleOGImage(
  request: NextRequest,
  article: ArticleOGData
): Promise<ImageResponse> {
  const { searchParams } = new URL(request.url);
  
  // تحديد الألوان وفقاً لهوية CELIA
  const goldColor = '#F4D04B';
  const purpleColor = '#7C3AED';
  const darkColor = '#1E293B';
  const lightColor = '#F8FAFC';

  // تنسيق تاريخ النشر
  const publishDate = new Date(article.publishedAt).toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: `linear-gradient(135deg, ${lightColor} 0%, #FEF3C7 100%)`,
          position: 'relative',
          fontFamily: 'Arial, sans-serif',
          padding: '60px',
        }}
      >
        {/* CELIA Logo */}
        <div
          style={{
            position: 'absolute',
            top: '40px',
            right: '60px',
            fontSize: '32px',
            fontWeight: 'bold',
            color: goldColor,
            textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
          }}
        >
          CELIA
        </div>

        {/* قسم المقال */}
        <div
          style={{
            position: 'absolute',
            top: '40px',
            left: '60px',
            padding: '12px 20px',
            backgroundColor: purpleColor,
            color: 'white',
            borderRadius: '25px',
            fontSize: '20px',
            fontWeight: '600',
          }}
        >
          مقال مميز
        </div>

        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '40px',
          }}
        >
          {/* عنوان المقال */}
          <ArabicText
            fontSize={42}
            fontWeight={700}
            color={darkColor}
            maxLines={3}
            lineHeight={1.1}
            textAlign="center"
          >
            {article.title}
          </ArabicText>

          {/* ملخص المقال */}
          <ArabicText
            fontSize={28}
            fontWeight={400}
            color={purpleColor}
            maxLines={2}
            lineHeight={1.3}
            textAlign="center"
          >
            {article.excerpt}
          </ArabicText>

          {/* معلومات المقال */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '40px',
              marginTop: '20px',
            }}
          >
            {/* الكاتب */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <div
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  backgroundColor: goldColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  fontWeight: 'bold',
                  color: darkColor,
                }}
              >
                {article.author.charAt(0)}
              </div>
              <div>
                <div
                  style={{
                    fontSize: '24px',
                    fontWeight: '600',
                    color: darkColor,
                  }}
                >
                  {article.author}
                </div>
                <div
                  style={{
                    fontSize: '18px',
                    color: '#64748B',
                  }}
                >
                  كاتب مقالات
                </div>
              </div>
            </div>

            {/* الفئة */}
            <div
              style={{
                padding: '12px 24px',
                backgroundColor: goldColor,
                color: darkColor,
                borderRadius: '25px',
                fontSize: '20px',
                fontWeight: '600',
              }}
            >
              {article.category}
            </div>
          </div>

          {/* تاريخ النشر */}
          <div
            style={{
              textAlign: 'center',
              fontSize: '20px',
              color: '#64748B',
              marginTop: '20px',
            }}
          >
            نُشر في {publishDate}
          </div>
        </div>

        {/* دعوة للعمل في الأسفل */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: '30px',
            borderTop: `3px solid ${goldColor}`,
          }}
        >
          <div
            style={{
              fontSize: '24px',
              fontWeight: '600',
              color: darkColor,
            }}
          >
            اقرأ المزيد من المقالات المثيرة
          </div>
          <div
            style={{
              fontSize: '28px',
              fontWeight: 'bold',
              color: purpleColor,
            }}
          >
            celia-fashion.com/articles
          </div>
        </div>

        {/* عناصر زخرفية */}
        <div
          style={{
            position: 'absolute',
            top: '20%',
            left: '10%',
            width: '100px',
            height: '100px',
            background: `radial-gradient(circle, ${purpleColor}20 0%, transparent 70%)`,
            borderRadius: '50%',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '20%',
            right: '10%',
            width: '80px',
            height: '80px',
            background: `radial-gradient(circle, ${goldColor}20 0%, transparent 70%)`,
            borderRadius: '50%',
          />
        </div>
    ),
    {
      width: size.width,
      height: size.height,
      fonts: [
        {
          name: 'Arial',
          data: await fetch(new URL('../fonts/arial.ttf', import.meta.url)).then(res => res.arrayBuffer()),
          style: 'normal',
          weight: 400,
        },
      ],
    }
  );
}

/**
 * توليد صورة Open Graph للفئات
 */
export async function generateCategoryOGImage(
  request: NextRequest,
  category: CategoryOGData
): Promise<ImageResponse> {
  const goldColor = '#F4D04B';
  const purpleColor = '#7C3AED';
  const darkColor = '#1E293B';
  const lightColor = '#F8FAFC';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: `linear-gradient(135deg, ${lightColor} 0%, #FEF3C7 100%)`,
          position: 'relative',
          fontFamily: 'Arial, sans-serif',
          padding: '60px',
        }}
      >
        {/* CELIA Logo */}
        <div
          style={{
            position: 'absolute',
            top: '40px',
            right: '60px',
            fontSize: '32px',
            fontWeight: 'bold',
            color: goldColor,
            textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
          }}
        >
          CELIA
        </div>

        {/* قسم المجموعة */}
        <div
          style={{
            position: 'absolute',
            top: '40px',
            left: '60px',
            padding: '12px 20px',
            backgroundColor: purpleColor,
            color: 'white',
            borderRadius: '25px',
            fontSize: '20px',
            fontWeight: '600',
          }}
        >
          مجموعة مميزة
        </div>

        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            gap: '40px',
          }}
        >
          {/* اسم الفئة */}
          <ArabicText
            fontSize={56}
            fontWeight={700}
            color={darkColor}
            maxLines={2}
            lineHeight={1.1}
          >
            {category.name}
          </ArabicText>

          {/* وصف الفئة */}
          <ArabicText
            fontSize={32}
            fontWeight={400}
            color={purpleColor}
            maxLines={2}
            lineHeight={1.3}
          >
            {category.description}
          </ArabicText>

          {/* عدد المنتجات */}
          {category.itemCount && (
            <div
              style={{
                fontSize: '24px',
                color: '#64748B',
                marginTop: '20px',
              }}
            >
              {category.itemCount} منتج متوفر
            </div>
          )}
        </div>

        {/* دعوة للعمل في الأسفل */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: '30px',
            borderTop: `3px solid ${goldColor}`,
          }}
        >
          <div
            style={{
              fontSize: '24px',
              fontWeight: '600',
              color: darkColor,
            }}
          >
            استكشف مجموعتنا الرائعة
          </div>
          <div
            style={{
              fontSize: '28px',
              fontWeight: 'bold',
              color: purpleColor,
            }}
          >
            celia-fashion.com/categories
          </div>
        </div>

        {/* عناصر زخرفية */}
        <div
          style={{
            position: 'absolute',
            top: '0',
            left: '0',
            width: '200px',
            height: '200px',
            background: `radial-gradient(circle, ${goldColor}20 0%, transparent 70%)`,
            borderRadius: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '0',
            right: '0',
            width: '150px',
            height: '150px',
            background: `radial-gradient(circle, ${purpleColor}20 0%, transparent 70%)`,
            borderRadius: '50%',
            transform: 'translate(50%, 50%)',
          />
        </div>
    </div>
    ),
    {
      width: size.width,
      height: size.height,
      fonts: [
        {
          name: 'Arial',
          data: await fetch(new URL('../fonts/arial.ttf', import.meta.url)).then(res => res.arrayBuffer()),
          style: 'normal',
          weight: 400,
        },
      ],
    }
  );
}

/**
 * توليد صورة Open Graph الرئيسية للموقع
 */
export async function generateHomepageOGImage(
  request: NextRequest
): Promise<ImageResponse> {
  const goldColor = '#F4D04B';
  const purpleColor = '#7C3AED';
  const darkColor = '#1E293B';
  const lightColor = '#F8FAFC';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: `linear-gradient(135deg, ${lightColor} 0%, #FEF3C7 100%)`,
          position: 'relative',
          fontFamily: 'Arial, sans-serif',
          padding: '60px',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* العناصر الزخرفية */}
        <div
          style={{
            position: 'absolute',
            top: '0',
            left: '0',
            width: '300px',
            height: '300px',
            background: `radial-gradient(circle, ${goldColor}30 0%, transparent 70%)`,
            borderRadius: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '0',
            right: '0',
            width: '250px',
            height: '250px',
            background: `radial-gradient(circle, ${purpleColor}30 0%, transparent 70%)`,
            borderRadius: '50%',
            transform: 'translate(50%, 50%)',
          }}
        />

        {/* شعار CELIA الرئيسي */}
        <div
          style={{
            fontSize: '96px',
            fontWeight: 'bold',
            color: goldColor,
            textShadow: '4px 4px 8px rgba(0,0,0,0.1)',
            marginBottom: '40px',
            textAlign: 'center',
          }}
        >
          CELIA
        </div>

        {/* العنوان الرئيسي */}
        <div
          style={{
            fontSize: '48px',
            fontWeight: '600',
            color: purpleColor,
            textAlign: 'center',
            marginBottom: '30px',
          }}
        >
          Fashion
        </div>

        {/* الوصف */}
        <div
          style={{
            fontSize: '32px',
            color: darkColor,
            textAlign: 'center',
            marginBottom: '60px',
            maxWidth: '800px',
          }}
        >
          عالم الموضة الأنيقة والأناقة الفاخرة
        </div>

        {/* دعوة للعمل */}
        <div
          style={{
            fontSize: '36px',
            fontWeight: 'bold',
            color: purpleColor,
            textAlign: 'center',
          }}
        >
          اكتشف مجموعتنا الرائعة
        </div>

        {/* رابط الموقع */}
        <div
          style={{
            position: 'absolute',
            bottom: '60px',
            fontSize: '28px',
            fontWeight: 'bold',
            color: goldColor,
          }}
        >
          celia-fashion.com
        </div>
      </div>
    ),
    {
      width: size.width,
      height: size.height,
      fonts: [
        {
          name: 'Arial',
          data: await fetch(new URL('../fonts/arial.ttf', import.meta.url)).then(res => res.arrayBuffer()),
          style: 'normal',
          weight: 400,
        },
      ],
    }
  );
}