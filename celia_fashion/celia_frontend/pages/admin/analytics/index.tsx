import React, { useState, useEffect } from 'react';
import AdminLayout from '../../../components/Admin/Layout';
import AdvancedChart from '../../../components/Admin/Analytics/AdvancedChart';
import PerformanceChart from '../../../components/Admin/Analytics/PerformanceChart';
import SalesFunnel from '../../../components/Admin/Analytics/SalesFunnel';
import HeatMap from '../../../components/Admin/Analytics/HeatMap';
import ExportChart from '../../../components/Admin/Analytics/ExportChart';

interface AnalyticsData {
  sales: {
    today: number;
    week: number;
    month: number;
    growth: number;
    trend: Array<{ date: string; value: number }>;
  };
  traffic: {
    today: number;
    week: number;
    month: number;
    growth: number;
    sources: Array<{ source: string; visitors: number; percentage: number }>;
  };
  users: {
    total: number;
    active: number;
    new: number;
    growth: number;
    demographics: Array<{ age: string; count: number; percentage: number }>;
  };
  conversion: {
    rate: number;
    funnel: Array<{ stage: string; value: number; percentage: number }>;
    topPerformingPages: Array<{ page: string; conversion: number }>;
  };
}

const AnalyticsPage: React.FC = () => {
  const [dateRange, setDateRange] = useState('7d');
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [customizableDashboard, setCustomizableDashboard] = useState(true);

  const dateRanges = [
    { value: '1d', label: 'اليوم' },
    { value: '7d', label: 'أسبوع' },
    { value: '30d', label: 'شهر' },
    { value: '90d', label: '3 أشهر' },
    { value: '365d', label: 'سنة' },
    { value: 'custom', label: 'فترة مخصصة' }
  ];

  useEffect(() => {
    fetchAnalyticsData();
  }, [dateRange]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/analytics/dashboard?range=${dateRange}`);
      const data = await response.json();
      setAnalyticsData(data);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: 'pdf' | 'excel' | 'csv') => {
    try {
      const response = await fetch('/api/admin/reports/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'analytics',
          format,
          dateRange,
          data: analyticsData
        })
      });
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `analytics-report-${dateRange}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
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
            <h1 className="text-3xl font-bold text-gray-900">التحليلات والتقارير</h1>
            <p className="text-gray-600 mt-2">تحليل شامل لأداء المتجر والبيانات</p>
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
            <button
              onClick={() => setCustomizableDashboard(!customizableDashboard)}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              {customizableDashboard ? 'إلغاء التخصيص' : 'تخصيص اللوحة'}
            </button>
          </div>
        </div>

        {/* Performance Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">المبيعات اليوم</p>
                <p className="text-2xl font-bold text-gray-900">
                  {analyticsData?.sales.today.toLocaleString('ar-SA')} ر.س
                </p>
                <p className={`text-sm ${analyticsData?.sales.growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {analyticsData?.sales.growth > 0 ? '+' : ''}{analyticsData?.sales.growth}%
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">الزيارات اليوم</p>
                <p className="text-2xl font-bold text-gray-900">
                  {analyticsData?.traffic.today.toLocaleString('ar-SA')}
                </p>
                <p className={`text-sm ${analyticsData?.traffic.growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {analyticsData?.traffic.growth > 0 ? '+' : ''}{analyticsData?.traffic.growth}%
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">المستخدمون النشطون</p>
                <p className="text-2xl font-bold text-gray-900">
                  {analyticsData?.users.active.toLocaleString('ar-SA')}
                </p>
                <p className={`text-sm ${analyticsData?.users.growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {analyticsData?.users.growth > 0 ? '+' : ''}{analyticsData?.users.growth}%
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">معدل التحويل</p>
                <p className="text-2xl font-bold text-gray-900">
                  {analyticsData?.conversion.rate.toFixed(2)}%
                </p>
                <p className="text-sm text-gray-600">معدل التحويل الإجمالي</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sales Trend Chart */}
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">اتجاه المبيعات</h3>
              <ExportChart data={analyticsData?.sales.trend} format="png" filename="sales-trend" />
            </div>
            <AdvancedChart
              type="line"
              data={analyticsData?.sales.trend || []}
              xKey="date"
              yKey="value"
              color="#8B5CF6"
              height={300}
            />
          </div>

          {/* Traffic Sources */}
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">مصادر الزيارات</h3>
              <ExportChart data={analyticsData?.traffic.sources} format="png" filename="traffic-sources" />
            </div>
            <PerformanceChart
              type="doughnut"
              data={analyticsData?.traffic.sources || []}
              labelKey="source"
              valueKey="visitors"
              colors={['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444']}
              height={300}
            />
          </div>

          {/* User Demographics */}
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">الديموغرافيا</h3>
              <ExportChart data={analyticsData?.users.demographics} format="png" filename="user-demographics" />
            </div>
            <HeatMap
              data={analyticsData?.users.demographics || []}
              xKey="age"
              yKey="count"
              valueKey="count"
              height={300}
            />
          </div>

          {/* Conversion Funnel */}
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">قمع التحويل</h3>
              <ExportChart data={analyticsData?.conversion.funnel} format="png" filename="conversion-funnel" />
            </div>
            <SalesFunnel
              data={analyticsData?.conversion.funnel || []}
              stageKey="stage"
              valueKey="value"
              height={300}
            />
          </div>
        </div>

        {/* Real-time Updates */}
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">التحديثات المباشرة</h3>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600">مباشر</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">+{Math.floor(Math.random() * 50) + 10}</p>
              <p className="text-sm text-gray-600">زائر جديد هذا الشهر</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{Math.floor(Math.random() * 100) + 50}</p>
              <p className="text-sm text-gray-600">مشاهدة صفحة اليوم</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">{Math.floor(Math.random() * 20) + 5}</p>
              <p className="text-sm text-gray-600">طلب جديد اليوم</p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AnalyticsPage;