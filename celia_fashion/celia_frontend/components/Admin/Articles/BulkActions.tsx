/**
 * BulkActions - إجراءات متعددة للمقالات
 * حذف متعدد، تحديث حالة متعدد، جدولة نشر متعددة، تصدير CSV
 */

import React, { useState } from 'react';
import {
  TrashIcon,
  PencilIcon,
  CalendarIcon,
  DocumentArrowDownIcon,
  EyeIcon,
  CheckIcon,
  XMarkIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import {
  ArticleSummary,
  ArticleStatus
} from '../../../types/article';

interface BulkActionsProps {
  selectedArticles: number[];
  onActionComplete: () => void;
  onCancel?: () => void;
}

export const BulkActions: React.FC<BulkActionsProps> = ({
  selectedArticles,
  onActionComplete,
  onCancel
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [currentAction, setCurrentAction] = useState<string>('');
  const [actionData, setActionData] = useState<any>({});

  // قائمة الإجراءات المتاحة
  const availableActions = [
    {
      id: 'delete',
      label: 'حذف المقالات',
      icon: TrashIcon,
      color: 'red',
      description: 'حذف جميع المقالات المحددة نهائياً',
      requiresConfirmation: true,
      fields: []
    },
    {
      id: 'change-status',
      label: 'تغيير الحالة',
      icon: PencilIcon,
      color: 'blue',
      description: 'تغيير حالة النشر لجميع المقالات المحددة',
      requiresConfirmation: true,
      fields: [
        {
          name: 'status',
          type: 'select',
          label: 'الحالة الجديدة',
          options: [
            { value: 'published', label: 'منشور' },
            { value: 'draft', label: 'مسودة' },
            { value: 'archived', label: 'مؤرشف' }
          ]
        }
      ]
    },
    {
      id: 'publish',
      label: 'نشر المقالات',
      icon: CheckIcon,
      color: 'green',
      description: 'نشر جميع المقالات المحددة',
      requiresConfirmation: true,
      fields: []
    },
    {
      id: 'schedule',
      label: 'جدولة النشر',
      icon: CalendarIcon,
      color: 'purple',
      description: 'جدولة نشر المقالات في تاريخ معين',
      requiresConfirmation: true,
      fields: [
        {
          name: 'publish_date',
          type: 'datetime-local',
          label: 'تاريخ ووقت النشر',
          required: true
        }
      ]
    },
    {
      id: 'feature',
      label: 'تمييز المقالات',
      icon: CheckIcon,
      color: 'yellow',
      description: 'جعل جميع المقالات المحددة مقالات مميزة',
      requiresConfirmation: true,
      fields: []
    },
    {
      id: 'unfeature',
      label: 'إزالة التمييز',
      icon: XMarkIcon,
      color: 'gray',
      description: 'إزالة صفة المميزة من جميع المقالات المحددة',
      requiresConfirmation: true,
      fields: []
    },
    {
      id: 'export-csv',
      label: 'تصدير CSV',
      icon: DocumentArrowDownIcon,
      color: 'blue',
      description: 'تصدير بيانات المقالات المحددة إلى ملف CSV',
      requiresConfirmation: false,
      fields: []
    }
  ];

  // معالجة تنفيذ الإجراء
  const handleExecuteAction = async () => {
    if (selectedArticles.length === 0) return;

    setIsLoading(true);
    
    try {
      switch (currentAction) {
        case 'delete':
          await handleBulkDelete();
          break;
        case 'change-status':
          await handleStatusChange();
          break;
        case 'publish':
          await handleBulkPublish();
          break;
        case 'schedule':
          await handleSchedulePublish();
          break;
        case 'feature':
          await handleFeatureArticles();
          break;
        case 'unfeature':
          await handleUnfeatureArticles();
          break;
        case 'export-csv':
          await handleExportCSV();
          break;
      }
      
      // إعادة تحميل البيانات وتنظيف الحالة
      onActionComplete();
      setShowConfirmModal(false);
      setCurrentAction('');
      setActionData({});
      
    } catch (error) {
      console.error('خطأ في تنفيذ الإجراء:', error);
      alert('حدث خطأ أثناء تنفيذ الإجراء');
    } finally {
      setIsLoading(false);
    }
  };

  // معالجة الحذف المتعدد
  const handleBulkDelete = async () => {
    // محاكاة استدعاء API
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    console.log('حذف المقالات:', selectedArticles);
    
    // في التطبيق الحقيقي، سيتم استدعاء API للحذف
    // await fetch('/api/articles/bulk-delete', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ article_ids: selectedArticles })
    // });
  };

  // معالجة تغيير الحالة
  const handleStatusChange = async () => {
    const newStatus: ArticleStatus = actionData.status;
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    console.log('تغيير الحالة إلى:', newStatus, 'للمقالات:', selectedArticles);
    
    // في التطبيق الحقيقي
    // await fetch('/api/articles/bulk-update-status', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ 
    //     article_ids: selectedArticles,
    //     status: newStatus 
    //   })
    // });
  };

  // معالجة النشر المتعدد
  const handleBulkPublish = async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('نشر المقالات:', selectedArticles);
    
    // await fetch('/api/articles/bulk-publish', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ article_ids: selectedArticles })
    // });
  };

  // معالجة الجدولة
  const handleSchedulePublish = async () => {
    const publishDate = actionData.publish_date;
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    console.log('جدولة النشر في:', publishDate, 'للمقالات:', selectedArticles);
    
    // await fetch('/api/articles/bulk-schedule', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ 
    //     article_ids: selectedArticles,
    //     publish_date: publishDate
    //   })
    // });
  };

  // معالجة التمييز
  const handleFeatureArticles = async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('تمييز المقالات:', selectedArticles);
    
    // await fetch('/api/articles/bulk-feature', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ 
    //     article_ids: selectedArticles,
    //     is_featured: true
    //   })
    // });
  };

  // معالجة إزالة التمييز
  const handleUnfeatureArticles = async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('إزالة تمييز المقالات:', selectedArticles);
    
    // await fetch('/api/articles/bulk-unfeature', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ 
    //     article_ids: selectedArticles,
    //     is_featured: false
    //   })
    // });
  };

  // معالجة تصدير CSV
  const handleExportCSV = async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // إنشاء ملف CSV
    const csvData = [
      ['ID', 'العنوان', 'المؤلف', 'الحالة', 'المشاهدات', 'الإعجابات', 'التعليقات', 'تاريخ الإنشاء'].join(','),
      ...selectedArticles.map(id => 
        [id, `مقال ${id}`, 'مؤلف', 'منشور', '100', '10', '5', '2023-10-15'].join(',')
      )
    ].join('\n');
    
    // تحميل الملف
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `articles_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // معالجة بدء الإجراء
  const handleStartAction = (actionId: string) => {
    const action = availableActions.find(a => a.id === actionId);
    if (!action) return;

    setCurrentAction(actionId);
    
    if (action.requiresConfirmation) {
      setShowConfirmModal(true);
    } else {
      handleExecuteAction();
    }
  };

  // معالجة تغيير بيانات الإجراء
  const handleActionDataChange = (fieldName: string, value: any) => {
    setActionData(prev => ({ ...prev, [fieldName]: value }));
  };

  if (selectedArticles.length === 0) {
    return null;
  }

  const selectedAction = availableActions.find(a => a.id === currentAction);

  return (
    <>
      <div className="flex items-center gap-3">
        
        {/* عدد المقالات المحددة */}
        <span className="text-sm text-gray-600 font-medium">
          {selectedArticles.length} مقال محدد
        </span>
        
        {/* أزرار الإجراءات */}
        <div className="flex items-center gap-2">
          
          {/* الإجراءات السريعة */}
          <button
            onClick={() => handleStartAction('publish')}
            className="flex items-center px-3 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700"
          >
            <CheckIcon className="w-4 h-4 ml-1" />
            نشر
          </button>
          
          <button
            onClick={() => handleStartAction('feature')}
            className="flex items-center px-3 py-2 bg-yellow-600 text-white text-sm rounded-lg hover:bg-yellow-700"
          >
            <CheckIcon className="w-4 h-4 ml-1" />
            تمييز
          </button>
          
          <button
            onClick={() => handleStartAction('export-csv')}
            className="flex items-center px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
          >
            <DocumentArrowDownIcon className="w-4 h-4 ml-1" />
            تصدير
          </button>
        </div>

        {/* قائمة الإجراءات الكاملة */}
        <div className="relative group">
          <button className="flex items-center px-3 py-2 bg-gray-600 text-white text-sm rounded-lg hover:bg-gray-700">
            المزيد
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          
          <div className="absolute left-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
            <div className="p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">إجراءات متعددة</h3>
              
              <div className="space-y-3">
                {availableActions.map((action) => {
                  const Icon = action.icon;
                  const colorClasses = {
                    red: 'text-red-600 hover:bg-red-50',
                    blue: 'text-blue-600 hover:bg-blue-50',
                    green: 'text-green-600 hover:bg-green-50',
                    purple: 'text-purple-600 hover:bg-purple-50',
                    yellow: 'text-yellow-600 hover:bg-yellow-50',
                    gray: 'text-gray-600 hover:bg-gray-50'
                  };
                  
                  return (
                    <button
                      key={action.id}
                      onClick={() => handleStartAction(action.id)}
                      className={`w-full flex items-center p-3 rounded-lg transition-colors ${colorClasses[action.color as keyof typeof colorClasses]}`}
                    >
                      <Icon className="w-5 h-5 ml-3 flex-shrink-0" />
                      <div className="text-right flex-1">
                        <div className="font-medium">{action.label}</div>
                        <div className="text-sm text-gray-500">{action.description}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* زر الإلغاء */}
        {onCancel && (
          <button
            onClick={onCancel}
            className="flex items-center px-3 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50"
          >
            <XMarkIcon className="w-4 h-4 ml-1" />
            إلغاء التحديد
          </button>
        )}
      </div>

      {/* Modal التأكيد */}
      {showConfirmModal && selectedAction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            
            {/* Header */}
            <div className="flex items-center mb-4">
              <ExclamationTriangleIcon className="w-6 h-6 text-red-600 ml-2" />
              <h3 className="text-lg font-semibold text-gray-900">
                تأكيد الإجراء
              </h3>
            </div>

            {/* Content */}
            <div className="mb-6">
              <p className="text-gray-700 mb-4">
                هل أنت متأكد من تنفيذ الإجراء التالي على {selectedArticles.length} مقال؟
              </p>
              
              <div className="bg-gray-50 p-3 rounded-lg mb-4">
                <div className="flex items-center">
                  <selectedAction.icon className={`w-5 h-5 text-${selectedAction.color}-600 ml-2`} />
                  <span className="font-medium">{selectedAction.label}</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">{selectedAction.description}</p>
              </div>

              {/* حقول إضافية */}
              {selectedAction.fields.map((field) => (
                <div key={field.name} className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {field.label}
                    {field.required && <span className="text-red-500 mr-1">*</span>}
                  </label>
                  
                  {field.type === 'select' ? (
                    <select
                      value={actionData[field.name] || ''}
                      onChange={(e) => handleActionDataChange(field.name, e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="">اختر {field.label.toLowerCase()}</option>
                      {field.options?.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'datetime-local' ? (
                    <input
                      type="datetime-local"
                      value={actionData[field.name] || ''}
                      onChange={(e) => handleActionDataChange(field.name, e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      min={new Date().toISOString().slice(0, 16)}
                    />
                  ) : (
                    <input
                      type="text"
                      value={actionData[field.name] || ''}
                      onChange={(e) => handleActionDataChange(field.name, e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder={`أدخل ${field.label.toLowerCase()}`}
                    />
                  )}
                </div>
              ))}

              {/* تحذير خاص للحذف */}
              {currentAction === 'delete' && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex">
                    <ExclamationTriangleIcon className="w-5 h-5 text-red-400 ml-2" />
                    <div className="text-sm">
                      <p className="text-red-800 font-medium">تحذير: هذا الإجراء لا يمكن التراجع عنه!</p>
                      <p className="text-red-700 mt-1">
                        سيتم حذف {selectedArticles.length} مقال نهائياً مع جميع البيانات المرتبطة به.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={handleExecuteAction}
                disabled={isLoading || (selectedAction.fields.some(f => f.required && !actionData[f.name]))}
                className={`flex-1 flex items-center justify-center px-4 py-2 text-white rounded-lg disabled:opacity-50 ${
                  currentAction === 'delete' 
                    ? 'bg-red-600 hover:bg-red-700' 
                    : 'bg-purple-600 hover:bg-purple-700'
                }`}
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin ml-2" />
                ) : (
                  <selectedAction.icon className="w-5 h-5 ml-2" />
                )}
                {isLoading ? 'جاري التنفيذ...' : 'تأكيد'}
              </button>
              
              <button
                onClick={() => {
                  setShowConfirmModal(false);
                  setCurrentAction('');
                  setActionData({});
                }}
                disabled={isLoading}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BulkActions;