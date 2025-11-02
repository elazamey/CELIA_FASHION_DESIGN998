import React, { useState, useEffect } from 'react';
import {
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  UserGroupIcon,
  ChartBarIcon,
  LockClosedIcon,
  ClockIcon,
  EyeIcon,
  BellIcon,
  DocumentTextIcon,
  CpuChipIcon,
  SignalIcon,
  GlobeAltIcon,
} from '@heroicons/react/24/outline';
import { useSecurity, useSecurityAlerts, useAuditLogs } from '../../../hooks/useSecurity';

interface SecurityMetrics {
  totalAlerts: number;
  criticalAlerts: number;
  failedLogins: number;
  activeUsers: number;
  blockedIPs: number;
  sessionsActive: number;
  securityScore: number;
  threatsBlocked: number;
  dataProcessed: number;
  uptime: string;
}

interface RealTimeStats {
  requestsPerSecond: number;
  activeConnections: number;
  blockedAttempts: number;
  cpuUsage: number;
  memoryUsage: number;
  networkTraffic: number;
}

const SecurityDashboard: React.FC = () => {
  const {
    securityAlerts,
    auditLogs,
    securityEvents,
    refreshSecurityData,
    enableRealTimeMonitoring,
    disableRealTimeMonitoring,
    isRealTimeEnabled
  } = useSecurity();

  const { alerts: allAlerts, criticalAlerts } = useSecurityAlerts();
  const { logs: allLogs } = useAuditLogs();

  const [metrics, setMetrics] = useState<SecurityMetrics>({
    totalAlerts: 0,
    criticalAlerts: 0,
    failedLogins: 0,
    activeUsers: 0,
    blockedIPs: 0,
    sessionsActive: 0,
    securityScore: 95,
    threatsBlocked: 1247,
    dataProcessed: 0,
    uptime: '99.9%'
  });

  const [realTimeStats, setRealTimeStats] = useState<RealTimeStats>({
    requestsPerSecond: 0,
    activeConnections: 0,
    blockedAttempts: 0,
    cpuUsage: 0,
    memoryUsage: 0,
    networkTraffic: 0
  });

  const [timeRange, setTimeRange] = useState<'1h' | '24h' | '7d' | '30d'>('24h');
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // تحديث البيانات
  useEffect(() => {
    loadSecurityMetrics();
    if (isRealTimeEnabled) {
      enableRealTimeMonitoring();
    }
  }, [timeRange, isRealTimeEnabled]);

  // محاكاة البيانات في الوقت الفعلي
  useEffect(() => {
    if (isRealTimeEnabled) {
      const interval = setInterval(() => {
        setRealTimeStats(prev => ({
          requestsPerSecond: Math.floor(Math.random() * 100) + 50,
          activeConnections: Math.floor(Math.random() * 500) + 200,
          blockedAttempts: Math.floor(Math.random() * 10),
          cpuUsage: Math.floor(Math.random() * 30) + 20,
          memoryUsage: Math.floor(Math.random() * 40) + 30,
          networkTraffic: Math.floor(Math.random() * 1000) + 500
        }));
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [isRealTimeEnabled]);

  const loadSecurityMetrics = async () => {
    setLoading(true);
    try {
      // محاكاة تحميل البيانات
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMetrics(prev => ({
        ...prev,
        totalAlerts: allAlerts.length,
        criticalAlerts: criticalAlerts.length,
        failedLogins: allLogs.filter(log => log.action === 'LOGIN_FAILED').length,
        activeUsers: Math.floor(Math.random() * 100) + 50,
        blockedIPs: Math.floor(Math.random() * 20) + 5,
        sessionsActive: Math.floor(Math.random() * 200) + 100,
        dataProcessed: Math.floor(Math.random() * 1000000) + 500000
      }));

      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error loading security metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSecurityScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 75) return 'text-yellow-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  const getSecurityScoreBgColor = (score: number) => {
    if (score >= 90) return 'bg-green-100';
    if (score >= 75) return 'bg-yellow-100';
    if (score >= 60) return 'bg-orange-100';
    return 'bg-red-100';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <ShieldCheckIcon className="h-8 w-8 text-indigo-600 ml-3" />
            لوحة الأمان المتطورة
          </h1>
          <p className="mt-2 text-gray-600">
            مراقبة شاملة ومتطورة لأمان النظام والحماية المتقدمة
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          >
            <option value="1h">آخر ساعة</option>
            <option value="24h">آخر 24 ساعة</option>
            <option value="7d">آخر 7 أيام</option>
            <option value="30d">آخر 30 يوم</option>
          </select>
          <button
            onClick={() => isRealTimeEnabled ? disableRealTimeMonitoring() : enableRealTimeMonitoring()}
            className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white ${
              isRealTimeEnabled 
                ? 'bg-red-600 hover:bg-red-700' 
                : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            <SignalIcon className="h-4 w-4 ml-2" />
            {isRealTimeEnabled ? 'إيقاف المراقبة المباشرة' : 'تفعيل المراقبة المباشرة'}
          </button>
          <button
            onClick={loadSecurityMetrics}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
          >
            <ClockIcon className="h-4 w-4 ml-2" />
            تحديث البيانات
          </button>
        </div>
      </div>

      {/* Security Score */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-900">نقاط الأمان</h3>
            <p className="text-sm text-gray-500">التقييم الشامل لأمان النظام</p>
          </div>
          <div className={`rounded-full p-4 ${getSecurityScoreBgColor(metrics.securityScore)}`}>
            <div className={`text-3xl font-bold ${getSecurityScoreColor(metrics.securityScore)}`}>
              {metrics.securityScore}/100
            </div>
          </div>
        </div>
        <div className="mt-4">
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all duration-500 ${
                metrics.securityScore >= 90 ? 'bg-green-500' :
                metrics.securityScore >= 75 ? 'bg-yellow-500' :
                metrics.securityScore >= 60 ? 'bg-orange-500' : 'bg-red-500'
              }`}
              style={{ width: `${metrics.securityScore}%` }}
            ></div>
          </div>
          <div className="mt-2 flex justify-between text-sm text-gray-600">
            <span>ضعيف</span>
            <span>مقبول</span>
            <span>جيد</span>
            <span>ممتاز</span>
          </div>
        </div>
      </div>

      {/* Security Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ExclamationTriangleIcon className="h-6 w-6 text-red-500" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    إجمالي التنبيهات
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {metrics.totalAlerts}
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
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    التنبيهات الحرجة
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {metrics.criticalAlerts}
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
                <LockClosedIcon className="h-6 w-6 text-orange-500" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    محاولات فاشلة
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {metrics.failedLogins}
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
                <UserGroupIcon className="h-6 w-6 text-green-500" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    مستخدمين نشطين
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {metrics.activeUsers}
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
                <ShieldCheckIcon className="h-6 w-6 text-purple-500" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    IPs محجوبة
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {metrics.blockedIPs}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Monitoring */}
      {isRealTimeEnabled && (
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <SignalIcon className="h-5 w-5 text-green-500 ml-2" />
              المراقبة المباشرة
            </h3>
            <div className="flex items-center text-sm text-gray-500">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse ml-2"></div>
              مباشر • آخر تحديث: {lastUpdate.toLocaleTimeString('ar-SA')}
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">الطلبات/الثانية</p>
                  <p className="text-2xl font-bold text-indigo-600">
                    {realTimeStats.requestsPerSecond}
                  </p>
                </div>
                <ChartBarIcon className="h-8 w-8 text-indigo-500" />
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">اتصالات نشطة</p>
                  <p className="text-2xl font-bold text-green-600">
                    {realTimeStats.activeConnections}
                  </p>
                </div>
                <GlobeAltIcon className="h-8 w-8 text-green-500" />
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">محاولات محجوبة</p>
                  <p className="text-2xl font-bold text-red-600">
                    {realTimeStats.blockedAttempts}
                  </p>
                </div>
                <ShieldCheckIcon className="h-8 w-8 text-red-500" />
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">استخدام المعالج</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {realTimeStats.cpuUsage}%
                  </p>
                </div>
                <CpuChipIcon className="h-8 w-8 text-blue-500" />
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">استخدام الذاكرة</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {realTimeStats.memoryUsage}%
                  </p>
                </div>
                <ChartBarIcon className="h-8 w-8 text-purple-500" />
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">حركة الشبكة</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {realTimeStats.networkTraffic} KB/s
                  </p>
                </div>
                <SignalIcon className="h-8 w-8 text-orange-500" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Security Events Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4 flex items-center">
              <BellIcon className="h-5 w-5 text-red-500 ml-2" />
              أحدث التنبيهات الأمنية
            </h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {securityAlerts.slice(0, 10).map((alert) => (
                <div
                  key={alert.id}
                  className={`p-3 rounded-lg border-l-4 ${
                    alert.type === 'critical' 
                      ? 'border-red-500 bg-red-50' 
                      : alert.type === 'warning'
                      ? 'border-yellow-500 bg-yellow-50'
                      : 'border-blue-500 bg-blue-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900">
                        {alert.title}
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">
                        {alert.description}
                      </p>
                      <p className="text-xs text-gray-500 mt-2">
                        {new Date(alert.timestamp).toLocaleString('ar-SA')}
                      </p>
                    </div>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      alert.type === 'critical'
                        ? 'bg-red-100 text-red-800'
                        : alert.type === 'warning'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {alert.type}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4 flex items-center">
              <DocumentTextIcon className="h-5 w-5 text-blue-500 ml-2" />
              سجل الأنشطة الحديثة
            </h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {auditLogs.slice(0, 10).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
                >
                  <div className={`w-2 h-2 rounded-full ${
                    log.status === 'success' 
                      ? 'bg-green-500' 
                      : log.status === 'failed'
                      ? 'bg-red-500'
                      : 'bg-yellow-500'
                  }`}></div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900">
                        {log.userName}
                      </p>
                      <span className="text-xs text-gray-500">
                        {new Date(log.timestamp).toLocaleTimeString('ar-SA')}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {log.action} - {log.resource}
                    </p>
                    <p className="text-xs text-gray-500">
                      {log.ipAddress}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* System Health */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <CpuChipIcon className="h-5 w-5 text-green-500 ml-2" />
          صحة النظام
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">{metrics.securityScore}%</div>
            <div className="text-sm text-gray-500">درجة الأمان</div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div 
                className="bg-green-500 h-2 rounded-full" 
                style={{ width: `${metrics.securityScore}%` }}
              ></div>
            </div>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">{metrics.threatsBlocked.toLocaleString()}</div>
            <div className="text-sm text-gray-500">التهديدات المحجوبة</div>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">{(metrics.dataProcessed / 1000000).toFixed(1)}M</div>
            <div className="text-sm text-gray-500">البيانات المعالجة (MB)</div>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-indigo-600">{metrics.uptime}</div>
            <div className="text-sm text-gray-500">وقت التشغيل</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityDashboard;