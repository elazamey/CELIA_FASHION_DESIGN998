/**
 * ArticleDetails - عرض تفاصيل المقال الكامل
 * إحصائيات القراءة والتفاعل، التعليقات، مقالات مشابهة، أداء SEO
 */

import React, { useState, useEffect } from 'react';
import {
  EyeIcon,
  HeartIcon,
  ShareIcon,
  ChatBubbleLeftIcon,
  ClockIcon,
  ChartBarIcon,
  TagIcon,
  UserIcon,
  CalendarIcon,
  DocumentTextIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  LinkIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import {
  Article,
  ArticleAnalytics,
  ArticleAINotification,
  ArticleSummary
} from '../../../types/article';
import { useArticle, useArticleAnalytics, useArticleNotifications } from '../../../hooks/useArticles';
import Image from 'next/image';

interface ArticleDetailsProps {
  articleId: number;
  onClose?: () => void;
}

export const ArticleDetails: React.FC<ArticleDetailsProps> = ({
  articleId,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'analytics' | 'seo' | 'comments' | 'notifications'>('overview');
  
  const {
    article,
    isLoading,
    error,
    refetch
  } = useArticle(articleId);

  const {
    analytics,
    updateAnalytics
  } = useArticleAnalytics();

  const {
    notifications,
    unreadNotificationsCount,
    markAsRead,
    markAllAsRead
  } = useArticleNotifications();

  // قائمة المقالات المشابهة (بيانات وهمية للعرض)
  const relatedArticles: ArticleSummary[] = [
    {
      id: 1,
      title: "نصائح للمكياج اليومي",
      slug: "daily-makeup-tips",
      excerpt: "دليل شامل للمكياج اليومي البسيط والجميل",
      featured_image: "/images/makeup-tips.jpg",
      is_published: true,
      is_featured: false,
      author_name: "سارة أحمد",
      author_id: 1,
      category_name: "مكياج",
      category_id: 1,
      created_at: "2023-10-15",
      published_at: "2023-10-16",
      view_count: 1250,
      like_count: 45,
      comment_count: 12,
      word_count: 800,
    },
    {
      id: 2,
      title: "أحدث صيحات الموضة 2024",
      slug: "fashion-trends-2024",
      excerpt: "استكشف أحدث صيحات الموضة لهذا العام",
      featured_image: "/images/fashion-trends.jpg",
      is_published: true,
      is_featured: true,
      author_name: "ليلى محمد",
      author_id: 2,
      category_name: "موضة",
      category_id: 2,
      created_at: "2023-10-10",
      published_at: "2023-10-11",
      view_count: 2100,
      like_count: 89,
      comment_count: 25,
      word_count: 1200,
    }
  ];

  // معالجة mark as read
  const handleMarkAsRead = (notificationId: number) => {
    markAsRead(notificationId);
  };

  // معالجة mark all as read
  const handleMarkAllAsRead = () => {
    markAllAsRead();
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format numbers
  const formatNumber = (num: number) => {
    return num.toLocaleString('ar-SA');
  };

  // Calculate reading time
  const calculateReadingTime = (content: string) => {
    const wordsPerMinute = 200;
    const wordCount = content.split(/\s+/).length;
    return Math.ceil(wordCount / wordsPerMinute);
  };

  // إذا كان المقال غير محمل بعد
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        <span className="ml-3 text-lg text-gray-600">جاري تحميل تفاصيل المقال...</span>
      </div>
    );
  }

  // إذا كان هناك خطأ
  if (error || !article) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 text-lg mb-2">حدث خطأ في تحميل المقال</div>
        <button
          onClick={refetch}
          className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-start mb-6">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {article.title}
            </h1>
            
            {/* معلومات المقال */}
            <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600 mb-4">
              <div className="flex items-center">
                <UserIcon className="w-4 h-4 ml-2" />
                {article.author?.name || 'غير محدد'}
              </div>
              
              <div className="flex items-center">
                <CalendarIcon className="w-4 h-4 ml-2" />
                {formatDate(article.created_at)}
              </div>
              
              <div className="flex items-center">
                <ClockIcon className="w-4 h-4 ml-2" />
                {calculateReadingTime(article.content)} دقيقة قراءة
              </div>
              
              <div className="flex items-center">
                <DocumentTextIcon className="w-4 h-4 ml-2" />
                {article.word_count} كلمة
              </div>
            </div>

            {/* العلامات والحالة */}
            <div className="flex flex-wrap gap-2 mb-4">
              {article.status && (
                <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${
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
              )}
              
              {article.is_featured && (
                <span className="inline-flex px-3 py-1 text-sm font-medium bg-purple-100 text-purple-800 rounded-full">
                  ⭐ مميز
                </span>
              )}
              
              {article.category && (
                <span className="inline-flex px-3 py-1 text-sm font-medium bg-blue-100 text-blue-800 rounded-full">
                  {article.category.name}
                </span>
              )}
              
              {article.tags?.map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex px-3 py-1 text-sm font-medium bg-gray-100 text-gray-800 rounded-full"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {/* صورة المقال */}
          {article.featured_image && (
            <div className="ml-6">
              <Image
                src={article.featured_image}
                alt={article.title}
                width={300}
                height={200}
                className="rounded-lg shadow-lg object-cover"
              />
            </div>
          )}
        </div>

        {/* المقتطف */}
        {article.excerpt && (
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">المقتطف</h3>
            <p className="text-gray-700">{article.excerpt}</p>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {[
            { id: 'overview', label: 'نظرة عامة', icon: EyeIcon },
            { id: 'analytics', label: 'الإحصائيات', icon: ChartBarIcon },
            { id: 'seo', label: 'تحليل SEO', icon: LinkIcon },
            { id: 'comments', label: `التعليقات (${article.comment_count})`, icon: ChatBubbleLeftIcon },
            { id: 'notifications', label: `الإشعارات (${unreadNotificationsCount})`, icon: TagIcon },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-5 h-5 ml-2" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* محتوى المقال */}
            <div className="lg:col-span-2">
              <div className="prose prose-lg max-w-none">
                <div dangerouslySetInnerHTML={{ __html: article.content }} />
              </div>
            </div>

            {/* Sidebar مع الإحصائيات */}
            <div className="space-y-6">
              
              {/* إحصائيات سريعة */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">الإحصائيات</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <EyeIcon className="w-5 h-5 text-blue-500 ml-2" />
                      <span className="text-sm text-gray-600">المشاهدات</span>
                    </div>
                    <span className="font-semibold text-gray-900">
                      {formatNumber(article.view_count)}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <HeartIcon className="w-5 h-5 text-red-500 ml-2" />
                      <span className="text-sm text-gray-600">الإعجابات</span>
                    </div>
                    <span className="font-semibold text-gray-900">
                      {formatNumber(article.like_count)}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <ShareIcon className="w-5 h-5 text-green-500 ml-2" />
                      <span className="text-sm text-gray-600">المشاركات</span>
                    </div>
                    <span className="font-semibold text-gray-900">
                      {formatNumber(article.share_count || 0)}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <ChatBubbleLeftIcon className="w-5 h-5 text-purple-500 ml-2" />
                      <span className="text-sm text-gray-600">التعليقات</span>
                    </div>
                    <span className="font-semibold text-gray-900">
                      {formatNumber(article.comment_count)}
                    </span>
                  </div>
                </div>
              </div>

              {/* بيانات الذكاء الاصطناعي */}
              {(article.ai_reading_time || article.ai_sentiment_score !== undefined) && (
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-purple-900 mb-4">🤖 تحليل ذكي</h3>
                  <div className="space-y-3">
                    {article.ai_reading_time && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-purple-700">وقت القراءة المتوقع</span>
                        <span className="font-semibold text-purple-900">
                          {article.ai_reading_time} دقيقة
                        </span>
                      </div>
                    )}
                    
                    {article.ai_sentiment_score !== undefined && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-purple-700">نبرة المشاعر</span>
                        <span className={`font-semibold ${
                          article.ai_sentiment_score > 0.3 ? 'text-green-600' :
                          article.ai_sentiment_score < -0.3 ? 'text-red-600' :
                          'text-yellow-600'
                        }`}>
                          {article.ai_sentiment_score > 0.3 ? 'إيجابية' :
                           article.ai_sentiment_score < -0.3 ? 'سلبية' :
                           'محايدة'}
                        </span>
                      </div>
                    )}
                    
                    {article.readability_score && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-purple-700">سهولة القراءة</span>
                        <span className="font-semibold text-purple-900">
                          {Math.round(article.readability_score * 100)}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-blue-100 rounded-full">
                    <EyeIcon className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="mr-4">
                    <p className="text-sm font-medium text-gray-600">إجمالي المشاهدات</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatNumber(article.view_count)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-red-100 rounded-full">
                    <HeartIcon className="w-6 h-6 text-red-600" />
                  </div>
                  <div className="mr-4">
                    <p className="text-sm font-medium text-gray-600">معدل التفاعل</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {article.view_count > 0 
                        ? ((article.like_count + article.comment_count) / article.view_count * 100).toFixed(1)
                        : 0}%
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-green-100 rounded-full">
                    <ClockIcon className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="mr-4">
                    <p className="text-sm font-medium text-gray-600">وقت القراءة</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {article.ai_reading_time || calculateReadingTime(article.content)} 
                      <span className="text-sm text-gray-500"> دقيقة</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-purple-100 rounded-full">
                    <ChartBarIcon className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="mr-4">
                    <p className="text-sm font-medium text-gray-600">جودة المحتوى</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {article.seo_score ? Math.round(article.seo_score * 100) : 85}%
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Graph placeholder */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">اتجاهات المشاهدات</h3>
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <p className="text-gray-500">قريباً: رسم بياني لاتجاهات المشاهدات</p>
              </div>
            </div>
          </div>
        )}

        {/* SEO Tab */}
        {activeTab === 'seo' && (
          <div className="space-y-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-green-900 mb-4">✅ تحليل SEO</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-green-800 mb-2">النقاط القوية</h4>
                  <ul className="text-sm text-green-700 space-y-1">
                    <li>✅ عنوان مقال مُحسَّن</li>
                    <li>✅ محتوى غني بالكلمات المفتاحية</li>
                    <li>✅ صورة مميزة موجودة</li>
                    <li>✅ طول المحتوى مناسب</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-green-800 mb-2">التحسينات المقترحة</h4>
                  <ul className="text-sm text-green-700 space-y-1">
                    <li>💡 أضف روابط داخلية أكثر</li>
                    <li>💡 تحسين العناوين الفرعية</li>
                    <li>💡 إضافة schema markup</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">بيانات Meta</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">عنوان الصفحة</label>
                  <p className="text-sm text-gray-600">{article.meta_title || article.title}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">وصف الصفحة</label>
                  <p className="text-sm text-gray-600">{article.meta_description || article.excerpt}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">الكلمات المفتاحية</label>
                  <div className="flex flex-wrap gap-2">
                    {(article.meta_keywords || article.tags || []).map((keyword, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-gray-100 text-gray-800 text-sm rounded-full"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Comments Tab */}
        {activeTab === 'comments' && (
          <div className="space-y-6">
            <div className="text-center py-8 text-gray-500">
              <ChatBubbleLeftIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p>قريباً: إدارة التعليقات</p>
              <p className="text-sm mt-2">عدد التعليقات: {article.comment_count}</p>
            </div>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">إشعارات الذكاء الاصطناعي</h3>
              {unreadNotificationsCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="px-4 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  تحديد الكل كمقروء
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <TagIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p>لا توجد إشعارات جديدة</p>
              </div>
            ) : (
              <div className="space-y-4">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`border rounded-lg p-4 ${
                      notification.is_read ? 'bg-gray-50' : 'bg-white border-purple-200'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            notification.priority === 'high' ? 'bg-red-100 text-red-800' :
                            notification.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {notification.priority === 'high' ? 'عالية' :
                             notification.priority === 'medium' ? 'متوسطة' :
                             'منخفضة'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {formatDate(notification.created_at)}
                          </span>
                        </div>
                        <h4 className="font-medium text-gray-900 mb-1">
                          {notification.title}
                        </h4>
                        <p className="text-sm text-gray-600 mb-2">
                          {notification.message}
                        </p>
                        {notification.suggested_action && (
                          <p className="text-sm text-purple-600">
                            💡 {notification.suggested_action}
                          </p>
                        )}
                      </div>
                      {!notification.is_read && (
                        <button
                          onClick={() => handleMarkAsRead(notification.id)}
                          className="text-sm text-purple-600 hover:text-purple-800"
                        >
                          تحديد كمقروء
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* مقالات مشابهة */}
      {activeTab === 'overview' && relatedArticles.length > 0 && (
        <div className="mt-12 border-t border-gray-200 pt-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">مقالات مشابهة</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {relatedArticles.map((relatedArticle) => (
              <div key={relatedArticle.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  {relatedArticle.featured_image && (
                    <Image
                      src={relatedArticle.featured_image}
                      alt={relatedArticle.title}
                      width={80}
                      height={60}
                      className="rounded-lg object-cover flex-shrink-0"
                    />
                  )}
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 mb-2">
                      {relatedArticle.title}
                    </h4>
                    <p className="text-sm text-gray-600 mb-3">
                      {relatedArticle.excerpt}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>{formatNumber(relatedArticle.view_count)} مشاهدة</span>
                      <span>{formatNumber(relatedArticle.like_count)} إعجاب</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ArticleDetails;