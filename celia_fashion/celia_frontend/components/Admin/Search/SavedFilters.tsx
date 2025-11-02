import React, { useState, useEffect } from 'react';
import {
  Bookmark,
  Star,
  Trash2,
  Edit,
  Copy,
  Download,
  Upload,
  Filter,
  Search,
  Save,
  X,
  Calendar,
  User,
  Tag
} from 'lucide-react';
import { useSearchStore } from '../../store/search';
import { SavedFilter } from '../../utils/search';
import { cn } from '../../utils/search';

interface SavedFiltersProps {
  className?: string;
  showCreateButton?: boolean;
  showActions?: boolean;
  compact?: boolean;
  maxHeight?: string;
  onSelectFilter?: (filter: SavedFilter) => void;
}

const SavedFilters: React.FC<SavedFiltersProps> = ({
  className,
  showCreateButton = true,
  showActions = true,
  compact = false,
  maxHeight = 'max-h-96',
  onSelectFilter
}) => {
  const {
    savedFilters,
    currentOptions,
    setSavedFilters,
    saveCurrentFilters,
    loadSavedFilter,
    deleteSavedFilter
  } = useSearchStore();

  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newFilterName, setNewFilterName] = useState('');
  const [newFilterDescription, setNewFilterDescription] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // إنشاء فلتر جديد
  const handleCreateFilter = async () => {
    if (!newFilterName.trim()) return;
    
    setIsSaving(true);
    try {
      const savedFilter = await saveCurrentFilters(newFilterName, newFilterDescription);
      setNewFilterName('');
      setNewFilterDescription('');
      setIsCreating(false);
    } catch (error) {
      console.error('Error saving filter:', error);
      alert('فشل في حفظ الفلتر');
    } finally {
      setIsSaving(false);
    }
  };

  // تحميل فلتر
  const handleLoadFilter = (filter: SavedFilter) => {
    loadSavedFilter(filter.id);
    if (onSelectFilter) {
      onSelectFilter(filter);
    }
  };

  // حذف فلتر
  const handleDeleteFilter = async (filterId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    
    if (!confirm('هل أنت متأكد من حذف هذا الفلتر؟')) {
      return;
    }
    
    try {
      await deleteSavedFilter(filterId);
    } catch (error) {
      console.error('Error deleting filter:', error);
      alert('فشل في حذف الفلتر');
    }
  };

  // تكرار فلتر
  const handleDuplicateFilter = (filter: SavedFilter, event: React.MouseEvent) => {
    event.stopPropagation();
    
    const duplicatedName = `${filter.name} (نسخة)`;
    saveCurrentFilters(duplicatedName, filter.description).catch(error => {
      console.error('Error duplicating filter:', error);
      alert('فشل في تكرار الفلتر');
    });
  };

  // تصدير فلتر
  const handleExportFilter = (filter: SavedFilter, event: React.MouseEvent) => {
    event.stopPropagation();
    
    const exportData = {
      ...filter,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `filter-${filter.name.replace(/\s+/g, '-')}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
  };

  // استيراد فلتر
  const handleImportFilter = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const importData = JSON.parse(e.target?.result as string);
        
        // التحقق من صحة البيانات
        if (!importData.name || !importData.options) {
          throw new Error('بيانات الفلتر غير صحيحة');
        }
        
        // إضافة النسخة المستوردة
        const importedName = `${importData.name} (مستورد)`;
        await saveCurrentFilters(importedName, importData.description);
        
      } catch (error) {
        console.error('Error importing filter:', error);
        alert('فشل في استيراد الفلتر');
      }
    };
    
    reader.readAsText(file);
    event.target.value = ''; // Reset input
  };

  // تنسيق التاريخ
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  // عدد الفلاتر النشطة
  const activeFiltersCount = Object.keys(currentOptions.filters).filter(
    key => currentOptions.filters[key as keyof typeof currentOptions.filters] !== undefined
  ).length;

  return (
    <div className={cn('bg-white border border-gray-200 rounded-lg', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <Bookmark className="h-5 w-5 text-gray-600" />
          <h3 className="font-semibold text-gray-900">الفلاتر المحفوظة</h3>
          {savedFilters.length > 0 && (
            <span className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-1 rounded-full">
              {savedFilters.length}
            </span>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          {/* استيراد فلتر */}
          <label className="cursor-pointer">
            <input
              type="file"
              accept=".json"
              onChange={handleImportFilter}
              className="hidden"
            />
            <Upload className="h-4 w-4 text-gray-600 hover:text-gray-800 transition-colors" title="استيراد فلتر" />
          </label>
          
          {showCreateButton && activeFiltersCount > 0 && (
            <button
              onClick={() => setIsCreating(true)}
              className="flex items-center space-x-1 px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
            >
              <Save className="h-4 w-4" />
              <span>حفظ فلتر</span>
            </button>
          )}
        </div>
      </div>

      {/* إنشاء فلتر جديد */}
      {isCreating && (
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                اسم الفلتر
              </label>
              <input
                type="text"
                value={newFilterName}
                onChange={(e) => setNewFilterName(e.target.value)}
                placeholder="مثال: فساتين مميزة بأسعار عالية"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                dir="rtl"
                autoFocus
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                الوصف (اختياري)
              </label>
              <textarea
                value={newFilterDescription}
                onChange={(e) => setNewFilterDescription(e.target.value)}
                placeholder="وصف مختصر لهذا الفلتر..."
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                dir="rtl"
              />
            </div>
            
            <div className="flex items-center justify-end space-x-2">
              <button
                onClick={() => {
                  setIsCreating(false);
                  setNewFilterName('');
                  setNewFilterDescription('');
                }}
                className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 transition-colors"
              >
                إلغاء
              </button>
              <button
                onClick={handleCreateFilter}
                disabled={!newFilterName.trim() || isSaving}
                className={cn(
                  'px-4 py-1 text-sm rounded-lg transition-colors',
                  newFilterName.trim() && !isSaving
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                )}
              >
                {isSaving ? 'جاري الحفظ...' : 'حفظ'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* قائمة الفلاتر المحفوظة */}
      <div className={cn(maxHeight, 'overflow-y-auto')}>
        {savedFilters.length === 0 ? (
          <div className="p-8 text-center">
            <Bookmark className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-2">لا توجد فلاتر محفوظة</p>
            <p className="text-sm text-gray-400">
              ابحث واستخدم فلاتراً، ثم احفظها للوصول السريع إليها لاحقاً
            </p>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {savedFilters.map((filter) => (
              <div
                key={filter.id}
                onClick={() => handleLoadFilter(filter)}
                className="group relative p-3 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer"
              >
                {/* معلومات الفلتر */}
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      {filter.isDefault && (
                        <Star className="h-4 w-4 text-yellow-500" title="فلتر افتراضي" />
                      )}
                      <h4 className="font-medium text-gray-900 truncate">
                        {filter.name}
                      </h4>
                    </div>
                    
                    {filter.description && (
                      <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                        {filter.description}
                      </p>
                    )}
                    
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-3 w-3" />
                        <span>{formatDate(filter.updatedAt)}</span>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <Filter className="h-3 w-3" />
                        <span>
                          {Object.keys(filter.options.filters).length} فلتر
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <Search className="h-3 w-3" />
                        <span>{filter.options.type}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* الإجراءات */}
                  {showActions && (
                    <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => handleDuplicateFilter(filter, e)}
                        className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                        title="تكرار الفلتر"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      
                      <button
                        onClick={(e) => handleExportFilter(filter, e)}
                        className="p-1 text-gray-400 hover:text-green-600 transition-colors"
                        title="تصدير الفلتر"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      
                      <button
                        onClick={(e) => handleDeleteFilter(filter.id, e)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="حذف الفلتر"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
                
                {/* معاينة الفلاتر */}
                <div className="mt-2 pt-2 border-t border-gray-100">
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(filter.options.filters)
                      .filter(([_, value]) => value !== undefined && value !== null)
                      .slice(0, 3)
                      .map(([key, value]) => (
                        <span
                          key={key}
                          className="inline-flex items-center px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-full"
                        >
                          <Tag className="h-2 w-2 ml-1" />
                          {Array.isArray(value) 
                            ? `${key}: ${value.length}`
                            : `${key}: ${typeof value === 'boolean' ? (value ? 'نعم' : 'لا') : value}`
                          }
                        </span>
                      ))}
                    
                    {Object.entries(filter.options.filters).filter(([_, value]) => value !== undefined && value !== null).length > 3 && (
                      <span className="inline-flex items-center px-2 py-1 text-xs bg-gray-100 text-gray-500 rounded-full">
                        +{Object.entries(filter.options.filters).filter(([_, value]) => value !== undefined && value !== null).length - 3}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer مع إحصائيات */}
      {savedFilters.length > 0 && (
        <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center space-x-4">
              <span>إجمالي: {savedFilters.length} فلتر</span>
              <span>
                مجاني: {savedFilters.filter(f => !f.isDefault).length}
              </span>
            </div>
            
            <div className="text-xs">
              آخر تحديث: {savedFilters.length > 0 && formatDate(
                new Date(Math.max(...savedFilters.map(f => f.updatedAt.getTime())))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SavedFilters;