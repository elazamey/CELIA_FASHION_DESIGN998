/**
 * Admin Articles Components - فهرس جميع مكونات إدارة المقالات
 * تصدير جميع المكونات والـ hooks المساعدة
 */

// ==================== Components ====================

// Main Components
export { default as ArticleForm } from './ArticleForm';
export { ArticleForm as Form } from './ArticleForm';

export { default as ArticleDetails } from './ArticleDetails';
export { ArticleDetails as Details } from './ArticleDetails';

export { default as ArticleFiltersComponent } from './ArticleFilters';
export { ArticleFiltersComponent as Filters } from './ArticleFilters';

export { default as AIArticleTools } from './AIArticleTools';
export { AIArticleTools as AITools } from './AIArticleTools';

export { default as BulkActions } from './BulkActions';
export { BulkActions as Bulk } from './BulkActions';

export { default as ArticleStatsCard } from './ArticleStatsCard';
export { 
  ArticleStatsCard,
  ArticleViewStatsCard,
  ArticleLikesStatsCard,
  ArticleCommentsStatsCard,
  ArticleEngagementCard,
  ArticleReadingTimeCard,
  ArticlePublishedCountCard,
  ArticleDraftCountCard,
  ArticleScheduledCountCard,
  ArticleStatsOverview
} from './ArticleStatsCard';

// Modal Components
export { default as EditArticleModal } from './EditArticleModal';
export { EditArticleModal as EditModal } from './EditArticleModal';

export { default as DeleteArticleModal } from './DeleteArticleModal';
export { DeleteArticleModal as DeleteModal } from './DeleteArticleModal';

export { default as AIGenerateButton } from './AIGenerateButton';
export { AIGenerateButton as AIButton } from './AIGenerateButton';

export { default as SchedulePostModal } from './SchedulePostModal';
export { SchedulePostModal as ScheduleModal } from './SchedulePostModal';

// ==================== Utility Components ====================

/**
 * Article Management Dashboard
 * مكون شامل لإدارة المقالات مع جميع الوظائف
 */
export interface ArticleManagementDashboardProps {
  // يمكن تمرير props مخصصة
  initialFilters?: any;
  onArticleSelect?: (articles: number[]) => void;
  onArticleAction?: (action: string, articles: number[]) => void;
}

export const ArticleManagementDashboard: React.FC<ArticleManagementDashboardProps> = ({
  initialFilters,
  onArticleSelect,
  onArticleAction
}) => {
  // هذا مكون تجميعي يمكن تطويره لاحقاً
  return null;
};

// ==================== Constants ====================

// Colors for article statuses
export const ARTICLE_STATUS_COLORS = {
  published: 'green',
  draft: 'yellow', 
  archived: 'gray'
} as const;

// Priority levels for AI notifications
export const AI_NOTIFICATION_PRIORITIES = {
  low: 'green',
  medium: 'yellow',
  high: 'orange', 
  critical: 'red'
} as const;

// Article card variants
export const ARTICLE_CARD_VARIANTS = {
  default: 'border border-gray-200 rounded-lg',
  featured: 'border-2 border-purple-200 bg-purple-50 rounded-lg',
  compact: 'border border-gray-200 rounded-lg py-3',
  minimal: 'border-none bg-transparent'
} as const;

// ==================== Helper Functions ====================

/**
 * Format article status to Arabic
 */
export const formatArticleStatus = (status: string): string => {
  const statusMap = {
    published: 'منشور',
    draft: 'مسودة',
    archived: 'مؤرشف'
  };
  return statusMap[status as keyof typeof statusMap] || status;
};

/**
 * Get status color class
 */
export const getStatusColor = (status: string): string => {
  return ARTICLE_STATUS_COLORS[status as keyof typeof ARTICLE_STATUS_COLORS] || 'gray';
};

/**
 * Calculate estimated reading time
 */
export const calculateReadingTime = (content: string): number => {
  const wordsPerMinute = 200;
  const wordCount = content.split(/\s+/).length;
  return Math.ceil(wordCount / wordsPerMinute);
};

/**
 * Format article statistics
 */
export const formatArticleStats = (article: any) => {
  return {
    views: article.view_count?.toLocaleString() || '0',
    likes: article.like_count?.toLocaleString() || '0',
    comments: article.comment_count?.toLocaleString() || '0',
    words: article.word_count?.toLocaleString() || '0',
    readingTime: calculateReadingTime(article.content || ''),
    engagement: article.view_count > 0 
      ? ((article.like_count + article.comment_count) / article.view_count * 100).toFixed(1)
      : '0'
  };
};

/**
 * Validate article form data
 */
export const validateArticleForm = (data: any): { isValid: boolean; errors: string[] } => {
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
    errors
  };
};

/**
 * Generate article slug from title
 */
export const generateArticleSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .trim();
};

// ==================== Bulk Action Types ====================

export interface BulkActionConfig {
  id: string;
  label: string;
  icon: string;
  color: 'red' | 'blue' | 'green' | 'yellow' | 'purple';
  requiresConfirmation: boolean;
  description: string;
}

