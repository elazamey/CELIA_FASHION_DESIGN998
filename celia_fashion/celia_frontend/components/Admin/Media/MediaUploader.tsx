/**
 * MediaUploader - مكون رفع الوسائط المتقدم
 * رفع متعدد مع drag & drop وتحسين تلقائي
 */

import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CloudArrowUpIcon,
  PhotoIcon,
  VideoCameraIcon,
  MusicalNoteIcon,
  DocumentIcon,
  XMarkIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { useMediaStore } from '../../../lib/store/media';
import { cdnService } from '../../../lib/services/cdn';
import { clsx } from 'clsx';

interface FileWithPreview {
  file: File;
  id: string;
  preview?: string;
  status: 'pending' | 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
}

interface MediaUploaderProps {
  onUploadComplete?: (files: any[]) => void;
  onUploadStart?: () => void;
  onUploadError?: (error: string) => void;
  className?: string;
  maxFiles?: number;
  maxSize?: number; // in MB
  acceptedTypes?: string[];
  folder?: string;
  autoOptimize?: boolean;
  createThumbnails?: boolean;
  showPreview?: boolean;
}

const MediaUploader: React.FC<MediaUploaderProps> = ({
  onUploadComplete,
  onUploadStart,
  onUploadError,
  className,
  maxFiles = 10,
  maxSize = 50,
  acceptedTypes = ['image/*', 'video/*', 'audio/*'],
  folder,
  autoOptimize = true,
  createThumbnails = true,
  showPreview = true
}) => {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { uploadFiles, addNotification } = useMediaStore();

  // تحديد نوع الملف
  const getFileType = (file: File): string => {
    if (file.type.startsWith('image/')) return 'image';
    if (file.type.startsWith('video/')) return 'video';
    if (file.type.startsWith('audio/')) return 'audio';
    return 'other';
  };

  // أيقونة نوع الملف
  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image':
        return PhotoIcon;
      case 'video':
        return VideoCameraIcon;
      case 'audio':
        return MusicalNoteIcon;
      default:
        return DocumentIcon;
    }
  };

  // التحقق من صحة الملف
  const validateFile = (file: File): string | null => {
    if (file.size > maxSize * 1024 * 1024) {
      return `حجم الملف كبير جداً. الحد الأقصى ${maxSize}MB`;
    }
    
    const acceptedTypesList = acceptedTypes.flatMap(type => 
      type.endsWith('/*') ? [type, type.replace('/*', '')] : [type]
    );
    
    const isAccepted = acceptedTypesList.some(acceptedType => 
      file.type === acceptedType || file.type.startsWith(acceptedType.replace('*', ''))
    );
    
    if (!isAccepted) {
      return 'نوع الملف غير مدعوم';
    }
    
    return null;
  };

  // إنشاء معاينة
  const createPreview = useCallback((file: File): Promise<string> => {
    return new Promise((resolve) => {
      if (getFileType(file) === 'image') {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(file);
      } else {
        resolve('');
      }
    });
  }, []);

  // إضافة ملفات جديدة
  const addFiles = useCallback(async (newFiles: File[]) => {
    const validFiles: FileWithPreview[] = [];
    
    for (const file of newFiles) {
      const error = validateFile(file);
      
      if (error) {
        addNotification('error', `${file.name}: ${error}`);
        continue;
      }
      
      const fileWithPreview: FileWithPreview = {
        file,
        id: Math.random().toString(36).substr(2, 9),
        status: 'pending',
        progress: 0
      };
      
      if (showPreview && getFileType(file) === 'image') {
        try {
          fileWithPreview.preview = await createPreview(file);
        } catch (error) {
          console.error('خطأ في إنشاء المعاينة:', error);
        }
      }
      
      validFiles.push(fileWithPreview);
    }
    
    setFiles(prev => [...prev, ...validFiles]);
  }, [addNotification, createPreview, showPreview]);

  // معالجة السحب والإفلات
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    addFiles(droppedFiles);
  }, [addFiles]);

  // اختيار ملفات
  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    addFiles(selectedFiles);
  }, [addFiles]);

  // حذف ملف
  const removeFile = useCallback((id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  }, []);

  // رفع الملفات
  const handleUpload = useCallback(async () => {
    if (files.length === 0) return;
    
    setIsUploading(true);
    onUploadStart?.();
    
    try {
      const regularFiles = files.map(f => f.file);
      
      await uploadFiles(regularFiles, {
        folder,
        autoOptimize,
        createThumbnails
      });
      
      onUploadComplete?.(files.map(f => f.file));
      setFiles([]);
      
    } catch (error) {
      const errorMessage = 'فشل في رفع الملفات';
      addNotification('error', errorMessage);
      onUploadError?.(errorMessage);
    } finally {
      setIsUploading(false);
    }
  }, [files, uploadFiles, folder, autoOptimize, createThumbnails, onUploadComplete, onUploadStart, onUploadError, addNotification]);

  // تحديث حالة الملف
  const updateFileStatus = useCallback((id: string, status: FileWithPreview['status'], progress = 0, error?: string) => {
    setFiles(prev => prev.map(f => 
      f.id === id ? { ...f, status, progress, error } : f
    ));
  }, []);

  // تنسيق حجم الملف
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={clsx("media-uploader", className)}>
      {/* منطقة السحب والإفلات */}
      <motion.div
        className={clsx(
          "relative border-2 border-dashed rounded-lg p-8 text-center transition-colors",
          isDragOver
            ? "border-blue-500 bg-blue-50"
            : "border-gray-300 hover:border-gray-400",
          isUploading && "pointer-events-none opacity-50"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        {/* أيقونة الرفع */}
        <motion.div
          className="mx-auto h-12 w-12 text-gray-400"
          animate={{
            scale: isDragOver ? 1.1 : 1,
            color: isDragOver ? "#3b82f6" : "#9ca3af"
          }}
          transition={{ duration: 0.2 }}
        >
          <CloudArrowUpIcon />
        </motion.div>
        
        {/* نص التوجيه */}
        <div className="mt-4">
          <h3 className="text-lg font-medium text-gray-900">
            اسحب الملفات هنا أو انقر للاختيار
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            يمكنك رفع {maxFiles} ملفات كحد أقصى، كل ملف بحد أقصى {maxSize}MB
          </p>
          <p className="text-xs text-gray-400 mt-1">
            الصيغ المدعومة: {acceptedTypes.join(', ')}
          </p>
        </div>
        
        {/* زر الاختيار */}
        <motion.button
          type="button"
          className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          onClick={() => fileInputRef.current?.click()}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          disabled={isUploading}
        >
          اختيار ملفات
        </motion.button>
        
        {/* مخفي input */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={acceptedTypes.join(',')}
          onChange={handleFileSelect}
          className="hidden"
        />
      </motion.div>

      {/* قائمة الملفات */}
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-6"
          >
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-medium text-gray-900">
                  ملفات جاهزة للرفع ({files.length})
                </h4>
                
                {files.length > 0 && (
                  <motion.button
                    type="button"
                    onClick={handleUpload}
                    disabled={isUploading}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {isUploading ? 'جاري الرفع...' : 'رفع جميع الملفات'}
                  </motion.button>
                )}
              </div>
              
              <div className="space-y-3">
                <AnimatePresence>
                  {files.map((fileWithPreview) => {
                    const FileIcon = getFileIcon(getFileType(fileWithPreview.file));
                    
                    return (
                      <motion.div
                        key={fileWithPreview.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg"
                      >
                        {/* أيقونة الملف */}
                        <div className="flex-shrink-0">
                          {fileWithPreview.preview ? (
                            <img
                              src={fileWithPreview.preview}
                              alt=""
                              className="h-12 w-12 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="h-12 w-12 bg-gray-200 rounded-lg flex items-center justify-center">
                              <FileIcon className="h-6 w-6 text-gray-500" />
                            </div>
                          )}
                        </div>
                        
                        {/* معلومات الملف */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {fileWithPreview.file.name}
                          </p>
                          <p className="text-sm text-gray-500">
                            {formatFileSize(fileWithPreview.file.size)}
                          </p>
                          
                          {/* شريط التقدم */}
                          {fileWithPreview.status === 'uploading' && (
                            <div className="mt-2">
                              <div className="bg-gray-200 rounded-full h-2">
                                <motion.div
                                  className="bg-blue-600 h-2 rounded-full"
                                  initial={{ width: 0 }}
                                  animate={{ width: `${fileWithPreview.progress}%` }}
                                  transition={{ duration: 0.3 }}
                                />
                              </div>
                              <p className="text-xs text-gray-500 mt-1">
                                {fileWithPreview.progress}%
                              </p>
                            </div>
                          )}
                          
                          {/* رسالة الخطأ */}
                          {fileWithPreview.status === 'error' && fileWithPreview.error && (
                            <div className="mt-2 flex items-center text-red-600">
                              <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                              <p className="text-xs">{fileWithPreview.error}</p>
                            </div>
                          )}
                        </div>
                        
                        {/* حالة النجاح */}
                        {fileWithPreview.status === 'success' && (
                          <div className="flex-shrink-0">
                            <CheckCircleIcon className="h-6 w-6 text-green-500" />
                          </div>
                        )}
                        
                        {/* زر الحذف */}
                        <motion.button
                          type="button"
                          onClick={() => removeFile(fileWithPreview.id)}
                          className="flex-shrink-0 text-gray-400 hover:text-red-500 transition-colors"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <XMarkIcon className="h-5 w-5" />
                        </motion.button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MediaUploader;