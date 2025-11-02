/**
 * MediaGrid - عرض الوسائط في شكل شبكة
 * عرض متقدم للصور والفيديوهات مع معاينة
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Squares2X2Icon,
  ListBulletIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  ArrowDownTrayIcon,
  EllipsisVerticalIcon,
  PlayIcon,
  PauseIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon
} from '@heroicons/react/24/outline';
import { useMediaStore, MediaFile } from '../../../lib/store/media';
import { cdnService } from '../../../lib/services/cdn';
import { clsx } from 'clsx';

interface MediaGridProps {
  className?: string;
  onFileSelect?: (file: MediaFile) => void;
  onFileEdit?: (file: MediaFile) => void;
  onFileDelete?: (file: MediaFile) => void;
  onFileDownload?: (file: MediaFile) => void;
  showActions?: boolean;
  selectable?: boolean;
  multiSelect?: boolean;
}

const MediaGrid: React.FC<MediaGridProps> = ({
  className,
  onFileSelect,
  onFileEdit,
  onFileDelete,
  onFileDownload,
  showActions = true,
  selectable = false,
  multiSelect = false
}) => {
  const {
    files,
    selectedFiles,
    currentView,
    viewer,
    selectFile,
    selectMultiple,
    deselectFile,
    clearSelection,
    selectAll,
    openViewer,
    closeViewer,
    addNotification
  } = useMediaStore();

  const [previewMode, setPreviewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'name' | 'size' | 'date'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [hoveredFile, setHoveredFile] = useState<number | null>(null);
  const [playingVideos, setPlayingVideos] = useState<Set<number>>(new Set());

  // ترتيب الملفات
  const sortedFiles = useMemo(() => {
    const sorted = [...files];
    
    sorted.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          comparison = a.filename.localeCompare(b.filename, 'ar');
          break;
        case 'size':
          comparison = a.file_size - b.file_size;
          break;
        case 'date':
          comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
    
    return sorted;
  }, [files, sortBy, sortOrder]);

  // تحديد نوع الملف
  const getFileType = (file: MediaFile): string => {
    return file.file_type;
  };

  // أيقونة نوع الملف
  const getFileIcon = (file: MediaFile) => {
    const type = getFileType(file);
    switch (type) {
      case 'image':
        return '🖼️';
      case 'video':
        return '🎬';
      case 'audio':
        return '🎵';
      default:
        return '📄';
    }
  };

  // تنسيق حجم الملف
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // معالجة النقر على الملف
  const handleFileClick = (file: MediaFile, index: number) => {
    if (selectable) {
      if (multiSelect) {
        if (selectedFiles.includes(file.id)) {
          deselectFile(file.id);
        } else {
          selectFile(file.id);
        }
      } else {
        if (selectedFiles.includes(file.id)) {
          clearSelection();
        } else {
          selectFile(file.id);
        }
      }
    } else {
      openViewer(file, sortedFiles);
    }
    
    onFileSelect?.(file);
  };

  // تشغيل/إيقاف الفيديو
  const toggleVideo = (fileId: number) => {
    setPlayingVideos(prev => {
      const newSet = new Set(prev);
      if (newSet.has(fileId)) {
        newSet.delete(fileId);
      } else {
        newSet.add(fileId);
      }
      return newSet;
    });
  };

  // التحقق من الاختيار
  const isSelected = (fileId: number) => selectedFiles.includes(fileId);

  // معالجة التحميل
  const handleDownload = async (file: MediaFile, e: React.MouseEvent) => {
    e.stopPropagation();
    
    try {
      const downloadUrl = await cdnService.getOptimizedUrl(file.id.toString());
      
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = file.original_filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      addNotification('success', 'تم بدء التحميل');
    } catch (error) {
      addNotification('error', 'فشل في تحميل الملف');
    }
    
    onFileDownload?.(file);
  };

  // معالجة الحذف
  const handleDelete = (file: MediaFile, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (window.confirm(`هل أنت متأكد من حذف "${file.original_filename}"؟`)) {
      onFileDelete?.(file);
    }
  };

  // معالجة التعديل
  const handleEdit = (file: MediaFile, e: React.MouseEvent) => {
    e.stopPropagation();
    onFileEdit?.(file);
  };

  // مكون بطاقة الملف
  const FileCard = ({ file, index }: { file: MediaFile; index: number }) => {
    const isSelected = selectedFiles.includes(file.id);
    const isHovered = hoveredFile === file.id;
    const isPlaying = playingVideos.has(file.id);
    const type = getFileType(file);

    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.2 }}
        className={clsx(
          "relative group cursor-pointer rounded-lg overflow-hidden border-2 transition-all duration-200",
          isSelected
            ? "border-blue-500 ring-2 ring-blue-200"
            : "border-gray-200 hover:border-gray-300",
          selectable && "hover:shadow-lg"
        )}
        onClick={() => handleFileClick(file, index)}
        onMouseEnter={() => setHoveredFile(file.id)}
        onMouseLeave={() => setHoveredFile(null)}
        whileHover={{ y: -2 }}
      >
        {/* الصورة المصغرة */}
        <div className="aspect-square bg-gray-100 relative overflow-hidden">
          {type === 'image' ? (
            <img
              src={file.thumbnail_path || file.cdn_url || '/api/placeholder/300/300'}
              alt={file.alt_text || file.original_filename}
              className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
              loading="lazy"
            />
          ) : type === 'video' ? (
            <div className="relative w-full h-full">
              <video
                className="w-full h-full object-cover"
                muted
                loop
                playsInline
              >
                <source src={file.cdn_url} type={file.mime_type} />
              </video>
              
              {/* زر التشغيل */}
              <div className="absolute inset-0 flex items-center justify-center">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleVideo(file.id);
                  }}
                  className="bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full p-3 transition-all duration-200"
                >
                  {isPlaying ? (
                    <PauseIcon className="h-6 w-6 text-white" />
                  ) : (
                    <PlayIcon className="h-6 w-6 text-white" />
                  )}
                </button>
              </div>
              
              {/* أيقونة الفيديو */}
              <div className="absolute top-2 left-2">
                <span className="bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                  🎬
                </span>
              </div>
            </div>
          ) : type === 'audio' ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="text-4xl mb-2">🎵</div>
                <div className="text-sm text-gray-600">ملف صوتي</div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="text-4xl mb-2">📄</div>
                <div className="text-sm text-gray-600">ملف آخر</div>
              </div>
            </div>
          )}
          
          {/* مؤشرات الحالة */}
          <div className="absolute top-2 right-2 flex space-x-1">
            {file.is_optimized && (
              <span className="bg-green-500 text-white text-xs px-2 py-1 rounded">
                محسن
              </span>
            )}
            {file.has_thumbnails && (
              <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded">
                مصغر
              </span>
            )}
          </div>
        </div>

        {/* معلومات الملف */}
        <div className="p-3">
          <h3 className="text-sm font-medium text-gray-900 truncate mb-1">
            {file.original_filename}
          </h3>
          <p className="text-xs text-gray-500 mb-2">
            {formatFileSize(file.file_size)}
          </p>
          
          {/* العلامات */}
          {file.tags && file.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {file.tags.slice(0, 3).map((tag, idx) => (
                <span
                  key={idx}
                  className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
                >
                  {tag}
                </span>
              ))}
              {file.tags.length > 3 && (
                <span className="text-xs text-gray-500">
                  +{file.tags.length - 3}
                </span>
              )}
            </div>
          )}
        </div>

        {/* أزرار الإجراءات */}
        <AnimatePresence>
          {(isHovered || isSelected) && showActions && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center space-x-2"
            >
              <motion.button
                onClick={(e) => {
                  e.stopPropagation();
                  openViewer(file, sortedFiles);
                }}
                className="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full p-2 text-white transition-all duration-200"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <EyeIcon className="h-4 w-4" />
              </motion.button>
              
              <motion.button
                onClick={(e) => handleEdit(file, e)}
                className="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full p-2 text-white transition-all duration-200"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <PencilIcon className="h-4 w-4" />
              </motion.button>
              
              <motion.button
                onClick={(e) => handleDownload(file, e)}
                className="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full p-2 text-white transition-all duration-200"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <ArrowDownTrayIcon className="h-4 w-4" />
              </motion.button>
              
              <motion.button
                onClick={(e) => handleDelete(file, e)}
                className="bg-red-500 hover:bg-red-600 rounded-full p-2 text-white transition-all duration-200"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <TrashIcon className="h-4 w-4" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* مؤشر الاختيار */}
        {isSelected && (
          <div className="absolute top-2 left-2">
            <div className="bg-blue-500 rounded-full p-1">
              <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        )}
      </motion.div>
    );
  };

  // مكون عنصر القائمة
  const FileListItem = ({ file, index }: { file: MediaFile; index: number }) => {
    const isSelected = selectedFiles.includes(file.id);
    const isHovered = hoveredFile === file.id;
    const type = getFileType(file);

    return (
      <motion.div
        layout
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={clsx(
          "flex items-center space-x-4 p-4 rounded-lg border-2 transition-all duration-200 cursor-pointer",
          isSelected
            ? "border-blue-500 bg-blue-50"
            : "border-gray-200 hover:border-gray-300 hover:bg-gray-50",
          selectable && "hover:shadow-sm"
        )}
        onClick={() => handleFileClick(file, index)}
        onMouseEnter={() => setHoveredFile(file.id)}
        onMouseLeave={() => setHoveredFile(null)}
      >
        {/* الصورة المصغرة */}
        <div className="flex-shrink-0 w-16 h-16 bg-gray-100 rounded-lg overflow-hidden">
          {type === 'image' ? (
            <img
              src={file.thumbnail_path || file.cdn_url || '/api/placeholder/64/64'}
              alt={file.alt_text || file.original_filename}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-2xl">
              {getFileIcon(file)}
            </div>
          )}
        </div>

        {/* معلومات الملف */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-gray-900 truncate">
            {file.original_filename}
          </h3>
          <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
            <span>{formatFileSize(file.file_size)}</span>
            <span>{type}</span>
            <span>{new Date(file.created_at).toLocaleDateString('ar')}</span>
          </div>
        </div>

        {/* العلامات */}
        {file.tags && file.tags.length > 0 && (
          <div className="hidden md:flex flex-wrap gap-1 max-w-xs">
            {file.tags.slice(0, 5).map((tag, idx) => (
              <span
                key={idx}
                className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* أزرار الإجراءات */}
        {showActions && (
          <div className="flex items-center space-x-2">
            <motion.button
              onClick={(e) => {
                e.stopPropagation();
                openViewer(file, sortedFiles);
              }}
              className="text-gray-400 hover:text-blue-600 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <EyeIcon className="h-4 w-4" />
            </motion.button>
            
            <motion.button
              onClick={(e) => handleEdit(file, e)}
              className="text-gray-400 hover:text-yellow-600 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <PencilIcon className="h-4 w-4" />
            </motion.button>
            
            <motion.button
              onClick={(e) => handleDownload(file, e)}
              className="text-gray-400 hover:text-green-600 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ArrowDownTrayIcon className="h-4 w-4" />
            </motion.button>
          </div>
        )}

        {/* مؤشر الاختيار */}
        {isSelected && (
          <div className="flex-shrink-0">
            <div className="bg-blue-500 rounded-full p-1">
              <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div className={clsx("media-grid", className)}>
      {/* أدوات التحكم */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          {/* نوع العرض */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setPreviewMode('grid')}
              className={clsx(
                "p-2 rounded-md transition-colors",
                previewMode === 'grid'
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              )}
            >
              <Squares2X2Icon className="h-4 w-4" />
            </button>
            <button
              onClick={() => setPreviewMode('list')}
              className={clsx(
                "p-2 rounded-md transition-colors",
                previewMode === 'list'
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              )}
            >
              <ListBulletIcon className="h-4 w-4" />
            </button>
          </div>

          {/* ترتيب */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-sm border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="date">التاريخ</option>
            <option value="name">الاسم</option>
            <option value="size">الحجم</option>
          </select>

          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            {sortOrder === 'asc' ? '↑' : '↓'}
          </button>
        </div>

        {/* عدد الملفات المحددة */}
        {selectable && selectedFiles.length > 0 && (
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">
              {selectedFiles.length} ملف محدد
            </span>
            <button
              onClick={clearSelection}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              إلغاء التحديد
            </button>
          </div>
        )}
      </div>

      {/* قائمة الملفات */}
      <AnimatePresence mode="popLayout">
        {sortedFiles.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">📁</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              لا توجد ملفات
            </h3>
            <p className="text-gray-500">
              ابدأ برفع بعض الملفات للبدء
            </p>
          </div>
        ) : previewMode === 'grid' ? (
          <motion.div
            layout
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
          >
            {sortedFiles.map((file, index) => (
              <FileCard key={file.id} file={file} index={index} />
            ))}
          </motion.div>
        ) : (
          <motion.div
            layout
            className="space-y-2"
          >
            {sortedFiles.map((file, index) => (
              <FileListItem key={file.id} file={file} index={index} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MediaGrid;