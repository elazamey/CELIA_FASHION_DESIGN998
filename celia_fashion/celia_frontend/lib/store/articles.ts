/**
 * إدارة حالة المقالات باستخدام Zustand
 * يوفر إدارة شاملة لحالة المقالات مع التكامل مع React Query
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { 
  Article, 
  ArticleSummary, 
  ArticleListResponse, 
  ArticleFilters, 
  ArticleSearchParams,
  ArticleCreate,
  ArticleUpdate 
} from '../../types';

interface ArticlesState {
  // بيانات المقالات
  articles: Article[];
  featuredArticles: ArticleSummary[];
  mostViewedArticles: ArticleSummary[];
  mostLikedArticles: ArticleSummary[];
  
  // معلومات المقالات المفردة
  currentArticle: Article | null;
  articleDetails: Article | null;
  
  // حالة التحميل
  isLoading: boolean;
  isLoadingDetails: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  
  // التصفح والترقيم
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
  
  // الفلاتر والبحث
  filters: ArticleFilters;
  searchQuery: string;
  searchResults: ArticleSummary[];
  isSearching: boolean;
  
  // الفئات والعلامات
  categories: any[];
  tags: string[];
  authors: any[];
  
  // الإحصائيات
  analytics: {
    totalViews: number;
    totalLikes: number;
    totalShares: number;
    totalComments: number;
    featuredCount: number;
    publishedCount: number;
  };
  
  // الإشعارات والتوصيات
  notifications: any[];
  unreadNotificationsCount: number;
  recommendations: string[];
  
  // الأخطاء
  error: string | null;
  
  // الأكشنز
  // البيانات الأساسية
  setArticles: (articles: Article[]) => void;
  addArticle: (article: Article) => void;
  updateArticle: (id: number, updates: Partial<Article>) => void;
  removeArticle: (id: number) => void;
  
  // المقالات المميزة والأكثر مشاهدة
  setFeaturedArticles: (articles: ArticleSummary[]) => void;
  setMostViewedArticles: (articles: ArticleSummary[]) => void;
  setMostLikedArticles: (articles: ArticleSummary[]) => void;
  
  // المقال الحالي
  setCurrentArticle: (article: Article | null) => void;
  setArticleDetails: (article: Article | null) => void;
  
  // حالة التحميل
  setIsLoading: (loading: boolean) => void;
  setIsLoadingDetails: (loading: boolean) => void;
  setIsCreating: (creating: boolean) => void;
  setIsUpdating: (updating: boolean) => void;
  setIsDeleting: (deleting: boolean) => void;
  
  // التصفح والترقيم
  setPagination: (pagination: Partial<ArticlesState['pagination']>) => void;
  nextPage: () => void;
  prevPage: () => void;
  goToPage: (page: number) => void;
  
  // الفلاتر والبحث
  setFilters: (filters: Partial<ArticleFilters>) => void;
  clearFilters: () => void;
  setSearchQuery: (query: string) => void;
  setSearchResults: (results: ArticleSummary[]) => void;
  setIsSearching: (searching: boolean) => void;
  
  // الفئات والعلامات
  setCategories: (categories: any[]) => void;
  setTags: (tags: string[]) => void;
  setAuthors: (authors: any[]) => void;
  
  // الإحصائيات
  setAnalytics: (analytics: Partial<ArticlesState['analytics']>) => void;
  
  // الإشعارات
  setNotifications: (notifications: any[]) => void;
  setUnreadNotificationsCount: (count: number) => void;
  setRecommendations: (recommendations: string[]) => void;
  
  // الأخطاء
  setError: (error: string | null) => void;
  
  // خدمات البيانات
  fetchArticles: (params?: ArticleSearchParams) => Promise<void>;
  fetchArticleDetails: (id: number) => Promise<void>;
  fetchFeaturedArticles: () => Promise<void>;
  fetchMostViewed: () => Promise<void>;
  fetchMostLiked: () => Promise<void>;
  searchArticles: (query: string, filters?: ArticleFilters) => Promise<void>;
  createArticle: (data: ArticleCreate) => Promise<Article | null>;
  updateArticleData: (id: number, data: ArticleUpdate) => Promise<Article | null>;
  deleteArticle: (id: number) => Promise<boolean>;
  
  // وظائف مساعدة
  reset: () => void;
  clearSearchResults: () => void;
}

const initialPagination = {
  currentPage: 1,
  totalPages: 1,
  totalItems: 0,
  itemsPerPage: 12,
};

const initialFilters: ArticleFilters = {
  is_published: true,
  sort_by: 'created_at',
  sort_order: 'desc' as const,
};

const initialAnalytics = {
  totalViews: 0,
  totalLikes: 0,
  totalShares: 0,
  totalComments: 0,
  featuredCount: 0,
  publishedCount: 0,
};

export const useArticlesStore = create<ArticlesState>()(
  devtools(
    (set, get) => ({
      // البيانات الأولية
      articles: [],
      featuredArticles: [],
      mostViewedArticles: [],
      mostLikedArticles: [],
      currentArticle: null,
      articleDetails: null,
      
      // حالات التحميل
      isLoading: false,
      isLoadingDetails: false,
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      
      // التصفح والترقيم
      pagination: { ...initialPagination },
      
      // الفلاتر والبحث
      filters: { ...initialFilters },
      searchQuery: '',
      searchResults: [],
      isSearching: false,
      
      // الفئات والعلامات
      categories: [],
      tags: [],
      authors: [],
      
      // الإحصائيات
      analytics: { ...initialAnalytics },
      
      // الإشعارات
      notifications: [],
      unreadNotificationsCount: 0,
      recommendations: [],
      
      // الأخطاء
      error: null,
      
      // ========== الأكشنز للبيانات الأساسية ==========
      setArticles: (articles) => set({ articles }),
      
      addArticle: (article) => set((state) => ({
        articles: [article, ...state.articles],
        pagination: {
          ...state.pagination,
          totalItems: state.pagination.totalItems + 1,
        },
      })),
      
      updateArticle: (id, updates) => set((state) => ({
        articles: state.articles.map(article =>
          article.id === id ? { ...article, ...updates } : article
        ),
        currentArticle: state.currentArticle?.id === id 
          ? { ...state.currentArticle, ...updates } 
          : state.currentArticle,
      })),
      
      removeArticle: (id) => set((state) => ({
        articles: state.articles.filter(article => article.id !== id),
        currentArticle: state.currentArticle?.id === id ? null : state.currentArticle,
        pagination: {
          ...state.pagination,
          totalItems: Math.max(0, state.pagination.totalItems - 1),
        },
      })),
      
      // ========== الأكشنز للمقالات المميزة ==========
      setFeaturedArticles: (articles) => set({ featuredArticles: articles }),
      setMostViewedArticles: (articles) => set({ mostViewedArticles: articles }),
      setMostLikedArticles: (articles) => set({ mostLikedArticles: articles }),
      
      // ========== الأكشنز للمقال الحالي ==========
      setCurrentArticle: (article) => set({ currentArticle: article }),
      setArticleDetails: (article) => set({ articleDetails: article }),
      
      // ========== أكشنز حالات التحميل ==========
      setIsLoading: (loading) => set({ isLoading: loading }),
      setIsLoadingDetails: (loading) => set({ isLoadingDetails: loading }),
      setIsCreating: (creating) => set({ isCreating: creating }),
      setIsUpdating: (updating) => set({ isUpdating: updating }),
      setIsDeleting: (deleting) => set({ isDeleting: deleting }),
      
      // ========== أكشنز التصفح والترقيم ==========
      setPagination: (pagination) => set((state) => ({
        pagination: { ...state.pagination, ...pagination },
      })),
      
      nextPage: () => set((state) => ({
        pagination: { ...state.pagination, currentPage: state.pagination.currentPage + 1 },
      })),
      
      prevPage: () => set((state) => ({
        pagination: { ...state.pagination, currentPage: Math.max(1, state.pagination.currentPage - 1) },
      })),
      
      goToPage: (page) => set((state) => ({
        pagination: { ...state.pagination, currentPage: Math.max(1, page) },
      })),
      
      // ========== أكشنز الفلاتر والبحث ==========
      setFilters: (filters) => set((state) => ({
        filters: { ...state.filters, ...filters },
      })),
      
      clearFilters: () => set({ filters: { ...initialFilters } }),
      
      setSearchQuery: (query) => set({ searchQuery: query }),
      
      setSearchResults: (results) => set({ searchResults: results }),
      
      setIsSearching: (searching) => set({ isSearching: searching }),
      
      // ========== أكشنز الفئات والعلامات ==========
      setCategories: (categories) => set({ categories }),
      setTags: (tags) => set({ tags }),
      setAuthors: (authors) => set({ authors }),
      
      // ========== أكشنز الإحصائيات ==========
      setAnalytics: (analytics) => set((state) => ({
        analytics: { ...state.analytics, ...analytics },
      })),
      
      // ========== أكشنز الإشعارات ==========
      setNotifications: (notifications) => set({ notifications }),
      setUnreadNotificationsCount: (count) => set({ unreadNotificationsCount: count }),
      setRecommendations: (recommendations) => set({ recommendations }),
      
      // ========== أكشنز الأخطاء ==========
      setError: (error) => set({ error }),
      
      // ========== خدمات البيانات ==========
      fetchArticles: async (params = {}) => {
        try {
          set({ isLoading: true, error: null });
          
          const queryParams = new URLSearchParams();
          
          // إضافة المعاملات
          if (params.page) queryParams.append('page', params.page.toString());
          if (params.per_page) queryParams.append('per_page', params.per_page.toString());
          
          // إضافة الفلاتر
          const currentFilters = get().filters;
          Object.entries({ ...currentFilters, ...params }).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
              queryParams.append(key, value.toString());
            }
          });
          
          const response = await fetch(`/api/articles?${queryParams}`);
          
          if (!response.ok) {
            throw new Error('فشل في جلب المقالات');
          }
          
          const data: ArticleListResponse = await response.json();
          
          set({
            articles: data.articles,
            pagination: {
              currentPage: data.page,
              totalPages: data.total_pages,
              totalItems: data.total,
              itemsPerPage: data.per_page,
            },
            isLoading: false,
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'خطأ غير معروف',
            isLoading: false,
          });
        }
      },
      
      fetchArticleDetails: async (id) => {
        try {
          set({ isLoadingDetails: true, error: null });
          
          const response = await fetch(`/api/articles/${id}`);
          
          if (!response.ok) {
            throw new Error('فشل في جلب تفاصيل المقال');
          }
          
          const article: Article = await response.json();
          
          set({
            articleDetails: article,
            currentArticle: article,
            isLoadingDetails: false,
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'خطأ غير معروف',
            isLoadingDetails: false,
          });
        }
      },
      
      fetchFeaturedArticles: async () => {
        try {
          const response = await fetch('/api/articles/featured');
          
          if (!response.ok) {
            throw new Error('فشل في جلب المقالات المميزة');
          }
          
          const data = await response.json();
          set({ featuredArticles: data.articles || data });
        } catch (error) {
          console.error('خطأ في جلب المقالات المميزة:', error);
        }
      },
      
      fetchMostViewed: async () => {
        try {
          const response = await fetch('/api/articles/most-viewed');
          
          if (!response.ok) {
            throw new Error('فشل في جلب المقالات الأكثر مشاهدة');
          }
          
          const data = await response.json();
          set({ mostViewedArticles: data.articles || data });
        } catch (error) {
          console.error('خطأ في جلب المقالات الأكثر مشاهدة:', error);
        }
      },
      
      fetchMostLiked: async () => {
        try {
          const response = await fetch('/api/articles/most-liked');
          
          if (!response.ok) {
            throw new Error('فشل في جلب المقالات الأكثر إعجاباً');
          }
          
          const data = await response.json();
          set({ mostLikedArticles: data.articles || data });
        } catch (error) {
          console.error('خطأ في جلب المقالات الأكثر إعجاباً:', error);
        }
      },
      
      searchArticles: async (query, filters = {}) => {
        try {
          set({ isSearching: true, searchQuery: query, error: null });
          
          const queryParams = new URLSearchParams({ q: query });
          
          // إضافة الفلاتر
          Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
              queryParams.append(key, value.toString());
            }
          });
          
          const response = await fetch(`/api/articles/search?${queryParams}`);
          
          if (!response.ok) {
            throw new Error('فشل في البحث');
          }
          
          const data = await response.json();
          
          set({
            searchResults: data.articles || data,
            isSearching: false,
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'خطأ في البحث',
            isSearching: false,
          });
        }
      },
      
      createArticle: async (data) => {
        try {
          set({ isCreating: true, error: null });
          
          const response = await fetch('/api/articles', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
          });
          
          if (!response.ok) {
            throw new Error('فشل في إنشاء المقال');
          }
          
          const article: Article = await response.json();
          
          set((state) => ({
            articles: [article, ...state.articles],
            isCreating: false,
          }));
          
          return article;
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'خطأ في إنشاء المقال',
            isCreating: false,
          });
          return null;
        }
      },
      
      updateArticleData: async (id, data) => {
        try {
          set({ isUpdating: true, error: null });
          
          const response = await fetch(`/api/articles/${id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
          });
          
          if (!response.ok) {
            throw new Error('فشل في تحديث المقال');
          }
          
          const article: Article = await response.json();
          
          set((state) => ({
            articles: state.articles.map(a => a.id === id ? article : a),
            articleDetails: state.articleDetails?.id === id ? article : state.articleDetails,
            currentArticle: state.currentArticle?.id === id ? article : state.currentArticle,
            isUpdating: false,
          }));
          
          return article;
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'خطأ في تحديث المقال',
            isUpdating: false,
          });
          return null;
        }
      },
      
      deleteArticle: async (id) => {
        try {
          set({ isDeleting: true, error: null });
          
          const response = await fetch(`/api/articles/${id}`, {
            method: 'DELETE',
          });
          
          if (!response.ok) {
            throw new Error('فشل في حذف المقال');
          }
          
          set((state) => ({
            articles: state.articles.filter(a => a.id !== id),
            articleDetails: state.articleDetails?.id === id ? null : state.articleDetails,
            currentArticle: state.currentArticle?.id === id ? null : state.currentArticle,
            isDeleting: false,
          }));
          
          return true;
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'خطأ في حذف المقال',
            isDeleting: false,
          });
          return false;
        }
      },
      
      // ========== وظائف مساعدة ==========
      reset: () => set({
        articles: [],
        featuredArticles: [],
        mostViewedArticles: [],
        mostLikedArticles: [],
        currentArticle: null,
        articleDetails: null,
        isLoading: false,
        isLoadingDetails: false,
        isCreating: false,
        isUpdating: false,
        isDeleting: false,
        pagination: { ...initialPagination },
        filters: { ...initialFilters },
        searchQuery: '',
        searchResults: [],
        isSearching: false,
        categories: [],
        tags: [],
        authors: [],
        analytics: { ...initialAnalytics },
        notifications: [],
        unreadNotificationsCount: 0,
        recommendations: [],
        error: null,
      }),
      
      clearSearchResults: () => set({
        searchResults: [],
        searchQuery: '',
        isSearching: false,
      }),
    }),
    {
      name: 'articles-store', // اسم للتخزين المحلي (اختياري)
    }
  )
);

// Export types للاستخدام في المكونات
export type { ArticlesState };