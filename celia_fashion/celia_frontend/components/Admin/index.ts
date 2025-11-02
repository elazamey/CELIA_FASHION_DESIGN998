/**
 * Admin Components Index - فهرس مكونات الإدارة
 * تصدير جميع مكونات لوحة الإدارة
 */

// ==================== Articles Management ====================

export * from './Articles';

// Articles Components
export { default as ArticleForm } from './Articles/ArticleForm';
export { default as ArticleDetails } from './Articles/ArticleDetails';
export { default as ArticleFiltersComponent } from './Articles/ArticleFilters';
export { default as AIArticleTools } from './Articles/AIArticleTools';
export { default as BulkActions } from './Articles/BulkActions';
export { default as ArticleStatsCard } from './Articles/ArticleStatsCard';
export { default as EditArticleModal } from './Articles/EditArticleModal';
export { default as DeleteArticleModal } from './Articles/DeleteArticleModal';
export { default as AIGenerateButton } from './Articles/AIGenerateButton';
export { default as SchedulePostModal } from './Articles/SchedulePostModal';

// ==================== Marketing AI Management ====================

// Marketing AI Components
export { default as MarketingAIComponents } from './MarketingAI';
export { 
  QuickStats as MarketingAIQuickStats,
  QuickActions as MarketingAIQuickActions,
  AdvancedContentGenerator as MarketingAIContentGenerator,
  ActiveCampaignsGrid as MarketingAIActiveCampaigns
} from './MarketingAI';

// ==================== Products Management ====================

// Products components will be exported here when available
// export * from './Products';

// ==================== Admin Layout Components ====================

// Admin layout components can be exported here
// export { default as AdminLayout } from './Layout/AdminLayout';

// ==================== Dashboard Components ====================

// Dashboard analytics and widgets
// export { default as AdminDashboard } from './Dashboard/AdminDashboard';

// ==================== Common Admin Components ====================

/**
 * Admin Page Layout
 * تخطيط أساسي لصفحات الإدارة
 */
export interface AdminLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  breadcrumbs?: Array<{
    label: string;
    href?: string;
  }>;
  actions?: React.ReactNode;
}

/**
 * Admin Card Component
 * بطاقة أساسية لمكونات الإدارة
 */
export interface AdminCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  loading?: boolean;
  error?: string;
}

/**
 * Admin Table Component
 * جدول أساسي لعرض البيانات
 */
export interface AdminTableProps {
  data: any[];
  columns: Array<{
    key: string;
    label: string;
    render?: (value: any, item: any) => React.ReactNode;
  }>;
  loading?: boolean;
  onSort?: (column: string) => void;
  onFilter?: (filters: any) => void;
}

/**
 * Admin Modal Component
 * مودال أساسي للعمليات
 */
export interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

// ==================== Admin Hooks ====================

/**
 * Admin API Hooks
 * Hooks مخصصة لعمليات الإدارة
 */

// ==================== Admin Constants ====================

export const ADMIN_ROUTES = {
  dashboard: '/admin',
  articles: '/admin/articles',
  products: '/admin/products',
  users: '/admin/users',
  settings: '/admin/settings'
} as const;

export const ADMIN_PERMISSIONS = {
  read: 'admin:read',
  write: 'admin:write',
  delete: 'admin:delete',
  publish: 'admin:publish',
  manageUsers: 'admin:manage:users',
  manageSettings: 'admin:manage:settings'
} as const;

export const ADMIN_THEME_COLORS = {
  primary: 'purple',
  secondary: 'gray',
  success: 'green',
  warning: 'yellow',
  danger: 'red',
  info: 'blue'
} as const;

export const ADMIN_NOTIFICATION_TYPES = {
  success: 'success',
  error: 'error',
  warning: 'warning',
  info: 'info'
} as const;

// ==================== Admin Utilities ====================

/**
 * Format admin data
 */
export const formatAdminData = {
  number: (value: number) => value.toLocaleString('ar-SA'),
  date: (date: string) => new Date(date).toLocaleDateString('ar-SA'),
  datetime: (date: string) => new Date(date).toLocaleString('ar-SA'),
  fileSize: (bytes: number) => {
    if (bytes === 0) return '0 بايت';
    const k = 1024;
    const sizes = ['بايت', 'كيلوبايت', 'ميجابايت', 'جيجابايت'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
};

/**
 * Validate admin permissions
 */
export const hasPermission = (userPermissions: string[], requiredPermission: string): boolean => {
  return userPermissions.includes(requiredPermission) || userPermissions.includes('admin:*');
};

/**
 * Generate admin breadcrumbs
 */
export const generateBreadcrumbs = (pathname: string) => {
  const segments = pathname.split('/').filter(Boolean);
  const breadcrumbs = [{ label: 'لوحة الإدارة', href: '/admin' }];
  
  segments.forEach((segment, index) => {
    const href = '/' + segments.slice(0, index + 1).join('/');
    const label = segment.charAt(0).toUpperCase() + segment.slice(1);
    breadcrumbs.push({ label, href });
  });
  
  return breadcrumbs;
};

// ==================== Admin Types ====================

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'editor' | 'author' | 'viewer';
  permissions: string[];
  created_at: string;
  last_login?: string;
  avatar?: string;
}

export interface AdminActivity {
  id: number;
  user_id: number;
  action: string;
  resource_type: 'article' | 'product' | 'user' | 'setting';
  resource_id?: number;
  details?: Record<string, any>;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

export interface AdminNotification {
  id: number;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

// ==================== Export Version Info ====================

export const ADMIN_VERSION = '1.0.0';
export const ADMIN_FEATURES = [
  'إدارة المقالات المتقدمة',
  'أدوات الذكاء الاصطناعي',
  'إحصائيات تفصيلية',
  'إدارة المستخدمين',
  'نظام الأذونات',
  'سجل الأنشطة',
  'التصدير والاستيراد',
  'النسخ الاحتياطي'
] as const;

console.log(`Admin System v${ADMIN_VERSION} initialized successfully!`);

// ==================== Default Configurations ====================

export const DEFAULT_ADMIN_CONFIG = {
  // UI Settings
  theme: 'light',
  sidebar: {
    collapsed: false,
    width: 280
  },
  
  // Security Settings
  sessionTimeout: 3600000, // 1 hour in milliseconds
  maxLoginAttempts: 5,
  passwordPolicy: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: false
  },
  
  // Performance Settings
  cacheEnabled: true,
  cacheTimeout: 300000, // 5 minutes
  autoRefresh: true,
  refreshInterval: 60000, // 1 minute
  
  // Email Settings
  emailEnabled: true,
  smtpHost: '',
  smtpPort: 587,
  smtpSecure: false,
  
  // Backup Settings
  autoBackup: true,
  backupInterval: 86400000, // 24 hours
  backupRetention: 30, // 30 days
  
  // Log Settings
  logLevel: 'info',
  logRetention: 90, // 90 days
  
  // API Settings
  rateLimit: {
    enabled: true,
    maxRequests: 1000,
    windowMs: 3600000 // 1 hour
  },
  
  // File Upload Settings
  maxFileSize: 50 * 1024 * 1024, // 50MB
  allowedFileTypes: [
    'image/jpeg',
    'image/png', 
    'image/gif',
    'image/webp',
    'application/pdf',
    'text/plain',
    'application/json'
  ]
} as const;