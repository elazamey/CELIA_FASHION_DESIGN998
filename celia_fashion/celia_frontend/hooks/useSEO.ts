/**
 * Hook مخصص للتحكم في Meta Tags الديناميكية
 * 
 * يوفر واجهة سهلة لإدارة SEO meta tags في صفحات مختلفة
 */

import { useMemo, useState, useEffect } from 'react';
import Head from 'next/head';
import { 
  generateHomeSEO,
  generateProductSEO,
  generateArticleSEO,
  generateCategorySEO,
  generateErrorSEO,
  generateCustomSEO,
  generateBreadcrumbSEO,
  generateFAQSchema,
  generateOrganizationSchema,
  ProductSEO,
  ArticleSEO,
  CategorySEO
} from '../lib/seo/meta';

// تعريف أنواع البيانات
export interface UseSEOOptions {
  title?: string;
  description?: string;
  keywords?: string[];
  images?: string[];
  canonical?: string;
  noindex?: boolean;
  robots?: string;
  type?: 'home' | 'product' | 'article' | 'category' | 'error' | 'custom';
  data?: ProductSEO | ArticleSEO | CategorySEO | any;
  breadcrumbs?: Array<{ name: string; url?: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  customStructuredData?: any;
}

// Hook الرئيسي لإدارة SEO
export function useSEO(options: UseSEOOptions) {
  const seoData = useMemo(() => {
    switch (options.type) {
      case 'home':
        return generateHomeSEO();
      
      case 'product':
        return options.data ? generateProductSEO(options.data as ProductSEO) : generateCustomSEO(options);
      
      case 'article':
        return options.data ? generateArticleSEO(options.data as ArticleSEO) : generateCustomSEO(options);
      
      case 'category':
        return options.data ? generateCategorySEO(options.data as CategorySEO) : generateCustomSEO(options);
      
      case 'error':
        return options.data?.type ? generateErrorSEO(options.data.type) : generateErrorSEO('404');
      
      case 'custom':
      default:
        return generateCustomSEO(options);
    }
  }, [options]);

  // توليد JSON-LD للبيانات المنظمة
  const structuredData = useMemo(() => {
    const schemas = [];

    // إضافة Schema الأساسي للمنظمة
    if (options.type === 'home' || !options.type) {
      schemas.push(generateOrganizationSchema());
    }

    // إضافة Schema للـ breadcrumbs
    if (options.breadcrumbs && options.breadcrumbs.length > 0) {
      schemas.push(generateBreadcrumbSEO(options.breadcrumbs));
    }

    // إضافة Schema للـ FAQ
    if (options.faqs && options.faqs.length > 0) {
      schemas.push(generateFAQSchema(options.faqs));
    }

    // إضافة Schema مخصص
    if (options.customStructuredData) {
      schemas.push(options.customStructuredData);
    }

    return schemas;
  }, [options.breadcrumbs, options.faqs, options.customStructuredData, options.type]);

  return {
    seoData,
    structuredData,
    
    // دوال مساعدة لإدارة الميتا تاغز
    updateTitle: (newTitle: string) => {
      // يمكن استخدامها لإعادة تحديث الـ title ديناميكياً
      document.title = newTitle;
    },
    
    updateMeta: (meta: Partial<UseSEOOptions>) => {
      // يمكن استخدامها لإعادة تحديث الميتا تاغز
      return useSEO({ ...options, ...meta });
    }
  };
}

// مكون Meta Tags للشحن السريع
export function MetaTags({ 
  type, 
  data, 
  title, 
  description, 
  keywords, 
  images, 
  canonical, 
  noindex, 
  robots,
  breadcrumbs,
  faqs,
  customStructuredData 
}: UseSEOOptions) {
  const { seoData, structuredData } = useSEO({
    type,
    data,
    title,
    description,
    keywords,
    images,
    canonical,
    noindex,
    robots,
    breadcrumbs,
    faqs,
    customStructuredData
  });

  return (
    <Head>
      {/* Basic Meta Tags */}
      <title>{seoData.title}</title>
      <meta name="description" content={seoData.description} />
      <meta name="keywords" content={seoData.keywords} />
      <meta name="author" content={seoData.author} />
      <meta name="robots" content={seoData.robots} />
      <meta name="language" content={seoData.language} />
      <meta name="charset" content={seoData.charset} />
      <meta name="viewport" content={seoData.viewport} />
      
      {/* Canonical URL */}
      {seoData.canonical && <link rel="canonical" href={seoData.canonical} />}
      
      {/* Theme and PWA */}
      <meta name="theme-color" content={seoData.themeColor} />
      <meta name="msapplication-TileColor" content={seoData.msapplicationTileColor} />
      <meta name="apple-mobile-web-app-title" content={seoData.appleMobileWebAppTitle} />
      
      {/* Open Graph */}
      <meta property="og:type" content={seoData.openGraph.type} />
      <meta property="og:title" content={seoData.openGraph.title} />
      <meta property="og:description" content={seoData.openGraph.description} />
      <meta property="og:url" content={seoData.openGraph.url} />
      <meta property="og:site_name" content={seoData.openGraph.siteName} />
      <meta property="og:locale" content={seoData.openGraph.locale} />
      
      {/* Open Graph Images */}
      {seoData.openGraph.images?.map((image, index) => (
        <meta 
          key={`og-image-${index}`}
          property="og:image" 
          content={image.url} 
        />
      ))}
      
      {/* Twitter Cards */}
      <meta name="twitter:card" content={seoData.twitter.card} />
      <meta name="twitter:title" content={seoData.twitter.title} />
      <meta name="twitter:description" content={seoData.twitter.description} />
      <meta name="twitter:site" content={seoData.twitter.site} />
      <meta name="twitter:creator" content={seoData.twitter.creator} />
      {seoData.twitter.image && (
        <meta name="twitter:image" content={seoData.twitter.image} />
      )}
      
      {/* JSON-LD Structured Data */}
      {structuredData.map((schema, index) => (
        <script
          key={`structured-data-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema, null, 2)
          }}
        />
      ))}
    </Head>
  );
}

// Hook مبسط للاستخدام السريع
export function usePageSEO(type: 'home' | 'product' | 'article' | 'category', data?: any) {
  return useSEO({ type, data });
}

// Hook للميتا تاغز المخصصة
export function useCustomSEO(options: Omit<UseSEOOptions, 'type'>) {
  return useSEO({ ...options, type: 'custom' });
}

// Hook للصفحات الديناميكية
export function useDynamicSEO(type: 'product' | 'article' | 'category', data: any) {
  return useSEO({ type, data });
}

// دوال مساعدة لتحسين الأداء
export const seoUtils = {
  // توليد URL كونيلي
  generateCanonical: (path: string) => `https://celia-fashion.vercel.app${path}`,
  
  // توليد عنوان من نص
  generateTitle: (text: string, siteName = 'CELIA FASHION') => 
    `${text} - ${siteName}`,
  
  // توليد وصف من نص
  generateDescription: (text: string, maxLength = 160) => 
    text.length > maxLength ? `${text.substring(0, maxLength)}...` : text,
  
  // تحسين الكلمات المفتاحية
  optimizeKeywords: (keywords: string[]) => 
    [...new Set(keywords.map(k => k.trim().toLowerCase()))],
  
  // التحقق من صحة URL
  isValidURL: (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }
};

// Hook لتحسين الصور للـ Open Graph
export function useOGImage(imageUrl?: string, title?: string) {
  return useMemo(() => {
    const defaultImage = '/images/og-image.jpg';
    const image = imageUrl || defaultImage;
    
    return {
      url: image,
      width: 1200,
      height: 630,
      alt: title || 'CELIA FASHION'
    };
  }, [imageUrl, title]);
}

// Hook لإدارة breadcrumbs ديناميكياً
export function useBreadcrumbs(items: Array<{ name: string; href?: string }>) {
  return useMemo(() => {
    return items.map((item, index) => ({
      ...item,
      href: item.href || (index === 0 ? '/' : `#${item.name.toLowerCase().replace(/\s+/g, '-')}`)
    }));
  }, [items]);
}

// Hook لتحسين SEO في وقت التحميل
export function useLazySEO(options: UseSEOOptions) {
  const [isLoaded, setIsLoaded] = useState(false);
  const seoData = useSEO(options);

  useEffect(() => {
    // محاكاة تحميل البيانات
    const timer = setTimeout(() => {
      setIsLoaded(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  return {
    seoData,
    isLoaded,
    // تأخير عرض المحتوى حتى تحميل البيانات
    shouldShowContent: isLoaded || !options.data
  };
}

// دالة لتتبع SEO performance
export function trackSEO(seoData: any, performance: 'good' | 'warning' | 'error') {
  const metrics = {
    titleLength: seoData.title?.length || 0,
    descriptionLength: seoData.description?.length || 0,
    keywordsCount: seoData.keywords?.split(',').length || 0,
    hasCanonical: !!seoData.canonical,
    hasOG: !!seoData.openGraph,
    hasStructuredData: !!seoData.structuredData
  };

  const warnings = [];

  if (metrics.titleLength < 30 || metrics.titleLength > 60) {
    warnings.push(`Title length (${metrics.titleLength}) should be between 30-60 characters`);
  }

  if (metrics.descriptionLength < 120 || metrics.descriptionLength > 160) {
    warnings.push(`Description length (${metrics.descriptionLength}) should be between 120-160 characters`);
  }

  if (metrics.keywordsCount < 3 || metrics.keywordsCount > 10) {
    warnings.push(`Keywords count (${metrics.keywordsCount}) should be between 3-10 keywords`);
  }

  if (warnings.length > 0) {
    console.warn('SEO Performance Warning:', warnings);
  }

  return {
    metrics,
    performance,
    warnings,
    score: calculateSEOScore(metrics, performance)
  };
}

// حساب درجة SEO
function calculateSEOScore(metrics: any, performance: string) {
  let score = 100;

  if (metrics.titleLength < 30 || metrics.titleLength > 60) score -= 10;
  if (metrics.descriptionLength < 120 || metrics.descriptionLength > 160) score -= 15;
  if (metrics.keywordsCount < 3 || metrics.keywordsCount > 10) score -= 10;
  if (!metrics.hasCanonical) score -= 10;
  if (!metrics.hasOG) score -= 15;
  if (!metrics.hasStructuredData) score -= 5;

  if (performance === 'warning') score -= 20;
  if (performance === 'error') score -= 40;

  return Math.max(0, score);
}