import React, { useState, useEffect, useMemo } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { 
  Search, 
  Filter, 
  Star, 
  TrendingUp, 
  Calendar, 
  Eye, 
  Heart,
  Sparkles,
  Grid3X3,
  List,
  SlidersHorizontal,
  X,
  ChevronDown,
  Tag,
  User,
  BookOpen,
  MessageCircle,
  Clock
} from 'lucide-react';
import { ArticleCard } from '@/components/Articles';
import { ArticleSummary, ArticleFilters, SORT_OPTIONS, ArticleCardVariant } from '@/types/article';
import { cn } from '@/lib/utils';

/**
 * صفحة المقالات الرئيسية - تصميم فاخر ومتقدمة
 * 
 * المميزات:
 * - عرض شبكي ثلاثي الأبعاد للمقالات
 * - شريط بحث وفلاتر متقدمة
 * - كارت مميز للمقالات المميزة
 * - تكامل مع AI trends
 * - تأثيرات scroll animations
 * - تصميم responsive فاخر مع CELIA branding
 * - pagination متقدم
 */

const ArticlesPage: React.FC = () => {
  // States
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<ArticleSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<ArticleFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<string>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [featuredArticle, setFeaturedArticle] = useState<ArticleSummary | null>(null);
  
  // Pagination
  const articlesPerPage = 12;

  // Hooks للـ scroll animations
  const { scrollY } = useScroll();
  const headerY = useTransform(scrollY, [0, 100], [0, -50]);
  const headerOpacity = useTransform(scrollY, [0, 100], [1, 0.8]);

  // بيانات تجريبية شاملة للمقالات مع AI trends
  const mockArticles: ArticleSummary[] = [
    {
      id: 1,
      title: "ثورة الذكاء الاصطناعي في عالم الموضة 2025",
      slug: "ai-fashion-revolution-2025",
      excerpt: "اكتشفي كيف يغير الذكاء الاصطناعي مستقبل صناعة الأزياء من التصميم إلى الإنتاج والتسويق. تقنيات متطورة تحقق رؤى جديدة.",
      featured_image: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=600&fit=crop",
      is_published: true,
      is_featured: true,
      author_name: "د. سارة أحمد",
      author_id: 1,
      category_name: "تقنيات الموضة",
      category_id: 1,
      created_at: "2024-10-15T10:00:00Z",
      published_at: "2024-10-15T10:00:00Z",
      view_count: 25420,
      like_count: 1892,
      comment_count: 356,
      word_count: 2200,
      ai_reading_time: 8,
      ai_generated_tags: ["ذكاء اصطناعي", "موضة", "تقنية", "2025", "مستقبل"],
      ai_sentiment_score: 0.9
    },
    {
      id: 2,
      title: "صيحات الموضة المستدامة والمواد الصديقة للبيئة",
      slug: "sustainable-fashion-eco-trends-2025",
      excerpt: "استكشاف عالم الأزياء المستدامة والمواد الصديقة للبيئة التي تشكل مستقبل الموضة الأخلاقية والمسؤولة بيئياً.",
      featured_image: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=800&h=600&fit=crop",
      is_published: true,
      is_featured: true,
      author_name: "مريم الأخضر",
      author_id: 2,
      category_name: "الموضة المستدامة",
      category_id: 2,
      created_at: "2024-10-14T14:30:00Z",
      published_at: "2024-10-14T14:30:00Z",
      view_count: 18750,
      like_count: 1543,
      comment_count: 289,
      word_count: 1950,
      ai_reading_time: 7,
      ai_generated_tags: ["استدامة", "بيئة", "موضة", "مواد طبيعية", "أخلاق"],
      ai_sentiment_score: 0.8
    },
    {
      id: 3,
      title: "تقنيات الواقع المعزز في تجربة التسوق",
      slug: "ar-shopping-experience-2025",
      excerpt: "كيف تغير تقنيات الواقع المعزز تجربة التسوق عبر الإنترنت، مما يسمح بتجربة افتراضية للمنتجات قبل الشراء.",
      featured_image: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&h=600&fit=crop",
      is_published: true,
      is_featured: false,
      author_name: "أحمد التقني",
      author_id: 3,
      category_name: "تقنيات التسوق",
      category_id: 3,
      created_at: "2024-10-13T09:15:00Z",
      published_at: "2024-10-13T09:15:00Z",
      view_count: 22300,
      like_count: 1278,
      comment_count: 212,
      word_count: 1800,
      ai_reading_time: 6,
      ai_generated_tags: ["واقع معزز", "تسوق", "تقنية", "تجربة افتراضية", "ابتكار"],
      ai_sentiment_score: 0.7
    },
    {
      id: 4,
      title: "مقارنة شاملة: أفضل منتجات التجميل العضوية 2025",
      slug: "best-organic-beauty-products-2025",
      excerpt: "دليل شامل لأفضل منتجات التجميل العضوية والمكونات الطبيعية، مع مراجعات مفصلة وتوصيات خبراء التجميل.",
      featured_image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&h=600&fit=crop",
      is_published: true,
      is_featured: false,
      author_name: "د. فاطمة الجمال",
      author_id: 4,
      category_name: "التجميل الطبيعي",
      category_id: 4,
      created_at: "2024-10-12T16:45:00Z",
      published_at: "2024-10-12T16:45:00Z",
      view_count: 29680,
      like_count: 2145,
      comment_count: 467,
      word_count: 2400,
      ai_reading_time: 9,
      ai_generated_tags: ["منتجات طبيعية", "تجميل عضوي", "مراجعة", "مكونات طبيعية", "2025"],
      ai_sentiment_score: 0.8
    },
    {
      id: 5,
      title: "أسرار التنسيق المثالي للألوان في الأزياء",
      slug: "perfect-color-coordination-fashion",
      excerpt: "تعلم فن تنسيق الألوان في الأزياء مع دليل شامل للألوان المتناسقة والمتباينة، مع نصائح من مصممي الأزياء المحترفين.",
      featured_image: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&h=600&fit=crop",
      is_published: true,
      is_featured: true,
      author_name: "نورا الألوان",
      author_id: 5,
      category_name: "تنسيق الألوان",
      category_id: 5,
      created_at: "2024-10-11T11:20:00Z",
      published_at: "2024-10-11T11:20:00Z",
      view_count: 31200,
      like_count: 1920,
      comment_count: 334,
      word_count: 1650,
      ai_reading_time: 6,
      ai_generated_tags: ["ألوان", "تنسيق", "أزياء", "تصميم", "نصائح"],
      ai_sentiment_score: 0.6
    },
    {
      id: 6,
      title: "تطور الأزياء الرجالية: من الكلاسيكي إلى العصري",
      slug: "mens-fashion-evolution-classic-modern",
      excerpt: "رحلة عبر تطور الأزياء الرجالية من الأساليب الكلاسيكية إلى الاتجاهات العصرية المعاصرة، مع نصائح للتنسيق.",
      featured_image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=600&fit=crop",
      is_published: true,
      is_featured: false,
      author_name: "محمد الأنيق",
      author_id: 6,
      category_name: "الأزياء الرجالية",
      category_id: 6,
      created_at: "2024-10-10T13:00:00Z",
      published_at: "2024-10-10T13:00:00Z",
      view_count: 18900,
      like_count: 956,
      comment_count: 189,
      word_count: 1500,
      ai_reading_time: 7,
      ai_generated_tags: ["أزياء رجالية", "كلاسيكي", "عصري", "تنسيق", "رجل"],
      ai_sentiment_score: 0.5
    },
    {
      id: 7,
      title: "دليل العناية بالملابس الفاخرة في المنزل",
      slug: "luxury-clothes-home-care-guide",
      excerpt: "نصائح احترافية للعناية بالملابس الفاخرة والأقمشة الحساسة في المنزل، للحفاظ على جودتها ولمعانيها لفترة أطول.",
      featured_image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&h=600&fit=crop",
      is_published: true,
      is_featured: false,
      author_name: "ليلى العناية",
      author_id: 7,
      category_name: "العناية بالملابس",
      category_id: 7,
      created_at: "2024-10-09T08:30:00Z",
      published_at: "2024-10-09T08:30:00Z",
      view_count: 14200,
      like_count: 723,
      comment_count: 156,
      word_count: 1300,
      ai_reading_time: 5,
      ai_generated_tags: ["عناية", "ملابس فاخرة", "أقمشة", "نصائح", "منزل"],
      ai_sentiment_score: 0.4
    },
    {
      id: 8,
      title: "مقارنة شاملة: أحذية الراحة الرياضية 2025",
      slug: "sneakers-comfort-comparison-2025",
      excerpt: "مراجعة شاملة لأفضل أحذية الراحة الرياضية المتاحة في 2025، مع مقارنات مفصلة في التصميم والراحة والجودة.",
      featured_image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&h=600&fit=crop",
      is_published: true,
      is_featured: true,
      author_name: "سارة الرياضية",
      author_id: 8,
      category_name: "الأحذية الرياضية",
      category_id: 8,
      created_at: "2024-10-08T15:20:00Z",
      published_at: "2024-10-08T15:20:00Z",
      view_count: 27800,
      like_count: 1654,
      comment_count: 287,
      word_count: 2100,
      ai_reading_time: 8,
      ai_generated_tags: ["أحذية رياضية", "راحة", "مقارنة", "2025", "تصميم"],
      ai_sentiment_score: 0.7
    },
    {
      id: 9,
      title: "فن اختيار الإكسسوارات المثالية لكل مناسبة",
      slug: "choosing-perfect-accessories-occasion",
      excerpt: "دليل شامل لاختيار الإكسسوارات المثالية لكل مناسبة، مع نصائح لتجنب الأخطاء الشائعة وتنسيق الإطلالات المميزة.",
      featured_image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&h=600&fit=crop",
      is_published: true,
      is_featured: false,
      author_name: "عائشة الإكسسوارات",
      author_id: 9,
      category_name: "الإكسسوارات",
      category_id: 9,
      created_at: "2024-10-07T12:45:00Z",
      published_at: "2024-10-07T12:45:00Z",
      view_count: 16800,
      like_count: 892,
      comment_count: 178,
      word_count: 1400,
      ai_reading_time: 6,
      ai_generated_tags: ["إكسسوارات", "تنسيق", "مناسبات", "نصائح", "إطلالة"],
      ai_sentiment_score: 0.6
    },
    {
      id: 10,
      title: "تأثير الموضة على الصحة النفسية والعاطفية",
      slug: "fashion-psychology-mental-health",
      excerpt: "استكشاف العلاقة بين الموضة والصحة النفسية، وكيف يؤثر اختيار الملابس على المزاج والثقة بالنفس والراحة النفسية.",
      featured_image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=800&h=600&fit=crop",
      is_published: true,
      is_featured: true,
      author_name: "د. النفسية الموضة",
      author_id: 10,
      category_name: "علم نفس الموضة",
      category_id: 10,
      created_at: "2024-10-06T10:30:00Z",
      published_at: "2024-10-06T10:30:00Z",
      view_count: 35600,
      like_count: 2456,
      comment_count: 523,
      word_count: 2800,
      ai_reading_time: 10,
      ai_generated_tags: ["علم نفس", "موضة", "صحة نفسية", "ثقة", "راحة"],
      ai_sentiment_score: 0.8
    },
    {
      id: 11,
      title: "الابتكارات في مجال الأزياء: المواد الذكية",
      slug: "smart-materials-fashion-innovations",
      excerpt: "استكشاف أحدث الابتكارات في المواد الذكية للأزياء، من الأقمشة التفاعلية إلى الأقمشة المتكيفة مع الحرارة والرطوبة.",
      featured_image: "https://images.unsplash.com/photo-1523381210434-271e8be1f52d?w=800&h=600&fit=crop",
      is_published: true,
      is_featured: false,
      author_name: "د. محمد العلمي",
      author_id: 11,
      category_name: "مواد ذكية",
      category_id: 11,
      created_at: "2024-10-05T14:15:00Z",
      published_at: "2024-10-05T14:15:00Z",
      view_count: 19800,
      like_count: 1123,
      comment_count: 234,
      word_count: 1900,
      ai_reading_time: 7,
      ai_generated_tags: ["مواد ذكية", "أقمشة", "ابتكار", "تقنية", "مستقبل"],
      ai_sentiment_score: 0.9
    },
    {
      id: 12,
      title: "دليل المصممون الشباب: بناء علامة تجارية ناجحة",
      slug: "young-designers-brand-building-guide",
      excerpt: "دليل شامل للمصممين الشباب الطموحين لبناء علامة تجارية ناجحة في عالم الأزياء، من التخطيط إلى التسويق والتنفيذ.",
      featured_image: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&h=600&fit=crop",
      is_published: true,
      is_featured: false,
      author_name: "سارة ريادة الأعمال",
      author_id: 12,
      category_name: "ريادة الأعمال",
      category_id: 12,
      created_at: "2024-10-04T11:00:00Z",
      published_at: "2024-10-04T11:00:00Z",
      view_count: 22400,
      like_count: 1432,
      comment_count: 298,
      word_count: 2200,
      ai_reading_time: 8,
      ai_generated_tags: ["مصممون", "ريادة أعمال", "علامة تجارية", "تسويق", "نجاح"],
      ai_sentiment_score: 0.7
    }
  ];

  // تهيئة البيانات
  useEffect(() => {
    const loadArticles = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setArticles(mockArticles);
      setFilteredArticles(mockArticles);
      // تحديد المقال المميز الرئيسي
      const featured = mockArticles.find(article => article.is_featured && article.view_count === Math.max(...mockArticles.map(a => a.view_count)));
      setFeaturedArticle(featured || null);
      setLoading(false);
    };

    loadArticles();
  }, []);

  // فلترة وبحث المقالات
  const processedArticles = useMemo(() => {
    let filtered = [...articles];

    // البحث النصي
    if (searchQuery) {
      filtered = filtered.filter(article =>
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.excerpt?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.ai_generated_tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // تطبيق الفلاتر
    if (selectedFilters.category_id) {
      filtered = filtered.filter(article => article.category_id === selectedFilters.category_id);
    }
    if (selectedFilters.author_id) {
      filtered = filtered.filter(article => article.author_id === selectedFilters.author_id);
    }
    if (selectedFilters.is_featured !== undefined) {
      filtered = filtered.filter(article => article.is_featured === selectedFilters.is_featured);
    }
    if (selectedFilters.min_views) {
      filtered = filtered.filter(article => article.view_count >= selectedFilters.min_views!);
    }
    if (selectedFilters.max_views) {
      filtered = filtered.filter(article => article.view_count <= selectedFilters.max_views!);
    }

    // الترتيب
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'title':
          comparison = a.title.localeCompare(b.title, 'ar');
          break;
        case 'view_count':
          comparison = a.view_count - b.view_count;
          break;
        case 'like_count':
          comparison = a.like_count - b.like_count;
          break;
        case 'published_at':
          comparison = new Date(a.published_at || a.created_at).getTime() - new Date(b.published_at || b.created_at).getTime();
          break;
        default:
          comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      }

      return sortOrder === 'desc' ? -comparison : comparison;
    });

    return filtered;
  }, [articles, searchQuery, selectedFilters, sortBy, sortOrder]);

  // تصفية للعرض
  const paginatedArticles = useMemo(() => {
    const startIndex = (currentPage - 1) * articlesPerPage;
    return processedArticles.slice(startIndex, startIndex + articlesPerPage);
  }, [processedArticles, currentPage]);

  // حساب عدد الصفحات
  const totalPages = Math.ceil(processedArticles.length / articlesPerPage);

  // معالج البحث
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  // معالج الفلاتر
  const handleFilterChange = (filters: Partial<ArticleFilters>) => {
    setSelectedFilters(prev => ({ ...prev, ...filters }));
    setCurrentPage(1);
  };

  // مسح الفلاتر
  const clearFilters = () => {
    setSelectedFilters({});
    setSearchQuery('');
    setCurrentPage(1);
  };

  // معالجات الأحداث
  const handleArticleClick = (article: ArticleSummary) => {
    console.log('تم النقر على المقال:', article.title);
    // يمكن توجيه المستخدم لصفحة المقال هنا
  };

  const handleLike = (article: ArticleSummary) => {
    console.log('تم الإعجاب بالمقال:', article.title);
    // تحديث حالة الإعجاب في البيانات
  };

  const handleShare = (article: ArticleSummary) => {
    console.log('تم مشاركة المقال:', article.title);
    // فتح نافذة المشاركة أو نسخ الرابط
  };

  // فئات الفلاتر
  const categories = Array.from(new Set(articles.map(article => ({
    id: article.category_id!,
    name: article.category_name!
  }))));

  const authors = Array.from(new Set(articles.map(article => ({
    id: article.author_id,
    name: article.author_name
  }))));

  // إحصائيات الذكاء الاصطناعي
  const aiStats = useMemo(() => {
    const totalViews = articles.reduce((sum, article) => sum + article.view_count, 0);
    const totalLikes = articles.reduce((sum, article) => sum + article.like_count, 0);
    const avgReadingTime = articles.reduce((sum, article) => sum + (article.ai_reading_time || 0), 0) / articles.length;
    const featuredCount = articles.filter(article => article.is_featured).length;
    
    return {
      totalViews,
      totalLikes,
      avgReadingTime: Math.round(avgReadingTime),
      featuredCount,
      totalArticles: articles.length
    };
  }, [articles]);

  // شاشة التحميل الفاخرة
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-ivory-100 via-gold-50 to-purple-100">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <motion.div
            className="relative mb-8"
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            <div className="w-20 h-20 border-4 border-gold-200 border-t-gold-600 rounded-full mx-auto"></div>
            <motion.div
              className="absolute inset-0 w-16 h-16 border-4 border-purple-200 border-b-purple-600 rounded-full mx-auto"
              animate={{ rotate: -360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            />
          </motion.div>
          <motion.h2
            className="text-3xl font-bold text-slate-800 mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            CELIA Articles
          </motion.h2>
          <motion.p
            className="text-gold-600 font-medium text-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            جاري تحميل المقالات المميزة...
          </motion.p>
          <motion.div
            className="mt-6 flex justify-center space-x-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-3 h-3 bg-gold-500 rounded-full"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.7, 1, 0.7]
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.2
                }}
              />
            ))}
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-ivory-100 via-gold-50 to-purple-50">
      {/* Header متحرك */}
      <motion.header
        className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gold-200"
        style={{ y: headerY, opacity: headerOpacity }}
      >
        <div className="container mx-auto px-4 py-6">
          <motion.div
            className="text-center mb-6"
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-6xl font-bold font-luxury bg-gradient-to-r from-gold-600 via-gold-500 to-purple-600 bg-clip-text text-transparent mb-4">
              مقالات CELIA
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              اكتشف عالم الأزياء والتجميل بأسلوب فاخر ومبتكر
            </p>
          </motion.div>

          {/* شريط البحث والفلاتر */}
          <motion.div
            className="flex flex-col lg:flex-row gap-4 items-center justify-between"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            {/* شريط البحث */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gold-500 w-5 h-5" />
              <input
                type="text"
                placeholder="ابحث في المقالات..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gold-200 rounded-xl focus:border-gold-500 focus:outline-none transition-colors bg-white/70"
              />
            </div>

            {/* أدوات التحكم */}
            <div className="flex items-center gap-3">
              {/* زر الفلاتر */}
              <motion.button
                onClick={() => setShowFilters(!showFilters)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg transition-colors",
                  showFilters 
                    ? "bg-gold-500 text-white" 
                    : "bg-white text-slate-600 border border-gold-200 hover:bg-gold-50"
                )}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>فلاتر</span>
              </motion.button>

              {/* أزرار العرض */}
              <div className="flex bg-white border border-gold-200 rounded-lg p-1">
                <motion.button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    "p-2 rounded transition-colors",
                    viewMode === 'grid' ? "bg-gold-500 text-white" : "text-slate-600 hover:bg-gold-50"
                  )}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Grid3X3 className="w-4 h-4" />
                </motion.button>
                <motion.button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    "p-2 rounded transition-colors",
                    viewMode === 'list' ? "bg-gold-500 text-white" : "text-slate-600 hover:bg-gold-50"
                  )}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <List className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* لوحة الفلاتر المتقدمة */}
          <motion.div
            className={cn(
              "mt-6 p-6 bg-white/90 backdrop-blur-sm rounded-2xl border border-gold-200",
              showFilters ? "block" : "hidden"
            )}
            initial={{ opacity: 0, height: 0 }}
            animate={{ 
              opacity: showFilters ? 1 : 0, 
              height: showFilters ? "auto" : 0 
            }}
            transition={{ duration: 0.3 }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* فلتر الفئات */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">الفئة</label>
                <select
                  value={selectedFilters.category_id || ''}
                  onChange={(e) => handleFilterChange({ category_id: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full p-2 border border-gold-200 rounded-lg focus:border-gold-500 focus:outline-none"
                >
                  <option value="">جميع الفئات</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>

              {/* فلتر الكاتب */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">الكاتب</label>
                <select
                  value={selectedFilters.author_id || ''}
                  onChange={(e) => handleFilterChange({ author_id: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full p-2 border border-gold-200 rounded-lg focus:border-gold-500 focus:outline-none"
                >
                  <option value="">جميع الكتاب</option>
                  {authors.map(author => (
                    <option key={author.id} value={author.id}>{author.name}</option>
                  ))}
                </select>
              </div>

              {/* فلتر عدد المشاهدات */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">الحد الأدنى للمشاهدات</label>
                <input
                  type="number"
                  placeholder="0"
                  value={selectedFilters.min_views || ''}
                  onChange={(e) => handleFilterChange({ min_views: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full p-2 border border-gold-200 rounded-lg focus:border-gold-500 focus:outline-none"
                />
              </div>

              {/* ترتيب */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">ترتيب حسب</label>
                <div className="flex gap-2">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="flex-1 p-2 border border-gold-200 rounded-lg focus:border-gold-500 focus:outline-none"
                  >
                    {SORT_OPTIONS.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <motion.button
                    onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                    className="px-3 py-2 bg-gold-100 text-gold-700 rounded-lg hover:bg-gold-200 transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {sortOrder === 'desc' ? '↓' : '↑'}
                  </motion.button>
                </div>
              </div>
            </div>

            {/* مسح الفلاتر */}
            <div className="flex justify-between items-center mt-4 pt-4 border-t border-gold-200">
              <div className="text-sm text-slate-600">
                عرض {processedArticles.length} من {articles.length} مقال
              </div>
              <motion.button
                onClick={clearFilters}
                className="flex items-center gap-2 text-slate-600 hover:text-gold-600 transition-colors"
                whileHover={{ scale: 1.05 }}
              >
                <X className="w-4 h-4" />
                مسح الفلاتر
              </motion.button>
            </div>
          </motion.div>
        </div>
      </motion.header>

      {/* المحتوى الرئيسي */}
      <main className="container mx-auto px-4 py-8">
        {/* إحصائيات الذكاء الاصطناعي */}
        <motion.section
          className="mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: "إجمالي المشاهدات", value: aiStats.totalViews.toLocaleString(), icon: Eye, color: "text-blue-500" },
              { label: "إجمالي الإعجابات", value: aiStats.totalLikes.toLocaleString(), icon: Heart, color: "text-red-500" },
              { label: "متوسط وقت القراءة", value: `${aiStats.avgReadingTime} د`, icon: Clock, color: "text-green-500" },
              { label: "المقالات المميزة", value: aiStats.featuredCount, icon: Star, color: "text-yellow-500" },
              { label: "إجمالي المقالات", value: aiStats.totalArticles, icon: BookOpen, color: "text-purple-500" }
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                className="bg-white/70 backdrop-blur-sm rounded-xl p-4 text-center border border-gold-200"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 * index }}
                whileHover={{ scale: 1.05, y: -2 }}
              >
                <stat.icon className={cn("w-6 h-6 mx-auto mb-2", stat.color)} />
                <div className="text-2xl font-bold text-slate-800 mb-1">{stat.value}</div>
                <div className="text-sm text-slate-600">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* المقال المميز الرئيسي */}
        {featuredArticle && (
          <motion.section
            className="mb-16"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-slate-800 mb-4 flex items-center justify-center gap-2">
                <Sparkles className="w-8 h-8 text-gold-500" />
                المقال المميز
              </h2>
              <p className="text-slate-600">الأكثر مشاهدة والأعلى تقييماً من مجتمعنا</p>
            </div>
            
            <motion.div
              className="max-w-4xl mx-auto"
              whileHover={{ y: -5 }}
              transition={{ duration: 0.3 }}
            >
              <ArticleCard
                article={featuredArticle}
                variant="featured"
                showImage={true}
                showExcerpt={true}
                showAuthor={true}
                showCategory={true}
                showStats={true}
                showAI={true}
                onClick={handleArticleClick}
                onLike={handleLike}
                onShare={handleShare}
                className="mx-auto transform hover:scale-105 transition-transform duration-300"
              />
            </motion.div>
          </motion.section>
        )}

        {/* ترند الذكاء الاصطناعي */}
        <motion.section
          className="mb-16"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-slate-800 mb-4 flex items-center justify-center gap-2">
              <TrendingUp className="w-8 h-8 text-purple-500" />
              اتجاهات الذكاء الاصطناعي
            </h2>
            <p className="text-slate-600">المقالات الأكثر تفاعلاً مدعومة بتحليلات ذكية</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {processedArticles
              .filter(article => article.ai_sentiment_score && article.ai_sentiment_score > 0.6)
              .slice(0, 3)
              .map((article, index) => (
                <motion.div
                  key={article.id}
                  className="relative group"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="absolute top-3 right-3 z-10">
                    <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      AI مميز
                    </div>
                  </div>
                  <ArticleCard
                    article={article}
                    variant="compact"
                    showImage={true}
                    showExcerpt={true}
                    showAuthor={false}
                    showCategory={true}
                    showStats={true}
                    showAI={true}
                    onClick={handleArticleClick}
                    onLike={handleLike}
                    onShare={handleShare}
                    className="h-full"
                  />
                </motion.div>
              ))}
          </div>
        </motion.section>

        {/* جميع المقالات */}
        <motion.section
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
              <BookOpen className="w-8 h-8 text-gold-500" />
              جميع المقالات
            </h2>
            <div className="text-sm text-slate-600">
              صفحة {currentPage} من {totalPages}
            </div>
          </div>

          {/* شبكة المقالات */}
          <motion.div
            className={cn(
              "grid gap-6",
              viewMode === 'grid' 
                ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" 
                : "grid-cols-1"
            )}
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.05
                }
              }
            }}
            initial="hidden"
            animate="show"
          >
            {paginatedArticles.map((article, index) => (
              <motion.div
                key={article.id}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  show: { opacity: 1, y: 0 }
                }}
                whileHover={{ 
                  y: -5,
                  transition: { duration: 0.2 }
                }}
              >
                <ArticleCard
                  article={article}
                  variant={viewMode === 'grid' ? 'default' : 'minimal'}
                  showImage={true}
                  showExcerpt={viewMode === 'grid'}
                  showAuthor={true}
                  showCategory={true}
                  showStats={true}
                  showAI={true}
                  onClick={handleArticleClick}
                  onLike={handleLike}
                  onShare={handleShare}
                  className="h-full"
                />
              </motion.div>
            ))}
          </motion.div>

          {/* رسالة عدم وجود نتائج */}
          {processedArticles.length === 0 && (
            <motion.div
              className="text-center py-16"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">لم نجد أي مقالات</h3>
              <p className="text-slate-600 mb-4">جرب تغيير معايير البحث أو الفلاتر</p>
              <motion.button
                onClick={clearFilters}
                className="btn-luxury"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                مسح الفلاتر
              </motion.button>
            </motion.div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <motion.div
              className="flex justify-center items-center gap-2 mt-12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
            >
              <motion.button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 rounded-lg border border-gold-200 text-slate-600 hover:bg-gold-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                السابق
              </motion.button>

              <div className="flex gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <motion.button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={cn(
                        "w-10 h-10 rounded-lg transition-colors",
                        currentPage === pageNum
                          ? "bg-gold-500 text-white"
                          : "border border-gold-200 text-slate-600 hover:bg-gold-50"
                      )}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      {pageNum}
                    </motion.button>
                  );
                })}
              </div>

              <motion.button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 rounded-lg border border-gold-200 text-slate-600 hover:bg-gold-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                التالي
              </motion.button>
            </motion.div>
          )}
        </motion.section>

      </main>

      {/* Footer */}
      <motion.footer
        className="bg-gradient-to-r from-slate-900 via-purple-900 to-slate-900 text-white py-12 mt-20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold font-luxury text-gradient-gold mb-4">
              CELIA Articles
            </h3>
            <p className="text-lg text-slate-300 max-w-2xl mx-auto">
              اكتشف عالم الأزياء والتجميل بأسلوب فاخر ومبتكر. نحن نقدم لك أفضل المحتوى المتميز مدعوماً بتقنيات الذكاء الاصطناعي.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="text-xl font-semibold mb-4 text-gold-400">المقالات</h4>
              <ul className="space-y-2 text-slate-300">
                <li><a href="#" className="hover:text-gold-400 transition-colors">الموضة النسائية</a></li>
                <li><a href="#" className="hover:text-gold-400 transition-colors">التجميل والعناية</a></li>
                <li><a href="#" className="hover:text-gold-400 transition-colors">التنسيق والأناقة</a></li>
                <li><a href="#" className="hover:text-gold-400 transition-colors">نصائح وإرشادات</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-xl font-semibold mb-4 text-gold-400">الميزات الذكية</h4>
              <ul className="space-y-2 text-slate-300">
                <li className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  تحليل ذكي للمحتوى
                </li>
                <li className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-400" />
                  ترندات الموضة
                </li>
                <li className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-green-400" />
                  إحصائيات متقدمة
                </li>
                <li className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-red-400" />
                  توصيات مخصصة
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xl font-semibold mb-4 text-gold-400">التقنيات</h4>
              <ul className="space-y-2 text-slate-300">
                <li className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-yellow-400" />
                  AI Content Analysis
                </li>
                <li className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-400" />
                  Smart Scheduling
                </li>
                <li className="flex items-center gap-2">
                  <User className="w-4 h-4 text-green-400" />
                  Personalization
                </li>
                <li className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-purple-400" />
                  Social Features
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xl font-semibold mb-4 text-gold-400">الدعم</h4>
              <ul className="space-y-2 text-slate-300">
                <li><a href="#" className="hover:text-gold-400 transition-colors">مركز المساعدة</a></li>
                <li><a href="#" className="hover:text-gold-400 transition-colors">اتصل بنا</a></li>
                <li><a href="#" className="hover:text-gold-400 transition-colors">سياسة الخصوصية</a></li>
                <li><a href="#" className="hover:text-gold-400 transition-colors">الشروط والأحكام</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-700 pt-8 text-center">
            <p className="text-slate-400">
              © 2024 CELIA Fashion Articles. جميع الحقوق محفوظة. مدعوم بتقنيات الذكاء الاصطناعي المتقدمة.
            </p>
          </div>
        </div>
      </motion.footer>
    </div>
  );
};

export default ArticlesPage;