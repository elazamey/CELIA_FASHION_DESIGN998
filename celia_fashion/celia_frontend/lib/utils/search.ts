import { type ClassValue, clsx } from "clsx";

// فئات البحث
export enum SearchType {
  PRODUCTS = 'products',
  ARTICLES = 'articles',
  USERS = 'users',
  ALL = 'all'
}

// أنواع الفلاتر
export enum FilterType {
  TEXT = 'text',
  SELECT = 'select',
  MULTI_SELECT = 'multi_select',
  DATE_RANGE = 'date_range',
  PRICE_RANGE = 'price_range',
  NUMBER_RANGE = 'number_range',
  BOOLEAN = 'boolean',
  RATING = 'rating'
}

// خيارات البحث
export interface SearchOptions {
  query: string;
  type: SearchType;
  filters: SearchFilters;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

// فلاتر البحث
export interface SearchFilters {
  category?: string[];
  status?: string[];
  priceRange?: [number, number];
  dateRange?: [Date | null, Date | null];
  rating?: number;
  featured?: boolean;
  isActive?: boolean;
  createdAt?: [Date | null, Date | null];
  updatedAt?: [Date | null, Date | null];
  userRole?: string[];
  userStatus?: string[];
  articleStatus?: string[];
  productStatus?: string[];
  inventoryStatus?: string[];
  customFilters?: Record<string, any>;
}

// فلتر محفوظ
export interface SavedFilter {
  id: string;
  name: string;
  description?: string;
  options: SearchOptions;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// نتيجة البحث
export interface SearchResult<T = any> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  aggregations?: Record<string, any>;
}

// اقتراح البحث
export interface SearchSuggestion {
  text: string;
  type: 'query' | 'category' | 'filter' | 'autocomplete';
  relevance: number;
  icon?: string;
  description?: string;
}

// تهيئة خيارات البحث الافتراضية
export const getDefaultSearchOptions = (): SearchOptions => ({
  query: '',
  type: SearchType.ALL,
  filters: {},
  sortBy: 'createdAt',
  sortOrder: 'desc',
  limit: 20,
  offset: 0
});

// تنظيف النص للبحث
export const cleanSearchText = (text: string): string => {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\w\sأ-ي]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

// البحث الضبابي (Fuzzy Search)
export const fuzzySearch = (text: string, searchTerms: string[]): number => {
  const cleanText = cleanSearchText(searchTerms.join(' '));
  const searchText = cleanSearchText(text);
  
  if (searchText.includes(cleanText)) {
    return 1.0; // تطابق كامل
  }
  
  // حساب التشابه باستخدام Levenshtein Distance
  const maxDistance = Math.max(searchText.length, cleanText.length) / 4;
  let distance = 0;
  
  for (let i = 0; i < Math.min(searchText.length, cleanText.length); i++) {
    if (searchText[i] !== cleanText[i]) {
      distance++;
      if (distance > maxDistance) {
        return 0;
      }
    }
  }
  
  return Math.max(0, 1 - distance / searchText.length);
};

// البحث النصي المتقدم
export const advancedTextSearch = (
  text: string,
  searchTerms: string[],
  fields: string[]
): number => {
  const cleanText = cleanSearchText(text);
  const searchText = cleanSearchText(searchTerms.join(' '));
  
  if (!searchText) return 0;
  
  let score = 0;
  const terms = searchText.split(' ');
  
  // البحث في بداية النص
  for (const term of terms) {
    if (cleanText.startsWith(term)) {
      score += 10;
    }
  }
  
  // البحث الدقيق
  for (const term of terms) {
    if (cleanText.includes(term)) {
      score += 5;
    }
  }
  
  // البحث الضبابي
  for (const term of terms) {
    score += fuzzySearch(term, [text]) * 2;
  }
  
  return score;
};

// توليد اقتراحات البحث
export const generateSearchSuggestions = async (
  query: string,
  type: SearchType,
  apiEndpoint?: string
): Promise<SearchSuggestion[]> => {
  if (!query || query.length < 2) return [];
  
  const suggestions: SearchSuggestion[] = [];
  const cleanedQuery = cleanSearchText(query);
  
  // اقتراحات حسب النوع
  switch (type) {
    case SearchType.PRODUCTS:
      suggestions.push(
        { text: `${query} فساتين`, type: 'query', relevance: 0.9, icon: '👗' },
        { text: `${query} أحذية`, type: 'query', relevance: 0.8, icon: '👠' },
        { text: `${query} حقائب`, type: 'query', relevance: 0.7, icon: '👜' }
      );
      break;
      
    case SearchType.ARTICLES:
      suggestions.push(
        { text: `${query} موضة`, type: 'query', relevance: 0.9, icon: '📰' },
        { text: `${query} نصائح`, type: 'query', relevance: 0.8, icon: '💡' },
        { text: `${query} أزياء`, type: 'query', relevance: 0.7, icon: '✨' }
      );
      break;
      
    case SearchType.USERS:
      suggestions.push(
        { text: `${query} عملاء`, type: 'query', relevance: 0.9, icon: '👥' },
        { text: `${query} عملاء VIP`, type: 'query', relevance: 0.8, icon: '👑' },
        { text: `${query} محرر`, type: 'query', relevance: 0.7, icon: '✏️' }
      );
      break;
      
    case SearchType.ALL:
      suggestions.push(
        { text: query, type: 'autocomplete', relevance: 0.9, icon: '🔍' }
      );
      break;
  }
  
  // إضافة اقتراحات الفلاتر
  suggestions.push(
    { text: `تصفية: نشط`, type: 'filter', relevance: 0.6, description: 'العناصر النشطة فقط' },
    { text: `تصفية: مميز`, type: 'filter', relevance: 0.6, description: 'العناصر المميزة فقط' }
  );
  
  // جلب اقتراحات من API إذا كان متوفراً
  if (apiEndpoint) {
    try {
      const response = await fetch(`${apiEndpoint}/suggestions?q=${encodeURIComponent(query)}&type=${type}`);
      if (response.ok) {
        const apiSuggestions = await response.json();
        suggestions.push(...apiSuggestions);
      }
    } catch (error) {
      console.error('Error fetching search suggestions:', error);
    }
  }
  
  // ترتيب وتنظيف الاقتراحات
  return suggestions
    .filter(s => s.text.toLowerCase().includes(cleanedQuery))
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, 10);
};

