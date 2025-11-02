import React, { useState, useEffect } from 'react';
import AdminLayout from '../../../components/Admin/Layout';
import AdvancedChart from '../../../components/Admin/Analytics/AdvancedChart';
import HeatMap from '../../../components/Admin/Analytics/HeatMap';
import PDFReportGenerator from '../../../components/Admin/Reports/PDFReportGenerator';

interface UserData {
  totalUsers: number;
  activeUsers: number;
  newUsers: number;
  returningUsers: number;
  userGrowth: number;
  userDemographics: Array<{ category: string; count: number; percentage: number }>;
  userByAge: Array<{ age: string; count: number; percentage: number }>;
  userByGender: Array<{ gender: string; count: number; percentage: number }>;
  userByLocation: Array<{ city: string; count: number; percentage: number }>;
  userRetentionRate: Array<{ period: string; rate: number }>;
  userEngagement: Array<{ action: string; count: number }>;
  userAcquisition: Array<{ source: string; users: number; cost: number }>;
  userLifetimeValue: number;
  topUserActivities: Array<{ activity: string; users: number; percentage: number }>;
  churnRate: number;
  userSegments: Array<{ segment: string; count: number; percentage: number; avgValue: number }>;
}

const UserReportsPage: React.FC = () => {
  const [dateRange, setDateRange] = useState('30d');
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSegment, setSelectedSegment] = useState('all');

  const dateRanges = [
    { value: '7d', label: 'أسبوع' },
    { value: '30d', label: 'شهر' },
    { value: '90d', label: '3 أشهر' },
    { value: '365d', label: 'سنة' }
  ];

  const segments = [
    { value: 'all', label: 'جميع المستخدمين' },
    { value: 'new', label: 'مستخدمون جدد' },
    { value: 'returning', label: 'مستخدمون عائدون' },
    { value: 'active', label: 'مستخدمون نشطون' },
    { value: 'vip', label: 'مستخدمون VIP' }
  ];

  useEffect(() => {
    fetchUserData();
  }, [dateRange, selectedSegment]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/reports/users?range=${dateRange}&segment=${selectedSegment}`);
      const data = await response.json();
      setUserData(data);
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">تقارير المستخدمين</h1>
            <p className="text-gray-600 mt-2">تحليل شامل لقاعدة المستخدمين والتفاعل</p>
          </div>
          <div className="flex space-x-4">
            <select
              value={selectedSegment}
              onChange={(e) => setSelectedSegment(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              {segments.map((segment) => (
                <option key={segment.value} value={segment.value}>
                  {segment.label}
                </option>
              ))}
            </select>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              {dateRanges.map((range) => (
                <option key={range.value} value={range.value}>
                  {range.label}
                </option>
              ))}
            </select>
            <PDFReportGenerator
              data={userData}
              type="users"
              filename={`user-report-${dateRange}`}
            />
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">إجمالي المستخدمين</p>
                <p className="text-2xl font-bold text-gray-900">
                  {userData?.totalUsers.toLocaleString('ar-SA')}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">المستخدمون النشطون</p>
                <p className="text-2xl font-bold text-gray-900">
                  {userData?.activeUsers.toLocaleString('ar-SA')}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">معدل النمو</p>
                <p className="text-2xl font-bold text-green-600">
                  +{userData?.userGrowth.toFixed(1)}%
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">قيمة العميل مدى الحياة</p>
                <p className="text-2xl font-bold text-gray-900">
                  {userData?.userLifetimeValue.toLocaleString('ar-SA')} ر.س
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* User Growth Trend */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">ات نمو المستخدمين</h3>
          <AdvancedChart
            type="line"
            data={userData?.userRetentionRate || []}
            xKey="period"
            yKey="rate"
            color="#8B5CF6"
            height={400}
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* User Demographics */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">الديموغرافيا</h3>
            <AdvancedChart
              type="bar"
              data={userData?.userDemographics || []}
              xKey="category"
              yKey="count"
              color="#3B82F6"
              height={300}
            />
          </div>

          {/* Age Distribution */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">التوزيع العمري</h3>
            <AdvancedChart
              type="pie"
              data={userData?.userByAge || []}
              labelKey="age"
              valueKey="count"
              colors={['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5A2B']}
              height={300}
            />
          </div>

          {/* Gender Distribution */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">التوزيع حسب الجنس</h3>
            <AdvancedChart
              type="doughnut"
              data={userData?.userByGender || []}
              labelKey="gender"
              valueKey="count"
              colors={['#EC4899', '#3B82F6']}
              height={300}
            />
          </div>

          {/* Top Cities */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">أهم المدن</h3>
            <HeatMap
              data={userData?.userByLocation || []}
              xKey="city"
              yKey="count"
              valueKey="count"
              height={300}
            />
          </div>
        </div>

        {/* User Segments */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">شرائح المستخدمين</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">القطعة</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">عدد المستخدمين</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">النسبة</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">متوسط القيمة</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {userData?.userSegments.map((segment, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{segment.segment}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{segment.count.toLocaleString('ar-SA')}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{segment.percentage.toFixed(1)}%</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{segment.avgValue.toLocaleString('ar-SA')} ر.س</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* User Engagement */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">التفاعل مع الموقع</h3>
            <div className="space-y-3">
              {userData?.topUserActivities.map((activity, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{activity.activity}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-900">{activity.users.toLocaleString('ar-SA')}</span>
                    <span className="text-sm text-gray-600">({activity.percentage.toFixed(1)}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">مصادر اكتساب المستخدمين</h3>
            <div className="space-y-3">
              {userData?.userAcquisition.map((source, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{source.source}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-900">{source.users.toLocaleString('ar-SA')} مستخدم</span>
                    <span className="text-sm text-gray-600">{source.cost.toLocaleString('ar-SA')} ر.س/مستخدم</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Churn Rate */}
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">معدل التسرب</h3>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-red-500 rounded-full"></div>
              <span className="text-2xl font-bold text-red-600">{userData?.churnRate.toFixed(1)}%</span>
            </div>
          </div>
          <p className="text-gray-600 text-sm">
            معدل التسرب يوضح نسبة المستخدمين الذين لم يعودوا لاستخدام الموقع في الفترة المحددة
          </p>
        </div>
      </div>
    </AdminLayout>
  );
};

export default UserReportsPage;