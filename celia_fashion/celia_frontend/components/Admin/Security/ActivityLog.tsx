import React, { useState } from 'react';
import {
  UserIcon,
  ClockIcon,
  ComputerDesktopIcon,
  DocumentTextIcon,
  EyeIcon,
  ArrowDownTrayIcon,
  FunnelIcon,
} from '@heroicons/react/24/outline';

interface Activity {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  action: string;
  resource: string;
  details: any;
  ipAddress: string;
  userAgent: string;
  timestamp: string;
  status: 'success' | 'failed' | 'warning';
}

interface ActivityLogProps {
  activities: Activity[];
  showActions?: boolean;
  maxItems?: number;
}

const ActivityLog: React.FC<ActivityLogProps> = ({
  activities,
  showActions = true,
  maxItems = 50,
}) => {
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'success' | 'failed' | 'warning'>('all');
  const [filterAction, setFilterAction] = useState<string>('all');

  const filteredActivities = activities
    .filter(activity => {
      if (filterStatus !== 'all' && activity.status !== filterStatus) return false;
      if (filterAction !== 'all' && activity.action !== filterAction) return false;
      return true;
    })
    .slice(0, maxItems);

  const uniqueActions = [...new Set(activities.map(a => a.action))];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <div className="w-2 h-2 bg-green-500 rounded-full" />;
      case 'failed':
        return <div className="w-2 h-2 bg-red-500 rounded-full" />;
      case 'warning':
        return <div className="w-2 h-2 bg-yellow-500 rounded-full" />;
      default:
        return <div className="w-2 h-2 bg-gray-500 rounded-full" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'text-green-700 bg-green-50';
      case 'failed':
        return 'text-red-700 bg-red-50';
      case 'warning':
        return 'text-yellow-700 bg-yellow-50';
      default:
        return 'text-gray-700 bg-gray-50';
    }
  };

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const activityTime = new Date(timestamp);
    const diffMs = now.getTime() - activityTime.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) {
      return 'الآن';
    } else if (diffMins < 60) {
      return `منذ ${diffMins} دقيقة`;
    } else if (diffHours < 24) {
      return `منذ ${diffHours} ساعة`;
    } else if (diffDays < 7) {
      return `منذ ${diffDays} يوم`;
    } else {
      return activityTime.toLocaleDateString('ar-SA');
    }
  };

  const truncateText = (text: string, maxLength: number = 50) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const exportActivities = () => {
    const csvContent = [
      ['المستخدم', 'الإجراء', 'المورد', 'الحالة', 'الوقت', 'عنوان IP'],
      ...filteredActivities.map(activity => [
        activity.userName,
        activity.action,
        activity.resource,
        activity.status,
        new Date(activity.timestamp).toLocaleString('ar-SA'),
        activity.ipAddress,
      ])
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `activity-log-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      {showActions && (
        <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <FunnelIcon className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">فلترة:</span>
            </div>
            
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="block rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm"
            >
              <option value="all">جميع الحالات</option>
              <option value="success">نجح</option>
              <option value="failed">فشل</option>
              <option value="warning">تحذير</option>
            </select>

            <select
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              className="block rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm"
            >
              <option value="all">جميع الإجراءات</option>
              {uniqueActions.map(action => (
                <option key={action} value={action}>{action}</option>
              ))}
            </select>
          </div>

          <button
            onClick={exportActivities}
            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200"
          >
            <ArrowDownTrayIcon className="h-4 w-4 ml-1" />
            تصدير
          </button>
        </div>
      )}

      {/* Activities List */}
      <div className="space-y-3">
        {filteredActivities.length === 0 ? (
          <div className="text-center py-8">
            <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">لا توجد أنشطة</h3>
            <p className="mt-1 text-sm text-gray-500">
              لم يتم تسجيل أي أنشطة في الفترة المحددة
            </p>
          </div>
        ) : (
          filteredActivities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start space-x-4 p-4 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              {/* Status Indicator */}
              <div className="flex-shrink-0 mt-1">
                {getStatusIcon(activity.status)}
              </div>

              {/* Main Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center space-x-1">
                        <UserIcon className="h-4 w-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-900">
                          {activity.userName}
                        </span>
                      </div>
                      <span className="text-sm text-gray-500">•</span>
                      <span className="text-sm text-gray-600">
                        {truncateText(activity.action, 30)}
                      </span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(activity.status)}`}>
                        {activity.status}
                      </span>
                    </div>

                    <div className="mt-1 text-sm text-gray-500">
                      <span className="font-medium">{activity.resource}</span>
                      {activity.details && typeof activity.details === 'object' && (
                        <span className="ml-2">
                          {truncateText(JSON.stringify(activity.details), 40)}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex items-center space-x-4 text-xs text-gray-400">
                      <div className="flex items-center space-x-1">
                        <ClockIcon className="h-3 w-3" />
                        <span>{getTimeAgo(activity.timestamp)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <ComputerDesktopIcon className="h-3 w-3" />
                        <span>{activity.ipAddress}</span>
                      </div>
                    </div>
                  </div>

                  {showActions && (
                    <button
                      onClick={() => setSelectedActivity(activity)}
                      className="flex-shrink-0 p-1 text-gray-400 hover:text-gray-600"
                    >
                      <EyeIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Load More Button */}
      {activities.length > maxItems && (
        <div className="text-center pt-4">
          <button
            onClick={() => {
              // This would typically load more items
              console.log('Load more activities');
            }}
            className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            تحميل المزيد
          </button>
        </div>
      )}

      {/* Summary Stats */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-gray-900">
              {activities.length}
            </div>
            <div className="text-sm text-gray-500">إجمالي الأنشطة</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600">
              {activities.filter(a => a.status === 'success').length}
            </div>
            <div className="text-sm text-gray-500">نجح</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-red-600">
              {activities.filter(a => a.status === 'failed').length}
            </div>
            <div className="text-sm text-gray-500">فشل</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-yellow-600">
              {activities.filter(a => a.status === 'warning').length}
            </div>
            <div className="text-sm text-gray-500">تحذير</div>
          </div>
        </div>
      </div>

      {/* Activity Detail Modal */}
      {selectedActivity && (
        <ActivityDetailModal
          activity={selectedActivity}
          onClose={() => setSelectedActivity(null)}
        />
      )}
    </div>
  );
};

// Activity Detail Modal Component
interface ActivityDetailModalProps {
  activity: Activity;
  onClose: () => void;
}

const ActivityDetailModal: React.FC<ActivityDetailModalProps> = ({
  activity,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-2xl shadow-lg rounded-md bg-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">
            تفاصيل النشاط
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                المستخدم
              </label>
              <p className="mt-1 text-sm text-gray-900">
                {activity.userName} ({activity.userEmail})
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                الوقت
              </label>
              <p className="mt-1 text-sm text-gray-900">
                {new Date(activity.timestamp).toLocaleString('ar-SA')}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                الإجراء
              </label>
              <p className="mt-1 text-sm text-gray-900">{activity.action}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                المورد
              </label>
              <p className="mt-1 text-sm text-gray-900">{activity.resource}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                عنوان IP
              </label>
              <p className="mt-1 text-sm text-gray-900">{activity.ipAddress}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                حالة المتصفح
              </label>
              <p className="mt-1 text-sm text-gray-900">{activity.userAgent}</p>
            </div>
          </div>

          {activity.details && (
            <div>
              <label className="block text-sm font-medium text-gray-700">
                التفاصيل الإضافية
              </label>
              <pre className="mt-1 p-3 bg-gray-50 rounded-md text-sm text-gray-900 overflow-auto max-h-64">
                {JSON.stringify(activity.details, null, 2)}
              </pre>
            </div>
          )}
        </div>

        <div className="flex justify-end mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};

export default ActivityLog;