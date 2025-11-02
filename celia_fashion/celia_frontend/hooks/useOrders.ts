/**
 * Hook متخصص للطلبات المزدوجة (جملة + قطاعي)
 * يوفر وظائف متقدمة لإدارة الطلبات في متجر CELIA FASHION
 */

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../useAuth';

interface Order {
  id: number;
  order_number: string;
  order_type: 'retail' | 'wholesale';
  status: string;
  approval_status: string;
  total_amount: number;
  currency: string;
  customer_name: string;
  customer_email: string;
  item_count: number;
  created_at: string;
  wholesale_customer?: string;
  approval_status?: string;
}

interface OrderItem {
  product_id: number;
  quantity: number;
  color?: string;
  size?: string;
  customizations?: string;
}

interface PricingResult {
  product_id: number;
  product_name: string;
  sku: string;
  base_price: number;
  currency: string;
  exchange_rate: number;
  quantity: number;
  unit_price: number;
  total_price: number;
  discount_applied: number;
  pricing_tier?: string;
  original_price?: number;
  savings?: number;
}

interface CreditStatus {
  customer_id: number;
  company_name: string;
  credit_limit: number;
  current_balance: number;
  available_credit: number;
  credit_utilization_percentage: number;
  credit_rating: string;
  payment_terms: string;
}

interface CurrencyRates {
  [code: string]: {
    name: string;
    symbol: string;
    exchange_rate: number;
    decimal_places: number;
    is_default: boolean;
  };
}

interface OrderFilters {
  orderType?: string;
  status?: string;
  dateRange?: string;
  customerType?: string;
  minAmount?: string;
  maxAmount?: string;
}

export const useOrders = () => {
  const { user, isAdmin } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    per_page: 20,
    total: 0,
    total_pages: 0
  });

  // جلب الطلبات مع فلترة متقدمة
  const fetchOrders = useCallback(async (filters: OrderFilters = {}) => {
    setLoading(true);
    setError(null);

    try {
      const queryParams = new URLSearchParams();
      
      // إضافة الفلاتر
      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          queryParams.append(key, value);
        }
      });

      const response = await fetch(`/api/orders/?${queryParams}`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`فشل في جلب الطلبات: ${response.status}`);
      }

      const data = await response.json();
      
      setOrders(data.orders || []);
      setPagination({
        page: data.page,
        per_page: data.per_page,
        total: data.total,
        total_pages: data.total_pages
      });

    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطأ غير معروف');
      console.error('خطأ في جلب الطلبات:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // جلب تفاصيل طلب واحد
  const fetchOrder = useCallback(async (orderId: number): Promise<Order | null> => {
    try {
      const response = await fetch(`/api/orders/${orderId}`);
      
      if (!response.ok) {
        throw new Error(`فشل في جلب تفاصيل الطلب: ${response.status}`);
      }

      const data = await response.json();
      return data;
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطأ في جلب تفاصيل الطلب');
      console.error('خطأ في جلب تفاصيل الطلب:', err);
      return null;
    }
  }, []);

  // إنشاء طلب جديد
  const createOrder = useCallback(async (orderData: {
    order_type: 'retail' | 'wholesale';
    items: OrderItem[];
    billing_info: any;
    shipping_info?: any;
    currency?: string;
    wholesale_customer_id?: number;
  }) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/orders/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `فشل في إنشاء الطلب: ${response.status}`);
      }

      const data = await response.json();
      
      // تحديث قائمة الطلبات
      await fetchOrders();
      
      return data;

    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطأ في إنشاء الطلب');
      console.error('خطأ في إنشاء الطلب:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchOrders]);

  // تحديث طلب موجود
  const updateOrder = useCallback(async (orderId: number, orderData: any) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `فشل في تحديث الطلب: ${response.status}`);
      }

      const data = await response.json();
      
      // تحديث قائمة الطلبات
      await fetchOrders();
      
      return data;

    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطأ في تحديث الطلب');
      console.error('خطأ في تحديث الطلب:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchOrders]);

  // إلغاء طلب
  const cancelOrder = useCallback(async (orderId: number) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `فشل في إلغاء الطلب: ${response.status}`);
      }

      const data = await response.json();
      
      // تحديث قائمة الطلبات
      await fetchOrders();
      
      return data;

    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطأ في إلغاء الطلب');
      console.error('خطأ في إلغاء الطلب:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchOrders]);

  return {
    orders,
    loading,
    error,
    pagination,
    fetchOrders,
    fetchOrder,
    createOrder,
    updateOrder,
    cancelOrder
  };
};

export const useOrderPricing = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // حساب سعر الطلب بدون إنشاؤه
  const calculatePricing = useCallback(async (pricingData: {
    order_type: 'retail' | 'wholesale';
    items: OrderItem[];
    currency?: string;
    wholesale_customer_id?: number;
  }) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/orders/pricing/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(pricingData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `فشل في حساب السعر: ${response.status}`);
      }

      const data = await response.json();
      return data;

    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطأ في حساب السعر');
      console.error('خطأ في حساب السعر:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // جلب أسعار الصرف
  const fetchCurrencyRates = useCallback(async (): Promise<CurrencyRates | null> => {
    try {
      const response = await fetch('/api/orders/pricing/currencies');
      
      if (!response.ok) {
        throw new Error(`فشل في جلب أسعار الصرف: ${response.status}`);
      }

      const data = await response.json();
      return data.currencies;
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطأ في جلب أسعار الصرف');
      console.error('خطأ في جلب أسعار الصرف:', err);
      return null;
    }
  }, []);

  return {
    loading,
    error,
    calculatePricing,
    fetchCurrencyRates
  };
};

export const useWholesaleOrders = () => {
  const { user, isAdmin } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // جلب حالة الائتمان لعميل الجملة
  const fetchCreditStatus = useCallback(async (customerId: number): Promise<CreditStatus | null> => {
    if (!isAdmin && !user) {
      setError('غير مصرح لك بعرض هذه المعلومات');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/orders/wholesale/credit-status/${customerId}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `فشل في جلب حالة الائتمان: ${response.status}`);
      }

      const data = await response.json();
      return data;
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطأ في جلب حالة الائتمان');
      console.error('خطأ في جلب حالة الائتمان:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin]);

  // موافقة على طلب
  const approveOrder = useCallback(async (orderId: number, approvalData: {
    approval_type?: string;
    notes?: string;
  }) => {
    if (!isAdmin) {
      throw new Error('مطلوب صلاحيات الأدمن للموافقة');
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/orders/${orderId}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(approvalData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `فشل في الموافقة على الطلب: ${response.status}`);
      }

      const data = await response.json();
      return data;

    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطأ في الموافقة على الطلب');
      console.error('خطأ في الموافقة على الطلب:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  // رفض طلب
  const rejectOrder = useCallback(async (orderId: number, rejectionData: {
    approval_type?: string;
    reason: string;
  }) => {
    if (!isAdmin) {
      throw new Error('مطلوب صلاحيات الأدمن للرفض');
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/orders/${orderId}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(rejectionData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `فشل في رفض الطلب: ${response.status}`);
      }

      const data = await response.json();
      return data;

    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطأ في رفض الطلب');
      console.error('خطأ في رفض الطلب:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  return {
    loading,
    error,
    fetchCreditStatus,
    approveOrder,
    rejectOrder
  };
};

// Hook مركب للطلبات المزدوجة
export const useAdvancedOrders = () => {
  const ordersHook = useOrders();
  const pricingHook = useOrderPricing();
  const wholesaleHook = useWholesaleOrders();

  // البحث في الطلبات
  const searchOrders = useCallback((query: string) => {
    return ordersHook.orders.filter(order => 
      order.order_number.toLowerCase().includes(query.toLowerCase()) ||
      order.customer_name.toLowerCase().includes(query.toLowerCase()) ||
      order.customer_email.toLowerCase().includes(query.toLowerCase())
    );
  }, [ordersHook.orders]);

  // فلترة الطلبات حسب النوع
  const filterOrdersByType = useCallback((type: 'retail' | 'wholesale' | 'all' = 'all') => {
    if (type === 'all') return ordersHook.orders;
    return ordersHook.orders.filter(order => order.order_type === type);
  }, [ordersHook.orders]);

  // فلترة الطلبات حسب الحالة
  const filterOrdersByStatus = useCallback((status: string) => {
    if (!status) return ordersHook.orders;
    return ordersHook.orders.filter(order => order.status === status);
  }, [ordersHook.orders]);

  // حساب إجمالي الطلبات
  const calculateTotalRevenue = useCallback((ordersList?: Order[]) => {
    const ordersToCalculate = ordersList || ordersHook.orders;
    return ordersToCalculate.reduce((total, order) => total + order.total_amount, 0);
  }, [ordersHook.orders]);

  // الحصول على الطلبات التي تحتاج موافقة
  const getPendingApprovals = useCallback(() => {
    return ordersHook.orders.filter(order => order.approval_status === 'pending');
  }, [ordersHook.orders]);

  return {
    // البيانات الأساسية
    ...ordersHook,
    ...pricingHook,
    ...wholesaleHook,

    // وظائف مساعدة
    searchOrders,
    filterOrdersByType,
    filterOrdersByStatus,
    calculateTotalRevenue,
    getPendingApprovals
  };
};