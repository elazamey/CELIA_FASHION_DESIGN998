/**
 * CELIA Fashion - Smart Product Grid
 * شبكة المنتجات الذكية مع نظام التوصيات
 */

'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Recommendation,
  RecommendationType,
  UserBehaviorData,
  AnalyticsEvent
} from '@/types';
import { useSmartRecommendations } from '@/lib/recommendations/smart-recommender';

// أنواع العرض المختلفة
export type GridType = 
  | 'personalized'
  | 'trending' 
  | 'similar_products'
  | 'cart_abandoned'
  | 'post_purchase'
  | 'seasonal'
  | 'demographic';

// خصائص المكون
interface SmartProductGridProps {
  gridType: GridType;
  productId?: number; // للمنتجات المشابهة
  cartItems?: any[]; // للعربة المتروكة
  recentOrders?: any[]; // للشراء الأخير
  userData?: UserBehaviorData; // بيانات المستخدم
  title?: string;
  subtitle?: string;
  limit?: number;
  showReason?: boolean;
  showScore?: boolean;
  className?: string;
  columns?: number;
  onRecommendationClick?: (recommendation: Recommendation) => void;
  onRecommendationView?: (recommendation: Recommendation) => void;
}

// مكون بطاقة المنتج الذكي
interface SmartProductCardProps {
  recommendation: Recommendation;
  showReason?: boolean;
  showScore?: boolean;
  onClick?: (recommendation: Recommendation) => void;
  onView?: (recommendation: Recommendation) => void;
}

function SmartProductCard({ 
  recommendation, 
  showReason = true, 
  showScore = false,
  onClick,
  onView 
}: SmartProductCardProps) {
  const { product, score, reason, type, confidence, price_match, brand_match } = recommendation;
  const [isHovered, setIsHovered] = useState(false);

  // تتبع عرض التوصية
  useEffect(() => {
    if (onView) {
      const timer = setTimeout(() => {
        onView(recommendation);
      }, 2000); // تتبع بعد ثانيتين

      return () => clearTimeout(timer);
    }
  }, [recommendation, onView]);

  const handleClick = () => {
    if (onClick) {
      onClick(recommendation);
    }
  };

  const getRecommendationIcon = (type: RecommendationType) => {
    switch (type) {
      case 'trending':
      case 'trending_now':
        return '🔥';
      case 'similar_products':
        return '👁️';
      case 'bought_together':
        return '🛒';
      case 'personalized':
        return '⭐';
      case 'demographic':
        return '👤';
      case 'cart_abandoned':
        return '⏰';
      case 'post_purchase':
        return '✨';
      case 'seasonal':
        return '🍂';
      default:
        return '💫';
    }
  };

  const getTypeColor = (type: RecommendationType) => {
    switch (type) {
      case 'trending':
      case 'trending_now':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'personalized':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'similar_products':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cart_abandoned':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'post_purchase':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'demographic':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'seasonal':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const discountPercentage = Math.round(
    ((product.compare_at_price || product.price) - product.price) / (product.compare_at_price || product.price) * 100
  );

  return (
    <div 
      className="group relative bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
    >
      {/* شارة نوع التوصية */}
      <div className={`absolute top-3 right-3 z-10 px-2 py-1 rounded-full text-xs font-semibold border ${getTypeColor(type)} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}>
        {getRecommendationIcon(type)}
      </div>

      {/* صورة المنتج */}
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <Image
          src={product.main_image}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        
        {/* شارات التطابق */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {discountPercentage > 0 && (
            <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">
              -{discountPercentage}%
            </span>
          )}
          {product.is_featured && (
            <span className="bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-bold">
              مميز
            </span>
          )}
          {!product.is_in_stock && (
            <span className="bg-gray-500 text-white px-2 py-1 rounded-full text-xs font-bold">
              نفد المخزون
            </span>
          )}
        </div>

        {/* overlay عند الـ hover */}
        <div className={`absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`} />
      </div>

      {/* محتوى المنتج */}
      <div className="p-4">
        {/* اسم المنتج */}
        <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2 group-hover:text-purple-600 transition-colors">
          {product.name}
        </h3>

        {/* العلامة التجارية */}
        <p className="text-sm text-gray-600 mb-2">{product.brand}</p>

        {/* التقييمات */}
        {product.avg_rating > 0 && (
          <div className="flex items-center gap-1 mb-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map(star => (
                <svg 
                  key={star}
                  className={`w-4 h-4 ${
                    star <= product.avg_rating ? 'text-yellow-400' : 'text-gray-300'
                  }`}
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-sm text-gray-600">
              ({product.review_count})
            </span>
          </div>
        )}

        {/* السعر */}
        <div className="flex items-center gap-2 mb-3">
          {product.compare_at_price && (
            <span className="text-sm text-gray-500 line-through">
              {product.compare_at_price} {product.currency}
            </span>
          )}
          <span className="text-lg font-bold text-gray-900">
            {product.price} {product.currency}
          </span>
        </div>

        {/* أزرار العمل */}
        <div className="flex gap-2">
          <button className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-purple-700 transition-colors">
            إضافة للسلة
          </button>
          <button className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>

        {/* معلومات التوصية */}
        {showReason && reason && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-start gap-2">
              <span className="text-xs text-purple-600 font-medium">
                {getRecommendationIcon(type)}
              </span>
              <p className="text-xs text-gray-600 line-clamp-2">
                {reason}
              </p>
            </div>
          </div>
        )}

        {/* درجة التوصية */}
        {showScore && (
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-gray-500">نقاط التطابق:</span>
            <div className="flex items-center gap-1">
              <div className="w-16 bg-gray-200 rounded-full h-1.5">
                <div 
                  className="bg-purple-600 h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${score * 100}%` }}
                />
              </div>
              <span className="text-xs font-medium text-purple-600">
                {Math.round(score * 100)}%
              </span>
            </div>
          </div>
        )}

        {/* مؤشرات التطابق */}
        <div className="mt-2 flex flex-wrap gap-1">
          {price_match && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              سعر مناسب
            </span>
          )}
          {brand_match && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              نفس العلامة
            </span>
          )}
          {confidence > 0.8 && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              عالي الثقة
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// مكون شبكة المنتجات الذكية الرئيسي
export default function SmartProductGrid({
  gridType,
  productId,
  cartItems,
  recentOrders,
  userData,
  title,
  subtitle,
  limit = 12,
  showReason = true,
  showScore = false,
  className = '',
  columns = 4,
  onRecommendationClick,
  onRecommendationView
}: SmartProductGridProps) {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<any>(null);

  const {
    getPersonalizedRecommendations,
    getRecommendationsForProduct,
    getCartAbandonedRecommendations,
    getPostPurchaseRecommendations,
    getSeasonalRecommendations,
    getRecommendationStats,
    trackUserBehavior
  } = useSmartRecommendations();

  // تحميل التوصيات
  useEffect(() => {
    loadRecommendations();
    loadStats();
  }, [gridType, productId, cartItems, recentOrders, userData]);

  const loadRecommendations = async () => {
    setLoading(true);
    setError(null);

    try {
      let newRecommendations: Recommendation[] = [];

      switch (gridType) {
        case 'personalized':
          if (userData) {
            newRecommendations = await getPersonalizedRecommendations(userData, limit);
          }
          break;

        case 'trending':
          newRecommendations = getSeasonalRecommendations(userData);
          break;

        case 'similar_products':
          if (productId) {
            newRecommendations = await getRecommendationsForProduct(productId, 'similar_products', limit);
          }
          break;

        case 'cart_abandoned':
          if (cartItems) {
            newRecommendations = await getCartAbandonedRecommendations(cartItems, userData);
          }
          break;

        case 'post_purchase':
          if (recentOrders) {
            newRecommendations = await getPostPurchaseRecommendations(recentOrders, userData);
          }
          break;

        case 'seasonal':
          newRecommendations = getSeasonalRecommendations(userData);
          break;

        case 'demographic':
          if (userData) {
            // استخدام التوصيات الديموغرافية من النظام الذكي
            const allRecs = await getPersonalizedRecommendations(userData, limit * 2);
            newRecommendations = allRecs.filter(rec => 
              rec.type === 'demographic' || rec.demographic_match
            ).slice(0, limit);
          }
          break;
      }

      setRecommendations(newRecommendations);
    } catch (err) {
      setError('فشل في تحميل التوصيات');
      console.error('Error loading recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const recommendationStats = getRecommendationStats();
      setStats(recommendationStats);
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  };

  const handleRecommendationClick = (recommendation: Recommendation) => {
    // تتبع النقر على التوصية
    const event: AnalyticsEvent = {
      event: 'recommendation_click',
      properties: {
        recommendation_type: recommendation.type,
        product_id: recommendation.product.id,
        score: recommendation.score,
        reason: recommendation.reason
      },
      timestamp: new Date().toISOString()
    };

    trackUserBehavior(event);

    if (onRecommendationClick) {
      onRecommendationClick(recommendation);
    }
  };

  const handleRecommendationView = (recommendation: Recommendation) => {
    // تتبع عرض التوصية
    const event: AnalyticsEvent = {
      event: 'recommendation_view',
      properties: {
        recommendation_type: recommendation.type,
        product_id: recommendation.product.id,
        score: recommendation.score
      },
      timestamp: new Date().toISOString()
    };

    trackUserBehavior(event);

    if (onRecommendationView) {
      onRecommendationView(recommendation);
    }
  };

  const getGridTitle = () => {
    if (title) return title;

    switch (gridType) {
      case 'personalized':
        return 'منتجات مخصصة لك';
      case 'trending':
        return 'الأكثر رواجاً';
      case 'similar_products':
        return 'منتجات مشابهة';
      case 'cart_abandoned':
        return 'أكمل مشترياتك';
      case 'post_purchase':
        return 'منتجات مقترحة بعد الشراء';
      case 'seasonal':
        return 'صيحات الموسم';
      case 'demographic':
        return 'مناسب لك';
      default:
        return 'منتجات مقترحة';
    }
  };

  const getGridSubtitle = () => {
    if (subtitle) return subtitle;

    switch (gridType) {
      case 'personalized':
        return 'منتجات مختارة خصيصاً بناءً على اهتماماتك';
      case 'trending':
        return 'الأكثر مبيعاً وشعبية هذا الأسبوع';
      case 'similar_products':
        return 'منتجات مشابهة قد تعجبك';
      case 'cart_abandoned':
        return 'هذه المنتجات تكمل سلتك';
      case 'post_purchase':
        return 'منتجات تكمل مجموعتك الجديدة';
      case 'seasonal':
        return 'أحدث صيحات هذا الموسم';
      case 'demographic':
        return 'منتجات مناسبة لملفك الشخصي';
      default:
        return 'منتجات مقترحة خصيصاً لك';
    }
  };

  if (loading) {
    return (
      <div className={`smart-product-grid ${className}`}>
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            {getGridTitle()}
          </h2>
          <p className="text-gray-600">{getGridSubtitle()}</p>
        </div>
        
        <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${Math.min(columns, 4)} gap-6`}>
          {Array.from({ length: limit }, (_, index) => (
            <div key={index} className="animate-pulse">
              <div className="bg-gray-200 aspect-square rounded-xl mb-4" />
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
                <div className="h-5 bg-gray-200 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`smart-product-grid ${className}`}>
        <div className="text-center py-12">
          <div className="text-red-500 mb-4">
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">خطأ في تحميل التوصيات</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={loadRecommendations}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  if (recommendations.length === 0) {
    return (
      <div className={`smart-product-grid ${className}`}>
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">لا توجد توصيات متاحة</h3>
          <p className="text-gray-600">سيتم تحديث التوصيات قريباً</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`smart-product-grid ${className}`}>
      {/* رأس القسم */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              {getGridTitle()}
            </h2>
            <p className="text-gray-600">{getGridSubtitle()}</p>
          </div>
          
          {/* إحصائيات سريعة */}
          {stats && (
            <div className="text-right">
              <div className="text-sm text-gray-500">
                دقة التوصيات: {stats.accuracy_score}%
              </div>
              <div className="text-sm text-gray-500">
                معدل النقر: {stats.click_through_rate}%
              </div>
            </div>
          )}
        </div>
      </div>

      {/* شبكة المنتجات */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${Math.min(columns, 4)} gap-6`}>
        {recommendations.map((recommendation, index) => (
          <SmartProductCard
            key={`${recommendation.product.id}-${index}`}
            recommendation={recommendation}
            showReason={showReason}
            showScore={showScore}
            onClick={handleRecommendationClick}
            onView={handleRecommendationView}
          />
        ))}
      </div>

      {/* زر عرض المزيد */}
      {recommendations.length === limit && (
        <div className="text-center mt-8">
          <button className="bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors">
            عرض المزيد من التوصيات
          </button>
        </div>
      )}

      {/* معلومات إضافية */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-purple-600">
              {recommendations.length}
            </div>
            <div className="text-sm text-gray-600">منتج مقترح</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600">
              {Math.round(recommendations.reduce((sum, rec) => sum + rec.confidence, 0) / recommendations.length * 100)}%
            </div>
            <div className="text-sm text-gray-600">متوسط الثقة</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600">
              {recommendations.filter(rec => rec.price_match).length}
            </div>
            <div className="text-sm text-gray-600">مناسب للسعر</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-orange-600">
              {recommendations.filter(rec => rec.brand_match).length}
            </div>
            <div className="text-sm text-gray-600">علامات مفضلة</div>
          </div>
        </div>
      </div>
    </div>
  );
}