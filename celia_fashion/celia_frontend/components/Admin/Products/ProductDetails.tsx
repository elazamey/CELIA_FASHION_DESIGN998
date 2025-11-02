import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Product, ProductStats } from '../../../types';
import ProductInventoryCard from './ProductInventoryCard';
import ProductSalesStats from './ProductSalesStats';
import {
  PencilIcon,
  EyeIcon,
  ShareIcon,
  HeartIcon,
  ShoppingCartIcon,
  ChartBarIcon,
  UserGroupIcon,
  ClockIcon,
  CurrencyDollarIcon,
  TagIcon,
  CubeIcon,
  StarIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

interface ProductDetailsProps {
  productId: number;
  onEdit?: () => void;
}

const ProductDetails: React.FC<ProductDetailsProps> = ({ productId, onEdit }) => {
  const [product, setProduct] = useState<Product | null>(null);
  const [stats, setStats] = useState<ProductStats | null>(null);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'sales' | 'inventory' | 'reviews'>('overview');

  // جلب بيانات المنتج
  useEffect(() => {
    const fetchProductData = async () => {
      try {
        setLoading(true);
        
        // جلب تفاصيل المنتج
        const productRes = await fetch(`/api/admin/products/${productId}`);
        const productData = await productRes.json();
        
        if (productData.success) {
          setProduct(productData.data);
        }

        // جلب الإحصائيات
        const statsRes = await fetch(`/api/admin/products/${productId}/stats`);
        const statsData = await statsRes.json();
        
        if (statsData.success) {
          setStats(statsData.data);
        }

        // جلب المنتجات المشابهة
        const similarRes = await fetch(`/api/admin/products/${productId}/similar`);
        const similarData = await similarRes.json();
        
        if (similarData.success) {
          setSimilarProducts(similarData.data);
        }
      } catch (error) {
        console.error('خطأ في جلب بيانات المنتج:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProductData();
  }, [productId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">لم يتم العثور على المنتج</p>
      </div>
    );
  }

  // حساب نسبة الخصم
  const discountPercentage = product.compare_at_price 
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0;

  // تحديد حالة المخزون
  const getStockStatus = () => {
    if (product.quantity === 0) {
      return { 
        status: 'نفد المخزون', 
        color: 'text-red-600', 
        bgColor: 'bg-red-100',
        icon: ExclamationTriangleIcon 
      };
    }
    if (product.quantity <= (product.min_stock_level || 5)) {
      return { 
        status: 'مخزون منخفض', 
        color: 'text-yellow-600', 
        bgColor: 'bg-yellow-100',
        icon: ExclamationTriangleIcon 
      };
    }
    return { 
      status: 'متوفر', 
      color: 'text-green-600', 
      bgColor: 'bg-green-100',
      icon: CheckCircleIcon 
    };
  };

  const stockStatus = getStockStatus();
  const StatusIcon = stockStatus.icon;

  return (
    <div className="space-y-6">
      {/* رأس الصفحة */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* الصورة الرئيسية */}
          <div className="lg:w-1/3">
            <div className="relative">
              <Image
                src={product.main_image}
                alt={product.name}
                width={300}
                height={300}
                className="w-full h-64 object-cover rounded-lg"
              />
              {discountPercentage > 0 && (
                <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-sm font-medium">
                  -{discountPercentage}%
                </div>
              )}
            </div>
            
            {/* معرض الصور */}
            {product.gallery_images && product.gallery_images.length > 0 && (
              <div className="mt-4 grid grid-cols-4 gap-2">
                {product.gallery_images.slice(0, 4).map((image, index) => (
                  <Image
                    key={index}
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    width={75}
                    height={75}
                    className="w-full h-16 object-cover rounded cursor-pointer hover:opacity-75 transition-opacity"
                  />
                ))}
              </div>
            )}
          </div>

          {/* تفاصيل المنتج */}
          <div className="lg:w-2/3">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">{product.name}</h1>
                <p className="text-gray-600">SKU: {product.sku}</p>
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={onEdit}
                  className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                  title="تعديل"
                >
                  <PencilIcon className="w-5 h-5" />
                </button>
                
                <Link
                  href={`/products/${product.slug}`}
                  target="_blank"
                  className="p-2 text-gray-400 hover:text-green-600 transition-colors"
                  title="عرض على الموقع"
                >
                  <EyeIcon className="w-5 h-5" />
                </Link>
                
                <button
                  className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                  title="مشاركة"
                >
                  <ShareIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* الأسعار */}
            <div className="mb-6">
              <div className="flex items-center gap-4">
                <span className="text-3xl font-bold text-gray-900">
                  {product.price.toFixed(2)} {product.currency}
                </span>
                {product.compare_at_price && (
                  <span className="text-xl text-gray-500 line-through">
                    {product.compare_at_price.toFixed(2)} {product.currency}
                  </span>
                )}
                {discountPercentage > 0 && (
                  <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-sm font-medium">
                    وفر {discountPercentage}%
                  </span>
                )}
              </div>
            </div>

            {/* الحالة والمخزون */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${stockStatus.bgColor}`}>
                  <StatusIcon className={`w-5 h-5 ${stockStatus.color}`} />
                </div>
                <div>
                  <p className="text-sm text-gray-600">حالة المخزون</p>
                  <p className={`font-medium ${stockStatus.color}`}>
                    {product.quantity} قطعة - {stockStatus.status}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-100">
                  <CheckCircleIcon className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">حالة المنتج</p>
                  <p className={`font-medium ${product.is_active ? 'text-green-600' : 'text-gray-500'}`}>
                    {product.is_active ? (product.published_at ? 'منشور' : 'نشط') : 'غير نشط'}
                  </p>
                </div>
              </div>
            </div>

            {/* الخصائص */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {product.brand && (
                <div className="flex items-center gap-2">
                  <TagIcon className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">العلامة:</span>
                  <span className="text-sm font-medium">{product.brand}</span>
                </div>
              )}
              
              {product.color && (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full border border-gray-300" style={{ backgroundColor: product.color.toLowerCase() }}></div>
                  <span className="text-sm text-gray-600">اللون:</span>
                  <span className="text-sm font-medium">{product.color}</span>
                </div>
              )}
              
              {product.size && (
                <div className="flex items-center gap-2">
                  <CubeIcon className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">المقاس:</span>
                  <span className="text-sm font-medium">{product.size}</span>
                </div>
              )}
              
              {product.material && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">الخامة:</span>
                  <span className="text-sm font-medium">{product.material}</span>
                </div>
              )}
              
              {product.weight && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">الوزن:</span>
                  <span className="text-sm font-medium">{product.weight} كغ</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* التبويبات */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {[
              { key: 'overview', label: 'نظرة عامة', icon: EyeIcon },
              { key: 'sales', label: 'المبيعات', icon: ChartBarIcon },
              { key: 'inventory', label: 'المخزون', icon: CubeIcon },
              { key: 'reviews', label: 'التقييمات', icon: StarIcon }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as any)}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* الوصف */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">وصف المنتج</h3>
                <div className="prose max-w-none">
                  <p className="text-gray-700 whitespace-pre-wrap">{product.description}</p>
                </div>
              </div>

              {/* الوصف المختصر */}
              {product.short_description && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-3">الوصف المختصر</h3>
                  <p className="text-gray-700">{product.short_description}</p>
                </div>
              )}

              {/* الفئات */}
              {product.categories && product.categories.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-3">الفئات</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.categories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/products/category/${category.slug}`}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition-colors"
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* التواريخ */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">معلومات إضافية</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">تاريخ الإنشاء:</span>
                    <span className="mr-2 font-medium">
                      {new Date(product.created_at).toLocaleDateString('ar-SA')}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">آخر تحديث:</span>
                    <span className="mr-2 font-medium">
                      {new Date(product.updated_at).toLocaleDateString('ar-SA')}
                    </span>
                  </div>
                  {product.published_at && (
                    <div>
                      <span className="text-gray-600">تاريخ النشر:</span>
                      <span className="mr-2 font-medium">
                        {new Date(product.published_at).toLocaleDateString('ar-SA')}
                      </span>
                    </div>
                  )}
                  <div>
                    <span className="text-gray-600">متوسط التقييم:</span>
                    <span className="mr-2 font-medium">
                      {product.avg_rating.toFixed(1)} / 5 ({product.review_count} تقييم)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'sales' && stats && (
            <ProductSalesStats productId={productId} stats={stats} />
          )}

          {activeTab === 'inventory' && (
            <ProductInventoryCard 
              productId={productId}
              currentQuantity={product.quantity}
              minStockLevel={product.min_stock_level}
            />
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">تقييمات العملاء</h3>
                <div className="flex items-center gap-2">
                  <StarIcon className="w-5 h-5 text-yellow-400" />
                  <span className="font-medium">{product.avg_rating.toFixed(1)}</span>
                  <span className="text-gray-500">({product.review_count} تقييم)</span>
                </div>
              </div>
              
              {/* سيتم إضافة قائمة التقييمات هنا */}
              <p className="text-gray-500 text-center py-8">
                سيتم عرض التقييمات قريباً
              </p>
            </div>
          )}
        </div>
      </div>

      {/* المنتجات المشابهة */}
      {similarProducts.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">منتجات مشابهة</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {similarProducts.map((similarProduct) => (
              <Link
                key={similarProduct.id}
                href={`/admin/products/${similarProduct.id}`}
                className="group"
              >
                <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                  <Image
                    src={similarProduct.main_image}
                    alt={similarProduct.name}
                    width={150}
                    height={150}
                    className="w-full h-32 object-cover rounded mb-3"
                  />
                  <h4 className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                    {similarProduct.name}
                  </h4>
                  <p className="text-sm text-gray-600">{similarProduct.price.toFixed(2)} {similarProduct.currency}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;