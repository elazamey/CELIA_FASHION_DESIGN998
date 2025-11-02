/**
 * CELIA Fashion - Open Graph & Twitter Cards System
 * نظام Open Graph و Twitter Cards شامل لمشروع CELIA Fashion
 */

export interface ProductSEOData {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  currency: string;
  category: string;
  brand: string;
  images: string[];
  availability: 'in_stock' | 'out_of_stock' | 'pre_order';
  rating?: number;
  reviewCount?: number;
  tags: string[];
  colors?: string[];
  sizes?: string[];
  sku?: string;
}

export interface ArticleSEOData {
  id: string;
  title: string;
  description: string;
  content: string;
  excerpt: string;
  author: {
    name: string;
    avatar?: string;
    bio?: string;
  };
  publishedAt: string;
  updatedAt?: string;
  category: string;
  tags: string[];
  readingTime: number;
  featuredImage?: string;
  images: string[];
  views?: number;
  likes?: number;
  language: string;
}

export interface SEOConfig {
  baseUrl: string;
  siteName: string;
  locale: string;
  defaultImage: string;
  twitterHandle: string;
  facebookAppId: string;
  linkedinHandle?: string;
  instagramHandle?: string;
  organizationName: string;
  logo: string;
}

export interface SocialMetaTags {
  // Basic Meta Tags
  title: string;
  description: string;
  keywords?: string;
  robots?: string;
  author?: string;
  language?: string;
  canonical?: string;
  
  // Open Graph Tags
  ogTitle?: string;
  ogDescription?: string;
  ogType?: string;
  ogUrl?: string;
  ogSiteName?: string;
  ogLocale?: string;
  ogImage?: string;
  ogImageWidth?: string;
  ogImageHeight?: string;
  ogImageType?: string;
  ogVideo?: string;
  ogVideoWidth?: string;
  ogVideoHeight?: string;
  ogVideoType?: string;
  
  // Product Specific OG Tags
  productPrice?: string;
  productCurrency?: string;
  productAvailability?: string;
  productBrand?: string;
  productCategory?: string;
  productCondition?: string;
  
  // Article Specific OG Tags
  articlePublishedTime?: string;
  articleModifiedTime?: string;
  articleAuthor?: string;
  articleSection?: string;
  articleTags?: string;
  
  // Twitter Cards
  twitterCard?: string;
  twitterSite?: string;
  twitterCreator?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  twitterImageAlt?: string;
  twitterPlayer?: string;
  twitterPlayerWidth?: string;
  twitterPlayerHeight?: string;
  
  // Additional Meta Tags
  msapplicationTileColor?: string;
  msapplicationTileImage?: string;
  themeColor?: string;
  appleMobileWebAppCapable?: string;
  appleMobileWebAppStatusBarStyle?: string;
  appleMobileWebAppTitle?: string;
  formatDetection?: string;
  
  // JSON-LD Schema
  jsonLd?: Record<string, any>;
}

class SocialMetaGenerator {
  private config: SEOConfig;
  private defaultImage = '/images/og-default.jpg';

  constructor(config: SEOConfig) {
    this.config = config;
  }

