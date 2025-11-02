"""
لوحة التحليلات المتقدمة الشاملة
توفر عرض تفاعلي لبيانات التحليلات مع إمكانيات تصدير متقدمة
"""

import React, { useState, useEffect } from 'react';
import AdminLayout from '../../../components/Admin/Layout';
import AdvancedChart from '../../../components/Analytics/AdvancedChart';
import KPICard from '../../../components/Analytics/KPICard';
import ScheduledReports from '../../../components/Analytics/ScheduledReports';
import useAnalytics from '../../../hooks/useAnalytics';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/UI/Card';
import { Button } from '../../../components/UI/Button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/UI/Select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/UI/Tabs';
import { Badge } from '../../../components/UI/Badge';
import { 
  ArrowPathIcon, 
  ArrowUpIcon, 
  ArrowDownIcon,
  ChartBarIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  ShoppingCartIcon,
  ClockIcon,
  GlobeAltIcon,
  DevicePhoneMobileIcon,
  ComputerDesktopIcon,
  EyeIcon,
  PlusIcon
} from '@heroicons/react/24/outline';

const AdvancedAnalytics: React.FC = () => {
  // إعدادات النطاق الزمني
  const [dateRange, setDateRange] = useState('30d');
  const [selectedChart, setSelectedChart] = useState('sales');
  const [isExporting, setIsExporting] = useState(false);
  const [showCreateReport, setShowCreateReport] = useState(false);

  // استخدام Hook التحليلات
  const {
    data: analyticsData,
    realTimeData,
    kpiData,
    loading,
    error,
    fetchAnalytics,
    exportData,
    refreshKPIs,
    isWebSocketConnected,
    lastUpdated,
    clearError,
    resetData
  } = useAnalytics({
    autoRefresh: true,
    refreshInterval: 30000,
    realTime: true
  });

  // نطاقات التواريخ المتاحة
  const dateRanges = [
    { value: '1d', label: 'يوم واحد' },
    { value: '7d', label: 'أسبوع واحد' },
    { value: '30d', label: 'شهر واحد' },
    { value: '90d', label: '3 أشهر' },
    { value: '365d', label: 'سنة واحدة' }
  ];

  // أنواع المخططات
  const chartTypes = [
    { value: 'sales', label: 'المبيعات', icon: <CurrencyDollarIcon className="w-5 h-5" /> },
    { value: 'users', label: 'المستخدمين', icon: <UserGroupIcon className="w-5 h-5" /> },
    { value: 'products', label: 'المنتجات', icon: <ShoppingCartIcon className="w-5 h-5" /> },
    { value: 'conversion', label: 'التحويل', icon: <ChartBarIcon className="w-5 h-5" /> }
  ];

  // تحديث البيانات عند تغيير النطاق الزمني
  useEffect(() => {
    if (dateRange) {
      fetchAnalytics(dateRange);
    }
  }, [dateRange]);

  // تصدير البيانات
  const handleExport = async (format: 'pdf' | 'excel' | 'csv') => {
    setIsExporting(true);
    try {
      await exportData({
        format,
        include_charts: true,
        date_range: dateRange,
        sections: ['summary', 'sales', 'users', 'products']
      });
    } catch (err) {
      console.error('خطأ في التصدير:', err);
    } finally {
      setIsExporting(false);
    }
  };

  // تحديد البيانات للرسوم البيانية
  const getChartData = () => {
    if (!analyticsData) return { datasets: [] };

    switch (selectedChart) {
      case 'sales':
        return analyticsData.sales?.daily_sales || [];
      case 'users':
        return analyticsData.users?.user_timeline || [];
      case 'products':
        return analyticsData.products?.top_performing_products || [];
      case 'conversion':
        return analyticsData.conversion?.funnel || [];
      default:
        return [];
    }
  };

  // تنسيق القيمة
  const formatValue = (value: number, format?: string) => {
    if (format === 'currency') {
      return new Intl.NumberFormat('ar-SA', {
        style: 'currency',
        currency: 'SAR',
        minimumFractionDigits: 0
      }).format(value);
    }
    return value.toLocaleString('ar-SA');
  };

  // أيقونات KPI
  const getKPIcon = (id: string) => {
    const icons = {
      total_revenue: <CurrencyDollarIcon className="w-6 h-6" />,
      total_orders: <ShoppingCartIcon className="w-6 h-6" />,
      conversion_rate: <ChartBarIcon className="w-6 h-6" />,
      active_users: <UserGroupIcon className="w-6 h-6" />,
      average_order_value: <CurrencyDollarIcon className="w-6 h-6" />,
      growth_rate: <ArrowUpIcon className="w-6 h-6" />
    };
    return icons[id as keyof typeof icons] || <ChartBarIcon className="w-6 h-6" />;
  };

  // بيانات مخصصة للرسوم البيانية
  const customChartData = () => {
    const chartData = getChartData();
    
    if (selectedChart === 'sales') {
      return chartData.map((item: any) => ({
        date: item.date,
        revenue: item.revenue
      }));
    }
    
    if (selectedChart === 'users') {
      return chartData.map((item: any) => ({
        date: item.date,
        new_users: item.new_users
      }));
    }
    
    if (selectedChart === 'conversion') {
      return chartData.map((item: any) => ({
        stage: item.stage,
        value: item.value
      }));
    }
    
    return chartData;
  };

  if (loading && !analyticsData) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto"></div>
            <p className="text-gray-600">جاري تحميل بيانات التحليلات...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* رأس الصفحة */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">التحليلات المتقدمة</h1>
            <p className="text-gray-600 mt-2">
              رؤى شاملة وتفاعلية لأداء متجر CELIA FASHION
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* مؤشر الاتصال المباشر */}
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${isWebSocketConnected ? 'bg-green-400 animate-pulse' : 'bg-gray-400'}`}></div>
              <span className="text-sm text-gray-600">
                {isWebSocketConnected ? 'مباشر' : 'غير متصل'}
              </span>
            </div>
            
            {/* تحديث */}
            <Button
              variant="outline"
              onClick={() => fetchAnalytics(dateRange)}
              disabled={loading}
              className="flex items-center space-x-2"
            >
              <ArrowPathIcon className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>تحديث</span>
            </Button>
            
            {/* التصدير */}
            <Button
              onClick={() => handleExport('pdf')}
              disabled={isExporting}
              className="flex items-center space-x-2"
            >
              <span>تصدير PDF</span>
            </Button>
          </div>
        </div>

        {/* شريط التحكم */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <ClockIcon className="w-5 h-5 text-gray-500" />
                  <label className="text-sm font-medium text-gray-700">النطاق الزمني:</label>
                  <Select value={dateRange} onValueChange={setDateRange}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {dateRanges.map((range) => (
                        <SelectItem key={range.value} value={range.value}>
                          {range.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex items-center space-x-2">
                  <ChartBarIcon className="w-5 h-5 text-gray-500" />
                  <label className="text-sm font-medium text-gray-700">نوع المخطط:</label>
                  <Select value={selectedChart} onValueChange={setSelectedChart}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {chartTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center space-x-2">
                            {type.icon}
                            <span>{type.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              {lastUpdated && (
                <p className="text-xs text-gray-500">
                  آخر تحديث: {lastUpdated.toLocaleTimeString('ar-SA')}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* رسائل الخطأ */}
        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <p className="text-red-700">{error}</p>
                <Button variant="outline" size="sm" onClick={clearError}>
                  إغلاق
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* البيانات المباشرة */}
        {realTimeData && (
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                <span>التحديثات المباشرة</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">
                    {formatValue(realTimeData.today_revenue, 'currency')}
                  </p>
                  <p className="text-sm text-gray-600">إيرادات اليوم</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">
                    {realTimeData.today_orders}
                  </p>
                  <p className="text-sm text-gray-600">طلبات اليوم</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-600">
                    {realTimeData.active_users}
                  </p>
                  <p className="text-sm text-gray-600">مستخدمون نشطون</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center">
                    <Badge 
                      variant={realTimeData.system_status === 'healthy' ? 'default' : 'destructive'}
                      className="text-sm"
                    >
                      {realTimeData.system_status === 'healthy' ? 'نظام سليم' : 'تحذير'}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">حالة النظام</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* KPIs الرئيسية */}
        {kpiData.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {kpiData.map((kpi) => (
              <KPICard
                key={kpi.id}
                data={{
                  ...kpi,
                  icon: getKPIcon(kpi.id)
                }}
                onClick={(data) => console.log('KPI clicked:', data.id)}
                onRefresh={(id) => console.log('Refresh KPI:', id)}
                interactive={true}
              />
            ))}
          </div>
        )}

        {/* المخططات التفاعلية */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* مخطط رئيسي */}
          <div className="lg:col-span-2">
            <AdvancedChart
              type="line"
              data={customChartData()}
              xKey={selectedChart === 'sales' ? 'date' : selectedChart === 'users' ? 'date' : selectedChart === 'conversion' ? 'stage' : 'name'}
              yKey={selectedChart === 'sales' ? 'revenue' : selectedChart === 'users' ? 'new_users' : selectedChart === 'conversion' ? 'value' : 'total_revenue'}
              color="#8B5CF6"
              height={400}
              title={`تحليل ${chartTypes.find(c => c.value === selectedChart)?.label}`}
              interactive={true}
              animated={true}
              onExport={(format) => handleExport(format as 'pdf' | 'excel' | 'csv')}
              onDataPointClick={(data, index) => console.log('Chart point clicked:', data, index)}
            />
          </div>

          {/* مخططات إضافية */}
          {analyticsData?.sales?.status_distribution && (
            <AdvancedChart
              type="doughnut"
              data={analyticsData.sales.status_distribution}
              xKey="status"
              yKey="count"
              labelKey="status"
              valueKey="count"
              colors={['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6']}
              height={300}
              title="توزيع الطلبات حسب الحالة"
            />
          )}

          {analyticsData?.products?.top_performing_products && (
            <AdvancedChart
              type="bar"
              data={analyticsData.products.top_performing_products.slice(0, 8)}
              xKey="name"
              yKey="total_revenue"
              color="#3B82F6"
              height={300}
              title="أفضل المنتجات مبيعاً"
            />
          )}
        </div>

        {/* التبويبات المتقدمة */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
            <TabsTrigger value="reports">التقارير</TabsTrigger>
            <TabsTrigger value="scheduled">التقارير المجدولة</TabsTrigger>
            <TabsTrigger value="export">التصدير</TabsTrigger>
          </TabsList>

          {/* نظرة عامة */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* اتجاه المبيعات */}
              <Card>
                <CardHeader>
                  <CardTitle>اتجاه المبيعات</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">النمو الشهري</span>
                      <div className="flex items-center space-x-1">
                        <ArrowUpIcon className="w-4 h-4 text-green-500" />
                        <span className="text-sm font-medium text-green-600">+12.5%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">متوسط الطلب</span>
                      <span className="text-sm font-medium">
                        {formatValue(analyticsData?.sales?.average_order_value || 0, 'currency')}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* سلوك المستخدمين */}
              <Card>
                <CardHeader>
                  <CardTitle>سلوك المستخدمين</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">معدل التفاعل</span>
                      <div className="flex items-center space-x-1">
                        <ArrowUpIcon className="w-4 h-4 text-green-500" />
                        <span className="text-sm font-medium text-green-600">+8.2%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">الزيارات المتكررة</span>
                      <span className="text-sm font-medium">
                        {analyticsData?.users?.active_users || 0} مستخدم
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* أداء المنتجات */}
              <Card>
                <CardHeader>
                  <CardTitle>أداء المنتجات</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">منتجات نشطة</span>
                      <span className="text-sm font-medium">
                        {analyticsData?.products?.active_products || 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">مخزون منخفض</span>
                      <Badge variant="destructive" className="text-xs">
                        {analyticsData?.products?.low_stock_products || 0}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* معدلات التحويل */}
              <Card>
                <CardHeader>
                  <CardTitle>معدلات التحويل</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">معدل التحويل</span>
                      <div className="flex items-center space-x-1">
                        <ArrowUpIcon className="w-4 h-4 text-green-500" />
                        <span className="text-sm font-medium text-green-600">
                          {analyticsData?.conversion?.overall_rate?.toFixed(2) || '0.00'}%
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">معدل النمو</span>
                      <div className="flex items-center space-x-1">
                        <ArrowUpIcon className="w-4 h-4 text-green-500" />
                        <span className="text-sm font-medium text-green-600">
                          +{analyticsData?.trends?.revenue_growth?.toFixed(1) || '0.0'}%
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* التقارير */}
          <TabsContent value="reports" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>التقارير السريعة</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Button
                    variant="outline"
                    onClick={() => handleExport('pdf')}
                    className="flex flex-col items-center space-y-2 h-20"
                  >
                    <ChartBarIcon className="w-6 h-6" />
                    <span className="text-xs">تقرير المبيعات</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleExport('excel')}
                    className="flex flex-col items-center space-y-2 h-20"
                  >
                    <UserGroupIcon className="w-6 h-6" />
                    <span className="text-xs">تقرير المستخدمين</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleExport('csv')}
                    className="flex flex-col items-center space-y-2 h-20"
                  >
                    <ShoppingCartIcon className="w-6 h-6" />
                    <span className="text-xs">تقرير المنتجات</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowCreateReport(true)}
                    className="flex flex-col items-center space-y-2 h-20"
                  >
                    <PlusIcon className="w-6 h-6" />
                    <span className="text-xs">تقرير مخصص</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* التقارير المجدولة */}
          <TabsContent value="scheduled">
            <ScheduledReports />
          </TabsContent>

          {/* التصدير */}
          <TabsContent value="export" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>خيارات التصدير المتقدمة</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">تنسيقات التصدير</h3>
                      <div className="space-y-2">
                        <Button
                          onClick={() => handleExport('pdf')}
                          disabled={isExporting}
                          className="w-full justify-start"
                          variant="outline"
                        >
                          <ChartBarIcon className="w-5 h-5 mr-2" />
                          تصدير PDF (مناسب للطباعة)
                        </Button>
                        <Button
                          onClick={() => handleExport('excel')}
                          disabled={isExporting}
                          className="w-full justify-start"
                          variant="outline"
                        >
                          <CurrencyDollarIcon className="w-5 h-5 mr-2" />
                          تصدير Excel (التحليل المتقدم)
                        </Button>
                        <Button
                          onClick={() => handleExport('csv')}
                          disabled={isExporting}
                          className="w-full justify-start"
                          variant="outline"
                        >
                          <UserGroupIcon className="w-5 h-5 mr-2" />
                          تصدير CSV (التكامل)
                        </Button>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">البيانات المشمولة</h3>
                      <div className="space-y-2">
                        <label className="flex items-center space-x-2">
                          <input type="checkbox" defaultChecked className="rounded" />
                          <span className="text-sm">الملخص التنفيذي</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input type="checkbox" defaultChecked className="rounded" />
                          <span className="text-sm">بيانات المبيعات</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input type="checkbox" defaultChecked className="rounded" />
                          <span className="text-sm">إحصائيات المستخدمين</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input type="checkbox" defaultChecked className="rounded" />
                          <span className="text-sm">أداء المنتجات</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input type="checkbox" className="rounded" />
                          <span className="text-sm">الرسوم البيانية</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default AdvancedAnalytics;