import React, { useState, useEffect } from 'react';
import AdminLayout from '../../../components/Admin/Layout';
import AdvancedChart from '../../../components/Admin/Analytics/AdvancedChart';
import PDFReportGenerator from '../../../components/Admin/Reports/PDFReportGenerator';
import ExcelExport from '../../../components/Admin/Reports/ExcelExport';
import CSVExport from '../../../components/Admin/Reports/CSVExport';

interface SalesData {
  totalSales: number;
  totalOrders: number;
  averageOrderValue: number;
  topProducts: Array<{
    id: string;
    name: string;
    sales: number;
    quantity: number;
    revenue: number;
    category: string;
  }>;
  salesByCategory: Array<{ category: string; sales: number; percentage: number }>;
  salesByRegion: Array<{ region: string; sales: number; percentage: number }>;
  dailySales: Array<{ date: string; sales: number; orders: number }>;
  monthlyComparison: Array<{ month: string; current: number; previous: number; growth: number }>;
  paymentMethods: Array<{ method: string; count: number; percentage: number }>;
}

const SalesReportsPage: React.FC = () => {
  const [dateRange, setDateRange] = useState('30d');
  const [salesData, setSalesData] = useState<SalesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMetric, setSelectedMetric] = useState('revenue');

  const dateRanges = [
    { value: '7d', label: 'أسبوع' },
    { value: '30d', label: 'شهر' },
    { value: '90d', label: '3 أشهر' },
    { value: '365d', label: 'سنة' }
  ];

  const metrics = [
    { value: 'revenue', label: 'الإيرادات' },
    { value: 'orders', label: 'عدد الطلبات' },
    { value: 'aov', label: 'متوسط قيمة الطلب' },
    { value: 'quantity', label: 'الكمية المباعة' }
  ];

  useEffect(() => {
    fetchSalesData();
  }, [dateRange]);

  const fetchSalesData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/reports/sales?range=${dateRange}`);
      const data = await response.json();
      setSalesData(data);
    } catch (error) {
      console.error('Error fetching sales data:', error);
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
          type: 'sales',
          format,
          dateRange,
          data: salesData
        })
      });
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `sales-report-${dateRange}.${format === 'excel' ? 'xlsx' : format}`;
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
            <h1 className="text-3xl font-bold text-gray-900">تقارير المبيعات</h1>
            <p className="text-gray-600 mt-2">تحليل شامل لأداء المبيعات والإيرادات</p>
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
              data={salesData}
              type="sales"
              filename={`sales-report-${dateRange}`}
            />
            <ExcelExport
              data={salesData}
              type="sales"
              filename={`sales-report-${dateRange}`}
            />
            <CSVExport
              data={salesData}
              type="sales"
              filename={`sales-report-${dateRange}`}
            />
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">إجمالي المبيعات</p>
                <p className="text-2xl font-bold text-gray-900">
                  {salesData?.totalSales.toLocaleString('ar-SA')} ر.س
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
                <p className="text-gray-500 text-sm">إجمالي الطلبات</p>
                <p className="text-2xl font-bold text-gray-900">
                  {salesData?.totalOrders.toLocaleString('ar-SA')}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">متوسط قيمة الطلب</p>
                <p className="text-2xl font-bold text-gray-900">
                  {salesData?.averageOrderValue.toLocaleString('ar-SA')} ر.س
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">معدل النمو</p>
                <p className="text-2xl font-bold text-green-600">
                  +{salesData?.monthlyComparison[0]?.growth.toFixed(1)}%
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Sales Trend */}
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">اتجاه المبيعات</h3>
            <select
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              {metrics.map((metric) => (
                <option key={metric.value} value={metric.value}>
                  {metric.label}
                </option>
              ))}
            </select>
          </div>
          <AdvancedChart
            type="line"
            data={salesData?.dailySales || []}
            xKey="date"
            yKey={selectedMetric === 'revenue' ? 'sales' : selectedMetric}
            color="#8B5CF6"
            height={400}
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Products */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">أفضل المنتجات مبيعاً</h3>
            <div className="space-y-4">
              {salesData?.topProducts.slice(0, 5).map((product, index) => (
                <div key={product.id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <span className="text-purple-600 font-semibold text-sm">{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{product.name}</p>
                      <p className="text-sm text-gray-500">{product.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{product.revenue.toLocaleString('ar-SA')} ر.س</p>
                    <p className="text-sm text-gray-500">{product.quantity} قطعة</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sales by Category */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">المبيعات حسب الفئة</h3>
            <AdvancedChart
              type="pie"
              data={salesData?.salesByCategory || []}
              labelKey="category"
              valueKey="sales"
              colors={['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444']}
              height={300}
            />
          </div>

          {/* Sales by Region */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">المبيعات حسب المنطقة</h3>
            <AdvancedChart
              type="bar"
              data={salesData?.salesByRegion || []}
              xKey="region"
              yKey="sales"
              color="#3B82F6"
              height={300}
            />
          </div>

          {/* Payment Methods */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">طرق الدفع</h3>
            <AdvancedChart
              type="doughnut"
              data={salesData?.paymentMethods || []}
              labelKey="method"
              valueKey="count"
              colors={['#8B5CF6', '#10B981', '#F59E0B', '#EF4444']}
              height={300}
            />
          </div>
        </div>

        {/* Monthly Comparison */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">مقارنة شهرية</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الشهر</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">العام الحالي</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">العام الماضي</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">معدل النمو</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {salesData?.monthlyComparison.map((month, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{month.month}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{month.current.toLocaleString('ar-SA')} ر.س</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{month.previous.toLocaleString('ar-SA')} ر.س</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        month.growth > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {month.growth > 0 ? '+' : ''}{month.growth.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default SalesReportsPage;