import React, { useState, useEffect } from 'react';
import { GetServerSideProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { RawMaterialsManagement } from '../../../components/Inventory';
import { 
  BeakerIcon,
  CubeIcon,
  TruckIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  FunnelIcon,
  PlusIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import { clsx } from 'clsx';

interface RawMaterialOverview {
  total_materials: number;
  low_stock_materials: number;
  active_suppliers: number;
  pending_orders: number;
  quality_issues: number;
  recent_receipts: number;
}

interface SupplierPerformance {
  id: number;
  name: string;
  category: string;
  rating: number;
  on_time_delivery: number;
  quality_score: number;
  total_orders: number;
  last_order_date: string;
}

const RawMaterialsPage: React.FC = () => {
  const [overview, setOverview] = useState<RawMaterialOverview>({
    total_materials: 0,
    low_stock_materials: 0,
    active_suppliers: 0,
    pending_orders: 0,
    quality_issues: 0,
    recent_receipts: 0
  });
  const [suppliers, setSuppliers] = useState<SupplierPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'materials' | 'suppliers' | 'orders'>('overview');

  useEffect(() => {
    fetchOverviewData();
    fetchSupplierData();
  }, []);

  const fetchOverviewData = async () => {
    try {
      setLoading(true);
      
      // محاكاة بيانات الخامات للمعاينة
      const mockData: RawMaterialOverview = {
        total_materials: 156,
        low_stock_materials: 12,
        active_suppliers: 28,
        pending_orders: 7,
        quality_issues: 3,
        recent_receipts: 15
      };
      
      setOverview(mockData);
    } catch (error) {
      console.error('خطأ في جلب بيانات الخامات:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSupplierData = async () => {
    try {
      // محاكاة بيانات الموردين للمعاينة
      const mockSuppliers: SupplierPerformance[] = [
        {
          id: 1,
          name: 'شركة الأنسجة الذهبية',
          category: 'أقمشة فاخرة',
          rating: 4.8,
          on_time_delivery: 96,
          quality_score: 4.9,
          total_orders: 45,
          last_order_date: '2025-10-28'
        },
        {
          id: 2,
          name: 'موردين القطعة الواحدة',
          category: 'خامات أساسية',
          rating: 4.2,
          on_time_delivery: 88,
          quality_score: 4.1,
          total_orders: 67,
          last_order_date: '2025-10-30'
        },
        {
          id: 3,
          name: 'أقمشة المتوسط',
          category: 'أقمشة متوسطة',
          rating: 3.9,
          on_time_delivery: 82,
          quality_score: 3.8,
          total_orders: 34,
          last_order_date: '2025-10-25'
        },
        {
          id: 4,
          name: 'الخامات الطبيعية',
          category: 'مواد طبيعية',
          rating: 4.6,
          on_time_delivery: 94,
          quality_score: 4.7,
          total_orders: 29,
          last_order_date: '2025-10-29'
        },
        {
          id: 5,
          name: 'المواد الكيميائية المتخصصة',
          category: 'مواد كيميائية',
          rating: 4.4,
          on_time_delivery: 90,
          quality_score: 4.5,
          total_orders: 22,
          last_order_date: '2025-10-27'
        }
      ];
      
      setSuppliers(mockSuppliers);
    } catch (error) {
      console.error('خطأ في جلب بيانات الموردين:', error);
    }
  };

  const recentProductionOrders = [
    {
      id: 1,
      product_name: 'فستان كاجوال أنيق',
      material_requirements: ['قطن طبيعي', 'خيط قطني', 'أزرار معدنية'],
      status: 'in_production',
      start_date: '2025-10-30',
      expected_completion: '2025-11-02',
      quantity: 50
    },
    {
      id: 2,
      product_name: 'بدلة رجالية كلاسيكية',
      material_requirements: ['صوف متخصص', 'بطانة حريرية', 'سحاب فاخر'],
      status: 'waiting_materials',
      start_date: '2025-11-01',
      expected_completion: '2025-11-05',
      quantity: 25
    },
    {
      id: 3,
      product_name: 'مجموعة_children summer',
      material_requirements: ['كتان خفيف', 'أصباغ طبيعية', 'خيوط مطاطية'],
      status: 'completed',
      start_date: '2025-10-25',
      expected_completion: '2025-10-31',
      quantity: 100
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-800 bg-green-100';
      case 'in_production':
        return 'text-blue-800 bg-blue-100';
      case 'waiting_materials':
        return 'text-yellow-800 bg-yellow-100';
      case 'delayed':
        return 'text-red-800 bg-red-100';
      default:
        return 'text-gray-800 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'مكتمل';
      case 'in_production':
        return 'قيد الإنتاج';
      case 'waiting_materials':
        return 'في انتظار الخامات';
      case 'delayed':
        return 'متأخر';
      default:
        return 'غير محدد';
    }
  };

  const getRatingStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span
        key={i}
        className={clsx(
          'text-sm',
          i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'
        )}
      >
        ★
      </span>
    ));
  };

  return (
    <>
      <Head>
        <title>إدارة الخامات - لوحة التحكم | سيليا فاشيون</title>
        <meta name="description" content="إدارة الخامات والمواد الخام للإنتاج المخصص" />
      </Head>

      <div className="space-y-6">
        {/* العنوان والأزرار */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إدارة الخامات</h1>
            <p className="text-gray-600 mt-1">
              إدارة المواد الخام والموردين للإنتاج المخصص
            </p>
          </div>
          
          <div className="flex gap-3">
            <Link
              href="/admin/inventory/orders"
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <TruckIcon className="w-5 h-5 inline ml-2" />
              أوامر الشراء
            </Link>
            
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <PlusIcon className="w-5 h-5 inline ml-2" />
              خامة جديدة
            </button>
          </div>
        </div>

        {/* التبويبات */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 space-x-reverse">
            {[
              { id: 'overview', name: 'نظرة عامة', icon: ChartBarIcon },
              { id: 'materials', name: 'الخامات', icon: BeakerIcon },
              { id: 'suppliers', name: 'الموردين', icon: TruckIcon },
              { id: 'orders', name: 'أوامر الإنتاج', icon: CubeIcon }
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <BeakerIcon className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="mr-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          إجمالي الخامات
                        </dt>
                        <dd className="text-2xl font-semibold text-gray-900">
                          {overview.total_materials}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <ExclamationTriangleIcon className="h-6 w-6 text-yellow-600" />
                    </div>
                    <div className="mr-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          مخزون منخفض
                        </dt>
                        <dd className="text-2xl font-semibold text-gray-900">
                          {overview.low_stock_materials}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <TruckIcon className="h-6 w-6 text-green-600" />
                    </div>
                    <div className="mr-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          الموردين النشطين
                        </dt>
                        <dd className="text-2xl font-semibold text-gray-900">
                          {overview.active_suppliers}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <ClockIcon className="h-6 w-6 text-purple-600" />
                    </div>
                    <div className="mr-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          أوامر معلقة
                        </dt>
                        <dd className="text-2xl font-semibold text-gray-900">
                          {overview.pending_orders}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />
                    </div>
                    <div className="mr-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          مشاكل الجودة
                        </dt>
                        <dd className="text-2xl font-semibold text-gray-900">
                          {overview.quality_issues}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <CheckCircleIcon className="h-6 w-6 text-green-600" />
                    </div>
                    <div className="mr-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          واردات حديثة
                        </dt>
                        <dd className="text-2xl font-semibold text-gray-900">
                          {overview.recent_receipts}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* أوامر الإنتاج الحديثة */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">
                  أوامر الإنتاج الحديثة
                </h3>
              </div>
              <div className="p-6">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          المنتج
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          الخامات المطلوبة
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          الكمية
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          الحالة
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          التاريخ المتوقع
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {recentProductionOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">
                            {order.product_name}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            <div className="space-y-1">
                              {order.material_requirements.map((material, index) => (
                                <div key={index} className="flex items-center">
                                  <BeakerIcon className="h-3 w-3 text-gray-400 ml-1" />
                                  {material}
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {order.quantity} قطعة
                          </td>
                          <td className="px-6 py-4">
                            <span className={clsx(
                              'inline-flex px-2 py-1 text-xs font-semibold rounded-full',
                              getStatusColor(order.status)
                            )}>
                              {getStatusText(order.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {order.expected_completion}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'materials' && <RawMaterialsManagement />}

        {activeTab === 'suppliers' && (
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">
                أداء الموردين
              </h3>
            </div>
            <div className="p-6">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        المورد
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        الفئة
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        التقييم
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        التسليم في الوقت
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        نقاط الجودة
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        إجمالي الطلبات
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {suppliers.map((supplier) => (
                      <tr key={supplier.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">
                            {supplier.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            آخر طلب: {supplier.last_order_date}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {supplier.category}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="flex ml-2">
                              {getRatingStars(supplier.rating)}
                            </div>
                            <span className="text-sm text-gray-600">
                              {supplier.rating}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          <span className={clsx(
                            'font-medium',
                            supplier.on_time_delivery >= 90 ? 'text-green-600' : 
                            supplier.on_time_delivery >= 80 ? 'text-yellow-600' : 'text-red-600'
                          )}>
                            {supplier.on_time_delivery}%
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          <span className={clsx(
                            'font-medium',
                            supplier.quality_score >= 4.5 ? 'text-green-600' : 
                            supplier.quality_score >= 4.0 ? 'text-yellow-600' : 'text-red-600'
                          )}>
                            {supplier.quality_score}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {supplier.total_orders}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">
                إدارة أوامر الشراء
              </h3>
            </div>
            <div className="p-6 text-center text-gray-500">
              <TruckIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p>صفحة إدارة أوامر الشراء قيد التطوير</p>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  try {
    // جلب بيانات الخامات
    // const response = await fetch(`${process.env.API_URL}/admin/inventory/raw-materials/overview`);
    // const data = await response.json();

    return {
      props: {
        // initialData: data.success ? data.data : {}
      }
    };
  } catch (error) {
    console.error('خطأ في جلب بيانات الخامات:', error);
    return {
      props: {
        // initialData: {}
      }
    };
  }
};

export default RawMaterialsPage;