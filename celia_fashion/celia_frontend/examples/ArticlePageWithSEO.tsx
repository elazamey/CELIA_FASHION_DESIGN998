/**
 * CELIA Fashion - صفحة المقال مع نظام SEO متكامل
 * مثال عملي لاستخدام Open Graph و Twitter Cards للمقالات
 */

'use client';

import { useState } from 'react';
import Image from 'next/image';
import { 
  AdvancedSEO, 
  OptimizedImage, 
  seoUtils,
  SEOAnalyzer 
} from '@/components/SEO';
import { SocialShare } from '@/components/SEO/SEOMeta';

// بيانات مقال تجريبية
const sampleArticle: ArticleSEOData = {
  id: 'ai-trends-fashion-2024',
  title: 'اتجاهات الذكاء الاصطناعي في عالم الموضة: كيف تغير التكنولوجيا مستقبل الأزياء؟',
  description: 'اكتشف كيف يؤثر الذكاء الاصطناعي على صناعة الموضة من التصميم إلى الإنتاج، وما هي الابتكارات الثورية التي ستغير مستقبل الأزياء.',
  content: `
# اتجاهات الذكاء الاصطناعي في عالم الموضة

يشهد عالم الموضة ثورة حقيقية مع دخول تقنيات الذكاء الاصطناعي إلى مختلف مراحل الصناعة. من التصميم إلى الإنتاج، من التسويق إلى تجربة العملاء، تغير هذه التقنيات جذرياً كيف نفكر في الأزياء والأناقة.

## الذكاء الاصطناعي في التصميم

أصبحت خوارزميات التعلم الآلي قادرة على تحليل اتجاهات الموضة والتنبؤ بالتصاميم القادمة. تساعد هذه التقنيات المصممين على:

- **تحليل البيانات التاريخية**: فهم الأنماط والاتجاهات السابقة
- **التنبؤ بالاتجاهات**: توقع ما سيكون مطلوباً في المواسم القادمة
- **إنشاء التصاميم**: مساعدة المصممين في ابتكار تصاميم جديدة

## التخصيص الشخصي

من أهم التطبيقات المثيرة للاهتمام للذكاء الاصطناعي في الموضة هو التخصيص الشخصي. تستخدم العلامات التجارية هذه التقنية لتقديم:

- توصيات منتجات مخصصة لكل عميل
- تصاميم فريدة حسب الأذواق الشخصية
- قياس دقيق للأحجام والأبعاد

## الاستدامة والمسؤولية

يلعب الذكاء الاصطناعي دوراً مهماً في جعل صناعة الموضة أكثر استدامة:

- تقليل الهدر في الإنتاج
- تحسين استخدام الموارد الطبيعية
- تطوير مواد صديقة للبيئة

## مستقبل الموضة

مع استمرار تطور هذه التقنيات، نتوقع أن نشهد:

- متاجر افتراضية تتيح تجربة تسوق غامرة
- أزياء قابلة للتكيف مع تغيرات الطقس
- ملابس ذكية تتصل بالهواتف الذكية

## الخلاصة

الذكاء الاصطناعي ليس مجرد اتجاه عابر، بل هو مستقبل صناعة الموضة. الشركات التي تتبنى هذه التقنيات اليوم ستكون في المقدمة غداً، مما يجعلها أكثر قدرة على تلبية احتياجات العملاء والحفاظ على البيئة.
  `,
  excerpt: 'اكتشف كيف يؤثر الذكاء الاصطناعي على صناعة الموضة من التصميم إلى الإنتاج، وما هي الابتكارات الثورية التي ستغير مستقبل الأزياء.',
  author: {
    name: 'فاطمة أحمد',
    avatar: '/images/authors/fatima-ahmed.jpg',
    bio: 'خبيرة في تقنيات الموضة والذكاء الاصطناعي'
  },
  publishedAt: '2024-10-30T10:00:00Z',
  updatedAt: '2024-10-31T08:30:00Z',
  category: 'تقنيات الموضة',
  tags: ['ذكاء اصطناعي', 'موضة', 'تقنية', 'استدامة', 'ابتكار', 'مستقبل الأزياء'],
  readingTime: 8,
  featuredImage: '/images/articles/ai-fashion-trends.jpg',
  images: [
    '/images/articles/ai-fashion-hero.jpg',
    '/images/articles/ai-design-process.jpg',
    '/images/articles/sustainable-fashion.jpg'
  ],
  views: 15420,
  likes: 342,
  language: 'ar'
};

