import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import useAdminStore from '../lib/store/admin';
import {
  AdminStats,
  UserManagementData,
  ProductManagementData,
  ArticleManagementData,
  RecentActivity,
  KPI,
  DashboardData,
} from '../types/admin';

// Mock API functions - replace with actual API calls
const adminApi = {
  getStats: async (): Promise<AdminStats> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      totalUsers: 1234,
      totalProducts: 567,
      totalArticles: 89,
      totalOrders: 456,
      monthlyRevenue: 12345,
      dailyUsers: 45,
      weeklyUsers: 300,
      activeUsers24h: 234,
      newUsersToday: 12,
      newProductsThisWeek: 8,
      newArticlesThisMonth: 5,
      conversionRate: 3.2,
      averageOrderValue: 125,
      customerSatisfactionScore: 4.7,
    };
  },

  getUsers: async (): Promise<UserManagementData> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    return {
      users: [
        {
          id: '1',
          name: 'أحمد محمد',
          email: 'ahmed@example.com',
          role: 'admin',
          isActive: true,
          createdAt: new Date('2024-01-15'),
          permissions: ['read', 'write', 'delete'],
        },
        {
          id: '2',
          name: 'فاطمة علي',
          email: 'fatima@example.com',
          role: 'moderator',
          isActive: true,
          createdAt: new Date('2024-02-20'),
          permissions: ['read', 'write'],
        },
      ],
      totalUsers: 1234,
      activeUsers: 1100,
      newUsersThisWeek: 45,
      rolesDistribution: {
        admin: 5,
        moderator: 12,
        user: 1217,
      },
      registrationTrend: [],
    };
  },

  getProducts: async (): Promise<ProductManagementData> => {
    await new Promise(resolve => setTimeout(resolve, 600));
    
    return {
      products: [
        {
          id: '1',
          name: 'فستان سهرة أنيق',
          sku: 'FS-001',
          category: 'فساتين',
          price: 299,
          stock: 15,
          status: 'active',
          createdAt: new Date('2024-01-10'),
          sales: 45,
          rating: 4.8,
        },
        {
          id: '2',
          name: 'قميص قطني رسمي',
          sku: 'QS-002',
          category: 'قمصان',
          price: 150,
          stock: 0,
          status: 'out_of_stock',
          createdAt: new Date('2024-01-15'),
          sales: 23,
          rating: 4.5,
        },
      ],
      totalProducts: 567,
      activeProducts: 520,
      outOfStock: 47,
      categoryDistribution: {
        فساتين: 145,
        قمصان: 89,
        أحذية: 123,
        إكسسوارات: 210,
      },
      priceRanges: [],
      performanceMetrics: [],
    };
  },

  getArticles: async (): Promise<ArticleManagementData> => {
    await new Promise(resolve => setTimeout(resolve, 700));
    
    return {
      articles: [
        {
          id: '1',
          title: 'أحدث صيحات الموضة للصيف 2024',
          slug: 'fashion-trends-summer-2024',
          category: 'موضة',
          status: 'published',
          publishedAt: new Date('2024-01-20'),
          author: 'فاطمة أحمد',
          views: 1250,
          readingTime: 5,
          featured: true,
          seoScore: 95,
          createdAt: new Date('2024-01-18'),
        },
        {
          id: '2',
          title: 'دليل العناية بالأقمشة الفاخرة',
          slug: 'luxury-fabric-care-guide',
          category: 'عناية',
          status: 'draft',
          author: 'محمد علي',
          views: 890,
          readingTime: 8,
          featured: false,
          seoScore: 87,
          createdAt: new Date('2024-01-22'),
        },
      ],
      totalArticles: 89,
      publishedArticles: 72,
      draftArticles: 12,
      scheduledArticles: 5,
      categoryDistribution: {
        موضة: 35,
        عناية: 18,
        نصائح: 22,
        مراجعات: 14,
      },
      monthlyPublicationTrend: [],
      topPerformingArticles: [],
    };
  },

  getDashboardData: async (): Promise<DashboardData> => {
    await new Promise(resolve => setTimeout(resolve, 900));
    
    return {
      stats: await adminApi.getStats(),
      recentActivities: [
        {
          id: '1',
          type: 'user_registered',
          title: 'مستخدم جديد مسجل',
          description: 'انضم مستخدم جديد: سارة أحمد',
          timestamp: new Date(),
          severity: 'info',
        },
        {
          id: '2',
          type: 'order_placed',
          title: 'طلب جديد',
          description: 'تم استلام طلب جديد رقم #12345',
          timestamp: new Date(Date.now() - 1000 * 60 * 30),
          severity: 'success',
        },
      ],
      quickActions: [
        {
          id: '1',
          title: 'إضافة منتج جديد',
          description: 'إضافة منتج جديد إلى المتجر',
          icon: 'Plus',
          action: '/admin/products/new',
          color: 'blue',
        },
        {
          id: '2',
          title: 'نشر مقال',
          description: 'كتابة ونشر مقال جديد',
          icon: 'FileText',
          action: '/admin/articles/new',
          color: 'green',
        },
        {
          id: '3',
          title: 'عرض التقارير',
          description: 'عرض تحليلات المبيعات',
          icon: 'BarChart',
          action: '/admin/reports',
          color: 'purple',
        },
      ],
      chartData: {
        userGrowth: [],
        revenueGrowth: [],
        topProducts: [],
        categoryDistribution: [],
        trafficSources: [],
        ordersByStatus: [],
        customerSatisfaction: [],
      },
    };
  },
};

