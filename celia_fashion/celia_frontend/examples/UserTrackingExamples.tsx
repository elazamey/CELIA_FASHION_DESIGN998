/**
 * مثال عملي شامل لاستخدام نظام User Awareness Tracking
 * Practical Example: Complete Integration of User Awareness Tracking System
 */

import React, { useState, useEffect } from 'react';
import {
  SmartWelcome,
  QuickGreeting,
  GreetingStats
} from '@/components/SmartWelcome';
import {
  UserAnalyticsDashboard,
  QuickAnalytics
} from '@/components/Dashboard';
import { useUserTracking } from '@/lib/analytics/user-tracker';
import { usePageTracking, useCurrentPage, useUserJourney } from '@/hooks/useAnalytics';
import { UserProfile } from '@/models/user-behavior';

// ============== مثال 1: تطبيق كامل مع دمج جميع المكونات ==============

interface CompleteUserExperienceProps {
  showDashboard?: boolean;
  showWelcome?: boolean;
  welcomeVariant?: 'banner' | 'modal' | 'inline' | 'sidebar';
}

export const CompleteUserExperience: React.FC<CompleteUserExperienceProps> = ({
  showDashboard = false,
  showWelcome = true,
  welcomeVariant = 'banner'
}) => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [isFirstVisit, setIsFirstVisit] = useState(false);

  const { getUserProfile, trackCustomEvent } = useUserTracking();
  const { trackingData, trackCustomPageEvent } = usePageTracking({
    trackScrollDepth: true,
    trackTimeSpent: true,
    trackUserActivity: true
  });
  const currentPage = useCurrentPage();
  const { journey, getJourneyInsights } = useUserJourney();

  useEffect(() => {
    // تهيئة البيانات
    const profile = getUserProfile();
    setUserProfile(profile);

    // تحديد ما إذا كانت الزيارة الأولى
    setIsFirstVisit(!profile || profile.visitCount === 1);

    // تتبع دخول الصفحة
    trackCustomEvent('page_enter', {
      page: currentPage.path,
      isFirstVisit: !profile || profile.visitCount === 1,
      timestamp: Date.now()
    });

    // عرض الترحيب للزوار الجدد
    if (!profile || profile.visitCount === 1) {
      setShowWelcomeModal(true);
    }
  }, [currentPage.path]);

  // تتبع تفاعل المستخدم مع الصفحة
  const handleUserInteraction = (interactionType: string, data?: any) => {
    trackCustomPageEvent('user_interaction', {
      interactionType,
      page: currentPage.path,
      timeOnPage: trackingData.timeOnPage,
      scrollDepth: trackingData.scrollDepth,
      ...data
    });
  };

  // تتبع النقر على الروابط
  const handleLinkClick = (url: string, linkText: string) => {
    handleUserInteraction('link_click', { url, linkText });
  };

  // تتبع النقر على الأزرار
  const handleButtonClick = (buttonId: string, buttonText: string) => {
    handleUserInteraction('button_click', { buttonId, buttonText });
  };

  // معالجة إجراءات الترحيب
  const handleWelcomeAction = (actionId: string, action: any) => {
    handleUserInteraction('welcome_action', { actionId, action });
    
    // التوجيه للصفحة المناسبة
    switch (actionId) {
      case 'browse_products':
        window.location.href = '/products';
        break;
      case 'search_products':
        window.location.href = '/search';
        break;
      case 'favorites':
        window.location.href = '/favorites';
        break;
      default:
        if (action.url) {
          window.location.href = action.url;
        }
    }
  };

  // الحصول على محتوى مخصص بناءً على نوع المستخدم
  const getPersonalizedContent = () => {
    if (!userProfile) return null;

    const insights = getJourneyInsights();
    
    return {
      recommendedCategory: userProfile.behavior.favoriteCategories[0]?.category,
      suggestedAction: userProfile.userType === 'vip' ? 'عرض العروض الحصرية' :
                     userProfile.userType === 'loyal' ? 'استكشف المنتجات الجديدة' :
                     'ابدأ رحلتك معنا',
      personalizedMessage: `مرحباً ${userProfile.userType === 'vip' ? 'عميلنا المميز' :
                                      userProfile.userType === 'loyal' ? 'عميلنا المخلص' :
                                      userProfile.userType === 'returning' ? 'بعودتك' :
                                      'بك كزائر جديد'}`
    };
  };

  const personalizedContent = getPersonalizedContent();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ترحيب للزوار الجدد */}
      {showWelcome && showWelcomeModal && (
        <SmartWelcome
          variant="modal"
          showPersonalizedContent={true}
          showQuickActions={true}
          onActionClick={handleWelcomeAction}
          onClose={() => setShowWelcomeModal(false)}
          customGreeting={{
            title: personalizedContent?.personalizedMessage || 'مرحباً بك',
            message: isFirstVisit 
              ? 'يسعدنا انضمامك لمتجرنا. نحن هنا لنقدم لك أفضل تجربة تسوق.'
              : 'نتمنى أن تجد ما تبحث عنه اليوم.',
            customization: {
              colorScheme: userProfile?.userType === 'vip' ? 'from-yellow-500 to-orange-500' :
                          userProfile?.userType === 'loyal' ? 'from-purple-500 to-pink-500' :
                          userProfile?.userType === 'returning' ? 'from-green-500 to-teal-500' :
                          'from-blue-500 to-indigo-500',
              icon: userProfile?.userType === 'vip' ? '👑' :
                   userProfile?.userType === 'loyal' ? '⭐' :
                   userProfile?.userType === 'returning' ? '😊' : '👋',
              animation: true
            }
          }}
        />
      )}

      {/* ترحيب مدمج في التصميم */}
      {showWelcome && !showWelcomeModal && (
        <div className="mb-6">
          <QuickGreeting
            variant="inline"
            onClose={() => setShowWelcomeModal(true)}
          />
        </div>
      )}

      {/* Header مع إحصائيات سريعة */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4 space-x-reverse">
              <h1 className="text-2xl font-bold text-gray-900">متجر Celia Fashion</h1>
              
              {/* معلومات الصفحة الحالية */}
              <div className="text-sm text-gray-500">
                <span>📍 {currentPage.title}</span>
                <span className="mx-2">•</span>
                <span>⏱️ {Math.floor(trackingData.timeOnPage / 1000)}ث</span>
                <span className="mx-2">•</span>
                <span>📊 {trackingData.scrollDepth}%</span>
              </div>
            </div>

            {/* إحصائيات سريعة */}
            <QuickAnalytics />
          </div>
        </div>
      </header>

      {/* محتوى الصفحة الرئيسي */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* عرض الترحيب في التصميم */}
        {showWelcome && welcomeVariant === 'sidebar' && (
          <div className="lg:col-span-1">
            <div className="sticky top-4 space-y-4">
              <QuickGreeting variant="sidebar" />
              {userProfile && <GreetingStats />}
            </div>
          </div>
        )}

        {/* المحتوى الرئيسي */}
        <div className={`${showWelcome && welcomeVariant === 'sidebar' ? 'lg:col-span-3' : ''}`}>
          
          {/* رسالة ترحيب مخصصة */}
          {userProfile && personalizedContent && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-8 border border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-blue-900 mb-2">
                    {personalizedContent.personalizedMessage}
                  </h2>
                  <p className="text-blue-700">
                    {personalizedContent.suggestedAction}
                  </p>
                  {personalizedContent.recommendedCategory && (
                    <div className="mt-3">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                        🏷️ فئة مفضلة: {personalizedContent.recommendedCategory}
                      </span>
                    </div>
                  )}
                </div>
                
                <button
                  onClick={() => handleButtonClick('personalized_cta', personalizedContent.suggestedAction)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  ابدأ الآن
                </button>
              </div>
            </div>
          )}

          {/* شريط التنقل مع تتبع التفاعل */}
          <nav className="bg-white rounded-lg shadow-sm p-4 mb-8">
            <div className="flex space-x-6 space-x-reverse">
              <button
                onClick={() => handleLinkClick('/products', 'المنتجات')}
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                🛍️ المنتجات
              </button>
              
              <button
                onClick={() => handleLinkClick('/categories', 'الفئات')}
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                📂 الفئات
              </button>
              
              <button
                onClick={() => handleLinkClick('/articles', 'المقالات')}
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                📖 المقالات
              </button>
              
              <button
                onClick={() => handleLinkClick('/contact', 'اتصل بنا')}
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                📞 اتصل بنا
              </button>
            </div>
          </nav>

          {/* محتوى تجريبي للصفحة */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {/* بطاقة منتج مع تتبع */}
            <ProductCard 
              product={{
                id: 'product-1',
                name: 'فستان أنيق',
                price: 299,
                image: '/api/placeholder/300/300',
                category: 'فساتين'
              }}
              onFavorite={(productId) => handleUserInteraction('add_to_favorite', { productId })}
              onView={(productId) => handleUserInteraction('product_view', { productId })}
            />
            
            <ProductCard 
              product={{
                id: 'product-2',
                name: 'قميص قطني',
                price: 199,
                image: '/api/placeholder/300/300',
                category: 'قمصان'
              }}
              onFavorite={(productId) => handleUserInteraction('add_to_favorite', { productId })}
              onView={(productId) => handleUserInteraction('product_view', { productId })}
            />

            <ProductCard 
              product={{
                id: 'product-3',
                name: 'جاكيت جلد',
                price: 599,
                image: '/api/placeholder/300/300',
                category: 'جاكيت'
              }}
              onFavorite={(productId) => handleUserInteraction('add_to_favorite', { productId })}
              onView={(productId) => handleUserInteraction('product_view', { productId })}
            />
          </div>

          {/* لوحة التحكم (للعرض فقط) */}
          {showDashboard && (
            <div className="mt-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">لوحة تحليلات المستخدم</h2>
              <UserAnalyticsDashboard
                compact={false}
                refreshInterval={60000}
              />
            </div>
          )}

          {/* معلومات رحلة المستخدم */}
          <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">رحلتك اليوم</h3>
            
            <div className="flex flex-wrap gap-2 mb-4">
              {journey.slice(-6).map((step, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                >
                  {step}
                </span>
              ))}
            </div>
            
            <div className="text-sm text-gray-600">
              <p>📊 إجمالي الخطوات: {journey.length}</p>
              <p>⏱️ الوقت المقضي في الموقع: {Math.floor(trackingData.timeOnPage / 1000)} ثانية</p>
              <p>📱 نوع الجهاز: {trackingData.isActive ? 'نشط' : 'غير نشط'}</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p>© 2024 متجر Celia Fashion. جميع الحقوق محفوظة.</p>
            <p className="mt-2 text-sm text-gray-400">
              مدعوم بنظام تحليلات متقدم لفهم احتياجاتك بشكل أفضل
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

// ============== مثال 2: مكون بطاقة المنتج مع تتبع ==============

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
}

interface ProductCardProps {
  product: Product;
  onFavorite: (productId: string) => void;
  onView: (productId: string) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onFavorite, onView }) => {
  const { trackProduct } = useUserTracking();

  const handleView = () => {
    trackProduct(product.id, 'view');
    onView(product.id);
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    trackProduct(product.id, 'favorite');
    onFavorite(product.id);
  };

  return (
    <div 
      className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
      onClick={handleView}
    >
      <img 
        src={product.image} 
        alt={product.name}
        className="w-full h-48 object-cover"
      />
      
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-gray-900 truncate">
            {product.name}
          </h3>
          <button
            onClick={handleFavorite}
            className="text-red-500 hover:text-red-700 transition-colors"
            aria-label="إضافة للمفضلة"
          >
            ❤️
          </button>
        </div>
        
        <p className="text-gray-600 text-sm mb-2">{product.category}</p>
        
        <div className="flex justify-between items-center">
          <span className="text-xl font-bold text-green-600">{product.price} ر.س</span>
          
          <button 
            onClick={handleView}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
          >
            عرض التفاصيل
          </button>
        </div>
      </div>
    </div>
  );
};

// ============== مثال 3: صفحة مخصصة للتحليلات ==============

export const UserAnalyticsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">تحليلات المستخدم</h1>
          <p className="mt-2 text-gray-600">
            نظرة شاملة على سلوكك وتفاعلك مع موقعنا
          </p>
        </div>

        <UserAnalyticsDashboard
          refreshInterval={30000}
          showFilters={true}
          compact={false}
        />
      </div>
    </div>
  );
};

// ============== مثال 4: صفحة ترحيب مخصصة ==============

export const WelcomePage: React.FC = () => {
  const [showFullWelcome, setShowFullWelcome] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="max-w-md w-full mx-4">
        {!showFullWelcome ? (
          <div className="text-center">
            <div className="text-6xl mb-4">👋</div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              مرحباً بك في متجر Celia Fashion
            </h1>
            <p className="text-gray-600 mb-8">
              اكتشف مجموعتنا الحصرية من الأزياء العصرية والأنيقة
            </p>
            <button
              onClick={() => setShowFullWelcome(true)}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              ابدأ رحلتك معنا
            </button>
          </div>
        ) : (
          <SmartWelcome
            variant="modal"
            showPersonalizedContent={true}
            showQuickActions={true}
            autoHide={false}
            customGreeting={{
              title: 'مرحباً بك!',
              message: 'نحن متحمسون لانضمامك إلينا ونتمنى لك تجربة تسوق ممتعة.',
              customization: {
                colorScheme: 'from-blue-500 to-purple-600',
                icon: '✨',
                animation: true
              }
            }}
            onActionClick={(actionId, action) => {
              console.log('إجراء تم النقر عليه:', actionId, action);
              // التنقل للصفحة المناسبة
            }}
            onClose={() => {
              setShowFullWelcome(false);
            }}
          />
        )}
      </div>
    </div>
  );
};

