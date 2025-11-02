import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  AdminUser,
  AdminStats,
  DashboardData,
  UserManagementData,
  ProductManagementData,
  ArticleManagementData,
  RecentActivity,
  NotificationData,
  AdminSettings,
  KPI,
} from '../../types/admin';

// أنواع إضافية لإدارة المستخدمين
export interface AdminUserFilters {
  search?: string;
  role?: 'admin' | 'user' | 'moderator';
  status?: 'active' | 'banned' | 'pending';
  registrationDate?: 'today' | 'week' | 'month' | 'year';
}

export interface AdminPagination {
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
  totalItems: number;
}

interface AdminState {
  // Current admin user
  currentAdmin: AdminUser | null;
  
  // Dashboard data
  dashboardData: DashboardData | null;
  stats: AdminStats | null;
  
  // Management data
  usersData: UserManagementData | null;
  productsData: ProductManagementData | null;
  articlesData: ArticleManagementData | null;
  
  // UI state
  sidebarOpen: boolean;
  currentPage: string;
  loading: boolean;
  error: string | null;
  
  // Activities and notifications
  recentActivities: RecentActivity[];
  notifications: NotificationData[];
  unreadNotificationsCount: number;
  
  // KPIs
  kpis: KPI[];
  
  // Settings
  settings: AdminSettings | null;

  // User management state
  users: UserResponse[];
  selectedUser: UserResponse | null;
  userFilters: AdminUserFilters;
  userPagination: AdminPagination;
  showUserDetailsModal: boolean;
  showUpdateUserRoleModal: boolean;
  
  // Actions
  setCurrentAdmin: (admin: AdminUser) => void;
  setDashboardData: (data: DashboardData) => void;
  setStats: (stats: AdminStats) => void;
  setUsersData: (data: UserManagementData) => void;
  setProductsData: (data: ProductManagementData) => void;
  setArticlesData: (data: ArticleManagementData) => void;
  
  setSidebarOpen: (open: boolean) => void;
  setCurrentPage: (page: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  addRecentActivity: (activity: RecentActivity) => void;
  markNotificationAsRead: (notificationId: string) => void;
  addNotification: (notification: NotificationData) => void;
  clearNotifications: () => void;
  
  setKPIs: (kpis: KPI[]) => void;
  updateKPI: (kpiId: string, value: number | string, change: number, changeType: 'increase' | 'decrease') => void;
  
  setSettings: (settings: AdminSettings) => void;
  updateSettings: (updates: Partial<AdminSettings>) => void;

  // User management actions
  setUsers: (users: UserResponse[]) => void;
  setSelectedUser: (user: UserResponse | null) => void;
  setUserFilters: (filters: AdminUserFilters) => void;
  resetUserFilters: () => void;
  setUserPagination: (pagination: AdminPagination) => void;
  setShowUserDetailsModal: (show: boolean) => void;
  setShowUpdateUserRoleModal: (show: boolean) => void;
  
  // Utilities
  reset: () => void;
  refreshDashboardData: () => Promise<void>;
}

const initialState = {
  currentAdmin: null,
  dashboardData: null,
  stats: null,
  usersData: null,
  productsData: null,
  articlesData: null,
  sidebarOpen: false,
  currentPage: 'dashboard',
  loading: false,
  error: null,
  recentActivities: [],
  notifications: [],
  unreadNotificationsCount: 0,
  kpis: [],
  settings: null,
  users: [],
  selectedUser: null,
  userFilters: {},
  userPagination: {
    currentPage: 1,
    totalPages: 1,
    itemsPerPage: 10,
    totalItems: 0,
  },
  showUserDetailsModal: false,
  showUpdateUserRoleModal: false,
};

export const useAdminStore = create<AdminState>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      setCurrentAdmin: (admin) => set({ currentAdmin: admin }),
      
      setDashboardData: (data) => set({ 
        dashboardData: data,
        stats: data.stats 
      }),
      
      setStats: (stats) => set({ stats }),
      
      setUsersData: (data) => set({ usersData: data }),
      setProductsData: (data) => set({ productsData: data }),
      setArticlesData: (data) => set({ articlesData: data }),
      
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setCurrentPage: (page) => set({ currentPage: page }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),
      
      addRecentActivity: (activity) => set((state) => ({
        recentActivities: [activity, ...state.recentActivities].slice(0, 50) // Keep only last 50
      })),
      
