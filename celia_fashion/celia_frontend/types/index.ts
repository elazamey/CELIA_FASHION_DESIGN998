// CELIA FASHION - تعريفات TypeScript
// أنواع البيانات المستخدمة في التطبيق

// ==================== أنواع المستخدمين ====================

export interface User {
  id: number;
  email: string;
  full_name: string;
  phone?: string;
  
  // معلومات العنوان
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  
  // معلومات الملف الشخصي
  profile_image?: string;
  date_of_birth?: string;
  gender?: 'male' | 'female';
  newsletter_subscribed?: boolean;
  
  // حالات الحساب
  is_active: boolean;
  is_verified: boolean;
  is_admin: boolean;
  
  // التواريخ
  created_at: string;
  updated_at: string;
  last_login?: string;
  
  // إحصائيات إضافية
  order_count?: number;
  total_spent?: number;
}

export interface UserCreate {
  email: string;
  full_name: string;
  phone?: string;
  password: string;
  confirm_password: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  profile_image?: string;
  date_of_birth?: string;
  gender?: 'male' | 'female';
  newsletter_subscribed?: boolean;
}

export interface UserLogin {
  email: string;
  password: string;
}

export interface UserUpdate {
  full_name?: string;
  phone?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  profile_image?: string;
  date_of_birth?: string;
  gender?: 'male' | 'female';
  newsletter_subscribed?: boolean;
}

// ==================== أنواع المنتجات ====================

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  short_description?: string;
  
  // الأسعار
  price: number;
  compare_at_price?: number;
  currency: string;
  
  // المخزون
  sku: string;
  quantity: number;
  min_stock_level?: number;
  
  // خصائص المنتج
  brand?: string;
  color?: string;
  size?: string;
  material?: string;
  weight?: number;
  
  // الصور
  main_image: string;
  gallery_images?: string[];
  
  // SEO
  meta_title?: string;
  meta_description?: string;
  
  // حالات
  is_active: boolean;
  is_featured: boolean;
  is_digital: boolean;
  requires_shipping: boolean;
  
  // معلومات إضافية
  avg_rating: number;
  review_count: number;
  is_in_stock: boolean;
  discount_percentage: number;
  
  // التواريخ
  created_at: string;
  updated_at: string;
  published_at?: string;
  
  // الفئات
  categories?: Category[];
}

export interface ProductCreate {
  name: string;
  slug: string;
  description: string;
  short_description?: string;
  price: number;
  compare_at_price?: number;
  currency?: string;
  sku: string;
  quantity: number;
  min_stock_level?: number;
  brand?: string;
  color?: string;
  size?: string;
  material?: string;
  weight?: number;
  main_image: string;
  gallery_images?: string[];
  is_active?: boolean;
  is_featured?: boolean;
  category_ids?: number[];
}

export interface ProductUpdate {
  name?: string;
  description?: string;
  short_description?: string;
  price?: number;
  compare_at_price?: number;
  sku?: string;
  quantity?: number;
  brand?: string;
  color?: string;
  size?: string;
  material?: string;
  weight?: number;
  main_image?: string;
  gallery_images?: string[];
  is_active?: boolean;
  is_featured?: boolean;
  category_ids?: number[];
}

export interface ProductFilters {
  search?: string;
  category_id?: number;
  brand?: string;
  color?: string;
  size?: string;
  price_min?: number;
  price_max?: number;
  featured_only?: boolean;
  in_stock_only?: boolean;
  sort_by?: 'created_at' | 'name' | 'price' | 'popularity';
  sort_order?: 'asc' | 'desc';
  skip?: number;
  limit?: number;
}

export interface ProductListResponse {
  products: Product[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

// ==================== أنواع الفئات ====================

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  
  // SEO
  meta_title?: string;
  meta_description?: string;
  
  // ترتيب العرض
  sort_order: number;
  is_active: boolean;
  
  // التواريخ
  created_at: string;
  updated_at: string;
  
  // معلومات إضافية
  product_count?: number;
}

export interface CategoryCreate {
  name: string;
  slug: string;
  description?: string;
  image?: string;
  is_active?: boolean;
}

export interface CategoryUpdate {
  name?: string;
  description?: string;
  image?: string;
  is_active?: boolean;
}

// ==================== أنواع الطلبات ====================

export interface OrderItem {
  id: number;
  product_id: number;
  product_name: string;
  product_sku: string;
  product_image?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  color?: string;
  size?: string;
  customizations?: string;
  created_at: string;
}

export interface Order {
  id: number;
  order_number: string;
  
  // معلومات العميل
  user_id?: number;
  guest_email?: string;
  
