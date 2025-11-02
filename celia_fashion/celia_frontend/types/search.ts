/**
 * أنواع البيانات لنظام البحث الذكي
 * CELIA FASHION - Advanced Search System
 */

// أنواع البحث
export enum SearchType {
  ALL = 'all',
  PRODUCTS = 'products',
  ARTICLES = 'articles',
  USERS = 'users'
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

// حالة البحث
export enum SearchStatus {
  IDLE = 'idle',
  SEARCHING = 'searching',
  SUCCESS = 'success',
  ERROR = 'error',
  LOADING = 'loading'
}

// ترتيب النتائج
export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc'
}

// حقل الترتيب
export enum SortField {
  RELEVANCE = 'relevance',
  NAME = 'name',
  PRICE = 'price',
  RATING = 'rating',
  DATE = 'created_at',
  UPDATED = 'updated_at',
  VIEWS = 'views'
}

// عناصر البحث
export interface SearchResult {
  id: number;
  type: 'product' | 'article' | 'user';
  name: string;
  title: string;
  description: string;
  content?: string;
  category?: string;
  price?: number;
  status: string;
  rating?: number;
  featured?: boolean;
  image?: string;
  stock?: number;
  email?: string;
  role?: string;
  avatar?: string;
  views?: number;
  created_at: string;
  updated_at?: string;
  relevance_score?: number;
}

// إعدادات البحث
export interface SearchOptions {
  query: string;
  type: SearchType;
  sortBy: SortField;
  sortOrder: SortOrder;
  page: number;
  limit: number;
  filters: SearchFilters;
}

// فلاتر البحث
export interface SearchFilters {
  // فلاتر عامة
  status?: string | string[];
  createdAt?: [Date | null, Date | null];
  updatedAt?: [Date | null, Date | null];
  
  // فلاتر المنتجات
  category?: string | string[];
  priceRange?: [number | null, number | null];
  rating?: number;
  featured?: boolean;
  inventoryStatus?: string[];
  
  // فلاتر المقالات
  articleStatus?: string[];
  tags?: string[];
  
  // فلاتر المستخدمين
  userRole?: string[];
  userStatus?: string[];
  isActive?: boolean;
}

// اقتراحات البحث
export interface SearchSuggestion {
  text: string;
  type: 'product' | 'article' | 'user' | 'category' | 'tag';
  category: string;
  relevance: number;
  id?: number;
  image?: string;
  price?: number;
  excerpt?: string;
  email?: string;
  avatar?: string;
}

// اقتراحات الإكمال التلقائي
export interface AutocompleteItem {
  value: string;
  label: string;
  type: string;
  category?: string;
  relevance?: number;
}

// فلتر محفوظ
export interface SavedFilter {
  id: number;
  name: string;
  description?: string;
  options: SearchFilters;
  is_default: boolean;
  is_public: boolean;
  usage_count: number;
  created_at: string;
  updated_at?: string;
  last_used?: string;
}

// البحث المحفوظ
export interface SavedSearch {
  id: number;
  name: string;
  query: string;
  type: SearchType;
  filters: SearchFilters;
  created_at: string;
  last_used?: string;
  usage_count: number;
}

// تاريخ البحث
export interface SearchHistory {
  id: number;
  query: string;
  type: SearchType;
  results_count: number;
  execution_time: number;
  created_at: string;
  user_id?: number;
}

// تحليلات البحث
export interface SearchAnalytics {
  period_days: number;
  total_searches: number;
  unique_queries: number;
  avg_results_per_search: number;
  avg_execution_time: number;
  search_type_breakdown: Record<string, number>;
  top_queries: Array<{
    query: string;
    count: number;
  }>;
}

// عمليات البحث الشائعة
export interface TrendingSearch {
  query: string;
  count: number;
  avg_time: number;
}

// مقاييس الأداء
export interface PerformanceMetrics {
  avg_response_time: number;
  queries_per_day: number;
  success_rate: number;
  cache_hit_rate: number;
  top_search_terms: string[];
  most_searched_categories: string[];
  search_performance_by_hour: Record<string, number>;
}

// إعدادات البحث المتقدمة
export interface AdvancedSearchConfig {
  enableVoiceSearch: boolean;
  enableAutocomplete: boolean;
  enableFuzzySearch: boolean;
  enableSuggestions: boolean;
  maxResults: number;
  cacheTimeout: number;
  debounceDelay: number;
}

// حالة المتجر
export interface SearchStoreState {
  // حالة البحث
  status: SearchStatus;
  query: string;
  options: SearchOptions;
  results: SearchResult[];
  suggestions: SearchSuggestion[];
  autocomplete: AutocompleteItem[];
  
  // الفلاتر
  activeFilters: SearchFilters;
  availableFilters: Record<string, any>;
  
  // التاريخ والذاكرة
  searchHistory: SearchHistory[];
  recentSearches: string[];
  
  // الإعدادات
  settings: AdvancedSearchConfig;
  
  // الصفحات والإحصائيات
  totalResults: number;
  currentPage: number;
  totalPages: number;
  executionTime: number;
  
  // التحميل والحالة
  isLoading: boolean;
  isLoadingSuggestions: boolean;
  showSuggestions: boolean;
  error?: string;
}

// إعدادات البحث العامة
export const DEFAULT_SEARCH_OPTIONS: SearchOptions = {
  query: '',
  type: SearchType.ALL,
  sortBy: SortField.RELEVANCE,
  sortOrder: SortOrder.DESC,
  page: 1,
  limit: 20,
  filters: {}
};

// إعدادات الفلاتر الافتراضية
export const DEFAULT_FILTERS: SearchFilters = {};

// إعدادات البحث المتقدمة الافتراضية
export const DEFAULT_SEARCH_CONFIG: AdvancedSearchConfig = {
  enableVoiceSearch: true,
  enableAutocomplete: true,
  enableFuzzySearch: true,
  enableSuggestions: true,
  maxResults: 100,
  cacheTimeout: 300, // 5 دقائق
  debounceDelay: 300  // 300ms
};

// فئات المنتجات المتاحة
export const PRODUCT_CATEGORIES = [
  'فساتين',
  'أحذية',
  'حقائب',
  'إكسسوارات',
  'ملابس نوم',
  'ملابس نسائية'
];

// حالات المنتجات
export const PRODUCT_STATUSES = [
  'active',
  'inactive',
  'out_of_stock',
  'discontinued'
];

// حالات المخزون
export const INVENTORY_STATUSES = [
  'متوفر',
  'غير متوفر',
  'نفد من المخزون',
  'طلب مسبق'
];

// حالات المقالات
export const ARTICLE_STATUSES = [
  'published',
  'draft',
  'pending',
  'deleted',
  'archived'
];

// أدوار المستخدمين
export const USER_ROLES = [
  'عميل',
  'مدير',
  'محرر',
  'عميل VIP',
  'عميل مميز'
];

// حالات المستخدمين
export const USER_STATUSES = [
  'نشط',
  'محظور',
  'معطل',
  'معلق',
  'محذوف'
];

// حزم التصدير المدعومة
export const EXPORT_FORMATS = [
  { value: 'csv', label: 'CSV', extension: '.csv' },
  { value: 'json', label: 'JSON', extension: '.json' },
  { value: 'excel', label: 'Excel', extension: '.xlsx' },
  { value: 'pdf', label: 'PDF', extension: '.pdf' }
];

// الحقول المتاحة للتصدير
export const EXPORTABLE_FIELDS = {
  products: [
    { key: 'id', label: 'المعرف', type: 'number' },
    { key: 'name', label: 'اسم المنتج', type: 'text' },
    { key: 'description', label: 'الوصف', type: 'text' },
    { key: 'category', label: 'الفئة', type: 'text' },
    { key: 'price', label: 'السعر', type: 'number' },
    { key: 'status', label: 'الحالة', type: 'text' },
    { key: 'rating', label: 'التقييم', type: 'number' },
    { key: 'stock', label: 'المخزون', type: 'number' },
    { key: 'created_at', label: 'تاريخ الإنشاء', type: 'date' }
  ],
  articles: [
    { key: 'id', label: 'المعرف', type: 'number' },
    { key: 'title', label: 'العنوان', type: 'text' },
    { key: 'excerpt', label: 'الملخص', type: 'text' },
    { key: 'category', label: 'الفئة', type: 'text' },
    { key: 'status', label: 'الحالة', type: 'text' },
    { key: 'views', label: 'المشاهدات', type: 'number' },
    { key: 'created_at', label: 'تاريخ الإنشاء', type: 'date' }
  ],
  users: [
    { key: 'id', label: 'المعرف', type: 'number' },
    { key: 'full_name', label: 'الاسم الكامل', type: 'text' },
    { key: 'email', label: 'البريد الإلكتروني', type: 'text' },
    { key: 'role', label: 'الدور', type: 'text' },
    { key: 'status', label: 'الحالة', type: 'text' },
    { key: 'is_active', label: 'نشط', type: 'boolean' },
    { key: 'created_at', label: 'تاريخ الإنشاء', type: 'date' }
  ]
};

// استدعاء API
export interface SearchAPIResponse<T = any> {
  data: T;
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  execution_time?: number;
  query?: string;
  search_type?: SearchType;
  filters_applied?: SearchFilters;
  suggestions?: SearchSuggestion[];
  autocomplete?: AutocompleteItem[];
  aggregations?: Record<string, any>;
  performance_metrics?: Record<string, any>;
}