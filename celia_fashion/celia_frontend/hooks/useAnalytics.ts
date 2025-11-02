"""
Hook مخصص لإدارة البيانات التحليلية
يوفر وظائف شاملة لجلب وإدارة بيانات التحليلات
"""

import { useState, useEffect, useCallback, useRef } from 'react';

interface AnalyticsData {
  sales: {
    total_revenue: number;
    total_orders: number;
    average_order_value: number;
    daily_sales: Array<{
      date: string;
      revenue: number;
      orders: number;
    }>;
  };
  users: {
    total_users: number;
    new_users: number;
    active_users: number;
    user_timeline: Array<{
      date: string;
      new_users: number;
    }>;
  };
  products: {
    total_products: number;
    active_products: number;
    top_performing_products: Array<{
      name: string;
      total_sold: number;
      total_revenue: number;
    }>;
  };
  conversion: {
    overall_rate: number;
    funnel: Array<{
      stage: string;
      value: number;
      percentage: number;
    }>;
  };
  trends: {
    revenue_growth: number;
    user_growth: number;
    trend_direction: string;
  };
  summary: {
    total_revenue: number;
    total_orders: number;
    total_users: number;
    conversion_rate: number;
    growth_rate: number;
  };
}

interface RealTimeData {
  today_revenue: number;
  today_orders: number;
  active_users: number;
  recent_orders: Array<{
    id: number;
    order_number: string;
    total_amount: number;
    created_at: string;
    status: string;
  }>;
  system_status: string;
}

interface KPIData {
  id: string;
  title: string;
  value: number;
  previousValue?: number;
  unit?: string;
  format?: 'number' | 'currency' | 'percentage';
  trend?: 'up' | 'down' | 'stable';
  trendValue?: number;
  color?: 'blue' | 'green' | 'red' | 'yellow' | 'purple';
  icon?: React.ReactNode;
  description?: string;
  target?: number;
  status?: 'good' | 'warning' | 'critical' | 'neutral';
  lastUpdated?: Date;
}

interface ExportOptions {
  format: 'pdf' | 'excel' | 'csv' | 'json';
  include_charts: boolean;
  date_range: string;
  sections?: string[];
}

interface UseAnalyticsOptions {
  autoRefresh?: boolean;
  refreshInterval?: number;
  realTime?: boolean;
}

interface UseAnalyticsReturn {
  // البيانات
  data: AnalyticsData | null;
  realTimeData: RealTimeData | null;
  kpiData: KPIData[];
  loading: boolean;
  error: string | null;
  
  // الوظائف
  fetchAnalytics: (dateRange?: string) => Promise<void>;
  fetchRealTime: () => Promise<void>;
  exportData: (options: ExportOptions) => Promise<string>;
  refreshKPIs: () => void;
  
  // إدارة WebSocket
  connectWebSocket: () => void;
  disconnectWebSocket: () => void;
  isWebSocketConnected: boolean;
  
  // حالة التحديث
  lastUpdated: Date | null;
  isRefreshing: boolean;
  
  // المعالجة
  clearError: () => void;
  resetData: () => void;
}