  /**
   * دالة مساعدة لتنظيف النصوص وإزالة الرموز الخاصة
   */
  private sanitizeText(text: string, maxLength = 160): string {
    return text
      .replace(/[^\w\sأ-ي.,-]/g, '') // إزالة الرموز الخاصة مع الحفاظ على العربية
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, maxLength);
  }

  /**
   * دالة لتوليد URL للصورة مع التحسين
   */
  private generateImageUrl(imagePath: string, width = 1200, height = 630): string {
    if (!imagePath) return this.config.defaultImage;
    
    // إذا كان URL مطلق، إرجاعه كما هو
    if (imagePath.startsWith('http')) return imagePath;
    
    // إضافة معاملات التحسين للصور
    const separator = imagePath.includes('?') ? '&' : '?';
    return `${this.config.baseUrl}${imagePath}${separator}w=${width}&h=${height}&fit=crop&auto=format`;
  }

  /**
   * توليد Open Graph و Twitter Cards للمنتجات
   */
  generateProductMeta(product: ProductSEOData): SocialMetaTags {
    const sanitizedTitle = this.sanitizeText(product.name, 70);
    const sanitizedDescription = this.sanitizeText(product.description, 200);
    const primaryImage = product.images[0] || this.config.defaultImage;
    
    return {
      // Basic Meta Tags
      title: `${product.name} | ${this.config.siteName}`,
      description: sanitizedDescription,
      keywords: product.tags.join(', '),
      canonical: `${this.config.baseUrl}/products/${product.id}`,
      
      // Open Graph Tags
      ogTitle: sanitizedTitle,
      ogDescription: sanitizedDescription,
      ogType: 'product',
      ogUrl: `${this.config.baseUrl}/products/${product.id}`,
      ogSiteName: this.config.siteName,
      ogLocale: this.config.locale,
      ogImage: this.generateImageUrl(primaryImage),
      ogImageWidth: '1200',
      ogImageHeight: '630',
      ogImageType: 'image/jpeg',
      
      // Product Specific OG Tags
      productPrice: product.price.toString(),
      productCurrency: product.currency,
      productAvailability: product.availability,
      productBrand: product.brand,
      productCategory: product.category,
      productCondition: 'new',
      
      // Twitter Cards
      twitterCard: 'summary_large_image',
      twitterSite: this.config.twitterHandle,
      twitterTitle: sanitizedTitle,
      twitterDescription: sanitizedDescription,
      twitterImage: this.generateImageUrl(primaryImage),
      twitterImageAlt: `${product.name} - ${this.config.siteName}`,
      
      // JSON-LD Schema for Product
      jsonLd: {
        '@context': 'https://schema.org/',
        '@type': 'Product',
        name: product.name,
        description: product.description,
        image: product.images.map(img => this.generateImageUrl(img)),
        brand: {
          '@type': 'Brand',
          name: product.brand
        },
        category: product.category,
        sku: product.sku,
        offers: {
          '@type': 'Offer',
          url: `${this.config.baseUrl}/products/${product.id}`,
          priceCurrency: product.currency,
          price: product.price.toString(),
          priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          itemCondition: 'https://schema.org/NewCondition',
          availability: product.availability === 'in_stock' 
            ? 'https://schema.org/InStock' 
            : 'https://schema.org/OutOfStock',
          seller: {
            '@type': 'Organization',
            name: this.config.organizationName
          }
        },
        aggregateRating: product.rating && product.reviewCount ? {
          '@type': 'AggregateRating',
          ratingValue: product.rating.toString(),
          reviewCount: product.reviewCount.toString(),
          bestRating: '5',
          worstRating: '1'
        } : undefined
      }
    };
  }

  /**
   * توليد Open Graph و Twitter Cards للمقالات
   */
  generateArticleMeta(article: ArticleSEOData): SocialMetaTags {
    const sanitizedTitle = this.sanitizeText(article.title, 70);
    const sanitizedDescription = this.sanitizeText(article.description, 200);
    const featuredImage = article.featuredImage || article.images[0] || this.config.defaultImage;
    
    return {
      // Basic Meta Tags
      title: `${article.title} | ${this.config.siteName}`,
      description: sanitizedDescription,
      keywords: article.tags.join(', '),
      author: article.author.name,
      language: article.language,
      canonical: `${this.config.baseUrl}/articles/${article.id}`,
      
      // Open Graph Tags
      ogTitle: sanitizedTitle,
      ogDescription: sanitizedDescription,
      ogType: 'article',
      ogUrl: `${this.config.baseUrl}/articles/${article.id}`,
      ogSiteName: this.config.siteName,
      ogLocale: this.config.locale,
      ogImage: this.generateImageUrl(featuredImage),
      ogImageWidth: '1200',
      ogImageHeight: '630',
      ogImageType: 'image/jpeg',
      
      // Article Specific OG Tags
      articlePublishedTime: article.publishedAt,
      articleModifiedTime: article.updatedAt || article.publishedAt,
      articleAuthor: article.author.name,
      articleSection: article.category,
      articleTags: article.tags.join(', '),
      
      // Twitter Cards
      twitterCard: 'summary_large_image',
      twitterSite: this.config.twitterHandle,
      twitterCreator: `@${article.author.name.replace(/\s+/g, '')}`,
      twitterTitle: sanitizedTitle,
      twitterDescription: sanitizedDescription,
      twitterImage: this.generateImageUrl(featuredImage),
      twitterImageAlt: article.title,
      
      // JSON-LD Schema for Article
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: article.title,
        description: article.description,
        image: this.generateImageUrl(featuredImage),
        datePublished: article.publishedAt,
        dateModified: article.updatedAt || article.publishedAt,
        author: {
          '@type': 'Person',
          name: article.author.name,
          description: article.author.bio,
          image: article.author.avatar
        },
        publisher: {
          '@type': 'Organization',
          name: this.config.organizationName,
          logo: {
            '@type': 'ImageObject',
            url: this.config.logo
          }
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `${this.config.baseUrl}/articles/${article.id}`
        },
        articleSection: article.category,
        keywords: article.tags.join(', '),
        wordCount: article.content.split(' ').length,
        timeRequired: `PT${Math.ceil(article.readingTime)}M`,
        url: `${this.config.baseUrl}/articles/${article.id}`,
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['.article-title', '.article-content h2', '.article-content h3']
        }
      }
    };
  }

  /**
   * توليد Meta Tags للصفحات العامة
   */
  generatePageMeta(
    title: string,
    description: string,
    type: 'website' | 'profile' | 'product' | 'article' = 'website',
    image?: string,
    canonical?: string
  ): SocialMetaTags {
    const sanitizedTitle = this.sanitizeText(title, 70);
    const sanitizedDescription = this.sanitizeText(description, 200);
    const ogImage = this.generateImageUrl(image || this.config.defaultImage);
    
    return {
      title: `${sanitizedTitle} | ${this.config.siteName}`,
      description: sanitizedDescription,
      canonical: canonical || this.config.baseUrl,
      
      // Open Graph Tags
      ogTitle: sanitizedTitle,
      ogDescription: sanitizedDescription,
      ogType: type,
      ogUrl: canonical || this.config.baseUrl,
      ogSiteName: this.config.siteName,
      ogLocale: this.config.locale,
      ogImage,
      ogImageWidth: '1200',
      ogImageHeight: '630',
      ogImageType: 'image/jpeg',
      
      // Twitter Cards
      twitterCard: 'summary_large_image',
      twitterSite: this.config.twitterHandle,
      twitterTitle: sanitizedTitle,
      twitterDescription: sanitizedDescription,
      twitterImage: ogImage,
      twitterImageAlt: sanitizedTitle,
      
      // Theme Colors
      msapplicationTileColor: '#F4D04B',
      msapplicationTileImage: this.config.logo,
      themeColor: '#F4D04B',
      appleMobileWebAppCapable: 'yes',
      appleMobileWebAppStatusBarStyle: 'default',
      appleMobileWebAppTitle: this.config.siteName,
      formatDetection: 'telephone=no'
    };
  }

  /**
   * توليد Meta Tags للفئات
   */
  generateCategoryMeta(
    categoryName: string,
    description: string,
    image?: string,
    itemCount?: number
  ): SocialMetaTags {
    const title = `مجموعة ${categoryName} - ${this.config.siteName}`;
    const desc = description || `اكتشف مجموعتنا الرائعة من ${categoryName}. ${itemCount ? `${itemCount} منتج متوفر.` : ''}`;
    
    return {
      ...this.generatePageMeta(title, desc, 'website', image),
      
      // Category specific JSON-LD
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: categoryName,
        description: desc,
        url: `${this.config.baseUrl}/categories/${categoryName.toLowerCase().replace(/\s+/g, '-')}`,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: itemCount,
          itemListElement: []
        }
      }
    };
  }

  /**
   * توليد Meta Tags لمشاركة وسائل التواصل الاجتماعي
   */
  generateSocialShareMeta(
    url: string,
    title: string,
    description: string,
    image?: string,
    shareType: 'article' | 'product' | 'general' = 'general'
  ): SocialMetaTags {
    return {
      // Open Graph for Social Sharing
      ogTitle: this.sanitizeText(title, 70),
      ogDescription: this.sanitizeText(description, 200),
      ogType: shareType === 'article' ? 'article' : shareType === 'product' ? 'product' : 'website',
      ogUrl: url,
      ogImage: this.generateImageUrl(image || this.config.defaultImage),
      ogImageWidth: '1200',
      ogImageHeight: '630',
      ogImageType: 'image/jpeg',
      
      // Twitter Cards for Social Sharing
      twitterCard: 'summary_large_image',
      twitterTitle: this.sanitizeText(title, 70),
      twitterDescription: this.sanitizeText(description, 200),
      twitterImage: this.generateImageUrl(image || this.config.defaultImage),
      twitterImageAlt: title,
      
      // Enhanced social sharing data
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': shareType === 'article' ? 'Article' : shareType === 'product' ? 'Product' : 'WebPage',
        name: title,
        description: description,
        url: url,
        image: this.generateImageUrl(image || this.config.defaultImage)
      }
    };
  }

  /**
   * تحويل Meta Tags إلى HTML
   */
  generateMetaTagsHTML(meta: SocialMetaTags): string {
    const tags: string[] = [];
    
    // Basic Meta Tags
    if (meta.title) tags.push(`<title>${meta.title}</title>`);
    if (meta.description) tags.push(`<meta name="description" content="${meta.description}">`);
    if (meta.keywords) tags.push(`<meta name="keywords" content="${meta.keywords}">`);
    if (meta.robots) tags.push(`<meta name="robots" content="${meta.robots}">`);
    if (meta.author) tags.push(`<meta name="author" content="${meta.author}">`);
    if (meta.language) tags.push(`<meta name="language" content="${meta.language}">`);
    if (meta.canonical) tags.push(`<link rel="canonical" href="${meta.canonical}">`);
    
    // Open Graph Tags
    if (meta.ogTitle) tags.push(`<meta property="og:title" content="${meta.ogTitle}">`);
    if (meta.ogDescription) tags.push(`<meta property="og:description" content="${meta.ogDescription}">`);
    if (meta.ogType) tags.push(`<meta property="og:type" content="${meta.ogType}">`);
    if (meta.ogUrl) tags.push(`<meta property="og:url" content="${meta.ogUrl}">`);
    if (meta.ogSiteName) tags.push(`<meta property="og:site_name" content="${meta.ogSiteName}">`);
    if (meta.ogLocale) tags.push(`<meta property="og:locale" content="${meta.ogLocale}">`);
    if (meta.ogImage) tags.push(`<meta property="og:image" content="${meta.ogImage}">`);
    if (meta.ogImageWidth) tags.push(`<meta property="og:image:width" content="${meta.ogImageWidth}">`);
    if (meta.ogImageHeight) tags.push(`<meta property="og:image:height" content="${meta.ogImageHeight}">`);
    if (meta.ogImageType) tags.push(`<meta property="og:image:type" content="${meta.ogImageType}">`);
    
    // Product Specific OG Tags
    if (meta.productPrice) tags.push(`<meta property="product:price:amount" content="${meta.productPrice}">`);
    if (meta.productCurrency) tags.push(`<meta property="product:price:currency" content="${meta.productCurrency}">`);
    if (meta.productAvailability) tags.push(`<meta property="product:availability" content="${meta.productAvailability}">`);
    if (meta.productBrand) tags.push(`<meta property="product:brand" content="${meta.productBrand}">`);
    if (meta.productCategory) tags.push(`<meta property="product:category" content="${meta.productCategory}">`);
    
    // Article Specific OG Tags
    if (meta.articlePublishedTime) tags.push(`<meta property="article:published_time" content="${meta.articlePublishedTime}">`);
    if (meta.articleModifiedTime) tags.push(`<meta property="article:modified_time" content="${meta.articleModifiedTime}">`);
    if (meta.articleAuthor) tags.push(`<meta property="article:author" content="${meta.articleAuthor}">`);
    if (meta.articleSection) tags.push(`<meta property="article:section" content="${meta.articleSection}">`);
    if (meta.articleTags) tags.push(`<meta property="article:tag" content="${meta.articleTags}">`);
    
    // Twitter Cards
    if (meta.twitterCard) tags.push(`<meta name="twitter:card" content="${meta.twitterCard}">`);
    if (meta.twitterSite) tags.push(`<meta name="twitter:site" content="${meta.twitterSite}">`);
    if (meta.twitterCreator) tags.push(`<meta name="twitter:creator" content="${meta.twitterCreator}">`);
    if (meta.twitterTitle) tags.push(`<meta name="twitter:title" content="${meta.twitterTitle}">`);
    if (meta.twitterDescription) tags.push(`<meta name="twitter:description" content="${meta.twitterDescription}">`);
    if (meta.twitterImage) tags.push(`<meta name="twitter:image" content="${meta.twitterImage}">`);
    if (meta.twitterImageAlt) tags.push(`<meta name="twitter:image:alt" content="${meta.twitterImageAlt}">`);
    
    // Additional Meta Tags
    if (meta.msapplicationTileColor) tags.push(`<meta name="msapplication-TileColor" content="${meta.msapplicationTileColor}">`);
    if (meta.msapplicationTileImage) tags.push(`<meta name="msapplication-TileImage" content="${meta.msapplicationTileImage}">`);
    if (meta.themeColor) tags.push(`<meta name="theme-color" content="${meta.themeColor}">`);
    
    // JSON-LD Schema
    if (meta.jsonLd) {
      tags.push(`<script type="application/ld+json">${JSON.stringify(meta.jsonLd, null, 2)}</script>`);
    }
    
    return tags.join('\n');
  }
}

// إعدادات افتراضية لمشروع CELIA Fashion
export const defaultSEOConfig: SEOConfig = {
  baseUrl: 'https://celia-fashion.com',
  siteName: 'CELIA Fashion',
  locale: 'ar_AR',
  defaultImage: '/images/og-default.jpg',
  twitterHandle: '@CeliaFashion',
  facebookAppId: '123456789012345',
  linkedinHandle: 'celia-fashion',
  instagramHandle: '@celia.fashion',
  organizationName: 'CELIA Fashion Company',
  logo: '/images/celia-logo.png'
};

// إنشاء instance افتراضي
export const socialMetaGenerator = new SocialMetaGenerator(defaultSEOConfig);

export default SocialMetaGenerator;