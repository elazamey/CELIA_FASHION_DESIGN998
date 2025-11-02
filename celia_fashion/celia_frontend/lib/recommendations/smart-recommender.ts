/**
 * CELIA Fashion - نظام التوصيات الذكي
 * Smart Product Recommendation System
 */

import { Product, User, Order, CartItem, AnalyticsEvent } from '@/types';

// أنواع التوصيات
export type RecommendationType = 
  | 'personalized'
  | 'trending'
  | 'similar_products'
  | 'bought_together'
  | 'viewed_together'
  | 'seasonal'
  | 'demographic'
  | 'cart_abandoned'
  | 'post_purchase'
  | 'trending_now'
  | 'low_performance';

// واجهة التوصية
export interface Recommendation {
  product: Product;
  score: number;
  reason: string;
  type: RecommendationType;
  confidence: number;
  category_match?: boolean;
  price_match?: boolean;
  brand_match?: boolean;
  season_relevant?: boolean;
}

// واجهة بيانات المستخدم للتوصيات
export interface UserBehaviorData {
  user_id?: number;
  viewed_products: number[];
  liked_products: number[];
  cart_items: CartItem[];
  purchase_history: Order[];
  search_history: string[];
  session_duration: number;
  age_group?: '18-25' | '26-35' | '36-45' | '46-55' | '55+';
  gender?: 'male' | 'female';
  preferred_brands: string[];
  preferred_categories: string[];
  price_range: { min: number; max: number };
  location?: string;
  browsing_frequency: 'daily' | 'weekly' | 'monthly' | 'rare';
}

