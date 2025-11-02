import React, { useState, useEffect } from 'react';
import { GetServerSideProps } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Product } from '../../../types';
import { ProductDetails } from '../../../components/Admin/Products';
import { 
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  ShareIcon,
  EyeIcon 
} from '@heroicons/react/24/outline';
import Link from 'next/link';

const ProductDetailsPage: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;
  const productId = parseInt(id as string);
  
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // جلب بيانات المنتج
  useEffect(() => {
    const fetchProduct = async () => {
      if (!productId) return;
      
      try {
        setLoading(true);
        
        const response = await fetch(`/api/admin/products/${productId}`);
        const data = await response.json();
        
        if (data.success) {
          setProduct(data.data);
        } else {
          alert('لم يتم العثور على المنتج');
          router.push('/admin/products');
          return;
        }
      } catch (error) {
        console.error('خطأ في جلب بيانات المنتج:', error);
        alert('حدث خطأ في جلب البيانات');
        router.push('/admin/products');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId, router]);

  // حذف المنتج
  const handleDelete = async (productId: number, permanently: boolean) => {
    try {
      const response = await fetch(`/api/admin/products/${productId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ permanently })
      });

      const data = await response.json();
      
      if (data.success) {
        alert('تم حذف المنتج بنجاح');
        router.push('/admin/products');
      } else {
        alert('حدث خطأ في حذف المنتج: ' + (data.error?.message || 'خطأ غير معروف'));
      }
    } catch (error) {
      console.error('خطأ في حذف المنتج:', error);
      alert('حدث خطأ في حذف المنتج');
    }
  };

  // مشاركة المنتج
  const handleShare = async () => {
    if (navigator.share && product) {
      try {
        await navigator.share({
          title: product.name,
          text: product.short_description || '',
          url: `${window.location.origin}/products/${product.slug}`
        });
      } catch (error) {
        console.log('تم إلغاء المشاركة');
      }
    } else {
      // نسخ الرابط للحافظة
      const url = `${window.location.origin}/products/${product.slug}`;
      navigator.clipboard.writeText(url);
      alert('تم نسخ رابط المنتج');
    }
  };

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
        <Link
          href="/admin/products"
          className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-2" />
          العودة إلى المنتجات
        </Link>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>{product.name} - تفاصيل المنتج | سيليا فاشيون</title>
        <meta name="description" content={product.short_description || product.description} />
        <meta property="og:title" content={product.name} />
        <meta property="og:description" content={product.short_description || product.description} />
        <meta property="og:image" content={product.main_image} />
        <meta property="og:url" content={`${process.env.NEXT_PUBLIC_SITE_URL}/products/${product.slug}`} />
      </Head>

      <div className="space-y-6">
        {/* العنوان والتنقل */}
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-4">
            <Link
              href="/admin/products"
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              title="العودة"
            >
              <ArrowLeftIcon className="w-5 h-5" />
            </Link>
            
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
              <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                <span>SKU: {product.sku}</span>
                <span>تم الإنشاء: {new Date(product.created_at).toLocaleDateString('ar-SA')}</span>
                <span>آخر تحديث: {new Date(product.updated_at).toLocaleDateString('ar-SA')}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleShare}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <ShareIcon className="w-4 h-4 inline mr-2" />
              مشاركة
            </button>
            
            <Link
              href={`/admin/products/${product.id}/edit`}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <PencilIcon className="w-4 h-4 inline mr-2" />
              تعديل
            </Link>
            
            <button
              onClick={() => setShowDeleteModal(true)}
              className="px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors"
            >
              <TrashIcon className="w-4 h-4 inline mr-2" />
              حذف
            </button>
          </div>
        </div>

        {/* Product Status Card */}
        <div className="bg-white rounded-lg shadow border p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 mb-1">
                {product.price.toFixed(2)}
              </div>
              <div className="text-sm text-gray-600">السعر الحالي</div>
              {product.compare_at_price && (
                <div className="text-sm text-gray-500 line-through">
                  {product.compare_at_price.toFixed(2)} {product.currency}
                </div>
              )}
            </div>
            
            <div className="text-center">
              <div className={`text-2xl font-bold mb-1 ${
                product.quantity === 0 ? 'text-red-600' :
                product.quantity <= (product.min_stock_level || 5) ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {product.quantity}
              </div>
              <div className="text-sm text-gray-600">الكمية في المخزون</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 mb-1">
                {product.avg_rating.toFixed(1)}
              </div>
              <div className="text-sm text-gray-600">متوسط التقييم</div>
              <div className="text-xs text-gray-500">
                ({product.review_count} تقييم)
              </div>
            </div>
            
            <div className="text-center">
              <div className={`text-2xl font-bold mb-1 ${
                product.is_active ? 'text-green-600' : 'text-gray-500'
              }`}>
                {product.is_active ? 'نشط' : 'غير نشط'}
              </div>
              <div className="text-sm text-gray-600">حالة المنتج</div>
              {product.published_at && (
                <div className="text-xs text-gray-500">
                  تم النشر: {new Date(product.published_at).toLocaleDateString('ar-SA')}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-medium text-gray-900 mb-3">إجراءات سريعة</h3>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/products/${product.slug}`}
              target="_blank"
              className="inline-flex items-center px-3 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <EyeIcon className="w-4 h-4 mr-2" />
              عرض على الموقع
            </Link>
            
            <button className="inline-flex items-center px-3 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
              <ShareIcon className="w-4 h-4 mr-2" />
              نسخ الرابط
            </button>
            
            <button className="inline-flex items-center px-3 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
              إحصائيات المبيعات
            </button>
            
            <button className="inline-flex items-center px-3 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
              إدارة المخزون
            </button>
          </div>
        </div>

        {/* Product Details */}
        <ProductDetails
          productId={productId}
          onEdit={() => router.push(`/admin/products/${product.id}/edit`)}
        />
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-end justify-center px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div 
              className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
              onClick={() => setShowDeleteModal(false)}
            />

            <div className="inline-block align-bottom bg-white rounded-lg text-right overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                    <TrashIcon className="h-6 w-6 text-red-600" aria-hidden="true" />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:mr-4 sm:text-right">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      حذف المنتج
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        هل أنت متأكد من حذف المنتج "{product.name}"؟ 
                        هذا الإجراء لا يمكن التراجع عنه.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={() => handleDelete(product.id, true)}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  حذف نهائي
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(product.id, false)}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  أرشفة
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  const { id } = context.params!;
  
  // التحقق من صحة المعرف
  if (!id || isNaN(parseInt(id as string))) {
    return {
      notFound: true
    };
  }

  // التحقق من الصلاحيات (يمكن إضافة التحقق من المصادقة هنا)
  
  return {
    props: {}
  };
};

export default ProductDetailsPage;