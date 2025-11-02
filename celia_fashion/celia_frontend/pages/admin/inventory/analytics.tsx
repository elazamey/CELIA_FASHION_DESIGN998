import React, { useState, useEffect } from 'react';
import { GetServerSideProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { InventoryAnalytics } from '../../../components/Inventory';
import { 
  ChartBarIcon,
  CubeIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  CalendarIcon,
  DocumentArrowDownIcon,
  FunnelIcon,
  EyeIcon,
  BeakerIcon
} from '@heroicons/react/24/outline';
import { clsx } from 'clsx';

interface AnalyticsFilters {
  date_range: string;
  region?: string;
  warehouse?: string;
  category?: string;
  metric_type: 'stock_levels' | 'movements' | 'forecasting' | 'performance';
}

interface KPIData {
  title: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

const InventoryAnalyticsPage: React.FC = () => {
  const [filters, setFilters] = useState<AnalyticsFilters>({
    date_range: '30',
    metric_type: 'stock_levels'
  });
  const [activeTab, setActiveTab] = useState<'overview' | 'detailed' | 'forecasting' | 'reports'>('overview');
  const [loading, setLoading] = useState(false);
  const [kpis, setKpis] = useState<KPIData[]>([]);

  const regions = [
    { id: 1, name: 'الشرق الأوسط', warehouses: ['دبي', 'الرياض', 'القاهرة'] },
    { id: 2, name: 'أوروبا', warehouses: ['لندن', 'باريس', 'ميلانو'] },
    { id: 3, name: 'أمريكا الشمالية', warehouses: ['نيويورك', 'لوس أنجلوس', 'تورونتو'] },
    { id: 4, name: 'آسيا', warehouses: ['طوكيو', 'سيول', 'سنغافورة'] }
  ];

  useEffect(() => {
    fetchAnalyticsData();
  }, [filters]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      
      // محاكاة بيانات KPIs للمعاينة
      const mockKpis: KPIData[] = [
        {
          title: 'إجمالي قيمة المخزون',
          value: '$2,847,392',
          change: 8.5,
          trend: 'up',
          icon: CubeIcon,
          color: 'text-blue-600'
        },
        {
          title: 'معدل دوران المخزون',
          value: '4.2x',
          change: -2.1,
          trend: 'down',
          icon: ArrowTrendingUpIcon,
          color: 'text-green-600'
        },
        {
          title: 'تكلفة التخزين',
          value: '$23,847',
          change: 5.3,
          trend: 'up',
          icon: ChartBarIcon,
          color: 'text-yellow-600'
        },
        {
          title: 'معدل الدقة في التنبؤ',
          value: '94.2%',
          change: 3.7,
          trend: 'up',
          icon: ArrowTrendingDownIcon,
          color: 'text-purple-600'
        }
      ];
      
      setKpis(mockKpis);
    } catch (error) {
      console.error('خطأ في جلب بيانات التحليلات:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters: Partial<AnalyticsFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const exportReport = async (format: 'pdf' | 'excel') => {
    try {
      // محاكاة تصدير التقرير
      alert(`جاري تصدير التقرير بصيغة ${format === 'pdf' ? 'PDF' : 'Excel'}...`);
    } catch (error) {
      console.error('خطأ في تصدير التقرير:', error);
    }
  };

  const recentAlerts = [
    {
      id: 1,
      type: 'stock_out',
      message: 'نفاد مخزون: فستان سهرة أحمر - Dubai Main',
      severity: 'high',
      timestamp: '2025-10-31 14:30'
    },
    {
      id: 2,
      type: 'reorder_point',
      message: 'اقتراب نقطة إعادة الطلب: خامة الحرير الطبيعي',
      severity: 'medium',
      timestamp: '2025-10-31 13:15'
    },
    {
      id: 3,
      type: 'overstock',
      message: 'تخزين زائد: بدلة رجالية - Cairo Warehouse',
      severity: 'low',
      timestamp: '2025-10-31 11:45'
    },
    {
      id: 4,
      type: 'quality_issue',
      message: 'مشكلة جودة: شحنة قماش قطني - Riyadh DC',
      severity: 'high',
      timestamp: '2025-10-31 10:20'
    }
  ];

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'text-red-800 bg-red-100 border-red-200';
      case 'medium':
        return 'text-yellow-800 bg-yellow-100 border-yellow-200';
      case 'low':
        return 'text-blue-800 bg-blue-100 border-blue-200';
      default:
        return 'text-gray-800 bg-gray-100 border-gray-200';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'stock_out':
        return CubeIcon;
      case 'reorder_point':
        return ArrowTrendingDownIcon;
      case 'overstock':
        return ArrowTrendingUpIcon;
      case 'quality_issue':
        return BeakerIcon;
      default:
        return EyeIcon;
    }
  };

  return (
    <>
      <Head>
        <title>التحليلات المتقدمة - إدارة المخزون | سيليا فاشيون</title>
        <meta name="description" content="تحليلات متقدمة للتنبؤ وإدارة المخزون" />
      </Head>

      <div className="space-y-6">
        {/* العنوان والأزرار */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">التحليلات المتقدمة</h1>
            <p className="text-gray-600 mt-1">
              تحليلات شاملة مع التنبؤ الذكي وإدارة المخاطر
            </p>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => exportReport('excel')}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <DocumentArrowDownIcon className="w-5 h-5 inline ml-2" />
              تصدير Excel
            </button>
            
            <button
              onClick={() => exportReport('pdf')}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <DocumentArrowDownIcon className="w-5 h-5 inline ml-2" />
              تصدير PDF
            </button>
            
            <Link
              href="/admin/inventory"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              العودة للمخزون
            </Link>
          </div>
        </div>

        {/* الفلاتر */}
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الفترة الزمنية
              </label>
              <select
                value={filters.date_range}
                onChange={(e) => handleFilterChange({ date_range: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="7">آخر 7 أيام</option>
                <option value="30">آخر 30 يوم</option>
                <option value="90">آخر 90 يوم</option>
                <option value="365">آخر سنة</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                المنطقة
              </label>
              <select
                value={filters.region || ''}
                onChange={(e) => handleFilterChange({ region: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">جميع المناطق</option>
                {regions.map(region => (
                  <option key={region.id} value={region.id.toString()}>
                    {region.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                المستودع
              </label>
              <select
                value={filters.warehouse || ''}
                onChange={(e) => handleFilterChange({ warehouse: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">جميع المستودعات</option>
                {regions
                  .find(r => r.id.toString() === filters.region)?.warehouses
                  .map(warehouse => (
                    <option key={warehouse} value={warehouse}>
                      {warehouse}
                    </option>
                  )) || []
                }
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                نوع التحليل
              </label>
              <select
                value={filters.metric_type}
                onChange={(e) => handleFilterChange({ metric_type: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="stock_levels">مستويات المخزون</option>
                <option value="movements">حركات المخزون</option>
                <option value="forecasting">التنبؤات</option>
                <option value="performance">الأداء</option>
              </select>
            </div>
            
            <div className="flex items-end">
              <button
                onClick={() => fetchAnalyticsData()}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                تطبيق الفلاتر
              </button>
            </div>
          </div>
        </div>

        {/* التبويبات */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 space-x-reverse">
            {[
              { id: 'overview', name: 'نظرة عامة', icon: ChartBarIcon },
              { id: 'detailed', name: 'تحليل مفصل', icon: CubeIcon },
              { id: 'forecasting', name: 'التنبؤات', icon: ArrowTrendingUpIcon },
              { id: 'reports', name: 'التقارير', icon: DocumentArrowDownIcon }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={clsx(
                    'py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2',
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  )}
                >
                  <Icon className="w-5 h-5" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* محتوى التبويبات */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {kpis.map((kpi, index) => {
                const Icon = kpi.icon;
                return (
                  <div key={index} className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <Icon className={clsx('h-6 w-6', kpi.color)} />
                        </div>
                        <div className="mr-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">
                              {kpi.title}
                            </dt>
                            <dd className="flex items-baseline">
                              <div className="text-2xl font-semibold text-gray-900">
                                {kpi.value}
                              </div>
                              <div className={clsx(
                                'mr-2 flex items-baseline text-sm font-semibold',
                                kpi.trend === 'up' ? 'text-green-600' : 
                                kpi.trend === 'down' ? 'text-red-600' : 'text-gray-500'
                              )}>
                                {kpi.trend === 'up' ? (
                                  <ArrowTrendingUpIcon className="self-center flex-shrink-0 h-4 w-4 text-green-500 ml-1" />
                                ) : kpi.trend === 'down' ? (
                                  <ArrowTrendingDownIcon className="self-center flex-shrink-0 h-4 w-4 text-red-500 ml-1" />
                                ) : null}
                                {Math.abs(kpi.change)}%
                              </div>
                            </dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* التنبيهات الحديثة */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">
                    التنبيهات الحديثة
                  </h3>
                </div>
                <div className="p-6">
                  <div className="space-y-3">
                    {recentAlerts.map((alert) => {
                      const Icon = getAlertIcon(alert.type);
                      return (
                        <div
                          key={alert.id}
                          className={clsx(
                            'flex items-start p-3 rounded-lg border',
                            getAlertColor(alert.severity)
                          )}
                        >
                          <Icon className="h-5 w-5 mt-0.5 ml-3 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-sm">{alert.message}</p>
                            <p className="text-xs opacity-75 mt-1">
                              {alert.timestamp}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">
                    أداء المناطق
                  </h3>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {regions.map((region) => (
                      <div key={region.id} className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {region.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {region.warehouses.length} مستودع
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-green-600">
                            94.2%
                          </p>
                          <p className="text-xs text-gray-500">
                            معدل الدقة
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'detailed' && <InventoryAnalytics />}

        {activeTab === 'forecasting' && (
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">
                التنبؤات الذكية
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                استخدام خوارزميات التعلم الآلي للتنبؤ باحتياجات المخزون
              </p>
            </div>
            <div className="p-6">
              <div className="text-center text-gray-500 py-12">
                <ArrowTrendingUpIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p>نماذج التنبؤ الذكية قيد التطوير</p>
                <p className="text-sm mt-2">سيتم دمج خوارزميات التعلم الآلي قريباً</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">
                التقارير المفصلة
              </h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { name: 'تقرير المخزون الشهري', icon: CubeIcon, format: 'PDF' },
                  { name: 'تحليل دوران المخزون', icon: ArrowTrendingUpIcon, format: 'Excel' },
                  { name: 'تقرير حركات المخزون', icon: ChartBarIcon, format: 'PDF' },
                  { name: 'تقرير الخامات', icon: BeakerIcon, format: 'Excel' },
                  { name: 'تحليل الأداء', icon: EyeIcon, format: 'PDF' },
                  { name: 'تقرير التنبؤات', icon: ArrowTrendingUpIcon, format: 'Excel' }
                ].map((report, index) => {
                  const Icon = report.icon;
                  return (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center mb-3">
                        <Icon className="h-8 w-8 text-blue-600 ml-3" />
                        <div>
                          <h4 className="text-sm font-medium text-gray-900">
                            {report.name}
                          </h4>
                          <span className="text-xs text-gray-500">
                            {report.format}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => exportReport(report.format.toLowerCase() as 'pdf' | 'excel')}
                        className="w-full px-3 py-2 text-xs bg-blue-50 text-blue-700 rounded hover:bg-blue-100 transition-colors"
                      >
                        تحميل التقرير
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  try {
    // جلب بيانات التحليلات
    // const response = await fetch(`${process.env.API_URL}/admin/inventory/analytics/overview`);
    // const data = await response.json();

    return {
      props: {
        // initialData: data.success ? data.data : {}
      }
    };
  } catch (error) {
    console.error('خطأ في جلب بيانات التحليلات:', error);
    return {
      props: {
        // initialData: {}
      }
    };
  }
};

export default InventoryAnalyticsPage;