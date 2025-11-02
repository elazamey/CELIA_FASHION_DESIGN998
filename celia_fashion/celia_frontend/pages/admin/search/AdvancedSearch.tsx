/**
 * صفحة البحث المتقدمة في لوحة الإدارة
 * CELIA FASHION - Advanced Admin Search Page
 */

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  Save, 
  TrendingUp, 
  Clock,
  BarChart3,
  Settings,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  X
} from 'lucide-react';
import useSearch from '../../../hooks/useSearch';
import { SearchType, SortField, SortOrder, SearchResult } from '../../../types/search';
import { SearchProvider } from '../../../store/searchStore';

// استيراد المكونات
import SearchBar from '../../../components/Admin/Search/SearchBar';
import SmartFilters from '../../../components/Admin/Search/SmartFilters';
import SearchResults from '../../../components/Admin/Search/SearchResults';
import SearchStats from '../../../components/Admin/Search/SearchStats';
import SavedFilters from '../../../components/Admin/Search/SavedFilters';

interface AdvancedSearchPageProps {}

const AdvancedSearchPage: React.FC<AdvancedSearchPageProps> = () => {
  const [
    showFilters,
    setShowFilters,
    showSavedFilters,
    setShowSavedFilters,
    showAnalytics,
    setShowAnalytics,
    activeTab,
    setActiveTab
  ] = useState({
    showFilters: true,
    showSavedFilters: false,
    showAnalytics: false,
    activeTab: 'search' as 'search' | 'filters' | 'history' | 'analytics'
  });

  return (
    <SearchProvider>
      <AdvancedSearchContent 
        {...activeTab}
        {...showFilters}
        {...showSavedFilters}
        {...showAnalytics}
        setActiveTab={setActiveTab}
        setShowFilters={setShowFilters}
        setShowSavedFilters={setShowSavedFilters}
        setShowAnalytics={setShowAnalytics}
      />
    </SearchProvider>
  );
};

interface AdvancedSearchContentProps {
  activeTab: 'search' | 'filters' | 'history' | 'analytics';
  showFilters: boolean;
  showSavedFilters: boolean;
  showAnalytics: boolean;
  setActiveTab: (tab: 'search' | 'filters' | 'history' | 'analytics') => void;
  setShowFilters: (show: boolean) => void;
  setShowSavedFilters: (show: boolean) => void;
  setShowAnalytics: (show: boolean) => void;
}

const AdvancedSearchContent: React.FC<AdvancedSearchContentProps> = ({
  activeTab,
  showFilters,
  showSavedFilters,
  showAnalytics,
  setActiveTab,
  setShowFilters,
  setShowSavedFilters,
  setShowAnalytics
}) => {
  const {
    // Search state
    results,
    isLoading,
    error,
    status,
    query,
    searchType,
    filters,
    totalResults,
    currentPage,
    totalPages,
    executionTime,
    suggestions,
    recentSearches,
    
    // Search functions
    searchWithQuery,
    searchWithFilters,
    updateFilters,
    clearFilters,
    clearResults,
    clearError,
    goToPage,
    nextPage,
    prevPage,
    
    // Advanced functions
    exportResults,
    saveSearch,
    getAnalytics,
    getPerformanceMetrics
  } = useSearch({
    enableAutoSearch: true,
    enableURLSync: true,
    enableCache: true
  });

  // إعدادات محلية
  const [showFiltersPanel, setShowFiltersPanel] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [saveSearchDialogOpen, setSaveSearchDialogOpen] = useState(false);
  const [searchName, setSearchName] = useState('');
  const [exportFormat, setExportFormat] = useState('csv');
  const [exportFields, setExportFields] = useState<string[]>([]);

  // تحميل التحليلات
  const [analytics, setAnalytics] = useState<any>(null);
  const [performanceMetrics, setPerformanceMetrics] = useState<any>(null);

  useEffect(() => {
    if (showAnalytics) {
      loadAnalytics();
    }
  }, [showAnalytics]);

  const loadAnalytics = async () => {
    try {
      const [analyticsData, metricsData] = await Promise.all([
        getAnalytics(30),
        getPerformanceMetrics()
      ]);
      setAnalytics(analyticsData);
      setPerformanceMetrics(metricsData);
    } catch (error) {
      console.error('Error loading analytics:', error);
    }
  };

  // تصدير النتائج
  const handleExport = async () => {
    try {
      await exportResults(exportFormat, exportFields);
      setExportDialogOpen(false);
      // يمكن إضافة إشعار نجاح هنا
    } catch (error) {
      console.error('Error exporting results:', error);
      // يمكن إضافة إشعار خطأ هنا
    }
  };

  // حفظ البحث
  const handleSaveSearch = async () => {
    if (!searchName.trim()) return;
    
    try {
      await saveSearch(searchName.trim());
      setSaveSearchDialogOpen(false);
      setSearchName('');
      // يمكن إضافة إشعار نجاح هنا
    } catch (error) {
      console.error('Error saving search:', error);
      // يمكن إضافة إشعار خطأ هنا
    }
  };

  // تبويبات التنقل
  const tabs = [
    { id: 'search', label: 'البحث', icon: Search },
    { id: 'filters', label: 'الفلاتر', icon: Filter },
    { id: 'history', label: 'التاريخ', icon: Clock },
    { id: 'analytics', label: 'التحليلات', icon: BarChart3 }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">البحث المتقدم</h1>
            <p className="text-gray-600 mt-1">
              نظام بحث ذكي متطور مع فلاتر ديناميكية وتحليلات شاملة
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* أزرار الإجراءات السريعة */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                showFilters 
                  ? 'bg-blue-100 text-blue-700 border border-blue-200' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Filter className="h-4 w-4" />
              <span>الفلاتر</span>
            </button>
            
            <button
              onClick={() => setExportDialogOpen(true)}
              disabled={results.length === 0}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>تصدير</span>
            </button>
            
            <button
              onClick={() => setSaveSearchDialogOpen(true)}
              disabled={!query.trim()}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Save className="h-4 w-4" />
              <span>حفظ</span>
            </button>
            
            <button
              onClick={() => setShowAnalytics(!showAnalytics)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                showAnalytics 
                  ? 'bg-orange-100 text-orange-700 border border-orange-200' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <TrendingUp className="h-4 w-4" />
              <span>تحليلات</span>
            </button>
          </div>
        </div>
      </div>

      {/* التبويبات */}
      <div className="bg-white border-b border-gray-200">
        <nav className="flex space-x-8 px-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex">
        {/* الشريط الجانبي */}
        {(showFilters || showSavedFilters || showAnalytics) && (
          <div className="w-80 bg-white border-l border-gray-200 p-6 space-y-6">
            {/* شريط البحث */}
            <div>
              <SearchBar 
                className="mb-6"
                placeholder="ابحث في المنتجات والمقالات والمستخدمين..."
                showFilters={false}
                showSearchTypes={true}
              />
            </div>

            {/* الفلاتر الذكية */}
            {showFilters && (
              <SmartFilters 
                searchType={searchType}
                showSaveFilter={true}
                onFiltersChange={(newFilters) => updateFilters(newFilters)}
              />
            )}

            {/* الفلاتر المحفوظة */}
            {showSavedFilters && (
              <SavedFilters 
                onApplyFilter={(filter) => updateFilters(filter)}
              />
            )}

            {/* التحليلات السريعة */}
            {showAnalytics && analytics && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5" />
                  <span>التحليلات السريعة</span>
                </h3>
                
                <div className="space-y-3">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="text-sm text-blue-600 font-medium">إجمالي العمليات</div>
                    <div className="text-2xl font-bold text-blue-900">
                      {analytics.performance?.total_searches || 0}
                    </div>
                  </div>
                  
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="text-sm text-green-600 font-medium">متوسط النتائج</div>
                    <div className="text-2xl font-bold text-green-900">
                      {Math.round(analytics.performance?.avg_results_per_search || 0)}
                    </div>
                  </div>
                  
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <div className="text-sm text-purple-600 font-medium">متوسط السرعة</div>
                    <div className="text-2xl font-bold text-purple-900">
                      {Math.round(analytics.performance?.avg_execution_time * 1000 || 0)}ms
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* المحتوى الرئيسي */}
        <div className="flex-1 p-6">
          {/* حالة التحميل */}
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
              <span className="ml-3 text-lg text-gray-600">جاري البحث...</span>
            </div>
          )}

          {/* حالة الخطأ */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-red-600" />
                <span className="text-red-800 font-medium">خطأ في البحث</span>
              </div>
              <p className="text-red-700 mt-2">{error}</p>
              <button
                onClick={clearError}
                className="mt-3 text-sm text-red-600 hover:text-red-800 font-medium"
              >
                إغلاق
              </button>
            </div>
          )}

          {/* إحصائيات النتائج */}
          {results.length > 0 && (
            <SearchStats 
              totalResults={totalResults}
              currentPage={currentPage}
              totalPages={totalPages}
              executionTime={executionTime}
              searchType={searchType}
              results={results}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onPageChange={goToPage}
              onNextPage={nextPage}
              onPrevPage={prevPage}
            />
          )}

          {/* نتائج البحث */}
          {results.length > 0 && (
            <SearchResults 
              results={results}
              viewMode={viewMode}
              onResultClick={(result) => {
                // يمكن إضافة منطق النقر على النتيجة
                console.log('Clicked result:', result);
              }}
            />
          )}

          {/* حالة عدم وجود نتائج */}
          {!isLoading && !error && results.length === 0 && query && (
            <div className="text-center py-12">
              <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد نتائج</h3>
              <p className="text-gray-500">
                لم يتم العثور على نتائج للبحث "{query}"
              </p>
              <button
                onClick={clearResults}
                className="mt-4 text-blue-600 hover:text-blue-800 font-medium"
              >
                مسح البحث
              </button>
            </div>
          )}

          {/* حالة البحث الفارغ */}
          {!isLoading && !error && !query && (
            <div className="text-center py-12">
              <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">ابدأ البحث</h3>
              <p className="text-gray-500 mb-6">
                استخدم شريط البحث أعلاه للبحث في المنتجات والمقالات والمستخدمين
              </p>
              
              {recentSearches.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">عمليات البحث الأخيرة:</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {recentSearches.slice(0, 5).map((recentQuery, index) => (
                      <button
                        key={index}
                        onClick={() => searchWithQuery(recentQuery)}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition-colors"
                      >
                        {recentQuery}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* حوار التصدير */}
      {exportDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">تصدير النتائج</h3>
              <button onClick={() => setExportDialogOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  تنسيق التصدير
                </label>
                <select
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="csv">CSV</option>
                  <option value="json">JSON</option>
                  <option value="excel">Excel</option>
                  <option value="pdf">PDF</option>
                </select>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setExportDialogOpen(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleExport}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  تصدير
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* حوار حفظ البحث */}
      {saveSearchDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">حفظ البحث</h3>
              <button onClick={() => setSaveSearchDialogOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  اسم البحث
                </label>
                <input
                  type="text"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  placeholder="أدخل اسم البحث..."
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setSaveSearchDialogOpen(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleSaveSearch}
                  disabled={!searchName.trim()}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  حفظ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedSearchPage;