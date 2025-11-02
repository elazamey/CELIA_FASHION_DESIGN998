/**
 * ArticleFilters - مكونات تصفية المقالات
 * فلترة حسب الفئة والكلمات المفتاحية والمؤلف والحالة ونوع المحتوى
 */

import React, { useState, useEffect } from 'react';
import {
  FunnelIcon,
  XMarkIcon,
  CalendarIcon,
  UserIcon,
  TagIcon,
  DocumentTextIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import {
  ArticleFilters,
  CategoryResponse,
  UserResponse
} from '../../../types/article';

// بيانات وهمية للفئات والمؤلفين (في التطبيق الحقيقي ستكون من API)
const mockCategories: CategoryResponse[] = [
  { id: 1, name: 'موضة', description: 'أحدث صيحات الموضة', slug: 'fashion' },
  { id: 2, name: 'مكياج', description: 'نصائح المكياج والعناية', slug: 'makeup' },
  { id: 3, name: 'عناية', description: 'العناية بالبشرة والشعر', slug: 'beauty' },
  { id: 4, name: 'إكسسوارات', description: 'الحقائب والأحذية والمجوهرات', slug: 'accessories' },
  { id: 5, name: 'أسلوب حياة', description: 'نصائح الحياة اليومية', slug: 'lifestyle' },
];

const mockAuthors: UserResponse[] = [
  { id: 1, name: 'سارة أحمد', email: 'sara@example.com', avatar: null },
  { id: 2, name: 'ليلى محمد', email: 'layla@example.com', avatar: null },
  { id: 3, name: 'فاطمة علي', email: 'fatima@example.com', avatar: null },
  { id: 4, name: 'نور الدين', email: 'nour@example.com', avatar: null },
];

interface ArticleFiltersProps {
  filters: ArticleFilters;
  onFilterChange: (key: keyof ArticleFilters, value: any) => void;
  onReset: () => void;
  categories?: CategoryResponse[];
  authors?: UserResponse[];
}

export const ArticleFiltersComponent: React.FC<ArticleFiltersProps> = ({
  filters,
  onFilterChange,
  onReset,
  categories = mockCategories,
  authors = mockAuthors
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [tempFilters, setTempFilters] = useState<ArticleFilters>(filters);
  const [dateRange, setDateRange] = useState({
    from: filters.date_from || '',
    to: filters.date_to || ''
  });

  // تحديث الفلاتر المؤقتة عند تغيير الفلاتر الأساسية
  useEffect(() => {
    setTempFilters(filters);
    setDateRange({
      from: filters.date_from || '',
      to: filters.date_to || ''
    });
  }, [filters]);

  // معالجة تغيير الفلتر
  const handleFilterChange = (key: keyof ArticleFilters, value: any) => {
    setTempFilters(prev => ({ ...prev, [key]: value }));
  };

  // معالجة تغيير نطاق التاريخ
  const handleDateRangeChange = (type: 'from' | 'to', value: string) => {
    const newRange = { ...dateRange, [type]: value };
    setDateRange(newRange);
    setTempFilters(prev => ({
      ...prev,
      date_from: newRange.from || undefined,
      date_to: newRange.to || undefined
    }));
  };

  // تطبيق الفلاتر
  const applyFilters = () => {
    Object.entries(tempFilters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        onFilterChange(key as keyof ArticleFilters, value);
      }
    });
  };

  // إعادة تعيين الفلاتر
  const handleReset = () => {
    setTempFilters({});
    setDateRange({ from: '', to: '' });
    onReset();
  };

  // حساب عدد الفلاتر المطبقة
  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.category_id) count++;
    if (filters.author_id) count++;
    if (filters.status) count++;
    if (filters.is_published !== undefined) count++;
    if (filters.is_featured !== undefined) count++;
    if (filters.date_from || filters.date_to) count++;
    if (filters.min_views !== undefined) count++;
    if (filters.max_views !== undefined) count++;
    if (filters.min_likes !== undefined) count++;
    if (filters.max_likes !== count++) count++;
    if (filters.tags && filters.tags.length > 0) count++;
    return count;
  };

  const activeFiltersCount = getActiveFiltersCount();

  return (
    <div className="space-y-4">
      
      {/* Header مع العداد */}
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <FunnelIcon className="w-5 h-5 text-gray-500 ml-2" />
          <span className="text-sm font-medium text-gray-700">
            فلاتر متقدمة
          </span>
          {activeFiltersCount > 0 && (
            <span className="mr-2 px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
              {activeFiltersCount} نشط
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {activeFiltersCount > 0 && (
            <button
              onClick={handleReset}
              className="text-xs text-gray-500 hover:text-gray-700 underline"
            >
              مسح الكل
            </button>
          )}
          <button
            onClick={applyFilters}
            className="text-xs px-3 py-1 bg-purple-600 text-white rounded hover:bg-purple-700"
          >
            تطبيق
          </button>
        </div>
      </div>

      {/* الفلاتر الأساسية */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* فلتر الفئة */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            الفئة
          </label>
          <select
            value={tempFilters.category_id || ''}
            onChange={(e) => handleFilterChange('category_id', e.target.value ? Number(e.target.value) : undefined)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
          >
            <option value="">جميع الفئات</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* فلتر المؤلف */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            المؤلف
          </label>
          <select
            value={tempFilters.author_id || ''}
            onChange={(e) => handleFilterChange('author_id', e.target.value ? Number(e.target.value) : undefined)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
          >
            <option value="">جميع المؤلفين</option>
            {authors.map((author) => (
              <option key={author.id} value={author.id}>
                {author.name}
              </option>
            ))}
          </select>
        </div>

        {/* فلتر الحالة */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            الحالة
          </label>
          <select
            value={tempFilters.status || ''}
            onChange={(e) => handleFilterChange('status', e.target.value || undefined)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
          >
            <option value="">جميع الحالات</option>
            <option value="published">منشور</option>
            <option value="draft">مسودة</option>
            <option value="archived">مؤرشف</option>
          </select>
        </div>

        {/* حالة النشر */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            حالة النشر
          </label>
          <select
            value={tempFilters.is_published === undefined ? '' : tempFilters.is_published.toString()}
            onChange={(e) => handleFilterChange('is_published', e.target.value === '' ? undefined : e.target.value === 'true')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
          >
            <option value="">الكل</option>
            <option value="true">منشور</option>
            <option value="false">غير منشور</option>
          </select>
        </div>
      </div>

      {/* فلاتر إضافية */}
      {isExpanded && (
        <div className="space-y-4 pt-4 border-t border-gray-200">
          
          {/* نطاق التاريخ */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <CalendarIcon className="w-4 h-4 inline ml-1" />
                من تاريخ
              </label>
              <input
                type="date"
                value={dateRange.from}
                onChange={(e) => handleDateRangeChange('from', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <CalendarIcon className="w-4 h-4 inline ml-1" />
                إلى تاريخ
              </label>
              <input
                type="date"
                value={dateRange.to}
                onChange={(e) => handleDateRangeChange('to', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
              />
            </div>
          </div>

          {/* نطاق المشاهدات والإعجابات */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <EyeIcon className="w-4 h-4 inline ml-1" />
                عدد المشاهدات (من)
              </label>
              <input
                type="number"
                value={tempFilters.min_views || ''}
                onChange={(e) => handleFilterChange('min_views', e.target.value ? Number(e.target.value) : undefined)}
                placeholder="الحد الأدنى"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <EyeIcon className="w-4 h-4 inline ml-1" />
                عدد المشاهدات (إلى)
              </label>
              <input
                type="number"
                value={tempFilters.max_views || ''}
                onChange={(e) => handleFilterChange('max_views', e.target.value ? Number(e.target.value) : undefined)}
                placeholder="الحد الأقصى"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <HeartIcon className="w-4 h-4 inline ml-1" />
                عدد الإعجابات (من)
              </label>
              <input
                type="number"
                value={tempFilters.min_likes || ''}
                onChange={(e) => handleFilterChange('min_likes', e.target.value ? Number(e.target.value) : undefined)}
                placeholder="الحد الأدنى"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <HeartIcon className="w-4 h-4 inline ml-1" />
                عدد الإعجابات (إلى)
              </label>
              <input
                type="number"
                value={tempFilters.max_likes || ''}
                onChange={(e) => handleFilterChange('max_likes', e.target.value ? Number(e.target.value) : undefined)}
                placeholder="الحد الأقصى"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
              />
            </div>
          </div>

          {/* العلامات */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <TagIcon className="w-4 h-4 inline ml-1" />
              العلامات
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {tempFilters.tags?.map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-3 py-1 bg-purple-100 text-purple-800 text-sm rounded-full"
                >
                  #{tag}
                  <button
                    onClick={() => {
                      const newTags = (tempFilters.tags || []).filter((_, i) => i !== index);
                      handleFilterChange('tags', newTags);
                    }}
                    className="mr-2 text-purple-600 hover:text-purple-800"
                  >
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                </span>
              ))}
            </div>
            <input
              type="text"
              placeholder="أضف علامة..."
              onKeyPress={(e) => {
                if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                  const newTag = e.currentTarget.value.trim();
                  const currentTags = tempFilters.tags || [];
                  if (!currentTags.includes(newTag)) {
                    handleFilterChange('tags', [...currentTags, newTag]);
                  }
                  e.currentTarget.value = '';
                }
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
            />
          </div>

          {/* فلاتر خاصة */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* مقالات مميزة */}
            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={tempFilters.is_featured || false}
                  onChange={(e) => handleFilterChange('is_featured', e.target.checked || undefined)}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                <span className="mr-2 text-sm text-gray-700">مقالات مميزة فقط</span>
              </label>
            </div>

            {/* محتوى ذكي */}
            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={tempFilters.ai_generated || false}
                  onChange={(e) => handleFilterChange('ai_generated', e.target.checked || undefined)}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                <span className="mr-2 text-sm text-gray-700">
                  <SparklesIcon className="w-4 h-4 inline ml-1" />
                  محتوى ذكي فقط
                </span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* زر توسيع/طي */}
      <div className="text-center">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-sm text-purple-600 hover:text-purple-800 font-medium"
        >
          {isExpanded ? 'إخفاء الفلاتر المتقدمة' : 'عرض المزيد من الفلاتر'}
          {isExpanded ? (
            <ArrowUpIcon className="w-4 h-4 inline mr-1" />
          ) : (
            <ArrowDownIcon className="w-4 h-4 inline mr-1" />
          )}
        </button>
      </div>

      {/* عرض الفلاتر النشطة */}
      {activeFiltersCount > 0 && (
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium text-purple-900">الفلاتر المطبقة:</h4>
            <button
              onClick={handleReset}
              className="text-xs text-purple-600 hover:text-purple-800 underline"
            >
              مسح الكل
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {filters.category_id && (
              <span className="inline-flex items-center px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">
                فئة: {categories.find(c => c.id === filters.category_id)?.name}
                <button
                  onClick={() => onFilterChange('category_id', undefined)}
                  className="mr-1 text-purple-600 hover:text-purple-800"
                >
                  <XMarkIcon className="w-3 h-3" />
                </button>
              </span>
            )}
            
            {filters.author_id && (
              <span className="inline-flex items-center px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">
                مؤلف: {authors.find(a => a.id === filters.author_id)?.name}
                <button
                  onClick={() => onFilterChange('author_id', undefined)}
                  className="mr-1 text-purple-600 hover:text-purple-800"
                >
                  <XMarkIcon className="w-3 h-3" />
                </button>
              </span>
            )}
            
            {filters.status && (
              <span className="inline-flex items-center px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">
                حالة: {filters.status === 'published' ? 'منشور' : filters.status === 'draft' ? 'مسودة' : 'مؤرشف'}
                <button
                  onClick={() => onFilterChange('status', undefined)}
                  className="mr-1 text-purple-600 hover:text-purple-800"
                >
                  <XMarkIcon className="w-3 h-3" />
                </button>
              </span>
            )}
            
            {filters.is_featured && (
              <span className="inline-flex items-center px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">
                مميز
                <button
                  onClick={() => onFilterChange('is_featured', undefined)}
                  className="mr-1 text-purple-600 hover:text-purple-800"
                >
                  <XMarkIcon className="w-3 h-3" />
                </button>
              </span>
            )}
            
            {(filters.date_from || filters.date_to) && (
              <span className="inline-flex items-center px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">
                فترة: {filters.date_from || 'بداية'} - {filters.date_to || 'النهاية'}
                <button
                  onClick={() => {
                    onFilterChange('date_from', undefined);
                    onFilterChange('date_to', undefined);
                  }}
                  className="mr-1 text-purple-600 hover:text-purple-800"
                >
                  <XMarkIcon className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ArticleFiltersComponent;