      markNotificationAsRead: (notificationId) => set((state) => ({
        notifications: state.notifications.map(n => 
          n.id === notificationId ? { ...n, read: true } : n
        ),
        unreadNotificationsCount: Math.max(0, state.unreadNotificationsCount - 1)
      })),
      
      addNotification: (notification) => set((state) => ({
        notifications: [notification, ...state.notifications],
        unreadNotificationsCount: state.unreadNotificationsCount + (notification.read ? 0 : 1)
      })),
      
      clearNotifications: () => set((state) => ({
        notifications: [],
        unreadNotificationsCount: 0
      })),
      
      setKPIs: (kpis) => set({ kpis }),
      
      updateKPI: (kpiId, value, change, changeType) => set((state) => ({
        kpis: state.kpis.map(kpi => 
          kpi.id === kpiId 
            ? { ...kpi, value, change, changeType }
            : kpi
        )
      })),
      
      setSettings: (settings) => set({ settings }),
      
      updateSettings: (updates) => set((state) => ({
        settings: state.settings ? { ...state.settings, ...updates } : null
      })),
      
      // User management actions
      setUsers: (users) => set({ users }),
      setSelectedUser: (user) => set({ selectedUser: user }),
      setUserFilters: (filters) => set((state) => ({
        userFilters: { ...state.userFilters, ...filters },
        userPagination: { ...state.userPagination, currentPage: 1 }
      })),
      resetUserFilters: () => set((state) => ({
        userFilters: {},
        userPagination: { ...state.userPagination, currentPage: 1 }
      })),
      setUserPagination: (pagination) => set({ userPagination: pagination }),
      setShowUserDetailsModal: (show) => set({ showUserDetailsModal: show }),
      setShowUpdateUserRoleModal: (show) => set({ showUpdateUserRoleModal: show }),

      reset: () => set(initialState),
      
      refreshDashboardData: async () => {
        const { setLoading, setError } = get();
        setLoading(true);
        setError(null);
        
        try {
          // Simulate API call - replace with actual API calls
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Mock data - replace with actual data fetching
          const mockDashboardData: DashboardData = {
            stats: {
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
            },
            recentActivities: [],
            quickActions: [],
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
          
          get().setDashboardData(mockDashboardData);
        } catch (error) {
          setError(error instanceof Error ? error.message : 'حدث خطأ في تحديث البيانات');
        } finally {
          setLoading(false);
        }
      },
    }),
    {
      name: 'admin-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        currentAdmin: state.currentAdmin,
        settings: state.settings,
        sidebarOpen: state.sidebarOpen,
        currentPage: state.currentPage,
      }),
    }
  )
);

// Hook للحصول على المستخدمين المفلترين
export const useFilteredUsers = () => {
  const { users, userFilters } = useAdminStore();

  const filteredUsers = React.useMemo(() => {
    return users.filter(user => {
      // فلتر البحث
      if (userFilters.search) {
        const searchTerm = userFilters.search.toLowerCase();
        if (
          !user.full_name.toLowerCase().includes(searchTerm) &&
          !user.email.toLowerCase().includes(searchTerm)
        ) {
          return false;
        }
      }

      // فلتر الدور
      if (userFilters.role) {
        if (userFilters.role === 'admin' && !user.is_admin) return false;
        if (userFilters.role === 'user' && user.is_admin) return false;
        if (userFilters.role === 'moderator' && !user.is_admin) return false; // مشرف = ليس admin عادي
      }

      // فلتر الحالة
      if (userFilters.status) {
        if (userFilters.status === 'active' && !user.is_active) return false;
        if (userFilters.status === 'banned' && user.is_active) return false;
        if (userFilters.status === 'pending' && !user.is_verified) return false;
      }

      // فلتر تاريخ التسجيل
      if (userFilters.registrationDate) {
        const now = new Date();
        const userDate = new Date(user.created_at);
        const diffTime = now.getTime() - userDate.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        switch (userFilters.registrationDate) {
          case 'today':
            if (diffDays > 1) return false;
            break;
          case 'week':
            if (diffDays > 7) return false;
            break;
          case 'month':
            if (diffDays > 30) return false;
            break;
          case 'year':
            if (diffDays > 365) return false;
            break;
        }
      }

      return true;
    });
  }, [users, userFilters]);

  return filteredUsers;
};

export default useAdminStore;