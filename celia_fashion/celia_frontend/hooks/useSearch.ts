/**
 * خطاف البحث الذكي المتقدم
 * CELIA FASHION - Advanced Search Hook
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  SearchResult, 
  SearchSuggestion, 
  AutocompleteItem,
  SearchHistory,
  SearchOptions,
  SearchFilters,
  SearchType,
  SortField,
  SortOrder,
  SearchAnalytics,
  PerformanceMetrics,
  DEFAULT_SEARCH_OPTIONS,
  DEFAULT_FILTERS,
  SearchStatus
} from '../types/search';
import { 
  searchCache,
  debounce,
  updateSearchURL,
  getSearchParamsFromURL,
  detectSearchType,
  cleanSearchQuery,
  applyAdvancedFilters,
  sortResults
} from '../utils/searchUtils';

interface UseSearchReturn {
  // حالة البحث
  results: SearchResult[];
  isLoading: boolean;
  isLoadingSuggestions: boolean;
  error: string | null;
  status: SearchStatus;
  query: string;
  searchType: SearchType;
  filters: SearchFilters;
  
  // إحصائيات
  totalResults: number;
  currentPage: number;
  totalPages: number;
  executionTime: number;
  
  // البيانات المساعدة
  suggestions: SearchSuggestion[];
  autocomplete: AutocompleteItem[];
  searchHistory: SearchHistory[];
  recentSearches: string[];
  
  // دوال البحث
  search: (options?: Partial<SearchOptions>) => Promise<void>;
  searchWithQuery: (query: string, type?: SearchType) => Promise<void>;
  searchWithFilters: (filters: SearchFilters) => Promise<void>;
  clearResults: () => void;
  clearError: () => void;
  
  // دوال الاقتراحات
  getSuggestions: (query: string) => Promise<void>;
  getAutocomplete: (query: string) => Promise<void>;
  clearSuggestions: () => void;
  
  // دوال الفلاتر
  updateFilters: (filters: Partial<SearchFilters>) => void;
  clearFilters: () => void;
  resetSearch: () => void;
  
  // دوال التصفح
  goToPage: (page: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  
  // دوال متقدمة
  exportResults: (format: string, fields: string[]) => Promise<any>;
  saveSearch: (name: string) => Promise<any>;
  getAnalytics: (days?: number) => Promise<SearchAnalytics | null>;
  getPerformanceMetrics: () => Promise<PerformanceMetrics | null>;
}

interface UseSearchOptions {
  enableAutoSearch?: boolean;
  enableURLSync?: boolean;
  enableCache?: boolean;
  debounceDelay?: number;
  cacheTimeout?: number;
  initialQuery?: string;
  initialSearchType?: SearchType;
  initialFilters?: SearchFilters;
  onSearchStart?: () => void;
  onSearchSuccess?: (results: SearchResult[], total: number) => void;
  onSearchError?: (error: string) => void;
}

const useSearch = (options: UseSearchOptions = {}): UseSearchReturn => {
  // الإعدادات الافتراضية
  const {
    enableAutoSearch = false,
    enableURLSync = true,
    enableCache = true,
    debounceDelay = 300,
    cacheTimeout = 300000, // 5 دقائق
    initialQuery = '',
    initialSearchType = SearchType.ALL,
    initialFilters = {},
    onSearchStart,
    onSearchSuccess,
    onSearchError
  } = options;

  // حالة البحث
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<SearchStatus>(SearchStatus.IDLE);
  
  // بيانات البحث
  const [query, setQuery] = useState(initialQuery);
  const [searchType, setSearchType] = useState<SearchType>(initialSearchType);
  const [filters, setFilters] = useState<SearchFilters>({ ...DEFAULT_FILTERS, ...initialFilters });
  
  // إحصائيات
  const [totalResults, setTotalResults] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [executionTime, setExecutionTime] = useState(0);
  
  // البيانات المساعدة
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [autocomplete, setAutocomplete] = useState<AutocompleteItem[]>([]);
  const [searchHistory, setSearchHistory] = useState<SearchHistory[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>(
    JSON.parse(localStorage.getItem('recentSearches') || '[]')
  );

  // المراجع
  const abortControllerRef = useRef<AbortController | null>(null);
  const isInitialized = useRef(false);

  // إعداد الذاكرة المؤقتة
  useEffect(() => {
    if (enableCache) {
      searchCache.set = (key: string, data: any, ttl: number = cacheTimeout) => {
        searchCache.set(key, data, ttl);
      };
    }
  }, [enableCache, cacheTimeout]);

  // تهيئة البحث من URL
  useEffect(() => {
    if (!isInitialized.current && enableURLSync) {
      const urlParams = getSearchParamsFromURL();
      
      if (urlParams.query) setQuery(urlParams.query);
      if (urlParams.type) setSearchType(urlParams.type);
      if (Object.keys(urlParams.filters).length > 0) {
        setFilters({ ...DEFAULT_FILTERS, ...urlParams.filters });
      }
      
      isInitialized.current = true;
    }
  }, [enableURLSync]);

  // دالة البحث الرئيسية
  const search = useCallback(async (searchOptions?: Partial<SearchOptions>) => {
    // إلغاء الطلب السابق
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // إنشاء AbortController جديد
    abortControllerRef.current = new AbortController();
    const { signal } = abortControllerRef.current;

    try {
      setIsLoading(true);
      setStatus(SearchStatus.SEARCHING);
      setError(null);
      onSearchStart?.();

      // دمج الخيارات
      const finalOptions: SearchOptions = {
        query,
        type: searchType,
        sortBy: SortField.RELEVANCE,
        sortOrder: SortOrder.DESC,
        page: currentPage,
        limit: 20,
        filters,
        ...searchOptions
      };

      // التحقق من الذاكرة المؤقتة
      if (enableCache) {
        const cacheKey = searchCache.generateKey(finalOptions.query, finalOptions.type, finalOptions.filters);
        const cachedResults = searchCache.get(cacheKey);
        
        if (cachedResults) {
          setResults(cachedResults.data);
          setTotalResults(cachedResults.total);
          setTotalPages(cachedResults.totalPages);
          setExecutionTime(cachedResults.executionTime);
          setStatus(SearchStatus.SUCCESS);
          setIsLoading(false);
          return;
        }
      }

      // بناء معاملات الطلب
      const searchParams = new URLSearchParams();
      searchParams.append('q', finalOptions.query);
      searchParams.append('type', finalOptions.type);
      searchParams.append('sortBy', finalOptions.sortBy);
      searchParams.append('sortOrder', finalOptions.sortOrder);
      searchParams.append('page', finalOptions.page.toString());
      searchParams.append('limit', finalOptions.limit.toString());

      // إضافة الفلاتر
      Object.entries(finalOptions.filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value) && value.length > 0) {
            searchParams.append(key, JSON.stringify(value));
          } else if (!Array.isArray(value)) {
            searchParams.append(key, value.toString());
          }
        }
      });

      // تنفيذ الطلب
      const response = await fetch(`/api/admin/search/advanced?${searchParams}`, {
        signal
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // معالجة النتائج
      const processedResults = data.data || [];
      const processedFilters = applyAdvancedFilters(processedResults, finalOptions.filters);
      const finalResults = sortResults(processedFilters, finalOptions.sortBy, finalOptions.sortOrder);

      setResults(finalResults);
      setTotalResults(data.total || finalResults.length);
      setTotalPages(data.totalPages || 0);
      setExecutionTime(data.execution_time || 0);
      setStatus(SearchStatus.SUCCESS);

      // حفظ في الذاكرة المؤقتة
      if (enableCache) {
        const cacheKey = searchCache.generateKey(finalOptions.query, finalOptions.type, finalOptions.filters);
        searchCache.set(cacheKey, {
          data: finalResults,
          total: data.total || finalResults.length,
          totalPages: data.totalPages || 0,
          executionTime: data.execution_time || 0
        });
      }

      // حفظ في تاريخ البحث
      if (finalOptions.query) {
        const newRecentSearches = [
          finalOptions.query,
          ...recentSearches.filter(q => q !== finalOptions.query)
        ].slice(0, 10);
        
        setRecentSearches(newRecentSearches);
        localStorage.setItem('recentSearches', JSON.stringify(newRecentSearches));
      }

      onSearchSuccess?.(finalResults, data.total || finalResults.length);

    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        const errorMessage = err.message || 'حدث خطأ في البحث';
        setError(errorMessage);
        setStatus(SearchStatus.ERROR);
        onSearchError?.(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  }, [query, searchType, filters, currentPage, enableCache, onSearchStart, onSearchSuccess, onSearchError, recentSearches]);

  // البحث مع استعلام
  const searchWithQuery = useCallback(async (searchQuery: string, type?: SearchType) => {
    const cleanedQuery = cleanSearchQuery(searchQuery);
    setQuery(cleanedQuery);
    
    if (type) {
      setSearchType(type);
    } else {
      // تحديد النوع تلقائياً
      const detectedType = detectSearchType(cleanedQuery);
      setSearchType(detectedType);
    }
    
    setCurrentPage(1);
    
    // تحديث URL
    if (enableURLSync) {
      updateSearchURL(cleanedQuery, type || detectSearchType(cleanedQuery), filters);
    }
    
    await search({ query: cleanedQuery, type: type || detectSearchType(cleanedQuery) });
  }, [search, enableURLSync, filters]);

  // البحث مع فلاتر
  const searchWithFilters = useCallback(async (newFilters: SearchFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
    
    // تحديث URL
    if (enableURLSync) {
      updateSearchURL(query, searchType, newFilters);
    }
    
    await search({ filters: newFilters });
  }, [search, enableURLSync, query, searchType]);

  // تحديث الفلاتر
  const updateFilters = useCallback((newFilters: Partial<SearchFilters>) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
    
    if (enableAutoSearch) {
      searchWithFilters(updatedFilters);
    }
  }, [filters, searchWithFilters, enableAutoSearch]);

  // مسح النتائج
  const clearResults = useCallback(() => {
    setResults([]);
    setTotalResults(0);
    setTotalPages(0);
    setExecutionTime(0);
    setError(null);
    setStatus(SearchStatus.IDLE);
  }, []);

  // مسح الخطأ
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // مسح الاقتراحات
  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
    setAutocomplete([]);
  }, []);

  // مسح الفلاتر
  const clearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    if (enableAutoSearch) {
      search({ filters: DEFAULT_FILTERS });
    }
  }, [search, enableAutoSearch]);

  // إعادة تعيين البحث
  const resetSearch = useCallback(() => {
    setQuery('');
    setSearchType(SearchType.ALL);
    setFilters(DEFAULT_FILTERS);
    setCurrentPage(1);
    clearResults();
    clearSuggestions();
    
    if (enableURLSync) {
      updateSearchURL('', SearchType.ALL, DEFAULT_FILTERS);
    }
  }, [clearResults, clearSuggestions, enableURLSync]);

  // الانتقال للصفحة
  const goToPage = useCallback(async (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      setCurrentPage(page);
      
      if (enableURLSync) {
        updateSearchURL(query, searchType, filters, SortField.RELEVANCE, SortOrder.DESC, page);
      }
      
      await search({ page });
    }
  }, [currentPage, totalPages, search, enableURLSync, query, searchType, filters]);

  // الصفحة التالية
  const nextPage = useCallback(() => {
    goToPage(currentPage + 1);
  }, [goToPage, currentPage]);

  // الصفحة السابقة
  const prevPage = useCallback(() => {
    goToPage(currentPage - 1);
  }, [goToPage, currentPage]);

  // الحصول على الاقتراحات
  const getSuggestions = useCallback(async (suggestionQuery: string) => {
    if (!suggestionQuery || suggestionQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      setIsLoadingSuggestions(true);
      
      const searchParams = new URLSearchParams();
      searchParams.append('q', suggestionQuery);
      searchParams.append('type', searchType);
      searchParams.append('limit', '10');

      const response = await fetch(`/api/admin/search/smart-suggestions?${searchParams}`);
      
      if (response.ok) {
        const data = await response.json();
        setSuggestions(data.suggestions || []);
      }
    } catch (err) {
      console.error('Error getting suggestions:', err);
    } finally {
      setIsLoadingSuggestions(false);
    }
  }, [searchType]);

  // الحصول على الإكمال التلقائي
  const getAutocomplete = useCallback(async (autocompleteQuery: string) => {
    if (!autocompleteQuery || autocompleteQuery.length < 2) {
      setAutocomplete([]);
      return;
    }

    try {
      const searchParams = new URLSearchParams();
      searchParams.append('q', autocompleteQuery);
      searchParams.append('type', searchType);

      const response = await fetch(`/api/admin/search/autocomplete?${searchParams}`);
      
      if (response.ok) {
        const data = await response.json();
        setAutocomplete(data.autocomplete || []);
      }
    } catch (err) {
      console.error('Error getting autocomplete:', err);
    }
  }, [searchType]);

  // تصدير النتائج
  const exportResults = useCallback(async (format: string, fields: string[]) => {
    try {
      const response = await fetch('/api/admin/search/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: { query, type: searchType, filters },
          format,
          fields
        })
      });

      if (response.ok) {
        return await response.json();
      } else {
        throw new Error('Failed to export results');
      }
    } catch (err) {
      console.error('Error exporting results:', err);
      throw err;
    }
  }, [query, searchType, filters]);

  // حفظ البحث
  const saveSearch = useCallback(async (name: string) => {
    try {
      const response = await fetch('/api/admin/search/save-search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          query,
          type: searchType,
          filters
        })
      });

      if (response.ok) {
        return await response.json();
      } else {
        throw new Error('Failed to save search');
      }
    } catch (err) {
      console.error('Error saving search:', err);
      throw err;
    }
  }, [query, searchType, filters]);

  // الحصول على التحليلات
  const getAnalytics = useCallback(async (days?: number) => {
    try {
      const params = days ? `?days=${days}` : '';
      const response = await fetch(`/api/admin/search/analytics${params}`);
      
      if (response.ok) {
        return await response.json();
      }
    } catch (err) {
      console.error('Error getting analytics:', err);
    }
    return null;
  }, []);

  // الحصول على مقاييس الأداء
  const getPerformanceMetrics = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/search/performance-metrics');
      
      if (response.ok) {
        return await response.json();
      }
    } catch (err) {
      console.error('Error getting performance metrics:', err);
    }
    return null;
  }, []);

  // البحث التلقائي مع التأخير
  const debouncedSearch = useCallback(
    debounce(() => {
      if (enableAutoSearch && query.trim()) {
        search();
      }
    }, debounceDelay),
    [enableAutoSearch, search, debounceDelay, query]
  );

  // تحديث البحث عند تغيير الاستعلام
  useEffect(() => {
    debouncedSearch();
  }, [debouncedSearch]);

  // تنظيف عند إلغاء المكون
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    // حالة البحث
    results,
    isLoading,
    isLoadingSuggestions,
    error,
    status,
    query,
    searchType,
    filters,
    
    // إحصائيات
    totalResults,
    currentPage,
    totalPages,
    executionTime,
    
    // البيانات المساعدة
    suggestions,
    autocomplete,
    searchHistory,
    recentSearches,
    
    // دوال البحث
    search,
    searchWithQuery,
    searchWithFilters,
    clearResults,
    clearError,
    
    // دوال الاقتراحات
    getSuggestions,
    getAutocomplete,
    clearSuggestions,
    
    // دوال الفلاتر
    updateFilters,
    clearFilters,
    resetSearch,
    
    // دوال التصفح
    goToPage,
    nextPage,
    prevPage,
    
    // دوال متقدمة
    exportResults,
    saveSearch,
    getAnalytics,
    getPerformanceMetrics
  };
};

export default useSearch;