export default function ArticlePageWithSEO() {
  const [activeSection, setActiveSection] = useState('');

  // تحليل SEO للمحتوى
  const seoAnalysis = seoUtils.evaluateSEO(
    sampleArticle.title,
    sampleArticle.description,
    sampleArticle.content,
    sampleArticle.tags
  );

  // استخراج العناوين من المحتوى
  const headings = sampleArticle.content
    .split('\n')
    .filter(line => line.startsWith('#'))
    .map(line => {
      const level = line.match(/^#+/)?.[0].length || 1;
      const text = line.replace(/^#+\s*/, '');
      const id = text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
      return { level, text, id };
    });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* نظام SEO المتقدم */}
      <AdvancedSEO
        type="article"
        data={sampleArticle}
        showInfo={true}
        showShareButtons={true}
        customMeta={{
          // إعدادات مخصصة إضافية
          articlePublishedTime: sampleArticle.publishedAt,
          articleModifiedTime: sampleArticle.updatedAt || sampleArticle.publishedAt,
          articleAuthor: sampleArticle.author.name,
          articleSection: sampleArticle.category,
          articleTags: sampleArticle.tags.join(', '),
          author: sampleArticle.author.name,
          keywords: sampleArticle.tags.join(', ')
        }}
      />

      {/* رأس المقال */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-6">
          <nav className="text-sm text-gray-600">
            <span>الرئيسية</span> {'> '}
            <span>المقالات</span> {'> '}
            <span>{sampleArticle.category}</span> {'> '}
            <span className="text-gray-900 font-medium truncate">
              {sampleArticle.title}
            </span>
          </nav>
        </div>
      </div>

      {/* مقال كامل */}
      <article className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* المحتوى الرئيسي */}
          <div className="lg:col-span-3">
            {/* رأس المقال */}
            <header className="mb-8">
              {/* الصورة المميزة */}
              <div className="relative h-96 mb-6 rounded-lg overflow-hidden">
                <Image
                  src={sampleArticle.featuredImage || sampleArticle.images[0]}
                  alt={sampleArticle.title}
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-6 left-6 text-white">
                  <span className="inline-block bg-purple-600 px-3 py-1 rounded-full text-sm font-medium mb-2">
                    {sampleArticle.category}
                  </span>
                </div>
              </div>

              {/* العنوان */}
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-4">
                {sampleArticle.title}
              </h1>

              {/* الوصف */}
              <p className="text-xl text-gray-700 leading-relaxed mb-6">
                {sampleArticle.description}
              </p>

              {/* معلومات المقال */}
              <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600">
                {/* الكاتب */}
                <div className="flex items-center gap-3">
                  {sampleArticle.author.avatar ? (
                    <Image
                      src={sampleArticle.author.avatar}
                      alt={sampleArticle.author.name}
                      width={48}
                      height={48}
                      className="rounded-full"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                      <span className="text-purple-600 font-semibold text-lg">
                        {sampleArticle.author.name.charAt(0)}
                      </span>
                    </div>
                  )}
                  <div>
                    <div className="font-medium text-gray-900">
                      {sampleArticle.author.name}
                    </div>
                    {sampleArticle.author.bio && (
                      <div className="text-gray-600 text-xs">
                        {sampleArticle.author.bio}
                      </div>
                    )}
                  </div>
                </div>

                {/* تاريخ النشر */}
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                  </svg>
                  <span>
                    {new Date(sampleArticle.publishedAt).toLocaleDateString('ar-EG', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>

                {/* وقت القراءة */}
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                  <span>{sampleArticle.readingTime} دقائق قراءة</span>
                </div>

                {/* المشاهدات */}
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                  </svg>
                  <span>{sampleArticle.views?.toLocaleString()} مشاهدة</span>
                </div>

                {/* الإعجابات */}
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                  </svg>
                  <span>{sampleArticle.likes} إعجاب</span>
                </div>
              </div>
            </header>

            {/* محتوى المقال */}
            <div className="prose prose-lg max-w-none">
              {/* معالجة المحتوى وإنشاء HTML ديناميكي */}
              <div 
                className="article-content"
                dangerouslySetInnerHTML={{ 
                  __html: sampleArticle.content
                    .split('\n')
                    .map(line => {
                      if (line.startsWith('## ')) {
                        return `<h2 class="text-2xl font-bold text-gray-900 mt-8 mb-4">${line.substring(3)}</h2>`;
                      }
                      if (line.startsWith('# ')) {
                        return `<h1 class="text-3xl font-bold text-gray-900 mt-6 mb-6">${line.substring(2)}</h1>`;
                      }
                      if (line.startsWith('- ')) {
                        return `<li class="mb-2">${line.substring(2)}</li>`;
                      }
                      if (line.trim()) {
                        return `<p class="text-gray-700 leading-relaxed mb-4">${line}</p>`;
                      }
                      return '';
                    })
                    .join('\n')
                    .replace(/<li/g, '<ul class="list-disc list-inside mb-4 ml-4"><li')
                    .replace(/<\/li>\n<li/g, '</li><li')
                    .replace(/<\/li>$/, '</li></ul>')
                }}
              />
            </div>

            {/* الكلمات المفتاحية */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">الكلمات المفتاحية:</h3>
              <div className="flex flex-wrap gap-2">
                {sampleArticle.tags.map(tag => (
                  <span 
                    key={tag}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm hover:bg-blue-200 cursor-pointer transition-colors"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* الشريط الجانبي */}
          <div className="lg:col-span-1">
            {/* فهرس المحتويات */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6 sticky top-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">فهرس المحتويات</h3>
              <nav className="space-y-2">
                {headings.map((heading, index) => (
                  <a
                    key={index}
                    href={`#${heading.id}`}
                    className={`block text-sm hover:text-purple-600 transition-colors ${
                      heading.level === 1 ? 'font-semibold text-gray-900' : 
                      heading.level === 2 ? 'font-medium text-gray-700 mr-4' :
                      'text-gray-600 mr-6'
                    }`}
                  >
                    {heading.text}
                  </a>
                ))}
              </nav>
            </div>

            {/* معلومات الكاتب */}
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200 p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">عن الكاتب</h3>
              <div className="flex items-center gap-3 mb-3">
                {sampleArticle.author.avatar ? (
                  <Image
                    src={sampleArticle.author.avatar}
                    alt={sampleArticle.author.name}
                    width={60}
                    height={60}
                    className="rounded-full"
                  />
                ) : (
                  <div className="w-15 h-15 rounded-full bg-purple-100 flex items-center justify-center">
                    <span className="text-purple-600 font-semibold text-xl">
                      {sampleArticle.author.name.charAt(0)}
                    </span>
                  </div>
                )}
                <div>
                  <div className="font-semibold text-gray-900">
                    {sampleArticle.author.name}
                  </div>
                  {sampleArticle.author.bio && (
                    <div className="text-sm text-gray-600">
                      {sampleArticle.author.bio}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* مقالات ذات صلة */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">مقالات ذات صلة</h3>
              <div className="space-y-4">
                {[1, 2, 3].map(index => (
                  <div key={index} className="flex gap-3">
                    <div className="w-16 h-16 bg-gray-200 rounded-lg flex-shrink-0" />
                    <div>
                      <h4 className="font-medium text-sm text-gray-900 line-clamp-2">
                        مقال ذو صلة حول {sampleArticle.category} رقم {index}
                      </h4>
                      <p className="text-xs text-gray-600 mt-1">
                        منذ 3 أيام
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* تحليل SEO للمحتوى */}
        <div className="mt-12">
          <SEOAnalyzer
            content={sampleArticle.content}
            title={sampleArticle.title}
            description={sampleArticle.description}
            className="mt-8"
          />
        </div>

        {/* قسم إحصائيات SEO المتقدمة */}
        <div className="mt-12 bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-6">إحصائيات SEO للمقال</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* درجة SEO الإجمالية */}
            <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {seoAnalysis.grade}
              </div>
              <div className="text-sm text-green-800 font-medium">درجة SEO</div>
              <div className="text-xs text-green-600">{seoAnalysis.score}/100</div>
            </div>

            {/* وقت القراءة */}
            <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {sampleArticle.readingTime}
              </div>
              <div className="text-sm text-blue-800 font-medium">دقائق</div>
              <div className="text-xs text-blue-600">وقت القراءة</div>
            </div>

            {/* عدد الكلمات */}
            <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {seoAnalysis.analysis.wordCount}
              </div>
              <div className="text-sm text-purple-800 font-medium">كلمة</div>
              <div className="text-xs text-purple-600">في المقال</div>
            </div>

            {/* الصور المحسنة */}
            <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="text-3xl font-bold text-yellow-600 mb-2">
                {sampleArticle.images.length + (sampleArticle.featuredImage ? 1 : 0)}
              </div>
              <div className="text-sm text-yellow-800 font-medium">صورة</div>
              <div className="text-xs text-yellow-600">محسنة للـ OG</div>
            </div>
          </div>

          {/* توصيات التحسين */}
          {seoAnalysis.suggestions.length > 0 && (
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-3">توصيات تحسين SEO:</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                {seoAnalysis.suggestions.map((suggestion, index) => (
                  <li key={index}>• {suggestion}</li>
                ))}
              </ul>
            </div>
          )}

          {/* أفضل الكلمات المفتاحية */}
          <div className="mt-6">
            <h4 className="font-semibold text-gray-800 mb-3">أهم الكلمات المفتاحية:</h4>
            <div className="flex flex-wrap gap-2">
              {seoAnalysis.analysis.topKeywords.slice(0, 5).map(({ word, count }) => (
                <span 
                  key={word}
                  className="px-3 py-1 bg-gray-100 text-gray-800 rounded-lg text-sm"
                >
                  {word} ({count})
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* قسم المشاركة المتقدمة */}
        <div className="mt-12 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-8 border border-blue-200">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            شارك هذا المقال المميز
          </h3>
          
          <SocialShare
            url={`${process.env.NEXT_PUBLIC_BASE_URL}/articles/${sampleArticle.id}`}
            title={`اقرأ: ${sampleArticle.title}`}
            description={`${sampleArticle.excerpt} - مقال مميز من ${sampleArticle.author.name}`}
            image={sampleArticle.featuredImage}
            shareButtons={['facebook', 'twitter', 'linkedin', 'whatsapp', 'telegram']}
            className="bg-white rounded-lg p-6 shadow-lg"
          />
        </div>
      </article>
    </div>
  );
}