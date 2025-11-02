import React, { useState, useEffect } from 'react';
import { GetServerSideProps } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Category, ProductCreate } from '../../../types';
import { ProductForm } from '../../../components/Admin/Products';

const NewProductPage: React.FC = () => {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  // جلب الفئات
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/admin/categories');
        const data = await response.json();
        
        if (data.success) {
          setCategories(data.data);
        }
      } catch (error) {
        console.error('خطأ في جلب الفئات:', error);
      }
    };

    fetchCategories();
  }, []);

  // حفظ المنتج الجديد
  const handleSubmit = async (productData: ProductCreate) => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(productData)
      });

      const data = await response.json();
      
      if (data.success) {
        // الانتقال إلى صفحة المنتجات
        router.push('/admin/products');
      } else {
        alert('حدث خطأ في إنشاء المنتج: ' + (data.error?.message || 'خطأ غير معروف'));
      }
    } catch (error) {
      console.error('خطأ في إنشاء المنتج:', error);
      alert('حدث خطأ في إنشاء المنتج');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>منتج جديد - إدارة المنتجات | سيليا فاشيون</title>
        <meta name="description" content="إنشاء منتج جديد في متجر سيليا فاشيون" />
      </Head>

      <div className="space-y-6">
        {/* العنوان */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إنشاء منتج جديد</h1>
            <p className="text-gray-600 mt-1">
              املأ النموذج التالي لإنشاء منتج جديد في المتجر
            </p>
          </div>
        </div>

        {/* نموذج المنتج */}
        <ProductForm
          categories={categories}
          onSubmit={handleSubmit}
          loading={loading}
        />
      </div>
    </>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  // التحقق من الصلاحيات (يمكن إضافة التحقق من المصادقة هنا)
  
  return {
    props: {}
  };
};

export default NewProductPage;