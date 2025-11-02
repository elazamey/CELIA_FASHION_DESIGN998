import React, { useState, useEffect } from 'react';
import AdminLayout from '../../../components/Admin/Layout';
import AdvancedChart from '../../../components/Admin/Analytics/AdvancedChart';
import HeatMap from '../../../components/Admin/Analytics/HeatMap';
import PDFReportGenerator from '../../../components/Admin/Reports/PDFReportGenerator';

interface TrafficData {
  totalVisitors: number;
  uniqueVisitors: number;
  pageViews: number;
  averageSessionDuration: number;
  bounceRate: number;
  trafficSources: Array<{ source: string; visitors: number; percentage: number }>;
  deviceTypes: Array<{ device: string; visitors: number; percentage: number }>;
  browsers: Array<{ browser: string; visitors: number; percentage: number }>;
  topPages: Array<{ page: string; views: number; uniqueViews: number; avgTime: number }>;
  trafficByHour: Array<{ hour: string; visitors: number }>;
  trafficByDay: Array<{ day: string; visitors: number }>;
  trafficByMonth: Array<{ month: string; visitors: number; growth: number }>;
  geoTraffic: Array<{ country: string; visitors: number; percentage: number }>;
}

const TrafficReportsPage: React.FC = () => {
  const [dateRange, setDateRange] = useState('30d');
  const [trafficData, setTrafficData] = useState<TrafficData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedView, setSelectedView] = useState('overview');

  const dateRanges = [
    { value: '7d', label: 'أسبوع' },
    { value: '30d', label: 'شهر' },
    { value: '90d', label: '3 أشهر' },
    { value: '365d', label: 'سنة' }
  ];

  const views = [
    { value: 'overview', label: 'نظرة عامة' },
    { value: 'sources', label: 'مصادر الزيارات' },
    { value: 'behavior', label: 'سلوك المستخدمين' },
    { value: 'technology', label: 'التقنيات المستخدمة' }
  ];

  useEffect(() => {
    fetchTrafficData();
  }, [dateRange]);

  const fetchTrafficData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/reports/traffic?range=${dateRange}`);
      const data = await response.json();
      setTrafficData(data);
    } catch (error) {
      console.error('Error fetching traffic data:', error);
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
            <h1 className="text-3xl font-bold text-gray-900">تقارير الزيارات</h1>
            <p className="text-gray-600 mt-2">تحليل شامل لحركة المرور والزيارات</p>
          </div>
          <div className="flex space-x-4">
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
              data={trafficData}
              type="traffic"
              filename={`traffic-report-${dateRange}`}
            />
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">إجمالي الزوار</p>
                <p className="text-2xl font-bold text-gray-900">
                  {trafficData?.totalVisitors.toLocaleString('ar-SA')}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">الزوار الفريدون</p>
                <p className="text-2xl font-bold text-gray-900">
                  {trafficData?.uniqueVisitors.toLocaleString('ar-SA')}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">مشاهدات الصفحات</p>
                <p className="text-2xl font-bold text-gray-900">
                  {trafficData?.pageViews.toLocaleString('ar-SA')}
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">معدل الارتداد</p>
                <p className="text-2xl font-bold text-gray-900">
                  {trafficData?.bounceRate.toFixed(1)}%
                </p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* View Selector */}
        <div className="flex space-x-4 border-b border-gray-200">
          {views.map((view) => (
            <button
              key={view.value}
              onClick={() => setSelectedView(view.value)}
              className={`pb-2 px-1 border-b-2 font-medium text-sm ${
                selectedView === view.value
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {view.label}
            </button>
          ))}
        </div>

        {/* Traffic Overview */}
        {selectedView === 'overview' && (
          <div className="space-y-6">
            {/* Traffic Trend */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">اتجاه الزيارات</h3>
              <AdvancedChart
                type="line"
                data={trafficData?.trafficByDay || []}
                xKey="day"
                yKey="visitors"
                color="#3B82F6"
                height={400}
              />
            </div>

            {/* Top Pages */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">أكثر الصفحات زيارة</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الصفحة</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">المشاهدات</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">المشاهدات الفريدة</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">متوسط الوقت</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {trafficData?.topPages.map((page, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{page.page}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{page.views.toLocaleString('ar-SA')}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{page.uniqueViews.toLocaleString('ar-SA')}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{page.avgTime} ثانية</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Traffic Sources */}
        {selectedView === 'sources' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">مصادر الزيارات</h3>
                <AdvancedChart
                  type="pie"
                  data={trafficData?.trafficSources || []}
                  labelKey="source"
                  valueKey="visitors"
                  colors={['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5A2B']}
                  height={300}
                />
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">التوزيع الجغرافي</h3>
                <div className="space-y-3">
                  {trafficData?.geoTraffic.map((country, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">{country.country}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-purple-600 h-2 rounded-full"
                            style={{ width: `${country.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600">{country.percentage.toFixed(1)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* User Behavior */}
        {selectedView === 'behavior' && (
          <div className="space-y-6">
            {/* Hourly Traffic */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">الزيارات حسب الساعة</h3>
              <HeatMap
                data={trafficData?.trafficByHour || []}
                xKey="hour"
                yKey="visitors"
                valueKey="visitors"
                height={400}
              />
            </div>

            {/* Monthly Growth */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">النمو الشهري</h3>
              <AdvancedChart
                type="bar"
                data={trafficData?.trafficByMonth || []}
                xKey="month"
                yKey="visitors"
                color="#10B981"
                height={300}
              />
            </div>
          </div>
        )}

        {/* Technology */}
        {selectedView === 'technology' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">أنواع الأجهزة</h3>
                <AdvancedChart
                  type="doughnut"
                  data={trafficData?.deviceTypes || []}
                  labelKey="device"
                  valueKey="visitors"
                  colors={['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B']}
                  height={300}
                />
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">المتصفحات</h3>
                <div className="space-y-3">
                  {trafficData?.browsers.map((browser, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">{browser.browser}</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-900">{browser.visitors.toLocaleString('ar-SA')}</span>
                        <span className="text-sm text-gray-600">({browser.percentage.toFixed(1)}%)</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default TrafficReportsPage;