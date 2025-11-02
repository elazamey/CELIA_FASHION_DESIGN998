import { NextRequest, NextResponse } from 'next/server';
import { GoogleSearchConsoleAPI } from '../google-search-console/route';

// إعدادات Google Search Console
const GSC_CONFIG = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://celia-fashion.com'
};

/**
 * GET /api/google-search-console/analytics
 * جلب إحصائيات أداء الموقع من Google Search Console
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

    // قراءة المعاملات من URL
    const url = new URL(request.url);
    const startDate = url.searchParams.get('startDate') || getDateDaysAgo(30);
    const endDate = url.searchParams.get('endDate') || getDateDaysAgo(0);
    const dimensions = url.searchParams.get('dimensions')?.split(',') || ['page'];
    const rowLimit = parseInt(url.searchParams.get('rowLimit') || '100');

    const gsc = new GoogleSearchConsoleAPI(GSC_CONFIG.siteUrl);
    // تعيين access token
    (gsc as any).accessToken = accessToken;

    const analytics = await gsc.getSearchAnalytics(startDate, endDate, dimensions, rowLimit);

    // معالجة البيانات للتحليل
    const processedAnalytics = processAnalyticsData(analytics);

    return new NextResponse(
      JSON.stringify({
        message: 'تم جلب إحصائيات الأداء بنجاح',
        period: {
          startDate,
          endDate
        },
        analytics: processedAnalytics,
        rawData: analytics
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

  } catch (error) {
    console.error('خطأ في جلب إحصائيات الأداء:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في جلب إحصائيات الأداء',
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
 * POST /api/google-search-console/analytics
 * جلب إحصائيات متقدمة بأجسام مخصصة
 */
export async function POST(request: NextRequest) {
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

    const {
      startDate,
      endDate,
      dimensions = ['page'],
      rowLimit = 100,
      filters = [],
      dimensionsFilterGroups = []
    } = await request.json();

    const gsc = new GoogleSearchConsoleAPI(GSC_CONFIG.siteUrl);
    // تعيين access token
    (gsc as any).accessToken = accessToken;

    // إنشاء الطلب المتقدم
    const analytics = await getAdvancedAnalytics(
      gsc,
      startDate || getDateDaysAgo(30),
      endDate || getDateDaysAgo(0),
      dimensions,
      rowLimit,
      filters,
      dimensionsFilterGroups
    );

    return new NextResponse(
      JSON.stringify({
        message: 'تم جلب الإحصائيات المتقدمة بنجاح',
        analytics,
        query: {
          startDate: startDate || getDateDaysAgo(30),
          endDate: endDate || getDateDaysAgo(0),
          dimensions,
          rowLimit,
          filters,
          dimensionsFilterGroups
        }
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

  } catch (error) {
    console.error('خطأ في جلب الإحصائيات المتقدمة:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في جلب الإحصائيات المتقدمة',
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
 * جلب إحصائيات متقدمة
 */
async function getAdvancedAnalytics(
  gsc: GoogleSearchConsoleAPI,
  startDate: string,
  endDate: string,
  dimensions: string[],
  rowLimit: number,
  filters: any[],
  dimensionsFilterGroups: any[]
): Promise<any> {
  // استخدام API الأساسي مع المعاملات المتقدمة
  const basicAnalytics = await gsc.getSearchAnalytics(startDate, endDate, dimensions, rowLimit);

  // معالجة إضافية للبيانات
  return {
    ...basicAnalytics,
    filters,
    dimensionsFilterGroups,
    processedAt: new Date().toISOString()
  };
}

/**
 * معالجة بيانات التحليلات
 */
function processAnalyticsData(analytics: any) {
  if (!analytics.rows) {
    return {
      totalRows: 0,
      topPages: [],
      summary: {
        totalClicks: 0,
        totalImpressions: 0,
        avgCTR: 0,
        avgPosition: 0
      }
    };
  }

  const rows = analytics.rows;
  let totalClicks = 0;
  let totalImpressions = 0;
  let totalCTR = 0;
  let totalPosition = 0;

  // حساب المجاميع
  rows.forEach((row: any) => {
    totalClicks += row.clicks || 0;
    totalImpressions += row.impressions || 0;
    totalCTR += row.ctr || 0;
    totalPosition += row.position || 0;
  });

  const avgCTR = rows.length > 0 ? totalCTR / rows.length : 0;
  const avgPosition = rows.length > 0 ? totalPosition / rows.length : 0;

  // ترتيب الصفحات حسب عدد النقرات
  const topPages = rows
    .sort((a: any, b: any) => (b.clicks || 0) - (a.clicks || 0))
    .slice(0, 10)
    .map((row: any) => ({
      page: row.keys?.[0] || 'غير محدد',
      clicks: row.clicks || 0,
      impressions: row.impressions || 0,
      ctr: (row.ctr * 100).toFixed(2) + '%',
      position: row.position?.toFixed(1) || '0'
    }));

  return {
    totalRows: rows.length,
    topPages,
    summary: {
      totalClicks,
      totalImpressions,
      avgCTR: (avgCTR * 100).toFixed(2) + '%',
      avgPosition: avgPosition.toFixed(1)
    }
  };
}

/**
 * الحصول على تاريخ بطرح عدد معين من الأيام
 */
function getDateDaysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split('T')[0];
}