const useAnalytics = (options: UseAnalyticsOptions = {}): UseAnalyticsReturn => {
  const {
    autoRefresh = true,
    refreshInterval = 30000, // 30 ثانية
    realTime = true
  } = options;

  // الحالة
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [realTimeData, setRealTimeData] = useState<RealTimeData | null>(null);
  const [kpiData, setKpiData] = useState<KPIData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isWebSocketConnected, setIsWebSocketConnected] = useState(false);

  // المراجع
  const wsRef = useRef<WebSocket | null>(null);
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);

  // تحويل البيانات التحليلية إلى KPIs
  const convertToKPIs = useCallback((analyticsData: AnalyticsData): KPIData[] => {
    if (!analyticsData) return [];

    const now = new Date();
    
    return [
      {
        id: 'total_revenue',
        title: 'إجمالي الإيرادات',
        value: analyticsData.summary.total_revenue,
        format: 'currency',
        trend: analyticsData.trends.revenue_growth > 0 ? 'up' : 'down',
        trendValue: Math.abs(analyticsData.trends.revenue_growth),
        color: 'green',
        description: 'إجمالي الإيرادات خلال الفترة المحددة',
        lastUpdated: now
      },
      {
        id: 'total_orders',
        title: 'إجمالي الطلبات',
        value: analyticsData.summary.total_orders,
        format: 'number',
        color: 'blue',
        description: 'عدد الطلبات المكتملة',
        lastUpdated: now
      },
      {
        id: 'conversion_rate',
        title: 'معدل التحويل',
        value: analyticsData.summary.conversion_rate,
        format: 'percentage',
        trend: analyticsData.summary.conversion_rate > 5 ? 'up' : 'down',
        color: analyticsData.summary.conversion_rate > 5 ? 'green' : 'yellow',
        description: 'نسبة التحويل من زوار إلى عملاء',
        lastUpdated: now
      },
      {
        id: 'active_users',
        title: 'المستخدمون النشطون',
        value: analyticsData.users.active_users,
        format: 'number',
        trend: analyticsData.trends.user_growth > 0 ? 'up' : 'down',
        trendValue: Math.abs(analyticsData.trends.user_growth),
        color: 'purple',
        description: 'المستخدمون النشطون في آخر 30 يوم',
        lastUpdated: now
      },
      {
        id: 'average_order_value',
        title: 'متوسط قيمة الطلب',
        value: analyticsData.sales.average_order_value,
        format: 'currency',
        color: 'blue',
        description: 'متوسط قيمة الطلب الواحد',
        lastUpdated: now
      },
      {
        id: 'growth_rate',
        title: 'معدل النمو',
        value: analyticsData.summary.growth_rate,
        format: 'percentage',
        trend: analyticsData.summary.growth_rate > 0 ? 'up' : 'down',
        color: analyticsData.summary.growth_rate > 0 ? 'green' : 'red',
        description: 'معدل نمو الأعمال الإجمالي',
        lastUpdated: now
      }
    ];
  }, []);

  // جلب بيانات التحليلات
  const fetchAnalytics = useCallback(async (dateRange: string = '30d') => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/admin/analytics/dashboard?range=${dateRange}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`خطأ في جلب البيانات: ${response.status}`);
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message || 'فشل في جلب البيانات');
      }

      setData(result.data);
      setKpiData(convertToKPIs(result.data));
      setLastUpdated(new Date());
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'خطأ غير معروف';
      setError(errorMessage);
      console.error('خطأ في جلب بيانات التحليلات:', err);
    } finally {
      setLoading(false);
    }
  }, [convertToKPIs]);

  // جلب البيانات المباشرة
  const fetchRealTime = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/analytics/real-time', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`خطأ في جلب البيانات المباشرة: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success) {
        setRealTimeData(result.data);
        setLastUpdated(new Date());
      }
      
    } catch (err) {
      console.error('خطأ في جلب البيانات المباشرة:', err);
    }
  }, []);

  // تصدير البيانات
  const exportData = useCallback(async (options: ExportOptions): Promise<string> => {
    try {
      setIsRefreshing(true);
      
      const response = await fetch('/api/admin/analytics/export', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          format: options.format,
          data_type: 'dashboard',
          date_range: options.date_range,
          include_charts: options.include_charts,
          sections: options.sections || []
        })
      });

      if (!response.ok) {
        throw new Error(`خطأ في التصدير: ${response.status}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `analytics-${options.date_range}.${options.format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      return url;
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'خطأ في التصدير';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  // تحديث KPIs
  const refreshKPIs = useCallback(() => {
    if (data) {
      setKpiData(convertToKPIs(data));
    }
  }, [data, convertToKPIs]);

  // الاتصال بـ WebSocket
  const connectWebSocket = useCallback(() => {
    if (!realTime) return;

    try {
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${wsProtocol}//${window.location.host}/api/admin/analytics/realtime`;
      
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        setIsWebSocketConnected(true);
        console.log('تم الاتصال بـ WebSocket');
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          
          if (message.type === 'notification') {
            // تحديث البيانات المباشرة
            fetchRealTime();
          }
        } catch (err) {
          console.error('خطأ في معالجة رسالة WebSocket:', err);
        }
      };

      wsRef.current.onclose = () => {
        setIsWebSocketConnected(false);
        console.log('تم قطع الاتصال بـ WebSocket');
        
        // محاولة إعادة الاتصال بعد 5 ثواني
        setTimeout(() => {
          connectWebSocket();
        }, 5000);
      };

      wsRef.current.onerror = (error) => {
        console.error('خطأ في WebSocket:', error);
        setIsWebSocketConnected(false);
      };
      
    } catch (err) {
      console.error('خطأ في الاتصال بـ WebSocket:', err);
    }
  }, [realTime, fetchRealTime]);

  // قطع الاتصال بـ WebSocket
  const disconnectWebSocket = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
      setIsWebSocketConnected(false);
    }
  }, []);

  // مسح الخطأ
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // إعادة تعيين البيانات
  const resetData = useCallback(() => {
    setData(null);
    setRealTimeData(null);
    setKpiData([]);
    setLastUpdated(null);
    setError(null);
  }, []);

  // إعداد التحديث التلقائي
  useEffect(() => {
    if (autoRefresh && !loading) {
      refreshTimerRef.current = setInterval(() => {
        fetchAnalytics();
        if (realTime) {
          fetchRealTime();
        }
      }, refreshInterval);

      return () => {
        if (refreshTimerRef.current) {
          clearInterval(refreshTimerRef.current);
        }
      };
    }
  }, [autoRefresh, refreshInterval, fetchAnalytics, fetchRealTime, loading, realTime]);

  // جلب البيانات الأولية
  useEffect(() => {
    fetchAnalytics();
    if (realTime) {
      fetchRealTime();
    }
  }, []); // تشغيل مرة واحدة عند التحميل

  // إعداد WebSocket
  useEffect(() => {
    if (realTime) {
      connectWebSocket();
      
      return () => {
        disconnectWebSocket();
      };
    }
  }, [realTime, connectWebSocket, disconnectWebSocket]);

  return {
    // البيانات
    data,
    realTimeData,
    kpiData,
    loading,
    error,
    
    // الوظائف
    fetchAnalytics,
    fetchRealTime,
    exportData,
    refreshKPIs,
    
    // إدارة WebSocket
    connectWebSocket,
    disconnectWebSocket,
    isWebSocketConnected,
    
    // حالة التحديث
    lastUpdated,
    isRefreshing,
    
    // المعالجة
    clearError,
    resetData
  };
};

export default useAnalytics;