// ============== مثال 5: تخصيص نظام الترحيب ==============

export const CustomWelcomeExample: React.FC = () => {
  const { getUserProfile } = useUserTracking();
  const profile = getUserProfile();

  if (!profile) return null;

  const getWelcomeVariant = () => {
    switch (profile.userType) {
      case 'vip':
        return 'modal'; // عرض ترحيب فاخر للـ VIP
      case 'loyal':
        return 'banner'; // عرض شريط ترحيب للعملاء المخلصين
      case 'returning':
        return 'inline'; // ترحيب بسيط للعائدين
      default:
        return 'sidebar'; // ترحيب جانبي للجدد
    }
  };

  return (
    <SmartWelcome
      variant={getWelcomeVariant()}
      showPersonalizedContent={profile.userType !== 'new'}
      showQuickActions={true}
      customGreeting={{
        title: profile.userType === 'vip' ? 'مرحباً بكم مرة أخرى' :
               profile.userType === 'loyal' ? 'أهلاً وسهلاً' :
               'مرحباً بعودتك' : 'أهلاً بك',
        message: profile.userType === 'vip' ? 
          'شكراً لولاكم المميز، نقدم لكم أفضل العروض الحصرية' :
          'يسعدنا رؤيتكم مرة أخرى، استكشفوا ما الجديد',
        customization: {
          colorScheme: profile.userType === 'vip' ? 'from-yellow-500 to-orange-500' :
                      profile.userType === 'loyal' ? 'from-purple-500 to-pink-500' :
                      'from-green-500 to-teal-500',
          icon: profile.userType === 'vip' ? '👑' :
               profile.userType === 'loyal' ? '⭐' : '😊',
          animation: true
        }
      }}
    />
  );
};

export default CompleteUserExperience;