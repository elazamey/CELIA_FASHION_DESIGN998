/**
 * مكون الترحيب الذكي
 * Smart Welcome Component
 * يعرض ترحيب مخصص بناءً على نوع المستخدم وسلوكه
 */

import React, { useState, useEffect } from 'react';
import { GreetingMessage, QuickAction, PersonalizedContent } from '@/models/user-behavior';
import { useSmartGreeting } from '@/utils/smart-greeting';
import { useUserTracking } from '@/lib/analytics/user-tracker';
import { AnalyticsUtils } from '@/models/user-behavior';

// أنواع الحالات
interface SmartWelcomeState {
  greeting: GreetingMessage | null;
  quickActions: QuickAction[];
  personalizedContent: PersonalizedContent | null;
  isLoading: boolean;
  showPersonalized: boolean;
  animationPhase: 'entering' | 'visible' | 'exiting';
}

interface SmartWelcomeProps {
  variant?: 'banner' | 'modal' | 'inline' | 'sidebar';
  showPersonalizedContent?: boolean;
  showQuickActions?: boolean;
  autoHide?: boolean;
  autoHideDelay?: number;
  customGreeting?: Partial<GreetingMessage>;
  onActionClick?: (actionId: string, action: QuickAction) => void;
  onClose?: () => void;
}

