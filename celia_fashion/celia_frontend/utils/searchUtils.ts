/**
 * أدوات مساعدة للبحث الذكي
 * CELIA FASHION - Advanced Search Utilities
 */

import { SearchType, SortOrder, SortField, SearchFilters } from '../types/search';

// إعدادات عامة
export const SEARCH_CONFIG = {
  MIN_QUERY_LENGTH: 2,
  DEBOUNCE_DELAY: 300,
  MAX_RESULTS: 100,
  DEFAULT_PAGE_SIZE: 20,
  SUGGESTION_LIMIT: 10,
  AUTOCOMPLETE_LIMIT: 8
};

// تنظيف نص البحث
export const cleanSearchQuery = (query: string): string => {
  if (!query) return '';
  
  return query
    .trim()
    .replace(/[^\w\s\u0600-\u06FF]/g, ' ') // إزالة الرموز الخاصة مع الحفاظ على العربية
    .replace(/\s+/g, ' ') // تجميع المسافات
    .toLowerCase();
};

// استخراج شروط البحث
export const getSearchTerms = (query: string): string[] => {
  const cleaned = cleanSearchQuery(query);
  if (!cleaned) return [];
  
  const terms = cleaned.split(' ').filter(term => term.length >= SEARCH_CONFIG.MIN_QUERY_LENGTH);
  return [...new Set(terms)]; // إزالة التكرارات
};

// تحويل الفلاتر إلى معاملات URL
export const filtersToQueryParams = (filters: SearchFilters): Record<string, string> => {
  const params: Record<string, string> = {};
  
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      if (Array.isArray(value)) {
        if (value.length > 0) {
          params[key] = JSON.stringify(value);
        }
      } else if (typeof value === 'boolean' || value !== '') {
        params[key] = value.toString();
      }
    }
  });
  
  return params;
};

// تحويل معاملات URL إلى فلاتر
export const queryParamsToFilters = (params: URLSearchParams): SearchFilters => {
  const filters: SearchFilters = {};
  
  for (const [key, value] of params.entries()) {
    if (!['q', 'type', 'sortBy', 'sortOrder', 'page', 'limit'].includes(key)) {
      try {
        // محاولة تحليل JSON للقوائم
        if (value.startsWith('[') || value.startsWith('{')) {
          filters[key as keyof SearchFilters] = JSON.parse(value);
        } else if (value === 'true' || value === 'false') {
          filters[key as keyof SearchFilters] = value === 'true';
        } else if (!isNaN(Number(value)) && value !== '') {
          filters[key as keyof SearchFilters] = Number(value);
        } else {
          filters[key as keyof SearchFilters] = value;
        }
      } catch {
        filters[key as keyof SearchFilters] = value;
      }
    }
  }
  
  return filters;
};

// بناء معرف URL للبحث
export const buildSearchURL = (
  query: string,
  type: SearchType = SearchType.ALL,
  filters: SearchFilters = {},
  sortBy: SortField = SortField.RELEVANCE,
  sortOrder: SortOrder = SortOrder.DESC,
  page: number = 1,
  limit: number = SEARCH_CONFIG.DEFAULT_PAGE_SIZE
): string => {
  const params = new URLSearchParams();
  
  if (query) params.set('q', query);
  params.set('type', type);
  params.set('sortBy', sortBy);
  params.set('sortOrder', sortOrder);
  params.set('page', page.toString());
  params.set('limit', limit.toString());
  
  // إضافة الفلاتر
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (Array.isArray(value) && value.length > 0) {
        params.set(key, JSON.stringify(value));
      } else if (!Array.isArray(value)) {
        params.set(key, value.toString());
      }
    }
  });
  
  return `/admin/search?${params.toString()}`;
};

// تحديث URL بدون إعادة تحميل الصفحة
export const updateSearchURL = (
  query: string,
  type: SearchType = SearchType.ALL,
  filters: SearchFilters = {},
  sortBy: SortField = SortField.RELEVANCE,
  sortOrder: SortOrder = SortOrder.DESC,
  page: number = 1,
  limit: number = SEARCH_CONFIG.DEFAULT_PAGE_SIZE
): void => {
  const url = buildSearchURL(query, type, filters, sortBy, sortOrder, page, limit);
  window.history.pushState({}, '', url);
};

