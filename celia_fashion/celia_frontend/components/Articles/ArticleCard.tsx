import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  User,
  Tag,
  Eye,
  Heart,
  Share,
  Clock,
  TrendingUp,
  Star,
  BookOpen,
  ArrowRight,
  Sparkles,
  BarChart3,
  MessageCircle
} from 'lucide-react';
import { ArticleSummary, ArticleCardProps, ArticleCardVariant } from '@/types/article';
import { cn } from '@/lib/utils';

/**
 * ArticleCard Component - كارت مقال فاخر ثلاثي الأبعاد
 * 
 * مميزات التصميم:
 * - تأثيرات ثلاثية الأبعاد متطورة
 * - انتقالات سلسة
 * - دعم عدة variants
 * - عرض محتوى الذكاء الاصطناعي
 * - تصميم responsive
 * - تأثيرات hover متقدمة
 */

const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  variant = 'default',
  showImage = true,
  showExcerpt = true,
  showAuthor = true,
  showCategory = true,
  showStats = true,
  showAI = true,
  className,
  onClick,
  onLike,
  onShare
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  // إعداد variants للتصميم
  const getVariantStyles = (): Record<ArticleCardVariant, string> => ({
    default: 'min-h-[400px] max-w-sm',
    featured: 'min-h-[500px] max-w-lg',
    compact: 'min-h-[280px] max-w-xs',
    minimal: 'min-h-[320px] max-w-md'
  });

  // حساب مؤشر المشاعر للذكاء الاصطناعي
  const getSentimentColor = (score?: number) => {
    if (score === undefined) return 'text-gray-400';
    if (score > 0.3) return 'text-emerald-500';
    if (score > 0) return 'text-lime-500';
    if (score > -0.3) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getSentimentLabel = (score?: number) => {
    if (score === undefined) return 'غير محدد';
    if (score > 0.3) return 'إيجابي جداً';
    if (score > 0) return 'إيجابي';
    if (score > -0.3) return 'محايد';
    return 'سلبي';
  };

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

  // معالج النقر
  const handleClick = () => {
    if (onClick) onClick(article);
  };

  // معالج الإعجاب
  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLiked(!isLiked);
    if (onLike) onLike(article);
  };

  // معالج المشاركة
  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onShare) onShare(article);
  };

  return (
    <motion.div
      className={cn(
        'relative group cursor-pointer perspective-1000',
        getVariantStyles()[variant],
        className
      )}
      whileHover={{ y: -8, rotateY: 5, rotateX: 5 }}
      whileTap={{ scale: 0.98 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={handleClick}
      style={{
        transformStyle: 'preserve-3d',
        transform: isHovered ? 'rotateY(10deg) rotateX(5deg)' : 'rotateY(0deg) rotateX(0deg)'
      }}
    >
      {/* الخلفية ثلاثية الأبعاد */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-blue-900/20 to-indigo-900/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100"
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />

      {/* الكارت الرئيسي */}
      <motion.div
        className="relative h-full bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 overflow-hidden"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{
          boxShadow: isHovered 
            ? '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.1)'
            : '0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
        }}
        transition={{ duration: 0.3 }}
      >
        {/* شارة المقال المميز */}
        {article.is_featured && (
          <motion.div
            className="absolute top-4 right-4 z-20"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: 'spring' }}
          >
            <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg">
              <Star className="w-3 h-3 fill-current" />
              مميز
            </div>
          </motion.div>
        )}

        {/* الصورة الرئيسية */}
        {showImage && article.featured_image && (
          <motion.div
            className="relative h-48 overflow-hidden"
            style={{ transform: 'translateZ(20px)' }}
          >
            <motion.img
              src={article.featured_image}
              alt={article.title}
              className="w-full h-full object-cover"
              onLoad={() => setImageLoaded(true)}
              whileHover={{ scale: 1.1 }}
              transition={{ duration: 0.6 }}
            />
            
            {/* طبقة التدرج */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            
            {/* وقت القراءة من الذكاء الاصطناعي */}
            {showAI && article.ai_reading_time && (
              <motion.div
                className="absolute bottom-3 left-3 bg-black/50 backdrop-blur-sm text-white px-2 py-1 rounded-lg text-xs flex items-center gap-1"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Clock className="w-3 h-3" />
                {article.ai_reading_time} دقيقة
              </motion.div>
            )}

            {/* مؤشر المشاعر */}
            {showAI && article.ai_sentiment_score !== undefined && (
              <motion.div
                className={cn(
                  'absolute bottom-3 right-3 px-2 py-1 rounded-lg text-xs font-medium backdrop-blur-sm',
                  getSentimentColor(article.ai_sentiment_score),
                  'bg-white/90'
                )}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 }}
              >
                <Sparkles className="w-3 h-3 inline mr-1" />
                {getSentimentLabel(article.ai_sentiment_score)}
              </motion.div>
            )}
          </motion.div>
        )}

        {/* المحتوى */}
        <div className="p-6 space-y-4" style={{ transform: 'translateZ(10px)' }}>
          {/* الفئة */}
          {showCategory && article.category_name && (
            <motion.div
              className="flex items-center gap-2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Tag className="w-4 h-4 text-indigo-500" />
              <span className="text-sm text-indigo-600 font-medium bg-indigo-50 px-2 py-1 rounded-full">
                {article.category_name}
              </span>
            </motion.div>
          )}

          {/* العنوان */}
          <motion.h3
            className="text-xl font-bold text-gray-900 line-clamp-2 leading-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {article.title}
          </motion.h3>

          {/* الملخص */}
          {showExcerpt && article.excerpt && (
            <motion.p
              className="text-gray-600 line-clamp-3 text-sm leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {article.excerpt}
            </motion.p>
          )}

          {/* الكلمات المفتاحية المولدة */}
          {showAI && article.ai_generated_tags && article.ai_generated_tags.length > 0 && (
            <motion.div
              className="flex flex-wrap gap-1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              {article.ai_generated_tags.slice(0, 3).map((tag, index) => (
                <span
                  key={index}
                  className="text-xs bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 px-2 py-1 rounded-full font-medium"
                >
                  #{tag}
                </span>
              ))}
            </motion.div>
          )}

          {/* معلومات الكاتب */}
          {showAuthor && (
            <motion.div
              className="flex items-center gap-2 text-sm text-gray-500"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <User className="w-4 h-4" />
              <span className="font-medium">{article.author_name}</span>
              <span>•</span>
              <Calendar className="w-4 h-4" />
              <span>{formatDate(article.created_at)}</span>
            </motion.div>
          )}

          {/* الإحصائيات */}
          {showStats && (
            <motion.div
              className="flex items-center justify-between pt-4 border-t border-gray-100"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  <span>{formatNumber(article.view_count)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Heart className="w-4 h-4" />
                  <span>{formatNumber(article.like_count)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MessageCircle className="w-4 h-4" />
                  <span>{formatNumber(article.comment_count)}</span>
                </div>
                {article.word_count > 0 && (
                  <div className="flex items-center gap-1">
                    <BookOpen className="w-4 h-4" />
                    <span>{formatNumber(article.word_count)} كلمة</span>
                  </div>
                )}
              </div>

              {/* أزرار التفاعل */}
              <div className="flex items-center gap-2">
                <motion.button
                  onClick={handleLike}
                  className={cn(
                    'p-2 rounded-full transition-all duration-200',
                    isLiked 
                      ? 'bg-red-100 text-red-500' 
                      : 'bg-gray-100 text-gray-500 hover:bg-red-100 hover:text-red-500'
                  )}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Heart className={cn('w-4 h-4', isLiked && 'fill-current')} />
                </motion.button>

                <motion.button
                  onClick={handleShare}
                  className="p-2 rounded-full bg-gray-100 text-gray-500 hover:bg-blue-100 hover:text-blue-500 transition-all duration-200"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Share className="w-4 h-4" />
                </motion.button>

                <motion.div
                  className="p-2 text-blue-500"
                  animate={{ x: isHovered ? 5 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ArrowRight className="w-4 h-4" />
                </motion.div>
              </div>
            </motion.div>
          )}
        </div>

        {/* تأثير التألق عند التحويم */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12"
          animate={{
            x: isHovered ? ['-100%', '100%'] : '-100%'
          }}
          transition={{
            duration: 0.8,
            ease: 'easeInOut'
          }}
        />
      </motion.div>
    </motion.div>
  );
};

export default ArticleCard;