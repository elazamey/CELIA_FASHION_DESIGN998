/**
 * نظام تتبع سلوك المستخدمين
 * نظام User Awareness و Behavior Tracking
 */

import { UserProfile, UserBehavior, PageView, SessionData } from '@/models/user-behavior';

export interface AnalyticsEvent {
  type: 'page_view' | 'user_action' | 'product_view' | 'purchase' | 'time_spent';
  timestamp: number;
  data: any;
  userId?: string;
  sessionId: string;
}

export class UserTracker {
  private static instance: UserTracker;
  private currentSession: SessionData | null = null;
  private eventQueue: AnalyticsEvent[] = [];
  private isTracking = false;
  private pageStartTime = 0;
  private observer: PerformanceObserver | null = null;
  private readonly BATCH_SIZE = 10;
  private readonly FLUSH_INTERVAL = 30000; // 30 ثانية

  static getInstance(): UserTracker {
    if (!UserTracker.instance) {
      UserTracker.instance = new UserTracker();
    }
    return UserTracker.instance;
  }

  constructor() {
    this.initializeTracking();
    this.startBatchProcessor();
  }

  private initializeTracking() {
    // إنشاء جلسة جديدة أو استعادة الجلسة الحالية
    this.initializeSession();
    
    // تسجيل استماع للتغييرات في الصفحة
    this.setupNavigationTracking();
    
    // تتبع النقرات والتفاعلات
    this.setupInteractionTracking();
    
    // تتبع وقت التصفح
    this.setupTimeTracking();
    
    // تتبع المنتجات المفضلة والمشاهدة
    this.setupProductTracking();
  }

  private initializeSession() {
    const existingSessionId = sessionStorage.getItem('sessionId');
    const sessionStartTime = Date.now();
    
    if (existingSessionId) {
      this.currentSession = this.loadSession(existingSessionId);
    } else {
      const sessionId = this.generateSessionId();
      this.currentSession = {
        id: sessionId,
        startTime: sessionStartTime,
        lastActivity: sessionStartTime,
        pageViews: [],
        totalTime: 0,
        deviceInfo: this.getDeviceInfo(),
        userAgent: navigator.userAgent,
        referrer: document.referrer,
        userId: localStorage.getItem('userId') || undefined
      };
      
      sessionStorage.setItem('sessionId', sessionId);
    }
  }

  private loadSession(sessionId: string): SessionData {
    const sessionData = sessionStorage.getItem(`session_${sessionId}`);
    if (sessionData) {
      return JSON.parse(sessionData);
    }
    throw new Error('Session not found');
  }

