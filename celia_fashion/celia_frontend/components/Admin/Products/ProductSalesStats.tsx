import React, { useState } from 'react';
import { ProductStats } from '../../../types';
import {
  CurrencyDollarIcon,
  ShoppingCartIcon,
  EyeIcon,
  ChartBarIcon,
  StarIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  CalendarIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';

interface ProductSalesStatsProps {
  productId: number;
  stats: ProductStats;
}

const ProductSalesStats: React.FC<ProductSalesStatsProps> = ({ productId, stats }) => {
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');

  // بيانات تجريبية للرسوم البيانية
  const salesData = {
    labels: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'],
    datasets: [
      {
        label: 'المبيعات',
        data: [1200, 1900, 3000, 5000, 2000, 3000],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4
      }
    ]
  };

  const viewsData = {
    labels: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'],
    datasets: [
      {
        label: 'المشاهدات',
        data: [8500, 12000, 18000, 25000, 15000, 22000],
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4
      }
    ]
  };

  // حساب النسب
  const conversionRate = ((stats.sales / stats.views) * 100) || 0;
  const averageOrderValue = stats.sales > 0 ? (stats.revenue / stats.sales) : 0;

  // تحديد الفترة
  const getPeriodData = () => {
    switch (selectedPeriod) {
      case '7d': return { label: 'آخر 7 أيام', multiplier: 0.1 };
      case '30d': return { label: 'آخر 30 يوم', multiplier: 0.4 };
      case '90d': return { label: 'آخر 90 يوم', multiplier: 0.8 };
      case '1y': return { label: 'آخر سنة', multiplier: 1 };
      default: return { label: 'آخر 30 يوم', multiplier: 0.4 };
    }
  };

  const periodData = getPeriodData();

  return (
    <div className="space-y-6">
      {/* Period Filter */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium text-gray-900">إحصائيات المبيعات</h3>
        <div className="flex gap-2">
          {[
            { key: '7d', label: '7 أيام' },
            { key: '30d', label: '30 يوم' },
            { key: '90d', label: '90 يوم' },
            { key: '1y', label: 'سنة' }
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setSelectedPeriod(key as any)}
              className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                selectedPeriod === key
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100">
              <CurrencyDollarIcon className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">إجمالي الإيرادات</p>
              <p className="text-2xl font-bold text-green-600">
                {stats.revenue.toFixed(2)}
              </p>
              <div className="flex items-center gap-1 text-xs text-green-600 mt-1">
                <TrendingUpIcon className="w-3 h-3" />
                <span>+12.5%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100">
              <ShoppingCartIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">عدد المبيعات</p>
              <p className="text-2xl font-bold text-blue-600">{stats.sales}</p>
              <div className="flex items-center gap-1 text-xs text-blue-600 mt-1">
                <TrendingUpIcon className="w-3 h-3" />
                <span>+8.3%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-100">
              <EyeIcon className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">عدد المشاهدات</p>
              <p className="text-2xl font-bold text-purple-600">{stats.views}</p>
              <div className="flex items-center gap-1 text-xs text-purple-600 mt-1">
                <TrendingUpIcon className="w-3 h-3" />
                <span>+15.2%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-100">
              <ChartBarIcon className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">معدل التحويل</p>
              <p className="text-2xl font-bold text-orange-600">
                {conversionRate.toFixed(2)}%
              </p>
              <div className="flex items-center gap-1 text-xs text-orange-600 mt-1">
                <TrendingDownIcon className="w-3 h-3" />
                <span>-2.1%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Average Values */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4">متوسط القيم</h4>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <CurrencyDollarIcon className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">متوسط قيمة الطلب</span>
              </div>
              <span className="font-medium text-gray-900">
                {averageOrderValue.toFixed(2)} ريال
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <StarIcon className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">متوسط التقييم</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="font-medium text-gray-900">
                  {stats.average_rating.toFixed(1)}
                </span>
                <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
              </div>
            </div>
            
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <UserGroupIcon className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">عدد التقييمات</span>
              </div>
              <span className="font-medium text-gray-900">
                {stats.review_count}
              </span>
            </div>
          </div>
        </div>

        {/* Performance Indicators */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4">مؤشرات الأداء</h4>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">معدل التحويل</span>
                <span className="font-medium">{conversionRate.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(conversionRate * 10, 100)}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">رضا العملاء</span>
                <span className="font-medium">{(stats.average_rating / 5 * 100).toFixed(0)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(stats.average_rating / 5) * 100}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">معدل الاستجابة</span>
                <span className="font-medium">85%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-purple-600 h-2 rounded-full transition-all duration-300" style={{ width: '85%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Chart */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4">اتجاه المبيعات</h4>
          <div className="h-64 flex items-end justify-between gap-2">
            {salesData.labels.map((label, index) => (
              <div key={label} className="flex flex-col items-center flex-1">
                <div 
                  className="bg-blue-500 rounded-t w-full transition-all duration-300 hover:bg-blue-600"
                  style={{ 
                    height: `${(salesData.datasets[0].data[index] / 5000) * 100}%`,
                    minHeight: '10px'
                  }}
                  title={`${salesData.datasets[0].data[index]} ريال`}
                ></div>
                <span className="text-xs text-gray-600 mt-2">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Views Chart */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4">اتجاه المشاهدات</h4>
          <div className="h-64 flex items-end justify-between gap-2">
            {viewsData.labels.map((label, index) => (
              <div key={label} className="flex flex-col items-center flex-1">
                <div 
                  className="bg-green-500 rounded-t w-full transition-all duration-300 hover:bg-green-600"
                  style={{ 
                    height: `${(viewsData.datasets[0].data[index] / 25000) * 100}%`,
                    minHeight: '10px'
                  }}
                  title={`${viewsData.datasets[0].data[index]} مشاهدة`}
                ></div>
                <span className="text-xs text-gray-600 mt-2">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="p-6 border-b border-gray-200">
          <h4 className="font-medium text-gray-900">مقارنة الفترات</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الفترة
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الإيرادات
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  المبيعات
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  المشاهدات
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  معدل التحويل
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {[
                { period: 'آخر 7 أيام', revenue: 850, sales: 12, views: 1200, conversion: 1.0 },
                { period: 'آخر 30 يوم', revenue: 3200, sales: 45, views: 4200, conversion: 1.1 },
                { period: 'آخر 90 يوم', revenue: 9800, sales: 138, views: 12800, conversion: 1.1 },
                { period: 'آخر سنة', revenue: 42500, sales: 598, views: 54800, conversion: 1.1 }
              ].map((row, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {row.period}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {row.revenue.toLocaleString()} ريال
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {row.sales}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {row.views.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {row.conversion.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Performance Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-3">ملخص الأداء</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600 mb-1">
              ممتاز
            </div>
            <p className="text-sm text-gray-600">مستوى المبيعات</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600 mb-1">
              {(stats.average_rating / 5 * 100).toFixed(0)}%
            </div>
            <p className="text-sm text-gray-600">رضا العملاء</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600 mb-1">
              {conversionRate.toFixed(1)}%
            </div>
            <p className="text-sm text-gray-600">معدل التحويل</p>
          </div>
        </div>
        
        <div className="mt-4 p-4 bg-white rounded-lg">
          <h5 className="font-medium text-gray-900 mb-2">توصيات:</h5>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• المبيعات في تحسن مستمر - استمر في الجهود التسويقية</li>
            <li>• معدل التحويل جيد ويمكن تحسينه بعرض أكثر جاذبية</li>
            <li>• تقييمات العملاء ممتازة - استخدمها في التسويق</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ProductSalesStats;