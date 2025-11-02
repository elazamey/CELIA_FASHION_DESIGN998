import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import {
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  UserGroupIcon,
  ChartBarIcon,
  LockClosedIcon,
  ClockIcon,
  CogIcon,
  BellIcon,
  DocumentTextIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import AdminLayout from '../../../components/Layout/AdminLayout';
import SecurityDashboard from '../../../components/Admin/Security/SecurityDashboard';
import SecurityAlerts from '../../../components/Admin/Security/SecurityAlerts';
import ActivityLog from '../../../components/Admin/Security/ActivityLog';
import SecuritySettings from '../../../components/Admin/Security/SecuritySettings';
import TwoFactorSetup from '../../../components/Admin/Security/TwoFactorSetup';
import { useSecurity, useSecurityAlerts } from '../../../hooks/useSecurity';

const SecurityPage: React.FC = () => {
  const {
    securityAlerts,
    auditLogs,
    securityEvents,
    securitySettings,
    refreshSecurityData,
    resolveAlert,
    blockIP,
    unblockIP,
    updateSecuritySettings
  } = useSecurity();

  const { alerts, criticalAlerts } = useSecurityAlerts();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [showTwoFactorSetup, setShowTwoFactorSetup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // تحديث البيانات عند تغيير الصفحة
  useEffect(() => {
    loadSecurityData();
  }, [activeTab]);

  const loadSecurityData = async () => {
    setLoading(true);
    try {
      await refreshSecurityData();
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error loading security data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResolveAlert = async (alertId: string) => {
    const success = await resolveAlert(alertId);
    if (success) {
      // تحديث البيانات
      await refreshSecurityData();
    }
  };

  const handleBlockIP = async (ip: string) => {
    const success = await blockIP(ip);
    if (success) {
      await refreshSecurityData();
    }
  };

  const handleUnblockIP = async (ip: string) => {
    const success = await unblockIP(ip);
    if (success) {
      await refreshSecurityData();
    }
  };

  const tabs = [
    {
      id: 'dashboard',
      name: 'لوحة الأمان',
      icon: ShieldCheckIcon,
      count: null
    },
    {
      id: 'alerts',
      name: 'التنبيهات الأمنية',
      icon: BellIcon,
      count: alerts.filter(a => !a.resolved).length
    },
    {
      id: 'logs',
      name: 'سجل الأنشطة',
      icon: DocumentTextIcon,
      count: null
    },
    {
      id: 'settings',
      name: 'إعدادات الأمان',
      icon: CogIcon,
      count: null
    }
  ];

  return (
    <>
      <Head>
        <title>إدارة الأمان - Celia Fashion Admin</title>
        <meta name="description" content="نظام إدارة الأمان المتطور والحماية الشاملة" />
      </Head>

      <AdminLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <ShieldCheckIcon className="h-8 w-8 text-indigo-600 ml-3" />
                إدارة الأمان المتطورة
              </h1>
              <p className="mt-2 text-gray-600">
                نظام حماية شامل ومتطور مع مراقبة فورية وتحليل متقدم
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-500">
                آخر تحديث: {lastUpdate.toLocaleString('ar-SA')}
              </div>
              <button
                onClick={loadSecurityData}
                disabled={loading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
              >
                <ClockIcon className={`h-4 w-4 ml-2 ${loading ? 'animate-spin' : ''}`} />
                تحديث البيانات
              </button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <ExclamationTriangleIcon className="h-6 w-6 text-red-500" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        التنبيهات النشطة
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {alerts.filter(a => !a.resolved).length}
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
                        تنبيهات حرجة
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {criticalAlerts.length}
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
                        الجلسات النشطة
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {auditLogs.filter(log => 
                          log.status === 'success' && 
                          new Date(log.timestamp) > new Date(Date.now() - 24 * 60 * 60 * 1000)
                        ).length}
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
                    <ChartBarIcon className="h-6 w-6 text-blue-500" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        الأحداث الأمنية
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {securityEvents.length}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Security Tabs */}
          <div className="bg-white shadow rounded-lg">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8 px-6 pt-4">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`${
                      activeTab === tab.id
                        ? 'border-indigo-500 text-indigo-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors`}
                  >
                    <tab.icon className="h-5 w-5" />
                    <span>{tab.name}</span>
                    {tab.count !== null && tab.count > 0 && (
                      <span className="bg-red-100 text-red-600 py-0.5 px-2.5 rounded-full text-xs font-medium">
                        {tab.count}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>

            <div className="p-6">
              {/* Dashboard Tab */}
              {activeTab === 'dashboard' && (
                <SecurityDashboard />
              )}

              {/* Alerts Tab */}
              {activeTab === 'alerts' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900">
                      التنبيهات الأمنية
                    </h3>
                    <div className="text-sm text-gray-500">
                      {alerts.filter(a => !a.resolved).length} تنبيه غير محلوح
                    </div>
                  </div>
                  <SecurityAlerts
                    alerts={alerts}
                    onResolve={handleResolveAlert}
                    onBlockIP={handleBlockIP}
                  />
                </div>
              )}

              {/* Logs Tab */}
              {activeTab === 'logs' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900">
                      سجل الأنشطة الأمنية
                    </h3>
                    <div className="flex items-center space-x-4">
                      <select className="rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm">
                        <option>جميع الأنشطة</option>
                        <option>إجراءات المستخدمين</option>
                        <option>أحداث الأمان</option>
                        <option>محاولات الدخول</option>
                      </select>
                      <button className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                        <DocumentTextIcon className="h-4 w-4 ml-1" />
                        تصدير
                      </button>
                    </div>
                  </div>
                  <ActivityLog
                    activities={auditLogs}
                    showActions={true}
                    maxItems={100}
                  />
                </div>
              )}

              {/* Settings Tab */}
              {activeTab === 'settings' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900">
                      إعدادات الأمان
                    </h3>
                    <button
                      onClick={() => setShowTwoFactorSetup(true)}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                    >
                      <LockClosedIcon className="h-4 w-4 ml-2" />
                      إعداد المصادقة الثنائية
                    </button>
                  </div>
                  <SecuritySettings />
                </div>
              )}
            </div>
          </div>

          {/* Emergency Actions */}
          {criticalAlerts.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start">
                <ExclamationTriangleIcon className="h-5 w-5 text-red-400 mt-0.5" />
                <div className="ml-3 flex-1">
                  <h3 className="text-sm font-medium text-red-800">
                    تحذير أمني عاجل
                  </h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>
                      يوجد {criticalAlerts.length} تنبيه أمني حرج يتطلب انتباهاً فورياً.
                      يُنصح بمراجعة التنبيهات واتخاذ الإجراءات اللازمة فوراً.
                    </p>
                  </div>
                  <div className="mt-4">
                    <button
                      onClick={() => setActiveTab('alerts')}
                      className="text-sm bg-red-100 text-red-800 px-3 py-1 rounded-md hover:bg-red-200 transition-colors"
                    >
                      مراجعة التنبيهات الحرجة
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Two-Factor Setup Modal */}
        {showTwoFactorSetup && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
              <TwoFactorSetup
                onSetupComplete={() => {
                  setShowTwoFactorSetup(false);
                  loadSecurityData(); // Refresh data to reflect 2FA status
                }}
                onCancel={() => setShowTwoFactorSetup(false)}
              />
            </div>
          </div>
        )}
      </AdminLayout>
    </>
  );
};

export default SecurityPage;