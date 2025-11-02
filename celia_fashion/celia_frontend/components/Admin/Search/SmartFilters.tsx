import React, { useState, useEffect } from 'react';
import { 
  Filter, 
  X, 
  ChevronDown, 
  Calendar, 
  DollarSign, 
  Star,
  Tag,
  Users,
  FileText,
  Package,
  ToggleLeft,
  ToggleRight,
  RefreshCw
} from 'lucide-react';
import useSearch from '../../../hooks/useSearch';
import { SearchFilters, SearchType, FilterType } from '../../../types/search';

interface SmartFiltersProps {
  className?: string;
  searchType?: SearchType;
  compact?: boolean;
  showClearAll?: boolean;
  showSaveFilter?: boolean;
  onFiltersChange?: (filters: SearchFilters) => void;
}

interface FilterConfig {
  key: keyof SearchFilters;
  label: string;
  type: FilterType;
  icon: React.ReactNode;
  options?: string[] | { label: string; value: string | number }[];
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  searchable?: boolean;
}

const SmartFilters: React.FC<SmartFiltersProps> = ({
  className,
  searchType = SearchType.ALL,
  compact = false,
  showClearAll = true,
  showSaveFilter = true,
  onFiltersChange
}) => {
  const {
    filters,
    updateFilters,
    clearFilters
  } = useSearch({
    enableAutoSearch: false
  });

  const [openFilters, setOpenFilters] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [localFilters, setLocalFilters] = useState<SearchFilters>(filters);

  // تهيئة الفلاتر المتاحة حسب نوع البحث
  const getFilterConfigs = (type: SearchType): FilterConfig[] => {
    const baseFilters: FilterConfig[] = [
      {
        key: 'status',
        label: 'الحالة',
        type: FilterType.MULTI_SELECT,
        icon: <ToggleRight className="h-4 w-4" />,
        options: ['active', 'inactive', 'pending', 'published', 'draft']
      },
      {
        key: 'createdAt',
        label: 'تاريخ الإنشاء',
        type: FilterType.DATE_RANGE,
        icon: <Calendar className="h-4 w-4" />,
        placeholder: 'اختر النطاق الزمني'
      },
      {
        key: 'updatedAt',
        label: 'تاريخ آخر تحديث',
        type: FilterType.DATE_RANGE,
        icon: <RefreshCw className="h-4 w-4" />,
        placeholder: 'اختر النطاق الزمني'
      }
    ];

    const productFilters: FilterConfig[] = [
      {
        key: 'category',
        label: 'الفئة',
        type: FilterType.MULTI_SELECT,
        icon: <Tag className="h-4 w-4" />,
        options: availableFilters.category || ['فساتين', 'أحذية', 'حقائب', 'إكسسوارات', 'ملابس نوم']
      },
      {
        key: 'priceRange',
        label: 'السعر',
        type: FilterType.PRICE_RANGE,
        icon: <DollarSign className="h-4 w-4" />,
        min: 0,
        max: 10000,
        step: 10
      },
      {
        key: 'rating',
        label: 'التقييم',
        type: FilterType.RATING,
        icon: <Star className="h-4 w-4" />,
        min: 0,
        max: 5,
        step: 0.5
      },
      {
        key: 'featured',
        label: 'منتجات مميزة',
        type: FilterType.BOOLEAN,
        icon: <Star className="h-4 w-4" />
      },
      {
        key: 'inventoryStatus',
        label: 'حالة المخزون',
        type: FilterType.MULTI_SELECT,
        icon: <Package className="h-4 w-4" />,
        options: ['متوفر', 'غير متوفر', 'نفد من المخزون', 'طلب مسبق']
      }
    ];

    const articleFilters: FilterConfig[] = [
      {
        key: 'articleStatus',
        label: 'حالة المقالة',
        type: FilterType.MULTI_SELECT,
        icon: <FileText className="h-4 w-4" />,
        options: ['منشور', 'مسودة', 'في انتظار المراجعة', 'محذوف', 'مؤرشف']
      }
    ];

    const userFilters: FilterConfig[] = [
      {
        key: 'userRole',
        label: 'دور المستخدم',
        type: FilterType.MULTI_SELECT,
        icon: <Users className="h-4 w-4" />,
        options: ['عميل', 'مدير', 'محرر', 'عميل VIP', 'عميل مميز']
      },
      {
        key: 'userStatus',
        label: 'حالة الحساب',
        type: FilterType.MULTI_SELECT,
        icon: <ToggleLeft className="h-4 w-4" />,
        options: ['نشط', 'محظور', 'معطل', 'معلق', 'محذوف']
      }
    ];

    switch (type) {
      case SearchType.PRODUCTS:
        return [...baseFilters, ...productFilters];
      case SearchType.ARTICLES:
        return [...baseFilters, ...articleFilters];
      case SearchType.USERS:
        return [...baseFilters, ...userFilters];
      default:
        return [...baseFilters, ...productFilters, ...articleFilters, ...userFilters];
    }
  };

  const filterConfigs = getFilterConfigs(searchType);

  // تحديث الفلاتر المحلية
  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const loadAvailableFilters = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/admin/search/filters?type=${searchType}`);
      if (response.ok) {
        const data = await response.json();
        // يمكن تحديث الفلتر هنا
      }
    } catch (error) {
      console.error('Error loading filter options:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // تحميل الفلاتر المتاحة عند تغيير نوع البحث
  useEffect(() => {
    loadAvailableFilters();
  }, [searchType]);

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    updateFilters(newFilters);
    
    if (onFiltersChange) {
      onFiltersChange(newFilters);
    }
  };

  const handleRemoveFilter = (key: keyof SearchFilters) => {
    const newFilters = { ...localFilters };
    delete newFilters[key];
    setLocalFilters(newFilters);
    updateFilters(newFilters);
    
    if (onFiltersChange) {
      onFiltersChange(newFilters);
    }
  };

  const handleClearAll = () => {
    setLocalFilters({});
    clearFilters();
    
    if (onFiltersChange) {
      onFiltersChange({});
    }
  };

  const toggleFilter = (key: string) => {
    const newOpenFilters = new Set(openFilters);
    if (newOpenFilters.has(key)) {
      newOpenFilters.delete(key);
    } else {
      newOpenFilters.add(key);
    }
    setOpenFilters(newOpenFilters);
  };

  const renderFilter = (config: FilterConfig) => {
    const { key, label, type, icon, options, min, max, step, placeholder } = config;
    const value = localFilters[key];
    const isOpen = openFilters.has(key);

    const handleToggle = () => toggleFilter(key);

    switch (type) {
      case FilterType.TEXT:
        return (
          <div key={key} className="space-y-2">
            <button
              onClick={handleToggle}
              className="flex items-center justify-between w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-2">
                {icon}
                <span className="font-medium">{label}</span>
              </div>
              <ChevronDown className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')} />
            </button>
            
            {isOpen && (
              <input
                type="text"
                value={value || ''}
                onChange={(e) => handleFilterChange(key, e.target.value)}
                placeholder={placeholder}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                dir="rtl"
              />
            )}
          </div>
        );

      case FilterType.SELECT:
        return (
          <div key={key} className="space-y-2">
            <button
              onClick={handleToggle}
              className="flex items-center justify-between w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-2">
                {icon}
                <span className="font-medium">{label}</span>
              </div>
              <ChevronDown className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')} />
            </button>
            
            {isOpen && (
              <select
                value={value || ''}
                onChange={(e) => handleFilterChange(key, e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">الكل</option>
                {options?.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            )}
          </div>
        );

      case FilterType.MULTI_SELECT:
        return (
          <div key={key} className="space-y-2">
            <button
              onClick={handleToggle}
              className="flex items-center justify-between w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-2">
                {icon}
                <span className="font-medium">{label}</span>
              </div>
              <ChevronDown className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')} />
            </button>
            
            {isOpen && (
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {options?.map((option) => {
                  const optionValue = typeof option === 'string' ? option : option.value;
                  const optionLabel = typeof option === 'string' ? option : option.label;
                  const isSelected = Array.isArray(value) && value.includes(optionValue);
                  
                  return (
                    <label
                      key={optionValue}
                      className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => {
                          const currentValues = Array.isArray(value) ? value : [];
                          const newValues = e.target.checked
                            ? [...currentValues, optionValue]
                            : currentValues.filter((v) => v !== optionValue);
                          handleFilterChange(key, newValues);
                        }}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{optionLabel}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        );

      case FilterType.DATE_RANGE:
        return (
          <div key={key} className="space-y-2">
            <button
              onClick={handleToggle}
              className="flex items-center justify-between w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-2">
                {icon}
                <span className="font-medium">{label}</span>
              </div>
              <ChevronDown className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')} />
            </button>
            
            {isOpen && (
              <div className="space-y-2">
                <input
                  type="date"
                  value={value?.[0]?.toISOString().split('T')[0] || ''}
                  onChange={(e) => {
                    const newValue = [e.target.value ? new Date(e.target.value) : null, value?.[1] || null];
                    handleFilterChange(key, newValue);
                  }}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <input
                  type="date"
                  value={value?.[1]?.toISOString().split('T')[0] || ''}
                  onChange={(e) => {
                    const newValue = [value?.[0] || null, e.target.value ? new Date(e.target.value) : null];
                    handleFilterChange(key, newValue);
                  }}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            )}
          </div>
        );

      case FilterType.PRICE_RANGE:
      case FilterType.NUMBER_RANGE:
        return (
          <div key={key} className="space-y-2">
            <button
              onClick={handleToggle}
              className="flex items-center justify-between w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-2">
                {icon}
                <span className="font-medium">{label}</span>
              </div>
              <ChevronDown className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')} />
            </button>
            
            {isOpen && (
              <div className="space-y-2">
                <div className="flex space-x-2">
                  <input
                    type="number"
                    placeholder="الحد الأدنى"
                    value={value?.[0] || ''}
                    onChange={(e) => {
                      const min = parseFloat(e.target.value) || 0;
                      const max = value?.[1] || max || 1000;
                      handleFilterChange(key, [min, max]);
                    }}
                    className="w-1/2 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <input
                    type="number"
                    placeholder="الحد الأقصى"
                    value={value?.[1] || ''}
                    onChange={(e) => {
                      const max = parseFloat(e.target.value) || max || 1000;
                      const min = value?.[0] || 0;
                      handleFilterChange(key, [min, max]);
                    }}
                    className="w-1/2 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                {/* Range slider */}
                <div className="relative">
                  <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={value?.[0] || min || 0}
                    onChange={(e) => {
                      const minVal = parseFloat(e.target.value);
                      const maxVal = value?.[1] || max || 1000;
                      handleFilterChange(key, [minVal, maxVal]);
                    }}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={value?.[1] || max || 1000}
                    onChange={(e) => {
                      const maxVal = parseFloat(e.target.value);
                      const minVal = value?.[0] || min || 0;
                      handleFilterChange(key, [minVal, maxVal]);
                    }}
                    className="absolute top-0 w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>
              </div>
            )}
          </div>
        );

      case FilterType.BOOLEAN:
        return (
          <div key={key} className="flex items-center justify-between px-3 py-2 bg-white border border-gray-200 rounded-lg">
            <div className="flex items-center space-x-2">
              {icon}
              <span className="text-sm font-medium">{label}</span>
            </div>
            <button
              onClick={() => handleFilterChange(key, !value)}
              className={cn(
                'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                value ? 'bg-blue-600' : 'bg-gray-200'
              )}
            >
              <span
                className={cn(
                  'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                  value ? 'translate-x-6' : 'translate-x-1'
                )}
              />
            </button>
          </div>
        );

      case FilterType.RATING:
        return (
          <div key={key} className="space-y-2">
            <button
              onClick={handleToggle}
              className="flex items-center justify-between w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-2">
                {icon}
                <span className="font-medium">{label}</span>
              </div>
              <ChevronDown className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')} />
            </button>
            
            {isOpen && (
              <div className="space-y-2">
                <div className="flex space-x-2 items-center">
                  <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={value || 0}
                    onChange={(e) => handleFilterChange(key, parseFloat(e.target.value))}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-sm font-medium min-w-[3rem]">
                    {value || 0} ⭐
                  </span>
                </div>
                
                {/* Stars visual */}
                <div className="flex space-x-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => handleFilterChange(key, star)}
                      className={cn(
                        'text-lg transition-colors',
                        star <= (value || 0) ? 'text-yellow-400' : 'text-gray-300'
                      )}
                    >
                      ⭐
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  const activeFiltersCount = Object.keys(localFilters).filter(
    key => localFilters[key as keyof SearchFilters] !== undefined && 
           localFilters[key as keyof SearchFilters] !== null &&
           localFilters[key as keyof SearchFilters] !== '' &&
           (Array.isArray(localFilters[key as keyof SearchFilters]) 
            ? (localFilters[key as keyof SearchFilters] as any[]).length > 0
            : true)
  ).length;

  return (
    <div className={cn('bg-white border border-gray-200 rounded-lg', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <Filter className="h-5 w-5 text-gray-600" />
          <h3 className="font-semibold text-gray-900">الفلاتر الذكية</h3>
          {activeFiltersCount > 0 && (
            <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full">
              {activeFiltersCount}
            </span>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          {isLoading && (
            <RefreshCw className="h-4 w-4 text-gray-400 animate-spin" />
          )}
          
          {showClearAll && activeFiltersCount > 0 && (
            <button
              onClick={handleClearAll}
              className="text-sm text-gray-600 hover:text-gray-800 transition-colors"
            >
              مسح الكل
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className={cn('p-4', compact ? 'space-y-3' : 'space-y-4')}>
        {filterConfigs.map(renderFilter)}
      </div>

      {/* Active Filters Summary */}
      {activeFiltersCount > 0 && (
        <div className="px-4 pb-4">
          <div className="text-sm text-gray-600 mb-2">الفلاتر المطبقة:</div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(localFilters).map(([key, value]) => {
              if (value === undefined || value === null) return null;
              
              const config = filterConfigs.find(c => c.key === key);
              if (!config) return null;
              
              const displayValue = Array.isArray(value) 
                ? `${config.label}: ${value.length} محدد`
                : `${config.label}: ${value}`;
              
              return (
                <div
                  key={key}
                  className="flex items-center space-x-1 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                >
                  <span>{displayValue}</span>
                  <button
                    onClick={() => handleRemoveFilter(key as keyof SearchFilters)}
                    className="hover:bg-blue-200 rounded-full p-0.5 transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default SmartFilters;