// بناء query string للبحث
export const buildSearchQuery = (options: SearchOptions): string => {
  const params = new URLSearchParams();
  
  if (options.query) params.set('q', options.query);
  if (options.type) params.set('type', options.type);
  if (options.sortBy) params.set('sortBy', options.sortBy);
  if (options.sortOrder) params.set('sortOrder', options.sortOrder);
  if (options.limit) params.set('limit', options.limit.toString());
  if (options.offset) params.set('offset', options.offset.toString());
  
  // إضافة الفلاتر
  Object.entries(options.filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      if (Array.isArray(value) && value.length > 0) {
        params.set(key, value.join(','));
      } else if (!Array.isArray(value)) {
        params.set(key, value.toString());
      }
    }
  });
  
  return params.toString();
};

// تحليل الأداء للبحث
export const analyzeSearchPerformance = (
  results: SearchResult[],
  options: SearchOptions
): {
  responseTime: number;
  resultsCount: number;
  suggestions: string[];
  recommendations: string[];
} => {
  const responseTime = Date.now();
  const resultsCount = results.reduce((sum, result) => sum + result.data.length, 0);
  
  const suggestions: string[] = [];
  const recommendations: string[] = [];
  
  if (resultsCount === 0) {
    suggestions.push('تحقق من كتابة الكلمات بشكل صحيح');
    suggestions.push('جرب مصطلحات بحث أخرى');
    suggestions.push('تقليل عدد الفلاتر المطبقة');
  } else if (resultsCount > 1000) {
    recommendations.push('استخدم فلاتر أكثر تحديداً لتحسين النتائج');
    recommendations.push('حدد فترة زمنية أضيق');
  }
  
  return {
    responseTime,
    resultsCount,
    suggestions,
    recommendations
  };
};

// تصدير النتائج
export const exportSearchResults = (
  results: SearchResult[],
  format: 'csv' | 'json' | 'excel',
  filename?: string
): void => {
  const exportData = results.flatMap(result => result.data);
  const timestamp = new Date().toISOString().split('T')[0];
  const defaultFilename = `search-results-${timestamp}`;
  
  switch (format) {
    case 'csv':
      exportToCSV(exportData, filename || defaultFilename);
      break;
    case 'json':
      exportToJSON(exportData, filename || defaultFilename);
      break;
    case 'excel':
      exportToExcel(exportData, filename || defaultFilename);
      break;
  }
};

// تصدير إلى CSV
const exportToCSV = (data: any[], filename: string): void => {
  if (data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        return typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value;
      }).join(',')
    )
  ].join('\n');
  
  downloadFile(csvContent, `${filename}.csv`, 'text/csv');
};

// تصدير إلى JSON
const exportToJSON = (data: any[], filename: string): void => {
  const jsonContent = JSON.stringify(data, null, 2);
  downloadFile(jsonContent, `${filename}.json`, 'application/json');
};

// تصدير إلى Excel (CSV بصيغة Excel)
const exportToExcel = (data: any[], filename: string): void => {
  exportToCSV(data, filename);
};

// تحميل الملف
const downloadFile = (content: string, filename: string, contentType: string): void => {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// التحقق من صحة الفلاتر
export const validateFilters = (filters: SearchFilters): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  // التحقق من نطاق السعر
  if (filters.priceRange) {
    const [min, max] = filters.priceRange;
    if (min < 0 || max < 0 || min > max) {
      errors.push('نطاق السعر غير صحيح');
    }
  }
  
  // التحقق من نطاق التاريخ
  if (filters.dateRange) {
    const [start, end] = filters.dateRange;
    if (start && end && start > end) {
      errors.push('تاريخ البداية يجب أن يكون قبل تاريخ النهاية');
    }
  }
  
  // التحقق من التقييم
  if (filters.rating && (filters.rating < 0 || filters.rating > 5)) {
    errors.push('التقييم يجب أن يكون بين 0 و 5');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// تثبيت/إلغاء تثبيت الكلاسات
export const cn = (...inputs: ClassValue[]) => {
  return clsx(inputs);
};