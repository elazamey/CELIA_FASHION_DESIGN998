/**
 * متجر البحث الذكي - React Context
 * CELIA FASHION - Advanced Search System
 */

import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { 
  SearchStoreState, 
  SearchOptions, 
  SearchFilters, 
  SearchResult, 
  SearchSuggestion,
  AutocompleteItem,
  SearchHistory,
  SavedFilter,
  SearchAnalytics,
  PerformanceMetrics,
  TrendingSearch,
  DEFAULT_SEARCH_OPTIONS,
  DEFAULT_FILTERS,
  DEFAULT_SEARCH_CONFIG,
  SearchType,
  SearchStatus,
  SortField,
  SortOrder
} from '../types/search';

// إجراءات المتجر
type SearchAction =
  | { type: 'SET_QUERY'; payload: string }
  | { type: 'SET_OPTIONS'; payload: Partial<SearchOptions> }
  | { type: 'SET_FILTERS'; payload: SearchFilters }
  | { type: 'UPDATE_FILTER'; payload: { key: string; value: any } }
  | { type: 'CLEAR_FILTERS' }
  | { type: 'SET_RESULTS'; payload: SearchResult[] }
  | { type: 'SET_SUGGESTIONS'; payload: SearchSuggestion[] }
  | { type: 'SET_AUTOCOMPLETE'; payload: AutocompleteItem[] }
  | { type: 'SET_SEARCH_HISTORY'; payload: SearchHistory[] }
  | { type: 'ADD_TO_RECENT_SEARCHES'; payload: string }
  | { type: 'CLEAR_RECENT_SEARCHES' }
  | { type: 'SET_STATUS'; payload: SearchStatus }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_LOADING_SUGGESTIONS'; payload: boolean }
  | { type: 'SET_SHOW_SUGGESTIONS'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | undefined }
  | { type: 'SET_TOTAL_RESULTS'; payload: number }
  | { type: 'SET_CURRENT_PAGE'; payload: number }
  | { type: 'SET_TOTAL_PAGES'; payload: number }
  | { type: 'SET_EXECUTION_TIME'; payload: number }
  | { type: 'SET_SETTINGS'; payload: Partial<typeof DEFAULT_SEARCH_CONFIG> }
  | { type: 'RESET_SEARCH' }
  | { type: 'CLEAR_RESULTS' };

// الحالة الأولية
const initialState: SearchStoreState = {
  status: SearchStatus.IDLE,
  query: '',
  options: DEFAULT_SEARCH_OPTIONS,
  results: [],
  suggestions: [],
  autocomplete: [],
  activeFilters: DEFAULT_FILTERS,
  availableFilters: {},
  searchHistory: [],
  recentSearches: JSON.parse(localStorage.getItem('recentSearches') || '[]'),
  settings: DEFAULT_SEARCH_CONFIG,
  totalResults: 0,
  currentPage: 1,
  totalPages: 0,
  executionTime: 0,
  isLoading: false,
  isLoadingSuggestions: false,
  showSuggestions: false,
  error: undefined
};

// المخفض (Reducer)
const searchReducer = (state: SearchStoreState, action: SearchAction): SearchStoreState => {
  switch (action.type) {
    case 'SET_QUERY':
      return { ...state, query: action.payload };
    
    case 'SET_OPTIONS':
      return { 
        ...state, 
        options: { ...state.options, ...action.payload }
      };
    
    case 'SET_FILTERS':
      return { 
        ...state, 
        activeFilters: action.payload 
      };
    
    case 'UPDATE_FILTER':
      return {
        ...state,
        activeFilters: {
          ...state.activeFilters,
          [action.payload.key]: action.payload.value
        }
      };
    
    case 'CLEAR_FILTERS':
      return { ...state, activeFilters: DEFAULT_FILTERS };
    
    case 'SET_RESULTS':
      return { ...state, results: action.payload };
    
    case 'SET_SUGGESTIONS':
      return { ...state, suggestions: action.payload };
    
    case 'SET_AUTOCOMPLETE':
      return { ...state, autocomplete: action.payload };
    
    case 'SET_SEARCH_HISTORY':
      return { ...state, searchHistory: action.payload };
    
    case 'ADD_TO_RECENT_SEARCHES':
      const newRecentSearches = [
        action.payload,
        ...state.recentSearches.filter(query => query !== action.payload)
      ].slice(0, 10); // الاحتفاظ بآخر 10 عمليات بحث
      
      localStorage.setItem('recentSearches', JSON.stringify(newRecentSearches));
      
      return { 
        ...state, 
        recentSearches: newRecentSearches 
      };
    
    case 'CLEAR_RECENT_SEARCHES':
      localStorage.removeItem('recentSearches');
      return { ...state, recentSearches: [] };
    
    case 'SET_STATUS':
      return { ...state, status: action.payload };
    
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_LOADING_SUGGESTIONS':
      return { ...state, isLoadingSuggestions: action.payload };
    
    case 'SET_SHOW_SUGGESTIONS':
      return { ...state, showSuggestions: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'SET_TOTAL_RESULTS':
      return { ...state, totalResults: action.payload };
    
    case 'SET_CURRENT_PAGE':
      return { ...state, currentPage: action.payload };
    
    case 'SET_EXECUTION_TIME':
      return { ...state, executionTime: action.payload };
    
    case 'SET_TOTAL_PAGES':
      return { ...state, totalPages: action.payload };
    
    case 'SET_SETTINGS':
      return { 
        ...state, 
        settings: { ...state.settings, ...action.payload }
      };
    
    case 'RESET_SEARCH':
      return {
        ...state,
        query: '',
        results: [],
        suggestions: [],
        autocomplete: [],
        activeFilters: DEFAULT_FILTERS,
        totalResults: 0,
        currentPage: 1,
        totalPages: 0,
        executionTime: 0,
        error: undefined,
        status: SearchStatus.IDLE
      };
    
    case 'CLEAR_RESULTS':
      return { 
        ...state, 
        results: [],
        totalResults: 0,
        totalPages: 0,
        executionTime: 0
      };
    
    default:
      return state;
  }
};

// سياق البحث
const SearchContext = createContext<{
  state: SearchStoreState;
  dispatch: React.Dispatch<SearchAction>;
} | null>(null);

// مزود السياق
export const SearchProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(searchReducer, initialState);

  return (
    <SearchContext.Provider value={{ state, dispatch }}>
      {children}
    </SearchContext.Provider>
  );
};

// خطاف استخدام البحث
export const useSearchStore = () => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearchStore must be used within SearchProvider');
  }
  return {
    ...context.state,
    // دوال مساعدة
    setQuery: (query: string) => dispatch({ type: 'SET_QUERY', payload: query }),
    setOptions: (options: Partial<SearchOptions>) => dispatch({ type: 'SET_OPTIONS', payload: options }),
    setFilters: (filters: SearchFilters) => dispatch({ type: 'SET_FILTERS', payload: filters }),
    updateFilter: (key: string, value: any) => dispatch({ type: 'UPDATE_FILTER', payload: { key, value } }),
    clearFilters: () => dispatch({ type: 'CLEAR_FILTERS' }),
    setResults: (results: SearchResult[]) => dispatch({ type: 'SET_RESULTS', payload: results }),
    setSuggestions: (suggestions: SearchSuggestion[]) => dispatch({ type: 'SET_SUGGESTIONS', payload: suggestions }),
    setAutocomplete: (autocomplete: AutocompleteItem[]) => dispatch({ type: 'SET_AUTOCOMPLETE', payload: autocomplete }),
    setSearchHistory: (history: SearchHistory[]) => dispatch({ type: 'SET_SEARCH_HISTORY', payload: history }),
    addToRecentSearches: (query: string) => dispatch({ type: 'ADD_TO_RECENT_SEARCHES', payload: query }),
    clearRecentSearches: () => dispatch({ type: 'CLEAR_RECENT_SEARCHES' }),
    setStatus: (status: SearchStatus) => dispatch({ type: 'SET_STATUS', payload: status }),
    setLoading: (loading: boolean) => dispatch({ type: 'SET_LOADING', payload: loading }),
    setLoadingSuggestions: (loading: boolean) => dispatch({ type: 'SET_LOADING_SUGGESTIONS', payload: loading }),
    showSuggestions: (show: boolean) => dispatch({ type: 'SET_SHOW_SUGGESTIONS', payload: show }),
    setError: (error: string | undefined) => dispatch({ type: 'SET_ERROR', payload: error }),
    setTotalResults: (total: number) => dispatch({ type: 'SET_TOTAL_RESULTS', payload: total }),
    setCurrentPage: (page: number) => dispatch({ type: 'SET_CURRENT_PAGE', payload: page }),
    setExecutionTime: (time: number) => dispatch({ type: 'SET_EXECUTION_TIME', payload: time }),
    setTotalPages: (pages: number) => dispatch({ type: 'SET_TOTAL_PAGES', payload: pages }),
    setSettings: (settings: Partial<typeof DEFAULT_SEARCH_CONFIG>) => dispatch({ type: 'SET_SETTINGS', payload: settings }),
    resetSearch: () => dispatch({ type: 'RESET_SEARCH' }),
    clearResults: () => dispatch({ type: 'CLEAR_RESULTS' }),
    // دوال البحث
    performSearch: async (options?: Partial<SearchOptions>) => {
      const searchOptions = { ...state.options, ...options };
      dispatch({ type: 'SET_OPTIONS', payload: searchOptions });
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_STATUS', payload: SearchStatus.SEARCHING });
      dispatch({ type: 'SET_ERROR', payload: undefined });

      try {
        const searchParams = new URLSearchParams();
        searchParams.append('q', searchOptions.query);
        searchParams.append('type', searchOptions.type);
        searchParams.append('sortBy', searchOptions.sortBy);
        searchParams.append('sortOrder', searchOptions.sortOrder);
        searchParams.append('page', searchOptions.page.toString());
        searchParams.append('limit', searchOptions.limit.toString());

        // إضافة الفلاتر
        Object.entries(searchOptions.filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            if (Array.isArray(value)) {
              searchParams.append(key, JSON.stringify(value));
            } else {
              searchParams.append(key, value.toString());
            }
          }
        });

        const response = await fetch(`/api/admin/search/advanced?${searchParams}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        dispatch({ type: 'SET_RESULTS', payload: data.data || [] });
        dispatch({ type: 'SET_TOTAL_RESULTS', payload: data.total || 0 });
        dispatch({ type: 'SET_CURRENT_PAGE', payload: data.page || 1 });
        dispatch({ type: 'SET_TOTAL_PAGES', payload: data.totalPages || 0 });
        dispatch({ type: 'SET_EXECUTION_TIME', payload: data.execution_time || 0 });
        dispatch({ type: 'SET_STATUS', payload: SearchStatus.SUCCESS });

        return data;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'حدث خطأ في البحث';
        dispatch({ type: 'SET_ERROR', payload: errorMessage });
        dispatch({ type: 'SET_STATUS', payload: SearchStatus.ERROR });
        throw error;
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    },
    generateSuggestions: async (query: string) => {
      if (!query || query.length < 2) return;

      dispatch({ type: 'SET_LOADING_SUGGESTIONS', payload: true });

      try {
        const searchParams = new URLSearchParams();
        searchParams.append('q', query);
        searchParams.append('type', state.options.type);
        searchParams.append('limit', '10');

        const response = await fetch(`/api/admin/search/smart-suggestions?${searchParams}`);
        if (response.ok) {
          const data = await response.json();
          dispatch({ type: 'SET_SUGGESTIONS', payload: data.suggestions || [] });
        }
      } catch (error) {
        console.error('Error generating suggestions:', error);
      } finally {
        dispatch({ type: 'SET_LOADING_SUGGESTIONS', payload: false });
      }
    },
    generateAutocomplete: async (query: string) => {
      if (!query || query.length < 2) {
        dispatch({ type: 'SET_AUTOCOMPLETE', payload: [] });
        return;
      }

      try {
        const searchParams = new URLSearchParams();
        searchParams.append('q', query);
        searchParams.append('type', state.options.type);

        const response = await fetch(`/api/admin/search/autocomplete?${searchParams}`);
        if (response.ok) {
          const data = await response.json();
          dispatch({ type: 'SET_AUTOCOMPLETE', payload: data.autocomplete || [] });
        }
      } catch (error) {
        console.error('Error generating autocomplete:', error);
      }
    },
    loadSearchHistory: async () => {
      try {
        const response = await fetch('/api/admin/search/search-history');
        if (response.ok) {
          const data = await response.json();
          dispatch({ type: 'SET_SEARCH_HISTORY', payload: data.history || [] });
        }
      } catch (error) {
        console.error('Error loading search history:', error);
      }
    },
    getAnalytics: async (days?: number) => {
      try {
        const params = days ? `?days=${days}` : '';
        const response = await fetch(`/api/admin/search/analytics${params}`);
        if (response.ok) {
          return await response.json();
        }
      } catch (error) {
        console.error('Error getting analytics:', error);
      }
      return null;
    },
    getPerformanceMetrics: async () => {
      try {
        const response = await fetch('/api/admin/search/performance-metrics');
        if (response.ok) {
          return await response.json();
        }
      } catch (error) {
        console.error('Error getting performance metrics:', error);
      }
      return null;
    },
    exportResults: async (format: string, fields: string[]) => {
      try {
        const response = await fetch('/api/admin/search/export', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            query: state.options,
            format,
            fields
          })
        });

        if (response.ok) {
          const data = await response.json();
          return data;
        }
      } catch (error) {
        console.error('Error exporting results:', error);
        throw error;
      }
    },
    saveSearch: async (name: string) => {
      try {
        const response = await fetch('/api/admin/search/save-search', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name,
            query: state.options.query,
            type: state.options.type,
            filters: state.activeFilters
          })
        });

        if (response.ok) {
          return await response.json();
        }
      } catch (error) {
        console.error('Error saving search:', error);
        throw error;
      }
    },
    getSavedSearches: async () => {
      try {
        const response = await fetch('/api/admin/search/saved-searches');
        if (response.ok) {
          return await response.json();
        }
      } catch (error) {
        console.error('Error getting saved searches:', error);
        return [];
      }
    }
  };
};

// تصدير السياق والخطافات
export { SearchContext };

// أنواع إضافية للإدخال
declare module '../types/search' {
  interface SearchStoreState {
    totalPages: number;
    setTotalPages: (pages: number) => void;
  }
}

// إضافة خاصية setTotalPages إلى الخطاف
const originalUseSearchStore = useSearchStore;
useSearchStore.setTotalPages = (pages: number) => {
  // This will be handled by the dispatch
};