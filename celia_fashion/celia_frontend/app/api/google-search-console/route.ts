import { NextRequest, NextResponse } from 'next/server';

// إعدادات Google Search Console
const GSC_CONFIG = {
  clientId: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://celia-fashion.com',
  redirectUri: process.env.GOOGLE_REDIRECT_URI || 'https://celia-fashion.com/api/google-search-console/callback'
};

/**
 * واجهة Google Search Console API
 */
export class GoogleSearchConsoleAPI {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private siteUrl: string;

  constructor(siteUrl: string) {
    this.siteUrl = siteUrl;
  }

  /**
   * إعداد المصادقة مع Google
   */
  getAuthUrl(): string {
    const params = new URLSearchParams({
      client_id: GSC_CONFIG.clientId!,
      redirect_uri: GSC_CONFIG.redirectUri!,
      response_type: 'code',
      scope: 'https://www.googleapis.com/auth/webmasters.readonly https://www.googleapis.com/auth/webmasters',
      access_type: 'offline',
      prompt: 'consent'
    });

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  /**
   * تبادل الكود بـ access token
   */
  async exchangeCodeForTokens(code: string): Promise<any> {
    try {
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: GSC_CONFIG.clientId!,
          client_secret: GSC_CONFIG.clientSecret!,
          code: code,
          grant_type: 'authorization_code',
          redirect_uri: GSC_CONFIG.redirectUri!,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      this.accessToken = data.access_token;
      this.refreshToken = data.refresh_token;

      return data;
    } catch (error) {
      console.error('خطأ في تبادل الكود:', error);
      throw error;
    }
  }

  /**
   * تحديث access token
   */
  async refreshAccessToken(): Promise<string> {
    if (!this.refreshToken) {
      throw new Error('لا يوجد refresh token');
    }

    try {
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: GSC_CONFIG.clientId!,
          client_secret: GSC_CONFIG.clientSecret!,
          refresh_token: this.refreshToken,
          grant_type: 'refresh_token',
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      this.accessToken = data.access_token;

      return data.access_token;
    } catch (error) {
      console.error('خطأ في تحديث access token:', error);
      throw error;
    }
  }

  /**
   * التحقق من صحة access token
   */
  private async ensureValidToken(): Promise<void> {
    if (!this.accessToken) {
      throw new Error('لا يوجد access token');
    }

    // يمكن إضافة منطق التحقق من صحة التوكن هنا
  }

  /**
   * جلب قائمة المواقع المسجلة
   */
  async getSites(): Promise<any> {
    await this.ensureValidToken();

    try {
      const response = await fetch(
        `https://www.googleapis.com/webmasters/v3/sites`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('خطأ في جلب المواقع:', error);
      throw error;
    }
  }

  /**
   * جلب إحصائيات أداء الموقع
   */
  async getSearchAnalytics(
    startDate: string,
    endDate: string,
    dimensions: string[] = ['page'],
    rowLimit: number = 100
  ): Promise<any> {
    await this.ensureValidToken();

    try {
      const response = await fetch(
        `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(this.siteUrl)}/searchAnalytics/query`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            startDate,
            endDate,
            dimensions,
            rowLimit,
            startRow: 0
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('خطأ في جلب إحصائيات الأداء:', error);
      throw error;
    }
  }

  /**
   * جلب sitemap URLs المسجلة
   */
  async getSitemaps(): Promise<any> {
    await this.ensureValidToken();

    try {
      const response = await fetch(
        `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(this.siteUrl)}/sitemaps`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('خطأ في جلب sitemap URLs:', error);
      throw error;
    }
  }

  /**
   * إضافة sitemap URL جديد
   */
  async submitSitemap(sitemapUrl: string): Promise<any> {
    await this.ensureValidToken();

    try {
      const response = await fetch(
        `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(this.siteUrl)}/sitemaps/${encodeURIComponent(sitemapUrl)}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            uploadUrl: sitemapUrl
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('خطأ في إضافة sitemap:', error);
      throw error;
    }
  }

  /**
   * حذف sitemap URL
   */
  async deleteSitemap(sitemapUrl: string): Promise<any> {
    await this.ensureValidToken();

    try {
      const response = await fetch(
        `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(this.siteUrl)}/sitemaps/${encodeURIComponent(sitemapUrl)}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return { success: true };
    } catch (error) {
      console.error('خطأ في حذف sitemap:', error);
      throw error;
    }
  }

  /**
   * جلب أخطاء الفهرسة
   */
  async getUrlInspection(url: string): Promise<any> {
    await this.ensureValidToken();

    try {
      const response = await fetch(
        `https://searchconsole.googleapis.com/v1/urlInspection/index/inspect`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            inspectionUrl: url,
            siteUrl: this.siteUrl
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('خطأ في فحص URL:', error);
      throw error;
    }
  }
}

/**
 * GET /api/google-search-console/auth
 * الحصول على رابط المصادقة
 */
export async function GET(request: NextRequest) {
  try {
    const gsc = new GoogleSearchConsoleAPI(GSC_CONFIG.siteUrl);
    const authUrl = gsc.getAuthUrl();

    return new NextResponse(
      JSON.stringify({
        authUrl,
        message: 'انقر على الرابط للمصادقة مع Google Search Console'
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
  } catch (error) {
    console.error('خطأ في إنشاء رابط المصادقة:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في إنشاء رابط المصادقة',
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
 * POST /api/google-search-console/auth
 * معالجة تبادل tokens
 */
export async function POST(request: NextRequest) {
  try {
    const { code } = await request.json();

    if (!code) {
      return new NextResponse(
        JSON.stringify({
          error: 'مطلوب authorization code'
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
    const tokens = await gsc.exchangeCodeForTokens(code);

    // حفظ tokens في قاعدة البيانات أو session (يجب تنفيذ ذلك)
    // await saveTokens(tokens);

    return new NextResponse(
      JSON.stringify({
        message: 'تم المصادقة بنجاح مع Google Search Console',
        tokens: {
          accessToken: tokens.access_token,
          expiresIn: tokens.expires_in,
          // لا نرسل refresh token للعميل في الإنتاج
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
    console.error('خطأ في معالجة المصادقة:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في معالجة المصادقة',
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