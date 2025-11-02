/**
 * Enhanced Article Detail Page with Structured Data
 * صفحة المقال المحسنة مع البيانات المنظمة
 */

import React, { useState, useEffect, useMemo } from 'react';
import { GetServerSideProps, GetServerSidePropsContext } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  User,
  Eye,
  Heart,
  Share,
  Clock,
  BookOpen,
  Sparkles,
  MessageCircle,
  Tag,
  ExternalLink,
  Twitter,
  Facebook,
  Linkedin,
  Copy,
  CheckCircle,
  Star
} from 'lucide-react';
import { useRouter } from 'next/router';
import { Article } from '../../../types/article';
import { cn } from '../../../lib/utils';
import { ArticleCard } from '../../../components/Articles';
import { 
  ArticleStructuredData,
  BreadcrumbsStructuredData,
  FAQStructuredData 
} from '../../../components/SEO/StructuredDataComponents';
import { 
  useArticleStructuredData, 
  useFAQStructuredData 
} from '../../../lib/seo/use-structured-data';
import { BreadcrumbItem } from '../../../lib/seo/structured-data';

// Breadcrumbs للمقال
const articleBreadcrumbs: BreadcrumbItem[] = [
  { name: 'الرئيسية', url: 'https://celia-fashion.com/', position: 1 },
  { name: 'المدونة', url: 'https://celia-fashion.com/articles', position: 2 },
  { name: 'تقنيات الموضة', url: 'https://celia-fashion.com/articles?category=fashion-technology', position: 3 },
  { name: 'ثورة الذكاء الاصطناعي في عالم الموضة 2025', url: 'https://celia-fashion.com/articles/ai-fashion-revolution-2025', position: 4 }
];

// AI-generated FAQ from article content
const articleFAQs = [
  {
    question: "كيف يساهم الذكاء الاصطناعي في تطوير تصميم الأزياء؟",
    answer: "الذكاء الاصطناعي يساعد المصممين في تحليل الاتجاهات السابقة والتنبؤ بالاتجاهات المستقبلية من خلال معالجة ملايين البيانات من منصات التواصل الاجتماعي، مما يتيح إنتاج تصاميم مبتكرة تناسب الأذواق المختلفة."
  },
  {
    question: "ما دور الروبوتات في تصنيع الأزياء؟",
    answer: "الروبوتات الذكية تقوم بقص الأقمشة وخياطتها بدقة متناهية، مما يقلل الأخطاء البشرية ويرفع جودة المنتجات، كما تتيح إنتاج ملابس مخصصة حسب مقاسات العميل بدقة عالية."
  },
  {
    question: "كيف يؤثر الواقع المعزز على تجربة التسوق؟",
    answer: "الواقع المعزز يسمح للعملاء بتجربة الملابس افتراضياً قبل الشراء، مما يقلل احتمالية الإرجاع ويوفر تجربة تسوق أكثر سلاسة، ويساهم في تقليل النفايات البيئية."
  },
  {
    question: "ما هي أهمية التوصيات المخصصة في التسوق؟",
    answer: "الخوارزميات المتقدمة تحلل سلوك العملاء وتقدم توصيات مخصصة بدقة عالية تعتمد على تاريخ التسوق والأذواق الشخصية والمواسم والاتجاهات العالمية، مما يخلق تجربة تسوق فريدة."
  }
];

interface EnhancedArticlePageProps {
  article: Article;
}

