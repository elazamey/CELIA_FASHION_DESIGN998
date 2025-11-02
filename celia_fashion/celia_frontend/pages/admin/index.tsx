import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  UsersIcon,
  ShoppingBagIcon,
  DocumentTextIcon,
  CurrencyDollarIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  ActivityIcon,
  EyeIcon,
  ShoppingCartIcon,
  HeartIcon,
  PlusIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';
import AdminLayout from '../../components/Admin/Layout';
import { useAdmin, useAdminStats, useKPIs, useQuickActions, useRecentActivities } from '../../hooks/useAdmin';
import { AdminStats as AdminStatsType } from '../../types/admin';

// Color palette for charts
const CHART_COLORS = {
  primary: '#8B5CF6',
  secondary: '#EC4899',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',
  purple: '#A855F7',
  pink: '#EC4899',
};

// Sample data for charts
const sampleChartData = {
  userGrowth: [
    { label: 'يناير', value: 400 },
    { label: 'فبراير', value: 300 },
    { label: 'مارس', value: 200 },
    { label: 'أبريل', value: 278 },
    { label: 'مايو', value: 189 },
    { label: 'يونيو', value: 239 },
  ],
  revenueGrowth: [
    { label: 'يناير', value: 2400 },
    { label: 'فبراير', value: 1398 },
    { label: 'مارس', value: 9800 },
    { label: 'أبريل', value: 3908 },
    { label: 'مايو', value: 4800 },
    { label: 'يونيو', value: 3800 },
  ],
  categoryDistribution: [
    { name: 'فساتين', value: 45, color: CHART_COLORS.primary },
    { name: 'قمصان', value: 25, color: CHART_COLORS.secondary },
    { name: 'أحذية', value: 20, color: CHART_COLORS.success },
    { name: 'إكسسوارات', value: 10, color: CHART_COLORS.warning },
  ],
  topProducts: [
    { label: 'فستان سهرة', value: 240 },
    { label: 'قميص قطني', value: 180 },
    { label: 'حذاء رياضي', value: 150 },
    { label: 'حقيبة يد', value: 120 },
    { label: 'قبعة صيفية', value: 90 },
  ],
  trafficSources: [
    { name: 'البحث العضوي', value: 60, color: CHART_COLORS.primary },
    { name: 'وسائل التواصل', value: 25, color: CHART_COLORS.secondary },
    { name: 'الإعلانات المدفوعة', value: 10, color: CHART_COLORS.success },
    { name: 'التسويق المباشر', value: 5, color: CHART_COLORS.warning },
  ],
};

