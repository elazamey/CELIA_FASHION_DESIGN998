// Admin Types for Celia Fashion Admin Panel

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'super_admin' | 'moderator';
  avatar?: string;
  lastLogin?: Date;
  isActive: boolean;
  createdAt: Date;
  permissions: string[];
}

export interface AdminStats {
  totalUsers: number;
  totalProducts: number;
  totalArticles: number;
  totalOrders: number;
  monthlyRevenue: number;
  dailyUsers: number;
  weeklyUsers: number;
  activeUsers24h: number;
  newUsersToday: number;
  newProductsThisWeek: number;
  newArticlesThisMonth: number;
  conversionRate: number;
  averageOrderValue: number;
  customerSatisfactionScore: number;
}

export interface DashboardData {
  stats: AdminStats;
  recentActivities: RecentActivity[];
  quickActions: QuickAction[];
  chartData: ChartData;
}

export interface UserManagementData {
  users: AdminUser[];
  totalUsers: number;
  activeUsers: number;
  newUsersThisWeek: number;
  rolesDistribution: Record<string, number>;
  registrationTrend: ChartDataPoint[];
}

export interface ProductManagementData {
  products: Product[];
  totalProducts: number;
  activeProducts: number;
  outOfStock: number;
  categoryDistribution: Record<string, number>;
  priceRanges: ChartDataPoint[];
  performanceMetrics: ProductPerformance[];
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  status: 'active' | 'inactive' | 'out_of_stock';
  image?: string;
  createdAt: Date;
  sales: number;
  rating: number;
}

export interface ProductPerformance {
  productId: string;
  productName: string;
  views: number;
  sales: number;
  conversionRate: number;
  revenue: number;
  rank: number;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  category: string;
  status: 'published' | 'draft' | 'scheduled';
  publishedAt?: Date;
  author: string;
  views: number;
  readingTime: number;
  featured: boolean;
  seoScore: number;
  createdAt: Date;
}

export interface ArticleManagementData {
  articles: Article[];
  totalArticles: number;
  publishedArticles: number;
  draftArticles: number;
  scheduledArticles: number;
  categoryDistribution: Record<string, number>;
  monthlyPublicationTrend: ChartDataPoint[];
  topPerformingArticles: ArticlePerformance[];
}

export interface ArticlePerformance {
  articleId: string;
  title: string;
  views: number;
  shares: number;
  engagementRate: number;
  seoScore: number;
  rank: number;
}

export interface ChartData {
  userGrowth: ChartDataPoint[];
  revenueGrowth: ChartDataPoint[];
  topProducts: ChartDataPoint[];
  categoryDistribution: ChartDataPoint[];
  trafficSources: ChartDataPoint[];
  ordersByStatus: ChartDataPoint[];
  customerSatisfaction: ChartDataPoint[];
}

export interface ChartDataPoint {
  label: string;
  value: number;
  date?: string;
  color?: string;
}

export interface RecentActivity {
  id: string;
  type: 'user_registered' | 'product_created' | 'article_published' | 'order_placed' | 'user_updated' | 'product_updated';
  title: string;
  description: string;
  timestamp: Date;
  user?: string;
  entity?: string;
  severity: 'info' | 'success' | 'warning' | 'error';
}

export interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: string;
  action: string;
  color: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'indigo';
  count?: number;
}

export interface KPI {
  id: string;
  title: string;
  value: number | string;
  change: number;
  changeType: 'increase' | 'decrease';
  icon: string;
  color: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'indigo';
  trend: 'up' | 'down' | 'neutral';
}

export interface NotificationData {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
}

export interface AdminSettings {
  siteName: string;
  siteUrl: string;
  adminEmail: string;
  notificationSettings: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    orderAlerts: boolean;
    securityAlerts: boolean;
  };
  seoSettings: {
    defaultMetaTitle: string;
    defaultMetaDescription: string;
    googleAnalyticsId?: string;
    googleTagManagerId?: string;
  };
  securitySettings: {
    sessionTimeout: number;
    maxLoginAttempts: number;
    twoFactorRequired: boolean;
  };
}

export interface AdminDashboardFilters {
  dateRange: {
    start: Date;
    end: Date;
  };
  metric: string;
  groupBy: 'day' | 'week' | 'month';
  compareWithPrevious: boolean;
}

export interface ExportData {
  type: 'users' | 'products' | 'articles' | 'orders';
  format: 'csv' | 'excel' | 'pdf';
  dateRange?: {
    start: Date;
    end: Date;
  };
  filters?: Record<string, any>;
}