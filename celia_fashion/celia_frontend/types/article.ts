/**
 * TypeScript types for Articles - مطابق لـ Pydantic schemas من backend
 * مبني بناءً على schemas.py في backend
 */

import { UserResponse, CategoryResponse } from './user';

// ==================== Article Types ====================

export interface ArticleBase {
  // المحتوى الأساسي
  title: string;
  slug?: string;
  content: string;
  excerpt?: string;

  // معلومات المقال
  author_id: number;
  category_id?: number;
  tags?: string[];

  // حالة المقال
  is_published?: boolean;
  is_featured?: boolean;
  status?: 'draft' | 'published' | 'archived';

  // SEO metadata
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string[];

  // المحتوى المولد بالذكاء الاصطناعي
  ai_generated_summary?: string;
  ai_generated_tags?: string[];
  ai_sentiment_score?: number; // -1.0 to 1.0
  ai_reading_time?: number;

  // الوسائط
  featured_image?: string;
  gallery_images?: string[];

  // إحصائيات
  view_count?: number;
  like_count?: number;
  share_count?: number;
}

export interface ArticleCreate extends ArticleBase {
  // ArticleCreate extends ArticleBase
  // slug will be auto-generated if not provided
}

export interface ArticleUpdate {
  // جميع الحقول اختيارية للتحديث المرن
  title?: string;
  slug?: string;
  content?: string;
  excerpt?: string;

  // معلومات المقال
  category_id?: number;
  tags?: string[];

  // حالة المقال
  is_published?: boolean;
  is_featured?: boolean;
  status?: 'draft' | 'published' | 'archived';

  // SEO metadata
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string[];

  // المحتوى المولد بالذكاء الاصطناعي
  ai_generated_summary?: string;
  ai_generated_tags?: string[];
  ai_sentiment_score?: number;
  ai_reading_time?: number;

  // الوسائط
  featured_image?: string;
  gallery_images?: string[];

  // إحصائيات
  view_count?: number;
  like_count?: number;
  share_count?: number;
}

export interface Article extends ArticleBase {
  // معلومات أساسية
  id: number;
  created_at: string;
  updated_at: string;
  published_at?: string;

  // معلومات إضافية من قاعدة البيانات
  word_count: number;
  comment_count: number;

  // بيانات الكاتب
  author?: UserResponse;

  // بيانات الفئة
  category?: CategoryResponse;

  // إشعارات وتوصيات الذكاء الاصطناعي
  ai_insights?: Record<string, any>;
  ai_recommendations?: string[];
  ai_content_suggestions?: string[];

  // محتوى مولد بالذكاء الاصطناعي إضافي
  ai_generated_content?: string;
  ai_key_points?: string[];
  ai_related_articles?: number[];

  // تحليل المحتوى
  content_analysis?: Record<string, any>;
  readability_score?: number;
  seo_score?: number;
}

export interface ArticleList {
  articles: Article[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;

  // إحصائيات إضافية
  total_views: number;
  total_likes: number;
  featured_count: number;
  published_count: number;

  // الفلاتر المطبقة
  filters_applied?: Record<string, any>;
}

export interface ArticleSummary {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  featured_image?: string;
  is_published: boolean;
  is_featured: boolean;

  // الكاتب
  author_name: string;
  author_id: number;

  // الفئة
  category_name?: string;
  category_id?: number;

  // التواريخ
  created_at: string;
  published_at?: string;

  // الإحصائيات
  view_count: number;
  like_count: number;
  comment_count: number;
  word_count: number;

  // المحتوى المولد بالذكاء الاصطناعي
  ai_reading_time?: number;
  ai_generated_tags?: string[];
  ai_sentiment_score?: number;
}

export interface ArticleListResponse {
  articles: ArticleSummary[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;

  // فلاتر وتصفية
  categories?: CategoryResponse[];
  tags?: string[];
  authors?: UserResponse[];

  // إحصائيات عامة
  most_viewed?: ArticleSummary[];
  most_liked?: ArticleSummary[];
  featured_articles?: ArticleSummary[];
}

export interface ArticleAnalytics {
  article_id: number;
  total_views: number;
  total_likes: number;
  total_shares: number;
  total_comments: number;
  average_reading_time: number;
  bounce_rate: number;
  conversion_rate: number;

  // تحليلات الذكاء الاصطناعي
  ai_engagement_score: number;
  ai_content_quality_score: number;
  ai_seo_optimization_score: number;
  ai_sentiment_trend: number;

  // تحليلات زمنية
  views_by_day?: Record<string, number>;
  views_by_hour?: Record<string, number>;
  top_traffic_sources?: Array<Record<string, any>>;

