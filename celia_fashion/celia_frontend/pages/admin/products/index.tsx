import React, { useState, useEffect } from 'react';
import { GetServerSideProps } from 'next';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { Product, Category, ProductFilters } from '../../../types';
import ProductFiltersComponent from '../../../components/Admin/Products/ProductFilters';
import BulkActions from '../../../components/Admin/Products/BulkActions';
import { 
  PlusIcon, 
  MagnifyingGlassIcon, 
  PencilIcon, 
  TrashIcon, 
  EyeIcon,
  DocumentDuplicateIcon,
  AdjustmentsHorizontalIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';

interface ProductsPageProps {
  initialProducts: Product[];
  initialCategories: Category[];
  initialTotal: number;
  initialPage: number;
  perPage: number;
}

const ProductsListPage: React.FC<ProductsPageProps> = ({
  initialProducts,
  initialCategories,
  initialTotal,
  initialPage,
  perPage
}) => {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories] = useState<Category[]>(initialCategories);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [totalProducts, setTotalProducts] = useState(initialTotal);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<'created_at' | 'name' | 'price' | 'popularity'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filters, setFilters] = useState<ProductFilters>({});

  const totalPages = Math.ceil(totalProducts / perPage);

  // جلب المنتجات
  const fetchProducts = async (newFilters?: ProductFilters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      
      // إضافة البحث
      if (newFilters?.search || searchQuery) {
        params.append('search', newFilters?.search || searchQuery);
      }
      
      // إضافة الفلاتر
      if (newFilters) {
        Object.entries(newFilters).forEach(([key, value]) => {
          if (value !== undefined && value !== '') {
            params.append(key, value.toString());
          }
        });
      }
      
      // إضافة الترتيب
      params.append('sort_by', sortBy);
      params.append('sort_order', sortOrder);
      
      // إضافة Pagination
      params.append('skip', ((currentPage - 1) * perPage).toString());
      params.append('limit', perPage.toString());

      const response = await fetch(`/api/admin/products?${params.toString()}`);
      const data = await response.json();
      
      if (data.success) {
        setProducts(data.data.products);
        setTotalProducts(data.data.total);
      }
    } catch (error) {
      console.error('خطأ في جلب المنتجات:', error);
    } finally {
      setLoading(false);
    }
  };

  // البحث
  const handleSearch = () => {
    setCurrentPage(1);
    fetchProducts({ ...filters, search: searchQuery });
  };

  // تطبيق الفلاتر
  const handleFilterChange = (newFilters: ProductFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
    fetchProducts(newFilters);
  };

  // الترتيب
  const handleSort = (newSortBy: typeof sortBy) => {
    if (newSortBy === sortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('desc');
    }
  };

  // Pagination
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchProducts({ ...filters, search: searchQuery });
  };

  // تحديد/إلغاء تحديد منتج
  const toggleProductSelection = (productId: number) => {
    setSelectedProducts(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  // تحديد/إلغاء تحديد الكل
  const toggleSelectAll = () => {
    if (selectedProducts.length === products.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(products.map(p => p.id));
    }
  };

  // حذف منتج
  const handleDeleteProduct = async (productId: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;
    
    try {
      const response = await fetch(`/api/admin/products/${productId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        fetchProducts({ ...filters, search: searchQuery });
        setSelectedProducts(prev => prev.filter(id => id !== productId));
      }
    } catch (error) {
      console.error('خطأ في حذف المنتج:', error);
    }
  };

  // Actions المتعددة
  const handleBulkAction = async (action: string, data?: any) => {
    if (selectedProducts.length === 0) return;
    
    try {
      const response = await fetch('/api/admin/products/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action, 
          product_ids: selectedProducts,
          data 
        })
      });
      
      if (response.ok) {
        fetchProducts({ ...filters, search: searchQuery });
        setSelectedProducts([]);
      }
    } catch (error) {
      console.error('خطأ في العملية المتعددة:', error);
    }
  };

  // حالة المخزون
  const getStockStatus = (product: Product) => {
    if (product.quantity === 0) return { text: 'نفد المخزون', color: 'text-red-600' };
    if (product.quantity <= (product.min_stock_level || 5)) return { text: 'مخزون منخفض', color: 'text-yellow-600' };
    return { text: 'متوفر', color: 'text-green-600' };
  };

  // حالة المنتج
  const getProductStatus = (product: Product) => {
    if (!product.is_active) return { text: 'غير نشط', color: 'text-gray-500' };
    if (product.published_at) return { text: 'منشور', color: 'text-green-600' };
    return { text: 'مسودة', color: 'text-yellow-600' };
  };

  return (
    <>
      <Head>
        <title>إدارة المنتجات - لوحة التحكم | سيليا فاشيون</title>
        <meta name="description" content="إدارة منتجات متجر سيليا فاشيون" />
      </Head>

      <div className="space-y-6">
        {/* العنوان والأزرار */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إدارة المنتجات</h1>
            <p className="text-gray-600 mt-1">
              {totalProducts} منتج - صفحة {currentPage} من {totalPages}
            </p>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                showFilters 
                  ? 'bg-blue-50 border-blue-200 text-blue-700' 
                  : 'border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <FunnelIcon className="w-5 h-5 inline ml-2" />
              الفلاتر
            </button>
            
            <Link
              href="/admin/products/new"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <PlusIcon className="w-5 h-5 inline ml-2" />
              منتج جديد
            </Link>
          </div>
        </div>

        {/* شريط البحث */}
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="البحث في المنتجات..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <button
              onClick={handleSearch}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              بحث
            </button>
          </div>
        </div>

        {/* الفلاتر */}
        {showFilters && (
          <ProductFiltersComponent
            categories={categories}
            filters={filters}
            onFilterChange={handleFilterChange}
            onClearFilters={() => {
              setFilters({});
              setCurrentPage(1);
              fetchProducts({});
            }}
          />
        )}

        {/* Actions المتعددة */}
        {selectedProducts.length > 0 && (
          <BulkActions
            selectedCount={selectedProducts.length}
            onBulkAction={handleBulkAction}
            onClearSelection={() => setSelectedProducts([])}
          />
        )}

        {/* جدول المنتجات */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right">
                    <input
                      type="checkbox"
                      checked={selectedProducts.length === products.length && products.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                  
                  <th 
                    className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('name')}
                  >
                    المنتج
                    {sortBy === 'name' && (
                      <span className="mr-1">
                        {sortOrder === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </th>
                  
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الفئة
                  </th>
                  
                  <th 
                    className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('price')}
                  >
                    السعر
                    {sortBy === 'price' && (
                      <span className="mr-1">
                        {sortOrder === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </th>
                  
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    المخزون
                  </th>
                  
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الحالة
                  </th>
                  
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <div className="flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                      </div>
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      لا توجد منتجات
                    </td>
                  </tr>
                ) : (
                  products.map((product) => {
                    const stockStatus = getStockStatus(product);
                    const statusInfo = getProductStatus(product);
                    
                    return (
                      <tr key={product.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <input
                            type="checkbox"
                            checked={selectedProducts.includes(product.id)}
                            onChange={() => toggleProductSelection(product.id)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                        </td>
                        
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-12 w-12">
                              <Image
                                src={product.main_image}
                                alt={product.name}
                                width={48}
                                height={48}
                                className="h-12 w-12 rounded-lg object-cover"
                              />
                            </div>
                            <div className="mr-4">
                              <div className="text-sm font-medium text-gray-900">
                                {product.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                SKU: {product.sku}
                              </div>
                            </div>
                          </div>
                        </td>
                        
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {product.categories?.map(cat => cat.name).join(', ') || '-'}
                        </td>
                        
                        <td className="px-6 py-4 text-sm text-gray-900">
                          <div className="flex flex-col">
                            <span className="font-medium">
                              {product.price.toFixed(2)} {product.currency}
                            </span>
                            {product.compare_at_price && (
                              <span className="text-gray-500 line-through text-xs">
                                {product.compare_at_price.toFixed(2)} {product.currency}
                              </span>
                            )}
                          </div>
                        </td>
                        
                        <td className="px-6 py-4 text-sm">
                          <div className="flex flex-col">
                            <span className={`font-medium ${stockStatus.color}`}>
                              {product.quantity} قطعة
                            </span>
                            <span className={`text-xs ${stockStatus.color}`}>
                              {stockStatus.text}
                            </span>
                          </div>
                        </td>
                        
                        <td className="px-6 py-4 text-sm">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusInfo.color} bg-opacity-10`}>
                            {statusInfo.text}
                          </span>
                        </td>
                        
                        <td className="px-6 py-4 text-sm font-medium">
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <Link
                              href={`/products/${product.slug}`}
                              target="_blank"
                              className="text-gray-400 hover:text-blue-600"
                              title="عرض"
                            >
                              <EyeIcon className="w-4 h-4" />
                            </Link>
                            
                            <Link
                              href={`/admin/products/${product.id}/edit`}
                              className="text-gray-400 hover:text-yellow-600"
                              title="تعديل"
                            >
                              <PencilIcon className="w-4 h-4" />
                            </Link>
                            
                            <button
                              onClick={() => {
                                // Duplicate product
                                navigator.clipboard.writeText(JSON.stringify(product));
                                alert('تم نسخ بيانات المنتج');
                              }}
                              className="text-gray-400 hover:text-green-600"
                              title="تكرار"
                            >
                              <DocumentDuplicateIcon className="w-4 h-4" />
                            </button>
                            
                            <button
                              onClick={() => handleDeleteProduct(product.id)}
                              className="text-gray-400 hover:text-red-600"
                              title="حذف"
                            >
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 rounded-lg shadow">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                السابق
              </button>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                التالي
              </button>
            </div>
            
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  عرض{' '}
                  <span className="font-medium">
                    {(currentPage - 1) * perPage + 1}
                  </span>{' '}
                  إلى{' '}
                  <span className="font-medium">
                    {Math.min(currentPage * perPage, totalProducts)}
                  </span>{' '}
                  من{' '}
                  <span className="font-medium">{totalProducts}</span> منتج
                </p>
              </div>
              
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    السابق
                  </button>
                  
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          pageNum === currentPage
                            ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    التالي
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  const perPage = 20;
  const page = parseInt(context.query.page as string) || 1;

  try {
    // جلب المنتجات
    const productsRes = await fetch(`${process.env.API_URL}/admin/products?page=${page}&limit=${perPage}`);
    const productsData = await productsRes.json();
    
    // جلب الفئات
    const categoriesRes = await fetch(`${process.env.API_URL}/admin/categories`);
    const categoriesData = await categoriesRes.json();

    return {
      props: {
        initialProducts: productsData.success ? productsData.data.products : [],
        initialCategories: categoriesData.success ? categoriesData.data : [],
        initialTotal: productsData.success ? productsData.data.total : 0,
        initialPage: page,
        perPage
      }
    };
  } catch (error) {
    console.error('خطأ في جلب البيانات:', error);
    return {
      props: {
        initialProducts: [],
        initialCategories: [],
        initialTotal: 0,
        initialPage: 1,
        perPage
      }
    };
  }
};

export default ProductsListPage;