const AdminDashboard: React.FC = () => {
  const { dashboardData, refreshDashboardData } = useAdmin();
  const { data: stats, isLoading: statsLoading } = useAdminStats();
  const { kpis, initializeKPIs } = useKPIs();
  const { actions } = useQuickActions();
  const { activities } = useRecentActivities();

  useEffect(() => {
    if (stats && kpis.length === 0) {
      initializeKPIs(stats);
    }
  }, [stats, kpis.length, initializeKPIs]);

  const getIconComponent = (iconName: string) => {
    const icons = {
      Users: UsersIcon,
      ShoppingBag: ShoppingBagIcon,
      FileText: DocumentTextIcon,
      DollarSign: CurrencyDollarIcon,
      TrendingUp: TrendingUpIcon,
      ShoppingCart: ShoppingCartIcon,
      Heart: HeartIcon,
      Plus: PlusIcon,
    };
    return icons[iconName as keyof typeof icons] || ActivityIcon;
  };

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'bg-blue-500 text-blue-600 bg-blue-50',
      green: 'bg-green-500 text-green-600 bg-green-50',
      yellow: 'bg-yellow-500 text-yellow-600 bg-yellow-50',
      red: 'bg-red-500 text-red-600 bg-red-50',
      purple: 'bg-purple-500 text-purple-600 bg-purple-50',
      indigo: 'bg-indigo-500 text-indigo-600 bg-indigo-50',
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  if (statsLoading) {
    return (
      <AdminLayout title="لوحة التحكم">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="لوحة التحكم">
      <div className="space-y-8">
        {/* KPIs Section */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {kpis.map((kpi, index) => {
            const Icon = getIconComponent(kpi.icon);
            const colorClasses = getColorClasses(kpi.color).split(' ');
            const isPositive = kpi.changeType === 'increase';
            const TrendIcon = isPositive ? TrendingUpIcon : TrendingDownIcon;
            
            return (
              <motion.div
                key={kpi.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
              >
                <div className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className={`${colorClasses[0]} p-3 rounded-md`}>
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                    </div>
                    <div className="mr-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          {kpi.title}
                        </dt>
                        <dd>
                          <div className="text-lg font-medium text-gray-900">
                            {kpi.value}
                          </div>
                        </dd>
                      </dl>
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <div className="flex items-center">
                      <TrendIcon 
                        className={`h-4 w-4 ${isPositive ? 'text-green-500' : 'text-red-500'}`}
                      />
                      <span className={`text-sm font-medium mr-1 ${
                        isPositive ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {Math.abs(kpi.change)}%
                      </span>
                      <span className="text-sm text-gray-500 mr-2">
                        مقارنة بالشهر الماضي
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* User Growth Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-6 shadow-sm rounded-lg border border-gray-200"
          >
            <h3 className="text-lg font-medium text-gray-900 mb-4">نمو المستخدمين</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={sampleChartData.userGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis 
                  dataKey="label" 
                  stroke="#6b7280"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#6b7280"
                  fontSize={12}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '6px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={CHART_COLORS.primary}
                  fill={CHART_COLORS.primary}
                  fillOpacity={0.1}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Revenue Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white p-6 shadow-sm rounded-lg border border-gray-200"
          >
            <h3 className="text-lg font-medium text-gray-900 mb-4">نمو الإيرادات</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={sampleChartData.revenueGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis 
                  dataKey="label" 
                  stroke="#6b7280"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#6b7280"
                  fontSize={12}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '6px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={CHART_COLORS.secondary}
                  strokeWidth={3}
                  dot={{ fill: CHART_COLORS.secondary, strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Category Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white p-6 shadow-sm rounded-lg border border-gray-200"
          >
            <h3 className="text-lg font-medium text-gray-900 mb-4">توزيع المنتجات</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={sampleChartData.categoryDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {sampleChartData.categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Top Products */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white p-6 shadow-sm rounded-lg border border-gray-200"
          >
            <h3 className="text-lg font-medium text-gray-900 mb-4">المنتجات الأكثر مبيعاً</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={sampleChartData.topProducts} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis 
                  type="number"
                  stroke="#6b7280"
                  fontSize={12}
                />
                <YAxis 
                  dataKey="label"
                  type="category"
                  stroke="#6b7280"
                  fontSize={12}
                  width={100}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '6px',
                  }}
                />
                <Bar 
                  dataKey="value" 
                  fill={CHART_COLORS.success}
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Recent Activities and Quick Actions */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Recent Activities */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-white shadow-sm rounded-lg border border-gray-200"
          >
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">آخر الأنشطة</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {activities.length > 0 ? (
                activities.map((activity) => (
                  <div key={activity.id} className="p-6 flex items-start space-x-4 space-x-reverse">
                    <div className="flex-shrink-0">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                        activity.severity === 'success' ? 'bg-green-100' :
                        activity.severity === 'warning' ? 'bg-yellow-100' :
                        activity.severity === 'error' ? 'bg-red-100' : 'bg-blue-100'
                      }`}>
                        <ActivityIcon className={`h-4 w-4 ${
                          activity.severity === 'success' ? 'text-green-600' :
                          activity.severity === 'warning' ? 'text-yellow-600' :
                          activity.severity === 'error' ? 'text-red-600' : 'text-blue-600'
                        }`} />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {activity.title}
                      </p>
                      <p className="text-sm text-gray-500">
                        {activity.description}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(activity.timestamp).toLocaleString('ar-SA')}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-gray-500">
                  لا توجد أنشطة حديثة
                </div>
              )}
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="bg-white shadow-sm rounded-lg border border-gray-200"
          >
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">إجراءات سريعة</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 gap-4">
                {actions.map((action) => {
                  const Icon = getIconComponent(action.icon);
                  const colorClasses = getColorClasses(action.color).split(' ');
                  
                  return (
                    <motion.button
                      key={action.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-right"
                    >
                      <div className={`${colorClasses[0]} p-2 rounded-md ml-4`}>
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <div className="flex-1 text-right">
                        <p className="text-sm font-medium text-gray-900">
                          {action.title}
                        </p>
                        <p className="text-sm text-gray-500">
                          {action.description}
                        </p>
                      </div>
                      <ArrowRightIcon className="h-5 w-5 text-gray-400" />
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Refresh Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="flex justify-center"
        >
          <button
            onClick={refreshDashboardData}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
          >
            تحديث البيانات
          </button>
        </motion.div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;