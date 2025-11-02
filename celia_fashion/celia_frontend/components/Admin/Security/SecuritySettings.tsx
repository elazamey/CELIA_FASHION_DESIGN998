import React, { useState, useEffect } from 'react';
import {
  ShieldCheckIcon,
  LockClosedIcon,
  ClockIcon,
  GlobeAltIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import TwoFactorSetup from './TwoFactorSetup';

interface SecuritySettingsData {
  twoFactorEnabled: boolean;
  passwordPolicy: {
    minLength: number;
    requireUppercase: boolean;
    requireLowercase: boolean;
    requireNumbers: boolean;
    requireSymbols: boolean;
    preventReuse: number;
    expiryDays: number;
  };
  sessionSettings: {
    maxSessionDuration: number;
    concurrentSessions: number;
    rememberMeDuration: number;
    sessionTimeoutWarning: number;
  };
  ipRestrictions: {
    enabled: boolean;
    allowedIPs: string[];
    blockedIPs: string[];
  };
  securityAlerts: {
    failedLogins: boolean;
    newDeviceLogins: boolean;
    passwordChanges: boolean;
    adminActions: boolean;
  };
}

const SecuritySettings: React.FC = () => {
  const [settings, setSettings] = useState<SecuritySettingsData>({
    twoFactorEnabled: false,
    passwordPolicy: {
      minLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSymbols: false,
      preventReuse: 5,
      expiryDays: 90,
    },
    sessionSettings: {
      maxSessionDuration: 480, // 8 hours in minutes
      concurrentSessions: 3,
      rememberMeDuration: 30, // days
      sessionTimeoutWarning: 15, // minutes before timeout
    },
    ipRestrictions: {
      enabled: false,
      allowedIPs: [],
      blockedIPs: [],
    },
    securityAlerts: {
      failedLogins: true,
      newDeviceLogins: true,
      passwordChanges: true,
      adminActions: true,
    },
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showTwoFactorSetup, setShowTwoFactorSetup] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [newIP, setNewIP] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/security/settings');
      const data = await response.json();
      
      if (data.success) {
        setSettings(data.settings);
      }
    } catch (error) {
      console.error('Error fetching security settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      const response = await fetch('/api/admin/security/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        alert('تم حفظ الإعدادات بنجاح');
      } else {
        alert('حدث خطأ أثناء حفظ الإعدادات');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('حدث خطأ أثناء حفظ الإعدادات');
    } finally {
      setSaving(false);
    }
  };

  const updatePasswordPolicy = (field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      passwordPolicy: {
        ...prev.passwordPolicy,
        [field]: value,
      },
    }));
  };

  const updateSessionSettings = (field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      sessionSettings: {
        ...prev.sessionSettings,
        [field]: value,
      },
    }));
  };

  const addIP = (type: 'allowed' | 'blocked') => {
    if (!newIP.trim()) return;
    
    const updatedSettings = { ...settings };
    const ipList = type === 'allowed' 
      ? updatedSettings.ipRestrictions.allowedIPs 
      : updatedSettings.ipRestrictions.blockedIPs;
    
    if (!ipList.includes(newIP.trim())) {
      if (type === 'allowed') {
        updatedSettings.ipRestrictions.allowedIPs.push(newIP.trim());
        // Remove from blocked if it exists
        updatedSettings.ipRestrictions.blockedIPs = updatedSettings.ipRestrictions.blockedIPs.filter(ip => ip !== newIP.trim());
      } else {
        updatedSettings.ipRestrictions.blockedIPs.push(newIP.trim());
        // Remove from allowed if it exists
        updatedSettings.ipRestrictions.allowedIPs = updatedSettings.ipRestrictions.allowedIPs.filter(ip => ip !== newIP.trim());
      }
      
      setSettings(updatedSettings);
      setNewIP('');
    }
  };

  const removeIP = (type: 'allowed' | 'blocked', ip: string) => {
    const updatedSettings = { ...settings };
    if (type === 'allowed') {
      updatedSettings.ipRestrictions.allowedIPs = updatedSettings.ipRestrictions.allowedIPs.filter(i => i !== ip);
    } else {
      updatedSettings.ipRestrictions.blockedIPs = updatedSettings.ipRestrictions.blockedIPs.filter(i => i !== ip);
    }
    setSettings(updatedSettings);
  };

  const toggleSecurityAlert = (alert: string) => {
    setSettings(prev => ({
      ...prev,
      securityAlerts: {
        ...prev.securityAlerts,
        [alert]: !prev.securityAlerts[alert as keyof typeof prev.securityAlerts],
      },
    }));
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
          <h3 className="text-lg font-medium text-gray-900">إعدادات الأمان</h3>
          <p className="text-sm text-gray-500">
            تكوين سياسات الأمان وإعدادات الحماية
          </p>
        </div>
        <button
          onClick={saveSettings}
          disabled={saving}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
        >
          {saving ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white ml-2"></div>
              جاري الحفظ...
            </>
          ) : (
            'حفظ الإعدادات'
          )}
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'general', name: 'عام', icon: ShieldCheckIcon },
            { id: 'password', name: 'كلمة المرور', icon: LockClosedIcon },
            { id: 'session', name: 'الجلسات', icon: ClockIcon },
            { id: 'ip', name: 'IP Restrictions', icon: GlobeAltIcon },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`${
                activeTab === tab.id
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* General Settings */}
      {activeTab === 'general' && (
        <div className="space-y-6">
          {/* Two-Factor Authentication */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <ShieldCheckIcon className="h-6 w-6 text-indigo-600" />
                <div>
                  <h4 className="text-lg font-medium text-gray-900">
                    المصادقة الثنائية
                  </h4>
                  <p className="text-sm text-gray-500">
                    حماية إضافية لحسابك باستخدام تطبيق المصادقة
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {settings.twoFactorEnabled ? (
                  <>
                    <CheckCircleIcon className="h-5 w-5 text-green-500" />
                    <span className="text-sm text-green-600 font-medium">مفعل</span>
                  </>
                ) : (
                  <>
                    <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />
                    <span className="text-sm text-yellow-600 font-medium">غير مفعل</span>
                  </>
                )}
              </div>
            </div>
            <div className="mt-4">
              {!settings.twoFactorEnabled ? (
                <button
                  onClick={() => setShowTwoFactorSetup(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  تفعيل المصادقة الثنائية
                </button>
              ) : (
                <button
                  onClick={() => setShowTwoFactorSetup(true)}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  إعادة إعداد
                </button>
              )}
            </div>
          </div>

          {/* Security Alerts */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">
              تنبيهات الأمان
            </h4>
            <div className="space-y-4">
              {[
                { key: 'failedLogins', label: 'محاولات تسجيل دخول فاشلة' },
                { key: 'newDeviceLogins', label: 'تسجيل دخول من جهاز جديد' },
                { key: 'passwordChanges', label: 'تغيير كلمة المرور' },
                { key: 'adminActions', label: 'إجراءات المدير' },
              ].map((alert) => (
                <div key={alert.key} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">{alert.label}</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.securityAlerts[alert.key as keyof typeof settings.securityAlerts]}
                      onChange={() => toggleSecurityAlert(alert.key)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Password Policy */}
      {activeTab === 'password' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="text-lg font-medium text-gray-900 mb-6">
            سياسات كلمة المرور
          </h4>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                الحد الأدنى للطول
              </label>
              <input
                type="number"
                min="6"
                max="128"
                value={settings.passwordPolicy.minLength}
                onChange={(e) => updatePasswordPolicy('minLength', parseInt(e.target.value))}
                className="mt-1 block w-32 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-4">
              {[
                { key: 'requireUppercase', label: 'تطلب حرف كبير' },
                { key: 'requireLowercase', label: 'تطلب حرف صغير' },
                { key: 'requireNumbers', label: 'تطلب رقم' },
                { key: 'requireSymbols', label: 'تطلب رمز خاص' },
              ].map((req) => (
                <div key={req.key} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">{req.label}</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.passwordPolicy[req.key as keyof typeof settings.passwordPolicy] as boolean}
                      onChange={(e) => updatePasswordPolicy(req.key, e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  عدد كلمات المرور المحفوظة
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={settings.passwordPolicy.preventReuse}
                  onChange={(e) => updatePasswordPolicy('preventReuse', parseInt(e.target.value))}
                  className="mt-1 block w-32 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
                <p className="mt-1 text-xs text-gray-500">
                  عدد كلمات المرور السابقة التي لا يمكن استخدامها
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  انتهاء صلاحية كلمة المرور (يوم)
                </label>
                <input
                  type="number"
                  min="0"
                  max="365"
                  value={settings.passwordPolicy.expiryDays}
                  onChange={(e) => updatePasswordPolicy('expiryDays', parseInt(e.target.value))}
                  className="mt-1 block w-32 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
                <p className="mt-1 text-xs text-gray-500">
                  0 = بدون انتهاء صلاحية
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Session Settings */}
      {activeTab === 'session' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="text-lg font-medium text-gray-900 mb-6">
            إعدادات الجلسات
          </h4>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  مدة الجلسة القصوى (دقيقة)
                </label>
                <input
                  type="number"
                  min="30"
                  max="1440"
                  value={settings.sessionSettings.maxSessionDuration}
                  onChange={(e) => updateSessionSettings('maxSessionDuration', parseInt(e.target.value))}
                  className="mt-1 block w-48 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
                <p className="mt-1 text-xs text-gray-500">
                  {Math.floor(settings.sessionSettings.maxSessionDuration / 60)} ساعة و {settings.sessionSettings.maxSessionDuration % 60} دقيقة
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  عدد الجلسات المتزامنة
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={settings.sessionSettings.concurrentSessions}
                  onChange={(e) => updateSessionSettings('concurrentSessions', parseInt(e.target.value))}
                  className="mt-1 block w-32 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  مدة "تذكرني" (يوم)
                </label>
                <input
                  type="number"
                  min="1"
                  max="365"
                  value={settings.sessionSettings.rememberMeDuration}
                  onChange={(e) => updateSessionSettings('rememberMeDuration', parseInt(e.target.value))}
                  className="mt-1 block w-32 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  تحذير انتهاء الجلسة (دقيقة)
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={settings.sessionSettings.sessionTimeoutWarning}
                  onChange={(e) => updateSessionSettings('sessionTimeoutWarning', parseInt(e.target.value))}
                  className="mt-1 block w-32 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* IP Restrictions */}
      {activeTab === 'ip' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="text-lg font-medium text-gray-900 mb-6">
            قيود عنوان IP
          </h4>
          
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h5 className="text-sm font-medium text-gray-900">
                  تفعيل قيود IP
                </h5>
                <p className="text-xs text-gray-500">
                  السماح أو منع الوصول من عناوين IP محددة
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.ipRestrictions.enabled}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    ipRestrictions: {
                      ...prev.ipRestrictions,
                      enabled: e.target.checked,
                    },
                  }))}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            {settings.ipRestrictions.enabled && (
              <div className="space-y-6">
                {/* Add IP */}
                <div className="flex items-end space-x-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700">
                      إضافة عنوان IP
                    </label>
                    <input
                      type="text"
                      value={newIP}
                      onChange={(e) => setNewIP(e.target.value)}
                      placeholder="192.168.1.1"
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    />
                  </div>
                  <button
                    onClick={() => addIP('allowed')}
                    className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                  >
                    السماح
                  </button>
                  <button
                    onClick={() => addIP('blocked')}
                    className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
                  >
                    منع
                  </button>
                </div>

                {/* Allowed IPs */}
                <div>
                  <h5 className="text-sm font-medium text-gray-900 mb-3">
                    عناوين IP المسموحة
                  </h5>
                  <div className="space-y-2">
                    {settings.ipRestrictions.allowedIPs.length === 0 ? (
                      <p className="text-sm text-gray-500">لا توجد عناوين IP مسموحة</p>
                    ) : (
                      settings.ipRestrictions.allowedIPs.map((ip) => (
                        <div key={ip} className="flex items-center justify-between bg-green-50 p-2 rounded">
                          <span className="text-sm text-green-800">{ip}</span>
                          <button
                            onClick={() => removeIP('allowed', ip)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <XMarkIcon className="h-4 w-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Blocked IPs */}
                <div>
                  <h5 className="text-sm font-medium text-gray-900 mb-3">
                    عناوين IP المحجوبة
                  </h5>
                  <div className="space-y-2">
                    {settings.ipRestrictions.blockedIPs.length === 0 ? (
                      <p className="text-sm text-gray-500">لا توجد عناوين IP محجوبة</p>
                    ) : (
                      settings.ipRestrictions.blockedIPs.map((ip) => (
                        <div key={ip} className="flex items-center justify-between bg-red-50 p-2 rounded">
                          <span className="text-sm text-red-800">{ip}</span>
                          <button
                            onClick={() => removeIP('blocked', ip)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <XMarkIcon className="h-4 w-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Two-Factor Setup Modal */}
      {showTwoFactorSetup && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <TwoFactorSetup
              onSetupComplete={() => {
                setShowTwoFactorSetup(false);
                fetchSettings(); // Refresh settings to reflect 2FA status
              }}
              onCancel={() => setShowTwoFactorSetup(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default SecuritySettings;