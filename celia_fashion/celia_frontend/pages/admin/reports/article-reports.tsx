import React, { useState, useEffect } from 'react';
import AdminLayout from '../../../components/Admin/Layout';
import AdvancedChart from '../../../components/Admin/Analytics/AdvancedChart';
import HeatMap from '../../../components/Admin/Analytics/HeatMap';
import PDFReportGenerator from '../../../components/Admin/Reports/PDFReportGenerator';

interface ArticleData {
  totalArticles: number;
  publishedArticles: number;
  draftArticles: number;
  scheduledArticles: number;
  topPerformingArticles: Array<{
    id: string;
    title: string;
    category: string;
    views: number;
    uniqueViews: number;
    shares: number;
    likes: number;
    comments: number;
    readingTime: number;
    engagementRate: number;
    seoScore: number;
  }>;
  categoryPerformance: Array<{ category: string; articles: number; views: number; engagement: number }>;
  monthlyTrends: Array<{ month: string; published: number; views: number; engagement: number }>;
  authorPerformance: Array<{ author: string; articles: number; totalViews: number; avgEngagement: number }>;
  trafficSources: Array<{ source: string; visitors: number; percentage: number }>;
  topKeywords: Array<{ keyword: string; count: number; position: number }>;
  socialShares: Array{ platform: string; shares: number; engagement: number }>;
  articleLength: Array{ length: string; articles: number; engagement: number }>;
  readingTimeAnalysis: Array{ time: string; articles: number; completionRate: number }>;
  bounceRate: number;
  averageTimeOnPage: number;
  commentEngagement: number;
}