const EnhancedArticlePage: React.FC<EnhancedArticlePageProps> = ({ article }) => {
  const router = useRouter();
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [relatedArticles, setRelatedArticles] = useState<any[]>([]);
  const [shareTooltip, setShareTooltip] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'positive' | 'negative' | null>(null);

  // استخدام structured data hooks
  const {
    articleSchema,
    breadcrumbsSchema,
    faqSchema,
    jsonLd
  } = useArticleStructuredData(article, articleBreadcrumbs);

  const { 
    faqSchema: articleFAQSchema,
    jsonLd: faqJsonLd 
  } = useFAQStructuredData(articleFAQs);

  // محاكاة المقالات المشابهة
  useEffect(() => {
    const mockRelatedArticles = [
      {
        id: 2,
        title: "أحدث اتجاهات الموضة المستدامة لعام 2025",
        slug: "sustainable-fashion-trends-2025",
        excerpt: "استكشاف أحدث الاتجاهات في الأزياء المستدامة والمواد الصديقة للبيئة",
        featured_image: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=800&h=600&fit=crop",
        author_name: "مريم الأخضر",
        category_name: "الموضة المستدامة",
        view_count: 18750,
        like_count: 1543,
        created_at: "2024-10-14T14:30:00Z"
      },
      {
        id: 3,
        title: "تقنيات الواقع المعزز في تجربة التسوق",
        slug: "ar-shopping-experience-2025",
        excerpt: "كيف تغير تقنيات الواقع المعزز تجربة التسوق عبر الإنترنت",
        featured_image: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&h=600&fit=crop",
        author_name: "أحمد التقني",
        category_name: "تقنيات التسوق",
        view_count: 22300,
        like_count: 1278,
        created_at: "2024-10-13T09:15:00Z"
      },
      {
        id: 4,
        title: "مقارنة شاملة: أفضل منتجات التجميل العضوية 2025",
        slug: "best-organic-beauty-products-2025",
        excerpt: "دليل شامل لأفضل منتجات التجميل العضوية والمكونات الطبيعية",
        featured_image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&h=600&fit=crop",
        author_name: "د. فاطمة الجمال",
        category_name: "التجميل الطبيعي",
        view_count: 29680,
        like_count: 2145,
        created_at: "2024-10-12T16:45:00Z"
      }
    ];
    setRelatedArticles(mockRelatedArticles);
  }, []);

  // تنسيق التاريخ
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // تنسيق العدد
  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}م`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}ك`;
    return num.toString();
  };

  // معالج الإعجاب
  const handleLike = () => {
    setIsLiked(!isLiked);
  };

  // معالج الحفظ
  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
  };

  // معالج المشاركة
  const handleShare = async (platform: string) => {
    const url = window.location.href;
    const title = article.title;
    
    let shareUrl = '';
    
    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
        break;
      case 'copy':
        await navigator.clipboard.writeText(url);
        setShareTooltip('تم نسخ الرابط');
        setTimeout(() => setShareTooltip(null), 2000);
        return;
    }
    
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400');
    }
  };

  // حساب وقت القراءة التقديري
  const estimatedReadingTime = Math.ceil(article.word_count / 200);

  // إعداد Open Graph
  const openGraph = {
    title: article.meta_title || article.title,
    description: article.meta_description || article.excerpt || 'مقال مميز من CELIA للأزياء والتجميل',
    image: article.featured_image || '/og-image.jpg',
    url: `/articles/${article.slug}`,
    type: 'article'
  };

  return (
    <>
      {/* Structured Data Components */}
      <ArticleStructuredData 
        article={article}
        breadcrumbs={articleBreadcrumbs}
        readingTime={estimatedReadingTime}
        wordCount={article.word_count}
      />

      {/* Breadcrumbs */}
      <BreadcrumbsStructuredData 
        breadcrumbs={articleBreadcrumbs}
        className="container mx-auto px-4 py-4"
      />

      {/* Enhanced SEO Page Component */}
      <Head>
        <title>{article.meta_title || `${article.title} - مدونة CELIA Fashion`}</title>
        <meta name="description" content={article.meta_description || article.excerpt || 'مقال مميز من CELIA للأزياء والتجميل'} />
        <meta name="keywords" content={article.meta_keywords?.join(', ') || article.ai_generated_tags?.join(', ') || ''} />
        <link rel="canonical" href={`/articles/${article.slug}`} />
        
        {/* Open Graph */}
        <meta property="og:title" content={openGraph.title} />
        <meta property="og:description" content={openGraph.description} />
        <meta property="og:image" content={openGraph.image} />
        <meta property="og:url" content={openGraph.url} />
        <meta property="og:type" content="article" />
        <meta property="og:site_name" content="CELIA Fashion" />
        <meta property="article:author" content={article.author?.name || 'فريق CELIA Fashion'} />
        <meta property="article:published_time" content={article.published_at || article.created_at} />
        <meta property="article:modified_time" content={article.updated_at} />
        <meta property="article:section" content={article.category?.name || 'General'} />
        {article.ai_generated_tags && article.ai_generated_tags.map(tag => (
          <meta key={tag} property="article:tag" content={tag} />
        ))}
      </Head>

      {/* FAQ Component */}
      <FAQStructuredData 
        faqs={articleFAQs}
        title="الأسئلة الشائعة"
        className="container mx-auto px-4 mb-12"
      />

      <div className="min-h-screen bg-gradient-to-br from-ivory-100 via-gold-50 to-purple-50">
        {/* Header */}
        <motion.header
          className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gold-200"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <motion.button
                  onClick={() => router.back()}
                  className="flex items-center gap-2 text-slate-600 hover:text-gold-600 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>العودة</span>
                </motion.button>
                
                <div className="h-6 w-px bg-gold-300" />
                
                <div className="text-sm text-slate-600">
                  <span className="font-medium">{article.category?.name}</span>
                  <span className="mx-2">•</span>
                  <span>{formatDate(article.published_at || article.created_at)}</span>
                </div>
              </div>
            </div>
          </div>
        </motion.header>

        <main className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            {/* Article Content */}
            <motion.article
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              {/* Article Image */}
              {article.featured_image && (
                <motion.div
                  className="relative mb-8 rounded-2xl overflow-hidden shadow-2xl"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2, duration: 0.8 }}
                >
                  <img
                    src={article.featured_image}
                    alt={article.title}
                    className="w-full h-96 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  
                  {/* Featured Badge */}
                  {article.is_featured && (
                    <motion.div
                      className="absolute top-4 right-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 shadow-lg"
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ delay: 0.5, type: 'spring' }}
                    >
                      <Star className="w-4 h-4 fill-current" />
                      مقال مميز
                    </motion.div>
                  )}
                  
                  {/* Quick Info */}
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <div className="flex items-center gap-4 text-sm mb-2">
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        <span>{formatNumber(article.view_count)} مشاهدة</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{estimatedReadingTime} دقيقة قراءة</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <BookOpen className="w-4 h-4" />
                        <span>{article.word_count} كلمة</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Article Title */}
              <motion.h1
                className="text-4xl md:text-5xl font-bold text-slate-900 leading-tight mb-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.8 }}
              >
                {article.title}
              </motion.h1>

              {/* AI Generated Summary */}
              {article.ai_generated_summary && (
                <motion.div
                  className="bg-gradient-to-r from-purple-50 to-pink-50 border-r-4 border-purple-500 p-6 rounded-lg mb-8"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-5 h-5 text-purple-500" />
                    <span className="font-semibold text-purple-700">ملخص ذكي</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">{article.ai_generated_summary}</p>
                </motion.div>
              )}

              {/* Author Info */}
              <motion.div
                className="flex items-center justify-between mb-8 p-6 bg-white/70 backdrop-blur-sm rounded-xl border border-gold-200"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {article.author?.name?.charAt(0) || '؟'}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800">{article.author?.name || article.author_name || 'مجهول'}</div>
                    <div className="text-sm text-slate-600">
                      {article.author?.bio || 'كاتب مقالات في CELIA'}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Calendar className="w-4 h-4" />
                  <span>{formatDate(article.published_at || article.created_at)}</span>
                </div>
              </motion.div>

              {/* Interaction Buttons */}
              <motion.div
                className="flex items-center justify-between mb-8 p-4 bg-white/50 backdrop-blur-sm rounded-xl border border-gold-200"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <div className="flex items-center gap-2">
                  <motion.button
                    onClick={handleLike}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg transition-all",
                      isLiked 
                        ? "bg-red-100 text-red-600" 
                        : "bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-500"
                    )}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Heart className={cn("w-4 h-4", isLiked && "fill-current")} />
                    <span>{formatNumber(article.like_count + (isLiked ? 1 : 0))}</span>
                  </motion.button>
                  
                  <motion.button
                    onClick={handleBookmark}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg transition-all",
                      isBookmarked 
                        ? "bg-blue-100 text-blue-600" 
                        : "bg-gray-100 text-gray-600 hover:bg-blue-50 hover:text-blue-500"
                    )}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Bookmark className={cn("w-4 h-4", isBookmarked && "fill-current")} />
                    <span>حفظ</span>
                  </motion.button>
                  
                  <motion.button
                    onClick={() => setShowComments(!showComments)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-green-50 hover:text-green-500 transition-all"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{formatNumber(article.comment_count)} تعليق</span>
                  </motion.button>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleShare('twitter')}
                      className="p-2 rounded-lg hover:bg-blue-50 text-blue-500 transition-colors"
                    >
                      <Twitter className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleShare('facebook')}
                      className="p-2 rounded-lg hover:bg-blue-50 text-blue-700 transition-colors"
                    >
                      <Facebook className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleShare('linkedin')}
                      className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                    >
                      <Linkedin className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleShare('copy')}
                      className="p-2 rounded-lg hover:bg-green-50 text-green-500 transition-colors"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>

              {/* Article Content */}
              <motion.div
                className="prose prose-lg max-w-none mb-8"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.8 }}
              >
                <div className="text-slate-800 leading-relaxed text-lg">
                  {article.content.split('\n').map((paragraph, index) => (
                    <motion.p
                      key={index}
                      className="mb-6"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8 + index * 0.1 }}
                    >
                      {paragraph}
                    </motion.p>
                  ))}
                </div>
              </motion.div>

              {/* Keywords */}
              {article.ai_generated_tags && article.ai_generated_tags.length > 0 && (
                <motion.div
                  className="mb-8 p-6 bg-white/70 backdrop-blur-sm rounded-xl border border-gold-200"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 }}
                >
                  <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                    <Tag className="w-5 h-5" />
                    الكلمات المفتاحية
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {article.ai_generated_tags.map((tag, index) => (
                      <motion.span
                        key={index}
                        className="px-3 py-1 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 rounded-full text-sm font-medium"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 1 + index * 0.1 }}
                        whileHover={{ scale: 1.05 }}
                      >
                        #{tag}
                      </motion.span>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* AI Key Points */}
              {article.ai_key_points && article.ai_key_points.length > 0 && (
                <motion.div
                  className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.1 }}
                >
                  <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-blue-500" />
                    النقاط الرئيسية
                  </h3>
                  <ul className="space-y-2">
                    {article.ai_key_points.map((point, index) => (
                      <motion.li
                        key={index}
                        className="flex items-start gap-3"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1.2 + index * 0.1 }}
                      >
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                        <span className="text-slate-700">{point}</span>
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </motion.article>

            {/* Comments Section */}
            <AnimatePresence>
              {showComments && (
                <motion.div
                  className="max-w-4xl mx-auto mt-12"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gold-200 p-6">
                    <h3 className="text-xl font-semibold text-slate-800 mb-6 flex items-center gap-2">
                      <MessageCircle className="w-5 h-5" />
                      التعليقات ({article.comment_count})
                    </h3>
                    
                    {/* Add Comment */}
                    <div className="mb-8 p-4 bg-gray-50 rounded-lg">
                      <textarea
                        placeholder="اكتب تعليقك هنا..."
                        className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:border-gold-500 focus:outline-none"
                        rows={4}
                      />
                      <div className="flex justify-end mt-3">
                        <motion.button
                          className="px-6 py-2 bg-gold-500 text-white rounded-lg hover:bg-gold-600 transition-colors"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          نشر التعليق
                        </motion.button>
                      </div>
                    </div>
                    
                    {/* Development Notice */}
                    <div className="text-center py-8">
                      <div className="text-6xl mb-4">🚧</div>
                      <h4 className="text-lg font-semibold text-slate-800 mb-2">قيد التطوير</h4>
                      <p className="text-slate-600">نظام التعليقات قيد التطوير وسيكون متاحاً قريباً</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Related Articles */}
          {relatedArticles.length > 0 && (
            <motion.section
              className="mt-20 bg-gradient-to-r from-purple-100 to-pink-100 py-16"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <div className="container mx-auto px-4">
                <motion.div
                  className="text-center mb-12"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.6 }}
                  viewport={{ once: true }}
                >
                  <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4 flex items-center justify-center gap-2">
                    <BookOpen className="w-8 h-8 text-purple-500" />
                    مقالات مشابهة
                  </h2>
                  <p className="text-slate-600 text-lg">
                    اكتشف المزيد من المقالات المميزة في نفس الموضوع
                  </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
                  {relatedArticles.map((relatedArticle, index) => (
                    <motion.div
                      key={relatedArticle.id}
                      initial={{ opacity: 0, y: 50 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1, duration: 0.6 }}
                      viewport={{ once: true }}
                    >
                      <div className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                        <img 
                          src={relatedArticle.featured_image} 
                          alt={relatedArticle.title}
                          className="w-full h-48 object-cover"
                        />
                        <div className="p-6">
                          <h3 className="font-semibold text-lg mb-2 text-slate-800">
                            {relatedArticle.title}
                          </h3>
                          <p className="text-slate-600 text-sm mb-4">
                            {relatedArticle.excerpt}
                          </p>
                          <div className="flex items-center justify-between text-xs text-slate-500">
                            <span>{relatedArticle.author_name}</span>
                            <span>{formatDate(relatedArticle.created_at)}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <motion.div
                  className="text-center mt-12"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.6 }}
                  viewport={{ once: true }}
                >
                  <Link href="/articles">
                    <motion.button
                      className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <BookOpen className="w-5 h-5" />
                      استعرض جميع المقالات
                      <ExternalLink className="w-4 h-4" />
                    </motion.button>
                  </Link>
                </motion.div>
              </div>
            </motion.section>
          )}

          {/* Share Success Notification */}
          <AnimatePresence>
            {shareTooltip && (
              <motion.div
                className="fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 flex items-center gap-2"
                initial={{ opacity: 0, y: -50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -50 }}
              >
                <CheckCircle className="w-4 h-4" />
                {shareTooltip}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Debug: Show structured data in development */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-4 right-4 bg-black bg-opacity-80 text-white p-4 rounded-lg max-w-md max-h-64 overflow-auto z-50">
          <h4 className="font-bold mb-2">Structured Data Debug:</h4>
          <pre className="text-xs">
            {JSON.stringify({ articleSchema, faqSchema }, null, 2)}
          </pre>
        </div>
      )}
    </>
  );
};

