import React, { useState } from 'react';
import { Product } from '../../../types';
import { 
  ExclamationTriangleIcon, 
  TrashIcon, 
  ArchiveBoxIcon,
  XMarkIcon 
} from '@heroicons/react/24/outline';

interface DeleteProductModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  onDelete: (productId: number, permanently: boolean) => Promise<void>;
  loading?: boolean;
}

const DeleteProductModal: React.FC<DeleteProductModalProps> = ({
  product,
  isOpen,
  onClose,
  onDelete,
  loading = false
}) => {
  const [deleteType, setDeleteType] = useState<'archive' | 'permanent'>('archive');
  const [confirmationText, setConfirmationText] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (deleteType === 'permanent' && confirmationText !== product.name) {
      setError('يجب إدخال اسم المنتج للتأكيد');
      return;
    }

    try {
      await onDelete(product.id, deleteType === 'permanent');
      onClose();
      setConfirmationText('');
      setError('');
    } catch (error) {
      setError('حدث خطأ أثناء الحذف');
    }
  };

  const handleClose = () => {
    setConfirmationText('');
    setError('');
    setDeleteType('archive');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-end justify-center px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div 
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={handleClose}
        />

        {/* Modal */}
        <div className="inline-block align-bottom bg-white rounded-lg text-right overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          {/* Header */}
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <ExclamationTriangleIcon className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">
                  حذف المنتج
                </h3>
              </div>
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600"
                disabled={loading}
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>

            {/* Product Info */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-4">
                <img
                  src={product.main_image}
                  alt={product.name}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 truncate">
                    {product.name}
                  </h4>
                  <p className="text-sm text-gray-600">
                    SKU: {product.sku}
                  </p>
                  <p className="text-sm text-gray-600">
                    السعر: {product.price.toFixed(2)} {product.currency}
                  </p>
                </div>
              </div>
            </div>

            {/* Warning Message */}
            <div className="mb-6">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex">
                  <ExclamationTriangleIcon className="w-5 h-5 text-yellow-400 mt-0.5 ml-3 flex-shrink-0" />
                  <div>
                    <h3 className="text-sm font-medium text-yellow-800">
                      تحذير: هذا الإجراء لا يمكن التراجع عنه
                    </h3>
                    <div className="mt-2 text-sm text-yellow-700">
                      <p>
                        حذف المنتج سيؤثر على:
                      </p>
                      <ul className="list-disc list-inside mt-1 space-y-1">
                        <li>إمكانية عرض المنتج للعملاء</li>
                        <li>إمكانية إضافة المنتج لسلال العملاء</li>
                        <li>التقييمات والتعليقات المرتبطة</li>
                        {deleteType === 'permanent' && (
                          <>
                            <li className="font-medium">سيتم حذف جميع البيانات نهائياً</li>
                            <li className="font-medium">لن تتمكن من استعادة المنتج لاحقاً</li>
                          </>
                        )}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Delete Options */}
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-900 mb-3">
                اختر نوع الحذف:
              </h4>
              <div className="space-y-3">
                <label className="flex items-start">
                  <input
                    type="radio"
                    name="deleteType"
                    value="archive"
                    checked={deleteType === 'archive'}
                    onChange={(e) => setDeleteType(e.target.value as any)}
                    className="mt-1 h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <div className="mr-3">
                    <div className="flex items-center gap-2">
                      <ArchiveBoxIcon className="w-4 h-4 text-gray-600" />
                      <span className="text-sm font-medium text-gray-900">
                        أرشفة المنتج (مُوصى به)
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      سيتم إخفاء المنتج من المتجر وحفظ جميع البيانات. يمكنك استعادة المنتج لاحقاً من قسم المنتجات المؤرشفة.
                    </p>
                  </div>
                </label>

                <label className="flex items-start">
                  <input
                    type="radio"
                    name="deleteType"
                    value="permanent"
                    checked={deleteType === 'permanent'}
                    onChange={(e) => setDeleteType(e.target.value as any)}
                    className="mt-1 h-4 w-4 text-red-600 border-gray-300 focus:ring-red-500"
                  />
                  <div className="mr-3">
                    <div className="flex items-center gap-2">
                      <TrashIcon className="w-4 h-4 text-red-600" />
                      <span className="text-sm font-medium text-red-900">
                        حذف نهائي
                      </span>
                    </div>
                    <p className="text-sm text-red-700 mt-1">
                      سيتم حذف المنتج وجميع بياناته نهائياً من قاعدة البيانات. هذا الإجراء لا يمكن التراجع عنه.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Confirmation for permanent delete */}
            {deleteType === 'permanent' && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  للتأكيد، اكتب اسم المنتج: <span className="font-bold">{product.name}</span>
                </label>
                <input
                  type="text"
                  value={confirmationText}
                  onChange={(e) => {
                    setConfirmationText(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={`اكتب "${product.name}" للتأكيد`}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mb-4">
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <div className="flex">
                    <ExclamationTriangleIcon className="w-5 h-5 text-red-400 ml-3 flex-shrink-0" />
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Order impact warning */}
            {product.quantity > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex">
                  <ExclamationTriangleIcon className="w-5 h-5 text-blue-400 ml-3 flex-shrink-0" />
                  <div>
                    <h3 className="text-sm font-medium text-blue-800">
                      ملاحظة: المنتج لديه مخزون
                    </h3>
                    <p className="text-sm text-blue-700 mt-1">
                      هذا المنتج لديه {product.quantity} قطعة في المخزون. 
                      تأكد من إلغاء أي طلبات معلقة قبل الحذف.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading || (deleteType === 'permanent' && confirmationText !== product.name)}
              className={`w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed ${
                deleteType === 'permanent'
                  ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
                  : 'bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-500'
              }`}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  جاري الحذف...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {deleteType === 'permanent' ? (
                    <TrashIcon className="w-4 h-4" />
                  ) : (
                    <ArchiveBoxIcon className="w-4 h-4" />
                  )}
                  {deleteType === 'permanent' ? 'حذف نهائي' : 'أرشفة'}
                </div>
              )}
            </button>
            
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
            >
              إلغاء
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteProductModal;