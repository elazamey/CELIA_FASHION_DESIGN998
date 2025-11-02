"""
واجهة إدارة الطلبات المزدوجة (جملة + قطاعي)
مكونات React للطلبات المتقدمة في متجر CELIA FASHION
"""

import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Filter,
  Search,
  Download,
  RefreshCw,
  Eye,
  Edit,
  Check,
  X,
  AlertTriangle
} from 'lucide-react';

// ===== مكون تحويل العملات =====
export const CurrencyConverter: React.FC<{
  amount: number;
  fromCurrency: string;
  toCurrency: string;
  onCurrencyChange: (currency: string) => void;
}> = ({ amount, fromCurrency, toCurrency, onCurrencyChange }) => {
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({});
  const [convertedAmount, setConvertedAmount] = useState<number>(0);

  useEffect(() => {
    // جلب أسعار الصرف
    fetchExchangeRates();
  }, []);

  useEffect(() => {
    // تحويل المبلغ
    if (exchangeRates[fromCurrency] && exchangeRates[toCurrency]) {
      const usdAmount = amount / exchangeRates[fromCurrency];
      const converted = usdAmount * exchangeRates[toCurrency];
      setConvertedAmount(converted);
    }
  }, [amount, fromCurrency, toCurrency, exchangeRates]);

  const fetchExchangeRates = async () => {
    try {
      const response = await fetch('/api/orders/pricing/currencies');
      const data = await response.json();
      setExchangeRates(data.currencies);
    } catch (error) {
      console.error('خطأ في جلب أسعار الصرف:', error);
    }
  };

  const currencies = [
    { code: 'USD', name: 'دولار أمريكي', symbol: '$' },
    { code: 'EUR', name: 'يورو', symbol: '€' },
    { code: 'SAR', name: 'ريال سعودي', symbol: 'ر.س' },
    { code: 'AED', name: 'درهم إماراتي', symbol: 'د.إ' }
  ];

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <h3 className="text-lg font-semibold mb-4 text-right">محول العملات</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 text-right">
            المبلغ ({fromCurrency})
          </label>
          <div className="text-2xl font-bold text-gray-900 text-right">
            {amount.toFixed(2)} {fromCurrency}
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 text-right">
            العملة المحول إليها
          </label>
          <select
            value={toCurrency}
            onChange={(e) => onCurrencyChange(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md text-right"
          >
            {currencies.map((currency) => (
              <option key={currency.code} value={currency.code}>
                {currency.symbol} {currency.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      
      <div className="mt-4 p-4 bg-blue-50 rounded-md">
        <div className="text-center">
          <div className="text-sm text-gray-600">المبلغ المحول</div>
          <div className="text-3xl font-bold text-blue-600">
            {convertedAmount.toFixed(2)} {toCurrency}
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== مكون فلترة الطلبات المتقدمة =====
export const AdvancedOrderFilter: React.FC<{
  onFilterChange: (filters: any) => void;
  onExport: () => void;
}> = ({ onFilterChange, onExport }) => {
  const [filters, setFilters] = useState({
    orderType: '',
    status: '',
    dateRange: '',
    customerType: '',
    minAmount: '',
    maxAmount: ''
  });

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-right">فلترة الطلبات</h3>
        <button
          onClick={onExport}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
        >
          <Download className="w-4 h-4" />
          تصدير
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 text-right">
            نوع الطلب
          </label>
          <select
            value={filters.orderType}
            onChange={(e) => handleFilterChange('orderType', e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md text-right"
          >
            <option value="">جميع الأنواع</option>
            <option value="retail">قطاعي</option>
            <option value="wholesale">جملة</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 text-right">
            الحالة
          </label>
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md text-right"
          >
            <option value="">جميع الحالات</option>
            <option value="pending">في الانتظار</option>
            <option value="confirmed">مؤكد</option>
            <option value="processing">قيد المعالجة</option>
            <option value="shipped">تم الشحن</option>
            <option value="delivered">تم التسليم</option>
            <option value="cancelled">ملغي</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 text-right">
            نوع العميل
          </label>
          <select
            value={filters.customerType}
            onChange={(e) => handleFilterChange('customerType', e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md text-right"
          >
            <option value="">جميع العملاء</option>
            <option value="retail">عملاء قطاعيون</option>
            <option value="wholesale">عملاء جملة</option>
            <option value="vip">عملاء VIP</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 text-right">
            الحد الأدنى للمبلغ
          </label>
          <input
            type="number"
            value={filters.minAmount}
            onChange={(e) => handleFilterChange('minAmount', e.target.value)}
            placeholder="الحد الأدنى"
            className="w-full p-2 border border-gray-300 rounded-md text-right"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 text-right">
            الحد الأعلى للمبلغ
          </label>
          <input
            type="number"
            value={filters.maxAmount}
            onChange={(e) => handleFilterChange('maxAmount', e.target.value)}
            placeholder="الحد الأعلى"
            className="w-full p-2 border border-gray-300 rounded-md text-right"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 text-right">
            الفترة الزمنية
          </label>
          <select
            value={filters.dateRange}
            onChange={(e) => handleFilterChange('dateRange', e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md text-right"
          >
            <option value="">جميع الفترات</option>
            <option value="today">اليوم</option>
            <option value="week">هذا الأسبوع</option>
            <option value="month">هذا الشهر</option>
            <option value="quarter">هذا الربع</option>
            <option value="year">هذه السنة</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          onClick={() => {
            const resetFilters = {
              orderType: '',
              status: '',
              dateRange: '',
              customerType: '',
              minAmount: '',
              maxAmount: ''
            };
            setFilters(resetFilters);
            onFilterChange(resetFilters);
          }}
          className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
        >
          إعادة تعيين
        </button>
      </div>
    </div>
  );
};

// ===== مكون عرض الطلبات المتقدم =====
export const AdvancedOrderCard: React.FC<{
  order: any;
  onView: (orderId: number) => void;
  onApprove?: (orderId: number) => void;
  onReject?: (orderId: number) => void;
  onEdit?: (orderId: number) => void;
  isAdmin?: boolean;
}> = ({ order, onView, onApprove, onReject, onEdit, isAdmin = false }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'processing': return 'bg-purple-100 text-purple-800';
      case 'shipped': return 'bg-indigo-100 text-indigo-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getOrderTypeIcon = (type: string) => {
    return type === 'wholesale' ? <Users className="w-5 h-5" /> : <ShoppingCart className="w-5 h-5" />;
  };

  const getOrderTypeColor = (type: string) => {
    return type === 'wholesale' ? 'text-purple-600' : 'text-blue-600';
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`${getOrderTypeColor(order.order_type)}`}>
            {getOrderTypeIcon(order.order_type)}
          </div>
          <div>
            <h3 className="text-lg font-semibold">{order.order_number}</h3>
            <p className="text-sm text-gray-500">
              {order.order_type === 'wholesale' ? 'طلب جملة' : 'طلب قطاعي'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
            {order.status === 'pending' ? 'في الانتظار' :
             order.status === 'confirmed' ? 'مؤكد' :
             order.status === 'processing' ? 'قيد المعالجة' :
             order.status === 'shipped' ? 'تم الشحن' :
             order.status === 'delivered' ? 'تم التسليم' :
             order.status === 'cancelled' ? 'ملغي' : order.status}
          </span>
          
          {order.approval_status === 'pending' && (
            <AlertTriangle className="w-5 h-5 text-orange-500" />
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div>
          <p className="text-sm text-gray-500">العميل</p>
          <p className="font-medium text-right">{order.customer_name}</p>
        </div>
        
        <div>
          <p className="text-sm text-gray-500">المبلغ الإجمالي</p>
          <p className="font-medium text-right">{order.total_amount} {order.currency}</p>
        </div>
        
        <div>
          <p className="text-sm text-gray-500">عدد العناصر</p>
          <p className="font-medium text-right">{order.item_count} عنصر</p>
        </div>
        
        <div>
          <p className="text-sm text-gray-500">تاريخ الإنشاء</p>
          <p className="font-medium text-right">
            {new Date(order.created_at).toLocaleDateString('ar-SA')}
          </p>
        </div>
      </div>

      {order.wholesale_customer && (
        <div className="mb-4 p-3 bg-purple-50 rounded-md">
          <p className="text-sm font-medium text-purple-800">
            عميل الجملة: {order.wholesale_customer}
          </p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => onView(order.id)}
            className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
          >
            <Eye className="w-4 h-4" />
            عرض
          </button>
          
          {onEdit && (
            <button
              onClick={() => onEdit(order.id)}
              className="flex items-center gap-1 px-3 py-1 bg-gray-600 text-white rounded-md hover:bg-gray-700 text-sm"
            >
              <Edit className="w-4 h-4" />
              تعديل
            </button>
          )}
        </div>

        {isAdmin && order.approval_status === 'pending' && (
          <div className="flex gap-2">
            <button
              onClick={() => onApprove?.(order.id)}
              className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
            >
              <Check className="w-4 h-4" />
              موافقة
            </button>
            <button
              onClick={() => onReject?.(order.id)}
              className="flex items-center gap-1 px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
            >
              <X className="w-4 h-4" />
              رفض
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// ===== مكون إحصائيات الطلبات =====
export const OrderStats: React.FC<{ orders: any[] }> = ({ orders }) => {
  const stats = React.useMemo(() => {
    const total = orders.length;
    const wholesale = orders.filter(o => o.order_type === 'wholesale').length;
    const retail = orders.filter(o => o.order_type === 'retail').length;
    const pending = orders.filter(o => o.status === 'pending').length;
    const completed = orders.filter(o => o.status === 'delivered').length;
    const totalRevenue = orders.reduce((sum, o) => sum + o.total_amount, 0);
    
    return { total, wholesale, retail, pending, completed, totalRevenue };
  }, [orders]);

  const statCards = [
    {
      title: 'إجمالي الطلبات',
      value: stats.total,
      icon: <ShoppingCart className="w-6 h-6" />,
      color: 'bg-blue-500',
      textColor: 'text-blue-600'
    },
    {
      title: 'طلبات الجملة',
      value: stats.wholesale,
      icon: <Users className="w-6 h-6" />,
      color: 'bg-purple-500',
      textColor: 'text-purple-600'
    },
    {
      title: 'طلبات قطاعية',
      value: stats.retail,
      icon: <DollarSign className="w-6 h-6" />,
      color: 'bg-green-500',
      textColor: 'text-green-600'
    },
    {
      title: 'في الانتظار',
      value: stats.pending,
      icon: <AlertTriangle className="w-6 h-6" />,
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600'
    },
    {
      title: 'مكتملة',
      value: stats.completed,
      icon: <Check className="w-6 h-6" />,
      color: 'bg-emerald-500',
      textColor: 'text-emerald-600'
    },
    {
      title: 'إجمالي الإيرادات',
      value: `${stats.totalRevenue.toLocaleString()} USD`,
      icon: <TrendingUp className="w-6 h-6" />,
      color: 'bg-indigo-500',
      textColor: 'text-indigo-600'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      {statCards.map((card, index) => (
        <div key={index} className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{card.title}</p>
              <p className={`text-2xl font-bold ${card.textColor}`}>{card.value}</p>
            </div>
            <div className={`${card.color} p-3 rounded-full text-white`}>
              {card.icon}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default {
  CurrencyConverter,
  AdvancedOrderFilter,
  AdvancedOrderCard,
  OrderStats
};