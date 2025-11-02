import React, { useState, useEffect } from 'react';
import { GetServerSideProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { InventoryManagement, InventoryAnalytics } from '../../../components/Inventory';
import { 
  BuildingStorefrontIcon,
  CubeIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  ArrowUpIcon,
  ArrowDownIcon
} from '@heroicons/react/24/outline';
import { clsx } from 'clsx';

interface InventoryOverview {
  total_warehouses: number;
  total_products: number;
  total_raw_materials: number;
  low_stock_alerts: number;
  pending_transfers: number;
  recent_transfers: number;
}

interface KPIData {
  title: string;
  value: string | number;
  change: number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

const InventoryDashboardPage: React.FC = () => {
  const [overview, setOverview] = useState<InventoryOverview>({
    total_warehouses: 0,
    total_products: 0,
    total_raw_materials: 0,
    low_stock_alerts: 0,
    pending_transfers: 0,
    recent_transfers: 0
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'inventory' | 'analytics'>('overview');

  useEffect(() => {
    fetchInventoryOverview();
  }, []);

  const fetchInventoryOverview = async () => {
    try {
      setLoading(true);
      
      // محاكاة بيانات للمعاينة
      const mockData: InventoryOverview = {
        total_warehouses: 8,
        total_products: 1247,
        total_raw_materials: 156,
        low_stock_alerts: 23,
        pending_transfers: 5,
        recent_transfers: 12
      };
      
      setOverview(mockData);
    } catch (error) {
      console.error('خطأ في جلب بيانات نظرة عامة المخزون:', error);
    } finally {
      setLoading(false);
    }
  };

  const kpiData: KPIData[] = [
    {
      title: 'إجمالي المستودعات',
      value: overview.total_warehouses,
      change: 2.5,
      icon: BuildingStorefrontIcon,
      color: 'text-blue-600'
    },
    {
      title: 'المنتجات في المخزون',
      value: overview.total_products.toLocaleString(),
      change: -1.2,
      icon: CubeIcon,
      color: 'text-green-600'
    },
    {
      title: 'الخامات',
      value: overview.total_raw_materials,
      change: 5.8,
      icon: ChartBarIcon,
      color: 'text-purple-600'
    },
    {
      title: 'تنبيهات نفاد المخزون',
      value: overview.low_stock_alerts,
      change: -8.3,
      icon: ExclamationTriangleIcon,
      color: 'text-red-600'
    }
  ];

  const recentActivities = [
    {
      id: 1,
      type: 'transfer',
      description: 'نقل 50 قطعة من القماش القطني من المستودع الرئيسي إلى فرع الرياض',
      timestamp: '2025-10-31 14:30',
      status: 'completed'
    },
    {
      id: 2,
      type: 'stock_alert',
      description: 'تنبيه: مخزون خامة الحرير يقل عن الحد الآمن',
      timestamp: '2025-10-31 13:15',
      status: 'alert'
    },
    {
      id: 3,
      type: 'production',
      description: 'طلب إنتاج جديد: فستان كاجوال - 25 قطعة',
      timestamp: '2025-10-31 11:45',
      status: 'pending'
    },
    {
      id: 4,
      type: 'transfer',
      description: 'طلب نقل من القاهرة إلى دبي: 30 متر قماش صوف',
      timestamp: '2025-10-31 10:20',
      status: 'pending'
    },
    {
      id: 5,
      type: 'quality_check',
      description: 'فحص جودة للخامات الواردة من المورد الجديد',
      timestamp: '2025-10-31 09:00',
      status: 'completed'
    }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'transfer':
        return ArrowUpIcon;
      case 'stock_alert':
        return ExclamationTriangleIcon;
      case 'production':
        return CubeIcon;
      case 'quality_check':
        return ChartBarIcon;
      default:
        return ClockIcon;
    }
  };

  const getActivityColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'alert':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <>
      <Head>
        <title>لوحة تحكم المخزون - لوحة التحكم | سيليا فاشيون</title>
        <meta name="description" content="نظرة عامة على نظام إدارة المخزون متعدد المستودعات" />
      </Head>

      <div className="space-y-6">
        {/* العنوان والأزرار */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إدارة المخزون</h1>
            <p className="text-gray-600 mt-1">
              نظام إدارة المخزون المتطور متعدد المستودعات والخامات
            </p>
          </div>
          
          <div className="flex gap-3">
            <Link
              href="/admin/inventory/raw-materials"
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              إدارة الخامات
            </Link>
            
            <Link
              href="/admin/inventory/warehouses"
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              إدارة المستودعات
            </Link>
            
            <Link
              href="/admin/inventory/analytics"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              التحليلات المتقدمة
            </Link>
          </div>
        </div>

        {/* التبويبات */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 space-x-reverse">
            {[
              { id: 'overview', name: 'نظرة عامة', icon: ChartBarIcon },
              { id: 'inventory', name: 'إدارة المخزون', icon: CubeIcon },
              { id: 'analytics', name: 'التحليلات', icon: ExclamationTriangleIcon }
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
              {kpiData.map((kpi, index) => {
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
                                kpi.change > 0 ? 'text-green-600' : 'text-red-600'
                              )}>
                                {kpi.change > 0 ? (
                                  <ArrowUpIcon className="self-center flex-shrink-0 h-4 w-4 text-green-500 ml-1" />
                                ) : (
                                  <ArrowDownIcon className="self-center flex-shrink-0 h-4 w-4 text-red-500 ml-1" />
                                )}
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

            {/* التنبيهات السريعة والإجراءات */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* التنبيهات */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    تنبيهات سريعة
                  </h3>
                  
                  <div className="space-y-3">
                    {overview.low_stock_alerts > 0 && (
                      <div className="flex items-center p-3 bg-red-50 rounded-lg border border-red-200">
                        <ExclamationTriangleIcon className="h-5 w-5 text-red-600 ml-3" />
                        <div className="flex-1">
                          <p className="text-sm text-red-800">
                            <span className="font-medium">{overview.low_stock_alerts} منتج</span> يحتاج إعادة تموين
                          </p>
                        </div>
                        <Link
                          href="/admin/inventory?filter=low_stock"
                          className="text-sm text-red-600 hover:text-red-500 font-medium"
                        >
                          عرض
                        </Link>
                      </div>
                    )}
                    
                    {overview.pending_transfers > 0 && (
                      <div className="flex items-center p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                        <ClockIcon className="h-5 w-5 text-yellow-600 ml-3" />
                        <div className="flex-1">
                          <p className="text-sm text-yellow-800">
                            <span className="font-medium">{overview.pending_transfers} نقل</span> في انتظار الموافقة
                          </p>
                        </div>
                        <Link
                          href="/admin/inventory/transfers"
                          className="text-sm text-yellow-600 hover:text-yellow-500 font-medium"
                        >
                          مراجعة
                        </Link>
                      </div>
                    )}
                    
                    {overview.recent_transfers > 0 && (
                      <div className="flex items-center p-3 bg-green-50 rounded-lg border border-green-200">
                        <ArrowUpIcon className="h-5 w-5 text-green-600 ml-3" />
                        <div className="flex-1">
                          <p className="text-sm text-green-800">
                            <span className="font-medium">{overview.recent_transfers} نقل</span> مكتمل اليوم
                          </p>
                        </div>
                        <Link
                          href="/admin/inventory/transfers"
                          className="text-sm text-green-600 hover:text-green-500 font-medium"
                        >
                          التفاصيل
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* الأنشطة الحديثة */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    الأنشطة الحديثة
                  </h3>
                  
                  <div className="flow-root">
                    <ul className="-mb-8">
                      {recentActivities.map((activity, index) => {
                        const Icon = getActivityIcon(activity.type);
                        return (
                          <li key={activity.id}>
                            <div className="relative pb-8">
                              {index !== recentActivities.length - 1 && (
                                <span className="absolute top-4 right-4 -mr-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                              )}
                              <div className="relative flex items-start space-x-3 space-x-reverse">
                                <div className={clsx(
                                  'relative px-1',
                                  getActivityColor(activity.status)
                                )}>
                                  <Icon className="h-5 w-5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div>
                                    <div className="text-sm text-gray-900">
                                      {activity.description}
                                    </div>
                                    <p className="mt-0.5 text-sm text-gray-500">
                                      {activity.timestamp}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'inventory' && <InventoryManagement />}

        {activeTab === 'analytics' && <InventoryAnalytics />}
      </div>
    </>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  try {
    // جلب بيانات نظرة عامة المخزون
    // const response = await fetch(`${process.env.API_URL}/admin/inventory/overview`);
    // const data = await response.json();

    return {
      props: {
        // initialData: data.success ? data.data : {}
      }
    };
  } catch (error) {
    console.error('خطأ في جلب بيانات المخزون:', error);
    return {
      props: {
        // initialData: {}
      }
    };
  }
};

export default InventoryDashboardPage;