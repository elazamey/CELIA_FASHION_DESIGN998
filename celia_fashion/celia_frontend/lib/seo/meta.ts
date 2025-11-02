/**
 * نظام Meta Tags الديناميكية لـ CELIA Fashion Store
 * 
 * يحتوي على functions لتوليد meta tags مخصصة لكل نوع صفحة
 */

import { Article } from '../../types/article';

// تعريف أنواع البيانات
export interface ProductSEO {
  id: string;
  name: string;
  description: string;
  short_description?: string;
  brand?: string;
  price?: number;
  compare_at_price?: number;
  discount_percentage?: number;
  category?: string;
  tags?: string[];
  main_image?: string;
  images?: string[];
  slug: string;
  availability?: 'in_stock' | 'out_of_stock' | 'on_preorder';
  rating?: number;
  review_count?: number;
  sku?: string;
}

export interface CategorySEO {
  id: string;
  name: string;
  description: string;
  image?: string;
  product_count?: number;
  slug: string;
}

export interface ArticleSEO extends Article {
  category?: string;
  tags?: string[];
  read_time?: number;
  author?: string;
}

export interface SEOPageType {
  type: 'home' | 'product' | 'article' | 'category' | 'error';
}

// إعدادات أساسية للمتجر
export const CELIA_BRAND = {
  name: 'CELIA FASHION',
  description: 'متجر الملابس الفاخرة والعصرية',
  keywords: [
    'ملابس فاخرة',
    'ازياء عصرية',
    'موضة',
    'تسوق ملابس',
    'CELIA FASHION',
    'أزياء نسائية',
    'أزياء رجالية',
    'أطفال',
    'أحذية',
    'اكسسوارات'
  ],
  social: {
    facebook: 'https://facebook.com/celiafashion',
    instagram: 'https://instagram.com/celiafashion',
    twitter: 'https://twitter.com/celiafashion',
    tiktok: 'https://tiktok.com/@celiafashion'
  },
  contact: {
    email: 'info@celia-fashion.com',
    phone: '+1 (555) 123-4567',
    address: 'New York, NY 10001'
  },
  website: {
    url: 'https://celia-fashion.vercel.app',
    logo: '/images/logo.png',
    favicon: '/favicon.ico',
    ogImage: '/images/og-image.jpg'
  }
};

// توليد Meta Tags الأساسية
export function generateBaseMeta() {
  return {
    title: `${CELIA_BRAND.name} - ${CELIA_BRAND.description}`,
    description: 'اكتشف مجموعة واسعة من الملابس الفاخرة والعصرية في متجر CELIA FASHION. تسوق أحدث التصاميم والجودة العالية.',
    keywords: CELIA_BRAND.keywords.join(', '),
    author: CELIA_BRAND.name,
    robots: 'index, follow',
    language: 'ar',
    charset: 'utf-8',
    viewport: 'width=device-width, initial-scale=1',
    themeColor: '#F6D869',
    msapplicationTileColor: '#F6D869',
    appleMobileWebAppTitle: CELIA_BRAND.name,
    canonical: CELIA_BRAND.website.url,
    openGraph: {
      type: 'website',
      siteName: CELIA_BRAND.name,
      locale: 'ar_AR',
      url: CELIA_BRAND.website.url,
      images: [
        {
          url: CELIA_BRAND.website.ogImage,
          width: 1200,
          height: 630,
          alt: CELIA_BRAND.name
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      site: '@celiafashion',
      creator: '@celiafashion'
    }
  };
}

// توليد Meta Tags للصفحة الرئيسية
export function generateHomeSEO() {
  const base = generateBaseMeta();
  
  return {
    ...base,
    title: `الرئيسية - ${CELIA_BRAND.name}`,
    description: 'مرحباً بكم في متجر CELIA FASHION - وجهتكم الأولى للموضة الفاخرة والعصرية. اكتشفوا أحدث التصاميم والعروض المميزة.',
    keywords: [
      'صفحة رئيسية',
      'CELIA FASHION',
      'موضة',
      'تسوق',
      'أزياء',
      'عروض مميزة',
      'منتجات جديدة'
    ].join(', '),
    openGraph: {
      ...base.openGraph,
      title: `الصفحة الرئيسية - ${CELIA_BRAND.name}`,
      description: 'مرحباً بكم في متجر CELIA FASHION - وجهتكم الأولى للموضة الفاخرة والعصرية.',
      url: CELIA_BRAND.website.url
    },
    twitter: {
      ...base.twitter,
      title: `الصفحة الرئيسية - ${CELIA_BRAND.name}`,
      description: 'مرحباً بكم في متجر CELIA FASHION - وجهتكم الأولى للموضة الفاخرة والعصرية.'
    },
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Store',
      name: CELIA_BRAND.name,
      description: CELIA_BRAND.description,
      url: CELIA_BRAND.website.url,
      logo: CELIA_BRAND.website.logo,
      sameAs: Object.values(CELIA_BRAND.social),
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: CELIA_BRAND.contact.phone,
        contactType: 'customer service',
        email: CELIA_BRAND.contact.email
      },
      address: {
        '@type': 'PostalAddress',
        addressCountry: 'US',
        addressLocality: CELIA_BRAND.contact.address
      },
      openingHours: 'Mo-Su 00:00-23:59'
    }
  };
}