export const BULK_ACTIONS: BulkActionConfig[] = [
  {
    id: 'delete',
    label: 'حذف المقالات',
    icon: 'trash',
    color: 'red',
    requiresConfirmation: true,
    description: 'حذف جميع المقالات المحددة نهائياً'
  },
  {
    id: 'publish',
    label: 'نشر المقالات',
    icon: 'check',
    color: 'green',
    requiresConfirmation: true,
    description: 'نشر جميع المقالات المحددة'
  },
  {
    id: 'draft',
    label: 'تحويل لمسودة',
    icon: 'document',
    color: 'yellow',
    requiresConfirmation: true,
    description: 'تحويل المقالات لحالة مسودة'
  },
  {
    id: 'feature',
    label: 'تمييز المقالات',
    icon: 'star',
    color: 'purple',
    requiresConfirmation: true,
    description: 'جعل المقالات مميزة'
  },
  {
    id: 'unfeature',
    label: 'إزالة التمييز',
    icon: 'x-mark',
    color: 'gray',
    requiresConfirmation: true,
    description: 'إزالة صفة المميزة'
  },
  {
    id: 'export',
    label: 'تصدير CSV',
    icon: 'download',
    color: 'blue',
    requiresConfirmation: false,
    description: 'تصدير بيانات المقالات'
  }
];

// ==================== AI Generation Options ====================

export interface AIGenerationOption {
  id: string;
  label: string;
  description: string;
  estimatedTime: string;
  icon: string;
  category: 'content' | 'seo' | 'optimization' | 'analysis';
}

export const AI_GENERATION_OPTIONS: AIGenerationOption[] = [
  {
    id: 'summary',
    label: 'مقتطف مقال',
    description: 'توليد مقتطف جذاب وملخص للمقال',
    estimatedTime: '30 ثانية',
    icon: 'document-text',
    category: 'content'
  },
  {
    id: 'tags',
    label: 'علامات ذكية',
    description: 'اقتراح علامات ذات صلة بالمقال',
    estimatedTime: '15 ثانية',
    icon: 'tag',
    category: 'optimization'
  },
  {
    id: 'keywords',
    label: 'كلمات مفتاحية',
    description: 'استخراج وتحسين الكلمات المفتاحية',
    estimatedTime: '20 ثانية',
    icon: 'tag',
    category: 'seo'
  },
  {
    id: 'content',
    label: 'توسيع المحتوى',
    description: 'إضافة محتوى جديد مقترح للمقال',
    estimatedTime: '60 ثانية',
    icon: 'plus-circle',
    category: 'content'
  },
  {
    id: 'seo',
    label: 'تحسين SEO',
    description: 'توليد عنوان ووصف محسنين لمحركات البحث',
    estimatedTime: '45 ثانية',
    icon: 'sparkles',
    category: 'seo'
  },
  {
    id: 'analysis',
    label: 'تحليل الأداء',
    description: 'تحليل أداء المقال وتقديم توصيات',
    estimatedTime: '90 ثانية',
    icon: 'chart-bar',
    category: 'analysis'
  }
];

// ==================== Default Configurations ====================

export const DEFAULT_ARTICLE_CONFIG = {
  // Pagination
  itemsPerPage: 20,
  maxItemsPerPage: 100,
  
  // Auto-save
  autoSaveInterval: 30000, // 30 seconds
  autoSaveEnabled: true,
  
  // AI Features
  aiEnabled: true,
  aiModel: 'gpt-4',
  aiMaxTokens: 2048,
  
  // Image Upload
  maxImageSize: 10 * 1024 * 1024, // 10MB
  allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp'],
  imageCompression: true,
  
  // SEO
  seoEnabled: true,
  autoGenerateSlug: true,
  
  // Notifications
  notificationsEnabled: true,
  emailNotifications: true,
  pushNotifications: false,
  
  // Schedule
  defaultScheduleTime: '10:00',
  minScheduleTime: 60, // 1 hour from now
  
  // Analytics
  analyticsEnabled: true,
  trackReadingTime: true,
  trackScrollDepth: true
} as const;

// ==================== Export Types ====================

export type { 
  ArticleManagementDashboardProps 
} from './index';

export type {
  // Re-export types from main article types for convenience
  Article,
  ArticleSummary,
  ArticleFormData,
  ArticleFilters,
  ArticleSearchParams,
  ArticleAnalytics,
  ArticleAINotification
} from '../../types/article';

// ==================== Version Info ====================

export const ARTICLE_MANAGEMENT_VERSION = '1.0.0';
export const ARTICLE_MANAGEMENT_FEATURES = [
  'محرر نصوص غني مع معاينة فورية',
  'إدارة الوسائط مع رفع الصور',
  'تحسين SEO تلقائي',
  'أدوات الذكاء الاصطناعي',
  'جدولة النشر',
  'إحصائيات تفصيلية',
  'إجراءات متعددة',
  'تصدير واستيراد البيانات'
] as const;

console.log(`Article Management System v${ARTICLE_MANAGEMENT_VERSION} loaded successfully!`);