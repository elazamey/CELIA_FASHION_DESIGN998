import React, { useState } from 'react';
import { Category, ProductFilters } from '../../../types';
import {
  FunnelIcon,
  XMarkIcon,
  AdjustmentsHorizontalIcon,
  ChevronDownIcon,
  CheckIcon
} from '@heroicons/react/24/outline';

interface ProductFiltersProps {
  categories: Category[];
  filters: ProductFilters;
  onFilterChange: (filters: ProductFilters) => void;
  onClearFilters: () => void;
}

const ProductFiltersComponent: React.FC<ProductFiltersProps> = ({
  categories,
  filters,
  onFilterChange,
  onClearFilters
}) => {
  const [priceRange, setPriceRange] = useState({
    min: filters.price_min || 0,
    max: filters.price_max || 10000
  });
  
  const [expandedSections, setExpandedSections] = useState({
    categories: true,
    price: true,
    stock: true,
    status: true,
    brands: false,
    attributes: false
  });

  // توسيع/طي قسم
  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // تحديث فلتر
  const updateFilter = (key: string, value: any) => {
    onFilterChange({
      ...filters,
      [key]: value
    });
  };

  // معالجة تغيير الفئة
  const handleCategoryChange = (categoryId: number) => {
    const currentCategories = filters.category_id ? [filters.category_id] : [];
    const newCategories = currentCategories.includes(categoryId)
      ? currentCategories.filter(id => id !== categoryId)
      : [...currentCategories, categoryId];
    
    updateFilter('category_id', newCategories.length === 1 ? newCategories[0] : undefined);
  };

  // معالجة تغيير السعر
  const handlePriceChange = (type: 'min' | 'max', value: number) => {
    const newPriceRange = { ...priceRange, [type]: value };
    setPriceRange(newPriceRange);
    
    updateFilter('price_min', newPriceRange.min);
    updateFilter('price_max', newPriceRange.max);
  };

  // معالجة تغيير المخزون
  const handleStockFilter = (type: 'all' | 'in_stock' | 'out_of_stock' | 'low_stock') => {
    if (type === 'all') {
      updateFilter('in_stock_only', undefined);
    } else {
      updateFilter('in_stock_only', type === 'in_stock');
    }
  };

  // معالجة تغيير الحالة
  const handleStatusFilter = (type: 'published' | 'draft' | 'featured' | 'all') => {
    switch (type) {
      case 'featured':
        updateFilter('featured_only', true);
        break;
      default:
        updateFilter('featured_only', undefined);
        break;
    }
  };

  // قائمة العلامات التجارية
  const brands = ['Nike', 'Adidas', 'Zara', 'H&M', 'Uniqlo', 'Gucci', 'Louis Vuitton', 'Chanel'];

  // قائمة الألوان
  const colors = ['أحمر', 'أزرق', 'أخضر', 'أصفر', 'أسود', 'أبيض', 'رمادي', 'بني', 'وردي', 'بنفسجي'];

  // قائمة المقاسات
  const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '32', '34', '36', '38', '40', '42'];

  // حساب عدد الفلاتر المطبقة
  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.search) count++;
    if (filters.category_id) count++;
    if (filters.price_min || filters.price_max) count++;
    if (filters.brand) count++;
    if (filters.color) count++;
    if (filters.size) count++;
    if (filters.in_stock_only !== undefined) count++;
    if (filters.featured_only) count++;
    return count;
  };

  const activeFiltersCount = getActiveFiltersCount();

  return (
    <div className="bg-white rounded-lg shadow border">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <FunnelIcon className="w-5 h-5 text-gray-600" />
            <h3 className="font-medium text-gray-900">فلاتر المنتجات</h3>
            {activeFiltersCount > 0 && (
              <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                {activeFiltersCount}
              </span>
            )}
          </div>
          
          <div className="flex gap-2">
            {activeFiltersCount > 0 && (
              <button
                onClick={onClearFilters}
                className="text-sm text-gray-600 hover:text-gray-800"
              >
                مسح الكل
              </button>
            )}
            <button
              onClick={() => setExpandedSections({})}
              className="text-sm text-gray-600 hover:text-gray-800"
            >
              طي الكل
            </button>
          </div>
        </div>
      </div>

      {/* Filters Content */}
      <div className="p-4 space-y-6">
        {/* البحث السريع */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            البحث السريع
          </label>
          <input
            type="text"
            value={filters.search || ''}
            onChange={(e) => updateFilter('search', e.target.value)}
            placeholder="ابحث في المنتجات..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* الفئات */}
        <div>
          <button
            onClick={() => toggleSection('categories')}
            className="flex items-center justify-between w-full text-left mb-3"
          >
            <h4 className="font-medium text-gray-900">الفئات</h4>
            <ChevronDownIcon 
              className={`w-4 h-4 transition-transform ${
                expandedSections.categories ? 'rotate-180' : ''
              }`} 
            />
          </button>
          
          {expandedSections.categories && (
            <div className="space-y-2">
              {categories.map((category) => (
                <label key={category.id} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.category_id === category.id}
                    onChange={() => handleCategoryChange(category.id)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="mr-3 text-sm text-gray-700">
                    {category.name}
                  </span>
                  {category.product_count && (
                    <span className="mr-auto text-xs text-gray-500">
                      ({category.product_count})
                    </span>
                  )}
                </label>
              ))}
            </div>
          )}
        </div>

        {/* النطاق السعري */}
        <div>
          <button
            onClick={() => toggleSection('price')}
            className="flex items-center justify-between w-full text-left mb-3"
          >
            <h4 className="font-medium text-gray-900">النطاق السعري</h4>
            <ChevronDownIcon 
              className={`w-4 h-4 transition-transform ${
                expandedSections.price ? 'rotate-180' : ''
              }`} 
            />
          </button>
          
          {expandedSections.price && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  value={priceRange.min}
                  onChange={(e) => handlePriceChange('min', parseInt(e.target.value) || 0)}
                  className="w-24 px-2 py-1 border border-gray-300 rounded text-sm"
                  placeholder="من"
                />
                <span className="text-gray-500">-</span>
                <input
                  type="number"
                  min="0"
                  value={priceRange.max}
                  onChange={(e) => handlePriceChange('max', parseInt(e.target.value) || 0)}
                  className="w-24 px-2 py-1 border border-gray-300 rounded text-sm"
                  placeholder="إلى"
                />
                <span className="text-sm text-gray-500">ريال</span>
              </div>
              
              {/* شريط التمرير السعري */}
              <div className="space-y-2">
                <input
                  type="range"
                  min="0"
                  max="10000"
                  value={priceRange.max}
                  onChange={(e) => handlePriceChange('max', parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>0 ريال</span>
                  <span>10,000 ريال</span>
                </div>
              </div>
              
              {/* خيارات سريعة */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'أقل من 100 ريال', min: 0, max: 100 },
                  { label: '100-300 ريال', min: 100, max: 300 },
                  { label: '300-500 ريال', min: 300, max: 500 },
                  { label: 'أكثر من 500 ريال', min: 500, max: 10000 }
                ].map((option, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setPriceRange({ min: option.min, max: option.max });
                      updateFilter('price_min', option.min);
                      updateFilter('price_max', option.max);
                    }}
                    className="text-xs px-2 py-1 border border-gray-300 rounded hover:bg-gray-50"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* المخزون */}
        <div>
          <button
            onClick={() => toggleSection('stock')}
            className="flex items-center justify-between w-full text-left mb-3"
          >
            <h4 className="font-medium text-gray-900">المخزون</h4>
            <ChevronDownIcon 
              className={`w-4 h-4 transition-transform ${
                expandedSections.stock ? 'rotate-180' : ''
              }`} 
            />
          </button>
          
          {expandedSections.stock && (
            <div className="space-y-2">
              {[
                { key: 'all', label: 'جميع المنتجات' },
                { key: 'in_stock', label: 'متوفر في المخزون' },
                { key: 'out_of_stock', label: 'نفد من المخزون' },
                { key: 'low_stock', label: 'مخزون منخفض' }
              ].map((option) => (
                <label key={option.key} className="flex items-center">
                  <input
                    type="radio"
                    name="stock"
                    checked={
                      option.key === 'all' 
                        ? filters.in_stock_only === undefined
                        : option.key === 'in_stock' 
                        ? filters.in_stock_only === true
                        : false
                    }
                    onChange={() => handleStockFilter(option.key as any)}
                    className="border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="mr-3 text-sm text-gray-700">{option.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* حالة المنتج */}
        <div>
          <button
            onClick={() => toggleSection('status')}
            className="flex items-center justify-between w-full text-left mb-3"
          >
            <h4 className="font-medium text-gray-900">حالة المنتج</h4>
            <ChevronDownIcon 
              className={`w-4 h-4 transition-transform ${
                expandedSections.status ? 'rotate-180' : ''
              }`} 
            />
          </button>
          
          {expandedSections.status && (
            <div className="space-y-2">
              {[
                { key: 'all', label: 'جميع المنتجات' },
                { key: 'published', label: 'منشور' },
                { key: 'draft', label: 'مسودة' },
                { key: 'featured', label: 'منتجات مميزة' }
              ].map((option) => (
                <label key={option.key} className="flex items-center">
                  <input
                    type="radio"
                    name="status"
                    checked={
                      option.key === 'all' 
                        ? !filters.featured_only
                        : option.key === 'featured'
                        ? filters.featured_only === true
                        : false
                    }
                    onChange={() => handleStatusFilter(option.key as any)}
                    className="border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="mr-3 text-sm text-gray-700">{option.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* العلامات التجارية */}
        <div>
          <button
            onClick={() => toggleSection('brands')}
            className="flex items-center justify-between w-full text-left mb-3"
          >
            <h4 className="font-medium text-gray-900">العلامة التجارية</h4>
            <ChevronDownIcon 
              className={`w-4 h-4 transition-transform ${
                expandedSections.brands ? 'rotate-180' : ''
              }`} 
            />
          </button>
          
          {expandedSections.brands && (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {brands.map((brand) => (
                <label key={brand} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.brand === brand}
                    onChange={(e) => updateFilter('brand', e.target.checked ? brand : undefined)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="mr-3 text-sm text-gray-700">{brand}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* الألوان */}
        <div>
          <button
            onClick={() => toggleSection('attributes')}
            className="flex items-center justify-between w-full text-left mb-3"
          >
            <h4 className="font-medium text-gray-900">الخصائص</h4>
            <ChevronDownIcon 
              className={`w-4 h-4 transition-transform ${
                expandedSections.attributes ? 'rotate-180' : ''
              }`} 
            />
          </button>
          
          {expandedSections.attributes && (
            <div className="space-y-4">
              {/* الألوان */}
              <div>
                <h5 className="text-sm font-medium text-gray-700 mb-2">الألوان</h5>
                <div className="grid grid-cols-3 gap-2">
                  {colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => updateFilter('color', filters.color === color ? undefined : color)}
                      className={`text-xs px-2 py-1 border rounded transition-colors ${
                        filters.color === color
                          ? 'bg-blue-100 border-blue-300 text-blue-700'
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              {/* المقاسات */}
              <div>
                <h5 className="text-sm font-medium text-gray-700 mb-2">المقاسات</h5>
                <div className="grid grid-cols-4 gap-2">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => updateFilter('size', filters.size === size ? undefined : size)}
                      className={`text-xs px-2 py-1 border rounded transition-colors ${
                        filters.size === size
                          ? 'bg-blue-100 border-blue-300 text-blue-700'
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* الفلاتر النشطة */}
      {activeFiltersCount > 0 && (
        <div className="border-t border-gray-200 p-4">
          <h4 className="text-sm font-medium text-gray-900 mb-2">الفلاتر المطبقة:</h4>
          <div className="flex flex-wrap gap-2">
            {filters.search && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                البحث: {filters.search}
                <button
                  onClick={() => updateFilter('search', undefined)}
                  className="mr-1 hover:text-blue-900"
                >
                  <XMarkIcon className="w-3 h-3" />
                </button>
              </span>
            )}
            
            {filters.category_id && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                فئة: {categories.find(c => c.id === filters.category_id)?.name}
                <button
                  onClick={() => updateFilter('category_id', undefined)}
                  className="mr-1 hover:text-green-900"
                >
                  <XMarkIcon className="w-3 h-3" />
                </button>
              </span>
            )}
            
            {(filters.price_min || filters.price_max) && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">
                السعر: {filters.price_min || 0} - {filters.price_max || '∞'}
                <button
                  onClick={() => {
                    updateFilter('price_min', undefined);
                    updateFilter('price_max', undefined);
                    setPriceRange({ min: 0, max: 10000 });
                  }}
                  className="mr-1 hover:text-yellow-900"
                >
                  <XMarkIcon className="w-3 h-3" />
                </button>
              </span>
            )}
            
            {filters.brand && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-800">
                العلامة: {filters.brand}
                <button
                  onClick={() => updateFilter('brand', undefined)}
                  className="mr-1 hover:text-purple-900"
                >
                  <XMarkIcon className="w-3 h-3" />
                </button>
              </span>
            )}
            
            {filters.color && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-indigo-100 text-indigo-800">
                اللون: {filters.color}
                <button
                  onClick={() => updateFilter('color', undefined)}
                  className="mr-1 hover:text-indigo-900"
                >
                  <XMarkIcon className="w-3 h-3" />
                </button>
              </span>
            )}
            
            {filters.size && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-pink-100 text-pink-800">
                المقاس: {filters.size}
                <button
                  onClick={() => updateFilter('size', undefined)}
                  className="mr-1 hover:text-pink-900"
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

export default ProductFiltersComponent;