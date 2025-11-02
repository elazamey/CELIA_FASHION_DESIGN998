/**
 * CELIA Fashion - Recommendation Analytics
 * إحصائيات وتحليلات نظام التوصيات
 */

'use client';

import { useState, useEffect } from 'react';
import { useSmartRecommendations } from '@/lib/recommendations/smart-recommender';

interface RecommendationAnalyticsProps {
  className?: string;
  showTrends?: boolean;
  showPerformance?: boolean;
  showUserInsights?: boolean;
}

interface AnalyticsData {
  total_recommendations: number;
  click_through_rate: number;
  conversion_rate: number;
  accuracy_score: number;
  user_satisfaction: number;
  top_recommendation_types: {
    type: string;
    count: number;
    percentage: number;
  }[];
  user_engagement: {
    daily_active: number;
    weekly_active: number;
    monthly_active: number;
    avg_session_duration: number;
  };
  performance_metrics: {
    personalized_ctr: number;
    trending_ctr: number;
    similar_ctr: number;
    seasonal_ctr: number;
    demographic_ctr: number;
  };
}

export default function RecommendationAnalytics({
  className = '',
  showTrends = true,
  showPerformance = true,
  showUserInsights = true
}: RecommendationAnalyticsProps) {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d'>('30d');
  
  const { getRecommendationStats, getProductPerformanceAnalysis } = useSmartRecommendations();

  useEffect(() => {
    loadAnalytics();
  }, [selectedPeriod]);

  const loadAnalytics = async () => {
    setLoading(true);
    
    try {
      // الحصول على إحصائيات التوصيات
      const stats = getRecommendationStats();
      
      // بيانات تجريبية إضافية للتحليلات
      const mockAnalyticsData: AnalyticsData = {
        ...stats,
        top_recommendation_types: [
          { type: 'personalized', count: 1250, percentage: 32.1 },
          { type: 'trending', count: 980, percentage: 25.2 },
          { type: 'similar_products', count: 756, percentage: 19.4 },
          { type: 'seasonal', count: 543, percentage: 13.9 },
          { type: 'demographic', count: 378, percentage: 9.7 }
        ],
        user_engagement: {
          daily_active: 1250,
          weekly_active: 3450,
          monthly_active: 8900,
          avg_session_duration: 8.5
        },
        performance_metrics: {
          personalized_ctr: 15.2,
          trending_ctr: 12.8,
          similar_ctr: 18.5,
          seasonal_ctr: 11.3,
          demographic_ctr: 9.7
        }
      };
      
      setAnalyticsData(mockAnalyticsData);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`recommendation-analytics ${className}`}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="bg-white p-6 rounded-xl shadow-sm border">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!analyticsData) {
    return (
      <div className={`recommendation-analytics ${className}`}>
        <div className="text-center py-12">
          <p className="text-gray-500">لا توجد بيانات متاحة</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`recommendation-analytics bg-gray-50 min-h-screen p-6 ${className}`}>
      <div className="max-w-7xl mx-auto">
        {/* رأس القسم */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-gray-900">
              إحصائيات التوصيات الذكية
            </h1>
            
            {/* اختيار الفترة */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">الفترة:</span>
              <div className="flex bg-white rounded-lg border">
                {(['7d', '30d', '90d'] as const).map((period) => (
                  <button
                    key={period}
                    onClick={() => setSelectedPeriod(period)}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                      selectedPeriod === period
                        ? 'bg-purple-600 text-white'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {period === '7d' ? '7 أيام' : period === '30d' ? '30 يوم' : '90 يوم'}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          <p className="text-gray-600">
            تحليل شامل لأداء نظام التوصيات الذكي ومعدل تفاعل المستخدمين
          </p>
        </div>

        {/* الإحصائيات الرئيسية */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* إجمالي التوصيات */}
          <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {analyticsData.total_recommendations.toLocaleString()}
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">إجمالي التوصيات</h3>
            <p className="text-sm text-gray-600">خلال الفترة المحددة</p>
          </div>

          {/* معدل النقر */}
          <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                </svg>
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {analyticsData.click_through_rate}%
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">معدل النقر على التوصيات</h3>
            <p className="text-sm text-gray-600">CTR للمستخدمين</p>
          </div>

          {/* معدل التحويل */}
          <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {analyticsData.conversion_rate}%
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">معدل التحويل</h3>
            <p className="text-sm text-gray-600">من التوصية للشراء</p>
          </div>

          {/* دقة التوصيات */}
          <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {analyticsData.accuracy_score}%
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">دقة التوصيات</h3>
            <p className="text-sm text-gray-600">مدى ملاءمة المنتجات</p>
          </div>

          {/* رضا المستخدمين */}
          <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h1m4 0h1m-6-8h1m4 0h1M9 18h6" />
                </svg>
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {analyticsData.user_satisfaction}/5
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">رضا المستخدمين</h3>
            <p className="text-sm text-gray-600">تقييم جودة التوصيات</p>
          </div>

          {/* متوسط مدة الجلسة */}
          <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-red-100 rounded-lg">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {analyticsData.user_engagement.avg_session_duration}د
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">متوسط مدة الجلسة</h3>
            <p className="text-sm text-gray-600">زمن التفاعل مع التوصيات</p>
          </div>
        </div>

        {/* تحليل الأداء */}
        {showPerformance && (
          <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">أداء أنواع التوصيات المختلفة</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Object.entries(analyticsData.performance_metrics).map(([type, ctr]) => {
                const typeNames: Record<string, string> = {
                  personalized_ctr: 'توصيات شخصية',
                  trending_ctr: 'منتجات trending',
                  similar_ctr: 'منتجات مشابهة',
                  seasonal_ctr: 'منتجات موسمية',
                  demographic_ctr: 'توصيات ديموغرافية'
                };
                
                const colors: Record<string, string> = {
                  personalized_ctr: 'bg-purple-500',
                  trending_ctr: 'bg-red-500',
                  similar_ctr: 'bg-blue-500',
                  seasonal_ctr: 'bg-green-500',
                  demographic_ctr: 'bg-indigo-500'
                };
                
                return (
                  <div key={type} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-medium text-gray-900">{typeNames[type]}</h3>
                      <span className="text-lg font-bold text-gray-900">{ctr}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${colors[type]}`}
                        style={{ width: `${(ctr / 20) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* أنواع التوصيات الأكثر استخداماً */}
        {showTrends && (
          <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">أنواع التوصيات الأكثر استخداماً</h2>
            
            <div className="space-y-4">
              {analyticsData.top_recommendation_types.map((type, index) => {
                const typeNames: Record<string, string> = {
                  personalized: 'توصيات شخصية',
                  trending: 'منتجات trending',
                  similar_products: 'منتجات مشابهة',
                  seasonal: 'منتجات موسمية',
                  demographic: 'توصيات ديموغرافية'
                };
                
                return (
                  <div key={type.type} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-purple-600 text-white rounded-full font-bold text-sm">
                        {index + 1}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">
                          {typeNames[type.type] || type.type}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {type.count.toLocaleString()} استخدام
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-gray-900">{type.percentage}%</div>
                      <div className="w-24 bg-gray-200 rounded-full h-2 mt-1">
                        <div 
                          className="bg-purple-600 h-2 rounded-full"
                          style={{ width: `${type.percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* إحصائيات المستخدمين */}
        {showUserInsights && (
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">إحصائيات المستخدمين</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {analyticsData.user_engagement.daily_active.toLocaleString()}
                </div>
                <div className="text-sm text-blue-800 font-medium">مستخدمين نشطين يومياً</div>
              </div>
              
              <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {analyticsData.user_engagement.weekly_active.toLocaleString()}
                </div>
                <div className="text-sm text-green-800 font-medium">مستخدمين نشطين أسبوعياً</div>
              </div>
              
              <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
                <div className="text-3xl font-bold text-purple-600 mb-2">
                  {analyticsData.user_engagement.monthly_active.toLocaleString()}
                </div>
                <div className="text-sm text-purple-800 font-medium">مستخدمين نشطين شهرياً</div>
              </div>
              
              <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg">
                <div className="text-3xl font-bold text-orange-600 mb-2">
                  {Math.round(analyticsData.user_engagement.avg_session_duration * 10) / 10}د
                </div>
                <div className="text-sm text-orange-800 font-medium">متوسط مدة الجلسة</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}