// قاعدة بيانات تجريبية للمنتجات
const sampleProducts: Product[] = [
  {
    id: 1,
    name: "فستان أنيق أسود",
    slug: "elegant-black-dress",
    description: "فستان أنيق مناسب للمناسبات الخاصة",
    short_description: "فستان أنيق أسود للمناسبات",
    price: 299.99,
    compare_at_price: 399.99,
    currency: "SAR",
    sku: "DRESS-001-BLK",
    quantity: 15,
    brand: "CELIA",
    color: "أسود",
    size: "M",
    material: "كوتون",
    weight: 0.3,
    main_image: "/images/products/dress-black-1.jpg",
    gallery_images: ["/images/products/dress-black-1.jpg", "/images/products/dress-black-2.jpg"],
    meta_title: "فستان أنيق أسود - CELIA",
    meta_description: "فستان أنيق أسود مناسب للمناسبات الخاصة",
    is_active: true,
    is_featured: true,
    is_digital: false,
    requires_shipping: true,
    avg_rating: 4.8,
    review_count: 127,
    is_in_stock: true,
    discount_percentage: 25,
    created_at: "2024-01-15T00:00:00Z",
    updated_at: "2024-01-20T00:00:00Z",
    published_at: "2024-01-15T00:00:00Z",
    categories: [{ id: 1, name: "فساتين", slug: "dresses", description: "", image: "", sort_order: 1, is_active: true, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" }]
  },
  {
    id: 2,
    name: "بلوزة حريرية بيضاء",
    slug: "white-silk-blouse",
    description: "بلوزة فاخرة من الحرير الطبيعي",
    short_description: "بلوزة حريرية بيضاء فاخرة",
    price: 199.99,
    currency: "SAR",
    sku: "BLOUSE-001-WHT",
    quantity: 8,
    brand: "LUXE",
    color: "أبيض",
    size: "S",
    material: "حرير",
    weight: 0.2,
    main_image: "/images/products/blouse-white-1.jpg",
    gallery_images: ["/images/products/blouse-white-1.jpg"],
    is_active: true,
    is_featured: false,
    is_digital: false,
    requires_shipping: true,
    avg_rating: 4.6,
    review_count: 89,
    is_in_stock: true,
    discount_percentage: 0,
    created_at: "2024-01-10T00:00:00Z",
    updated_at: "2024-01-18T00:00:00Z",
    categories: [{ id: 2, name: "بلوزات", slug: "blouses", description: "", image: "", sort_order: 2, is_active: true, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" }]
  }
];

// إحصائيات العرض والشراء التجريبية
const productStats: Record<number, { views: number; sales: number; clicks: number; cart_adds: number }> = {
  1: { views: 1250, sales: 89, clicks: 340, cart_adds: 156 },
  2: { views: 980, sales: 67, clicks: 220, cart_adds: 95 }
};

// صيحات الموسم (قائمة ديناميكية)
const currentTrends = {
  season: "winter_2024",
  trending_colors: ["أسود", "بني", "بيج", "رمادي"],
  trending_styles: ["minimalist", "elegant", "classic"],
  trending_categories: ["فساتين", "معاطف", "إكسسوارات"],
  trending_brands: ["CELIA", "LUXE", "CHIC"],
  trending_keywords: ["أنيق", "كلاسيكي", "فاخر", "مريح", "عملي"]
};

class SmartRecommender {
  private products: Product[] = sampleProducts;
  private stats: Record<number, { views: number; sales: number; clicks: number; cart_adds: number }> = productStats;

  /**
   * الحصول على توصيات مخصصة للمستخدم
   */
  async getPersonalizedRecommendations(
    userData: UserBehaviorData,
    limit: number = 10
  ): Promise<Recommendation[]> {
    const recommendations: Recommendation[] = [];

    // 1. توصيات بناءً على التاريخ الشخصي
    const personalRecs = this.getPersonalizedFromHistory(userData);
    recommendations.push(...personalRecs);

    // 2. توصيات بناءً على المنتجات المشابهة
    const similarRecs = this.getSimilarProducts(userData.viewed_products, userData.liked_products);
    recommendations.push(...similarRecs);

    // 3. توصيات بناءً على البيانات الديموغرافية
    const demographicRecs = this.getDemographicRecommendations(userData);
    recommendations.push(...demographicRecs);

    // 4. المنتجات trending
    const trendingRecs = this.getTrendingProducts();
    recommendations.push(...trendingRecs);

    // 5. تصفية وترتيب التوصيات
    const filtered = this.filterAndRankRecommendations(recommendations, userData, limit);
    
    return filtered;
  }

  /**
   * توصيات بناءً على منتج معين
   */
  async getRecommendationsForProduct(
    productId: number,
    recommendationType: RecommendationType = 'similar_products',
    limit: number = 8
  ): Promise<Recommendation[]> {
    const product = this.products.find(p => p.id === productId);
    if (!product) return [];

    const recommendations: Recommendation[] = [];

    switch (recommendationType) {
      case 'similar_products':
        recommendations.push(...this.getSimilarProducts([productId]));
        break;
      
      case 'bought_together':
        recommendations.push(...this.getBoughtTogetherProducts(productId));
        break;
      
      case 'viewed_together':
        recommendations.push(...this.getViewedTogetherProducts(productId));
        break;
    }

    return recommendations.slice(0, limit);
  }

  /**
   * توصيات للمنتجات المتروكة في السلة
   */
  async getCartAbandonedRecommendations(
    cartItems: CartItem[],
    userData?: UserBehaviorData
  ): Promise<Recommendation[]> {
    const recommendations: Recommendation[] = [];

    // البحث عن منتجات مشابهة للعناصر المتروكة
    for (const item of cartItems) {
      const similar = this.getSimilarProducts([item.product_id], 3);
      recommendations.push(...similar);
    }

    // إضافة منتجات بأسعار مشابهة
    const avgPrice = cartItems.reduce((sum, item) => sum + item.product.price, 0) / cartItems.length;
    const priceRangeProducts = this.getProductsInPriceRange(avgPrice * 0.8, avgPrice * 1.2);
    
    recommendations.push(...priceRangeProducts.map(product => ({
      product,
      score: 0.6,
      reason: 'سعر مشابه للمنتجات في سلتك',
      type: 'cart_abandoned' as RecommendationType,
      confidence: 0.6,
      price_match: true
    })));

    return this.removeDuplicates(recommendations).slice(0, 12);
  }

  /**
   * توصيات ما بعد الشراء
   */
  async getPostPurchaseRecommendations(
    recentOrders: Order[],
    userData?: UserBehaviorData
  ): Promise<Recommendation[]> {
    const recommendations: Recommendation[] = [];

    // استخراج الفئات المشتراة حديثاً
    const purchasedCategories = this.getCategoriesFromOrders(recentOrders);
    
    for (const category of purchasedCategories) {
      const categoryProducts = this.getProductsByCategory(category.id);
      const seasonalProducts = categoryProducts.filter(p => this.isSeasonalProduct(p));
      
      if (seasonalProducts.length > 0) {
        recommendations.push(...seasonalProducts.map(product => ({
          product,
          score: 0.8,
          reason: `منتجات موسمية في ${category.name}`,
          type: 'post_purchase' as RecommendationType,
          confidence: 0.8,
          category_match: true,
          season_relevant: true
        })));
      }
    }

    return this.removeDuplicates(recommendations).slice(0, 10);
  }

  /**
   * توصيات بناءً على صيحات الموسم
   */
  getSeasonalRecommendations(userData?: UserBehaviorData): Recommendation[] {
    const recommendations: Recommendation[] = [];

    // منتجات trending الآن
    const trendingProducts = this.products.filter(product => 
      this.isTrendingProduct(product)
    );

    recommendations.push(...trendingProducts.map(product => ({
      product,
      score: this.calculateTrendingScore(product),
      reason: 'منتج trending الآن',
      type: 'trending_now' as RecommendationType,
      confidence: this.calculateTrendingScore(product),
      trend_relevant: true
    })));

    return recommendations.slice(0, 12);
  }

  /**
   * تحليل أداء المنتجات
   */
  getProductPerformanceAnalysis(): {
    topViewed: { product: Product; views: number }[];
    topSelling: { product: Product; sales: number }[];
    lowPerformance: { product: Product; conversion_rate: number }[];
    trendingUp: { product: Product; growth_rate: number }[];
  } {
    const topViewed = this.products
      .map(product => ({
        product,
        views: this.stats[product.id]?.views || 0
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 10);

    const topSelling = this.products
      .map(product => ({
        product,
        sales: this.stats[product.id]?.sales || 0
      }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 10);

    const lowPerformance = this.products
      .map(product => {
        const stats = this.stats[product.id];
        const conversion_rate = stats ? (stats.sales / stats.views) * 100 : 0;
        return { product, conversion_rate };
      })
      .filter(item => item.conversion_rate < 5)
      .sort((a, b) => a.conversion_rate - b.conversion_rate)
      .slice(0, 10);

    const trendingUp = this.products
      .map(product => ({
        product,
        growth_rate: this.calculateGrowthRate(product.id)
      }))
      .filter(item => item.growth_rate > 20)
      .sort((a, b) => b.growth_rate - a.growth_rate)
      .slice(0, 10);

    return {
      topViewed,
      topSelling,
      lowPerformance,
      trendingUp
    };
  }

  /**
   * تتبع سلوك المستخدم
   */
  trackUserBehavior(event: AnalyticsEvent): void {
    // تسجيل أحداث التتبع لتحسين التوصيات
    console.log('تتبع حدث المستخدم:', event);
    
    // حفظ في localStorage للبيانات المحلية
    const behaviors = this.getStoredBehaviors();
    behaviors.push({
      ...event,
      timestamp: new Date().toISOString()
    });
    
    // الاحتفاظ بآخر 100 حدث فقط
    if (behaviors.length > 100) {
      behaviors.splice(0, behaviors.length - 100);
    }
    
    localStorage.setItem('user_behaviors', JSON.stringify(behaviors));
  }

  /**
   * الحصول على إحصائيات التوصيات
   */
  getRecommendationStats(): {
    total_recommendations: number;
    click_through_rate: number;
    conversion_rate: number;
    accuracy_score: number;
    user_satisfaction: number;
  } {
    // إحصائيات وهمية للتطوير
    return {
      total_recommendations: 15420,
      click_through_rate: 12.5,
      conversion_rate: 8.3,
      accuracy_score: 89.2,
      user_satisfaction: 4.6
    };
  }

  // ==================== الطرق المساعدة ====================

  private getPersonalizedFromHistory(userData: UserBehaviorData): Recommendation[] {
    const recommendations: Recommendation[] = [];

    // توصيات بناءً على المنتجات المشاهدة والمُعجب بها
    const allInteractedProducts = [...userData.viewed_products, ...userData.liked_products];
    
    for (const productId of allInteractedProducts) {
      const similar = this.getSimilarProducts([productId], 2);
      recommendations.push(...similar.map(rec => ({
        ...rec,
        score: rec.score * 0.9, // تقليل النتيجة قليلاً للتوصيات الشخصية
        reason: 'بناءً على اهتماماتك السابقة'
      })));
    }

    // توصيات بناءً على العلامات التجارية المفضلة
    for (const brand of userData.preferred_brands) {
      const brandProducts = this.products.filter(p => 
        p.brand?.toLowerCase() === brand.toLowerCase()
      );
      
      recommendations.push(...brandProducts.map(product => ({
        product,
        score: 0.7,
        reason: `بناءً على تفضيلك للعلامة التجارية ${brand}`,
        type: 'personalized' as RecommendationType,
        confidence: 0.7,
        brand_match: true
      })));
    }

    return recommendations;
  }

  private getSimilarProducts(productIds: number[], limit: number = 5): Recommendation[] {
    const recommendations: Recommendation[] = [];

    for (const productId of productIds) {
      const product = this.products.find(p => p.id === productId);
      if (!product) continue;

      const similar = this.products
        .filter(p => 
          p.id !== productId && 
          (p.categories?.some(cat => 
            product.categories?.some(pcat => pcat.id === cat.id)
          ) || p.brand === product.brand || p.color === product.color)
        )
        .slice(0, limit)
        .map(similarProduct => ({
          product: similarProduct,
          score: this.calculateSimilarityScore(product, similarProduct),
          reason: this.generateSimilarityReason(product, similarProduct),
          type: 'similar_products' as RecommendationType,
          confidence: this.calculateSimilarityScore(product, similarProduct),
          category_match: this.hasCommonCategory(product, similarProduct),
          brand_match: product.brand === similarProduct.brand,
          color_match: product.color === similarProduct.color
        }));

      recommendations.push(...similar);
    }

    return recommendations;
  }

  private getDemographicRecommendations(userData: UserBehaviorData): Recommendation[] {
    const recommendations: Recommendation[] = [];

    // توصيات بناءً على العمر والجنس
    if (userData.age_group && userData.gender) {
      const demographicProducts = this.getDemographicProducts(userData.age_group, userData.gender);
      recommendations.push(...demographicProducts.map(product => ({
        product,
        score: 0.6,
        reason: `مناسب لفئتك العمرية (${userData.age_group})`,
        type: 'demographic' as RecommendationType,
        confidence: 0.6,
        demographic_match: true
      })));
    }

    // توصيات بناءً على نطاق السعر المفضل
    const priceRangeProducts = this.getProductsInPriceRange(
      userData.price_range.min,
      userData.price_range.max
    );
    
    recommendations.push(...priceRangeProducts.map(product => ({
      product,
      score: 0.5,
      reason: 'في نطاق سعرك المفضل',
      type: 'demographic' as RecommendationType,
      confidence: 0.5,
      price_match: true
    })));

    return recommendations;
  }

  private getTrendingProducts(): Recommendation[] {
    return this.products
      .filter(product => this.isTrendingProduct(product))
      .map(product => ({
        product,
        score: this.calculateTrendingScore(product),
        reason: 'منتج trending حالياً',
        type: 'trending' as RecommendationType,
        confidence: this.calculateTrendingScore(product),
        trend_relevant: true
      }));
  }

  private getBoughtTogetherProducts(productId: number): Recommendation[] {
    // منطق مبسط - في التطبيق الحقيقي سيكون هناك تحليل للبيانات التاريخية
    const product = this.products.find(p => p.id === productId);
    if (!product) return [];

    return this.products
      .filter(p => p.id !== productId && this.hasCommonCategory(product, p))
      .slice(0, 4)
      .map(relatedProduct => ({
        product: relatedProduct,
        score: 0.8,
        reason: 'يتم شراؤه عادة مع هذا المنتج',
        type: 'bought_together' as RecommendationType,
        confidence: 0.8,
        category_match: true
      }));
  }

  private getViewedTogetherProducts(productId: number): Recommendation[] {
    // منطق مبسط - في التطبيق الحقيقي سيكون هناك تحليل للجلسات
    return this.getSimilarProducts([productId], 4).map(rec => ({
      ...rec,
      reason: 'يتم مشاهدته عادة مع هذا المنتج',
      type: 'viewed_together' as RecommendationType
    }));
  }

  private filterAndRankRecommendations(
    recommendations: Recommendation[],
    userData: UserBehaviorData,
    limit: number
  ): Recommendation[] {
    // إزالة التكرارات
    const unique = this.removeDuplicates(recommendations);
    
    // تصفية بناءً على التوفر
    const available = unique.filter(rec => rec.product.is_in_stock && rec.product.is_active);
    
    // ترتيب حسب النتيجة والثقة
    const ranked = available.sort((a, b) => {
      const scoreA = a.score * a.confidence;
      const scoreB = b.score * b.confidence;
      return scoreB - scoreA;
    });
    
    return ranked.slice(0, limit);
  }

  private removeDuplicates(recommendations: Recommendation[]): Recommendation[] {
    const seen = new Set<number>();
    return recommendations.filter(rec => {
      if (seen.has(rec.product.id)) {
        return false;
      }
      seen.add(rec.product.id);
      return true;
    });
  }

  private calculateSimilarityScore(product1: Product, product2: Product): number {
    let score = 0;
    
    // نقاط بناءً على الفئة
    if (this.hasCommonCategory(product1, product2)) score += 0.4;
    
    // نقاط بناءً على العلامة التجارية
    if (product1.brand === product2.brand) score += 0.3;
    
    // نقاط بناءً على اللون
    if (product1.color === product2.color) score += 0.2;
    
    // نقاط بناءً على السعر (قريب)
    const priceDiff = Math.abs(product1.price - product2.price) / Math.max(product1.price, product2.price);
    if (priceDiff < 0.2) score += 0.1;
    
    return Math.min(score, 1.0);
  }

  private generateSimilarityReason(product1: Product, product2: Product): string {
    const reasons = [];
    
    if (this.hasCommonCategory(product1, product2)) {
      reasons.push('نفس الفئة');
    }
    
    if (product1.brand === product2.brand) {
      reasons.push(`نفس العلامة التجارية (${product1.brand})`);
    }
    
    if (product1.color === product2.color) {
      reasons.push(`نفس اللون (${product1.color})`);
    }
    
    return reasons.length > 0 ? reasons.join(' - ') : 'منتجات مشابهة';
  }

  private hasCommonCategory(product1: Product, product2: Product): boolean {
    if (!product1.categories || !product2.categories) return false;
    
    return product1.categories.some(cat1 => 
      product2.categories?.some(cat2 => cat1.id === cat2.id)
    );
  }

  private isTrendingProduct(product: Product): boolean {
    const stats = this.stats[product.id];
    if (!stats) return false;
    
    const viewsGrowth = this.calculateGrowthRate(product.id);
    const isPopular = stats.views > 500;
    const hasHighRating = product.avg_rating > 4.5;
    const hasManyReviews = product.review_count > 50;
    
    return (viewsGrowth > 20 || isPopular) && hasHighRating;
  }

  private calculateTrendingScore(product: Product): number {
    const stats = this.stats[product.id];
    if (!stats) return 0;
    
    const viewsScore = Math.min(stats.views / 1000, 1) * 0.4;
    const ratingScore = (product.avg_rating / 5) * 0.3;
    const salesScore = Math.min(stats.sales / 100, 1) * 0.2;
    const growthScore = Math.min(this.calculateGrowthRate(product.id) / 50, 1) * 0.1;
    
    return viewsScore + ratingScore + salesScore + growthScore;
  }

  private calculateGrowthRate(productId: number): number {
    // منطق مبسط لحساب معدل النمو
    // في التطبيق الحقيقي سيكون هناك تحليل للبيانات التاريخية
    const stats = this.stats[productId];
    if (!stats) return 0;
    
    return ((stats.sales + stats.clicks) / stats.views) * 100;
  }

  private getDemographicProducts(ageGroup: string, gender: string): Product[] {
    // منطق مبسط للديموغرافيا
    const filters: ((product: Product) => boolean)[] = [];
    
    switch (ageGroup) {
      case '18-25':
        filters.push(p => p.price < 200); // منتجات أقل سعراً
        break;
      case '26-35':
        filters.push(p => p.price >= 150 && p.price <= 400);
        break;
      case '36-45':
        filters.push(p => p.price >= 200 && p.is_featured); // منتجات مميزة
        break;
      case '46-55':
        filters.push(p => p.brand === 'LUXE' || p.brand === 'CELIA');
        break;
      case '55+':
        filters.push(p => p.material === 'كوتون' || p.material === 'صوف'); // مواد مريحة
        break;
    }
    
    return this.products.filter(product => filters.every(filter => filter(product)));
  }

  private getProductsInPriceRange(min: number, max: number): Product[] {
    return this.products.filter(product => 
      product.price >= min && product.price <= max
    );
  }

  private getProductsByCategory(categoryId: number): Product[] {
    return this.products.filter(product =>
      product.categories?.some(cat => cat.id === categoryId)
    );
  }

  private getCategoriesFromOrders(orders: Order[]): { id: number; name: string }[] {
    const categoryIds = new Set<number>();
    
    orders.forEach(order => {
      order.items.forEach(item => {
        const product = this.products.find(p => p.id === item.product_id);
        product?.categories?.forEach(cat => {
          categoryIds.add(cat.id);
        });
      });
    });
    
    return Array.from(categoryIds).map(id => {
      // العثور على اسم الفئة
      for (const product of this.products) {
        const category = product.categories?.find(cat => cat.id === id);
        if (category) {
          return { id: category.id, name: category.name };
        }
      }
      return { id, name: `فئة ${id}` };
    });
  }

  private isSeasonalProduct(product: Product): boolean {
    // منطق مبسط للموسمية
    const currentMonth = new Date().getMonth() + 1;
    
    // winter items (Dec, Jan, Feb)
    if (currentMonth <= 2 || currentMonth === 12) {
      return product.material === 'صوف' || product.material === 'كاشمير';
    }
    
    // summer items (Jun, Jul, Aug)
    if (currentMonth >= 6 && currentMonth <= 8) {
      return product.material === 'كوتون' || product.material === 'كتان';
    }
    
    return false;
  }

  private getStoredBehaviors(): AnalyticsEvent[] {
    try {
      const stored = localStorage.getItem('user_behaviors');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }
}

// إنشاء instance واحد من الـ recommender
export const smartRecommender = new SmartRecommender();

// Hook للاستخدام في المكونات
export const useSmartRecommendations = () => {
  return {
    getPersonalizedRecommendations: smartRecommender.getPersonalizedRecommendations.bind(smartRecommender),
    getRecommendationsForProduct: smartRecommender.getRecommendationsForProduct.bind(smartRecommender),
    getCartAbandonedRecommendations: smartRecommender.getCartAbandonedRecommendations.bind(smartRecommender),
    getPostPurchaseRecommendations: smartRecommender.getPostPurchaseRecommendations.bind(smartRecommender),
    getSeasonalRecommendations: smartRecommender.getSeasonalRecommendations.bind(smartRecommender),
    getProductPerformanceAnalysis: smartRecommender.getProductPerformanceAnalysis.bind(smartRecommender),
    trackUserBehavior: smartRecommender.trackUserBehavior.bind(smartRecommender),
    getRecommendationStats: smartRecommender.getRecommendationStats.bind(smartRecommender)
  };
};

export default SmartRecommender;