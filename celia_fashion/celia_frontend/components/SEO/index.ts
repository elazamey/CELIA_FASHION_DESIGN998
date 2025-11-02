/**
 * CELIA Fashion - SEO Components Index
 * فهرس جميع مكونات SEO
 */

// Core SEO Components
export { 
  SEOMeta, 
  ProductSEOMeta, 
  ArticleSEOMeta, 
  CategorySEOMeta, 
  SocialShare, 
  useSEO 
} from './SEOMeta';

// Product SEO Components
export { 
  ProductSEO, 
  ProductSEOInfo, 
  ProductSocialShare 
} from './ProductSEO';

// Article SEO Components
export { 
  ArticleSEO, 
  ArticleSEOInfo, 
  ArticleSocialShare 
} from './ArticleSEO';

// Advanced SEO Manager
export { 
  SEOManager, 
  AdvancedSEO, 
  OptimizedImage, 
  SEOAnalyzer, 
  SEOConfig, 
  useSEO as useAdvancedSEO 
} from './SEOManager';

// Core Social Meta Generator
export { 
  SocialMetaGenerator,
  ProductSEOData,
  ArticleSEOData,
  SEOConfig,
  SocialMetaTags,
  defaultSEOConfig,
  socialMetaGenerator 
} from '@/lib/seo/social-meta';

// Open Graph Image Generator
export { 
  generateProductOGImage,
  generateArticleOGImage,
  generateCategoryOGImage,
  generateHomepageOGImage,
  size as OGImageSize,
  type OGImageType,
  type ProductOGData,
  type ArticleOGData,
  type CategoryOGData
} from '@/lib/seo/og-image-generator';

// Re-export everything for easy imports
export * from './SEOMeta';
export * from './ProductSEO';
export * from './ArticleSEO';
export * from './SEOManager';
export * from '@/lib/seo/social-meta';
export * from '@/lib/seo/og-image-generator';

// Utility functions
export const seoUtils = {
  /**
   * دالة مساعدة لتوليد URL محسن للصورة
   */
  generateImageUrl: (imagePath: string, width = 1200, height = 630) => {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://celia-fashion.com';
    if (!imagePath) return `${baseUrl}/images/og-default.jpg`;
    
    if (imagePath.startsWith('http')) return imagePath;
    
    const separator = imagePath.includes('?') ? '&' : '?';
    return `${baseUrl}${imagePath}${separator}w=${width}&h=${height}&fit=crop&auto=format`;
  },

  /**
   * دالة مساعدة لتنظيف النص
   */
  sanitizeText: (text: string, maxLength = 160) => {
    return text
      .replace(/[^\w\sأ-ي.,-]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, maxLength);
  },

  /**
   * دالة مساعدة لتحليل المحتوى
   */
  analyzeContent: (content: string) => {
    const wordCount = content.split(/\s+/).length;
    const readingTime = Math.ceil(wordCount / 200);
    
    // حساب كثافة الكلمات المفتاحية
    const keywords = content.match(/\b\w+\b/g) || [];
    const keywordFrequency: Record<string, number> = {};
    
    keywords.forEach(word => {
      const normalizedWord = word.toLowerCase();
      keywordFrequency[normalizedWord] = (keywordFrequency[normalizedWord] || 0) + 1;
    });

    const topKeywords = Object.entries(keywordFrequency)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([word, count]) => ({ word, count }));

    return {
      wordCount,
      readingTime,
      topKeywords,
      charCount: content.length,
      sentences: content.split(/[.!?]+/).filter(s => s.trim().length > 0).length
    };
  },

  /**
   * دالة مساعدة لتقييم SEO
   */
  evaluateSEO: (title: string, description: string, content: string, keywords: string[] = []) => {
    let score = 0;
    const suggestions: string[] = [];

    // تقييم العنوان
    if (title.length >= 50 && title.length <= 60) {
      score += 20;
    } else {
      suggestions.push('حسن طول العنوان (50-60 حرف)');
    }

    // تقييم الوصف
    if (description.length >= 120 && description.length <= 160) {
      score += 20;
    } else {
      suggestions.push('حسن طول الوصف (120-160 حرف)');
    }

    // تقييم المحتوى
    if (content.split(/\s+/).length >= 300) {
      score += 20;
    } else {
      suggestions.push('أضف المزيد من المحتوى (300+ كلمة)');
    }

    // تقييم الكلمات المفتاحية
    if (keywords.length >= 3 && keywords.length <= 7) {
      score += 20;
    } else {
      suggestions.push('استخدم 3-7 كلمات مفتاحية');
    }

    // تقييم كثافة المحتوى
    const contentAnalysis = seoUtils.analyzeContent(content);
    if (contentAnalysis.sentences > 5) {
      score += 20;
    } else {
      suggestions.push('قسم المحتوى إلى فقرات أكثر');
    }

    let grade = 'F';
    if (score >= 80) grade = 'A';
    else if (score >= 70) grade = 'B';
    else if (score >= 60) grade = 'C';
    else if (score >= 50) grade = 'D';

    return {
      score,
      grade,
      suggestions,
      analysis: contentAnalysis
    };
  }
};

// Constants
export const SEO_CONFIG = {
  IMAGE_DIMENSIONS: {
    PRODUCT: { width: 1200, height: 630 },
    ARTICLE: { width: 1200, height: 630 },
    CATEGORY: { width: 1200, height: 630 },
    HOMEPAGE: { width: 1200, height: 630 }
  },
  
  TEXT_LIMITS: {
    TITLE: { min: 50, max: 60 },
    DESCRIPTION: { min: 120, max: 160 },
    KEYWORDS: { min: 3, max: 10 },
    CONTENT: { min: 300, max: 2000 }
  },

  SOCIAL_PLATFORMS: {
    FACEBOOK: {
      name: 'Facebook',
      shareUrl: 'https://www.facebook.com/sharer/sharer.php',
      supportedImageTypes: ['image/jpeg', 'image/png', 'image/gif'],
      maxImageSize: '8MB'
    },
    TWITTER: {
      name: 'Twitter',
      shareUrl: 'https://twitter.com/intent/tweet',
      supportedImageTypes: ['image/jpeg', 'image/png', 'image/gif'],
      maxImageSize: '5MB'
    },
    LINKEDIN: {
      name: 'LinkedIn',
      shareUrl: 'https://www.linkedin.com/sharing/share-offsite',
      supportedImageTypes: ['image/jpeg', 'image/png'],
      maxImageSize: '5MB'
    }
  }
};

export default {
  // Components
  SEOMeta,
  ProductSEOMeta,
  ArticleSEOMeta,
  CategorySEOMeta,
  SocialShare,
  ProductSEO,
  ProductSEOInfo,
  ProductSocialShare,
  ArticleSEO,
  ArticleSEOInfo,
  ArticleSocialShare,
  SEOManager,
  AdvancedSEO,
  OptimizedImage,
  SEOAnalyzer,
  SEOConfig,
  
  // Utils
  seoUtils,
  SEO_CONFIG,
  
  // Core
  useSEO,
  useAdvancedSEO,
  socialMetaGenerator
};