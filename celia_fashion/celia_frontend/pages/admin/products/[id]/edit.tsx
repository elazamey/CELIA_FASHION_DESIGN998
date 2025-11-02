import React, { useState, useEffect } from 'react';
import { GetServerSideProps } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Product, Category, ProductUpdate } from '../../../types';
import { ProductForm, ProductDetails } from '../../../components/Admin/Products';
import { 
  ArrowLeftIcon,
  PencilIcon,
  EyeIcon 
} from '@heroicons/react/24/outline';
import Link from 'next/link';

const EditProductPage: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;
  const productId = parseInt(id as string);
  
  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'edit' | 'details'>('edit');

  // جلب بيانات المنتج والفئات
  useEffect(() => {
    const fetchData = async () => {
      if (!productId) return;
      
      try {
        setLoading(true);
        
        // جلب بيانات المنتج
        const productResponse = await fetch(`/api/admin/products/${productId}`);
        const productData = await productResponse.json();
        
        if (productData.success) {
          setProduct(productData.data);
        } else {
          alert('لم يتم العثور على المنتج');
          router.push('/admin/products');
          return;
        }

        // جلب الفئات
        const categoriesResponse = await fetch('/api/admin/categories');
        const categoriesData = await categoriesResponse.json();
        
        if (categoriesData.success) {
          setCategories(categoriesData.data);
        }
      } catch (error) {
        console.error('خطأ في جلب البيانات:', error);
        alert('حدث خطأ في جلب البيانات');
        router.push('/admin/products');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [productId, router]);

  // حفظ التعديلات
  const handleSubmit = async (productData: ProductUpdate) => {
    setSaving(true);
    try {
      const response = await fetch(`/api/admin/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(productData)
      });

      const data = await response.json();
      
      if (data.success) {
        setProduct(data.data);
        alert('تم حفظ التعديلات بنجاح');
        
        // التبديل إلى تبويب التفاصيل
        setActiveTab('details');
      } else {
        alert('حدث خطأ في حفظ التعديلات: ' + (data.error?.message || 'خطأ غير معروف'));
      }
    } catch (error) {
      console.error('خطأ في حفظ التعديلات:', error);
      alert('حدث خطأ في حفظ التعديلات');
    } finally {
      setSaving(false);
    }
  };

  // الانتقال إلى التحرير
  const handleEdit = () => {
    setActiveTab('edit');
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
        <title>تعديل: {product.name} - إدارة المنتجات | سيليا فاشيون</title>
        <meta name="description" content={`تعديل المنتج ${product.name} في متجر سيليا فاشيون`} />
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
              <h1 className="text-2xl font-bold text-gray-900">
                {activeTab === 'edit' ? 'تعديل المنتج' : 'تفاصيل المنتج'}
              </h1>
              <p className="text-gray-600 mt-1">
                SKU: {product.sku} • تم الإنشاء: {new Date(product.created_at).toLocaleDateString('ar-SA')}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab(activeTab === 'edit' ? 'details' : 'edit')}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                activeTab === 'details'
                  ? 'border-blue-200 bg-blue-50 text-blue-700'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <PencilIcon className="w-4 h-4 inline mr-2" />
              {activeTab === 'edit' ? 'عرض التفاصيل' : 'تعديل'}
            </button>
            
            <Link
              href={`/products/${product.slug}`}
              target="_blank"
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <EyeIcon className="w-4 h-4 inline mr-2" />
              عرض على الموقع
            </Link>
          </div>
        </div>

        {/* Product Info Summary */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center gap-4">
            <img
              src={product.main_image}
              alt={product.name}
              className="w-16 h-16 object-cover rounded-lg"
            />
            <div className="flex-1">
              <h3 className="font-medium text-gray-900">{product.name}</h3>
              <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                <span>السعر: {product.price.toFixed(2)} {product.currency}</span>
                <span>المخزون: {product.quantity} قطعة</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  product.is_active 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {product.is_active ? 'نشط' : 'غير نشط'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'edit' ? (
          <ProductForm
            product={product}
            categories={categories}
            onSubmit={handleSubmit}
            loading={saving}
          />
        ) : (
          <ProductDetails
            productId={productId}
            onEdit={handleEdit}
          />
        )}
      </div>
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

export default EditProductPage;