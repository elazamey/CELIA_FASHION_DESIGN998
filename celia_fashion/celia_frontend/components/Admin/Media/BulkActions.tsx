/**
 * BulkActions - العمليات المجمعة على الوسائط
 * تنفيذ عمليات مجمعة على ملفات متعددة
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrashIcon,
  ArchiveBoxArrowDownIcon,
  TagIcon,
  FolderIcon,
  ArrowsRightLeftIcon,
  SparklesIcon,
  CheckIcon,
  XMarkIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { MediaFile } from '../../../lib/store/media';
import { useMediaStore } from '../../../lib/store/media';
import { clsx } from 'clsx';

interface BulkActionsProps {
  selectedFiles: number[];
  files: MediaFile[];
  onClose?: () => void;
  className?: string;
}

interface BulkOperation {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  action: (fileIds: number[], options?: any) => Promise<any>;
  requiresOptions?: boolean;
}

const BulkActions: React.FC<BulkActionsProps> = ({
  selectedFiles,
  files,
  onClose,
  className
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentOperation, setCurrentOperation] = useState<BulkOperation | null>(null);
  const [operationOptions, setOperationOptions] = useState<any>({});
  const [isExecuting, setIsExecuting] = useState(false);
  const [results, setResults] = useState<any[]>([]);

  const {
    bulkDelete,
    bulkOptimize,
    bulkMove,
    selectAll,
    clearSelection,
    addNotification
  } = useMediaStore();

  // Operations configuration
  const operations: BulkOperation[] = [
    {
      id: 'delete',
      name: 'حذف الملفات',
      description: 'حذف الملفات المحددة نهائياً',
      icon: TrashIcon,
      color: 'text-red-600 bg-red-100 hover:bg-red-200',
      action: async (fileIds) => {
        return await bulkDelete(fileIds);
      }
    },
    {
      id: 'optimize',
      name: 'تحسين الصور',
      description: 'ضغط وتحسين الصور المحددة',
      icon: SparklesIcon,
      color: 'text-blue-600 bg-blue-100 hover:bg-blue-200',
      action: async (fileIds, options) => {
        const imageFiles = files.filter(f => fileIds.includes(f.id) && f.file_type === 'image');
        if (imageFiles.length === 0) {
          throw new Error('لا توجد صور للتoptimize');
        }
        return await bulkOptimize(imageFiles.map(f => f.id), {
          operation: 'compress',
          parameters: {
            quality: options?.quality || 85,
            max_width: options?.maxWidth || 1920,
            max_height: options?.maxHeight || 1080
          }
        });
      },
      requiresOptions: true
    },
    {
      id: 'move',
      name: 'نقل الملفات',
      description: 'نقل الملفات إلى مجلد آخر',
      icon: FolderIcon,
      color: 'text-green-600 bg-green-100 hover:bg-green-200',
      action: async (fileIds, options) => {
        if (!options?.targetFolder) {
          throw new Error('يجب تحديد المجلد المستهدف');
        }
        return await bulkMove(fileIds, options.targetFolder);
      },
      requiresOptions: true
    },
    {
      id: 'download',
      name: 'تحميل مجمع',
      description: 'تحميل الملفات المحددة كملف مضغوط',
      icon: ArchiveBoxArrowDownIcon,
      color: 'text-purple-600 bg-purple-100 hover:bg-purple-200',
      action: async (fileIds) => {
        // Implementation for bulk download
        return { success: true, downloaded: fileIds.length };
      }
    },
    {
      id: 'tag',
      name: 'إضافة علامات',
      description: 'إضافة علامات للملفات المحددة',
      icon: TagIcon,
      color: 'text-yellow-600 bg-yellow-100 hover:bg-yellow-200',
      action: async (fileIds, options) => {
        if (!options?.tags || options.tags.length === 0) {
          throw new Error('يجب تحديد علامة واحدة على الأقل');
        }
        // Implementation for bulk tagging
        return { success: true, tagged: fileIds.length, tags: options.tags };
      },
      requiresOptions: true
    },
    {
      id: 'archive',
      name: 'أرشفة',
      description: 'نقل الملفات إلى الأرشيف',
      icon: ArchiveBoxArrowDownIcon,
      color: 'text-gray-600 bg-gray-100 hover:bg-gray-200',
      action: async (fileIds) => {
        return await bulkMove(fileIds, 'archive');
      }
    }
  ];

  // Execute operation
  const executeOperation = async (operation: BulkOperation) => {
    if (selectedFiles.length === 0) {
      addNotification('warning', 'يرجى تحديد ملفات أولاً');
      return;
    }

    setIsExecuting(true);
    setResults([]);

    try {
      const result = await operation.action(selectedFiles, operationOptions);
      setResults([result]);

      // Show success message
      const message = getSuccessMessage(operation.id, selectedFiles.length);
      addNotification('success', message);

      // Refresh files after operation
      // refreshFiles();
      
      // Clear selection
      clearSelection();
      
      // Close modal after delay
      setTimeout(() => {
        setIsOpen(false);
        setCurrentOperation(null);
        setOperationOptions({});
        setResults([]);
      }, 2000);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'حدث خطأ غير متوقع';
      addNotification('error', errorMessage);
      setResults([{ success: false, error: errorMessage }]);
    } finally {
      setIsExecuting(false);
    }
  };

  // Get success message based on operation type
  const getSuccessMessage = (operationId: string, fileCount: number): string => {
    switch (operationId) {
      case 'delete':
        return `تم حذف ${fileCount} ملف بنجاح`;
      case 'optimize':
        return `تم تحسين ${fileCount} صورة بنجاح`;
      case 'move':
        return `تم نقل ${fileCount} ملف بنجاح`;
      case 'download':
        return `تم بدء تحميل ${fileCount} ملف`;
      case 'tag':
        return `تم إضافة العلامات لـ ${fileCount} ملف`;
      case 'archive':
        return `تم أرشفة ${fileCount} ملف بنجاح`;
      default:
        return `تمت العملية على ${fileCount} ملف بنجاح`;
    }
  };

  // Get selected files info
  const selectedFilesInfo = files.filter(f => selectedFiles.includes(f.id));
  const totalSize = selectedFilesInfo.reduce((sum, file) => sum + file.file_size, 0);

  // Format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (selectedFiles.length === 0) {
    return null;
  }

  return (
    <>
      {/* Trigger Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className={clsx(
          "fixed bottom-6 right-6 z-40 flex items-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700 transition-colors",
          className
        )}
        onClick={() => setIsOpen(true)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <ArrowsRightLeftIcon className="h-5 w-5" />
        <span className="font-medium">{selectedFiles.length} محدد</span>
        <span className="bg-blue-500 px-2 py-0.5 rounded-full text-xs">
          {formatFileSize(totalSize)}
        </span>
      </motion.button>

      {/* Bulk Actions Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    العمليات المجمعة
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    {selectedFiles.length} ملف محدد • {formatFileSize(totalSize)}
                  </p>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <XMarkIcon className="h-5 w-5 text-gray-500" />
                </button>
              </div>

              {/* Selected Files Summary */}
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-sm font-medium text-gray-900 mb-3">الملفات المحددة</h3>
                <div className="max-h-32 overflow-y-auto space-y-2">
                  {selectedFilesInfo.slice(0, 5).map((file) => (
                    <div key={file.id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg">
                          {file.file_type === 'image' ? '🖼️' : 
                           file.file_type === 'video' ? '🎬' : 
                           file.file_type === 'audio' ? '🎵' : '📄'}
                        </span>
                        <span className="truncate max-w-xs">{file.original_filename}</span>
                      </div>
                      <span className="text-gray-500">{formatFileSize(file.file_size)}</span>
                    </div>
                  ))}
                  {selectedFilesInfo.length > 5 && (
                    <p className="text-sm text-gray-500 text-center">
                      و {selectedFilesInfo.length - 5} ملف آخر...
                    </p>
                  )}
                </div>
              </div>

              {/* Operation Options */}
              {currentOperation?.requiresOptions && (
                <div className="p-6 border-b border-gray-200">
                  <h3 className="text-sm font-medium text-gray-900 mb-3">
                    خيارات {currentOperation.name}
                  </h3>
                  
                  {currentOperation.id === 'optimize' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          جودة الضغط
                        </label>
                        <input
                          type="range"
                          min="10"
                          max="100"
                          defaultValue="85"
                          onChange={(e) => setOperationOptions(prev => ({
                            ...prev,
                            quality: parseInt(e.target.value)
                          }))}
                          className="w-full"
                        />
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                          <span>10%</span>
                          <span>85%</span>
                          <span>100%</span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            العرض الأقصى
                          </label>
                          <input
                            type="number"
                            defaultValue="1920"
                            onChange={(e) => setOperationOptions(prev => ({
                              ...prev,
                              maxWidth: parseInt(e.target.value)
                            }))}
                            className="w-full p-2 border border-gray-300 rounded text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            الارتفاع الأقصى
                          </label>
                          <input
                            type="number"
                            defaultValue="1080"
                            onChange={(e) => setOperationOptions(prev => ({
                              ...prev,
                              maxHeight: parseInt(e.target.value)
                            }))}
                            className="w-full p-2 border border-gray-300 rounded text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {currentOperation.id === 'move' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        المجلد المستهدف
                      </label>
                      <select
                        onChange={(e) => setOperationOptions(prev => ({
                          ...prev,
                          targetFolder: e.target.value
                        }))}
                        className="w-full p-2 border border-gray-300 rounded text-sm"
                      >
                        <option value="">اختر المجلد</option>
                        <option value="products">منتجات</option>
                        <option value="articles">مقالات</option>
                        <option value="banners">بنرات</option>
                        <option value="avatars">صور شخصية</option>
                        <option value="archive">الأرشيف</option>
                      </select>
                    </div>
                  )}
                  
                  {currentOperation.id === 'tag' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        العلامات
                      </label>
                      <input
                        type="text"
                        placeholder="أدخل علامة واحدة أو أكثر مفصولة بفواصل"
                        onChange={(e) => setOperationOptions(prev => ({
                          ...prev,
                          tags: e.target.value.split(',').map(t => t.trim()).filter(t => t)
                        }))}
                        className="w-full p-2 border border-gray-300 rounded text-sm"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Operations List */}
              {!currentOperation && (
                <div className="p-6">
                  <h3 className="text-sm font-medium text-gray-900 mb-4">اختر العملية</h3>
                  <div className="grid grid-cols-1 gap-3">
                    {operations.map((operation) => {
                      const Icon = operation.icon;
                      
                      return (
                        <button
                          key={operation.id}
                          onClick={() => {
                            if (operation.requiresOptions) {
                              setCurrentOperation(operation);
                            } else {
                              executeOperation(operation);
                            }
                          }}
                          className={clsx(
                            "flex items-center space-x-3 p-4 rounded-lg border-2 transition-all duration-200 text-left",
                            operation.color
                          )}
                        >
                          <Icon className="h-6 w-6 flex-shrink-0" />
                          <div className="flex-1">
                            <h4 className="font-medium">{operation.name}</h4>
                            <p className="text-sm opacity-70">{operation.description}</p>
                          </div>
                          <svg className="h-5 w-5 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between p-6 border-t border-gray-200">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={clearSelection}
                    className="text-sm text-gray-600 hover:text-gray-800"
                  >
                    إلغاء التحديد
                  </button>
                  <button
                    onClick={() => selectAll()}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    تحديد الكل
                  </button>
                </div>
                
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                  >
                    إغلاق
                  </button>
                  
                  {currentOperation && (
                    <>
                      <button
                        onClick={() => setCurrentOperation(null)}
                        className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                      >
                        رجوع
                      </button>
                      <button
                        onClick={() => executeOperation(currentOperation)}
                        disabled={isExecuting}
                        className={clsx(
                          "px-4 py-2 rounded-lg font-medium transition-colors",
                          isExecuting
                            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                            : "bg-blue-600 text-white hover:bg-blue-700"
                        )}
                      >
                        {isExecuting ? 'جاري التنفيذ...' : 'تأكيد'}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Results */}
              <AnimatePresence>
                {results.length > 0 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-gray-200 p-6 bg-gray-50"
                  >
                    <h3 className="text-sm font-medium text-gray-900 mb-3">نتائج العملية</h3>
                    {results.map((result, index) => (
                      <div
                        key={index}
                        className={clsx(
                          "flex items-center space-x-2 p-3 rounded-lg",
                          result.success ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
                        )}
                      >
                        {result.success ? (
                          <CheckIcon className="h-5 w-5 text-green-600" />
                        ) : (
                          <ExclamationTriangleIcon className="h-5 w-5 text-red-600" />
                        )}
                        <span className="text-sm">
                          {result.success ? 'تمت العملية بنجاح' : result.error}
                        </span>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default BulkActions;