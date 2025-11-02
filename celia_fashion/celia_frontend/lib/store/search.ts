import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { 
  SearchOptions, 
  SearchFilters, 
  SavedFilter, 
  SearchType,
  getDefaultSearchOptions,
  validateFilters
} from '../utils/search';

// حالة البحث
interface SearchState {
  // حالة البحث الأساسية
  currentOptions: SearchOptions;
  savedFilters: SavedFilter[];
  recentSearches: string[];
  searchHistory: SearchOptions[];
  
  // حالة النتائج
  results: any[];
  totalResults: number;
  isLoading: boolean;
  isSearching: boolean;
  error: string | null;
  hasMore: boolean;
  
  // اقتراحات
  suggestions: string[];
  isLoadingSuggestions: boolean;
  showSuggestions: boolean;
  
  // الفلاتر المطبقة
  activeFilters: SearchFilters;
  availableFilters: Record<string, any[]>;
  
  // إعدادات البحث
  searchSettings: {
    language: 'ar' | 'en' | 'both';
    enableFuzzySearch: boolean;
    enableAutocomplete: boolean;
    defaultPageSize: number;
    maxResults: number;
    enableSuggestions: boolean;
  };
  
  // Pagination
  currentPage: number;
  totalPages: number;
  pageSize: number;
  
  // Performance tracking
  searchTime: number;
  resultsCount: number;
}

// أفعال البحث
interface SearchActions {
  // إدارة خيارات البحث
  setSearchOptions: (options: Partial<SearchOptions>) => void;
  resetSearchOptions: () => void;
  setQuery: (query: string) => void;
  setSearchType: (type: SearchType) => void;
  
  // إدارة الفلاتر
  setFilters: (filters: SearchFilters) => void;
  updateFilter: (key: keyof SearchFilters, value: any) => void;
  clearFilters: () => void;
  removeFilter: (key: keyof SearchFilters) => void;
  setAvailableFilters: (filters: Record<string, any[]>) => void;
  
  // البحث
  performSearch: () => Promise<void>;
  searchMore: () => Promise<void>;
  clearResults: () => void;
  
  // اقتراحات
  setSuggestions: (suggestions: string[]) => void;
  showSuggestions: (show: boolean) => void;
  generateSuggestions: (query: string) => Promise<void>;
  
  // الفلاتر المحفوظة
  saveCurrentFilters: (name: string, description?: string) => Promise<SavedFilter>;
  loadSavedFilter: (filterId: string) => void;
  deleteSavedFilter: (filterId: string) => Promise<void>;
  setSavedFilters: (filters: SavedFilter[]) => void;
  
  // التاريخ
  addToSearchHistory: (options: SearchOptions) => void;
  clearSearchHistory: () => void;
  addToRecentSearches: (query: string) => void;
  clearRecentSearches: () => void;
  
  // تصدير
  exportResults: (format: 'csv' | 'json' | 'excel') => void;
  
  // إعدادات
  updateSearchSettings: (settings: Partial<SearchState['searchSettings']>) => void;
  
  // Reset كل شيء
  resetAll: () => void;
  
  // Load states
  loadFromStorage: () => void;
  saveToStorage: () => void;
}

// State
const defaultOptions = getDefaultSearchOptions();
const initialState: SearchState = {
  currentOptions: defaultOptions,
  savedFilters: [],
  recentSearches: [],
  searchHistory: [],
  
  results: [],
  totalResults: 0,
  isLoading: false,
  isSearching: false,
  error: null,
  hasMore: false,
  
  suggestions: [],
  isLoadingSuggestions: false,
  showSuggestions: false,
  
  activeFilters: {},
  availableFilters: {},
  
  searchSettings: {
    language: 'both',
    enableFuzzySearch: true,
    enableAutocomplete: true,
    defaultPageSize: 20,
    maxResults: 10000,
    enableSuggestions: true
  },
  
  currentPage: 1,
  totalPages: 0,
  pageSize: 20,
  
  searchTime: 0,
  resultsCount: 0
};