// SSR: Get article data
export const getServerSideProps: GetServerSideProps = async (context: GetServerSidePropsContext) => {
  const { slug } = context.params as { slug: string };
  
  // Mock article data
  const mockArticle: Article = {
    id: 1,
    title: "ثورة الذكاء الاصطناعي في عالم الموضة 2025",
    slug: slug,
    content: `يعد عام 2025 نقطة تحول تاريخية في عالم الأزياء والتجميل، حيث يشهد تطوراً هائلاً في تقنيات الذكاء الاصطناعي التي تعيد تشكيل مستقبل صناعة الأزياء من جذورها. لقد انتقلت الأزياء من كونها مجرد ملابس نرتديها إلى فن علمي متطور يعتمد على البيانات والذكاء الاصطناعي لخلق تجارب فريدة ومخصصة.

تبدأ هذه الثورة من عملية التصميم نفسها، حيث يستخدم المصممون الآن خوارزميات الذكاء الاصطناعي لتحليل اتجاهات الموضة السابقة والتنبؤ بالاتجاهات المستقبلية. هذه التقنية قادرة على معالجة ملايين الصور والبيانات من منصات التواصل الاجتماعي وعالم الموضة لإنتاج تصاميم مبتكرة تناسب الأذواق المختلفة والثقافات المتنوعة.

في مجال التصنيع، أحدث الذكاء الاصطناعي ثورة حقيقية في عمليات الإنتاج. الشركات الرائدة تستخدم الآن روبوتات ذكية قادرة على قص الأقمشة وخياطتها بدقة متناهية، مما يقلل من الأخطاء البشرية ويرفع من جودة المنتجات. كما تتيح هذه التقنية إنتاج ملابس مخصصة تماماً حسب مقاسات العميل، مما يحقق تجربة تسوق فريدة لا مثيل لها.

أحد أهم التطبيقات المثيرة للاهتمام هو في مجال الواقع المعزز والافتراضي. يمكن للعملاء الآن تجربة الملابس افتراضياً قبل شرائها، مما يقلل من احتمالية إرجاع المنتجات ويوفر تجربة تسوق أكثر سلاسة. هذا التطور الهام يساهم أيضاً في تقليل النفايات البيئية الناتجة عن عملية الإنتاج والإرجاع.

في مجال التسويق والتسوق، يستخدم التجار خوارزميات متقدمة لتحليل سلوك العملاء وتقديم توصيات مخصصة بدقة عالية. هذه التوصيات تعتمد على تاريخ التسوق والأذواق الشخصية والمواسم والاتجاهات العالمية، مما يخلق تجربة تسوق فريدة لكل عميل.`,
    excerpt: "اكتشفي كيف يغير الذكاء الاصطناعي مستقبل صناعة الأزياء من التصميم إلى الإنتاج والتسويق. تقنيات متطورة تحقق رؤى جديدة.",
    featured_image: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=1200&h=600&fit=crop",
    author_id: 1,
    author: {
      id: 1,
      name: "د. سارة أحمد",
      email: "sara.ahmed@example.com",
      bio: "خبيرة في تقنيات الذكاء الاصطناعي والأزياء"
    },
    category_id: 1,
    category: {
      id: 1,
      name: "تقنيات الموضة",
      slug: "fashion-technology"
    },
    is_published: true,
    is_featured: true,
    status: 'published' as const,
    view_count: 25420,
    like_count: 1892,
    comment_count: 356,
    word_count: 2200,
    created_at: "2024-10-15T10:00:00Z",
    updated_at: "2024-10-15T10:00:00Z",
    published_at: "2024-10-15T10:00:00Z",
    
    // SEO
    meta_title: "ثورة الذكاء الاصطناعي في عالم الموضة 2025",
    meta_description: "اكتشفي كيف يغير الذكاء الاصطناعي مستقبل صناعة الأزياء من التصميم إلى الإنتاج والتسويق. تقنيات متطورة تحقق رؤى جديدة.",
    meta_keywords: ["ذكاء اصطناعي", "موضة", "تقنية", "2025", "مستقبل"],
    
    // AI Content
    ai_generated_summary: "مقال يتناول التطور الهائل لتطبيقات الذكاء الاصطناعي في صناعة الأزياء والتجميل وتأثيرها على مستقبل هذا القطاع",
    ai_generated_tags: ["ذكاء اصطناعي", "موضة", "تقنية", "2025", "مستقبل"],
    ai_sentiment_score: 0.9,
    ai_reading_time: 8,
    ai_key_points: [
      "استخدام الذكاء الاصطناعي في التنبؤ بالاتجاهات المستقبلية",
      "تحسين عمليات التصنيع باستخدام الروبوتات الذكية",
      "تقديم تجارب تسوق مخصصة باستخدام الواقع المعزز",
      "إنشاء محتوى تسويقي متطور بالذكاء الاصطناعي"
    ],
    ai_recommendations: [
      "استخدام البيانات لتحسين عملية التصميم",
      "تطبيق تقنيات الواقع المعزز في المتاجر",
      "تطوير خوارزميات توصيات مخصصة"
    ],
    ai_related_articles: [2, 3, 4]
  };

  return {
    props: {
      article: mockArticle
    }
  };
};

export default EnhancedArticlePage;