  private saveSession(session: SessionData) {
    sessionStorage.setItem(`session_${session.id}`, JSON.stringify(session));
    localStorage.setItem('userId', session.userId || '');
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private getDeviceInfo() {
    const userAgent = navigator.userAgent;
    const screen = window.screen;
    
    return {
      screenResolution: `${screen.width}x${screen.height}`,
      viewportSize: `${window.innerWidth}x${window.innerHeight}`,
      deviceType: this.detectDeviceType(userAgent),
      browser: this.detectBrowser(userAgent),
      platform: navigator.platform,
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    };
  }

  private detectDeviceType(userAgent: string): string {
    if (/tablet|ipad|playbook|silk/i.test(userAgent)) return 'tablet';
    if (/mobile|iphone|ipod|android|blackberry|opera|mini|windows\sce|palm|smartphone|iemobile/i.test(userAgent)) return 'mobile';
    return 'desktop';
  }

  private detectBrowser(userAgent: string): string {
    if (userAgent.includes('Chrome')) return 'Chrome';
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Safari')) return 'Safari';
    if (userAgent.includes('Edge')) return 'Edge';
    return 'Unknown';
  }

  private setupNavigationTracking() {
    // تتبع تغيير الصفحات
    const trackPageView = (url: string, title: string) => {
      if (this.pageStartTime > 0) {
        this.trackTimeSpent(url, this.pageStartTime);
      }
      this.pageStartTime = Date.now();

      const pageView: PageView = {
        url,
        title,
        timestamp: Date.now(),
        timeSpent: 0,
        exitPoint: false
      };

      this.addEvent({
        type: 'page_view',
        timestamp: Date.now(),
        data: pageView,
        sessionId: this.currentSession!.id
      });
    };

    // تتبع تحميل الصفحة الحالية
    trackPageView(window.location.href, document.title);

    // تتبع تغيير الصفحة (SPA)
    window.addEventListener('popstate', () => {
      trackPageView(window.location.href, document.title);
    });

    // تتبع النقر على الروابط الداخلية
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      const link = target.closest('a[href]') as HTMLAnchorElement;
      
      if (link && link.href.includes(window.location.hostname)) {
        event.preventDefault();
        history.pushState({}, '', link.href);
        trackPageView(link.href, document.title);
      }
    });
  }

  private setupInteractionTracking() {
    // تتبع النقرات
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      this.addEvent({
        type: 'user_action',
        timestamp: Date.now(),
        data: {
          action: 'click',
          element: target.tagName,
          className: target.className,
          text: target.textContent?.slice(0, 100)
        },
        sessionId: this.currentSession!.id
      });
    });

    // تتبع التمرير
    let scrollTimeout: NodeJS.Timeout;
    document.addEventListener('scroll', () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        const scrollPercent = Math.round(
          (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100
        );
        
        this.addEvent({
          type: 'user_action',
          timestamp: Date.now(),
          data: {
            action: 'scroll',
            scrollPercent,
            viewportHeight: window.innerHeight,
            documentHeight: document.body.scrollHeight
          },
          sessionId: this.currentSession!.id
        });
      }, 500);
    });

    // تتبع التركيز على العناصر
    document.addEventListener('focus', (event) => {
      const target = event.target as HTMLElement;
      this.addEvent({
        type: 'user_action',
        timestamp: Date.now(),
        data: {
          action: 'focus',
          element: target.tagName,
          className: target.className
        },
        sessionId: this.currentSession!.id
      });
    }, true);
  }

  private setupTimeTracking() {
    // تتبع وقت التصفح للصفحة
    this.pageStartTime = Date.now();

    // تحديث آخر نشاط
    const updateLastActivity = () => {
      if (this.currentSession) {
        this.currentSession.lastActivity = Date.now();
        this.saveSession(this.currentSession);
      }
    };

    // تحديث النشاط عند تفاعل المستخدم
    ['click', 'keypress', 'scroll', 'mousemove'].forEach(event => {
      document.addEventListener(event, updateLastActivity, { passive: true });
    });
  }

  private setupProductTracking() {
    // تتبع عرض المنتجات
    const observeProductViews = () => {
      const productElements = document.querySelectorAll('[data-product-id]');
      
      const productObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const productElement = entry.target as HTMLElement;
            const productId = productElement.dataset.productId;
            
            this.trackProductView(productId);
          }
        });
      }, { threshold: 0.5 });

      productElements.forEach(element => {
        productObserver.observe(element);
      });
    };

    // تشغيل المراقب بعد تحميل الصفحة
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', observeProductViews);
    } else {
      observeProductViews();
    }
  }

  trackProductView(productId: string | null) {
    if (!productId) return;

    this.addEvent({
      type: 'product_view',
      timestamp: Date.now(),
      data: {
        productId,
        viewTime: Date.now(),
        viewport: `${window.innerWidth}x${window.innerHeight}`
      },
      sessionId: this.currentSession!.id
    });
  }

  trackFavoriteProduct(productId: string) {
    this.addEvent({
      type: 'user_action',
      timestamp: Date.now(),
      data: {
        action: 'favorite_product',
        productId
      },
      sessionId: this.currentSession!.id
    });
  }

  trackPurchase(productId: string, amount: number) {
    this.addEvent({
      type: 'purchase',
      timestamp: Date.now(),
      data: {
        productId,
        amount,
        currency: 'SAR'
      },
      sessionId: this.currentSession!.id
    });
  }

  private trackTimeSpent(url: string, startTime: number) {
    const timeSpent = Date.now() - startTime;
    
    this.addEvent({
      type: 'time_spent',
      timestamp: Date.now(),
      data: {
        url,
        timeSpent
      },
      sessionId: this.currentSession!.id
    });
  }

  private addEvent(event: AnalyticsEvent) {
    this.eventQueue.push(event);
    
    // إضافة الحدث للجلسة الحالية
    if (this.currentSession && event.type === 'page_view') {
      this.currentSession.pageViews.push(event.data as PageView);
      this.currentSession.totalTime += (event.data as PageView).timeSpent || 0;
      this.saveSession(this.currentSession);
    }

    // إرسال الدفعة إذا وصلنا للحد الأقصى
    if (this.eventQueue.length >= this.BATCH_SIZE) {
      this.flushEvents();
    }
  }

  private flushEvents() {
    if (this.eventQueue.length === 0) return;

    const events = [...this.eventQueue];
    this.eventQueue = [];

    // إرسال البيانات للخادم
    this.sendEventsToServer(events);
  }

  private sendEventsToServer(events: AnalyticsEvent[]) {
    // في التطبيق الحقيقي، سيتم إرسال البيانات لـ API
    console.log('📊 إرسال بيانات التحليلات:', events);
    
    // محاكاة إرسال البيانات
    fetch('/api/analytics/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ events })
    }).catch(error => {
      console.error('❌ خطأ في إرسال بيانات التحليلات:', error);
      // إعادة الأحداث للدائمة عند الفشل
      this.eventQueue.unshift(...events);
    });
  }

  private startBatchProcessor() {
    setInterval(() => {
      this.flushEvents();
    }, this.FLUSH_INTERVAL);

    // إرسال البيانات عند إغلاق الصفحة
    window.addEventListener('beforeunload', () => {
      this.flushEvents();
    });
  }

  // واجهة برمجية عامة
  trackCustomEvent(type: string, data: any) {
    this.addEvent({
      type: 'user_action' as any,
      timestamp: Date.now(),
      data: { custom: true, type, ...data },
      sessionId: this.currentSession!.id
    });
  }

  getCurrentSession(): SessionData | null {
    return this.currentSession;
  }

  getUserProfile(): UserProfile {
    // تحليل بيانات المستخدم من الجلسة والتفاعلات
    const sessions = this.getAllUserSessions();
    const behavior = this.analyzeUserBehavior(sessions);
    
    return {
      id: this.currentSession?.userId || 'anonymous',
      firstVisit: sessions.length > 0 ? Math.min(...sessions.map(s => s.startTime)) : Date.now(),
      lastVisit: this.currentSession?.lastActivity || Date.now(),
      visitCount: sessions.length,
      averageSessionDuration: this.calculateAverageSessionDuration(sessions),
      totalTimeSpent: sessions.reduce((total, session) => total + session.totalTime, 0),
      preferredDevice: this.getPreferredDevice(sessions),
      favoriteCategories: behavior.favoriteCategories,
      purchaseHistory: behavior.purchaseHistory,
      engagementScore: behavior.engagementScore,
      userType: this.determineUserType(behavior),
      behavior
    };
  }

  private getAllUserSessions(): SessionData[] {
    const sessions: SessionData[] = [];
    const userId = this.currentSession?.userId || 'anonymous';
    
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key?.startsWith('session_')) {
        try {
          const session = JSON.parse(sessionStorage.getItem(key) || '');
          sessions.push(session);
        } catch (error) {
          console.error('خطأ في قراءة الجلسة:', error);
        }
      }
    }
    
    return sessions;
  }

  private analyzeUserBehavior(sessions: SessionData[]): UserBehavior {
    const allPages = sessions.flatMap(s => s.pageViews);
    const categories = new Map<string, number>();
    let totalViews = 0;
    let totalTime = 0;

    allPages.forEach(page => {
      totalViews++;
      totalTime += page.timeSpent;
      
      // تحديد فئة الصفحة
      const category = this.extractCategoryFromUrl(page.url);
      if (category) {
        categories.set(category, (categories.get(category) || 0) + 1);
      }
    });

    const favoriteCategories = Array.from(categories.entries())
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([category, count]) => ({ category, count }));

    const engagementScore = this.calculateEngagementScore(sessions);

    return {
      totalSessions: sessions.length,
      totalPageViews: totalViews,
      totalTimeSpent: totalTime,
      averageTimePerPage: totalViews > 0 ? totalTime / totalViews : 0,
      bounceRate: this.calculateBounceRate(sessions),
      favoriteCategories,
      navigationPatterns: this.analyzeNavigationPatterns(allPages),
      engagementScore,
      devicePreference: this.getPreferredDevice(sessions)
    };
  }

  private extractCategoryFromUrl(url: string): string | null {
    const path = new URL(url).pathname;
    
    if (path.includes('/products/')) return 'products';
    if (path.includes('/articles/')) return 'articles';
    if (path.includes('/category/')) return 'categories';
    if (path.includes('/cart')) return 'shopping_cart';
    if (path.includes('/checkout')) return 'checkout';
    if (path === '/' || path.includes('/home')) return 'home';
    
    return null;
  }

  private calculateEngagementScore(sessions: SessionData[]): number {
    if (sessions.length === 0) return 0;
    
    let score = 0;
    const now = Date.now();
    
    sessions.forEach(session => {
      // نقاط للوقت المقضي
      score += Math.min(session.totalTime / (1000 * 60 * 5), 10); // 5 دقائق = 10 نقاط
      
      // نقاط لعدد الصفحات المزارة
      score += Math.min(session.pageViews.length * 2, 20); // 10 صفحات = 20 نقطة
      
      // نقاط للانخفاض (عدد أقل من صفحتين = انخفاض)
      if (session.pageViews.length < 2) score -= 5;
      
      // نقاط للعودة خلال آخر 7 أيام
      const daysSinceLastVisit = (now - session.lastActivity) / (1000 * 60 * 60 * 24);
      if (daysSinceLastVisit <= 7) score += 5;
    });
    
    return Math.max(0, Math.min(100, score));
  }

  private calculateAverageSessionDuration(sessions: SessionData[]): number {
    if (sessions.length === 0) return 0;
    const totalDuration = sessions.reduce((sum, session) => sum + session.totalTime, 0);
    return totalDuration / sessions.length;
  }

  private getPreferredDevice(sessions: SessionData[]): string {
    const devices = new Map<string, number>();
    
    sessions.forEach(session => {
      const device = session.deviceInfo.deviceType;
      devices.set(device, (devices.get(device) || 0) + 1);
    });
    
    return Array.from(devices.entries())
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'unknown';
  }

  private calculateBounceRate(sessions: SessionData[]): number {
    const bouncedSessions = sessions.filter(session => session.pageViews.length === 1).length;
    return sessions.length > 0 ? (bouncedSessions / sessions.length) * 100 : 0;
  }

  private analyzeNavigationPatterns(pageViews: PageView[]) {
    const patterns: string[] = [];
    
    for (let i = 0; i < pageViews.length - 1; i++) {
      const current = pageViews[i];
      const next = pageViews[i + 1];
      
      const currentPath = new URL(current.url).pathname;
      const nextPath = new URL(next.url).pathname;
      
      patterns.push(`${currentPath} -> ${nextPath}`);
    }
    
    return patterns;
  }

  private determineUserType(behavior: UserBehavior): 'new' | 'returning' | 'loyal' | 'vip' {
    if (behavior.totalSessions === 1) return 'new';
    if (behavior.totalSessions <= 3) return 'returning';
    if (behavior.engagementScore >= 80 && behavior.totalSessions >= 10) return 'vip';
    return 'loyal';
  }

  // تنظيف البيانات القديمة
  cleanupOldData() {
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
    
    // حذف الجلسات القديمة
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const key = sessionStorage.key(i);
      if (key?.startsWith('session_')) {
        try {
          const session = JSON.parse(sessionStorage.getItem(key) || '');
          if (session.startTime < thirtyDaysAgo) {
            sessionStorage.removeItem(key);
          }
        } catch (error) {
          console.error('خطأ في تنظيف البيانات:', error);
          sessionStorage.removeItem(key);
        }
      }
    }
  }
}

// تصدير instance وحيد للاستخدام في التطبيق
export const userTracker = UserTracker.getInstance();

// Hook للتكامل مع React
export const useUserTracking = () => {
  return {
    trackCustomEvent: userTracker.trackCustomEvent.bind(userTracker),
    trackProductView: userTracker.trackProductView.bind(userTracker),
    trackFavoriteProduct: userTracker.trackFavoriteProduct.bind(userTracker),
    trackPurchase: userTracker.trackPurchase.bind(userTracker),
    getCurrentSession: userTracker.getCurrentSession.bind(userTracker),
    getUserProfile: userTracker.getUserProfile.bind(userTracker)
  };
};