const ArticleReportsPage: React.FC = () => {
  const [dateRange, setDateRange] = useState('30d');
  const [articleData, setArticleData] = useState<ArticleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState('overview');

  const dateRanges = [
    { value: '7d', label: 'أسبوع' },
    { value: '30d', label: 'شهر' },
    { value: '90d', label: '3 أشهر' },
    { value: '365d', label: 'سنة' }
  ];

  const categories = [
    { value: 'all', label: 'جميع الفئات' },
    { value: 'fashion', label: 'موضة' },
    { value: 'lifestyle', label: 'نمط حياة' },
    { value: 'beauty', label: 'جمال' },
    { value: 'health', label: 'صحة' }
  ];

  const viewModes = [
    { value: 'overview', label: 'نظرة عامة' },
    { value: 'content', label: 'تحليل المحتوى' },
    { value: 'engagement', label: 'التفاعل' },
    { value: 'seo', label: 'تحسين محركات البحث' }
  ];

  useEffect(() => {
    fetchArticleData();
  }, [dateRange, selectedCategory]);

  const fetchArticleData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/reports/articles?range=${dateRange}&category=${selectedCategory}`);
      const data = await response.json();
      setArticleData(data);
    } catch (error) {
      console.error('Error fetching article data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">تقارير المقالات</h1>
            <p className="text-gray-600 mt-2">تحليل شامل لأداء المقالات والمحتوى</p>
          </div>
          <div className="flex space-x-4">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              {categories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              {dateRanges.map((range) => (
                <option key={range.value} value={range.value}>
                  {range.label}
                </option>
              ))}
            </select>
            <PDFReportGenerator
              data={articleData}
              type="articles"
              filename={`article-report-${dateRange}`}
            />
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">إجمالي المقالات</p>
                <p className="text-2xl font-bold text-gray-900">
                  {articleData?.totalArticles.toLocaleString('ar-SA')}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">مقالات منشورة</p>
                <p className="text-2xl font-bold text-gray-900">
                  {articleData?.publishedArticles.toLocaleString('ar-SA')}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">معدل الارتداد</p>
                <p className="text-2xl font-bold text-gray-900">
                  {articleData?.bounceRate.toFixed(1)}%
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">متوسط الوقت في الصفحة</p>
                <p className="text-2xl font-bold text-gray-900">
                  {articleData?.averageTimeOnPage}د
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* View Mode Selector */}
        <div className="flex space-x-4 border-b border-gray-200">
          {viewModes.map((mode) => (
            <button
              key={mode.value}
              onClick={() => setViewMode(mode.value)}
              className={`pb-2 px-1 border-b-2 font-medium text-sm ${
                viewMode === mode.value
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {/* Overview */}
        {viewMode === 'overview' && (
          <div className="space-y-6">
            {/* Top Performing Articles */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">أفضل المقالات أداءً</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">العنوان</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الفئة</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">المشاهدات</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">التفاعل</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">نقاط SEO</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {articleData?.topPerformingArticles.map((article, index) => (
                      <tr key={article.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 max-w-xs truncate">
                          {article.title}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{article.category}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{article.views.toLocaleString('ar-SA')}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            article.engagementRate > 10 ? 'bg-green-100 text-green-800' : 
                            article.engagementRate > 5 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {article.engagementRate.toFixed(1)}%
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex items-center">
                            <div className="w-12 bg-gray-200 rounded-full h-2 mr-2">
                              <div
                                className="bg-green-600 h-2 rounded-full"
                                style={{ width: `${article.seoScore}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-600">{article.seoScore}/100</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Monthly Trends */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">الاتجاهات الشهرية</h3>
              <AdvancedChart
                type="line"
                data={articleData?.monthlyTrends || []}
                xKey="month"
                yKey="views"
                color="#8B5CF6"
                height={400}
              />
            </div>
          </div>
        )}

        {/* Content Analysis */}
        {viewMode === 'content' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Category Performance */}
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">أداء الفئات</h3>
                <AdvancedChart
                  type="bar"
                  data={articleData?.categoryPerformance || []}
                  xKey="category"
                  yKey="views"
                  color="#3B82F6"
                  height={300}
                />
              </div>

              {/* Article Length Analysis */}
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">تحليل طول المقالات</h3>
                <AdvancedChart
                  type="doughnut"
                  data={articleData?.articleLength || []}
                  labelKey="length"
                  valueKey="articles"
                  colors={['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B']}
                  height={300}
                />
              </div>

              {/* Reading Time Analysis */}
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">تحليل وقت القراءة</h3>
                <AdvancedChart
                  type="bar"
                  data={articleData?.readingTimeAnalysis || []}
                  xKey="time"
                  yKey="completionRate"
                  color="#10B981"
                  height={300}
                />
              </div>

              {/* Author Performance */}
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">أداء الكتاب</h3>
                <div className="space-y-3">
                  {articleData?.authorPerformance.slice(0, 5).map((author, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">{author.author}</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-900">{author.articles} مقال</span>
                        <span className="text-sm text-gray-600">{author.totalViews.toLocaleString('ar-SA')} مشاهدة</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Engagement */}
        {viewMode === 'engagement' && (
          <div className="space-y-6">
            {/* Traffic Sources */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">مصادر الزيارات</h3>
              <AdvancedChart
                type="pie"
                data={articleData?.trafficSources || []}
                labelKey="source"
                valueKey="visitors"
                colors={['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5A2B']}
                height={400}
              />
            </div>

            {/* Social Shares */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">المشاركات الاجتماعية</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {articleData?.socialShares.map((platform, index) => (
                  <div key={index} className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900">{platform.platform}</span>
                      <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                      </svg>
                    </div>
                    <div className="mt-2">
                      <p className="text-2xl font-bold text-gray-900">{platform.shares.toLocaleString('ar-SA')}</p>
                      <p className="text-sm text-gray-600">{platform.engagement.toFixed(1)}% تفاعل</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SEO */}
        {viewMode === 'seo' && (
          <div className="space-y-6">
            {/* Top Keywords */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">أهم الكلمات المفتاحية</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الكلمة المفتاحية</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الظهور</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">متوسط الترتيب</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {articleData?.topKeywords.map((keyword, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{keyword.keyword}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{keyword.count.toLocaleString('ar-SA')}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            keyword.position <= 3 ? 'bg-green-100 text-green-800' : 
                            keyword.position <= 10 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {keyword.position}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* SEO Score Distribution */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">توزيع نقاط SEO</h3>
              <HeatMap
                data={articleData?.topPerformingArticles.map(article => ({
                  title: article.title.substring(0, 20) + '...',
                  score: article.seoScore
                })) || []}
                xKey="title"
                yKey="score"
                valueKey="score"
                height={300}
              />
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ArticleReportsPage;