const SmartWelcome: React.FC<SmartWelcomeProps> = ({
  variant = 'banner',
  showPersonalizedContent = true,
  showQuickActions = true,
  autoHide = false,
  autoHideDelay = 10000,
  customGreeting,
  onActionClick,
  onClose
}) => {
  const [state, setState] = useState<SmartWelcomeState>({
    greeting: null,
    quickActions: [],
    personalizedContent: null,
    isLoading: true,
    showPersonalized: false,
    animationPhase: 'entering'
  });

  const { generateGreeting, getQuickActions, getPersonalizedContent } = useSmartGreeting();
  const { trackCustomEvent, getUserProfile } = useUserTracking();

  useEffect(() => {
    initializeWelcome();
  }, []);

  useEffect(() => {
    if (autoHide && state.animationPhase === 'visible') {
      const timer = setTimeout(() => {
        handleClose();
      }, autoHideDelay);
      return () => clearTimeout(timer);
    }
  }, [state.animationPhase, autoHide]);

  const initializeWelcome = async () => {
    try {
      // تتبع حدث عرض الترحيب
      trackCustomEvent('smart_welcome_display', {
        variant,
        timestamp: Date.now()
      });

      // إنشاء الترحيب
      const userProfile = getUserProfile();
      const context = {
        userProfile,
        currentPage: window.location.pathname,
        deviceType: navigator.userAgent.includes('Mobile') ? 'mobile' : 'desktop',
        isFirstSession: userProfile?.visitCount === 1
      };

      let greeting = generateGreeting(context);
      
      // دمج الترحيب المخصص
      if (customGreeting) {
        greeting = { ...greeting, ...customGreeting };
      }

      // الحصول على الإجراءات السريعة
      const quickActions = showQuickActions ? getQuickActions() : [];

      // الحصول على المحتوى المخصص
      let personalizedContent = null;
      if (showPersonalizedContent && userProfile) {
        personalizedContent = getPersonalizedContent();
      }

      setState(prev => ({
        ...prev,
        greeting,
        quickActions,
        personalizedContent,
        isLoading: false,
        showPersonalized: !!personalizedContent
      }));

      // تشغيل الرسوم المتحركة
      setTimeout(() => {
        setState(prev => ({ ...prev, animationPhase: 'visible' }));
      }, 100);

    } catch (error) {
      console.error('خطأ في تهيئة الترحيب:', error);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const handleActionClick = (action: QuickAction) => {
    trackCustomEvent('quick_action_click', {
      actionId: action.id,
      actionLabel: action.label,
      variant
    });

    onActionClick?.(action.id, action);
    
    // التنقل للرابط
    if (action.url) {
      window.location.href = action.url;
    }
  };

  const handleClose = () => {
    trackCustomEvent('smart_welcome_close', {
      variant,
      animationPhase: state.animationPhase
    });

    setState(prev => ({ ...prev, animationPhase: 'exiting' }));
    
    setTimeout(() => {
      onClose?.();
    }, 300);
  };

  const renderGreetingHeader = () => {
    if (!state.greeting) return null;

    const { title, message, icon, colorScheme } = state.greeting.customization;
    
    return (
      <div className={`bg-gradient-to-r ${colorScheme} text-white p-6 rounded-t-lg`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 space-x-reverse">
            <span className="text-3xl animate-bounce">{icon}</span>
            <div>
              <h2 className="text-2xl font-bold">{title}</h2>
              <p className="text-white/90 mt-1">{message}</p>
            </div>
          </div>
          
          <button
            onClick={handleClose}
            className="text-white/80 hover:text-white transition-colors p-2 rounded-full hover:bg-white/20"
            aria-label="إغلاق"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    );
  };

  const renderQuickActions = () => {
    if (!showQuickActions || state.quickActions.length === 0) return null;

    return (
      <div className="p-4 bg-gray-50">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">إجراءات سريعة</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {state.quickActions.map((action) => (
            <button
              key={action.id}
              onClick={() => handleActionClick(action)}
              className="flex flex-col items-center p-3 bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105 border border-gray-200"
            >
              <span className="text-2xl mb-2">{action.icon}</span>
              <span className="text-sm font-medium text-gray-700 text-center">{action.label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  };

  const renderPersonalizedContent = () => {
    if (!showPersonalizedContent || !state.personalizedContent || !state.showPersonalized) return null;

    const { recommendedCategories, suggestedProducts, personalizedOffers } = state.personalizedContent;

    return (
      <div className="p-4 border-t border-gray-200">
        <div className="space-y-4">
          {/* الفئات المقترحة */}
          {recommendedCategories && recommendedCategories.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">الفئات التي قد تعجبك</h3>
              <div className="flex flex-wrap gap-2">
                {recommendedCategories.map((category, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                  >
                    {category}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* العروض المخصصة */}
          {personalizedOffers && personalizedOffers.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">عروض مخصصة لك</h3>
              <div className="space-y-2">
                {personalizedOffers.map((offer, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div>
                      <h4 className="font-medium text-green-800">{offer.title}</h4>
                      <p className="text-sm text-green-600">{offer.description}</p>
                    </div>
                    <span className="px-3 py-1 bg-green-600 text-white rounded-full text-sm font-bold">
                      -{offer.discount}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    if (state.isLoading) {
      return (
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="mr-3 text-gray-600">جاري التحميل...</span>
        </div>
      );
    }

    if (!state.greeting) {
      return (
        <div className="text-center p-8 text-gray-500">
          <p>لا يمكن عرض الترحيب في الوقت الحالي</p>
        </div>
      );
    }

    return (
      <>
        {renderGreetingHeader()}
        {renderQuickActions()}
        {renderPersonalizedContent()}
      </>
    );
  };

  // التصميم بناءً على نوع الترحيب
  const getContainerClasses = () => {
    const baseClasses = "bg-white rounded-lg shadow-xl border overflow-hidden";
    
    switch (variant) {
      case 'banner':
        return `${baseClasses} w-full max-w-4xl mx-auto`;
      case 'modal':
        return `${baseClasses} w-full max-w-md mx-4`;
      case 'inline':
        return `${baseClasses} w-full`;
      case 'sidebar':
        return `${baseClasses} w-full mb-4`;
      default:
        return baseClasses;
    }
  };

  const getAnimationClasses = () => {
    switch (state.animationPhase) {
      case 'entering':
        return 'transform scale-95 opacity-0 transition-all duration-300';
      case 'visible':
        return 'transform scale-100 opacity-100 transition-all duration-300';
      case 'exiting':
        return 'transform scale-95 opacity-0 transition-all duration-300';
      default:
        return '';
    }
  };

  // تصميم modal overlay
  if (variant === 'modal') {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className={`${getContainerClasses()} ${getAnimationClasses()}`}>
          {renderContent()}
        </div>
      </div>
    );
  }

  // تصميم banner في أعلى الصفحة
  if (variant === 'banner') {
    return (
      <div className="w-full mb-6">
        <div className={`${getContainerClasses()} ${getAnimationClasses()}`}>
          {renderContent()}
        </div>
      </div>
    );
  }

  // تصميم inline أو sidebar
  return (
    <div className={`${getContainerClasses()} ${getAnimationClasses()}`}>
      {renderContent()}
    </div>
  );
};

// مكون مصغر للعرض السريع
export const QuickGreeting: React.FC<{
  variant?: 'inline' | 'sidebar';
  onClose?: () => void;
}> = ({ variant = 'inline', onClose }) => {
  const [greeting, setGreeting] = useState<GreetingMessage | null>(null);
  const { generateGreeting } = useSmartGreeting();

  useEffect(() => {
    const welcomeGreeting = generateGreeting({
      currentPage: window.location.pathname
    });
    setGreeting(welcomeGreeting);
  }, []);

  if (!greeting) return null;

  return (
    <div className={`bg-gradient-to-r ${greeting.customization.colorScheme} text-white p-4 rounded-lg shadow-md ${variant === 'sidebar' ? 'mb-4' : ''}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3 space-x-reverse">
          <span className="text-2xl">{greeting.customization.icon}</span>
          <div>
            <h3 className="font-bold text-lg">{greeting.title}</h3>
            <p className="text-white/90 text-sm">{greeting.message}</p>
          </div>
        </div>
        
        {onClose && (
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white transition-colors p-1"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

// مكون لعرض إحصائيات الترحيب
export const GreetingStats: React.FC<{
  className?: string;
}> = ({ className = '' }) => {
  const { getUserProfile } = useUserTracking();
  const profile = getUserProfile();

  if (!profile) return null;

  const formatTime = (milliseconds: number) => {
    const minutes = Math.floor(milliseconds / 60000);
    const hours = Math.floor(minutes / 60);
    return hours > 0 ? `${hours}س ${minutes % 60}د` : `${minutes}د`;
  };

  return (
    <div className={`bg-white p-4 rounded-lg shadow-sm border ${className}`}>
      <h3 className="font-semibold text-gray-800 mb-3">إحصائياتك</h3>
      
      <div className="space-y-3">
        <div className="flex justify-between">
          <span className="text-sm text-gray-600">عدد الزيارات:</span>
          <span className="font-medium">{profile.visitCount}</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-sm text-gray-600">وقت التصفح:</span>
          <span className="font-medium">{formatTime(profile.totalTimeSpent)}</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-sm text-gray-600">درجة التفاعل:</span>
          <span className={`font-medium ${
            profile.behavior.engagementScore >= 80 ? 'text-green-600' :
            profile.behavior.engagementScore >= 60 ? 'text-yellow-600' :
            'text-gray-600'
          }`}>
            {profile.behavior.engagementScore}%
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-sm text-gray-600">نوع المستخدم:</span>
          <span className="font-medium capitalize">
            {profile.userType === 'new' ? 'جديد' :
             profile.userType === 'returning' ? 'عائد' :
             profile.userType === 'loyal' ? 'مخلص' : 'مميز'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default SmartWelcome;