// Main admin hook
export const useAdmin = () => {
  const store = useAdminStore();
  
  const refreshDashboardData = async () => {
    try {
      store.setLoading(true);
      const data = await adminApi.getDashboardData();
      store.setDashboardData(data);
      toast.success('تم تحديث البيانات بنجاح');
    } catch (error) {
      store.setError('فشل في تحديث البيانات');
      toast.error('حدث خطأ في تحديث البيانات');
    } finally {
      store.setLoading(false);
    }
  };

  return {
    ...store,
    refreshDashboardData,
  };
};

// Stats hook
export const useAdminStats = () => {
  const setStats = useAdminStore(state => state.setStats);
  const setLoading = useAdminStore(state => state.setLoading);
  const setError = useAdminStore(state => state.setError);
  
  const query = useQuery({
    queryKey: ['admin-stats'],
    queryFn: adminApi.getStats,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (query.data) {
      setStats(query.data);
    }
  }, [query.data, setStats]);

  useEffect(() => {
    setLoading(query.isLoading);
    if (query.error) {
      setError(query.error.message);
    }
  }, [query.isLoading, query.error, setLoading, setError]);

  return {
    ...query,
    refetch: query.refetch,
  };
};

// Users management hook
export const useAdminUsers = () => {
  const setUsersData = useAdminStore(state => state.setUsersData);
  const setLoading = useAdminStore(state => state.setLoading);
  const setError = useAdminStore(state => state.setError);
  
  const query = useQuery({
    queryKey: ['admin-users'],
    queryFn: adminApi.getUsers,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  useEffect(() => {
    if (query.data) {
      setUsersData(query.data);
    }
  }, [query.data, setUsersData]);

  useEffect(() => {
    setLoading(query.isLoading);
    if (query.error) {
      setError(query.error.message);
    }
  }, [query.isLoading, query.error, setLoading, setError]);

  return {
    ...query,
    refetch: query.refetch,
  };
};

// Products management hook
export const useAdminProducts = () => {
  const setProductsData = useAdminStore(state => state.setProductsData);
  const setLoading = useAdminStore(state => state.setLoading);
  const setError = useAdminStore(state => state.setError);
  
  const query = useQuery({
    queryKey: ['admin-products'],
    queryFn: adminApi.getProducts,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  useEffect(() => {
    if (query.data) {
      setProductsData(query.data);
    }
  }, [query.data, setProductsData]);

  useEffect(() => {
    setLoading(query.isLoading);
    if (query.error) {
      setError(query.error.message);
    }
  }, [query.isLoading, query.error, setLoading, setError]);

  return {
    ...query,
    refetch: query.refetch,
  };
};

// Articles management hook
export const useAdminArticles = () => {
  const setArticlesData = useAdminStore(state => state.setArticlesData);
  const setLoading = useAdminStore(state => state.setLoading);
  const setError = useAdminStore(state => state.setError);
  
  const query = useQuery({
    queryKey: ['admin-articles'],
    queryFn: adminApi.getArticles,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  useEffect(() => {
    if (query.data) {
      setArticlesData(query.data);
    }
  }, [query.data, setArticlesData]);

  useEffect(() => {
    setLoading(query.isLoading);
    if (query.error) {
      setError(query.error.message);
    }
  }, [query.isLoading, query.error, setLoading, setError]);

  return {
    ...query,
    refetch: query.refetch,
  };
};

// Recent activities hook
export const useRecentActivities = (limit: number = 10) => {
  const recentActivities = useAdminStore(state => state.recentActivities);
  const addRecentActivity = useAdminStore(state => state.addRecentActivity);
  
  return {
    activities: recentActivities.slice(0, limit),
    addActivity: addRecentActivity,
  };
};

// KPIs hook
export const useKPIs = () => {
  const kpis = useAdminStore(state => state.kpis);
  const setKPIs = useAdminStore(state => state.setKPIs);
  const updateKPI = useAdminStore(state => state.updateKPI);
  
  const generateKPIs = (stats: AdminStats): KPI[] => {
    return [
      {
        id: 'total-users',
        title: 'إجمالي المستخدمين',
        value: stats.totalUsers.toLocaleString(),
        change: 12,
        changeType: 'increase',
        icon: 'Users',
        color: 'blue',
        trend: 'up',
      },
      {
        id: 'total-revenue',
        title: 'الإيرادات الشهرية',
        value: `$${stats.monthlyRevenue.toLocaleString()}`,
        change: 8.5,
        changeType: 'increase',
        icon: 'DollarSign',
        color: 'green',
        trend: 'up',
      },
      {
        id: 'conversion-rate',
        title: 'معدل التحويل',
        value: `${stats.conversionRate}%`,
        change: -0.3,
        changeType: 'decrease',
        icon: 'TrendingUp',
        color: 'yellow',
        trend: 'down',
      },
      {
        id: 'avg-order-value',
        title: 'متوسط قيمة الطلب',
        value: `$${stats.averageOrderValue}`,
        change: 5.2,
        changeType: 'increase',
        icon: 'ShoppingCart',
        color: 'purple',
        trend: 'up',
      },
      {
        id: 'customer-satisfaction',
        title: 'رضا العملاء',
        value: `${stats.customerSatisfactionScore}/5`,
        change: 0.2,
        changeType: 'increase',
        icon: 'Heart',
        color: 'red',
        trend: 'up',
      },
      {
        id: 'active-users',
        title: 'المستخدمون النشطون (24س)',
        value: stats.activeUsers24h.toLocaleString(),
        change: 15.7,
        changeType: 'increase',
        icon: 'Activity',
        color: 'indigo',
        trend: 'up',
      },
    ];
  };

  const initializeKPIs = (stats: AdminStats) => {
    setKPIs(generateKPIs(stats));
  };

  return {
    kpis,
    generateKPIs,
    initializeKPIs,
    updateKPI,
  };
};

// Quick Actions hook
export const useQuickActions = () => {
  const dashboardData = useAdminStore(state => state.dashboardData);
  
  return {
    actions: dashboardData?.quickActions || [],
  };
};

// Notifications hook
export const useNotifications = () => {
  const notifications = useAdminStore(state => state.notifications);
  const unreadCount = useAdminStore(state => state.unreadNotificationsCount);
  const addNotification = useAdminStore(state => state.addNotification);
  const markAsRead = useAdminStore(state => state.markNotificationAsRead);
  const clearNotifications = useAdminStore(state => state.clearNotifications);
  
  const showSuccessNotification = (title: string, message: string) => {
    addNotification({
      id: Date.now().toString(),
      type: 'success',
      title,
      message,
      timestamp: new Date(),
      read: false,
    });
  };
  
  const showErrorNotification = (title: string, message: string) => {
    addNotification({
      id: Date.now().toString(),
      type: 'error',
      title,
      message,
      timestamp: new Date(),
      read: false,
    });
  };
  
  const showWarningNotification = (title: string, message: string) => {
    addNotification({
      id: Date.now().toString(),
      type: 'warning',
      title,
      message,
      timestamp: new Date(),
      read: false,
    });
  };
  
  const showInfoNotification = (title: string, message: string) => {
    addNotification({
      id: Date.now().toString(),
      type: 'info',
      title,
      message,
      timestamp: new Date(),
      read: false,
    });
  };

  return {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    clearNotifications,
    showSuccessNotification,
    showErrorNotification,
    showWarningNotification,
    showInfoNotification,
  };
};

export default useAdminStore;