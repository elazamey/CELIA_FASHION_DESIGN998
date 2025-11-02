/**
 * EditArticleModal - مودال تعديل المقال
 * تعديل سريع للمقال مع حقول أساسية
 */

import React, { useState, useEffect } from 'react';
import {
  XMarkIcon,
  PencilIcon,
  CheckIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import {
  ArticleSummary,
  ArticleUpdate,
  CategoryResponse
} from '../../../types/article';
import { useUpdateArticle } from '../../../hooks/useArticles';

interface EditArticleModalProps {
  isOpen: boolean;
  onClose: () => void;
  article: ArticleSummary;
  onSuccess?: (updatedArticle: ArticleSummary) => void;
}

// بيانات وهمية للفئات
const mockCategories: CategoryResponse[] = [
  { id: 1, name: 'موضة', description: 'أحدث صيحات الموضة', slug: 'fashion' },
  { id: 2, name: 'مكياج', description: 'نصائح المكياج والعناية', slug: 'makeup' },
  { id: 3, name: 'عناية', description: 'العناية بالبشرة والشعر', slug: 'beauty' },
  { id: 4, name: 'إكسسوارات', description: 'الحقائب والأحذية والمجوهرات', slug: 'accessories' },
  { id: 5, name: 'أسلوب حياة', description: 'نصائح الحياة اليومية', slug: 'lifestyle' },
];

export const EditArticleModal: React.FC<EditArticleModalProps> = ({
  isOpen,
  onClose,
  article,
  onSuccess
}) => {
  const [formData, setFormData] = useState<Partial<ArticleUpdate>>({
    title: article.title,
    excerpt: article.excerpt,
    category_id: article.category_id,
    status: 'published',
    is_published: article.is_published,
    is_featured: article.is_featured
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  
  const { update, isUpdating } = useUpdateArticle();

  // تحديث البيانات عند تغيير المقال
  useEffect(() => {
    if (article) {
      setFormData({
        title: article.title,
        excerpt: article.excerpt,
        category_id: article.category_id,
        status: 'published',
        is_published: article.is_published,
        is_featured: article.is_featured
      });
    }
  }, [article]);

  // معالجة تحديث البيانات
  const updateFormData = (field: keyof ArticleUpdate, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // مسح الخطأ عند التعديل
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  // التحقق من صحة البيانات
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title?.trim()) {
      newErrors.title = 'عنوان المقال مطلوب';
    } else if (formData.title.length > 200) {
      newErrors.title = 'عنوان المقال يجب أن يكون أقل من 200 حرف';
    }

    if (formData.excerpt && formData.excerpt.length > 500) {
      newErrors.excerpt = 'مقتطف المقال يجب أن يكون أقل من 500 حرف';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // حفظ التغييرات
  const handleSave = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      const updatedArticle = await update(article.id, formData);
      
      if (onSuccess) {
        onSuccess(updatedArticle as ArticleSummary);
      }
      
      onClose();
    } catch (error) {
      console.error('خطأ في تحديث المقال:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // معالجة إغلاق المودال
  const handleClose = () => {
    setFormData({
      title: article.title,
      excerpt: article.excerpt,
      category_id: article.category_id,
      status: 'published',
      is_published: article.is_published,
      is_featured: article.is_featured
    });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <PencilIcon className="w-6 h-6 text-blue-600 ml-2" />
            <h2 className="text-xl font-semibold text-gray-900">تعديل المقال</h2>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          
          {/* العنوان */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              عنوان المقال *
            </label>
            <input
              type="text"
              value={formData.title || ''}
              onChange={(e) => updateFormData('title', e.target.value)}
              placeholder="أدخل عنوان المقال..."
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.title ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">{errors.title}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">
              {(formData.title?.length || 0)}/200 حرف
            </p>
          </div>

          {/* المقتطف */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              مقتطف المقال
            </label>
            <textarea
              value={formData.excerpt || ''}
              onChange={(e) => updateFormData('excerpt', e.target.value)}
              placeholder="ملخص قصير للمقال..."
              rows={3}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.excerpt ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.excerpt && (
              <p className="text-red-500 text-sm mt-1">{errors.excerpt}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">
              {(formData.excerpt?.length || 0)}/500 حرف
            </p>
          </div>

          {/* الفئة */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الفئة
            </label>
            <select
              value={formData.category_id || ''}
              onChange={(e) => updateFormData('category_id', e.target.value ? Number(e.target.value) : undefined)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">اختر الفئة</option>
              {mockCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* الحالة والخيارات */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* حالة النشر */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                حالة النشر
              </label>
              <select
                value={formData.status || 'published'}
                onChange={(e) => updateFormData('status', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="published">منشور</option>
                <option value="draft">مسودة</option>
                <option value="archived">مؤرشف</option>
              </select>
            </div>

            {/* حالة النشر التلقائية */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                النشر
              </label>
              <div className="flex items-center mt-3">
                <input
                  type="checkbox"
                  checked={formData.is_published || false}
                  onChange={(e) => updateFormData('is_published', e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label className="mr-2 text-sm text-gray-700">
                  منشور
                </label>
              </div>
            </div>

            {/* مقال مميز */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                التمييز
              </label>
              <div className="flex items-center mt-3">
                <input
                  type="checkbox"
                  checked={formData.is_featured || false}
                  onChange={(e) => updateFormData('is_featured', e.target.checked)}
                  className="rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
                />
                <label className="mr-2 text-sm text-gray-700">
                  مقال مميز
                </label>
              </div>
            </div>
          </div>

          {/* معلومات المقال الحالية */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-3">معلومات المقال الحالي:</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">المؤلف:</span>
                <span className="mr-2 font-medium">{article.author_name}</span>
              </div>
              <div>
                <span className="text-gray-600">عدد الكلمات:</span>
                <span className="mr-2 font-medium">{article.word_count?.toLocaleString() || 0}</span>
              </div>
              <div>
                <span className="text-gray-600">المشاهدات:</span>
                <span className="mr-2 font-medium">{article.view_count?.toLocaleString() || 0}</span>
              </div>
              <div>
                <span className="text-gray-600">الإعجابات:</span>
                <span className="mr-2 font-medium">{article.like_count?.toLocaleString() || 0}</span>
              </div>
            </div>
          </div>

          {/* تحذير */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex">
              <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600 ml-2 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="text-yellow-800 font-medium">ملاحظة:</p>
                <p className="text-yellow-700 mt-1">
                  هذا التعديل السريع يؤثر على المعلومات الأساسية فقط. لتعديل المحتوى أو الصور أو SEO، 
                  استخدم صفحة التعديل الكاملة.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
          <button
            onClick={handleClose}
            disabled={isLoading || isUpdating}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            إلغاء
          </button>
          
          <button
            onClick={handleSave}
            disabled={isLoading || isUpdating}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading || isUpdating ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin ml-2" />
                جاري الحفظ...
              </>
            ) : (
              <>
                <CheckIcon className="w-5 h-5 ml-2" />
                حفظ التغييرات
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditArticleModal;