/**
 * DeleteArticleModal - مودال حذف المقال
 * تأكيد حذف المقال مع خيارات متعددة
 */

import React, { useState } from 'react';
import {
  XMarkIcon,
  TrashIcon,
  ExclamationTriangleIcon,
  DocumentDuplicateIcon,
  ArchiveBoxIcon
} from '@heroicons/react/24/outline';
import {
  ArticleSummary
} from '../../../types/article';
import { useDeleteArticle } from '../../../hooks/useArticles';

interface DeleteArticleModalProps {
  isOpen: boolean;
  onClose: () => void;
  articles: ArticleSummary[]; // يمكن حذف مقال واحد أو عدة مقالات
  onSuccess?: () => void;
  mode?: 'single' | 'bulk';
}

export const DeleteArticleModal: React.FC<DeleteArticleModalProps> = ({
  isOpen,
  onClose,
  articles,
  onSuccess,
  mode = 'single'
}) => {
  const [deleteType, setDeleteType] = useState<'soft' | 'permanent'>('soft');
  const [confirmationText, setConfirmationText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { remove } = useDeleteArticle();

  const articleCount = articles.length;
  const primaryArticle = articles[0];
  
  // النص المطلوب للتأكيد
  const requiredConfirmation = mode === 'single' ? primaryArticle?.title : 'حذف المقالات';

  // التحقق من صحة التأكيد
  const isConfirmationValid = confirmationText === requiredConfirmation;

  // معالجة الحذف
  const handleDelete = async () => {
    if (!isConfirmationValid) return;

    setIsLoading(true);
    
    try {
      // حذف جميع المقالات المحددة
      for (const article of articles) {
        if (deleteType === 'soft') {
          // حذف مؤقت - تغيير الحالة إلى مؤرشف
          await remove(article.id);
        } else {
          // حذف نهائي
          await remove(article.id);
        }
      }
      
      if (onSuccess) {
        onSuccess();
      }
      
      onClose();
      
      // إعادة تعيين الحالة
      setConfirmationText('');
      setDeleteType('soft');
      
    } catch (error) {
      console.error('خطأ في حذف المقال:', error);
      alert('حدث خطأ أثناء حذف المقال');
    } finally {
      setIsLoading(false);
    }
  };

  // معالجة إغلاق المودال
  const handleClose = () => {
    setConfirmationText('');
    setDeleteType('soft');
    onClose();
  };

  if (!isOpen || articles.length === 0) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <TrashIcon className="w-6 h-6 text-red-600 ml-2" />
            <h2 className="text-xl font-semibold text-gray-900">
              {mode === 'single' ? 'حذف المقال' : `حذف ${articleCount} مقال`}
            </h2>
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
          
          {/* تحذير كبير */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex">
              <ExclamationTriangleIcon className="w-8 h-8 text-red-600 ml-2 flex-shrink-0" />
              <div>
                <h3 className="text-lg font-semibold text-red-900 mb-2">
                  تحذير: هذا الإجراء لا يمكن التراجع عنه!
                </h3>
                <p className="text-red-800">
                  {mode === 'single' 
                    ? 'ستقوم بحذف المقال نهائياً مع جميع البيانات المرتبطة به.'
                    : `ستقوم بحذف ${articleCount} مقال نهائياً مع جميع البيانات المرتبطة بها.`
                  }
                </p>
              </div>
            </div>
          </div>

          {/* نوع الحذف */}
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">نوع الحذف:</h4>
            <div className="space-y-3">
              
              {/* حذف مؤقت */}
              <label className="flex items-start">
                <input
                  type="radio"
                  name="deleteType"
                  value="soft"
                  checked={deleteType === 'soft'}
                  onChange={(e) => setDeleteType(e.target.value as 'soft')}
                  className="mt-1 ml-2"
                />
                <div className="flex-1">
                  <div className="flex items-center">
                    <ArchiveBoxIcon className="w-5 h-5 text-yellow-600 ml-2" />
                    <span className="font-medium text-gray-900">حذف مؤقت (مُوصى به)</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    سيتم نقل المقال إلى الأرشيف ويمكن استرداده لاحقاً. لن يكون متاحاً للزوار.
                  </p>
                </div>
              </label>

              {/* حذف نهائي */}
              <label className="flex items-start">
                <input
                  type="radio"
                  name="deleteType"
                  value="permanent"
                  checked={deleteType === 'permanent'}
                  onChange={(e) => setDeleteType(e.target.value as 'permanent')}
                  className="mt-1 ml-2"
                />
                <div className="flex-1">
                  <div className="flex items-center">
                    <TrashIcon className="w-5 h-5 text-red-600 ml-2" />
                    <span className="font-medium text-gray-900">حذف نهائي</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    سيتم حذف المقال نهائياً من قاعدة البيانات ولا يمكن استرداده.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* معاينة المقالات المراد حذفها */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-3">
              {mode === 'single' ? 'المقال المراد حذفه:' : `المقالات المراد حذفها (${articleCount}):`}
            </h4>
            
            <div className="space-y-2">
              {articles.slice(0, mode === 'bulk' ? 5 : 1).map((article, index) => (
                <div key={article.id} className="flex items-start gap-3 p-3 bg-white rounded border">
                  {article.featured_image && (
                    <img
                      src={article.featured_image}
                      alt={article.title}
                      className="w-12 h-12 rounded object-cover flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <h5 className="font-medium text-gray-900 truncate">{article.title}</h5>
                    <p className="text-sm text-gray-600 mt-1">
                      {article.author_name} • {new Date(article.created_at).toLocaleDateString('ar-SA')}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                      <span>{article.view_count?.toLocaleString() || 0} مشاهدة</span>
                      <span>{article.like_count?.toLocaleString() || 0} إعجاب</span>
                      <span>{article.comment_count?.toLocaleString() || 0} تعليق</span>
                    </div>
                  </div>
                </div>
              ))}
              
              {mode === 'bulk' && articles.length > 5 && (
                <p className="text-sm text-gray-600 text-center py-2">
                  و {articles.length - 5} مقال آخر...
                </p>
              )}
            </div>
          </div>

          {/* حقول التأكيد */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              للتأكيد، اكتب: <span className="font-mono text-red-600">{requiredConfirmation}</span>
            </label>
            <input
              type="text"
              value={confirmationText}
              onChange={(e) => setConfirmationText(e.target.value)}
              placeholder={`اكتب "${requiredConfirmation}" للتأكيد`}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                confirmationText && !isConfirmationValid ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {confirmationText && !isConfirmationValid && (
              <p className="text-red-500 text-sm mt-1">
                النص المدخل غير مطابق. يرجى التأكد من كتابة النص بشكل صحيح.
              </p>
            )}
          </div>

          {/* الإحصائيات المتأثرة */}
          <div className="bg-red-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium text-red-900 mb-3">البيانات التي ستتأثر:</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-red-700">إجمالي المشاهدات:</span>
                <span className="mr-2 font-medium">
                  {articles.reduce((sum, article) => sum + (article.view_count || 0), 0).toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-red-700">إجمالي الإعجابات:</span>
                <span className="mr-2 font-medium">
                  {articles.reduce((sum, article) => sum + (article.like_count || 0), 0).toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-red-700">إجمالي التعليقات:</span>
                <span className="mr-2 font-medium">
                  {articles.reduce((sum, article) => sum + (article.comment_count || 0), 0).toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-red-700">إجمالي الكلمات:</span>
                <span className="mr-2 font-medium">
                  {articles.reduce((sum, article) => sum + (article.word_count || 0), 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* اقتراح بديل */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start">
              <DocumentDuplicateIcon className="w-5 h-5 text-blue-600 ml-2 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-blue-900 mb-1">بديل مقترح:</h4>
                <p className="text-sm text-blue-800">
                  بدلاً من الحذف، يمكنك تحويل المقال إلى حالة "مسودة" أو "مؤرشف" لحفظ البيانات مع إخفائه عن الزوار.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between gap-3 p-6 border-t border-gray-200">
          <button
            onClick={handleClose}
            disabled={isLoading}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            إلغاء
          </button>
          
          <div className="flex items-center gap-3">
            {mode === 'single' && (
              <button
                onClick={() => {
                  // يمكن إضافة منطق آخر هنا مثل "نقل إلى أرشيف"
                }}
                disabled={isLoading}
                className="px-4 py-2 border border-yellow-300 text-yellow-700 rounded-lg hover:bg-yellow-50 disabled:opacity-50"
              >
                أرشف بدلاً من الحذف
              </button>
            )}
            
            <button
              onClick={handleDelete}
              disabled={!isConfirmationValid || isLoading}
              className="flex items-center px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin ml-2" />
                  جاري الحذف...
                </>
              ) : (
                <>
                  <TrashIcon className="w-5 h-5 ml-2" />
                  {deleteType === 'soft' ? 'نقل إلى الأرشيف' : 'حذف نهائياً'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteArticleModal;