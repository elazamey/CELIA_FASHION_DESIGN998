import React, { useState, useEffect } from 'react';
import AdminLayout from '../../../components/Admin/Layout';
import AdvancedChart from '../../../components/Admin/Analytics/AdvancedChart';
import SalesFunnel from '../../../components/Admin/Analytics/SalesFunnel';
import PDFReportGenerator from '../../../components/Admin/Reports/PDFReportGenerator';

interface ProductData {
  totalProducts: number;
  activeProducts: number;
  outOfStockProducts: number;
  topSellingProducts: Array<{
    id: string;
    name: string;
    category: string;
    sales: number;
    revenue: number;
    views: number;
    conversionRate: number;
    stockLevel: number;
  }>;
  categoryPerformance: Array<{ category: string; sales: number; revenue: number; percentage: number }>;
  productViews: Array<{ product: string; views: number; uniqueViews: number }>;
  conversionFunnel: Array<{ stage: string; count: number; percentage: number }>;
  inventoryTurnover: number;
  lowStockProducts: Array<{
    id: string;
    name: string;
    currentStock: number;
    minStock: number;
    category: string;
  }>;
  returnRate: number;
  productRatings: Array<{ product: string; rating: number; reviews: number }>;
  seasonalTrends: Array<{ month: string; demand: number; supply: number }>;
  profitMargins: Array<{ category: string; margin: number; revenue: number }>;
}

const ProductReportsPage: React.FC = () => {
  const [dateRange, setDateRange] = useState('30d');
  const [productData, setProductData] = useState<ProductData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const dateRanges = [
    { value: '7d', label: 'أسبوع' },
    { value: '30d', label: 'شهر' },
    { value: '90d', label: '3 أشهر' },
    { value: '365d', label: 'سنة' }
  ];

  const categories = [
    { value: 'all', label: 'جميع الفئات' },
    { value: 'clothing', label: 'ملابس' },
    { value: 'accessories', label: 'اكسسوارات' },
    { value: 'shoes', label: 'أحذية' },
    { value: 'bags', label: 'حقائب' }
  ];

  useEffect(() => {
    fetchProductData();
  }, [dateRange, selectedCategory]);

  const fetchProductData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/reports/products?range=${dateRange}&category=${selectedCategory}`);
      const data = await response.json();
      setProductData(data);
    } catch (error) {
      console.error('Error fetching product data:', error);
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
            <h1 className="text-3xl font-bold text-gray-900">تقارير المنتجات</h1>
            <p className="text-gray-600 mt-2">تحليل شامل لأداء المنتجات والمخزون</p>
          </div>
          <div className="flex space-x-4">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              {categories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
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
              data={productData}
              type="products"
              filename={`product-report-${dateRange}`}
            />
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">إجمالي المنتجات</p>
                <p className="text-2xl font-bold text-gray-900">
                  {productData?.totalProducts.toLocaleString('ar-SA')}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">منتجات نشطة</p>
                <p className="text-2xl font-bold text-gray-900">
                  {productData?.activeProducts.toLocaleString('ar-SA')}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">معدل دوران المخزون</p>
                <p className="text-2xl font-bold text-gray-900">
                  {productData?.inventoryTurnover.toFixed(1)}
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">معدل الإرجاع</p>
                <p className="text-2xl font-bold text-gray-900">
                  {productData?.returnRate.toFixed(1)}%
                </p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">أفضل المنتجات مبيعاً</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">المنتج</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الفئة</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">المبيعات</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الإيرادات</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">المشاهدات</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">معدل التحويل</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {productData?.topSellingProducts.map((product, index) => (
                  <tr key={product.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{product.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.category}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.sales.toLocaleString('ar-SA')}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.revenue.toLocaleString('ar-SA')} ر.س</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.views.toLocaleString('ar-SA')}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        product.conversionRate > 5 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {product.conversionRate.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category Performance */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">أداء الفئات</h3>
            <AdvancedChart
              type="bar"
              data={productData?.categoryPerformance || []}
              xKey="category"
              yKey="sales"
              color="#8B5CF6"
              height={300}
            />
          </div>

          {/* Conversion Funnel */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">قمع التحويل</h3>
            <SalesFunnel
              data={productData?.conversionFunnel || []}
              stageKey="stage"
              valueKey="count"
              height={300}
            />
          </div>

          {/* Product Ratings */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">تقييمات المنتجات</h3>
            <div className="space-y-3">
              {productData?.productRatings.slice(0, 5).map((product, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 truncate max-w-xs">{product.product}</span>
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg
                          key={star}
                          className={`w-4 h-4 ${
                            star <= product.rating ? 'text-yellow-400' : 'text-gray-300'
                          }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <span className="text-sm text-gray-600">({product.reviews})</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Seasonal Trends */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">الاتجاهات الموسمية</h3>
            <AdvancedChart
              type="line"
              data={productData?.seasonalTrends || []}
              xKey="month"
              yKey="demand"
              color="#10B981"
              height={300}
            />
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">تنبيهات المخزون المنخفض</h3>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-red-600 font-medium">{productData?.outOfStockProducts} منتج</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {productData?.lowStockProducts.slice(0, 6).map((product, index) => (
              <div key={product.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{product.name}</p>
                    <p className="text-xs text-gray-500">{product.category}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    product.currentStock === 0 ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {product.currentStock === 0 ? 'نفد المخزون' : 'مخزون منخفض'}
                  </span>
                </div>
                <div className="mt-2">
                  <p className="text-sm text-gray-600">الكمية الحالية: <span className="font-medium">{product.currentStock}</span></p>
                  <p className="text-sm text-gray-600">الحد الأدنى: <span className="font-medium">{product.minStock}</span></p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Profit Margins */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">هوامش الربح حسب الفئة</h3>
          <AdvancedChart
            type="bar"
            data={productData?.profitMargins || []}
            xKey="category"
            yKey="margin"
            color="#3B82F6"
            height={300}
          />
        </div>

        {/* Product Views Table */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">مشاهدات المنتجات</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">المنتج</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">المشاهدات</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">المشاهدات الفريدة</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">نسبة الاهتمام</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {productData?.productViews.map((product, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{product.product}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.views.toLocaleString('ar-SA')}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.uniqueViews.toLocaleString('ar-SA')}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center">
                        <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                          <div
                            className="bg-purple-600 h-2 rounded-full"
                            style={{ width: `${((product.uniqueViews / product.views) * 100)}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600">
                          {((product.uniqueViews / product.views) * 100).toFixed(1)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ProductReportsPage;