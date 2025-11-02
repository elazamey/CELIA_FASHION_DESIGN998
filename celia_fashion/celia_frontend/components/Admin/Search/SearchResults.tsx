import React, { useState } from 'react';
import {
  Search,
  Grid,
  List,
  Download,
  Filter,
  Eye,
  Edit,
  Trash2,
  Star,
  Calendar,
  Tag,
  DollarSign,
  Package,
  Users,
  FileText,
  Image as ImageIcon,
  ExternalLink,
  MoreVertical,
  SortAsc,
  SortDesc,
  RefreshCw
} from 'lucide-react';
import { useSearchStore } from '../../store/search';
import { SearchResult, SearchType } from '../../utils/search';
import { cn } from '../../utils/search';

interface SearchResultsProps {
  className?: string;
  showViewToggle?: boolean;
  showSortOptions?: boolean;
  showActions?: boolean;
  showPagination?: boolean;
  itemsPerPage?: number;
  onItemSelect?: (item: any, action: string) => void;
  onBulkAction?: (action: string, selectedIds: string[]) => void;
}

interface SortOption {
  value: string;
  label: string;
  direction: 'asc' | 'desc';
  icon: React.ReactNode;
}

const SearchResults: React.FC<SearchResultsProps> = ({
  className,
  showViewToggle = true,
  showSortOptions = true,
  showActions = true,
  showPagination = true,
  itemsPerPage = 20,
  onItemSelect,
  onBulkAction
}) => {
  const {
    results,
    totalResults,
    currentOptions,
    isLoading,
    hasMore,
    searchTime,
    resultsCount,
    setSearchOptions,
    searchMore,
    exportResults
  } = useSearchStore();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [showBulkActions, setShowBulkActions] = useState(false);

  // خيارات الترتيب
  const sortOptions: SortOption[] = [
    { value: 'createdAt', label: 'تاريخ الإنشاء', direction: 'desc', icon: <Calendar className="h-4 w-4" /> },
    { value: 'createdAt', label: 'تاريخ الإنشاء', direction: 'asc', icon: <Calendar className="h-4 w-4" /> },
    { value: 'updatedAt', label: 'آخر تحديث', direction: 'desc', icon: <RefreshCw className="h-4 w-4" /> },
    { value: 'updatedAt', label: 'آخر تحديث', direction: 'asc', icon: <RefreshCw className="h-4 w-4" /> },
    { value: 'name', label: 'الاسم', direction: 'asc', icon: <SortAsc className="h-4 w-4" /> },
    { value: 'name', label: 'الاسم', direction: 'desc', icon: <SortDesc className="h-4 w-4" /> }
  ];

  // إضافة خيارات حسب نوع البحث
  if (currentOptions.type === SearchType.PRODUCTS) {
    sortOptions.unshift(
      { value: 'price', label: 'السعر', direction: 'asc', icon: <DollarSign className="h-4 w-4" /> },
      { value: 'price', label: 'السعر', direction: 'desc', icon: <DollarSign className="h-4 w-4" /> },
      { value: 'rating', label: 'التقييم', direction: 'desc', icon: <Star className="h-4 w-4" /> },
      { value: 'sales', label: 'المبيعات', direction: 'desc', icon: <Package className="h-4 w-4" /> }
    );
  } else if (currentOptions.type === SearchType.USERS) {
    sortOptions.unshift(
      { value: 'role', label: 'الدور', direction: 'asc', icon: <Users className="h-4 w-4" /> }
    );
  }

  // تحديد الأيقونة حسب نوع العنصر
  const getItemIcon = (item: any) => {
    if (item.type === 'product') return <Package className="h-5 w-5" />;
    if (item.type === 'article') return <FileText className="h-5 w-5" />;
    if (item.type === 'user') return <Users className="h-5 w-5" />;
    return <Search className="h-5 w-5" />;
  };

  // تحديد اللون حسب الحالة
  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active':
      case 'published':
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'inactive':
      case 'draft':
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'suspended':
      case 'rejected':
      case 'deleted':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // تنسيق التاريخ
  const formatDate = (date: string | Date) => {
    return new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  };

  // تنسيق السعر
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR'
    }).format(price);
  };

  // معالجة اختيار عنصر
  const handleItemSelect = (item: any, action: string) => {
    if (onItemSelect) {
      onItemSelect(item, action);
    }
  };

  // معالجة تحديد عنصر
  const handleSelectItem = (itemId: string) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(itemId)) {
      newSelected.delete(itemId);
    } else {
      newSelected.add(itemId);
    }
    setSelectedItems(newSelected);
    setShowBulkActions(newSelected.size > 0);
  };

  // معالجة تحديد الكل
  const handleSelectAll = () => {
    if (selectedItems.size === results.length) {
      setSelectedItems(new Set());
      setShowBulkActions(false);
    } else {
      setSelectedItems(new Set(results.map((item: any) => item.id)));
      setShowBulkActions(true);
    }
  };

  // معالجة الترتيب
  const handleSort = (sortBy: string, sortOrder: 'asc' | 'desc') => {
    setSearchOptions({
      sortBy,
      sortOrder,
      offset: 0 // إعادة تعيين الصفحة
    });
  };

  // معالجة التصدير
  const handleExport = (format: 'csv' | 'json' | 'excel') => {
    exportResults(format);
  };

  // تهيئة قائمة Grid
  const renderGridView = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {results.map((item: any) => (
        <div
          key={item.id}
          className="group bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-all"
        >
          {/* الصورة */}
          <div className="aspect-square bg-gray-100 relative overflow-hidden">
            {item.image ? (
              <img
                src={item.image}
                alt={item.name || item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                <ImageIcon className="h-12 w-12" />
              </div>
            )}
            
            {/* زر التحديد */}
            {showActions && (
              <div className="absolute top-2 left-2">
                <input
                  type="checkbox"
                  checked={selectedItems.has(item.id)}
                  onChange={() => handleSelectItem(item.id)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
              </div>
            )}
            
            {/* حالة المخزون للمنتجات */}
            {item.type === 'product' && item.stock !== undefined && (
              <div className={cn(
                'absolute top-2 right-2 px-2 py-1 text-xs font-medium rounded-full',
                item.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              )}>
                {item.stock > 0 ? 'متوفر' : 'نفد'}
              </div>
            )}
          </div>

          {/* محتوى البطاقة */}
          <div className="p-4">
            {/* العنوان والحالة */}
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-semibold text-gray-900 line-clamp-2 flex-1">
                {item.name || item.title}
              </h3>
              {item.status && (
                <span className={cn(
                  'px-2 py-1 text-xs font-medium rounded-full ml-2',
                  getStatusColor(item.status)
                )}>
                  {item.status}
                </span>
              )}
            </div>

            {/* الوصف */}
            {item.description && (
              <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                {item.description}
              </p>
            )}

            {/* المعلومات الإضافية */}
            <div className="space-y-2 text-sm text-gray-500">
              {/* السعر للمنتجات */}
              {item.type === 'product' && item.price && (
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-lg text-green-600">
                    {formatPrice(item.price)}
                  </span>
                  {item.rating && (
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span>{item.rating}</span>
                    </div>
                  )}
                </div>
              )}

              {/* التاريخ */}
              <div className="flex items-center space-x-1">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(item.createdAt)}</span>
              </div>

              {/* التصنيف */}
              {item.category && (
                <div className="flex items-center space-x-1">
                  <Tag className="h-4 w-4" />
                  <span>{item.category}</span>
                </div>
              )}

              {/* دور المستخدم */}
              {item.type === 'user' && item.role && (
                <div className="flex items-center space-x-1">
                  <Users className="h-4 w-4" />
                  <span>{item.role}</span>
                </div>
              )}
            </div>

            {/* الإجراءات */}
            {showActions && (
              <div className="mt-4 flex items-center justify-between">
                <button
                  onClick={() => handleItemSelect(item, 'view')}
                  className="flex items-center space-x-1 px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded transition-colors"
                >
                  <Eye className="h-4 w-4" />
                  <span>عرض</span>
                </button>
                
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleItemSelect(item, 'edit')}
                    className="p-1 text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  
                  {item.type !== 'user' && (
                    <button
                      onClick={() => handleItemSelect(item, 'delete')}
                      className="p-1 text-gray-600 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                  
                  <button className="p-1 text-gray-600 hover:text-gray-800 transition-colors">
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  // تهيئة قائمة List
  const renderListView = () => (
    <div className="space-y-2">
      {/* رأس الجدول */}
      <div className="hidden lg:flex items-center px-4 py-3 bg-gray-50 border-b border-gray-200 text-sm font-medium text-gray-700">
        {showActions && (
          <div className="w-8 flex justify-center">
            <input
              type="checkbox"
              checked={selectedItems.size === results.length && results.length > 0}
              onChange={handleSelectAll}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
          </div>
        )}
        <div className="w-16"></div>
        <div className="flex-1">العنصر</div>
        <div className="w-24 text-center">الحالة</div>
        <div className="w-32 text-center">التاريخ</div>
        <div className="w-20 text-center">الإجراءات</div>
      </div>

      {/* صفوف البيانات */}
      {results.map((item: any, index) => (
        <div
          key={item.id}
          className="flex items-center px-4 py-3 bg-white border border-gray-200 rounded-lg hover:shadow-sm transition-all"
        >
          {showActions && (
            <div className="w-8 flex justify-center">
              <input
                type="checkbox"
                checked={selectedItems.has(item.id)}
                onChange={() => handleSelectItem(item.id)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
            </div>
          )}

          <div className="w-16 flex justify-center">
            {getItemIcon(item)}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-3">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 truncate">
                  {item.name || item.title}
                </h3>
                <p className="text-sm text-gray-600 truncate">
                  {item.description || item.category || item.role}
                </p>
              </div>
              
              {/* السعر للمنتجات */}
              {item.type === 'product' && item.price && (
                <div className="text-lg font-semibold text-green-600">
                  {formatPrice(item.price)}
                </div>
              )}
            </div>
          </div>

          <div className="w-24 flex justify-center">
            {item.status && (
              <span className={cn(
                'px-2 py-1 text-xs font-medium rounded-full',
                getStatusColor(item.status)
              )}>
                {item.status}
              </span>
            )}
          </div>

          <div className="w-32 flex justify-center text-sm text-gray-600">
            {formatDate(item.createdAt)}
          </div>

          {showActions && (
            <div className="w-20 flex justify-center">
              <button className="p-1 text-gray-600 hover:text-blue-600 transition-colors">
                <Eye className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );

  // قائمة الإجراءات المجمعة
  const renderBulkActions = () => {
    if (!showBulkActions || selectedItems.size === 0) return null;

    const actions = [
      { key: 'export', label: 'تصدير المحدد', icon: <Download className="h-4 w-4" /> },
      { key: 'activate', label: 'تفعيل', icon: <Eye className="h-4 w-4" /> },
      { key: 'deactivate', label: 'إلغاء تفعيل', icon: <Eye className="h-4 w-4" /> },
      { key: 'delete', label: 'حذف', icon: <Trash2 className="h-4 w-4" /> }
    ];

    return (
      <div className="flex items-center justify-between p-4 bg-blue-50 border-b border-blue-200">
        <span className="text-sm text-blue-700">
          تم تحديد {selectedItems.size} عنصر
        </span>
        <div className="flex items-center space-x-2">
          {actions.map((action) => (
            <button
              key={action.key}
              onClick={() => onBulkAction?.(action.key, Array.from(selectedItems))}
              className="flex items-center space-x-1 px-3 py-1 text-sm bg-white text-gray-700 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
            >
              {action.icon}
              <span>{action.label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className={cn('bg-white border border-gray-200 rounded-lg', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-4">
          <h3 className="font-semibold text-gray-900">نتائج البحث</h3>
          <span className="text-sm text-gray-600">
            {resultsCount.toLocaleString()} من {totalResults.toLocaleString()} نتيجة
          </span>
          {searchTime > 0 && (
            <span className="text-xs text-gray-500">
              ({searchTime}ms)
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2">
          {/* التصدير */}
          <div className="relative group">
            <button className="flex items-center space-x-1 px-3 py-1 text-sm text-gray-600 hover:text-gray-800 transition-colors">
              <Download className="h-4 w-4" />
              <span>تصدير</span>
            </button>
            <div className="absolute top-full right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
              <button
                onClick={() => handleExport('json')}
                className="block w-full px-4 py-2 text-sm text-left hover:bg-gray-50"
              >
                JSON
              </button>
              <button
                onClick={() => handleExport('csv')}
                className="block w-full px-4 py-2 text-sm text-left hover:bg-gray-50"
              >
                CSV
              </button>
              <button
                onClick={() => handleExport('excel')}
                className="block w-full px-4 py-2 text-sm text-left hover:bg-gray-50"
              >
                Excel
              </button>
            </div>
          </div>

          {/* خيارات العرض */}
          {showViewToggle && (
            <div className="flex items-center border border-gray-300 rounded-lg">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-2 transition-colors',
                  viewMode === 'grid' 
                    ? 'bg-blue-100 text-blue-600' 
                    : 'text-gray-600 hover:text-gray-800'
                )}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-2 transition-colors',
                  viewMode === 'list' 
                    ? 'bg-blue-100 text-blue-600' 
                    : 'text-gray-600 hover:text-gray-800'
                )}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* خيارات الترتيب */}
      {showSortOptions && (
        <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-600" />
            <span className="text-sm text-gray-600">ترتيب حسب:</span>
            <select
              value={`${currentOptions.sortBy}-${currentOptions.sortOrder}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split('-') as [string, 'asc' | 'desc'];
                handleSort(sortBy, sortOrder);
              }}
              className="text-sm border border-gray-300 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {sortOptions.map((option) => (
                <option
                  key={`${option.value}-${option.direction}`}
                  value={`${option.value}-${option.direction}`}
                >
                  {option.label} ({option.direction === 'asc' ? 'تصاعدي' : 'تنازلي'})
                </option>
              ))}
            </select>
          </div>

          <span className="text-sm text-gray-500">
            صفحة {Math.ceil((currentOptions.offset || 0) / (currentOptions.limit || 20)) + 1}
          </span>
        </div>
      )}

      {/* الإجراءات المجمعة */}
      {renderBulkActions()}

      {/* المحتوى */}
      <div className="p-4">
        {isLoading && results.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="h-6 w-6 text-gray-400 animate-spin mr-2" />
            <span className="text-gray-600">جاري البحث...</span>
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-12">
            <Search className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-2">لا توجد نتائج</p>
            <p className="text-sm text-gray-400">
              جرب تعديل كلمات البحث أو الفلاتر
            </p>
          </div>
        ) : (
          <>
            {viewMode === 'grid' ? renderGridView() : renderListView()}
            
            {/* تحميل المزيد */}
            {showPagination && hasMore && (
              <div className="flex justify-center mt-6">
                <button
                  onClick={searchMore}
                  disabled={isLoading}
                  className={cn(
                    'px-6 py-2 rounded-lg border transition-colors',
                    isLoading
                      ? 'bg-gray-100 text-gray-500 border-gray-200 cursor-not-allowed'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  )}
                >
                  {isLoading ? 'جاري التحميل...' : 'تحميل المزيد'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SearchResults;