/**
 * Structured Data Components
 * مكونات React لدمج البيانات المنظمة في الصفحات
 */

import React, { useEffect } from 'react';
import Head from 'next/head';
import { 
  ProductData, 
  BreadcrumbItem, 
  OrganizationData, 
  LocalBusinessData 
} from './structured-data';
import { Article } from '../../types/article';

// ==================== Main Structured Data Component ====================

interface StructuredDataProps {
  schemas: Record<string, any> | any[];
  children?: React.ReactNode;
}

export const StructuredData: React.FC<StructuredDataProps> = ({ schemas, children }) => {
  useEffect(() => {
    // إضافة Schema إلى DOM
    const addSchema = (schema: any, key?: string) => {
      if (!schema) return;
      
      const scriptId = `structured-data-${key || Math.random().toString(36).substr(2, 9)}`;
      const existingScript = document.getElementById(scriptId);
      
      if (existingScript) {
        existingScript.remove();
      }
      
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schema, null, 2);
      
      document.head.appendChild(script);
    };

    // إضافة جميع schemas
    if (Array.isArray(schemas)) {
      schemas.forEach((schema, index) => {
        if (schema) addSchema(schema, `schema-${index}`);
      });
    } else if (typeof schemas === 'object') {
      Object.entries(schemas).forEach(([key, schema]) => {
        if (schema) addSchema(schema, key);
      });
    }

    // تنظيف schemas عند إلغاء التحميل
    return () => {
      const scripts = document.querySelectorAll('[id^="structured-data-"]');
      scripts.forEach(script => script.remove());
    };
  }, [schemas]);

  return <>{children}</>;
};

// ==================== Page Specific Components ====================

interface PageStructuredDataProps {
  title?: string;
  description?: string;
  canonical?: string;
  openGraph?: {
    title?: string;
    description?: string;
    image?: string;
    url?: string;
    type?: string;
  };
  breadcrumbs?: BreadcrumbItem[];
  children?: React.ReactNode;
}

export const PageStructuredData: React.FC<PageStructuredDataProps> = ({
  title,
  description,
  canonical,
  openGraph,
  breadcrumbs,
  children
}) => {
  const schemas: any[] = [];

  // إضافة breadcrumbs schema
  if (breadcrumbs && breadcrumbs.length > 0) {
    const { generateBreadcrumbSchema } = require('./structured-data');
    schemas.push(generateBreadcrumbSchema(breadcrumbs));
  }

  // إعداد Open Graph
  const ogImage = openGraph?.image || '/og-image.jpg';
  const ogUrl = openGraph?.url || typeof window !== 'undefined' ? window.location.href : '';
  const ogType = openGraph?.type || 'website';

  return (
    <>
      <Head>
        {/* Basic Meta Tags */}
        {title && <title>{title}</title>}
        {description && <meta name="description" content={description} />}
        {canonical && <link rel="canonical" href={canonical} />}
        
        {/* Open Graph */}
        <meta property="og:title" content={openGraph?.title || title} />
        <meta property="og:description" content={openGraph?.description || description} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:url" content={ogUrl} />
        <meta property="og:type" content={ogType} />
        <meta property="og:site_name" content="CELIA Fashion" />
        <meta property="og:locale" content="ar_SA" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={openGraph?.title || title} />
        <meta name="twitter:description" content={openGraph?.description || description} />
        <meta name="twitter:image" content={ogImage} />
        
        {/* Additional Meta */}
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        <meta name="googlebot" content="index, follow" />
        <meta name="bingbot" content="index, follow" />
      </Head>
      
      {/* Structured Data */}
      {schemas.length > 0 && <StructuredData schemas={schemas} />}
      
      {children}
    </>
  );
};

// ==================== Product Structured Data Component ====================

interface ProductStructuredDataProps {
  product: ProductData;
  breadcrumbs?: BreadcrumbItem[];
  reviews?: Array<{
    author: string;
    rating: number;
    datePublished: string;
    reviewBody: string;
  }>;
}

export const ProductStructuredData: React.FC<ProductStructuredDataProps> = ({
  product,
  breadcrumbs,
  reviews
}) => {
  const schemas: any[] = [];

  useEffect(() => {
    const { 
      generateOrganizationSchema,
      generateLocalBusinessSchema,
      generateWebsiteSchema,
      generateProductSchema,
      generateBreadcrumbSchema,
      generateReviewSchema
    } = require('./structured-data');

    // إضافة schemas الأساسية
    schemas.push(
      generateOrganizationSchema(),
      generateLocalBusinessSchema(),
      generateWebsiteSchema(),
      generateProductSchema(product)
    );

    // إضافة breadcrumbs
    if (breadcrumbs && breadcrumbs.length > 0) {
      schemas.push(generateBreadcrumbSchema(breadcrumbs));
    }

    // إضافة reviews
    if (reviews && reviews.length > 0) {
      schemas.push(generateReviewSchema(reviews));
    }
  }, [product, breadcrumbs, reviews]);

  if (schemas.length === 0) return null;

  return (
    <StructuredData 
      schemas={schemas}
    >
      {/* Product-specific meta tags */}
      <Head>
        <title>{product.name} - CELIA Fashion</title>
        <meta name="description" content={product.description} />
        <link rel="canonical" href={`/products/${product.id}`} />
        
        {/* Product-specific Open Graph */}
        <meta property="og:type" content="product" />
        <meta property="product:price:amount" content={product.price.toString()} />
        <meta property="product:price:currency" content={product.priceCurrency} />
        <meta property="product:availability" content={product.availability} />
        <meta property="product:brand" content={product.brand} />
        
        {/* Additional Product Meta */}
        <meta name="product:price" content={`${product.price} ${product.priceCurrency}`} />
        <meta name="product:availability" content={product.availability} />
        <meta name="product:condition" content={product.condition} />
        {product.sku && <meta name="product:sku" content={product.sku} />}
      </Head>
    </StructuredData>
  );
};

// ==================== Article Structured Data Component ====================

interface ArticleStructuredDataProps {
  article: Article;
  breadcrumbs?: BreadcrumbItem[];
  readingTime?: number;
  wordCount?: number;
}

export const ArticleStructuredData: React.FC<ArticleStructuredDataProps> = ({
  article,
  breadcrumbs,
  readingTime,
  wordCount
}) => {
  const schemas: any[] = [];

  useEffect(() => {
    const { 
      generateOrganizationSchema,
      generateLocalBusinessSchema,
      generateWebsiteSchema,
      generateArticleSchema,
      generateBreadcrumbSchema,
      generateFAQSchema
    } = require('./structured-data');

    // إضافة schemas الأساسية
    schemas.push(
      generateOrganizationSchema(),
      generateLocalBusinessSchema(),
      generateWebsiteSchema(),
      generateArticleSchema(article)
    );

    // إضافة breadcrumbs
    if (breadcrumbs && breadcrumbs.length > 0) {
      schemas.push(generateBreadcrumbSchema(breadcrumbs));
    }

    // إضافة FAQ من AI key points
    if (article.ai_key_points && article.ai_key_points.length > 0) {
      const faqs = article.ai_key_points.map((point, index) => ({
        question: `نقطة مهمة ${index + 1}: ${article.title}`,
        answer: point
      }));
      schemas.push(generateFAQSchema(faqs));
    }
  }, [article, breadcrumbs]);

  return (
    <StructuredData schemas={schemas}>
      {/* Article-specific meta tags */}
      <Head>
        <title>{article.meta_title || article.title} - مدونة CELIA Fashion</title>
        <meta name="description" content={article.meta_description || article.excerpt || article.content.substring(0, 160)} />
        <link rel="canonical" href={`/articles/${article.slug}`} />
        
        {/* Article-specific Open Graph */}
        <meta property="og:type" content="article" />
        <meta property="article:published_time" content={article.published_at || article.created_at} />
        <meta property="article:modified_time" content={article.updated_at} />
        <meta property="article:author" content={article.author?.name || 'فريق CELIA Fashion'} />
        {article.category && <meta property="article:section" content={article.category.name} />}
        {article.tags && article.tags.forEach(tag => (
          <meta key={tag} property="article:tag" content={tag} />
        ))}
        
        {/* JSON-LD for Article - inline */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: article.title,
              description: article.excerpt || article.content.substring(0, 160),
              image: article.featured_image,
              datePublished: article.published_at || article.created_at,
              dateModified: article.updated_at,
              author: article.author ? {
                '@type': 'Person',
                name: article.author.name
              } : {
                '@type': 'Organization',
                name: 'فريق CELIA Fashion'
              },
              publisher: {
                '@type': 'Organization',
                name: 'CELIA Fashion',
                logo: {
                  '@type': 'ImageObject',
                  url: '/logo.png'
                }
              },
              mainEntityOfPage: {
                '@type': 'WebPage',
                '@id': `/articles/${article.slug}`
              },
              wordCount: wordCount || article.word_count,
              timeRequired: readingTime ? `PT${readingTime}M` : undefined,
              keywords: [...(article.tags || []), ...(article.meta_keywords || [])].join(', ')
            }, null, 2)
          }}
        />
      </Head>
    </StructuredData>
  );
};

// ==================== Organization Structured Data Component ====================

interface OrganizationStructuredDataProps {
  organization: OrganizationData;
  localBusiness?: LocalBusinessData;
  showContact?: boolean;
  showSocialMedia?: boolean;
}

export const OrganizationStructuredData: React.FC<OrganizationStructuredDataProps> = ({
  organization,
  localBusiness,
  showContact = true,
  showSocialMedia = true
}) => {
  const schemas: any[] = [];

  useEffect(() => {
    const { 
      generateOrganizationSchema,
      generateLocalBusinessSchema,
      generateWebsiteSchema
    } = require('./structured-data');

    schemas.push(
      generateOrganizationSchema(),
      localBusiness ? generateLocalBusinessSchema() : null,
      generateWebsiteSchema()
    );

    // تصفية القيم الفارغة
    return schemas.filter(Boolean);
  }, [organization, localBusiness]);

  return (
    <StructuredData schemas={schemas}>
      {/* Organization meta tags */}
      <Head>
        <meta name="author" content={organization.name} />
        <meta name="publisher" content={organization.name} />
        
        {showContact && organization.contactPoint && (
          <>
            <meta name="contact" content={organization.contactPoint.telephone} />
            <meta name="support" content={organization.contactPoint.telephone} />
          </>
        )}
        
        {showSocialMedia && organization.socialMedia?.map((url, index) => (
          <link key={index} rel="me" href={url} />
        ))}
      </Head>
    </StructuredData>
  );
};

// ==================== Breadcrumbs Component ====================

interface BreadcrumbsStructuredDataProps {
  breadcrumbs: BreadcrumbItem[];
  className?: string;
}

export const BreadcrumbsStructuredData: React.FC<BreadcrumbsStructuredDataProps> = ({
  breadcrumbs,
  className = ''
}) => {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((item, index) => ({
      '@type': 'ListItem',
      position: item.position,
      name: item.name,
      item: item.url
    }))
  };

  return (
    <StructuredData schemas={schema}>
      <nav 
        className={`breadcrumbs ${className}`}
        aria-label="مسار التنقل"
      >
        <ol className="flex items-center space-x-2 space-x-reverse">
          {breadcrumbs.map((item, index) => (
            <li key={index} className="flex items-center">
              {index > 0 && (
                <span className="mx-2 text-gray-400" aria-hidden="true">/</span>
              )}
              {index === breadcrumbs.length - 1 ? (
                <span className="font-medium text-gray-900" aria-current="page">
                  {item.name}
                </span>
              ) : (
                <a 
                  href={item.url} 
                  className="text-blue-600 hover:text-blue-800 hover:underline"
                >
                  {item.name}
                </a>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </StructuredData>
  );
};

// ==================== FAQ Component ====================

interface FAQStructuredDataProps {
  faqs: Array<{ question: string; answer: string }>;
  title?: string;
  className?: string;
}

export const FAQStructuredData: React.FC<FAQStructuredDataProps> = ({
  faqs,
  title = "الأسئلة الشائعة",
  className = ''
}) => {
  const schema = {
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

  return (
    <StructuredData schemas={schema}>
      <section className={`faq-section ${className}`}>
        {title && <h2 className="text-2xl font-bold mb-6">{title}</h2>}
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <details 
              key={index} 
              className="bg-white rounded-lg border border-gray-200 p-6"
              open={index === 0}
            >
              <summary className="font-semibold text-lg cursor-pointer hover:text-blue-600">
                {faq.question}
              </summary>
              <div className="mt-4 text-gray-700 leading-relaxed">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </section>
    </StructuredData>
  );
};

// ==================== Export All Components ====================

export default {
  StructuredData,
  PageStructuredData,
  ProductStructuredData,
  ArticleStructuredData,
  OrganizationStructuredData,
  BreadcrumbsStructuredData,
  FAQStructuredData
};