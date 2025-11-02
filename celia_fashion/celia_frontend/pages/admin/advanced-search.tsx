import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  BarChart3,
  Bookmark,
  Settings,
  Download,
  Upload,
  RefreshCw,
  Eye,
  SlidersHorizontal,
  LayoutGrid,
  LayoutList,
  Calendar,
  Clock,
  Zap
} from 'lucide-react';
import { useSearchStore } from '../../store/search';
import {
  SearchBar,
  SmartFilters,
  SavedFilters,
  SearchResults,
  SearchStats,
  SearchType
} from '../Admin/Search';
import { cn } from '../../lib/utils/search';
import { Layout } from '../Admin/Layout';

const AdvancedSearchPage: React.FC = () => {
  const {
    currentOptions,
    performSearch,
    clearResults,
    exportResults,
    updateSearchSettings
  } = useSearchStore();

  const [activeTab, setActiveTab] = useState<'search' | 'filters' | 'saved' | 'stats'>('search');
  const [isCompactView, setIsCompactView] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);

  // تنفيذ البحث عند تحميل الصفحة
  useEffect(() => {
    if (currentOptions.query || Object.keys(currentOptions.filters).length > 0) {
      performSearch();
    }
  }, []);

  // إعداد التحديث التلقائي
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (autoRefresh) {
      interval = setInterval(() => {
        performSearch();
      }, 30000); // كل 30 ثانية
    }
    
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [autoRefresh, performSearch]);

  // معالجة تغيير نوع البحث
  const handleSearchTypeChange = (type: SearchType) => {
    clearResults();
    // البحث سيحدث تلقائياً عند تغيير الفلاتر
  };

  // تصدير النتائج
  const handleExport = (format: 'csv' | 'json' | 'excel') => {
    exportResults(format);
  };

  // إحصائيات سريعة
  const quickStats = [
    {
      label: 'المنتجات',
      value: '1,234',
      change: '+5.2%',
      type: 'increase' as const,
      icon: <Eye className="h-5 w-5" />,
      color: 'blue'
    },
    {
      label: 'المقالات',
      value: '567',
      change: '+2.1%',
      type: 'increase' as const,
      icon: <BookOpen className="h-5 w-5" />,
      color: 'green'
    },
    {
      label: 'المستخدمين',
      value: '89',
      change: '-1.2%',
      type: 'decrease' as const,
      icon: <Users className="h-5 w-5" />,
      color: 'purple'
    },
    {
      label: 'الطلبات',
      value: '456',
      change: '+8.7%',
      type: 'increase' as const,
      icon: <ShoppingCart className="h-5 w-5" />,
      color: 'yellow'
    }
  ];

  const tabs = [
    { id: 'search', label: 'البحث', icon: <Search className="h-4 w-4" /> },
    { id: 'filters', label: 'الفلاتر', icon: <Filter className="h-4 w-4" /> },
    { id: 'saved', label: 'المحفوظة', icon: <Bookmark className="h-4 w-4" /> },
    { id: 'stats', label: 'الإحصائيات', icon: <BarChart3 className="h-4 w-4" /> }
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Search className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">البحث المتقدم</h1>
                  <p className="text-sm text-gray-600">
                    بحث ذكي ومتقدم في المنتجات والمقالات والمستخدمين
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                {/* التحديث التلقائي */}
                <button
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  className={cn(
                    'flex items-center space-x-2 px-3 py-2 rounded-lg text-sm transition-colors',
                    autoRefresh 
                      ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  )}
                >
                  <RefreshCw className={cn('h-4 w-4', autoRefresh && 'animate-spin')} />
                  <span>تحديث تلقائي</span>
                </button>
                
                {/* طريقة العرض */}
                <button
                  onClick={() => setIsCompactView(!isCompactView)}
                  className="flex items-center space-x-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  {isCompactView ? <LayoutGrid className="h-4 w-4" /> : <LayoutList className="h-4 w-4" />}
                  <span>{isCompactView ? 'عرض مدمج' : 'عرض مفصل'}</span>
                </button>
                
                {/* الإعدادات */}
                <button className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors">
                  <Settings className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white border-b border-gray-200">
          <div className="px-6">
            <div className="flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    'flex items-center space-x-2 px-4 py-3 border-b-2 transition-colors',
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300'
                  )}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        {!isCompactView && (
          <div className="px-6 py-4 bg-white border-b border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {quickStats.map((stat, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">{stat.label}</p>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                      <p className={cn(
                        'text-xs',
                        stat.type === 'increase' ? 'text-green-600' : 'text-red-600'
                      )}>
                        {stat.change}
                      </p>
                    </div>
                    <div className={cn(
                      'w-12 h-12 rounded-lg flex items-center justify-center',
                      `bg-${stat.color}-100 text-${stat.color}-600`
                    )}>
                      {stat.icon}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex">
          {/* Sidebar */}
          {!isCompactView && (
            <div className="w-80 bg-white border-r border-gray-200 min-h-screen">
              <div className="p-4 space-y-6">
                {/* شريط البحث */}
                <div>
                  <SearchBar 
                    className="w-full"
                    showFilters={false}
                    showSearchTypes={true}
                    autoFocus={true}
                  />
                </div>
                
                {/* Filtros */}
                {activeTab === 'filters' && (
                  <SmartFilters 
                    searchType={currentOptions.type}
                    className="w-full"
                    showSaveFilter={true}
                    showClearAll={true}
                  />
                )}
                
                {/* الفلاتر المحفوظة */}
                {activeTab === 'saved' && (
                  <SavedFilters 
                    className="w-full"
                    showCreateButton={true}
                    showActions={true}
                  />
                )}
                
                {/* إحصائيات سريعة */}
                {activeTab === 'stats' && (
                  <SearchStats 
                    className="w-full"
                    showCharts={true}
                    showRecommendations={true}
                    compact={false}
                  />
                )}
              </div>
            </div>
          )}

          {/* Main Area */}
          <div className="flex-1 p-6">
            {activeTab === 'search' && (
              <div className="space-y-6">
                {/* شريط البحث العلوي */}
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                  <SearchBar 
                    className="w-full"
                    showFilters={false}
                    showSearchTypes={true}
                    autoFocus={!currentOptions.query}
                  />
                </div>
                
                {/* النتائج */}
                <SearchResults 
                  className="w-full"
                  showViewToggle={true}
                  showSortOptions={true}
                  showActions={true}
                  showPagination={true}
                  onItemSelect={(item, action) => {
                    console.log('Item selected:', item, action);
                    // معالجة اختيار العنصر
                  }}
                  onBulkAction={(action, selectedIds) => {
                    console.log('Bulk action:', action, selectedIds);
                    // معالجة الإجراءات المجمعة
                  }}
                />
              </div>
            )}
            
            {activeTab === 'filters' && (
              <div className="space-y-6">
                {/* شريط البحث */}
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                  <SearchBar 
                    className="w-full"
                    showFilters={false}
                    showSearchTypes={false}
                  />
                </div>
                
                {/* الفلاتر */}
                <SmartFilters 
                  searchType={currentOptions.type}
                  className="w-full"
                  showSaveFilter={true}
                  showClearAll={true}
                  compact={isCompactView}
                  onFiltersChange={(filters) => {
                    console.log('Filters changed:', filters);
                    // البحث سيحدث تلقائياً عند تغيير الفلاتر
                  }}
                />
              </div>
            )}
            
            {activeTab === 'saved' && (
              <div className="space-y-6">
                {/* شريط البحث */}
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                  <SearchBar 
                    className="w-full"
                    showFilters={false}
                    showSearchTypes={false}
                  />
                </div>
                
                {/* الفلاتر المحفوظة */}
                <SavedFilters 
                  className="w-full"
                  showCreateButton={true}
                  showActions={true}
                  compact={isCompactView}
                  onSelectFilter={(filter) => {
                    console.log('Filter selected:', filter);
                    // تحميل الفلتر
                  }}
                />
              </div>
            )}
            
            {activeTab === 'stats' && (
              <div className="space-y-6">
                {/* شريط البحث */}
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                  <SearchBar 
                    className="w-full"
                    showFilters={false}
                    showSearchTypes={false}
                  />
                </div>
                
                {/* الإحصائيات */}
                <SearchStats 
                  className="w-full"
                  showCharts={true}
                  showRecommendations={true}
                  compact={isCompactView}
                  onRefresh={() => {
                    console.log('Stats refreshed');
                    performSearch();
                  }}
                  onExport={() => {
                    handleExport('json');
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Floating Action Button */}
        <div className="fixed bottom-6 left-6">
          <div className="bg-white rounded-full shadow-lg border border-gray-200 p-2">
            <div className="flex space-x-2">
              <button
                onClick={() => handleExport('json')}
                className="flex items-center justify-center w-12 h-12 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                title="تصدير JSON"
              >
                <Download className="h-6 w-6" />
              </button>
              
              <button
                onClick={() => handleExport('csv')}
                className="flex items-center justify-center w-12 h-12 text-green-600 hover:bg-green-50 rounded-full transition-colors"
                title="تصدير CSV"
              >
                <Download className="h-6 w-6" />
              </button>
              
              <button
                onClick={() => performSearch()}
                className="flex items-center justify-center w-12 h-12 text-purple-600 hover:bg-purple-50 rounded-full transition-colors"
                title="تحديث البحث"
              >
                <RefreshCw className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

// Import missing icons
const BookOpen: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);

const Users: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
  </svg>
);

const ShoppingCart: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01" />
  </svg>
);

export default AdvancedSearchPage;