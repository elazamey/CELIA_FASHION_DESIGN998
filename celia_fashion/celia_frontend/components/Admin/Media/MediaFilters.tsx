/**
 * MediaFilters - فلاتر الوسائط المتقدمة
 * فلترة وبحث متقدم في ملفات الوسائط
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FunnelIcon,
  XMarkIcon,
  MagnifyingGlassIcon,
  TagIcon,
  FolderIcon,
  CalendarIcon,
  DocumentIcon,
  VideoCameraIcon,
  PhotoIcon,
  MusicalNoteIcon
} from '@heroicons/react/24/outline';
import { useMediaStore, MediaFilters as FilterType } from '../../../lib/store/media';
import { clsx } from 'clsx';

interface MediaFiltersProps {
  className?: string;
  onFiltersChange?: (filters: FilterType) => void;
  showAdvanced?: boolean;
  collapsed?: boolean;
}

const MediaFilters: React.FC<MediaFiltersProps> = ({
  className,
  onFiltersChange,
  showAdvanced = true,
  collapsed = false
}) => {
  const {
    filters,
    searchQuery,
    setFilters,
    clearFilters,
    setSearchQuery,
    folders,
    fetchFiles
  } = useMediaStore();

  const [isExpanded, setIsExpanded] = useState(!collapsed);
  const [localFilters, setLocalFilters] = useState<FilterType>(filters);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  // تحديث الفلاتر
  const updateFilters = useCallback((newFilters: Partial<FilterType>) => {
    const updatedFilters = { ...localFilters, ...newFilters };
    setLocalFilters(updatedFilters);
    setFilters(updatedFilters);
    onFiltersChange?.(updatedFilters);
  }, [localFilters, setFilters, onFiltersChange]);

  // تحديث البحث
  const updateSearch = useCallback((query: string) => {
    setLocalSearch(query);
    setSearchQuery(query);
  }, [setSearchQuery]);

  // تطبيق الفلاتر
  const applyFilters = useCallback(() => {
    fetchFiles(1);
  }, [fetchFiles]);

  // مسح جميع الفلاتر
  const handleClearFilters = useCallback(() => {
    setLocalFilters({
      sort_by: 'created_at',
      sort_order: 'desc'
    });
    setLocalSearch('');
    clearFilters();
  }, [clearFilters]);

  // أنواع الملفات
  const fileTypes = [
    { value: 'image', label: 'صور', icon: PhotoIcon, color: 'text-green-600' },
    { value: 'video', label: 'فيديوهات', icon: VideoCameraIcon, color: 'text-blue-600' },
    { value: 'audio', label: 'صوتيات', icon: MusicalNoteIcon, color: 'text-purple-600' },
    { value: 'other', label: 'أخرى', icon: DocumentIcon, color: 'text-gray-600' }
  ];

  // أحجام الملفات
  const sizeRanges = [
    { value: 'small', label: 'صغير (< 1MB)', color: 'text-green-600' },
    { value: 'medium', label: 'متوسط (1-10MB)', color: 'text-yellow-600' },
    { value: 'large', label: 'كبير (> 10MB)', color: 'text-red-600' }
  ];

  // ترتيب
  const sortOptions = [
    { value: 'created_at', label: 'تاريخ الرفع' },
    { value: 'file_size', label: 'حجم الملف' },
    { value: 'name', label: 'اسم الملف' },
    { value: 'file_type', label: 'نوع الملف' }
  ];

  // التنسيقات
  const formats = [
    'jpeg', 'png', 'webp', 'gif', 'svg',
    'mp4', 'webm', 'mov', 'avi',
    'mp3', 'wav', 'aac', 'ogg',
    'pdf', 'doc', 'docx', 'txt'
  ];

  // التصفية التلقائية
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      applyFilters();
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [localFilters, localSearch, applyFilters]);

  return (
    <div className={clsx("media-filters", className)}>
      {/* رأس الفلاتر */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <FunnelIcon className="h-5 w-5 text-gray-600" />
          <h3 className="text-lg font-medium text-gray-900">فلاتر البحث</h3>
          {(Object.keys(localFilters).length > 2 || localSearch) && (
            <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
              نشط
            </span>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            {isExpanded ? (
              <XMarkIcon className="h-5 w-5" />
            ) : (
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            )}
          </button>
          
          {(Object.keys(localFilters).length > 2 || localSearch) && (
            <button
              onClick={handleClearFilters}
              className="text-sm text-gray-600 hover:text-red-600 transition-colors"
            >
              مسح الكل
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* شريط البحث */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                البحث
              </label>
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={localSearch}
                  onChange={(e) => updateSearch(e.target.value)}
                  placeholder="ابحث في أسماء الملفات والأوصاف..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* الفلاتر الأساسية */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* نوع الملف */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  نوع الملف
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {fileTypes.map((type) => {
                    const Icon = type.icon;
                    const isSelected = localFilters.media_type === type.value;
                    
                    return (
                      <button
                        key={type.value}
                        onClick={() => updateFilters({ 
                          media_type: isSelected ? undefined : type.value 
                        })}
                        className={clsx(
                          "flex items-center space-x-2 p-3 rounded-lg border-2 transition-all duration-200",
                          isSelected
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                        )}
                      >
                        <Icon className={clsx("h-5 w-5", type.color)} />
                        <span className="text-sm font-medium">{type.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* المجلد */}
              {folders.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    المجلد
                  </label>
                  <select
                    value={localFilters.folder || ''}
                    onChange={(e) => updateFilters({ 
                      folder: e.target.value || undefined 
                    })}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">جميع المجلدات</option>
                    {folders.map((folder) => (
                      <option key={folder.path} value={folder.path}>
                        {folder.name} ({folder.file_count})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* حجم الملف */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  حجم الملف
                </label>
                <div className="space-y-2">
                  {sizeRanges.map((range) => {
                    const isSelected = localFilters.size_range === range.value;
                    
                    return (
                      <button
                        key={range.value}
                        onClick={() => updateFilters({ 
                          size_range: isSelected ? undefined : range.value as any
                        })}
                        className={clsx(
                          "w-full text-left p-2 rounded-lg border-2 transition-all duration-200",
                          isSelected
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                        )}
                      >
                        <span className={clsx("text-sm font-medium", range.color)}>
                          {range.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* الترتيب */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ترتيب حسب
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={localFilters.sort_by}
                    onChange={(e) => updateFilters({ sort_by: e.target.value as any })}
                    className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {sortOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  
                  <button
                    onClick={() => updateFilters({ 
                      sort_order: localFilters.sort_order === 'asc' ? 'desc' : 'asc' 
                    })}
                    className={clsx(
                      "p-2 rounded-lg border-2 transition-all duration-200",
                      localFilters.sort_order === 'asc'
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-gray-200 hover:border-gray-300 text-gray-600"
                    )}
                  >
                    {localFilters.sort_order === 'asc' ? '↑ تصاعدي' : '↓ تنازلي'}
                  </button>
                </div>
              </div>
            </div>

            {/* الفلاتر المتقدمة */}
            {showAdvanced && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="border-t border-gray-200 pt-6"
              >
                <h4 className="text-md font-medium text-gray-900 mb-4">فلاتر متقدمة</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* التنسيق */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      التنسيق
                    </label>
                    <div className="grid grid-cols-3 gap-2 max-h-32 overflow-y-auto">
                      {formats.map((format) => (
                        <button
                          key={format}
                          onClick={() => updateFilters({ 
                            format: localFilters.format === format ? undefined : format 
                          })}
                          className={clsx(
                            "p-2 text-xs rounded border transition-all duration-200",
                            localFilters.format === format
                              ? "border-blue-500 bg-blue-50 text-blue-700"
                              : "border-gray-200 hover:border-gray-300 text-gray-600"
                          )}
                        >
                          {format.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* العلامات */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      العلامات
                    </label>
                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="إضافة علامة..."
                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            const value = (e.target as HTMLInputElement).value.trim();
                            if (value && !localFilters.tags?.includes(value)) {
                              updateFilters({
                                tags: [...(localFilters.tags || []), value]
                              });
                              (e.target as HTMLInputElement).value = '';
                            }
                          }
                        }}
                      />
                      
                      {localFilters.tags && localFilters.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {localFilters.tags.map((tag, index) => (
                            <span
                              key={index}
                              className="inline-flex items-center bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs"
                            >
                              {tag}
                              <button
                                onClick={() => {
                                  const newTags = localFilters.tags?.filter(t => t !== tag);
                                  updateFilters({ tags: newTags });
                                }}
                                className="ml-1 hover:text-blue-600"
                              >
                                <XMarkIcon className="h-3 w-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* أزرار الإجراءات */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                {Object.keys(localFilters).length > 2 || localSearch ? (
                  <>
                    <span className="font-medium">
                      {Object.keys(localFilters).filter(k => localFilters[k as keyof FilterType]).length + (localSearch ? 1 : 0)}
                    </span>
                    <span> من الفلاتر نشطة</span>
                  </>
                ) : (
                  'لا توجد فلاتر نشطة'
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={applyFilters}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  تطبيق
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MediaFilters;