// إنشاء Store
export const useSearchStore = create<SearchState & SearchActions>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,
        
        // إدارة خيارات البحث
        setSearchOptions: (options) => {
          set((state) => {
            const newOptions = { ...state.currentOptions, ...options };
            const validation = validateFilters(newOptions.filters);
            
            if (!validation.isValid) {
              return { 
                ...state, 
                error: validation.errors.join(', ') 
              };
            }
            
            return { 
              ...state, 
              currentOptions: newOptions,
              error: null 
            };
          });
        },
        
        resetSearchOptions: () => {
          set({ 
            currentOptions: { ...defaultOptions },
            results: [],
            totalResults: 0,
            error: null,
            currentPage: 1
          });
        },
        
        setQuery: (query) => {
          set((state) => ({
            currentOptions: { ...state.currentOptions, query },
            error: null
          }));
        },
        
        setSearchType: (type) => {
          set((state) => ({
            currentOptions: { ...state.currentOptions, type },
            results: [],
            totalResults: 0,
            currentPage: 1
          }));
        },
        
        // إدارة الفلاتر
        setFilters: (filters) => {
          set((state) => ({
            activeFilters: filters,
            currentOptions: { ...state.currentOptions, filters },
            error: null
          }));
        },
        
        updateFilter: (key, value) => {
          set((state) => {
            const newFilters = { ...state.activeFilters, [key]: value };
            const newOptions = { ...state.currentOptions, filters: newFilters };
            const validation = validateFilters(newFilters);
            
            return {
              ...state,
              activeFilters: newFilters,
              currentOptions: newOptions,
              error: validation.isValid ? null : validation.errors.join(', ')
            };
          });
        },
        
        clearFilters: () => {
          set((state) => ({
            activeFilters: {},
            currentOptions: { ...state.currentOptions, filters: {} },
            results: [],
            totalResults: 0,
            currentPage: 1,
            error: null
          }));
        },
        
        removeFilter: (key) => {
          set((state) => {
            const newFilters = { ...state.activeFilters };
            delete newFilters[key];
            
            return {
              ...state,
              activeFilters: newFilters,
              currentOptions: { ...state.currentOptions, filters: newFilters }
            };
          });
        },
        
        setAvailableFilters: (filters) => {
          set({ availableFilters: filters });
        },
        
        // البحث
        performSearch: async () => {
          const { currentOptions, searchSettings } = get();
          
          set({ isLoading: true, isSearching: true, error: null });
          
          try {
            const startTime = Date.now();
            
            // بناء URL
            const params = new URLSearchParams();
            if (currentOptions.query) params.set('q', currentOptions.query);
            params.set('type', currentOptions.type);
            params.set('limit', searchSettings.defaultPageSize.toString());
            params.set('offset', '0');
            
            // إضافة الفلاتر
            Object.entries(currentOptions.filters).forEach(([key, value]) => {
              if (value !== undefined && value !== null) {
                if (Array.isArray(value) && value.length > 0) {
                  params.set(key, value.join(','));
                } else if (!Array.isArray(value)) {
                  params.set(key, value.toString());
                }
              }
            });
            
            const response = await fetch(`/api/admin/search?${params.toString()}`);
            
            if (!response.ok) {
              throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            const searchTime = Date.now() - startTime;
            
            set((state) => ({
              ...state,
              results: data.data,
              totalResults: data.total,
              currentPage: 1,
              totalPages: Math.ceil(data.total / searchSettings.defaultPageSize),
              hasMore: data.data.length === searchSettings.defaultPageSize,
              searchTime,
              resultsCount: data.data.length,
              isLoading: false,
              isSearching: false
            }));
            
            // إضافة إلى التاريخ
            get().addToSearchHistory(currentOptions);
            if (currentOptions.query) {
              get().addToRecentSearches(currentOptions.query);
            }
            
          } catch (error) {
            console.error('Search error:', error);
            set({
              error: error instanceof Error ? error.message : 'حدث خطأ في البحث',
              isLoading: false,
              isSearching: false
            });
          }
        },
        
        searchMore: async () => {
          const { currentOptions, results, hasMore, isLoading, currentPage } = get();
          
          if (!hasMore || isLoading) return;
          
          set({ isLoading: true });
          
          try {
            const startTime = Date.now();
            
            const params = new URLSearchParams();
            if (currentOptions.query) params.set('q', currentOptions.query);
            params.set('type', currentOptions.type);
            params.set('limit', get().searchSettings.defaultPageSize.toString());
            params.set('offset', (currentPage * get().searchSettings.defaultPageSize).toString());
            
            // إضافة الفلاتر
            Object.entries(currentOptions.filters).forEach(([key, value]) => {
              if (value !== undefined && value !== null) {
                if (Array.isArray(value) && value.length > 0) {
                  params.set(key, value.join(','));
                } else if (!Array.isArray(value)) {
                  params.set(key, value.toString());
                }
              }
            });
            
            const response = await fetch(`/api/admin/search?${params.toString()}`);
            
            if (!response.ok) {
              throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            const searchTime = Date.now() - startTime;
            
            set((state) => ({
              ...state,
              results: [...results, ...data.data],
              totalResults: data.total,
              currentPage: state.currentPage + 1,
              totalPages: Math.ceil(data.total / state.searchSettings.defaultPageSize),
              hasMore: state.results.length + data.data.length < data.total,
              searchTime,
              resultsCount: state.results.length + data.data.length,
              isLoading: false
            }));
            
          } catch (error) {
            console.error('Search more error:', error);
            set({
              error: error instanceof Error ? error.message : 'حدث خطأ في تحميل المزيد',
              isLoading: false
            });
          }
        },
        
        clearResults: () => {
          set({
            results: [],
            totalResults: 0,
            currentPage: 1,
            hasMore: false,
            searchTime: 0,
            resultsCount: 0
          });
        },
        
        // اقتراحات
        setSuggestions: (suggestions) => {
          set({ suggestions });
        },
        
        showSuggestions: (show) => {
          set({ showSuggestions: show });
        },
        
        generateSuggestions: async (query) => {
          const { searchSettings } = get();
          
          if (!query || query.length < 2 || !searchSettings.enableSuggestions) {
            set({ suggestions: [] });
            return;
          }
          
          set({ isLoadingSuggestions: true });
          
          try {
            const response = await fetch(`/api/admin/search/suggestions?q=${encodeURIComponent(query)}`);
            
            if (response.ok) {
              const data = await response.json();
              set({ 
                suggestions: data.suggestions || [],
                isLoadingSuggestions: false 
              });
            } else {
              set({ 
                suggestions: [],
                isLoadingSuggestions: false 
              });
            }
          } catch (error) {
            console.error('Error generating suggestions:', error);
            set({ 
              suggestions: [],
              isLoadingSuggestions: false 
            });
          }
        },
        
        // الفلاتر المحفوظة
        saveCurrentFilters: async (name, description) => {
          const { currentOptions } = get();
          
          try {
            const response = await fetch('/api/admin/search/save-filter', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                name,
                description,
                options: currentOptions
              })
            });
            
            if (response.ok) {
              const savedFilter = await response.json();
              set((state) => ({
                savedFilters: [...state.savedFilters, savedFilter]
              }));
              return savedFilter;
            } else {
              throw new Error('فشل في حفظ الفلتر');
            }
          } catch (error) {
            console.error('Error saving filter:', error);
            throw error;
          }
        },
        
        loadSavedFilter: (filterId) => {
          const { savedFilters } = get();
          const filter = savedFilters.find(f => f.id === filterId);
          
          if (filter) {
            set((state) => ({
              currentOptions: filter.options,
              activeFilters: filter.options.filters,
              results: [],
              totalResults: 0,
              currentPage: 1
            }));
          }
        },
        
        deleteSavedFilter: async (filterId) => {
          try {
            const response = await fetch(`/api/admin/search/saved-filters/${filterId}`, {
              method: 'DELETE'
            });
            
            if (response.ok) {
              set((state) => ({
                savedFilters: state.savedFilters.filter(f => f.id !== filterId)
              }));
            } else {
              throw new Error('فشل في حذف الفلتر');
            }
          } catch (error) {
            console.error('Error deleting filter:', error);
            throw error;
          }
        },
        
        setSavedFilters: (filters) => {
          set({ savedFilters: filters });
        },
        
        // التاريخ
        addToSearchHistory: (options) => {
          set((state) => ({
            searchHistory: [
              options,
              ...state.searchHistory.slice(0, 19) // الاحتفاظ بآخر 20 بحث
            ]
          }));
        },
        
        clearSearchHistory: () => {
          set({ searchHistory: [] });
        },
        
        addToRecentSearches: (query) => {
          set((state) => ({
            recentSearches: [
              query,
              ...state.recentSearches.filter(q => q !== query).slice(0, 9)
            ]
          }));
        },
        
        clearRecentSearches: () => {
          set({ recentSearches: [] });
        },
        
        // تصدير
        exportResults: (format) => {
          const { results } = get();
          
          const timestamp = new Date().toISOString().split('T')[0];
          const filename = `search-results-${timestamp}`;
          
          if (format === 'json') {
            const dataStr = JSON.stringify(results, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(dataBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${filename}.json`;
            link.click();
            URL.revokeObjectURL(url);
          } else if (format === 'csv') {
            if (results.length === 0) return;
            
            const headers = Object.keys(results[0]);
            const csvContent = [
              headers.join(','),
              ...results.map(row => 
                headers.map(header => {
                  const value = row[header];
                  return typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value;
                }).join(',')
              )
            ].join('\n');
            
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.href = url;
            link.download = `${filename}.csv`;
            link.click();
            URL.revokeObjectURL(url);
          }
        },
        
        // إعدادات
        updateSearchSettings: (settings) => {
          set((state) => ({
            searchSettings: { ...state.searchSettings, ...settings }
          }));
        },
        
        // Reset
        resetAll: () => {
          set(initialState);
        },
        
        // Storage
        loadFromStorage: () => {
          // يتم التعامل مع هذا تلقائياً بواسطة persist middleware
        },
        
        saveToStorage: () => {
          // يتم التعامل مع هذا تلقائياً بواسطة persist middleware
        }
      }),
      {
        name: 'celia-search-store',
        partialize: (state) => ({
          savedFilters: state.savedFilters,
          recentSearches: state.recentSearches,
          searchSettings: state.searchSettings,
          searchHistory: state.searchHistory.slice(0, 10) // حفظ آخر 10
        })
      }
    ),
    {
      name: 'celia-search-store'
    }
  )
);

// Hooks مساعدة
export const useSearchOptions = () => useSearchStore((state) => state.currentOptions);
export const useSearchResults = () => useSearchStore((state) => ({
  results: state.results,
  totalResults: state.totalResults,
  isLoading: state.isLoading,
  isSearching: state.isSearching,
  hasMore: state.hasMore,
  searchTime: state.searchTime,
  resultsCount: state.resultsCount
}));
export const useSearchFilters = () => useSearchStore((state) => ({
  activeFilters: state.activeFilters,
  availableFilters: state.availableFilters
}));
export const useSearchSuggestions = () => useSearchStore((state) => ({
  suggestions: state.suggestions,
  isLoadingSuggestions: state.isLoadingSuggestions,
  showSuggestions: state.showSuggestions
}));
export const useSavedFilters = () => useSearchStore((state) => state.savedFilters);
export const useSearchHistory = () => useSearchStore((state) => ({
  recentSearches: state.recentSearches,
  searchHistory: state.searchHistory
}));
export const useSearchSettings = () => useSearchStore((state) => state.searchSettings);
export const useSearchError = () => useSearchStore((state) => state.error);

// Default export
export default useSearchStore;