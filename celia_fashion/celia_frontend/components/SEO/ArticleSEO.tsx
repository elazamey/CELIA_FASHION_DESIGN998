/**
 * CELIA Fashion - Article SEO Component
 * مكون SEO مخصص لصفحات المقالات
 */

'use client';

import { useEffect } from 'react';
import { useSEO } from '@/components/SEO/SEOMeta';
import { ArticleSEOData, socialMetaGenerator } from '@/lib/seo/social-meta';

interface ArticleSEOProps {
  article: ArticleSEOData;
  className?: string;
}

export function ArticleSEO({ article, className = '' }: ArticleSEOProps) {
  const { 
    generateArticleMeta, 
    updateMeta, 
    updateCanonical, 
    addStructuredData 
  } = useSEO();

  useEffect(() => {
    // توليد Meta Tags للمقال
    const meta = generateArticleMeta(article);
    updateMeta(meta);

    // تحديث الرابط الأساسي
    updateCanonical(`${process.env.NEXT_PUBLIC_BASE_URL || 'https://celia-fashion.com'}/articles/${article.id}`);

    // إضافة Structured Data للمقال
    if (meta.jsonLd) {
      addStructuredData(meta.jsonLd);
    }
  }, [article, generateArticleMeta, updateMeta, updateCanonical, addStructuredData]);

  return (
    <div className={`article-seo ${className}`}>
      {/* هذا المكون لا يعرض أي محتوى مرئي */}
      {/* Meta tags تُدار من خلال Hook useSEO */}
    </div>
  );
}

/**
 * مكون لمشاركة المقال على وسائل التواصل الاجتماعي
 */
interface ArticleSocialShareProps {
  article: ArticleSEOData;
  className?: string;
}

