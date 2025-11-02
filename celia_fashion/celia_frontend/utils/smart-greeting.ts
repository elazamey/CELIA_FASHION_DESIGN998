/**
 * نظام الاستقبال الذكي
 * Smart Greeting System
 * يحدد نوع المستخدم ويعرض ترحيب مناسب
 */

import { UserProfile, AnalyticsUtils } from '@/models/user-behavior';
import { useUserTracking } from '@/lib/analytics/user-tracker';

export interface GreetingContext {
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
  userType: 'new' | 'returning' | 'loyal' | 'vip';
  userProfile: UserProfile | null;
  previousPage?: string;
  currentPage: string;
  deviceType: string;
  isFirstSession?: boolean;
}

export interface GreetingMessage {
  type: 'welcome' | 'welcome_back' | 'greeting' | 'personalized';
  title: string;
  message: string;
  cta?: string;
  ctaUrl?: string;
  personality: 'friendly' | 'professional' | 'casual' | 'premium';
  elements: {
    showUserName: boolean;
    showTimeOfDay: boolean;
    showRecommendations: boolean;
    showQuickActions: boolean;
    showPersonalizationScore: number;
  };
  customization: {
    colorScheme: string;
    icon: string;
    animation: boolean;
  };
}

export interface QuickAction {
  id: string;
  label: string;
  icon: string;
  url: string;
  priority: number;
  userType: ('new' | 'returning' | 'loyal' | 'vip')[];
}

export class SmartGreeting {
  private static instance: SmartGreeting;
  private userProfile: UserProfile | null = null;
  private currentSession: any = null;

  static getInstance(): SmartGreeting {
    if (!SmartGreeting.instance) {
      SmartGreeting.instance = new SmartGreeting();
    }
    return SmartGreeting.instance;
  }

  constructor() {
    this.initializeGreeting();
  }

  private initializeGreeting() {
    const { getUserProfile, getCurrentSession } = useUserTracking();
    
    try {
      this.userProfile = getUserProfile();
      this.currentSession = getCurrentSession();
    } catch (error) {
      console.warn('خطأ في تحميل بيانات المستخدم:', error);
    }
  }

  /**
   * إنشاء رسالة ترحيب ذكية بناءً على سياق المستخدم
   */
  generateGreeting(context: Partial<GreetingContext>): GreetingMessage {
    const fullContext: GreetingContext = {
      timeOfDay: this.getTimeOfDay(),
      userType: this.getUserType(),
      userProfile: this.userProfile,
      currentPage: context.currentPage || window.location.pathname,
      deviceType: this.getDeviceType(),
      isFirstSession: this.isFirstSession(),
      ...context
    };

    return this.buildGreetingMessage(fullContext);
  }

  /**
   * بناء رسالة الترحيب بناءً على نوع المستخدم
   */
  private buildGreetingMessage(context: GreetingContext): GreetingMessage {
    const { timeOfDay, userType, userProfile, currentPage } = context;

    // تحديد شخصية الترحيب بناءً على نوع المستخدم
    const personality = this.determinePersonality(userType);
    
    // تحديد العنوان والرسالة بناءً على نوع المستخدم
    const { title, message, cta, ctaUrl } = this.buildContent(userType, timeOfDay, userProfile, currentPage);

    // تحديد العناصر المرئية
    const elements = this.determineElements(userType, userProfile);

    // تحديد التخصيص
    const customization = this.determineCustomization(userType);

    return {
      type: this.getGreetingType(userType, context.isFirstSession),
      title,
      message,
      cta,
      ctaUrl,
      personality,
      elements,
      customization
    };
  }

  /**
   * تحديد نوع التحية بناءً على نوع المستخدم
   */
  private getGreetingType(userType: string, isFirstSession?: boolean): GreetingMessage['type'] {
    if (isFirstSession || userType === 'new') return 'welcome';
    if (userType === 'returning') return 'welcome_back';
    return 'greeting';
  }

  /**
   * تحديد شخصية الترحيب
   */
  private determinePersonality(userType: string): GreetingMessage['personality'] {
    switch (userType) {
      case 'vip':
        return 'premium';
      case 'loyal':
        return 'professional';
      case 'returning':
        return 'friendly';
      case 'new':
        return 'casual';
      default:
        return 'friendly';
    }
  }