// توليد Meta Tags للمنتجات
export function generateProductSEO(product: ProductSEO) {
  const base = generateBaseMeta();
  
  // تحديد حالة التوفر
  const availabilityMap = {
    'in_stock': 'متوفر',
    'out_of_stock': 'غير متوفر',
    'on_preorder': 'متاح للطلب المسبق'
  };
  
  // حساب سعر الخصم
  const hasDiscount = product.discount_percentage && product.discount_percentage > 0;
  const originalPrice = hasDiscount && product.compare_at_price 
    ? product.compare_at_price 
    : product.price;
  
  // الكلمات المفتاحية المخصصة للمنتج
  const productKeywords = [
    product.name,
    product.brand,
    product.category,
    ...(product.tags || []),
    'شراء',
    'تسوق'
  ].filter(Boolean);

  // الصور
  const images = product.images && product.images.length > 0 
    ? product.images 
    : product.main_image 
    ? [product.main_image] 
    : [CELIA_BRAND.website.ogImage];

  return {
    ...base,
    title: `${product.name} - ${product.brand || CELIA_BRAND.name}`,
    description: product.description || product.short_description || `اكتشف ${product.name} - ${product.category || 'منتج'} عالي الجودة من ${product.brand || CELIA_BRAND.name}`,
    keywords: [...new Set([...productKeywords, ...CELIA_BRAND.keywords])].join(', '),
    canonical: `${CELIA_BRAND.website.url}/products/${product.slug}`,
    robots: 'index, follow',
    openGraph: {
      ...base.openGraph,
      type: 'product',
      title: `${product.name} - ${product.brand || CELIA_BRAND.name}`,
      description: product.description || product.short_description || `اكتشف ${product.name}`,
      url: `${CELIA_BRAND.website.url}/products/${product.slug}`,
      images: images.map((image, index) => ({
        url: image,
        width: index === 0 ? 1200 : 800,
        height: index === 0 ? 630 : 600,
        alt: product.name
      }))
    },
    twitter: {
      ...base.twitter,
      title: `${product.name} - ${product.brand || CELIA_BRAND.name}`,
      description: product.description || product.short_description || `اكتشف ${product.name}`,
      image: images[0]
    },
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.description || product.short_description,
      image: images,
      brand: product.brand ? {
        '@type': 'Brand',
        name: product.brand
      } : undefined,
      sku: product.sku,
      offers: {
        '@type': 'Offer',
        url: `${CELIA_BRAND.website.url}/products/${product.slug}`,
        priceCurrency: 'USD',
        price: product.price,
        priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        availability: product.availability === 'in_stock' 
          ? 'https://schema.org/InStock'
          : product.availability === 'out_of_stock'
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/PreOrder',
        seller: {
          '@type': 'Organization',
          name: CELIA_BRAND.name
        }
      },
      aggregateRating: product.rating && product.review_count ? {
        '@type': 'AggregateRating',
        ratingValue: product.rating,
        reviewCount: product.review_count
      } : undefined
    }
  };
}

// توليد Meta Tags للمقالات
export function generateArticleSEO(article: ArticleSEO) {
  const base = generateBaseMeta();
  
  // الكلمات المفتاحية للمقال
  const articleKeywords = [
    article.title,
    article.category,
    ...(article.tags || []),
    'مقال',
    'موضة',
    'أزياء'
  ].filter(Boolean);

  return {
    ...base,
    title: `${article.title} - ${CELIA_BRAND.name}`,
    description: article.excerpt || article.content?.slice(0, 160) || `اقرأ مقال: ${article.title}`,
    keywords: [...new Set([...articleKeywords, ...CELIA_BRAND.keywords])].join(', '),
    canonical: `${CELIA_BRAND.website.url}/articles/${article.slug}`,
    openGraph: {
      ...base.openGraph,
      type: 'article',
      title: `${article.title} - ${CELIA_BRAND.name}`,
      description: article.excerpt || article.content?.slice(0, 160) || `اقرأ مقال: ${article.title}`,
      url: `${CELIA_BRAND.website.url}/articles/${article.slug}`,
      images: article.featured_image ? [{
        url: article.featured_image,
        width: 1200,
        height: 630,
        alt: article.title
      }] : base.openGraph.images,
      article: {
        published_time: article.published_at,
        author: article.author || CELIA_BRAND.name,
        section: article.category,
        tags: article.tags
      }
    },
    twitter: {
      ...base.twitter,
      title: `${article.title} - ${CELIA_BRAND.name}`,
      description: article.excerpt || article.content?.slice(0, 160) || `اقرأ مقال: ${article.title}`,
      image: article.featured_image || CELIA_BRAND.website.ogImage
    },
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: article.excerpt || article.content?.slice(0, 160),
      image: article.featured_image,
      datePublished: article.published_at,
      dateModified: article.updated_at || article.published_at,
      author: {
        '@type': 'Person',
        name: article.author || CELIA_BRAND.name
      },
      publisher: {
        '@type': 'Organization',
        name: CELIA_BRAND.name,
        logo: {
          '@type': 'ImageObject',
          url: CELIA_BRAND.website.logo
        }
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': `${CELIA_BRAND.website.url}/articles/${article.slug}`
      }
    }
  };
}