  // مقارنات
  previous_period_views?: number;
  growth_rate?: number;
  performance_vs_average?: number;
}

// ==================== Article AI Types ====================

export interface ArticleAINotification {
  type: 'performance' | 'content' | 'seo' | 'engagement' | 'trend';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  action_required: boolean;
  suggested_action?: string;
  impact_score: number; // 0.0 to 10.0
  created_at: string;
}

export interface ArticleNotificationResponse {
  notifications: ArticleAINotification[];
  total_unread: number;
  high_priority_count: number;
  last_updated: string;
}

// ==================== Article Card Component Types ====================

export interface ArticleCardProps {
  article: ArticleSummary;
  variant?: 'default' | 'featured' | 'compact' | 'minimal';
  showImage?: boolean;
  showExcerpt?: boolean;
  showAuthor?: boolean;
  showCategory?: boolean;
  showStats?: boolean;
  showAI?: boolean;
  className?: string;
  onClick?: (article: ArticleSummary) => void;
  onLike?: (article: ArticleSummary) => void;
  onShare?: (article: ArticleSummary) => void;
}

export interface ArticleAI {
  // محتوى مولد تلقائياً
  generated_summary?: string;
  generated_tags?: string[];
  generated_content?: string;
  key_points?: string[];
  related_articles?: number[];

  // تحليلات ذكية
  sentiment_score?: number; // -1.0 to 1.0
  reading_time?: number;
  engagement_score?: number;
  content_quality_score?: number;
  seo_optimization_score?: number;
  sentiment_trend?: number;

  // إحصائيات متقدمة
  readability_score?: number;
  seo_score?: number;
  insights?: Record<string, any>;
  recommendations?: string[];
  content_suggestions?: string[];

  // تحليلات زمنية
  views_by_day?: Record<string, number>;
  views_by_hour?: Record<string, number>;
  top_traffic_sources?: Array<Record<string, any>>;

  // مقارنات
  previous_period_views?: number;
  growth_rate?: number;
  performance_vs_average?: number;
}

// ==================== Article Filters & Search ====================

export interface ArticleFilters {
  category_id?: number;
  author_id?: number;
  tags?: string[];
  status?: 'draft' | 'published' | 'archived';
  is_published?: boolean;
  is_featured?: boolean;
  date_from?: string;
  date_to?: string;
  min_views?: number;
  max_views?: number;
  min_likes?: number;
  max_likes?: number;
  sort_by?: 'created_at' | 'updated_at' | 'published_at' | 'view_count' | 'like_count' | 'title';
  sort_order?: 'asc' | 'desc';
}

export interface ArticleSearchParams extends ArticleFilters {
  q?: string; // search query
  page?: number;
  per_page?: number;
}

// ==================== Article Form Types ====================

export interface ArticleFormData {
  title: string;
  content: string;
  excerpt?: string;
  category_id?: number;
  tags: string[];
  featured_image?: string;
  gallery_images: string[];
  meta_title?: string;
  meta_description?: string;
  meta_keywords: string[];
  is_published: boolean;
  is_featured: boolean;
  status: 'draft' | 'published' | 'archived';
}

export interface ArticleFormErrors {
  title?: string;
  content?: string;
  excerpt?: string;
  category_id?: string;
  featured_image?: string;
  meta_title?: string;
  meta_description?: string;
  [key: string]: string | undefined;
}

// ==================== Utility Types ====================

export type ArticleStatus = 'draft' | 'published' | 'archived';
export type AINotificationType = 'performance' | 'content' | 'seo' | 'engagement' | 'trend';
export type NotificationPriority = 'low' | 'medium' | 'high' | 'critical';
export type ArticleCardVariant = 'default' | 'featured' | 'compact' | 'minimal';
export type SortBy = 'created_at' | 'updated_at' | 'published_at' | 'view_count' | 'like_count' | 'title';
export type SortOrder = 'asc' | 'desc';

// ==================== Constants ====================

export const ARTICLE_STATUSES: ArticleStatus[] = ['draft', 'published', 'archived'];
export const AI_NOTIFICATION_TYPES: AINotificationType[] = ['performance', 'content', 'seo', 'engagement', 'trend'];
export const NOTIFICATION_PRIORITIES: NotificationPriority[] = ['low', 'medium', 'high', 'critical'];
export const ARTICLE_CARD_VARIANTS: ArticleCardVariant[] = ['default', 'featured', 'compact', 'minimal'];
export const SORT_OPTIONS: { value: SortBy; label: string }[] = [
  { value: 'created_at', label: 'تاريخ الإنشاء' },
  { value: 'updated_at', label: 'تاريخ التحديث' },
  { value: 'published_at', label: 'تاريخ النشر' },
  { value: 'view_count', label: 'المشاهدات' },
  { value: 'like_count', label: 'الإعجابات' },
  { value: 'title', label: 'العنوان' }
];

// ==================== Default Values ====================

export const DEFAULT_ARTICLE: Partial<Article> = {
  status: 'draft',
  is_published: false,
  is_featured: false,
  view_count: 0,
  like_count: 0,
  share_count: 0,
  word_count: 0,
  comment_count: 0,
  tags: [],
  meta_keywords: [],
  gallery_images: [],
  ai_generated_tags: [],
  ai_recommendations: [],
  ai_content_suggestions: [],
  ai_key_points: [],
  ai_related_articles: []
};

export const DEFAULT_ARTICLE_FORM: ArticleFormData = {
  title: '',
  content: '',
  excerpt: '',
  category_id: undefined,
  tags: [],
  featured_image: '',
  gallery_images: [],
  meta_title: '',
  meta_description: '',
  meta_keywords: [],
  is_published: false,
  is_featured: false,
  status: 'draft'
};