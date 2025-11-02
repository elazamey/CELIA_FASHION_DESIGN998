/**
 * Hooks مخصصة لإدارة المقالات
 * يوفر hooks جاهزة للاستخدام في المكونات
 */

import { useEffect, useCallback, useMemo, useState } from 'react';
import { useArticlesStore } from '../lib/store/articles';
import { 
  Article, 
  ArticleSummary, 
  ArticleFilters, 
  ArticleSearchParams,
  ArticleCreate,
  ArticleUpdate 
} from '../types';

// ==================== Hook للبيانات الأساسية ====================

/**
 * Hook لجلب جميع المقالات
 */
export const useArticles = (params?: ArticleSearchParams) => {
  const {
    articles,
    isLoading,
    error,
    pagination,
    filters,
    fetchArticles,
    setFilters,
  } = useArticlesStore();

  useEffect(() => {
    fetchArticles(params);
  }, [fetchArticles, JSON.stringify(params)]);

  return {
    articles,
    isLoading,
    error,
    pagination,
    filters,
    refetch: () => fetchArticles(params),
    updateFilters: (newFilters: Partial<ArticleFilters>) => {
      setFilters(newFilters);
    },
  };
};

/**
 * Hook لجلب مقال محدد
 */
export const useArticle = (id: number) => {
  const {
    articleDetails,
    isLoadingDetails,
    error,
    fetchArticleDetails,
  } = useArticlesStore();

  useEffect(() => {
    if (id) {
      fetchArticleDetails(id);
    }
  }, [id, fetchArticleDetails]);

  return {
    article: articleDetails,
    isLoading: isLoadingDetails,
    error,
    refetch: () => fetchArticleDetails(id),
  };
};

// ==================== Hook للعرض ====================

/**
 * Hook للمقالات المميزة
 */
export const useFeaturedArticles = () => {
  const {
    featuredArticles,
    isLoading,
    error,
    fetchFeaturedArticles,
  } = useArticlesStore();

  useEffect(() => {
    fetchFeaturedArticles();
  }, [fetchFeaturedArticles]);

  return {
    featuredArticles,
    isLoading,
    error,
    refetch: fetchFeaturedArticles,
  };
};

/**
 * Hook للمقالات الأكثر مشاهدة
 */
export const useMostViewedArticles = () => {
  const {
    mostViewedArticles,
    isLoading,
    error,
    fetchMostViewed,
  } = useArticlesStore();

  useEffect(() => {
    fetchMostViewed();
  }, [fetchMostViewed]);

  return {
    mostViewedArticles,
    isLoading,
    error,
    refetch: fetchMostViewed,
  };
};

/**
 * Hook للمقالات الأكثر إعجاباً
 */
export const useMostLikedArticles = () => {
  const {
    mostLikedArticles,
    isLoading,
    error,
    fetchMostLiked,
  } = useArticlesStore();

  useEffect(() => {
    fetchMostLiked();
  }, [fetchMostLiked]);

  return {
    mostLikedArticles,
    isLoading,
    error,
    refetch: fetchMostLiked,
  };
};

// ==================== Hook للبحث والتصفية ====================

/**
 * Hook للبحث في المقالات
 */
export const useArticleSearch = () => {
  const {
    searchQuery,
    searchResults,
    isSearching,
    error,
    searchArticles,
    clearSearchResults,
  } = useArticlesStore();

  const performSearch = useCallback(async (
    query: string, 
    filters?: ArticleFilters
  ) => {
    if (query.trim()) {
      await searchArticles(query, filters);
    } else {
      clearSearchResults();
    }
  }, [searchArticles, clearSearchResults]);

  return {
    searchQuery,
    searchResults,
    isSearching,
    error,
    performSearch,
    clearResults: clearSearchResults,
  };
};

/**
 * Hook لإدارة الفلاتر
 */
export const useArticleFilters = () => {
  const {
    filters,
    setFilters,
    clearFilters,
  } = useArticlesStore();

  const updateFilter = useCallback((key: keyof ArticleFilters, value: any) => {
    setFilters({ [key]: value });
  }, [setFilters]);

  const toggleFilter = useCallback((key: keyof ArticleFilters, value: any) => {
    setFilters({ 
      [key]: filters[key] === value ? undefined : value 
    });
  }, [filters, setFilters]);

  const resetFilters = useCallback(() => {
    clearFilters();
  }, [clearFilters]);

  return {
    filters,
    updateFilter,
    toggleFilter,
    resetFilters,
  };
};

// ==================== Hook للتعديل والحذف ====================

/**
 * Hook لإنشاء مقال جديد
 */
export const useCreateArticle = () => {
  const {
    isCreating,
    error,
    createArticle,
  } = useArticlesStore();

  const create = useCallback(async (data: ArticleCreate) => {
    return await createArticle(data);
  }, [createArticle]);

  return {
    create,
    isCreating,
    error,
  };
};

/**
 * Hook لتحديث مقال
 */
export const useUpdateArticle = () => {
  const {
    isUpdating,
    error,
    updateArticleData,
  } = useArticlesStore();

  const update = useCallback(async (id: number, data: ArticleUpdate) => {
    return await updateArticleData(id, data);
  }, [updateArticleData]);

  return {
    update,
    isUpdating,
    error,
  };
};

/**
 * Hook لحذف مقال
 */
export const useDeleteArticle = () => {
  const {
    isDeleting,
    error,
    deleteArticle,
  } = useArticlesStore();

  const remove = useCallback(async (id: number) => {
    return await deleteArticle(id);
  }, [deleteArticle]);

  return {
    remove,
    isDeleting,
    error,
  };
};

// ==================== Hook للإحصائيات ====================

/**
 * Hook لإدارة الإحصائيات
 */
export const useArticleAnalytics = () => {
  const {
    analytics,
    setAnalytics,
  } = useArticlesStore();

  const updateAnalytics = useCallback((data: Partial<typeof analytics>) => {
    setAnalytics(data);
  }, [setAnalytics]);

  return {
    analytics,
    updateAnalytics,
  };
};

// ==================== Hook للإشعارات ====================

/**
 * Hook للإشعارات والتوصيات
 */
export const useArticleNotifications = () => {
  const {
    notifications,
    unreadNotificationsCount,
    recommendations,
    setNotifications,
    setUnreadNotificationsCount,
    setRecommendations,
  } = useArticlesStore();

  const markAsRead = useCallback((id: number) => {
    setNotifications(
      notifications.map(notification => 
        notification.id === id 
          ? { ...notification, is_read: true }
          : notification
      )
    );
    
    setUnreadNotificationsCount(Math.max(0, unreadNotificationsCount - 1));
  }, [notifications, unreadNotificationsCount, setNotifications, setUnreadNotificationsCount]);

  const markAllAsRead = useCallback(() => {
    setNotifications(
      notifications.map(notification => ({ ...notification, is_read: true }))
    );
    setUnreadNotificationsCount(0);
  }, [notifications, setNotifications, setUnreadNotificationsCount]);

  return {
    notifications,
    unreadNotificationsCount,
    recommendations,
    markAsRead,
    markAllAsRead,
    setNotifications,
    setRecommendations,
  };
};

// ==================== Hook للمقال الحالي ====================

/**
 * Hook لإدارة المقال الحالي في الصفحة
 */
export const useCurrentArticle = () => {
  const {
    currentArticle,
    setCurrentArticle,
    clearCurrentArticle: clearCurrent,
  } = useArticlesStore();

  return {
    currentArticle,
    setCurrentArticle,
    clearCurrent,
  };
};

// ==================== Hook مخصص للصفحات ====================

/**
 * Hook شامل لصفحة المقالات
 */
export const useArticlesPage = (initialParams?: ArticleSearchParams) => {
  const articlesStore = useArticlesStore();
  const articles = useArticles(initialParams);
  const search = useArticleSearch();
  const filters = useArticleFilters();

  // دمج البيانات والوظائف
  const data = useMemo(() => ({
    ...articles,
    ...search,
    ...filters,
  }), [articles, search, filters]);

  return data;
};

/**
 * Hook شامل لصفحة المقال الواحد
 */
export const useArticlePage = (id: number) => {
  const {
    article: articleDetails,
    isLoading: isLoadingDetails,
    error: articleError,
    fetchArticleDetails,
  } = useArticle(id);

  const {
    notifications,
    unreadNotificationsCount,
    markAsRead,
    markAllAsRead,
  } = useArticleNotifications();

  const {
    analytics,
    updateAnalytics,
  } = useArticleAnalytics();

  return {
    article: articleDetails,
    isLoading: isLoadingDetails,
    error: articleError,
    notifications,
    unreadNotificationsCount,
    markAsRead,
    markAllAsRead,
    analytics,
    updateAnalytics,
    refetch: fetchArticleDetails,
  };
};

// ==================== Hook للأداء والتخزين المؤقت ====================

/**
 * Hook لتشغيل وظيفة عند تحديث الـ store
 */
export const useArticlesStore = () => {
  const store = useArticlesStore();
  
  // اعادة تحديد المتغيرات للـ performance
  const data = useMemo(() => ({
    // البيانات الأساسية
    articles: store.articles,
    featuredArticles: store.featuredArticles,
    mostViewedArticles: store.mostViewedArticles,
    mostLikedArticles: store.mostLikedArticles,
    currentArticle: store.currentArticle,
    articleDetails: store.articleDetails,
    
    // حالات التحميل
    isLoading: store.isLoading,
    isLoadingDetails: store.isLoadingDetails,
    isCreating: store.isCreating,
    isUpdating: store.isUpdating,
    isDeleting: store.isDeleting,
    
    // التصفح والترقيم
    pagination: store.pagination,
    
    // الفلاتر والبحث
    searchQuery: store.searchQuery,
    searchResults: store.searchResults,
    isSearching: store.isSearching,
    
    // الفئات والعلامات
    categories: store.categories,
    tags: store.tags,
    authors: store.authors,
    
    // الإحصائيات
    analytics: store.analytics,
    
    // الإشعارات
    notifications: store.notifications,
    unreadNotificationsCount: store.unreadNotificationsCount,
    recommendations: store.recommendations,
    
    // الأخطاء
    error: store.error,
  }), [
    store.articles,
    store.featuredArticles,
    store.mostViewedArticles,
    store.mostLikedArticles,
    store.currentArticle,
    store.articleDetails,
    store.isLoading,
    store.isLoadingDetails,
    store.isCreating,
    store.isUpdating,
    store.isDeleting,
    store.pagination,
    store.searchQuery,
    store.searchResults,
    store.isSearching,
    store.categories,
    store.tags,
    store.authors,
    store.analytics,
    store.notifications,
    store.unreadNotificationsCount,
    store.recommendations,
    store.error,
  ]);

  return {
    ...data,
    // إعادة تصدير جميع الوظائف
    ...store,
  };
};

// ==================== Hook للمشاركة والإعجاب ====================

/**
 * Hook لإدارة الإعجاب والمشاركة
 */
export const useArticleInteractions = (articleId?: number) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isShared, setIsShared] = useState(false);

  const like = useCallback(async () => {
    if (!articleId) return;
    
    try {
      await fetch(`/api/articles/${articleId}/like`, { method: 'POST' });
      setIsLiked(true);
    } catch (error) {
      console.error('فشل في الإعجاب:', error);
    }
  }, [articleId]);

  const share = useCallback(async (platform?: string) => {
    if (!articleId) return;
    
    try {
      const url = `${window.location.origin}/articles/${articleId}`;
      
      if (platform === 'copy') {
        await navigator.clipboard.writeText(url);
      }
      
      await fetch(`/api/articles/${articleId}/share`, { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, url }),
      });
      
      setIsShared(true);
    } catch (error) {
      console.error('فشل في المشاركة:', error);
    }
  }, [articleId]);

  return {
    isLiked,
    isShared,
    like,
    share,
  };
};

// ==================== معلومات مساعدة ====================

/**
 * دالة للحصول على معلومات المقال كـ SEO
 */
export const getArticleSEOData = (article: Article) => {
  return {
    title: article.meta_title || article.title,
    description: article.meta_description || article.excerpt || '',
    keywords: article.meta_keywords?.join(', ') || article.tags?.join(', ') || '',
    image: article.featured_image,
    url: `/articles/${article.slug || article.id}`,
    publishedTime: article.published_at || article.created_at,
    modifiedTime: article.updated_at,
    author: article.author?.name || 'CELIA Fashion',
    tags: article.tags || [],
  };
};

/**
 * دالة للحصول على URL للصورة مع fallback
 */
export const getArticleImage = (article: Article, size: 'small' | 'medium' | 'large' = 'medium') => {
  const sizes = {
    small: { width: 300, height: 200 },
    medium: { width: 600, height: 400 },
    large: { width: 1200, height: 800 },
  };
  
  return article.featured_image || '/images/default-article.jpg';
};

/**
 * دالة للتحقق من صحة البيانات
 */
export const validateArticleData = (data: Partial<ArticleCreate>) => {
  const errors: string[] = [];
  
  if (!data.title?.trim()) {
    errors.push('عنوان المقال مطلوب');
  }
  
  if (!data.content?.trim()) {
    errors.push('محتوى المقال مطلوب');
  }
  
  if (data.title && data.title.length > 200) {
    errors.push('عنوان المقال يجب أن يكون أقل من 200 حرف');
  }
  
  if (data.excerpt && data.excerpt.length > 500) {
    errors.push('مقتطف المقال يجب أن يكون أقل من 500 حرف');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

export default {
  useArticles,
  useArticle,
  useFeaturedArticles,
  useMostViewedArticles,
  useMostLikedArticles,
  useArticleSearch,
  useArticleFilters,
  useCreateArticle,
  useUpdateArticle,
  useDeleteArticle,
  useArticleAnalytics,
  useArticleNotifications,
  useCurrentArticle,
  useArticlesPage,
  useArticlePage,
  useArticleInteractions,
  getArticleSEOData,
  getArticleImage,
  validateArticleData,
};