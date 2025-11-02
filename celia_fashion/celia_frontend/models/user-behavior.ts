/**
 * نماذج بيانات تتبع سلوك المستخدمين
 * User Behavior and Profile Models
 */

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

// Utility types for analytics
export type AnalyticsEventType = 
  | 'page_view' 
  | 'user_action' 
  | 'product_view' 
  | 'purchase' 
  | 'time_spent' 
  | 'search' 
  | 'form_submit' 
  | 'video_play' 
  | 'download' 
  | 'share';

export interface EventData {
  [key: string]: any;
  userAgent?: string;
  referrer?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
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

// Analytics Dashboard Types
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

// Export utility functions
export const AnalyticsUtils = {
  formatTimeSpent: (milliseconds: number): string => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}س ${minutes % 60}د ${seconds % 60}ث`;
    } else if (minutes > 0) {
      return `${minutes}د ${seconds % 60}ث`;
    } else {
      return `${seconds}ث`;
    }
  },

  formatCurrency: (amount: number, currency: string = 'SAR'): string => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  },

  getEngagementLevel: (score: number): 'low' | 'medium' | 'high' | 'very_high' => {
    if (score >= 80) return 'very_high';
    if (score >= 60) return 'high';
    if (score >= 30) return 'medium';
    return 'low';
  },

  calculateConversionRate: (visitors: number, conversions: number): number => {
    return visitors > 0 ? (conversions / visitors) * 100 : 0;
  },

  getDeviceIcon: (deviceType: string): string => {
    switch (deviceType.toLowerCase()) {
      case 'mobile': return '📱';
      case 'tablet': return '📱';
      case 'desktop': return '💻';
      default: return '📱';
    }
  },

  getBrowserIcon: (browser: string): string => {
    const browserName = browser.toLowerCase();
    if (browserName.includes('chrome')) return '🔵';
    if (browserName.includes('firefox')) return '🦊';
    if (browserName.includes('safari')) return '🧭';
    if (browserName.includes('edge')) return '🔷';
    return '🌐';
  }
};