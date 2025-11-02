/**
 * لوحة بيانات تحليلات المستخدم
 * User Analytics Dashboard
 */

import React, { useState, useEffect } from 'react';
import {
  UserProfile,
  AnalyticsMetrics,
  UserJourney,
  DashboardWidget,
  WidgetConfig,
  FilterConfig
} from '@/models/user-behavior';
import { useUserTracking } from '@/lib/analytics/user-tracker';
import { usePageTracking } from '@/hooks/useAnalytics';
import { AnalyticsUtils } from '@/models/user-behavior';

interface UserAnalyticsDashboardProps {
  userId?: string;
  refreshInterval?: number;
  showFilters?: boolean;
  compact?: boolean;
  className?: string;
}

const UserAnalyticsDashboard: React.FC<UserAnalyticsDashboardProps> = ({
  userId,
  refreshInterval = 30000,
  showFilters = true,
  compact = false,
  className = ''
}) => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [metrics, setMetrics] = useState<AnalyticsMetrics | null>(null);
  const [userJourney, setUserJourney] = useState<UserJourney | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedWidget, setSelectedWidget] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterConfig[]>([]);

  const { getUserProfile, getCurrentSession } = useUserTracking();
  const { getPageStats, getTimeSpentHistory, getJourneyInsights } = usePageTracking();

  useEffect(() => {
    loadDashboardData();
    
    if (refreshInterval > 0) {
      const interval = setInterval(loadDashboardData, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [userId, refreshInterval]);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);

      // تحميل بيانات المستخدم
      const profile = getUserProfile();
      setUserProfile(profile);

      // تحميل الرحلة الحالية
      const journeyInsights = getJourneyInsights();
      setUserJourney({
        userId: profile?.id || 'anonymous',
        sessions: [],
        completeJourney: journeyInsights.journey,
        conversionSteps: [],
        touchpoints: [],
        keyMetrics: {
          journeyDuration: 0,
          totalTimeSpent: journeyInsights.journey.length * 30000, // تقدير
          pagesVisited: journeyInsights.totalSteps,
          conversions: 0,
          cartAbandonment: false
        }
      });

      // تحميل الإحصائيات
      const pageStats = getPageStats();
      const timeSpentHistory = getTimeSpentHistory();

      const analyticsMetrics: AnalyticsMetrics = {
        userCount: {
          total: 1,
          new: profile?.userType === 'new' ? 1 : 0,
          returning: profile?.userType === 'returning' ? 1 : 0,
          active: pageStats.isActive ? 1 : 0
        },
        sessionMetrics: {
          totalSessions: profile?.behavior.totalSessions || 1,
          averageDuration: profile?.averageSessionDuration || 0,
          bounceRate: profile?.behavior.bounceRate || 0,
          pageViewsPerSession: profile?.behavior.totalPageViews || 1
        },
        pageMetrics: {
          topPages: [],
          exitPages: [],
          conversionPages: []
        },
        deviceMetrics: {
          desktop: profile?.preferredDevice === 'desktop' ? 1 : 0,
          mobile: profile?.preferredDevice === 'mobile' ? 1 : 0,
          tablet: profile?.preferredDevice === 'tablet' ? 1 : 0
        },
        trafficSources: {
          direct: 1,
          referral: 0,
          social: 0,
          search: 0
        },
        engagementMetrics: {
          averageEngagementScore: profile?.behavior.engagementScore || 0,
          highEngagementUsers: profile?.behavior.engagementScore >= 80 ? 1 : 0,
          lowEngagementUsers: profile?.behavior.engagementScore < 30 ? 1 : 0
        }
      };

      setMetrics(analyticsMetrics);

    } catch (error) {
      console.error('خطأ في تحميل بيانات لوحة البيانات:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // مكونات widgets

  const UserOverviewWidget: React.FC = () => {
    if (!userProfile) return null;

    const engagementLevel = AnalyticsUtils.getEngagementLevel(userProfile.behavior.engagementScore);
    const timeSpentFormatted = AnalyticsUtils.formatTimeSpent(userProfile.totalTimeSpent);

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">نظرة عامة على المستخدم</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{userProfile.visitCount}</div>
            <div className="text-sm text-blue-700">عدد الزيارات</div>
          </div>
          
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{timeSpentFormatted}</div>
            <div className="text-sm text-green-700">وقت التصفح</div>
          </div>
          
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{userProfile.behavior.engagementScore}%</div>
            <div className="text-sm text-purple-700">درجة التفاعل</div>
          </div>
          
          <div className="text-center p-3 bg-yellow-50 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600 capitalize">
              {userProfile.userType === 'new' ? 'جديد' :
               userProfile.userType === 'returning' ? 'عائد' :
               userProfile.userType === 'loyal' ? 'مخلص' : 'مميز'}
            </div>
            <div className="text-sm text-yellow-700">نوع المستخدم</div>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">مستوى التفاعل</span>
            <span className={`text-sm font-medium ${
              engagementLevel === 'very_high' ? 'text-green-600' :
              engagementLevel === 'high' ? 'text-blue-600' :
              engagementLevel === 'medium' ? 'text-yellow-600' :
              'text-red-600'
            }`}>
              {
                engagementLevel === 'very_high' ? 'ممتاز جداً' :
                engagementLevel === 'high' ? 'ممتاز' :
                engagementLevel === 'medium' ? 'متوسط' :
                'منخفض'
              }
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                engagementLevel === 'very_high' ? 'bg-green-500' :
                engagementLevel === 'high' ? 'bg-blue-500' :
                engagementLevel === 'medium' ? 'bg-yellow-500' :
                'bg-red-500'
              }`}
              style={{ width: `${Math.min(userProfile.behavior.engagementScore, 100)}%` }}
            ></div>
          </div>
        </div>
      </div>
    );
  };

  const BehaviorMetricsWidget: React.FC = () => {
    if (!userProfile) return null;

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">سلوك المستخدم</h3>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">معدل الارتداد</span>
            <span className="font-semibold text-red-600">{userProfile.behavior.bounceRate.toFixed(1)}%</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-gray-600">متوسط الوقت لكل صفحة</span>
            <span className="font-semibold">{AnalyticsUtils.formatTimeSpent(userProfile.behavior.averageTimePerPage)}</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-gray-600">إجمالي الصفحات المزارة</span>
            <span className="font-semibold text-blue-600">{userProfile.behavior.totalPageViews}</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-gray-600">الجهاز المفضل</span>
            <div className="flex items-center space-x-2 space-x-reverse">
              <span>{AnalyticsUtils.getDeviceIcon(userProfile.preferredDevice)}</span>
              <span className="font-semibold capitalize">{userProfile.preferredDevice}</span>
            </div>
          </div>
        </div>

        {userProfile.behavior.favoriteCategories.length > 0 && (
          <div className="mt-6">
            <h4 className="text-md font-medium text-gray-700 mb-3">الفئات المفضلة</h4>
            <div className="space-y-2">
              {userProfile.behavior.favoriteCategories.slice(0, 5).map((category, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-gray-600">{category.category}</span>
                  <span className="text-sm text-gray-500">{category.count} زيارة</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const SessionMetricsWidget: React.FC = () => {
    if (!metrics) return null;

    const currentSession = getCurrentSession();
    const pageStats = getPageStats();

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">مقاييس الجلسة الحالية</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-xl font-bold text-gray-800">
              {AnalyticsUtils.formatTimeSpent(pageStats.timeOnPage)}
            </div>
            <div className="text-sm text-gray-600">الوقت في الصفحة الحالية</div>
          </div>
          
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-xl font-bold text-gray-800">{pageStats.scrollDepth}%</div>
            <div className="text-sm text-gray-600">عمق التمرير</div>
          </div>
          
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-xl font-bold text-gray-800">
              {pageStats.isActive ? '🟢 نشط' : '🔴 غير نشط'}
            </div>
            <div className="text-sm text-gray-600">حالة النشاط</div>
          </div>
          
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-xl font-bold text-gray-800 capitalize">
              {pageStats.engagementLevel === 'high' ? 'عالي' :
               pageStats.engagementLevel === 'medium' ? 'متوسط' : 'منخفض'}
            </div>
            <div className="text-sm text-gray-600">مستوى التفاعل</div>
          </div>
        </div>

        {currentSession && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="text-sm text-gray-600 space-y-1">
              <div>بدء الجلسة: {new Date(currentSession.startTime).toLocaleTimeString('ar-SA')}</div>
              <div>آخر نشاط: {new Date(currentSession.lastActivity).toLocaleTimeString('ar-SA')}</div>
              <div>الصفحات المزارة: {currentSession.pageViews.length}</div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const TimeSpentWidget: React.FC = () => {
    const timeSpentHistory = getTimeSpentHistory();

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">تاريخ الوقت المقضي</h3>
        
        {timeSpentHistory.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            لا توجد بيانات وقت مقضي حتى الآن
          </div>
        ) : (
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {timeSpentHistory.slice(-10).map((entry, index) => (
              <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="font-medium text-gray-800">{entry.page}</div>
                  <div className="text-sm text-gray-600">
                    {new Date(entry.timestamp).toLocaleTimeString('ar-SA')}
                  </div>
                </div>
                <div className="text-left">
                  <div className="font-semibold">{AnalyticsUtils.formatTimeSpent(entry.timeSpent)}</div>
                  <div className={`text-xs ${
                    entry.engagementLevel === 'high' ? 'text-green-600' :
                    entry.engagementLevel === 'medium' ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {entry.engagementLevel === 'high' ? 'تفاعل عالي' :
                     entry.engagementLevel === 'medium' ? 'تفاعل متوسط' :
                     'تفاعل منخفض'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const UserJourneyWidget: React.FC = () => {
    const journeyInsights = getJourneyInsights();

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">رحلة المستخدم</h3>
        
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-xl font-bold text-blue-600">{journeyInsights.totalSteps}</div>
              <div className="text-sm text-blue-700">إجمالي الخطوات</div>
            </div>
            
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-xl font-bold text-green-600">{journeyInsights.uniquePages}</div>
              <div className="text-sm text-green-700">صفحات فريدة</div>
            </div>
            
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-xl font-bold text-purple-600">
                {journeyInsights.mostVisitedPages.length > 0 ? journeyInsights.mostVisitedPages[0][1] : 0}
              </div>
              <div className="text-sm text-purple-700">أكثر صفحة زيارة</div>
            </div>
          </div>

          {journeyInsights.mostVisitedPages.length > 0 && (
            <div>
              <h4 className="text-md font-medium text-gray-700 mb-2">أكثر الصفحات زيارة</h4>
              <div className="space-y-2">
                {journeyInsights.mostVisitedPages.slice(0, 5).map(([page, count], index) => (
                  <div key={index} className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 truncate flex-1">{page}</span>
                    <span className="text-sm font-medium text-gray-800">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-gray-200">
            <h4 className="text-md font-medium text-gray-700 mb-2">المسار الحالي</h4>
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
              {journeyInsights.journey.slice(-8).map((step, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                >
                  {step}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center py-12 ${className}`}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="mr-3 text-gray-600">جاري تحميل بيانات التحليلات...</span>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">لوحة تحليلات المستخدم</h1>
            <p className="text-gray-600 mt-1">
              مرحباً {userProfile?.userType === 'new' ? 'بك كزائر جديد' :
                     userProfile?.userType === 'returning' ? 'بعودتك' :
                     userProfile?.userType === 'loyal' ? 'عميلنا المخلص' : 'عميلنا المميز'}
            </p>
          </div>
          
          <div className="flex items-center space-x-4 space-x-reverse">
            <div className="text-right">
              <div className="text-sm text-gray-500">آخر تحديث</div>
              <div className="text-sm font-medium">{new Date().toLocaleTimeString('ar-SA')}</div>
            </div>
            
            <button
              onClick={loadDashboardData}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              تحديث
            </button>
          </div>
        </div>
      </div>

      {/* Widgets Grid */}
      <div className={`grid ${compact ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 lg:grid-cols-2'} gap-6`}>
        <UserOverviewWidget />
        <BehaviorMetricsWidget />
        <SessionMetricsWidget />
        <TimeSpentWidget />
        <div className="lg:col-span-2">
          <UserJourneyWidget />
        </div>
      </div>
    </div>
  );
};

// مكون مبسط للعرض السريع
export const QuickAnalytics: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const { getUserProfile } = useUserTracking();

  useEffect(() => {
    const userProfile = getUserProfile();
    setProfile(userProfile);
  }, []);

  if (!profile) return null;

  return (
    <div className={`bg-white rounded-lg shadow-sm border p-4 ${className}`}>
      <h3 className="font-semibold text-gray-800 mb-3">إحصائياتك السريعة</h3>
      
      <div className="grid grid-cols-3 gap-3">
        <div className="text-center">
          <div className="text-lg font-bold text-blue-600">{profile.visitCount}</div>
          <div className="text-xs text-gray-600">زيارة</div>
        </div>
        
        <div className="text-center">
          <div className="text-lg font-bold text-green-600">
            {Math.floor(profile.behavior.engagementScore)}%
          </div>
          <div className="text-xs text-gray-600">تفاعل</div>
        </div>
        
        <div className="text-center">
          <div className="text-lg font-bold text-purple-600">
            {AnalyticsUtils.formatTimeSpent(profile.totalTimeSpent)}
          </div>
          <div className="text-xs text-gray-600">وقت تصفح</div>
        </div>
      </div>
    </div>
  );
};

export default UserAnalyticsDashboard;