/**
 * React Hooks for Structured Data Integration
 * React Hooks مخصصة لدمج البيانات المنظمة في الصفحات
 */

import { useMemo } from 'react';
import { useRouter } from 'next/router';
import structuredDataGenerator, { 
  ProductData, 
  BreadcrumbItem, 
  OrganizationData 
} from './structured-data';
import { Article } from '../../types/article';

// ==================== Main Structured Data Hook ====================

export function usePageStructuredData() {
  const router = useRouter();
  
  const baseStructuredData = useMemo(() => ({
    organization: structuredDataGenerator.generateOrganizationSchema(),
    localBusiness: structuredDataGenerator.generateLocalBusinessSchema(),
    website: structuredDataGenerator.generateWebsiteSchema()
  }), []);

  return {
    ...baseStructuredData,
    generatePageSpecificData: (pathname: string, params?: any) => {
      return generatePageSpecificData(pathname, params);
    }
  };
}

// ==================== Product Page Hook ====================

export function useProductStructuredData(product: ProductData, breadcrumbs?: BreadcrumbItem[]) {
  const router = useRouter();
  
  const productStructuredData = useMemo(() => {
    const data: any[] = [
      structuredDataGenerator.generateOrganizationSchema(),
      structuredDataGenerator.generateLocalBusinessSchema(),
      structuredDataGenerator.generateWebsiteSchema(),
      structuredDataGenerator.generateProductSchema(product)
    ];

    if (breadcrumbs && breadcrumbs.length > 0) {
      data.push(structuredDataGenerator.generateBreadcrumbSchema(breadcrumbs));
    }

    return data;
  }, [product, breadcrumbs]);

  const jsonLd = useMemo(() => 
    structuredDataGenerator.generateCompleteStructuredData(productStructuredData),
    [productStructuredData]
  );

  return {
    productSchema: productStructuredData[3], // Product schema at index 3
    breadcrumbsSchema: breadcrumbs ? productStructuredData[4] : null, // Breadcrumbs at index 4
    jsonLd,
    fullStructuredData: productStructuredData
  };
}

// ==================== Article Page Hook ====================

export function useArticleStructuredData(article: Article, breadcrumbs?: BreadcrumbItem[]) {
  const router = useRouter();
  
  const articleStructuredData = useMemo(() => {
    const data: any[] = [
      structuredDataGenerator.generateOrganizationSchema(),
      structuredDataGenerator.generateLocalBusinessSchema(),
      structuredDataGenerator.generateWebsiteSchema(),
      structuredDataGenerator.generateArticleSchema(article)
    ];

    if (breadcrumbs && breadcrumbs.length > 0) {
      data.push(structuredDataGenerator.generateBreadcrumbSchema(breadcrumbs));
    }

    // إضافة FAQ schema للمقالات
    if (article.ai_key_points && article.ai_key_points.length > 0) {
      const faqs = article.ai_key_points.map((point, index) => ({
        question: `نقطة مهمة ${index + 1}: ${article.title}`,
        answer: point
      }));
      data.push(structuredDataGenerator.generateFAQSchema(faqs));
    }

    return data;
  }, [article, breadcrumbs]);

  const jsonLd = useMemo(() => 
    structuredDataGenerator.generateCompleteStructuredData(articleStructuredData),
    [articleStructuredData]
  );

  return {
    articleSchema: articleStructuredData[3], // Article schema at index 3
    breadcrumbsSchema: breadcrumbs ? articleStructuredData[4] : null,
    faqSchema: article.ai_key_points ? articleStructuredData[5] : null,
    jsonLd,
    fullStructuredData: articleStructuredData
  };
}

// ==================== Category/Collection Page Hook ====================

export function useCategoryStructuredData(categoryName: string, productCount: number, breadcrumbs?: BreadcrumbItem[]) {
  const router = useRouter();
  
  const categoryStructuredData = useMemo(() => {
    const categoryUrl = `${structuredDataGenerator['siteUrl']}/products?category=${encodeURIComponent(categoryName)}`;
    
    const categorySchema = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: categoryName,
      description: `مجموعة مختارة من منتجات ${categoryName} في متجر CELIA Fashion`,
      url: categoryUrl,
      numberOfItems: productCount,
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: productCount,
        itemListOrder: 'https://schema.org/ItemListOrderAscending'
      },
      publisher: {
        '@id': `${structuredDataGenerator['siteUrl']}/#organization`
      }
    };

    const data: any[] = [
      structuredDataGenerator.generateOrganizationSchema(),
      structuredDataGenerator.generateLocalBusinessSchema(),
      structuredDataGenerator.generateWebsiteSchema(),
      categorySchema
    ];

    if (breadcrumbs && breadcrumbs.length > 0) {
      data.push(structuredDataGenerator.generateBreadcrumbSchema(breadcrumbs));
    }

    return data;
  }, [categoryName, productCount, breadcrumbs]);

  const jsonLd = useMemo(() => 
    structuredDataGenerator.generateCompleteStructuredData(categoryStructuredData),
    [categoryStructuredData]
  );

  return {
    categorySchema: categoryStructuredData[3],
    breadcrumbsSchema: breadcrumbs ? categoryStructuredData[4] : null,
    jsonLd,
    fullStructuredData: categoryStructuredData
  };
}

// ==================== Home Page Hook ====================

export function useHomePageStructuredData() {
  const router = useRouter();
  
  const homeStructuredData = useMemo(() => {
    const homePageSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'CELIA Fashion - متجر الأزياء الأنيق',
      description: structuredDataGenerator['siteDescription'],
      url: structuredDataGenerator['siteUrl'],
      isPartOf: {
        '@id': `${structuredDataGenerator['siteUrl']}/#website`
      },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: `${structuredDataGenerator['siteUrl']}/logo.png`
      },
      image: {
        '@type': 'ImageObject',
        url: `${structuredDataGenerator['siteUrl']}/logo.png`
      },
      publisher: {
        '@id': `${structuredDataGenerator['siteUrl']}/#organization`
      },
      inLanguage: ['ar', 'en']
    };

    const searchResultsPageSchema = {
      '@context': 'https://schema.org',
      '@type': 'SearchResultsPage',
      name: 'البحث - CELIA Fashion',
      description: 'نتائج البحث في متجر CELIA Fashion',
      url: `${structuredDataGenerator['siteUrl']}/search`
    };

    const data: any[] = [
      structuredDataGenerator.generateOrganizationSchema(),
      structuredDataGenerator.generateLocalBusinessSchema(),
      structuredDataGenerator.generateWebsiteSchema(),
      homePageSchema,
      searchResultsPageSchema
    ];

    return data;
  }, []);

  const jsonLd = useMemo(() => 
    structuredDataGenerator.generateCompleteStructuredData(homeStructuredData),
    [homeStructuredData]
  );

  return {
    homePageSchema: homeStructuredData[3],
    searchResultsSchema: homeStructuredData[4],
    jsonLd,
    fullStructuredData: homeStructuredData
  };
}

// ==================== Shopping Cart Hook ====================

export function useCartStructuredData(cartItems: Array<{
  product: ProductData;
  quantity: number;
}>) {
  const router = useRouter();
  
  const cartStructuredData = useMemo(() => {
    if (!cartItems.length) return [];

    const offerSchema = cartItems.map((item, index) => ({
      '@type': 'Offer',
      '@id': `${structuredDataGenerator['siteUrl']}/offers/${item.product.id}#offer`,
      price: item.product.price,
      priceCurrency: item.product.priceCurrency,
      availability: `https://schema.org/${item.product.availability}`,
      itemCondition: `https://schema.org/${item.product.condition}`,
      seller: {
        '@id': `${structuredDataGenerator['siteUrl']}/#organization`
      }
    }));

    const totalAmount = cartItems.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

    const cartSchema = {
      '@context': 'https://schema.org',
      '@type': 'Cart',
      description: 'سلة التسوق - CELIA Fashion',
      url: `${structuredDataGenerator['siteUrl']}/cart`,
      numberOfItems: cartItems.length,
      totalPrice: {
        '@type': 'MonetaryAmount',
        currency: 'SAR',
        value: totalAmount
      },
      potentialAction: {
        '@type': 'BuyAction',
        target: `${structuredDataGenerator['siteUrl']}/checkout`,
        seller: {
          '@id': `${structuredDataGenerator['siteUrl']}/#organization`
        }
      }
    };

    return [
      structuredDataGenerator.generateOrganizationSchema(),
      structuredDataGenerator.generateLocalBusinessSchema(),
      structuredDataGenerator.generateWebsiteSchema(),
      cartSchema
    ];
  }, [cartItems]);

  const jsonLd = useMemo(() => 
    cartStructuredData.length > 0 ? 
      structuredDataGenerator.generateCompleteStructuredData(cartStructuredData) : 
      '{}',
    [cartStructuredData]
  );

  return {
    cartSchema: cartStructuredData[3] || null,
    jsonLd,
    fullStructuredData: cartStructuredData
  };
}

// ==================== Reviews Hook ====================

export function useReviewsStructuredData(reviews: Array<{
  author: string;
  rating: number;
  datePublished: string;
  reviewBody: string;
  productId?: string;
  authorAvatar?: string;
}>) {
  const reviewsStructuredData = useMemo(() => {
    if (!reviews.length) return null;

    const reviewsSchema = reviews.map((review, index) => ({
      '@type': 'Review',
      '@id': `${structuredDataGenerator['siteUrl']}/reviews/${index + 1}#review`,
      author: {
        '@type': 'Person',
        name: review.author,
        image: review.authorAvatar
      },
      datePublished: review.datePublished,
      reviewBody: review.reviewBody,
      reviewRating: {
        '@type': 'Rating',
        ratingValue: review.rating,
        bestRating: 5,
        worstRating: 1,
        ratingCount: reviews.length
      },
      ...(review.productId && {
        itemReviewed: {
          '@type': 'Product',
          '@id': `${structuredDataGenerator['siteUrl']}/products/${review.productId}`
        }
      }),
      publisher: {
        '@id': `${structuredDataGenerator['siteUrl']}/#organization`
      }
    }));

    return {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: reviewsSchema,
      numberOfItems: reviews.length
    };
  }, [reviews]);

  return {
    reviewsSchema,
    jsonLd: JSON.stringify(reviewsSchema, null, 2)
  };
}

// ==================== FAQ Hook ====================

export function useFAQStructuredData(faqs: Array<{ question: string; answer: string }>) {
  const faqStructuredData = useMemo(() => {
    if (!faqs.length) return null;

    return structuredDataGenerator.generateFAQSchema(faqs);
  }, [faqs]);

  return {
    faqSchema: faqStructuredData,
    jsonLd: faqStructuredData ? JSON.stringify(faqStructuredData, null, 2) : '{}'
  };
}

// ==================== Utility Functions ====================

function generatePageSpecificData(pathname: string, params?: any): any {
  const baseUrl = structuredDataGenerator['siteUrl'];
  
  switch (pathname) {
    case '/':
      return structuredDataGenerator.generateWebsiteSchema();
    
    case '/products':
      if (params?.category) {
        return {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `منتجات ${params.category}`,
          url: `${baseUrl}/products?category=${params.category}`
        };
      }
      return null;
    
    case '/articles':
      return {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'مدونة CELIA Fashion',
        url: `${baseUrl}/articles`
      };
    
    default:
      return null;
  }
}

// ==================== Export Default Hook ====================

export default usePageStructuredData;