// قراءة معاملات البحث من URL
export const getSearchParamsFromURL = (): {
  query: string;
  type: SearchType;
  filters: SearchFilters;
  sortBy: SortField;
  sortOrder: SortOrder;
  page: number;
  limit: number;
} => {
  const params = new URLSearchParams(window.location.search);
  
  return {
    query: params.get('q') || '',
    type: (params.get('type') as SearchType) || SearchType.ALL,
    filters: queryParamsToFilters(params),
    sortBy: (params.get('sortBy') as SortField) || SortField.RELEVANCE,
    sortOrder: (params.get('sortOrder') as SortOrder) || SortOrder.DESC,
    page: parseInt(params.get('page') || '1'),
    limit: parseInt(params.get('limit') || SEARCH_CONFIG.DEFAULT_PAGE_SIZE.toString())
  };
};

// تحديد نوع البحث من النص
export const detectSearchType = (query: string): SearchType => {
  const terms = getSearchTerms(query);
  
  // كلمات مفتاحية للمنتجات
  const productKeywords = ['فساتين', 'أحذية', 'حقائب', 'إكسسوارات', 'ملابس', 'منتج'];
  // كلمات مفتاحية للمقالات
  const articleKeywords = ['مقالة', 'مدونة', 'نصائح', 'اتجاهات', 'موضة', 'أزياء'];
  // كلمات مفتاحية للمستخدمين
  const userKeywords = ['مستخدم', 'عميل', 'عضو', 'حساب'];
  
  const hasProducts = terms.some(term => 
    productKeywords.some(keyword => keyword.includes(term) || term.includes(keyword))
  );
  const hasArticles = terms.some(term => 
    articleKeywords.some(keyword => keyword.includes(term) || term.includes(keyword))
  );
  const hasUsers = terms.some(term => 
    userKeywords.some(keyword => keyword.includes(term) || term.includes(keyword))
  );
  
  if (hasProducts && !hasArticles && !hasUsers) return SearchType.PRODUCTS;
  if (hasArticles && !hasProducts && !hasUsers) return SearchType.ARTICLES;
  if (hasUsers && !hasProducts && !hasArticles) return SearchType.USERS;
  
  return SearchType.ALL;
};

// حساب نقاط الصلة
export const calculateRelevanceScore = (
  item: any,
  searchTerms: string[],
  weights: Record<string, number> = {
    name: 3.0,
    title: 3.0,
    description: 2.0,
    content: 1.5,
    category: 2.0
  }
): number => {
  if (!searchTerms.length) return 0;
  
  let score = 0;
  const textFields = {
    name: item.name || '',
    title: item.title || '',
    description: item.description || '',
    content: item.content || '',
    category: item.category || ''
  };
  
  for (const [field, content] of Object.entries(textFields)) {
    if (!content) continue;
    
    const fieldWeight = weights[field] || 1.0;
    const contentLower = String(content).toLowerCase();
    
    // البحث عن كل كلمة
    let fieldScore = 0;
    for (const term of searchTerms) {
      const termMatches = contentLower.split(term).length - 1;
      fieldScore += termMatches * fieldWeight;
    }
    
    // البحث عن العبارة الكاملة
    const fullQuery = searchTerms.join(' ');
    if (contentLower.includes(fullQuery)) {
      fieldScore += fullQuery.length * fieldWeight * 2;
    }
    
    score += fieldScore;
  }
  
  // تعديل النقاط بناءً على خصائص العنصر
  if (item.featured) score *= 1.5;
  if (item.rating) score *= (1 + (item.rating / 5.0));
  if (item.views) score += Math.log(item.views + 1) / 10;
  
  return score;
};

// ترتيب النتائج
export const sortResults = (
  results: any[],
  sortBy: SortField,
  sortOrder: SortOrder = SortOrder.DESC
): any[] => {
  const sorted = [...results];
  
  sorted.sort((a, b) => {
    let aValue: any;
    let bValue: any;
    
    switch (sortBy) {
      case SortField.RELEVANCE:
        aValue = a.relevance_score || 0;
        bValue = b.relevance_score || 0;
        break;
      case SortField.NAME:
        aValue = a.name || a.title || '';
        bValue = b.name || b.title || '';
        return sortOrder === SortOrder.ASC 
          ? String(aValue).localeCompare(String(bValue), 'ar')
          : String(bValue).localeCompare(String(aValue), 'ar');
      case SortField.PRICE:
        aValue = a.price || 0;
        bValue = b.price || 0;
        break;
      case SortField.RATING:
        aValue = a.rating || 0;
        bValue = b.rating || 0;
        break;
      case SortField.DATE:
        aValue = new Date(a.created_at).getTime();
        bValue = new Date(b.created_at).getTime();
        break;
      case SortField.UPDATED:
        aValue = a.updated_at ? new Date(a.updated_at).getTime() : 0;
        bValue = b.updated_at ? new Date(b.updated_at).getTime() : 0;
        break;
      case SortField.VIEWS:
        aValue = a.views || 0;
        bValue = b.views || 0;
        break;
      default:
        return 0;
    }
    
    if (sortOrder === SortOrder.ASC) {
      return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
    } else {
      return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
    }
  });
  
  return sorted;
};

// فلترة النتائج المتقدمة
export const applyAdvancedFilters = (
  results: any[],
  filters: SearchFilters
): any[] => {
  return results.filter(item => {
    // فلتر الحالة
    if (filters.status) {
      const statusList = Array.isArray(filters.status) ? filters.status : [filters.status];
      if (!statusList.includes(item.status)) return false;
    }
    
    // فلتر الفئة
    if (filters.category) {
      const categoryList = Array.isArray(filters.category) ? filters.category : [filters.category];
      if (!categoryList.includes(item.category)) return false;
    }
    
    // فلتر السعر
    if (filters.priceRange && item.price !== undefined) {
      const [minPrice, maxPrice] = filters.priceRange;
      if (minPrice !== null && item.price < minPrice) return false;
      if (maxPrice !== null && item.price > maxPrice) return false;
    }
    
    // فلتر التقييم
    if (filters.rating && item.rating !== undefined) {
      if (item.rating < filters.rating) return false;
    }
    
    // فلتر المنتجات المميزة
    if (filters.featured !== undefined && item.featured !== filters.featured) {
      return false;
    }
    
    // فلتر حالة المخزون
    if (filters.inventoryStatus && item.inventory_status) {
      const inventoryList = Array.isArray(filters.inventoryStatus) ? filters.inventoryStatus : [filters.inventoryStatus];
      if (!inventoryList.includes(item.inventory_status)) return false;
    }
    
    // فلاتر المقالات
    if (filters.articleStatus && item.type === 'article') {
      const articleStatusList = Array.isArray(filters.articleStatus) ? filters.articleStatus : [filters.articleStatus];
      if (!articleStatusList.includes(item.status)) return false;
    }
    
    // فلاتر المستخدمين
    if (filters.userRole && item.type === 'user') {
      const roleList = Array.isArray(filters.userRole) ? filters.userRole : [filters.userRole];
      if (!roleList.includes(item.role)) return false;
    }
    
    if (filters.userStatus && item.type === 'user') {
      const statusList = Array.isArray(filters.userStatus) ? filters.userStatus : [filters.userStatus];
      if (!statusList.includes(item.status)) return false;
    }
    
    if (filters.isActive !== undefined && item.type === 'user') {
      if (item.is_active !== filters.isActive) return false;
    }
    
    // فلاتر التاريخ
    if (filters.createdAt) {
      const [startDate, endDate] = filters.createdAt;
      const itemDate = new Date(item.created_at);
      
      if (startDate && itemDate < new Date(startDate)) return false;
      if (endDate && itemDate > new Date(endDate)) return false;
    }
    
    if (filters.updatedAt) {
      const [startDate, endDate] = filters.updatedAt;
      if (!item.updated_at) return false;
      
      const itemDate = new Date(item.updated_at);
      
      if (startDate && itemDate < new Date(startDate)) return false;
      if (endDate && itemDate > new Date(endDate)) return false;
    }
    
    return true;
  });
};

