/**
 * Dashboard Components Index
 * تصدير مكونات لوحة البيانات
 */

export { default as UserAnalyticsDashboard } from './UserAnalyticsDashboard';
export { QuickAnalytics } from './UserAnalyticsDashboard';

// أنواع البيانات
export type {
  UserProfile,
  AnalyticsMetrics,
  UserJourney,
  DashboardWidget,
  WidgetConfig,
  FilterConfig
} from '@/models/user-behavior';