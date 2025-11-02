/**
 * صفحة إدارة الطلبات الشاملة - Advanced Order Management
 * واجهة متقدمة لإدارة الطلبات المزدوجة (جملة + قطاعي)
 * متجر CELIA FASHION DESIGN
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  ShoppingCart, 
  Users, 
  TrendingUp, 
  Search, 
  Filter, 
  Download, 
  RefreshCw,
  Eye,
  Edit,
  Check,
  X,
  AlertTriangle,
  DollarSign,
  Globe,
  Bell,
  FileText,
  Calendar,
  MapPin,
  Phone,
  Mail
} from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { useAdvancedOrders } from '../../../hooks/useOrders';
import { 
  CurrencyConverter, 
  AdvancedOrderFilter, 
  AdvancedOrderCard, 
  OrderStats 
} from '../../../components/Orders/AdvancedOrderComponents';

// الأنواع
interface OrderFilters {
  orderType: string;
  status: string;
  dateRange: string;
  customerType: string;
  minAmount: string;
  maxAmount: string;
  language: string;
  region: string;
}

interface OrderAction {
  type: 'approve' | 'reject' | 'cancel' | 'edit';
  orderId: number;
  data?: any;
}

const AdvancedOrderManagementPage: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const {
    orders,
    loading,
    error,
    pagination,
    fetchOrders,
    createOrder,
    updateOrder,
    cancelOrder,
    calculatePricing,
    fetchCurrencyRates,
    approveOrder,
    rejectOrder,
    searchOrders,
    filterOrdersByType,
    filterOrdersByStatus,
    calculateTotalRevenue,
    getPendingApprovals
  } = useAdvancedOrders();

  // حالة الصفحة
  const [selectedLanguage, setSelectedLanguage] = useState<'ar' | 'en'>('ar');
  const [selectedCurrency, setSelectedCurrency] = useState('SAR');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<OrderFilters>({
    orderType: '',
    status: '',
    dateRange: '',
    customerType: '',
    minAmount: '',
    maxAmount: '',
    language: 'ar',
    region: ''
  });
  const [selectedOrders, setSelectedOrders] = useState<number[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [currencyRates, setCurrencyRates] = useState<any>({});
  const [realTimeUpdates, setRealTimeUpdates] = useState(true);

  // تحميل البيانات الأولية
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      // جلب الطلبات
      await fetchOrders();
      
      // جلب أسعار الصرف
      const rates = await fetchCurrencyRates();
      setCurrencyRates(rates || {});
      
    } catch (error) {
      console.error('خطأ في تحميل البيانات الأولية:', error);
    }
  };

  // تطبيق الفلاتر
  const applyFilters = useCallback(async (filters: OrderFilters) => {
    setActiveFilters(filters);
    await fetchOrders(filters);
  }, [fetchOrders]);

  // البحث في الطلبات
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      // يمكن تنفيذ البحث على الخادم أو البحث المحلي
      const filteredOrders = searchOrders(query);
      // هنا يمكن تحديث قائمة الطلبات المعروضة
    }
  }, [searchOrders]);

  // تحديث حالة الطلب
  const handleOrderAction = async (action: OrderAction) => {
    try {
      switch (action.type) {
        case 'approve':
          await approveOrder(action.orderId, { notes: 'تمت الموافقة من لوحة الإدارة' });
          break;
        case 'reject':
          await rejectOrder(action.orderId, { 
            reason: 'تم الرفض من لوحة الإدارة',
            approval_type: 'admin_decision'
          });
          break;
        case 'cancel':
          await cancelOrder(action.orderId);
          break;
        case 'edit':
          setSelectedOrder(action.data);
          setShowDetailModal(true);
          break;
      }
      
      // إعادة تحميل الطلبات
      await fetchOrders(activeFilters);
      
    } catch (error) {
      console.error('خطأ في تنفيذ الإجراء:', error);
    }
  };

  // تصدير الطلبات
  const handleExport = async (format: 'csv' | 'pdf' | 'excel') => {
    try {
      // هنا يمكن تنفيذ تصدير البيانات
      console.log(`تصدير البيانات بصيغة ${format}`);
      
      // مثال على تصدير CSV
      if (format === 'csv') {
        const csvData = orders.map(order => ({
          'رقم الطلب': order.order_number,
          'النوع': order.order_type === 'wholesale' ? 'جملة' : 'قطاعي',
          'العميل': order.customer_name,
          'المبلغ': order.total_amount,
          'العملة': order.currency,
          'الحالة': order.status,
          'تاريخ الإنشاء': order.created_at
        }));
        
        const csvContent = [
          Object.keys(csvData[0]).join(','),
          ...csvData.map(row => Object.values(row).join(','))
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `طلبات_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      
    } catch (error) {
      console.error('خطأ في التصدير:', error);
    }
  };

  // تنسيق العملة
  const formatCurrency = (amount: number, currency: string) => {
    const formatter = new Intl.NumberFormat(selectedLanguage === 'ar' ? 'ar-SA' : 'en-US', {
      style: 'currency',
      currency: currency,
    });
    return formatter.format(amount);
  };

  // النصوص المترجمة
  const texts = {
    ar: {
      title: 'إدارة الطلبات المتقدمة',
      subtitle: 'إدارة شاملة للطلبات الجملة والقطاعية',
      totalOrders: 'إجمالي الطلبات',
      wholesaleOrders: 'طلبات الجملة',
      retailOrders: 'الطلبات القطاعية',
      pendingApprovals: 'في انتظار الموافقة',
      totalRevenue: 'إجمالي الإيرادات',
      searchPlaceholder: 'البحث في الطلبات...',
      export: 'تصدير',
      refresh: 'تحديث',
      createOrder: 'إنشاء طلب جديد',
      filters: 'الفلاتر',
      language: 'اللغة',
      currency: 'العملة',
      realTime: 'تحديث مباشر',
      bulkActions: 'إجراءات متعددة',
      approve: 'موافقة',
      reject: 'رفض',
      cancel: 'إلغاء',
      view: 'عرض',
      edit: 'تعديل'
    },
    en: {
      title: 'Advanced Order Management',
      subtitle: 'Comprehensive wholesale and retail order management',
      totalOrders: 'Total Orders',
      wholesaleOrders: 'Wholesale Orders',
      retailOrders: 'Retail Orders',
      pendingApprovals: 'Pending Approvals',
      totalRevenue: 'Total Revenue',
      searchPlaceholder: 'Search orders...',
      export: 'Export',
      refresh: 'Refresh',
      createOrder: 'Create New Order',
      filters: 'Filters',
      language: 'Language',
      currency: 'Currency',
      realTime: 'Real-time Updates',
      bulkActions: 'Bulk Actions',
      approve: 'Approve',
      reject: 'Reject',
      cancel: 'Cancel',
      view: 'View',
      edit: 'Edit'
    }
  };

  const currentTexts = texts[selectedLanguage];

  // حساب الإحصائيات
  const stats = React.useMemo(() => {
    const total = orders.length;
    const wholesale = filterOrdersByType('wholesale').length;
    const retail = filterOrdersByType('retail').length;
    const pending = getPendingApprovals().length;
    const revenue = calculateTotalRevenue();
    
    return {
      total,
      wholesale,
      retail,
      pending,
      revenue
    };
  }, [orders, filterOrdersByType, getPendingApprovals, calculateTotalRevenue]);

  return (
    <div className={`min-h-screen bg-gray-50 ${selectedLanguage === 'ar' ? 'rtl' : 'ltr'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* العنوان الرئيسي */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">
            {currentTexts.title}
          </h1>
          <p className="text-center text-gray-600">
            {currentTexts.subtitle}
          </p>
        </div>

        {/* شريط الأدوات العلوي */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* البحث */}
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder={currentTexts.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    selectedLanguage === 'ar' ? 'text-right' : 'text-left'
                  }`}
                />
              </div>
            </div>

            {/* الأدوات */}
            <div className="flex items-center gap-3">
              {/* إعدادات اللغة والعملة */}
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value as 'ar' | 'en')}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="ar">العربية</option>
                <option value="en">English</option>
              </select>

              <select
                value={selectedCurrency}
                onChange={(e) => setSelectedCurrency(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="SAR">ريال سعودي</option>
                <option value="USD">دولار أمريكي</option>
                <option value="EUR">يورو</option>
                <option value="AED">درهم إماراتي</option>
              </select>

              {/* أزرار الإجراءات */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
              >
                <Filter className="w-4 h-4" />
                {currentTexts.filters}
              </button>

              <button
                onClick={() => handleExport('csv')}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                <Download className="w-4 h-4" />
                {currentTexts.export}
              </button>

              <button
                onClick={loadInitialData}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                {currentTexts.refresh}
              </button>

              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
              >
                <ShoppingCart className="w-4 h-4" />
                {currentTexts.createOrder}
              </button>
            </div>
          </div>
        </div>

        {/* فلاتر متقدمة */}
        {showFilters && (
          <div className="mb-6">
            <AdvancedOrderFilter
              onFilterChange={applyFilters}
              onExport={() => handleExport('csv')}
            />
          </div>
        )}

        {/* تحويل العملات */}
        {Object.keys(currencyRates).length > 0 && (
          <div className="mb-6">
            <CurrencyConverter
              amount={1000}
              fromCurrency="SAR"
              toCurrency={selectedCurrency}
              onCurrencyChange={setSelectedCurrency}
            />
          </div>
        )}

        {/* الإحصائيات */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{currentTexts.totalOrders}</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <ShoppingCart className="w-8 h-8 text-blue-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{currentTexts.wholesaleOrders}</p>
                <p className="text-2xl font-bold text-purple-600">{stats.wholesale}</p>
              </div>
              <Users className="w-8 h-8 text-purple-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{currentTexts.retailOrders}</p>
                <p className="text-2xl font-bold text-green-600">{stats.retail}</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{currentTexts.pendingApprovals}</p>
                <p className="text-2xl font-bold text-orange-600">{stats.pending}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-orange-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{currentTexts.totalRevenue}</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {formatCurrency(stats.revenue, selectedCurrency)}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-indigo-500" />
            </div>
          </div>
        </div>

        {/* قائمة الطلبات */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
              <span className="ml-2 text-gray-600">جاري تحميل الطلبات...</span>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center">
                <X className="w-5 h-5 text-red-500 ml-2" />
                <span className="text-red-700">{error}</span>
              </div>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد طلبات</h3>
              <p className="text-gray-500">لم يتم العثور على طلبات تطابق المعايير المحددة.</p>
            </div>
          ) : (
            orders.map((order) => (
              <AdvancedOrderCard
                key={order.id}
                order={order}
                onView={(orderId) => {
                  setSelectedOrder(order);
                  setShowDetailModal(true);
                }}
                onApprove={(orderId) => handleOrderAction({ type: 'approve', orderId })}
                onReject={(orderId) => handleOrderAction({ type: 'reject', orderId })}
                onEdit={(orderId) => handleOrderAction({ type: 'edit', orderId })}
                isAdmin={isAdmin}
              />
            ))
          )}
        </div>

        {/* التنقل بين الصفحات */}
        {pagination.total_pages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              onClick={() => fetchOrders({ ...activeFilters, skip: (pagination.page - 2) * pagination.per_page })}
              disabled={pagination.page <= 1}
              className="px-3 py-2 border border-gray-300 rounded-md disabled:opacity-50"
            >
              السابق
            </button>
            
            <span className="px-4 py-2">
              الصفحة {pagination.page} من {pagination.total_pages}
            </span>
            
            <button
              onClick={() => fetchOrders({ ...activeFilters, skip: pagination.page * pagination.per_page })}
              disabled={pagination.page >= pagination.total_pages}
              className="px-3 py-2 border border-gray-300 rounded-md disabled:opacity-50"
            >
              التالي
            </button>
          </div>
        )}
      </div>

      {/* مودال تفاصيل الطلب */}
      {showDetailModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">تفاصيل الطلب {selectedOrder.order_number}</h2>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              {/* محتوى تفاصيل الطلب */}
              <div className="space-y-6">
                {/* معلومات أساسية */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">معلومات الطلب</h3>
                    <div className="space-y-2">
                      <p><strong>رقم الطلب:</strong> {selectedOrder.order_number}</p>
                      <p><strong>النوع:</strong> {selectedOrder.order_type === 'wholesale' ? 'جملة' : 'قطاعي'}</p>
                      <p><strong>الحالة:</strong> {selectedOrder.status}</p>
                      <p><strong>المبلغ الإجمالي:</strong> {formatCurrency(selectedOrder.total_amount, selectedOrder.currency)}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">معلومات العميل</h3>
                    <div className="space-y-2">
                      <p><strong>الاسم:</strong> {selectedOrder.customer_name}</p>
                      <p><strong>البريد الإلكتروني:</strong> {selectedOrder.customer_email}</p>
                      {selectedOrder.wholesale_customer && (
                        <p><strong>عميل الجملة:</strong> {selectedOrder.wholesale_customer}</p>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* عناصر الطلب */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">عناصر الطلب</h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            المنتج
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            الكمية
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            السعر للوحدة
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            الإجمالي
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {selectedOrder.items?.map((item: any, index: number) => (
                          <tr key={index}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="flex-shrink-0 h-10 w-10">
                                  {item.image && (
                                    <img className="h-10 w-10 rounded-full" src={item.image} alt="" />
                                  )}
                                </div>
                                <div className="ml-4">
                                  <div className="text-sm font-medium text-gray-900">
                                    {item.product_name}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    SKU: {item.sku}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {item.quantity}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {formatCurrency(item.unit_price, selectedOrder.currency)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {formatCurrency(item.total_price, selectedOrder.currency)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedOrderManagementPage;