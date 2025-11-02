/**
 * Structured Data JSON-LD Generator for CELIA Fashion Store
 * نظام متكامل لإنتاج بيانات JSON-LD منظمة لمحرك البحث
 */

import { Article } from '../../types/article';

// ==================== Types Definitions ====================

export interface ProductData {
  id: string;
  name: string;
  description: string;
  price: number;
  priceCurrency: string;
  availability: 'InStock' | 'OutOfStock' | 'PreOrder';
  condition: 'NewCondition' | 'UsedCondition' | 'RefurbishedCondition';
  sku?: string;
  brand?: string;
  category?: string;
  images: string[];
  url?: string;
  weight?: string;
  dimensions?: {
    width: string;
    height: string;
    depth: string;
  };
  rating?: number;
  reviewCount?: number;
  tags?: string[];
  isOnSale?: boolean;
  originalPrice?: number;
}

export interface BreadcrumbItem {
  name: string;
  url: string;
  position: number;
}

export interface OrganizationData {
  name: string;
  description: string;
  url: string;
  logo: string;
  contactPoint?: {
    telephone: string;
    contactType: 'customer service' | 'sales' | 'technical support';
    availableLanguage?: string[];
  };
  socialMedia?: string[];
  sameAs?: string[];
  address?: {
    streetAddress: string;
    addressLocality: string;
    addressCountry: string;
    postalCode?: string;
  };
}

export interface LocalBusinessData extends OrganizationData {
  geo?: {
    latitude: number;
    longitude: number;
  };
  openingHours?: string[];
  priceRange?: string;
  image?: string[];
  serviceArea?: {
    addressCountry: string;
    addressLocality: string;
  };
  currenciesAccepted?: string[];
  paymentAccepted?: string[];
}

export interface WebsiteData {
  name: string;
  url: string;
  searchAction: {
    target: string;
    queryInput: string;
  };
  potentialAction?: {
    '@type': string;
    target: string;
    'query-input': string;
  }[];
}

// ==================== Core Structured Data Classes ====================

export class StructuredDataGenerator {
  private siteUrl: string;
  private siteName: string;
  private siteDescription: string;

  constructor() {
    this.siteUrl = 'https://celia-fashion.com'; // يمكن تغييره حسب البيئة
    this.siteName = 'CELIA Fashion';
    this.siteDescription = 'متجر أزياء راقي يقدم أحدث صيحات الموضة للنساء والرجال';
  }

  // ==================== Organization Schema ====================

  public generateOrganizationSchema(): object {
    const organization: OrganizationData = {
      name: this.siteName,
      description: this.siteDescription,
      url: this.siteUrl,
      logo: `${this.siteUrl}/logo.png`,
      contactPoint: {
        telephone: '+966123456789',
        contactType: 'customer service',
        availableLanguage: ['Arabic', 'English']
      },
      socialMedia: [
        `${this.siteUrl}/facebook`,
        `${this.siteUrl}/instagram`,
        `${this.siteUrl}/twitter`,
        `${this.siteUrl}/tiktok`
      ],
      sameAs: [
        'https://facebook.com/celiafashion',
        'https://instagram.com/celiafashion',
        'https://twitter.com/celiafashion'
      ]
    };

    return {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      ...this.cleanObject(organization)
    };
  }

  // ==================== Local Business Schema ====================

  public generateLocalBusinessSchema(): object {
    const localBusiness: LocalBusinessData = {
      name: this.siteName,
      description: this.siteDescription,
      url: this.siteUrl,
      logo: `${this.siteUrl}/logo.png`,
      image: [`${this.siteUrl}/storefront.jpg`],
      contactPoint: {
        telephone: '+966123456789',
        contactType: 'customer service',
        availableLanguage: ['Arabic', 'English']
      },
      address: {
        streetAddress: 'شارع الملك فهد، حي الروضة',
        addressLocality: 'الرياض',
        addressCountry: 'SA',
        postalCode: '12345'
      },
      geo: {
        latitude: 24.7136,
        longitude: 46.6753
      },
      openingHours: [
        'Mo-Su 10:00-22:00'
      ],
      priceRange: '$$',
      socialMedia: [
        `${this.siteUrl}/facebook`,
        `${this.siteUrl}/instagram`
      ],
      sameAs: [
        'https://facebook.com/celiafashion',
        'https://instagram.com/celiafashion'
      ],
      currenciesAccepted: ['SAR', 'USD', 'EUR'],
      paymentAccepted: ['Cash', 'Credit Card', 'PayPal', 'Apple Pay']
    };

    return {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      '@id': `${this.siteUrl}/#localbusiness`,
      ...this.cleanObject(localBusiness)
    };
  }

  // ==================== Website Schema ====================

  public generateWebsiteSchema(): object {
    const website: WebsiteData = {
      name: this.siteName,
      url: this.siteUrl,
      searchAction: {
        target: `${this.siteUrl}/search?q={search_term_string}`,
        queryInput: 'required name=search_term_string'
      },
      potentialAction: [{
        '@type': 'SearchAction',
        target: `${this.siteUrl}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string'
      }]
    };

    return {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${this.siteUrl}/#website`,
      url: website.url,
      name: website.name,
      description: this.siteDescription,
      publisher: {
        '@id': `${this.siteUrl}/#organization`
      },
      potentialAction: website.potentialAction,
      inLanguage: ['ar', 'en'],
      copyrightYear: new Date().getFullYear(),
      copyrightHolder: {
        '@id': `${this.siteUrl}/#organization`
      }
    };
  }

  // ==================== Breadcrumb Schema ====================

  public generateBreadcrumbSchema(breadcrumbs: BreadcrumbItem[]): object {
    const items = breadcrumbs.map(item => ({
      '@type': 'ListItem',
      position: item.position,
      name: item.name,
      item: item.url
    }));

    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items
    };
  }

  // ==================== Product Schema ====================

  public generateProductSchema(product: ProductData): object {
    const productData = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      '@id': `${this.siteUrl}/products/${product.id}#product`,
      name: product.name,
      description: product.description,
      image: product.images,
      url: product.url || `${this.siteUrl}/products/${product.id}`,
      brand: product.brand ? {
        '@type': 'Brand',
        name: product.brand
      } : undefined,
      sku: product.sku,
      category: product.category,
      offers: {
        '@type': 'Offer',
        url: product.url || `${this.siteUrl}/products/${product.id}`,
        priceCurrency: product.priceCurrency,
        price: product.price,
        priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        availability: `https://schema.org/${product.availability}`,
        itemCondition: `https://schema.org/${product.condition}`,
        shippingDetails: {
          '@type': 'OfferShippingDetails',
          shippingRate: {
            '@type': 'MonetaryAmount',
            currency: product.priceCurrency,
            value: '0'
          },
          deliveryTime: {
            '@type': 'ShippingDeliveryTime',
            handlingTime: {
              '@type': 'QuantitativeValue',
              minValue: 1,
              maxValue: 3,
              unitCode: 'DAY'
            },
            transitTime: {
              '@type': 'QuantitativeValue',
              minValue: 1,
              maxValue: 5,
              unitCode: 'DAY'
            }
          }
        }
      },
      aggregateRating: product.rating ? {
        '@type': 'AggregateRating',
        ratingValue: product.rating,
        reviewCount: product.reviewCount || 1,
        bestRating: 5,
        worstRating: 1
      } : undefined,
      isRelatedTo: product.tags?.map(tag => ({
        '@type': 'Product',
        name: tag
      })),
      additionalProperty: [
        product.weight ? {
          '@type': 'PropertyValue',
          name: 'الوزن',
          value: product.weight
        } : null,
        product.dimensions ? {
          '@type': 'PropertyValue',
          name: 'الأبعاد',
          value: `${product.dimensions.width} × ${product.dimensions.height} × ${product.dimensions.depth} سم`
        } : null
      ].filter(Boolean)
    };

    return this.cleanObject(productData);
  }

  // ==================== Article Schema ====================

  public generateArticleSchema(article: Article): object {
    const articleData = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      '@id': `${this.siteUrl}/articles/${article.slug}#article`,
      headline: article.title,
      description: article.excerpt || article.content.substring(0, 160),
      image: article.featured_image,
      url: `${this.siteUrl}/articles/${article.slug}`,
      datePublished: article.published_at || article.created_at,
      dateModified: article.updated_at,
      author: article.author ? {
        '@type': 'Person',
        name: article.author.name,
        url: `${this.siteUrl}/authors/${article.author_id}`,
        description: article.author.bio || 'كاتب متخصص في عالم الموضة'
      } : {
        '@type': 'Organization',
        name: 'فريق CELIA Fashion',
        url: this.siteUrl
      },
      publisher: {
        '@id': `${this.siteUrl}/#organization`
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': `${this.siteUrl}/articles/${article.slug}`
      },
      image: article.featured_image ? [article.featured_image] : undefined,
      articleSection: article.category?.name,
      keywords: [...(article.tags || []), ...(article.meta_keywords || [])].join(', '),
      wordCount: article.word_count,
      timeRequired: article.ai_reading_time ? `PT${article.ai_reading_time}M` : undefined,
      thumbnailUrl: article.featured_image,
      commentCount: article.comment_count,
      interactionStatistic: [
        {
          '@type': 'InteractionCounter',
          interactionType: 'https://schema.org/ViewAction',
          userInteractionCount: article.view_count || 0
        },
        {
          '@type': 'InteractionCounter',
          interactionType: 'https://schema.org/LikeAction',
          userInteractionCount: article.like_count || 0
        }
      ].filter(stat => stat.userInteractionCount > 0),
      keywords: article.meta_keywords?.join(', ') || article.tags?.join(', '),
      about: {
        '@type': 'Thing',
        name: article.category?.name || 'أزياء وموضة'
      }
    };

    return this.cleanObject(articleData);
  }

  // ==================== FAQ Schema ====================

  public generateFAQSchema(faqs: Array<{ question: string; answer: string }>): object {
    const faqItems = faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer
      }
    }));

    return {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqItems
    };
  }

  // ==================== Review Schema ====================

  public generateReviewSchema(reviews: Array<{
    author: string;
    rating: number;
    datePublished: string;
    reviewBody: string;
    productId?: string;
  }>): object {
    const reviewItems = reviews.map(review => ({
      '@type': 'Review',
      author: {
        '@type': 'Person',
        name: review.author
      },
      datePublished: review.datePublished,
      reviewBody: review.reviewBody,
      reviewRating: {
        '@type': 'Rating',
        ratingValue: review.rating,
        bestRating: 5,
        worstRating: 1
      },
      ...(review.productId && {
        itemReviewed: {
          '@type': 'Product',
          '@id': `${this.siteUrl}/products/${review.productId}`
        }
      })
    }));

    return {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: reviewItems
    };
  }

  // ==================== JSON-LD Combiner ====================

  public generateCompleteStructuredData(schemas: object[]): string {
    return JSON.stringify(schemas.filter(schema => schema !== null), null, 2);
  }

  // ==================== Utility Methods ====================

  private cleanObject(obj: any): any {
    const cleaned: any = {};
    
    Object.keys(obj).forEach(key => {
      const value = obj[key];
      if (value !== null && value !== undefined && value !== '') {
        if (Array.isArray(value) && value.length === 0) {
          return;
        }
        if (typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 0) {
          return;
        }
        cleaned[key] = value;
      }
    });

    return cleaned;
  }

  // ==================== Static Data Examples ====================

  public static getSampleProduct(): ProductData {
    return {
      id: 'dress-001',
      name: 'فستان كاجوال أنيق',
      description: 'فستان كاجوال مريح وأنيق مناسب للمناسبات اليومية مع تصميم عصري',
      price: 299.99,
      priceCurrency: 'SAR',
      availability: 'InStock',
      condition: 'NewCondition',
      sku: 'CEL-DR-001',
      brand: 'CELIA Fashion',
      category: 'فساتين نسائية',
      images: [
        '/products/dress-001-main.jpg',
        '/products/dress-001-side.jpg',
        '/products/dress-001-back.jpg'
      ],
      weight: '0.5 kg',
      dimensions: {
        width: '45',
        height: '120',
        depth: '5'
      },
      rating: 4.5,
      reviewCount: 127,
      tags: ['فساتين', 'كاجوال', 'أنيق'],
      isOnSale: true,
      originalPrice: 399.99
    };
  }

  public static getSampleBreadcrumbs(): BreadcrumbItem[] {
    return [
      { name: 'الرئيسية', url: 'https://celia-fashion.com/', position: 1 },
      { name: 'المنتجات', url: 'https://celia-fashion.com/products', position: 2 },
      { name: 'فساتين نسائية', url: 'https://celia-fashion.com/products/dresses', position: 3 },
      { name: 'فستان كاجوال أنيق', url: 'https://celia-fashion.com/products/dress-001', position: 4 }
    ];
  }

  public static getSampleFAQs(): Array<{ question: string; answer: string }> {
    return [
      {
        question: 'كم تستغرق عملية التوصيل؟',
        answer: 'عادة ما تستغرق عملية التوصيل من 2-5 أيام عمل داخل المملكة العربية السعودية.'
      },
      {
        question: 'هل يمكنني إرجاع المنتج؟',
        answer: 'نعم، يمكنك إرجاع المنتج خلال 30 يوماً من تاريخ الاستلام بشرط أن يكون في حالته الأصلية.'
      },
      {
        question: 'ما هي طرق الدفع المتاحة؟',
        answer: 'نقبل الدفع عبر بطاقات الائتمان، مدى، PayPal، والدفع عند الاستلام.'
      }
    ];
  }
}

// ==================== React Hook for Structured Data ====================

export const useStructuredData = (generator: StructuredDataGenerator) => {
  return {
    organization: generator.generateOrganizationSchema(),
    localBusiness: generator.generateLocalBusinessSchema(),
    website: generator.generateWebsiteSchema()
  };
};

// ==================== Export Default Instance ====================

export const structuredDataGenerator = new StructuredDataGenerator();
export default structuredDataGenerator;