  /**
   * بناء محتوى الترحيب
   */
  private buildContent(userType: string, timeOfDay: string, userProfile: UserProfile | null, currentPage: string) {
    const timeGreeting = this.getTimeGreeting(timeOfDay);
    const userName = userProfile ? this.getUserDisplayName(userProfile) : '';

    switch (userType) {
      case 'vip':
        return {
          title: `${timeGreeting} ${userName}`,
          message: 'مرحباً بك مرة أخرى! نحن متحمسون لخدمتك المميزة.',
          cta: 'عرض المنتجات المميزة',
          ctaUrl: '/products?featured=true'
        };

      case 'loyal':
        return {
          title: `${timeGreeting} ${userName}`,
          message: 'أهلاً وسهلاً! يسعدنا رؤيتك مرة أخرى.',
          cta: 'استكشف المجموعات الجديدة',
          ctaUrl: '/products?sort=newest'
        };

      case 'returning':
        return {
          title: timeGreeting,
          message: 'مرحباً بعودتك! نتمنى أن تجد ما تبحث عنه.',
          cta: 'ابدأ التسوق',
          ctaUrl: '/products'
        };

      case 'new':
      default:
        return {
          title: `${timeGreeting}!`,
          message: 'أهلاً بك في متجرنا! نحن سعداء بانضمامك إلينا.',
          cta: 'استكشف منتجاتنا',
          ctaUrl: '/products'
        };
    }
  }

  /**
   * تحديد عناصر الواجهة المرئية
   */
  private determineElements(userType: string, userProfile: UserProfile | null) {
    return {
      showUserName: userProfile !== null && userType !== 'new',
      showTimeOfDay: true,
      showRecommendations: userProfile !== null && userType !== 'new',
      showQuickActions: true,
      showPersonalizationScore: userProfile?.behavior.engagementScore || 0
    };
  }

  /**
   * تحديد التخصيص المرئي
   */
  private determineCustomization(userType: string): GreetingMessage['customization'] {
    const colorSchemes = {
      new: 'from-blue-500 to-blue-600',
      returning: 'from-green-500 to-green-600',
      loyal: 'from-purple-500 to-purple-600',
      vip: 'from-gold-500 to-yellow-600'
    };

    const icons = {
      new: '👋',
      returning: '👋',
      loyal: '🌟',
      vip: '💎'
    };

    return {
      colorScheme: colorSchemes[userType as keyof typeof colorSchemes] || colorSchemes.new,
      icon: icons[userType as keyof typeof icons] || icons.new,
      animation: true
    };
  }

  /**
   * تحديد رسالة الترحيب بناءً على الوقت
   */
  private getTimeGreeting(timeOfDay: string): string {
    switch (timeOfDay) {
      case 'morning':
        return 'صباح الخير';
      case 'afternoon':
        return 'مساء الخير';
      case 'evening':
        return 'مساء الخير';
      case 'night':
        return 'مساء الخير';
      default:
        return 'مرحباً';
    }
  }

  /**
   * الحصول على وقت اليوم الحالي
   */
  private getTimeOfDay(): 'morning' | 'afternoon' | 'evening' | 'night' {
    const hour = new Date().getHours();
    
    if (hour >= 5 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 22) return 'evening';
    return 'night';
  }

  /**
   * تحديد نوع المستخدم
   */
  private getUserType(): 'new' | 'returning' | 'loyal' | 'vip' {
    if (!this.userProfile) return 'new';
    return this.userProfile.userType;
  }

  /**
   * تحديد نوع الجهاز
   */
  private getDeviceType(): string {
    const userAgent = navigator.userAgent;
    if (/mobile/i.test(userAgent)) return 'mobile';
    if (/tablet/i.test(userAgent)) return 'tablet';
    return 'desktop';
  }

  /**
   * تحديد ما إذا كانت هذه الجلسة الأولى
   */
  private isFirstSession(): boolean {
    return !this.userProfile || this.userProfile.visitCount <= 1;
  }

  /**
   * الحصول على اسم المستخدم للعرض
   */
  private getUserDisplayName(userProfile: UserProfile): string {
    // في التطبيق الحقيقي، قد نحتاج لجلب الاسم من البيانات الشخصية
    return 'عزيزي العميل';
  }

  /**
   * إنشاء قائمة الإجراءات السريعة
   */
  generateQuickActions(userType: string): QuickAction[] {
    const actions: QuickAction[] = [
      {
        id: 'browse_products',
        label: 'تصفح المنتجات',
        icon: '🛍️',
        url: '/products',
        priority: 1,
        userType: ['new', 'returning', 'loyal', 'vip']
      },
      {
        id: 'search_products',
        label: 'البحث المتقدم',
        icon: '🔍',
        url: '/search',
        priority: 2,
        userType: ['new', 'returning', 'loyal', 'vip']
      }
    ];

    // إضافة إجراءات مخصصة بناءً على نوع المستخدم
    if (userType === 'vip' || userType === 'loyal') {
      actions.push({
        id: 'favorites',
        label: 'المفضلة',
        icon: '❤️',
        url: '/favorites',
        priority: 3,
        userType: ['loyal', 'vip']
      });
    }

    if (userType === 'vip') {
      actions.push({
        id: 'exclusive_offers',
        label: 'العروض الحصرية',
        icon: '🎯',
        url: '/offers/exclusive',
        priority: 1,
        userType: ['vip']
      });
    }

    return actions.filter(action => 
      action.userType.includes(userType as any)
    ).sort((a, b) => a.priority - b.priority);
  }

