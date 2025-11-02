/**
 * صفحة إدارة المقالات - Admin Articles List Page
 * عرض وتصفية وإدارة جميع المقالات
 */

import React, { useEffect, useState } from 'react';
import { 
  PlusIcon, 
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowUpDownIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  DocumentDuplicateIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { 
  ArticleSummary,
  ArticleFilters,
  SORT_OPTIONS,
  ArticleSearchParams
} from '../../../types/article';
import { useArticles, useArticleFilters } from '../../../hooks/useArticles';
import { ArticleFilters as ArticleFiltersComponent } from '../../../components/Admin/Articles/ArticleFilters';
import { BulkActions } from '../../../components/Admin/Articles/BulkActions';
import { ArticleStatsCard } from '../../../components/Admin/Articles/ArticleStatsCard';
import { useRouter } from 'next/router';
import Image from 'next/image';

interface AdminArticlesIndexProps {
  // props يمكن تمريرها
}

const AdminArticlesIndex: React.FC<AdminArticlesIndexProps> = () => {
  const router = useRouter();
  
  // State للواجهة
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedArticles, setSelectedArticles] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<'created_at' | 'updated_at' | 'published_at' | 'view_count' | 'like_count' | 'title'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // استخدام hooks المقالات
  const {
    articles,
    isLoading,
    error,
    pagination,
    searchQuery: storeSearchQuery,
    performSearch,
    clearResults,
  } = useArticles({ 
    page: currentPage, 
    per_page: 20,
    sort_by: sortBy,
    sort_order: sortOrder,
    q: searchQuery
  });

  const {
    filters,
    updateFilter,
    toggleFilter,
    resetFilters,
  } = useArticleFilters();

  // معالجة البحث
  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      await performSearch(query, filters);
    } else {
      clearResults();
    }
  };

  // معالجة اختيار المقالات المتعددة
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedArticles(articles.map(article => article.id));
    } else {
      setSelectedArticles([]);
    }
  };

  const handleSelectArticle = (articleId: number, checked: boolean) => {
    if (checked) {
      setSelectedArticles([...selectedArticles, articleId]);
    } else {
      setSelectedArticles(selectedArticles.filter(id => id !== articleId));
    }
  };

  // معالجة الفرز
  const handleSort = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // معالجة التنقل بين الصفحات
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  // معالجة الإجراءات الفردية
  const handleViewArticle = (article: ArticleSummary) => {
    router.push(`/articles/${article.slug || article.id}`);
  };

  const handleEditArticle = (article: ArticleSummary) => {
    router.push(`/admin/articles/edit/${article.id}`);
  };

  const handleDeleteArticle = (article: ArticleSummary) => {
    // سيتم تنفيذها في مودال الحذف
    console.log('حذف المقال:', article.id);
  };

  const handleDuplicateArticle = (article: ArticleSummary) => {
    // سيتم تنفيذها
    console.log('تكرار المقال:', article.id);
  };

  const handleAIGenerateArticle = (article: ArticleSummary) => {
    // سيتم تنفيذها
    console.log('توليد AI للمقال:', article.id);
  };

  // معالجة الفرز المتقدم
  const handleAdvancedSort = (newFilters: Partial<ArticleFilters>) => {
    Object.entries(newFilters).forEach(([key, value]) => {
      updateFilter(key as keyof ArticleFilters, value);
    });
  };

  // Render حالة التحميل
  if (isLoading && !articles.length) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        <span className="ml-3 text-lg text-gray-600">جاري تحميل المقالات...</span>
      </div>
    );
  }

  // Render حالة الخطأ
  if (error && !articles.length) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-red-500 text-lg mb-2">حدث خطأ في تحميل المقالات</div>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                إدارة المقالات
              </h1>
              <p className="text-gray-600">
                عرض وتصفية وإدارة جميع مقالات الموقع
              </p>
            </div>
            <button
              onClick={() => router.push('/admin/articles/new')}
              className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <PlusIcon className="w-5 h-5 ml-2" />
              مقال جديد
            </button>
          </div>

          {/* الإحصائيات السريعة */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <ArticleStatsCard
              title="إجمالي المقالات"
              value={pagination?.total || 0}
              icon="📝"
              color="blue"
            />
            <ArticleStatsCard
              title="المقالات المنشورة"
              value={pagination?.published_count || 0}
              icon="✅"
              color="green"
            />
            <ArticleStatsCard
              title="المقالات المسودة"
              value={pagination?.draft_count || 0}
              icon="📄"
              color="yellow"
            />
            <ArticleStatsCard
              title="إجمالي المشاهدات"
              value={pagination?.total_views || 0}
              icon="👁️"
              color="purple"
            />
          </div>
        </div>

        {/* شريط البحث والفلاتر */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            
            {/* البحث */}
            <div className="flex-1">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="البحث في المقالات..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* أزرار التحكم */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center px-4 py-2 rounded-lg border transition-colors ${
                  showFilters
                    ? 'bg-purple-600 text-white border-purple-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                <FunnelIcon className="w-5 h-5 ml-2" />
                فلاتر
              </button>

              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [field, order] = e.target.value.split('-');
                  setSortBy(field as typeof sortBy);
                  setSortOrder(order as typeof sortOrder);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                {SORT_OPTIONS.map(option => (
                  <React.Fragment key={option.value}>
                    <option value={`${option.value}-desc`}>
                      {option.label} (الأحدث أولاً)
                    </option>
                    <option value={`${option.value}-asc`}>
                      {option.label} (الأقدم أولاً)
                    </option>
                  </React.Fragment>
                ))}
              </select>
            </div>
          </div>

          {/* الفلاتر المتقدمة */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <ArticleFiltersComponent
                filters={filters}
                onFilterChange={updateFilter}
                onReset={resetFilters}
              />
            </div>
          )}
        </div>

        {/* الإجراءات المتعددة */}
        {selectedArticles.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">
                تم اختيار {selectedArticles.length} مقال
              </span>
              <BulkActions
                selectedArticles={selectedArticles}
                onActionComplete={() => {
                  setSelectedArticles([]);
                  // إعادة تحميل البيانات
                }}
              />
            </div>
          </div>
        )}

        {/* جدول المقالات */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={selectedArticles.length === articles.length && articles.length > 0}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                    />
                  </th>
                  
                  {/* صورة المقال */}
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الصورة
                  </th>
                  
                  {/* العنوان والمؤلف */}
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <button
                      onClick={() => handleSort('title')}
                      className="flex items-center hover:text-gray-700"
                    >
                      العنوان والمؤلف
                      <ArrowUpDownIcon className="w-4 h-4 mr-1" />
                    </button>
                  </th>
                  
                  {/* الفئة */}
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الفئة
                  </th>
                  
                  {/* الحالة */}
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الحالة
                  </th>
                  
                  {/* الإحصائيات */}
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <button
                      onClick={() => handleSort('view_count')}
                      className="flex items-center hover:text-gray-700"
                    >
                      الإحصائيات
                      <ArrowUpDownIcon className="w-4 h-4 mr-1" />
                    </button>
                  </th>
                  
                  {/* التاريخ */}
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <button
                      onClick={() => handleSort('created_at')}
                      className="flex items-center hover:text-gray-700"
                    >
                      التاريخ
                      <ArrowUpDownIcon className="w-4 h-4 mr-1" />
                    </button>
                  </th>
                  
                  {/* الإجراءات */}
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              
              <tbody className="bg-white divide-y divide-gray-200">
                {articles.map((article) => (
                  <tr key={article.id} className="hover:bg-gray-50">
                    
                    {/* تحديد المقال */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedArticles.includes(article.id)}
                        onChange={(e) => handleSelectArticle(article.id, e.target.checked)}
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                      />
                    </td>
                    
                    {/* صورة المقال */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex-shrink-0 h-16 w-16">
                        {article.featured_image ? (
                          <Image
                            src={article.featured_image}
                            alt={article.title}
                            width={64}
                            height={64}
                            className="rounded-lg object-cover"
                          />
                        ) : (
                          <div className="h-16 w-16 bg-gray-200 rounded-lg flex items-center justify-center">
                            <span className="text-gray-400 text-xs">📝</span>
                          </div>
                        )}
                      </div>
                    </td>
                    
                    {/* العنوان والمؤلف */}
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <div className="text-sm font-medium text-gray-900 mb-1">
                          {article.title}
                        </div>
                        <div className="text-sm text-gray-500">
                          بواسطة: {article.author_name}
                        </div>
                        {article.ai_reading_time && (
                          <div className="text-xs text-purple-600 mt-1">
                            🤖 وقت القراءة: {article.ai_reading_time} دقيقة
                          </div>
                        )}
                      </div>
                    </td>
                    
                    {/* الفئة */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {article.category_name ? (
                        <span className="inline-flex px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                          {article.category_name}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-400">غير محدد</span>
                      )}
                    </td>
                    
                    {/* الحالة */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          article.status === 'published'
                            ? 'bg-green-100 text-green-800'
                            : article.status === 'draft'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {article.status === 'published' && 'منشور'}
                          {article.status === 'draft' && 'مسودة'}
                          {article.status === 'archived' && 'مؤرشف'}
                        </span>
                        
                        {article.is_featured && (
                          <span className="inline-flex px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded-full">
                            ⭐ مميز
                          </span>
                        )}
                        
                        {article.ai_generated_tags && article.ai_generated_tags.length > 0 && (
                          <span className="inline-flex px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded-full">
                            🤖 ذكي
                          </span>
                        )}
                      </div>
                    </td>
                    
                    {/* الإحصائيات */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col text-sm text-gray-600">
                        <div className="flex items-center mb-1">
                          <span className="text-xs text-gray-500 ml-1">👁️</span>
                          {article.view_count.toLocaleString()}
                        </div>
                        <div className="flex items-center mb-1">
                          <span className="text-xs text-gray-500 ml-1">❤️</span>
                          {article.like_count.toLocaleString()}
                        </div>
                        <div className="flex items-center">
                          <span className="text-xs text-gray-500 ml-1">💬</span>
                          {article.comment_count.toLocaleString()}
                        </div>
                      </div>
                    </td>
                    
                    {/* التاريخ */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>
                        <div className="font-medium">
                          {new Date(article.created_at).toLocaleDateString('ar-SA')}
                        </div>
                        {article.published_at && (
                          <div className="text-xs text-gray-400 mt-1">
                            نُشر: {new Date(article.published_at).toLocaleDateString('ar-SA')}
                          </div>
                        )}
                      </div>
                    </td>
                    
                    {/* الإجراءات */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewArticle(article)}
                          className="text-blue-600 hover:text-blue-900 p-1 rounded"
                          title="عرض المقال"
                        >
                          <EyeIcon className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => handleEditArticle(article)}
                          className="text-green-600 hover:text-green-900 p-1 rounded"
                          title="تعديل المقال"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => handleDuplicateArticle(article)}
                          className="text-purple-600 hover:text-purple-900 p-1 rounded"
                          title="تكرار المقال"
                        >
                          <DocumentDuplicateIcon className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => handleAIGenerateArticle(article)}
                          className="text-yellow-600 hover:text-yellow-900 p-1 rounded"
                          title="توليد محتوى ذكي"
                        >
                          <SparklesIcon className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => handleDeleteArticle(article)}
                          className="text-red-600 hover:text-red-900 p-1 rounded"
                          title="حذف المقال"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination && pagination.total_pages > 1 && (
            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                  disabled={currentPage <= 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  السابق
                </button>
                <button
                  onClick={() => handlePageChange(Math.min(pagination.total_pages, currentPage + 1))}
                  disabled={currentPage >= pagination.total_pages}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  التالي
                </button>
              </div>
              
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    عرض{' '}
                    <span className="font-medium">{(currentPage - 1) * 20 + 1}</span>{' '}
                    إلى{' '}
                    <span className="font-medium">
                      {Math.min(currentPage * 20, pagination.total)}
                    </span>{' '}
                    من أصل{' '}
                    <span className="font-medium">{pagination.total}</span> مقال
                  </p>
                </div>
                
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <button
                      onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                      disabled={currentPage <= 1}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                    >
                      السابق
                    </button>
                    
                    {/* أرقام الصفحات */}
                    {Array.from({ length: Math.min(5, pagination.total_pages) }, (_, i) => {
                      let pageNumber;
                      if (pagination.total_pages <= 5) {
                        pageNumber = i + 1;
                      } else if (currentPage <= 3) {
                        pageNumber = i + 1;
                      } else if (currentPage >= pagination.total_pages - 2) {
                        pageNumber = pagination.total_pages - 4 + i;
                      } else {
                        pageNumber = currentPage - 2 + i;
                      }
                      
                      return (
                        <button
                          key={pageNumber}
                          onClick={() => handlePageChange(pageNumber)}
                          className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                            currentPage === pageNumber
                              ? 'z-10 bg-purple-50 border-purple-500 text-purple-600'
                              : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          {pageNumber}
                        </button>
                      );
                    })}
                    
                    <button
                      onClick={() => handlePageChange(Math.min(pagination.total_pages, currentPage + 1))}
                      disabled={currentPage >= pagination.total_pages}
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                    >
                      التالي
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* رسالة عدم وجود مقالات */}
        {articles.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-lg mb-4">📝</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد مقالات</h3>
            <p className="text-gray-500 mb-6">ابدأ بإنشاء مقالك الأول</p>
            <button
              onClick={() => router.push('/admin/articles/new')}
              className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <PlusIcon className="w-5 h-5 ml-2" />
              إنشاء مقال جديد
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminArticlesIndex;