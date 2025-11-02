/**
 * CELIA Fashion - نظام التوصيات الذكي
 * Smart Product Recommendation System - Exports
 */

export { SmartRecommender, smartRecommender, useSmartRecommendations } from './smart-recommender';

// أنواع البيانات
export type {
  Recommendation,
  RecommendationType,
  UserBehaviorData
} from './smart-recommender';

// مكونات واجهة المستخدم
export { default as SmartProductGrid } from '@/components/SmartProductGrid';
export { default as RecommendationAnalytics } from '@/components/RecommendationAnalytics';

// أمثلة عملية
export { default as SmartProductRecommendationsDemo } from '@/examples/SmartProductRecommendationsDemo';

// الثوابت والإعدادات
export const RECOMMENDATION_TYPES = {
  PERSONALIZED: 'personalized',
  TRENDING: 'trending',
  SIMILAR_PRODUCTS: 'similar_products',
  BOUGHT_TOGETHER: 'bought_together',
  VIEWED_TOGETHER: 'viewed_together',
  SEASONAL: 'seasonal',
  DEMOGRAPHIC: 'demographic',
  CART_ABANDONED: 'cart_abandoned',
  POST_PURCHASE: 'post_purchase',
  TRENDING_NOW: 'trending_now',
  LOW_PERFORMANCE: 'low_performance'
} as const;

export const GRID_TYPES = {
  PERSONALIZED: 'personalized',
  TRENDING: 'trending',
  SIMILAR_PRODUCTS: 'similar_products',
  CART_ABANDONED: 'cart_abandoned',
  POST_PURCHASE: 'post_purchase',
  SEASONAL: 'seasonal',
  DEMOGRAPHIC: 'demographic'
} as const;

// دوال مساعدة
export const createUserBehaviorData = (userId: number) => ({
  user_id: userId,
  viewed_products: [],
  liked_products: [],
  cart_items: [],
  purchase_history: [],
  search_history: [],
  session_duration: 0,
  age_group: '26-35',
  gender: 'female',
  preferred_brands: [],
  preferred_categories: [],
  price_range: { min: 0, max: 1000 },
  location: 'الرياض',
  browsing_frequency: 'weekly'
});

// إعدادات افتراضية
export const DEFAULT_RECOMMENDATION_CONFIG = {
  limit: 10,
  showReason: true,
  showScore: true,
  minConfidence: 0.5,
  maxAge: 30 // days
};

// رسائل الأخطاء
export const ERROR_MESSAGES = {
  NO_USER_DATA: 'بيانات المستخدم غير متوفرة',
  NO_PRODUCTS: 'لا توجد منتجات متاحة',
  LOADING_FAILED: 'فشل في تحميل التوصيات',
  INVALID_CONFIG: 'إعدادات غير صحيحة',
  NETWORK_ERROR: 'خطأ في الاتصال'
} as const;

// إعدادات التتبع
export const TRACKING_CONFIG = {
  CLICK_DELAY: 1000, // milliseconds
  VIEW_DELAY: 2000, // milliseconds
  MAX_EVENTS: 100,
  BATCH_SIZE: 10
} as const;

export default {
  SmartRecommender,
  smartRecommender,
  useSmartRecommendations,
  SmartProductGrid,
  RecommendationAnalytics,
  RECOMMENDATION_TYPES,
  GRID_TYPES,
  createUserBehaviorData,
  DEFAULT_RECOMMENDATION_CONFIG,
  ERROR_MESSAGES,
  TRACKING_CONFIG
};