  /**
   * إنشاء محتوى مخصص بناءً على تفضيلات المستخدم
   */
  generatePersonalizedContent(userProfile: UserProfile): {
    recommendedCategories: string[];
    suggestedProducts: any[];
    personalizedOffers: any[];
  } {
    const { favoriteCategories, purchaseHistory } = userProfile;

    // الفئات المفضلة
    const recommendedCategories = favoriteCategories
      .slice(0, 3)
      .map(cat => cat.category);

    // المنتجات المقترحة بناءً على التفضيلات
    const suggestedProducts = this.generateProductSuggestions(favoriteCategories);

    // العروض المخصصة
    const personalizedOffers = this.generatePersonalizedOffers(userProfile);

    return {
      recommendedCategories,
      suggestedProducts,
      personalizedOffers
    };
  }

  /**
   * اقتراح منتجات بناءً على التفضيلات
   */
  private generateProductSuggestions(favoriteCategories: any[]): any[] {
    // هذه دالة مبسطة، في التطبيق الحقيقي سيتم جلب البيانات من API
    return favoriteCategories.slice(0, 3).map((category, index) => ({
      id: `suggested_${index}`,
      name: `منتج مميز من ${category.category}`,
      reason: `بناءً على اهتمامك بـ ${category.category}`,
      confidence: 0.8 - (index * 0.1),
      image: '/api/placeholder/300/300',
      price: 299,
      originalPrice: 399
    }));
  }

  /**
   * إنشاء عروض مخصصة
   */
  private generatePersonalizedOffers(userProfile: UserProfile): any[] {
    const offers = [];

    // عرض بناءً على عدد الزيارات
    if (userProfile.visitCount >= 5) {
      offers.push({
        type: 'loyalty_discount',
        title: 'خصم الولاء',
        description: `احصل على خصم 10% كتقدير لزيارتك ${userProfile.visitCount} مرة`,
        discount: 10,
        code: `LOYAL${userProfile.visitCount}`
      });
    }

    // عرض بناءً على وقت التصفح
    if (userProfile.behavior.totalTimeSpent > 3600000) { // أكثر من ساعة
      offers.push({
        type: 'engagement_reward',
        title: 'مكافأة المشاركة',
        description: 'شكراً لك على قضاء وقت معنا! خصم 5% على مشترياتك التالية',
        discount: 5,
        code: 'ENGAGED'
      });
    }

    return offers;
  }

  /**
   * تحليل شرائح المستخدمين وإنشاء رسائل مخصصة
   */
  analyzeUserSegments(): {
    segmentName: string;
    greetingStrategy: string;
    personalizationLevel: number;
    recommendedActions: string[];
  } {
    if (!this.userProfile) {
      return {
        segmentName: 'زائر جديد',
        greetingStrategy: 'welcome_friendly',
        personalizationLevel: 0,
        recommendedActions: ['استكشاف المنتجات', 'التسجيل', 'عرض المنتجات المميزة']
      };
    }

    const { userType, behavior } = this.userProfile;

    switch (userType) {
      case 'vip':
        return {
          segmentName: 'عميل مميز',
          greetingStrategy: 'premium_exclusive',
          personalizationLevel: 95,
          recommendedActions: [
            'عرض المنتجات الحصرية',
            'استشارات أسلوب الموضة',
            'عروض خاصة بالعملاء المميزين'
          ]
        };

      case 'loyal':
        return {
          segmentName: 'عميل مخلص',
          greetingStrategy: 'personalized_warm',
          personalizationLevel: 75,
          recommendedActions: [
            'المنتجات الجديدة',
            'العروض الموسمية',
            'قائمة الرغبات'
          ]
        };

      case 'returning':
        return {
          segmentName: 'عميل عائد',
          greetingStrategy: 'welcoming_return',
          personalizationLevel: 50,
          recommendedActions: [
            'استكمال التسوق',
            'عرض المنتجات الشائعة',
            'المساعدة في البحث'
          ]
        };

      default:
        return {
          segmentName: 'زائر جديد',
          greetingStrategy: 'friendly_introduction',
          personalizationLevel: 25,
          recommendedActions: [
            'استكشاف المنتجات',
            'البحث عن المنتجات',
            'إنشاء حساب'
          ]
        };
    }
  }
}

// تصدير instance وحيد
export const smartGreeting = SmartGreeting.getInstance();

// Hook للتكامل مع React
export const useSmartGreeting = () => {
  const { getUserProfile, getCurrentSession } = useUserTracking();

  const generateGreeting = (context: Partial<GreetingContext>) => {
    return smartGreeting.generateGreeting(context);
  };

  const getQuickActions = () => {
    const profile = getUserProfile();
    const userType = profile?.userType || 'new';
    return smartGreeting.generateQuickActions(userType);
  };

  const getPersonalizedContent = () => {
    const profile = getUserProfile();
    if (!profile) return null;
    return smartGreeting.generatePersonalizedContent(profile);
  };

  const getUserSegments = () => {
    return smartGreeting.analyzeUserSegments();
  };

  return {
    generateGreeting,
    getQuickActions,
    getPersonalizedContent,
    getUserSegments
  };
};