export function ArticleSocialShare({ article, className = '' }: ArticleSocialShareProps) {
  const articleUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'https://celia-fashion.com'}/articles/${article.id}`;
  const shareTitle = `اقرأ: ${article.title}`;
  const shareDescription = `${article.excerpt} - مقال مميز من ${article.author}`;

  const shareMeta = socialMetaGenerator.generateSocialShareMeta(
    articleUrl,
    shareTitle,
    shareDescription,
    article.featuredImage,
    'article'
  );

  return (
    <div className={`article-social-share ${className}`}>
      {/* يمكن إضافة أزرار مشاركة مخصصة هنا */}
      {/* أو استخدام مكون SocialShare العام */}
    </div>
  );
}

/**
 * مكون عرض بيانات SEO المقال
 */
interface ArticleSEOInfoProps {
  article: ArticleSEOData;
  className?: string;
}

export function ArticleSEOInfo({ article, className = '' }: ArticleSEOInfoProps) {
  const {
    title,
    excerpt,
    content,
    author,
    publishedAt,
    updatedAt,
    category,
    tags,
    readingTime,
    featuredImage,
    views,
    likes,
    language
  } = article;

  // حساب عدد الكلمات
  const wordCount = content.split(/\s+/).length;
  
  // تنسيق التواريخ
  const publishedDate = new Date(publishedAt).toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const updatedDate = updatedAt ? new Date(updatedAt).toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }) : null;

  // تحديد مستوى قراءة المقال
  const getReadingLevel = (time: number) => {
    if (time < 3) return { level: 'سهل', color: 'text-green-600' };
    if (time < 7) return { level: 'متوسط', color: 'text-yellow-600' };
    return { level: 'متقدم', color: 'text-red-600' };
  };

  const readingLevel = getReadingLevel(readingTime);

  return (
    <div className={`article-seo-info ${className}`}>
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 border border-blue-200">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          معلومات SEO للمقال
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          {/* معلومات المقال الأساسية */}
          <div className="space-y-3">
            <div className="bg-white p-3 rounded-lg border border-blue-100">
              <h4 className="font-semibold text-gray-700 mb-2">العنوان والوصف</h4>
              <div className="space-y-2">
                <div>
                  <span className="text-gray-600 block text-xs">العنوان:</span>
                  <span className="font-medium text-sm">{title}</span>
                </div>
                <div>
                  <span className="text-gray-600 block text-xs">الملخص:</span>
                  <span className="text-gray-800 text-sm">{excerpt}</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-3 rounded-lg border border-blue-100">
              <h4 className="font-semibold text-gray-700 mb-2">معلومات الكاتب</h4>
              <div className="flex items-center gap-3">
                {author.avatar ? (
                  <img 
                    src={author.avatar} 
                    alt={author.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-blue-600 font-semibold">
                      {author.name.charAt(0)}
                    </span>
                  </div>
                )}
                <div>
                  <div className="font-medium">{author.name}</div>
                  {author.bio && (
                    <div className="text-gray-600 text-xs">{author.bio}</div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* معلومات النشر والإحصائيات */}
          <div className="space-y-3">
            <div className="bg-white p-3 rounded-lg border border-blue-100">
              <h4 className="font-semibold text-gray-700 mb-2">معلومات النشر</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">تاريخ النشر:</span>
                  <span className="font-medium">{publishedDate}</span>
                </div>
                {updatedDate && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">تاريخ التحديث:</span>
                    <span className="font-medium">{updatedDate}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">الفئة:</span>
                  <span className="font-medium bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                    {category}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">اللغة:</span>
                  <span className="font-medium">{language === 'ar' ? 'العربية' : language}</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-3 rounded-lg border border-blue-100">
              <h4 className="font-semibold text-gray-700 mb-2">إحصائيات القراءة</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">وقت القراءة:</span>
                  <span className="font-medium">{readingTime} دقيقة</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">مستوى الصعوبة:</span>
                  <span className={`font-medium ${readingLevel.color}`}>
                    {readingLevel.level}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">عدد الكلمات:</span>
                  <span className="font-medium">{wordCount.toLocaleString()} كلمة</span>
                </div>
                {views && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">المشاهدات:</span>
                    <span className="font-medium">{views.toLocaleString()}</span>
                  </div>
                )}
                {likes !== undefined && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">الإعجابات:</span>
                    <span className="font-medium">{likes.toLocaleString()}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* الكلمات المفتاحية */}
        {tags && tags.length > 0 && (
          <div className="mt-6 pt-4 border-t border-blue-200">
            <h4 className="font-semibold text-gray-700 mb-3">الكلمات المفتاحية:</h4>
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <span 
                  key={tag}
                  className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium hover:bg-blue-200 cursor-pointer transition-colors"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* الصورة المميزة */}
        {featuredImage && (
          <div className="mt-6 pt-4 border-t border-blue-200">
            <h4 className="font-semibold text-gray-700 mb-3">الصورة المميزة:</h4>
            <div className="relative">
              <img 
                src={featuredImage} 
                alt={title}
                className="w-full max-w-md h-48 object-cover rounded-lg border border-blue-200"
              />
              <div className="absolute bottom-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
                1200 × 630
              </div>
            </div>
          </div>
        )}

        {/* معلومات SEO المتقدمة */}
        <div className="mt-6 pt-4 border-t border-blue-200">
          <h4 className="font-semibold text-gray-700 mb-3">معلومات SEO المتقدمة:</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="bg-green-50 p-2 rounded border border-green-200">
              <div className="font-medium text-green-800">العنوان</div>
              <div className="text-green-600">
                {title.length <= 60 ? '✓ مناسب' : `⚠ ${title.length} حرف`}
              </div>
            </div>
            <div className="bg-green-50 p-2 rounded border border-green-200">
              <div className="font-medium text-green-800">الوصف</div>
              <div className="text-green-600">
                {excerpt.length <= 160 ? '✓ مناسب' : `⚠ ${excerpt.length} حرف`}
              </div>
            </div>
            <div className="bg-green-50 p-2 rounded border border-green-200">
              <div className="font-medium text-green-800">الكلمات المفتاحية</div>
              <div className="text-green-600">
                {tags.length <= 10 ? '✓ مناسب' : `⚠ ${tags.length} كلمة`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}