// توليد Meta Tags للفئات
export function generateCategorySEO(category: CategorySEO, productCount?: number) {
  const base = generateBaseMeta();
  
  const categoryKeywords = [
    category.name,
    category.description,
    category.product_count ? `${category.product_count} منتج` : '',
    'تسوق',
    'فئة'
  ].filter(Boolean);

  return {
    ...base,
    title: `${category.name} - تسوق ${category.name} | ${CELIA_BRAND.name}`,
    description: category.description || `اكتشف مجموعتنا الواسعة من ${category.name} في ${CELIA_BRAND.name}. تسوق أحدث التصاميم والعروض المميزة.`,
    keywords: [...new Set([...categoryKeywords, ...CELIA_BRAND.keywords])].join(', '),
    canonical: `${CELIA_BRAND.website.url}/products?category=${category.slug}`,
    openGraph: {
      ...base.openGraph,
      title: `${category.name} - تسوق ${category.name} | ${CELIA_BRAND.name}`,
      description: category.description || `اكتشف مجموعتنا الواسعة من ${category.name}`,
      url: `${CELIA_BRAND.website.url}/products?category=${category.slug}`,
      images: category.image ? [{
        url: category.image,
        width: 1200,
        height: 630,
        alt: category.name
      }] : base.openGraph.images
    },
    twitter: {
      ...base.twitter,
      title: `${category.name} - تسوق ${category.name} | ${CELIA_BRAND.name}`,
      description: category.description || `اكتشف مجموعتنا الواسعة من ${category.name}`,
      image: category.image || CELIA_BRAND.website.ogImage
    },
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: category.name,
      description: category.description,
      url: `${CELIA_BRAND.website.url}/products?category=${category.slug}`,
      breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'الرئيسية',
            item: CELIA_BRAND.website.url
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'المنتجات',
            item: `${CELIA_BRAND.website.url}/products`
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: category.name
          }
        ]
      }
    }
  };
}

// توليد Meta Tags لصفحات الأخطاء
export function generateErrorSEO(errorType: '404' | '500', customMessage?: string) {
  const base = generateBaseMeta();
  
  const errorMessages = {
    '404': {
      title: 'الصفحة غير موجودة | خطأ 404',
      description: 'عذراً، الصفحة التي تبحث عنها غير موجودة. العودة إلى الصفحة الرئيسية.',
      robots: 'noindex, nofollow'
    },
    '500': {
      title: 'خطأ في الخادم | خطأ 500',
      description: 'عذراً، حدث خطأ في الخادم. نعمل على إصلاحه قريباً.',
      robots: 'noindex, nofollow'
    }
  };

  const errorData = errorMessages[errorType];

  return {
    ...base,
    ...errorData,
    canonical: CELIA_BRAND.website.url
  };
}

// توليد Meta Tags المخصصة
export function generateCustomSEO(options: {
  title?: string;
  description?: string;
  keywords?: string[];
  canonical?: string;
  robots?: string;
  images?: string[];
  type?: 'website' | 'article' | 'product';
  noindex?: boolean;
}) {
  const base = generateBaseMeta();
  
  return {
    ...base,
    title: options.title || base.title,
    description: options.description || base.description,
    keywords: options.keywords?.join(', ') || base.keywords,
    canonical: options.canonical || base.canonical,
    robots: options.noindex ? 'noindex, nofollow' : options.robots || base.robots,
    openGraph: {
      ...base.openGraph,
      title: options.title || base.title,
      description: options.description || base.description,
      type: options.type || base.openGraph.type,
      images: options.images?.map(url => ({
        url,
        width: 1200,
        height: 630,
        alt: options.title || CELIA_BRAND.name
      })) || base.openGraph.images
    },
    twitter: {
      ...base.twitter,
      title: options.title || base.title,
      description: options.description || base.description,
      image: options.images?.[0] || base.twitter.image
    }
  };
}

// تنسيق keywords للـ JSON-LD
export function generateBreadcrumbSEO(items: Array<{ name: string; url?: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url || `${CELIA_BRAND.website.url}/${item.name.toLowerCase()}`
    }))
  };
}

// توليد FAQ Schema
export function generateFAQSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer
      }
    }))
  };
}

// توليد JSON-LD لجميع أنواع البيانات
export function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: CELIA_BRAND.name,
    description: CELIA_BRAND.description,
    url: CELIA_BRAND.website.url,
    logo: CELIA_BRAND.website.logo,
    sameAs: Object.values(CELIA_BRAND.social),
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: CELIA_BRAND.contact.phone,
      contactType: 'customer service',
      areaServed: 'Worldwide',
      availableLanguage: ['Arabic', 'English']
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'New York',
      addressRegion: 'NY',
      addressCountry: 'US'
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      reviewCount: '1234'
    }
  };
}