// تجميع إحصائيات البحث
export const getSearchStats = (results: any[]): {
  total: number;
  byType: Record<string, number>;
  avgRating: number;
  priceRange: { min: number; max: number };
} => {
  const stats = {
    total: results.length,
    byType: {} as Record<string, number>,
    avgRating: 0,
    priceRange: { min: 0, max: 0 }
  };
  
  results.forEach(item => {
    // إحصائيات النوع
    stats.byType[item.type] = (stats.byType[item.type] || 0) + 1;
    
    // متوسط التقييم
    if (item.rating) {
      stats.avgRating += item.rating;
    }
    
    // نطاق الأسعار
    if (item.price !== undefined) {
      if (stats.priceRange.min === 0 || item.price < stats.priceRange.min) {
        stats.priceRange.min = item.price;
      }
      if (item.price > stats.priceRange.max) {
        stats.priceRange.max = item.price;
      }
    }
  });
  
  if (results.length > 0) {
    stats.avgRating = stats.avgRating / results.length;
  }
  
  return stats;
};

// حفظ وإدارة الذاكرة المؤقتة
export class SearchCache {
  private static instance: SearchCache;
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>();
  
  static getInstance(): SearchCache {
    if (!SearchCache.instance) {
      SearchCache.instance = new SearchCache();
    }
    return SearchCache.instance;
  }
  
  set(key: string, data: any, ttl: number = SEARCH_CONFIG.CACHE_TTL): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }
  
  get(key: string): any | null {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() - item.timestamp > item.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return item.data;
  }
  
  clear(): void {
    this.cache.clear();
  }
  
  generateKey(query: string, type: SearchType, filters: SearchFilters): string {
    return `${query}_${type}_${JSON.stringify(filters)}`;
  }
}

// تصدير مثيل الذاكرة المؤقتة
export const searchCache = SearchCache.getInstance();

// تأخير تنفيذ الدوال (Debounce)
export const debounce = <T extends (...args: any[]) => void>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

// تنسيق النتائج للعرض
export const formatResultForDisplay = (result: any) => {
  return {
    ...result,
    // تنسيق السعر
    formatted_price: result.price ? `${result.price} ريال` : '',
    // تنسيق التاريخ
    formatted_date: new Date(result.created_at).toLocaleDateString('ar-SA'),
    // تنسيق التقييم
    formatted_rating: result.rating ? '★'.repeat(Math.floor(result.rating)) + '☆'.repeat(5 - Math.floor(result.rating)) : '',
    // اقتطاع النص
    truncated_description: result.description ? result.description.substring(0, 150) + '...' : '',
    // تحديد الفئة بلون
    category_color: getCategoryColor(result.category)
  };
};

// تحديد لون الفئة
const getCategoryColor = (category: string): string => {
  const colors: Record<string, string> = {
    'فساتين': 'bg-pink-100 text-pink-800',
    'أحذية': 'bg-blue-100 text-blue-800',
    'حقائب': 'bg-purple-100 text-purple-800',
    'إكسسوارات': 'bg-yellow-100 text-yellow-800',
    'ملابس نوم': 'bg-indigo-100 text-indigo-800'
  };
  
  return colors[category] || 'bg-gray-100 text-gray-800';
};

// تصدير عام
export default {
  cleanSearchQuery,
  getSearchTerms,
  filtersToQueryParams,
  queryParamsToFilters,
  buildSearchURL,
  updateSearchURL,
  getSearchParamsFromURL,
  detectSearchType,
  calculateRelevanceScore,
  sortResults,
  applyAdvancedFilters,
  getSearchStats,
  searchCache,
  debounce,
  formatResultForDisplay,
  SEARCH_CONFIG
};