import React, { useState, useEffect } from 'react';
import { GetServerSideProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { 
  BuildingStorefrontIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  MapPinIcon,
  PhoneIcon,
  GlobeAltIcon,
  CubeIcon,
  TruckIcon,
  ClockIcon,
  EyeIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';
import { clsx } from 'clsx';

interface Warehouse {
  id: number;
  name: string;
  code: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  email: string;
  manager_name: string;
  latitude: number;
  longitude: number;
  total_capacity: number;
  used_capacity: number;
  is_active: boolean;
  created_at: string;
  region: {
    id: number;
    name: string;
    code: string;
  };
  _count: {
    products: number;
    transfers_from: number;
    transfers_to: number;
  };
}

interface WarehouseFilters {
  region?: string;
  status?: string;
  search?: string;
}

const WarehousesPage: React.FC = () => {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWarehouses, setSelectedWarehouses] = useState<number[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<WarehouseFilters>({});
  const [searchQuery, setSearchQuery] = useState('');

  const regions = [
    { id: 1, name: 'الشرق الأوسط', code: 'ME' },
    { id: 2, name: 'أوروبا', code: 'EU' },
    { id: 3, name: 'أمريكا الشمالية', code: 'NA' },
    { id: 4, name: 'آسيا', code: 'AS' }
  ];

  useEffect(() => {
    fetchWarehouses();
  }, []);

  const fetchWarehouses = async (newFilters?: WarehouseFilters) => {
    try {
      setLoading(true);
      
      // محاكاة بيانات المستودعات للمعاينة
      const mockWarehouses: Warehouse[] = [
        {
          id: 1,
          name: 'المستودع الرئيسي - دبي',
          code: 'DXB-MAIN',
          address: 'شارع الشيخ زايد، المنطقة الصناعية',
          city: 'دبي',
          country: 'الإمارات العربية المتحدة',
          phone: '+971 4 123 4567',
          email: 'dubai.main@celiafashion.com',
          manager_name: 'أحمد محمد الأحمد',
          latitude: 25.2048,
          longitude: 55.2708,
          total_capacity: 10000,
          used_capacity: 7500,
          is_active: true,
          created_at: '2023-01-15',
          region: { id: 1, name: 'الشرق الأوسط', code: 'ME' },
          _count: {
            products: 450,
            transfers_from: 23,
            transfers_to: 18
          }
        },
        {
          id: 2,
          name: 'مركز التوزيع - الرياض',
          code: 'RUH-DC',
          address: 'الطريق الدائري الشمالي، حي النخيل',
          city: 'الرياض',
          country: 'المملكة العربية السعودية',
          phone: '+966 11 456 7890',
          email: 'riyadh.dc@celiafashion.com',
          manager_name: 'فاطمة عبدالله السالم',
          latitude: 24.7136,
          longitude: 46.6753,
          total_capacity: 8000,
          used_capacity: 3200,
          is_active: true,
          created_at: '2023-03-22',
          region: { id: 1, name: 'الشرق الأوسط', code: 'ME' },
          _count: {
            products: 280,
            transfers_from: 15,
            transfers_to: 22
          }
        },
        {
          id: 3,
          name: 'مستودع القاهرة',
          code: 'CAI-WH',
          address: 'مدينة نصر، المنطقة الصناعية الثانية',
          city: 'القاهرة',
          country: 'مصر',
          phone: '+20 2 2345 6789',
          email: 'cairo.warehouse@celiafashion.com',
          manager_name: 'محمد محمود حسني',
          latitude: 30.0444,
          longitude: 31.2357,
          total_capacity: 6000,
          used_capacity: 5800,
          is_active: true,
          created_at: '2023-05-10',
          region: { id: 1, name: 'الشرق الأوسط', code: 'ME' },
          _count: {
            products: 320,
            transfers_from: 12,
            transfers_to: 8
          }
        },
        {
          id: 4,
          name: 'مركز أوروبا - لندن',
          code: 'LON-EU',
          address: 'East London, Industrial Estate',
          city: 'لندن',
          country: 'المملكة المتحدة',
          phone: '+44 20 7123 4567',
          email: 'london.eu@celiafashion.com',
          manager_name: 'Sarah Johnson',
          latitude: 51.5074,
          longitude: -0.1278,
          total_capacity: 12000,
          used_capacity: 4500,
          is_active: true,
          created_at: '2023-07-18',
          region: { id: 2, name: 'أوروبا', code: 'EU' },
          _count: {
            products: 180,
            transfers_from: 8,
            transfers_to: 14
          }
        },
        {
          id: 5,
          name: 'مستودع أمريكا - نيويورك',
          code: 'NYC-NA',
          address: 'Brooklyn Industrial District',
          city: 'نيويورك',
          country: 'الولايات المتحدة',
          phone: '+1 212 555 0123',
          email: 'nyc.warehouse@celiafashion.com',
          manager_name: 'Michael Brown',
          latitude: 40.7128,
          longitude: -74.0060,
          total_capacity: 15000,
          used_capacity: 8900,
          is_active: false,
          created_at: '2023-09-05',
          region: { id: 3, name: 'أمريكا الشمالية', code: 'NA' },
          _count: {
            products: 95,
            transfers_from: 5,
            transfers_to: 3
          }
        }
      ];

      // تطبيق الفلاتر
      let filteredData = mockWarehouses;
      if (newFilters?.region) {
        filteredData = filteredData.filter(w => w.region.id.toString() === newFilters.region);
      }
      if (newFilters?.status) {
        filteredData = filteredData.filter(w => 
          newFilters.status === 'active' ? w.is_active : !w.is_active
        );
      }
      if (newFilters?.search) {
        filteredData = filteredData.filter(w => 
          w.name.toLowerCase().includes(newFilters.search!.toLowerCase()) ||
          w.code.toLowerCase().includes(newFilters.search!.toLowerCase()) ||
          w.city.toLowerCase().includes(newFilters.search!.toLowerCase())
        );
      }

      setWarehouses(filteredData);
    } catch (error) {
      console.error('خطأ في جلب بيانات المستودعات:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchWarehouses({ ...filters, search: searchQuery });
  };

  const handleFilterChange = (newFilters: WarehouseFilters) => {
    setFilters(newFilters);
    fetchWarehouses(newFilters);
  };

  const toggleWarehouseSelection = (warehouseId: number) => {
    setSelectedWarehouses(prev => 
      prev.includes(warehouseId)
        ? prev.filter(id => id !== warehouseId)
        : [...prev, warehouseId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedWarehouses.length === warehouses.length) {
      setSelectedWarehouses([]);
    } else {
      setSelectedWarehouses(warehouses.map(w => w.id));
    }
  };

  const getCapacityPercentage = (warehouse: Warehouse) => {
    return Math.round((warehouse.used_capacity / warehouse.total_capacity) * 100);
  };

  const getCapacityColor = (percentage: number) => {
    if (percentage >= 90) return 'text-red-600 bg-red-100';
    if (percentage >= 75) return 'text-yellow-600 bg-yellow-100';
    return 'text-green-600 bg-green-100';
  };

  const deleteWarehouse = async (warehouseId: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا المستودع؟')) return;
    
    try {
      // هنا يتم استدعاء API الحذف
      setWarehouses(prev => prev.filter(w => w.id !== warehouseId));
      setSelectedWarehouses(prev => prev.filter(id => id !== warehouseId));
    } catch (error) {
      console.error('خطأ في حذف المستودع:', error);
    }
  };

  return (
    <>
      <Head>
        <title>إدارة المستودعات - لوحة التحكم | سيليا فاشيون</title>
        <meta name="description" content="إدارة مستودعات متجر سيليا فاشيون متعدد المواقع" />
      </Head>

      <div className="space-y-6">
        {/* العنوان والأزرار */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إدارة المستودعات</h1>
            <p className="text-gray-600 mt-1">
              إدارة المواقع والمستودعات الدولية
            </p>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={clsx(
                'px-4 py-2 rounded-lg border transition-colors',
                showFilters 
                  ? 'bg-blue-50 border-blue-200 text-blue-700' 
                  : 'border-gray-300 text-gray-700 hover:bg-gray-50'
              )}
            >
              <FunnelIcon className="w-5 h-5 inline ml-2" />
              الفلاتر
            </button>
            
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <PlusIcon className="w-5 h-5 inline ml-2" />
              مستودع جديد
            </button>
          </div>
        </div>

        {/* شريط البحث */}
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <MapPinIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="البحث في المستودعات..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <button
              onClick={handleSearch}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              بحث
            </button>
          </div>
        </div>

        {/* الفلاتر */}
        {showFilters && (
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  المنطقة
                </label>
                <select
                  value={filters.region || ''}
                  onChange={(e) => handleFilterChange({ ...filters, region: e.target.value })}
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
                  الحالة
                </label>
                <select
                  value={filters.status || ''}
                  onChange={(e) => handleFilterChange({ ...filters, status: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">جميع الحالات</option>
                  <option value="active">نشط</option>
                  <option value="inactive">غير نشط</option>
                </select>
              </div>
              
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setFilters({});
                    setSearchQuery('');
                    fetchWarehouses({});
                  }}
                  className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  مسح الفلاتر
                </button>
              </div>
            </div>
          </div>
        )}

        {/* قائمة المستودعات */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">
                قائمة المستودعات ({warehouses.length})
              </h3>
              {selectedWarehouses.length > 0 && (
                <div className="flex gap-2">
                  <span className="text-sm text-gray-600">
                    {selectedWarehouses.length} محدد
                  </span>
                  <button className="text-sm text-red-600 hover:text-red-500">
                    حذف المحدد
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right">
                    <input
                      type="checkbox"
                      checked={selectedWarehouses.length === warehouses.length && warehouses.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                  
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    المستودع
                  </th>
                  
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الموقع
                  </th>
                  
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    السعة
                  </th>
                  
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    المنتجات
                  </th>
                  
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الحالة
                  </th>
                  
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <div className="flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                      </div>
                    </td>
                  </tr>
                ) : warehouses.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      لا توجد مستودعات
                    </td>
                  </tr>
                ) : (
                  warehouses.map((warehouse) => {
                    const capacityPercentage = getCapacityPercentage(warehouse);
                    const capacityColor = getCapacityColor(capacityPercentage);
                    
                    return (
                      <tr key={warehouse.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <input
                            type="checkbox"
                            checked={selectedWarehouses.includes(warehouse.id)}
                            onChange={() => toggleWarehouseSelection(warehouse.id)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                        </td>
                        
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <BuildingStorefrontIcon className="h-8 w-8 text-gray-400 ml-3" />
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {warehouse.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {warehouse.code} • {warehouse.region.name}
                              </div>
                            </div>
                          </div>
                        </td>
                        
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">
                            <div className="flex items-center">
                              <MapPinIcon className="h-4 w-4 text-gray-400 ml-1" />
                              {warehouse.city}, {warehouse.country}
                            </div>
                            <div className="flex items-center text-gray-500 mt-1">
                              <PhoneIcon className="h-4 w-4 text-gray-400 ml-1" />
                              {warehouse.phone}
                            </div>
                          </div>
                        </td>
                        
                        <td className="px-6 py-4">
                          <div className="text-sm">
                            <div className="text-gray-900">
                              {warehouse.used_capacity.toLocaleString()} / {warehouse.total_capacity.toLocaleString()}
                            </div>
                            <div className="mt-1">
                              <span className={clsx(
                                'inline-flex px-2 py-1 text-xs font-semibold rounded-full',
                                capacityColor
                              )}>
                                {capacityPercentage}%
                              </span>
                            </div>
                          </div>
                        </td>
                        
                        <td className="px-6 py-4 text-sm text-gray-900">
                          <div className="flex items-center">
                            <CubeIcon className="h-4 w-4 text-gray-400 ml-1" />
                            {warehouse._count.products} منتج
                          </div>
                          <div className="flex items-center text-gray-500 mt-1">
                            <TruckIcon className="h-4 w-4 text-gray-400 ml-1" />
                            {warehouse._count.transfers_from} ← {warehouse._count.transfers_to} نقل
                          </div>
                        </td>
                        
                        <td className="px-6 py-4">
                          <span className={clsx(
                            'inline-flex px-2 py-1 text-xs font-semibold rounded-full',
                            warehouse.is_active 
                              ? 'text-green-800 bg-green-100' 
                              : 'text-red-800 bg-red-100'
                          )}>
                            {warehouse.is_active ? 'نشط' : 'غير نشط'}
                          </span>
                        </td>
                        
                        <td className="px-6 py-4 text-sm font-medium">
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <button
                              className="text-gray-400 hover:text-blue-600"
                              title="عرض"
                            >
                              <EyeIcon className="w-4 h-4" />
                            </button>
                            
                            <button
                              className="text-gray-400 hover:text-yellow-600"
                              title="تعديل"
                            >
                              <PencilIcon className="w-4 h-4" />
                            </button>
                            
                            <button
                              onClick={() => deleteWarehouse(warehouse.id)}
                              className="text-gray-400 hover:text-red-600"
                              title="حذف"
                            >
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  try {
    // جلب بيانات المستودعات
    // const response = await fetch(`${process.env.API_URL}/admin/inventory/warehouses`);
    // const data = await response.json();

    return {
      props: {
        // initialData: data.success ? data.data : {}
      }
    };
  } catch (error) {
    console.error('خطأ في جلب بيانات المستودعات:', error);
    return {
      props: {
        // initialData: {}
      }
    };
  }
};

export default WarehousesPage;