  // معلومات الفوترة
  billing_name: string;
  billing_email: string;
  billing_phone?: string;
  billing_address: string;
  billing_city: string;
  billing_state: string;
  billing_postal_code: string;
  billing_country: string;
  
  // معلومات الشحن
  shipping_name?: string;
  shipping_address?: string;
  shipping_city?: string;
  shipping_state?: string;
  shipping_postal_code?: string;
  shipping_country?: string;
  
  // المبالغ
  subtotal: number;
  shipping_cost: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  
  // العملة
  currency: string;
  exchange_rate: number;
  
  // حالة الطلب
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  
  // معلومات الدفع
  payment_method?: string;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  payment_id?: string;
  
  // ملاحظات
  customer_notes?: string;
  admin_notes?: string;
  
  // تواريخ التتبع
  created_at: string;
  updated_at: string;
  confirmed_at?: string;
  shipped_at?: string;
  delivered_at?: string;
  
  // العناصر
  items: OrderItem[];
}

export interface OrderCreate {
  billing_name: string;
  billing_email: string;
  billing_phone?: string;
  billing_address: string;
  billing_city: string;
  billing_state: string;
  billing_postal_code: string;
  billing_country: string;
  shipping_name?: string;
  shipping_address?: string;
  shipping_city?: string;
  shipping_state?: string;
  shipping_postal_code?: string;
  shipping_country?: string;
  customer_notes?: string;
  items: OrderItemCreate[];
}

export interface OrderItemCreate {
  product_id: number;
  quantity: number;
  color?: string;
  size?: string;
  customizations?: string;
}

export interface OrderUpdate {
  status?: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  admin_notes?: string;
  payment_status?: 'pending' | 'paid' | 'failed' | 'refunded';
}

export interface OrderListResponse {
  orders: Order[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

// ==================== أنواع سلة التسوق ====================

export interface CartItem {
  id: number;
  user_id: number;
  product_id: number;
  quantity: number;
  color?: string;
  size?: string;
  customizations?: string;
  added_at: string;
  updated_at: string;
  product: Product;
}

export interface CartItemCreate {
  product_id: number;
  quantity: number;
  color?: string;
  size?: string;
  customizations?: string;
}

export interface CartItemUpdate {
  quantity?: number;
  color?: string;
  size?: string;
  customizations?: string;
}

export interface CartResponse {
  items: CartItem[];
  total_items: number;
  subtotal: number;
  total: number;
}

// ==================== أنواع التقييمات ====================

export interface Review {
  id: number;
  user_id: number;
  product_id: number;
  rating: number;
  title?: string;
  comment?: string;
  is_approved: boolean;
  is_verified_purchase: boolean;
  helpful_count: number;
  unhelpful_count: number;
  created_at: string;
  updated_at: string;
  user: User;
}

export interface ReviewCreate {
  product_id: number;
  rating: number;
  title?: string;
  comment?: string;
}

// ==================== أنواع المصادقة ====================

export interface Token {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface TokenData {
  email?: string;
  user_id?: number;
}

export interface PasswordChange {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

export interface PasswordReset {
  email: string;
}

export interface PasswordResetConfirm {
  token: string;
  new_password: string;
  confirm_password: string;
}

// ==================== أنواع الذكاء الاصطناعي ====================

export interface AIRecommendation {
  product_id: number;
  score: number;
  reason: string;
  product?: Product;
}

export interface AIRecommendationResponse {
  recommendations: AIRecommendation[];
  total: number;
}

export interface AIAnalysisRequest {
  text?: string;
  image_url?: string;
  analysis_type: 'style' | 'color' | 'trend' | 'recommendation';
}

export interface AIAnalysisResponse {
  analysis: any;
  suggestions: string[];
  confidence: number;
}

// ==================== أنواع البحث ====================

export interface SearchResponse {
  products: Product[];
  categories: Category[];
  total: number;
}

export interface SearchSuggestion {
  type: 'product' | 'category';
  text: string;
  id: number;
  image?: string;
}

export interface FilterOptions {
  brands: string[];
  colors: string[];
  sizes: string[];
  categories: { id: number; name: string }[];
  price_range: {
    min: number;
    max: number;
  };
}

// ==================== أنواع الأخطاء ====================

export interface ErrorResponse {
  error: boolean;
  message: string;
  status_code: number;
  details?: any;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationErrorResponse {
  error: boolean;
  message: string;
  status_code: number;
  validation_errors: ValidationError[];
}

// ==================== أنواع عامة ====================

export interface ApiResponse<T = any> {
  data?: T;
  error?: ErrorResponse;
  success: boolean;
}

export interface PaginationInfo {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

export interface PaginatedResponse<T> extends PaginationInfo {
  data: T[];
}

export interface UploadedFile {
  url: string;
  filename: string;
  size: number;
  type: string;
}

// ==================== أنواع مكونات الواجهة ====================

export interface LoadingState {
  isLoading: boolean;
  error?: string | null;
  data?: any;
}

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  warning: string;
  error: string;
  info: string;
}

// ==================== أنواع الإعدادات ====================

export interface AppSettings {
  currency: string;
  currency_symbol: string;
  locale: string;
  timezone: string;
  date_format: string;
  theme: 'light' | 'dark' | 'auto';
  language: 'ar' | 'en';
  items_per_page: number;
}

export interface SiteSettings {
  site_name: string;
  site_description: string;
  site_logo?: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  social_links: {
    instagram?: string;
    facebook?: string;
    twitter?: string;
    tiktok?: string;
  };
  shipping_settings: {
    free_shipping_threshold: number;
    default_shipping_cost: number;
  };
  payment_methods: string[];
}

// ==================== أنواع الإحصائيات ====================

export interface DashboardStats {
  total_orders: number;
  total_revenue: number;
  total_products: number;
  total_customers: number;
  recent_orders: Order[];
  top_products: Product[];
  revenue_chart: {
    period: string;
    revenue: number;
  }[];
}

export interface ProductStats {
  views: number;
  sales: number;
  revenue: number;
  conversion_rate: number;
  average_rating: number;
  review_count: number;
}

// ==================== أنواع الأحداث ====================

export interface AnalyticsEvent {
  event: string;
  properties: {
    [key: string]: any;
  };
  user_id?: number;
  session_id?: string;
  timestamp: string;
}

export interface SearchEvent extends AnalyticsEvent {
  event: 'search';
  properties: {
    query: string;
    results_count: number;
    selected_result?: {
      type: string;
      id: number;
    };
  };
}

export interface PurchaseEvent extends AnalyticsEvent {
  event: 'purchase';
  properties: {
    order_id: number;
    value: number;
    currency: string;
    items: {
      product_id: number;
      name: string;
      price: number;
      quantity: number;
    }[];
  };
}

// ==================== أنواع تتبع سلوك المستخدمين ====================

export interface SessionData {
  id: string;
  startTime: number;
  lastActivity: number;
  pageViews: PageView[];
  totalTime: number;
  deviceInfo: DeviceInfo;
  userAgent: string;
  referrer: string;
  userId?: string;
}

export interface PageView {
  url: string;
  title: string;
  timestamp: number;
  timeSpent: number;
  exitPoint: boolean;
}

export interface DeviceInfo {
  screenResolution: string;
  viewportSize: string;
  deviceType: 'desktop' | 'mobile' | 'tablet';
  browser: string;
  platform: string;
  language: string;
  timezone: string;
}

export interface UserBehavior {
  totalSessions: number;
  totalPageViews: number;
  totalTimeSpent: number;
  averageTimePerPage: number;
  bounceRate: number;
  favoriteCategories: CategoryStats[];
  navigationPatterns: string[];
  engagementScore: number;
  devicePreference: string;
}

export interface CategoryStats {
  category: string;
  count: number;
  percentage?: number;
}

export interface PurchaseHistory {
  productId: string;
  productName: string;
  amount: number;
  currency: string;
  timestamp: number;
  category: string;
}

export interface UserProfile {
  id: string;
  firstVisit: number;
  lastVisit: number;
  visitCount: number;
  averageSessionDuration: number;
  totalTimeSpent: number;
  preferredDevice: string;
  favoriteCategories: CategoryStats[];
  purchaseHistory: PurchaseHistory[];
  engagementScore: number;
  userType: 'new' | 'returning' | 'loyal' | 'vip';
  behavior: UserBehavior;
}

export interface AnalyticsMetrics {
  userCount: {
    total: number;
    new: number;
    returning: number;
    active: number;
  };
  sessionMetrics: {
    totalSessions: number;
    averageDuration: number;
    bounceRate: number;
    pageViewsPerSession: number;
  };
  pageMetrics: {
    topPages: PageMetrics[];
    exitPages: PageMetrics[];
    conversionPages: PageMetrics[];
  };
  deviceMetrics: {
    desktop: number;
    mobile: number;
    tablet: number;
  };
  trafficSources: {
    direct: number;
    referral: number;
    social: number;
    search: number;
  };
  engagementMetrics: {
    averageEngagementScore: number;
    highEngagementUsers: number;
    lowEngagementUsers: number;
  };
}

export interface PageMetrics {
  url: string;
  title: string;
  views: number;
  uniqueViews: number;
  averageTimeSpent: number;
  bounceRate: number;
  conversionRate?: number;
}

export interface ConversionFunnel {
  step: string;
  users: number;
  dropOffRate: number;
  conversionRate: number;
}

export interface UserJourney {
  userId: string;
  sessions: SessionData[];
  completeJourney: string[];
  conversionSteps: ConversionFunnel[];
  touchpoints: Touchpoint[];
  keyMetrics: {
    journeyDuration: number;
    totalTimeSpent: number;
    pagesVisited: number;
    conversions: number;
    cartAbandonment: boolean;
  };
}

export interface Touchpoint {
  type: 'page_view' | 'product_view' | 'add_to_cart' | 'purchase' | 'search' | 'email_click';
  timestamp: number;
  data: any;
  url?: string;
  productId?: string;
  value?: number;
}

export interface UserSegment {
  id: string;
  name: string;
  description: string;
  criteria: SegmentCriteria;
  userCount: number;
  characteristics: string[];
  recommendedActions: string[];
}

export interface SegmentCriteria {
  minVisits?: number;
  maxVisits?: number;
  minTimeSpent?: number;
  deviceTypes?: string[];
  engagementScore?: {
    min?: number;
    max?: number;
  };
  purchaseHistory?: {
    minPurchases?: number;
    maxPurchases?: number;
    minAmount?: number;
    maxAmount?: number;
  };
  lastActivity?: {
    daysAgo?: number;
    startDate?: number;
    endDate?: number;
  };
  pageViews?: {
    minPages?: number;
    includePaths?: string[];
    excludePaths?: string[];
  };
}

export interface PersonalizedContent {
  userSegment: string;
  recommendations: Recommendation[];
  dynamicContent: DynamicContent[];
  optimizationSuggestions: string[];
}

export interface Recommendation {
  type: 'product' | 'article' | 'category' | 'promotion';
  id: string;
  title: string;
  reason: string;
  confidence: number;
  metadata: Record<string, any>;
}

export interface DynamicContent {
  section: string;
  content: any;
  triggerCondition: string;
  priority: number;
}

export interface ABTest {
  id: string;
  name: string;
  description: string;
  variants: ABTestVariant[];
  trafficSplit: number[];
  startDate: number;
  endDate?: number;
  status: 'draft' | 'running' | 'completed' | 'paused';
  metrics: ABTestMetrics;
}

export interface ABTestVariant {
  id: string;
  name: string;
  description: string;
  config: Record<string, any>;
  traffic: number;
}

export interface ABTestMetrics {
  variant: string;
  visitors: number;
  conversions: number;
  conversionRate: number;
  confidence: number;
  significance: number;
}

export interface HeatmapData {
  pageUrl: string;
  coordinates: HeatmapPoint[];
  totalClicks: number;
  uniqueUsers: number;
}

export interface HeatmapPoint {
  x: number;
  y: number;
  clicks: number;
  element: string;
  elementType: string;
}

export interface UserPath {
  path: string;
  frequency: number;
  conversionRate: number;
  averageTime: number;
  dropOffPoints: string[];
}

export interface FunnelAnalysis {
  funnelName: string;
  steps: FunnelStep[];
  totalUsers: number;
  completedUsers: number;
  overallConversionRate: number;
  insights: string[];
}

export interface FunnelStep {
  name: string;
  users: number;
  dropoffRate: number;
  conversionRate: number;
  averageTime: number;
  commonExits: string[];
}

// ==================== أدوات التحليلات ====================

export interface AnalyticsEventType {
  type: 'page_view' | 'user_action' | 'product_view' | 'purchase' | 'time_spent' | 'search' | 'form_submit' | 'video_play' | 'download' | 'share';
  timestamp: number;
  data: any;
  userId?: string;
  sessionId: string;
}

export interface UserAnalytics {
  userId: string;
  profile: UserProfile;
  currentSession?: SessionData;
  behaviorHistory: UserBehavior[];
  segments: UserSegment[];
  recommendations: PersonalizedContent;
  lastUpdated: number;
}

export interface DashboardWidget {
  id: string;
  type: 'metric' | 'chart' | 'table' | 'funnel' | 'heatmap';
  title: string;
  data: any;
  config: WidgetConfig;
  refreshInterval?: number;
}

export interface WidgetConfig {
  size: 'small' | 'medium' | 'large';
  position: { x: number; y: number; w: number; h: number };
  filters?: FilterConfig[];
  displayOptions: {
    showLegend: boolean;
    showTooltips: boolean;
    animation: boolean;
    colors?: string[];
  };
}

export interface FilterConfig {
  field: string;
  operator: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'not_in' | 'contains';
  value: any;
  label?: string;
}

export interface DashboardLayout {
  id: string;
  name: string;
  description: string;
  widgets: DashboardWidget[];
  filters: FilterConfig[];
  createdAt: number;
  updatedAt: number;
  isDefault: boolean;
}