import React, { useState } from 'react';
import {
  ExclamationTriangleIcon,
  ShieldExclamationIcon,
  EyeIcon,
  XMarkIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

interface SecurityAlert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  timestamp: string;
  resolved: boolean;
  source?: string;
  affectedUser?: string;
}

interface SecurityAlertsProps {
  alerts: SecurityAlert[];
  onResolve: (alertId: string) => void;
  onBlockIP: (ip: string) => void;
}

const SecurityAlerts: React.FC<SecurityAlertsProps> = ({
  alerts,
  onResolve,
  onBlockIP,
}) => {
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');
  const [expandedAlert, setExpandedAlert] = useState<string | null>(null);

  const filteredAlerts = alerts.filter(alert => 
    filter === 'all' || alert.type === filter
  );

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical':
        return <ShieldExclamationIcon className="h-6 w-6 text-red-500" />;
      case 'warning':
        return <ExclamationTriangleIcon className="h-6 w-6 text-yellow-500" />;
      default:
        return <ExclamationTriangleIcon className="h-6 w-6 text-blue-500" />;
    }
  };

  const getAlertBorderColor = (type: string) => {
    switch (type) {
      case 'critical':
        return 'border-l-red-500 bg-red-50';
      case 'warning':
        return 'border-l-yellow-500 bg-yellow-50';
      default:
        return 'border-l-blue-500 bg-blue-50';
    }
  };

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const alertTime = new Date(timestamp);
    const diffMs = now.getTime() - alertTime.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) {
      return `منذ ${diffMins} دقيقة`;
    } else if (diffHours < 24) {
      return `منذ ${diffHours} ساعة`;
    } else {
      return `منذ ${diffDays} يوم`;
    }
  };

  const resolveAlert = (alertId: string) => {
    onResolve(alertId);
  };

  const blockIPAddress = (ip: string) => {
    if (confirm(`هل أنت متأكد من حجب عنوان IP: ${ip}؟`)) {
      onBlockIP(ip);
    }
  };

  return (
    <div className="space-y-4">
      {/* Filter Tabs */}
      <div className="flex space-x-4 border-b border-gray-200">
        {[
          { key: 'all', label: 'الكل', count: alerts.length },
          { key: 'critical', label: 'حرج', count: alerts.filter(a => a.type === 'critical').length },
          { key: 'warning', label: 'تحذير', count: alerts.filter(a => a.type === 'warning').length },
          { key: 'info', label: 'معلومات', count: alerts.filter(a => a.type === 'info').length },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key as any)}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              filter === tab.key
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className="ml-2 bg-gray-100 text-gray-900 py-0.5 px-2.5 rounded-full text-xs">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Alerts List */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="text-center py-8">
            <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">لا توجد تنبيهات</h3>
            <p className="mt-1 text-sm text-gray-500">
              {filter === 'all' 
                ? 'النظام يعمل بشكل آمن بدون تنبيهات'
                : `لا توجد تنبيهات من نوع "${filter}"`
              }
            </p>
          </div>
        ) : (
          filteredAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`border-l-4 p-4 rounded-r-lg ${
                alert.resolved ? 'opacity-60' : ''
              } ${getAlertBorderColor(alert.type)}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    {getAlertIcon(alert.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-sm font-medium text-gray-900">
                        {alert.title}
                      </h3>
                      {alert.resolved && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                          تم الحل
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-gray-600">
                      {alert.description}
                    </p>
                    <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                      <div className="flex items-center">
                        <ClockIcon className="h-3 w-3 ml-1" />
                        {getTimeAgo(alert.timestamp)}
                      </div>
                      {alert.source && (
                        <div>المصدر: {alert.source}</div>
                      )}
                      {alert.affectedUser && (
                        <div>المستخدم المتأثر: {alert.affectedUser}</div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setExpandedAlert(
                      expandedAlert === alert.id ? null : alert.id
                    )}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <EyeIcon className="h-4 w-4" />
                  </button>
                  {!alert.resolved && (
                    <>
                      {alert.source?.includes('IP:') && (
                        <button
                          onClick={() => blockIPAddress(alert.source?.split('IP: ')[1] || '')}
                          className="text-red-600 hover:text-red-800 text-xs font-medium"
                        >
                          حجب IP
                        </button>
                      )}
                      <button
                        onClick={() => resolveAlert(alert.id)}
                        className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-indigo-700 bg-indigo-100 hover:bg-indigo-200"
                      >
                        <XMarkIcon className="h-3 w-3 ml-1" />
                        حل
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Expanded Details */}
              {expandedAlert === alert.id && (
                <div className="mt-4 p-3 bg-white rounded border">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">
                    تفاصيل إضافية
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="font-medium text-gray-700">النوع:</span>
                      <span className="ml-2 text-gray-600">{alert.type}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">الوقت:</span>
                      <span className="ml-2 text-gray-600">
                        {new Date(alert.timestamp).toLocaleString('ar-SA')}
                      </span>
                    </div>
                    {alert.source && (
                      <div>
                        <span className="font-medium text-gray-700">المصدر:</span>
                        <span className="ml-2 text-gray-600">{alert.source}</span>
                      </div>
                    )}
                    {alert.affectedUser && (
                      <div>
                        <span className="font-medium text-gray-700">المستخدم المتأثر:</span>
                        <span className="ml-2 text-gray-600">{alert.affectedUser}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Statistics */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-gray-900">
              {alerts.filter(a => !a.resolved).length}
            </div>
            <div className="text-sm text-gray-500">تنبيهات غير محلولة</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-red-600">
              {alerts.filter(a => a.type === 'critical' && !a.resolved).length}
            </div>
            <div className="text-sm text-gray-500">تنبيهات حرجة</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-yellow-600">
              {alerts.filter(a => a.type === 'warning' && !a.resolved).length}
            </div>
            <div className="text-sm text-gray-500">تحذيرات</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600">
              {alerts.filter(a => a.resolved).length}
            </div>
            <div className="text-sm text-gray-500">تم حلها</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityAlerts;