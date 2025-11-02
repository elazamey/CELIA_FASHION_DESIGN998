import React, { useState } from 'react';
import {
  Squares2X2Icon,
  TrashIcon,
  PencilIcon,
  CurrencyDollarIcon,
  EyeSlashIcon,
  EyeIcon,
  StarIcon,
  ArchiveBoxIcon,
  DocumentArrowDownIcon,
  CheckIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

interface BulkActionsProps {
  selectedCount: number;
  onBulkAction: (action: string, data?: any) => Promise<void>;
  onClearSelection: () => void;
}

const BulkActions: React.FC<BulkActionsProps> = ({
  selectedCount,
  onBulkAction,
  onClearSelection
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedAction, setSelectedAction] = useState<string>('');
  const [actionData, setActionData] = useState<any>({});
  const [loading, setLoading] = useState(false);

  // الإجراءات المتاحة
  const bulkActions = [
    {
      id: 'delete',
      label: 'حذف المنتجات',
      description: 'حذف المنتجات المحددة نهائياً',
      icon: TrashIcon,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      requiresConfirmation: true,
      warning: 'سيتم حذف هذه المنتجات نهائياً ولا يمكن التراجع عن هذا الإجراء'
    },
    {
      id: 'archive',
      label: 'أرشفة المنتجات',
      description: 'أرشفة المنتجات وإخفاؤها من المتجر',
      icon: ArchiveBoxIcon,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      requiresConfirmation: true,
      warning: 'سيتم أرشفة هذه المنتجات وإخفاؤها من المتجر'
    },
    {
      id: 'activate',
      label: 'تفعيل المنتجات',
      description: 'تفعيل المنتجات المحددة',
      icon: EyeIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      requiresConfirmation: false
    },
    {
      id: 'deactivate',
      label: 'إلغاء تفعيل المنتجات',
      description: 'إلغاء تفعيل المنتجات المحددة',
      icon: EyeSlashIcon,
      color: 'text-gray-600',
      bgColor: 'bg-gray-50',
      requiresConfirmation: false
    },
    {
      id: 'feature',
      label: 'إضافة للمميزة',
      description: 'إضافة المنتجات المحددة للمميزة',
      icon: StarIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      requiresConfirmation: false
    },
    {
      id: 'unfeature',
      label: 'إزالة من المميزة',
      description: 'إزالة المنتجات المحددة من المميزة',
      icon: StarIcon,
      color: 'text-gray-600',
      bgColor: 'bg-gray-50',
      requiresConfirmation: false
    },
    {
      id: 'update_price',
      label: 'تحديث الأسعار',
      description: 'تحديث أسعار المنتجات المحددة',
      icon: CurrencyDollarIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      requiresConfirmation: false,
      requiresData: true
    },
    {
      id: 'export_csv',
      label: 'تصدير CSV',
      description: 'تصدير بيانات المنتجات المحددة',
      icon: DocumentArrowDownIcon,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      requiresConfirmation: false
    }
  ];

  // معالجة اختيار إجراء
  const handleActionSelect = (actionId: string) => {
    const action = bulkActions.find(a => a.id === actionId);
    if (!action) return;

    if (action.requiresData) {
      setSelectedAction(actionId);
      setShowConfirmDialog(true);
    } else if (action.requiresConfirmation) {
      setSelectedAction(actionId);
      setShowConfirmDialog(true);
    } else {
      executeAction(actionId);
    }
  };

  // تنفيذ الإجراء
  const executeAction = async (actionId: string, data?: any) => {
    setLoading(true);
    try {
      await onBulkAction(actionId, data || actionData);
      setShowConfirmDialog(false);
      setIsOpen(false);
      setActionData({});
    } catch (error) {
      console.error('خطأ في تنفيذ الإجراء:', error);
    } finally {
      setLoading(false);
    }
  };

  // معالجة تحديث البيانات
  const handleDataChange = (field: string, value: any) => {
    setActionData(prev => ({ ...prev, [field]: value }));
  };

  // الحصول على تفاصيل الإجراء المحدد
  const getSelectedAction = () => {
    return bulkActions.find(a => a.id === selectedAction);
  };

  const selectedActionDetails = getSelectedAction();

  return (
    <>
      <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-40">
        <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Squares2X2Icon className="w-5 h-5 text-gray-600" />
              <span className="text-sm text-gray-600">
                تم تحديد {selectedCount} منتج
              </span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                إجراءات متعددة
              </button>

              <button
                onClick={onClearSelection}
                className="px-3 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* قائمة الإجراءات */}
          {isOpen && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {bulkActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.id}
                      onClick={() => handleActionSelect(action.id)}
                      className={`p-3 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors text-right`}
                    >
                      <div className="flex flex-col items-center gap-2">
                        <div className={`p-2 rounded-lg ${action.bgColor}`}>
                          <Icon className={`w-4 h-4 ${action.color}`} />
                        </div>
                        <div className="text-center">
                          <p className="text-xs font-medium text-gray-900">
                            {action.label}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {action.description}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* نافذة التأكيد */}
      {showConfirmDialog && selectedActionDetails && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-end justify-center px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            {/* Background overlay */}
            <div 
              className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
              onClick={() => setShowConfirmDialog(false)}
            />

            {/* Modal */}
            <div className="inline-block align-bottom bg-white rounded-lg text-right overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              {/* Header */}
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-2 rounded-lg ${selectedActionDetails.bgColor}`}>
                    <selectedActionDetails.icon className={`w-6 h-6 ${selectedActionDetails.color}`} />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900">
                    {selectedActionDetails.label}
                  </h3>
                </div>

                {/* Warning */}
                {selectedActionDetails.requiresConfirmation && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                    <p className="text-sm text-yellow-800">
                      {selectedActionDetails.warning}
                    </p>
                  </div>
                )}

                {/* Action-specific form */}
                {selectedAction === 'update_price' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        نوع التحديث
                      </label>
                      <select
                        onChange={(e) => handleDataChange('type', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="percentage">نسبة مئوية</option>
                        <option value="fixed">قيمة ثابتة</option>
                        <option value="multiply">ضرب في قيمة</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        القيمة
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        onChange={(e) => handleDataChange('value', parseFloat(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="0.00"
                      />
                    </div>

                    <div>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          onChange={(e) => handleDataChange('round_prices', e.target.checked)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="mr-3 text-sm text-gray-700">
                          تقريب الأسعار لأقرب رقم صحيح
                        </span>
                      </label>
                    </div>
                  </div>
                )}

                {/* Confirmation for simple actions */}
                {selectedActionDetails.requiresConfirmation && selectedAction !== 'update_price' && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-3">
                      هل أنت متأكد من تطبيق هذا الإجراء على {selectedCount} منتج؟
                    </p>
                    
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        onChange={(e) => handleDataChange('confirm', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="mr-3 text-sm text-gray-700">
                        نعم، أنا متأكد من هذا الإجراء
                      </span>
                    </label>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  onClick={() => executeAction(selectedAction)}
                  disabled={
                    loading || 
                    (selectedAction === 'update_price' && !actionData.type) ||
                    (selectedActionDetails.requiresConfirmation && !actionData.confirm)
                  }
                  className={`w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed ${
                    selectedAction === 'delete' 
                      ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
                      : selectedAction === 'archive'
                      ? 'bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-500'
                      : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
                  }`}
                >
                  {loading ? 'جاري التنفيذ...' : 'تأكيد'}
                </button>
                
                <button
                  onClick={() => {
                    setShowConfirmDialog(false);
                    setActionData({});
                  }}
                  disabled={loading}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Progress Indicator */}
      {loading && (
        <div className="fixed bottom-6 right-6 z-50">
          <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-4">
            <div className="flex items-center gap-3">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
              <span className="text-sm text-gray-600">جاري تنفيذ الإجراء...</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BulkActions;