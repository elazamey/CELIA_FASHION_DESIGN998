import { NextRequest, NextResponse } from 'next/server';
import { GoogleSearchConsoleAPI } from '../google-search-console/route';

// إعدادات Google Search Console
const GSC_CONFIG = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://celia-fashion.com'
};

/**
 * POST /api/google-search-console/submit-sitemap
 * إرسال sitemap إلى Google Search Console
 */
export async function POST(request: NextRequest) {
  try {
    const { sitemapUrl, accessToken } = await request.json();

    if (!sitemapUrl || !accessToken) {
      return new NextResponse(
        JSON.stringify({
          error: 'مطلوب sitemap URL و access token'
        }),
        {
          status: 400,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
    }

    const gsc = new GoogleSearchConsoleAPI(GSC_CONFIG.siteUrl);
    // تعيين access token
    (gsc as any).accessToken = accessToken;

    const result = await gsc.submitSitemap(sitemapUrl);

    return new NextResponse(
      JSON.stringify({
        message: 'تم إرسال sitemap بنجاح إلى Google Search Console',
        sitemapUrl,
        result
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

  } catch (error) {
    console.error('خطأ في إرسال sitemap:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في إرسال sitemap',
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
 * GET /api/google-search-console/submit-sitemap
 * جلب قائمة sitemaps المسجلة
 */
export async function GET(request: NextRequest) {
  try {
    const accessToken = request.headers.get('authorization')?.replace('Bearer ', '');

    if (!accessToken) {
      return new NextResponse(
        JSON.stringify({
          error: 'مطلوب access token'
        }),
        {
          status: 401,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
    }

    const gsc = new GoogleSearchConsoleAPI(GSC_CONFIG.siteUrl);
    // تعيين access token
    (gsc as any).accessToken = accessToken;

    const sitemaps = await gsc.getSitemaps();

    return new NextResponse(
      JSON.stringify({
        message: 'تم جلب قائمة sitemaps بنجاح',
        sitemaps
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

  } catch (error) {
    console.error('خطأ في جلب قائمة sitemaps:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في جلب قائمة sitemaps',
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