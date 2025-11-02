/**
 * SEO Components and Hooks Index
 * فهرس مكونات والـ hooks الخاصة بتحسين محركات البحث
 */

// Core Structured Data Generator
export { 
  StructuredDataGenerator,
  structuredDataGenerator
} from './structured-data';

// Structured Data Types
export type {
  ProductData,
  BreadcrumbItem,
  OrganizationData,
  LocalBusinessData,
  WebsiteData
} from './structured-data';

// React Hooks
export {
  usePageStructuredData,
  useProductStructuredData,
  useArticleStructuredData,
  useCategoryStructuredData,
  useHomePageStructuredData,
  useCartStructuredData,
  useReviewsStructuredData,
  useFAQStructuredData
} from './use-structured-data';

// React Components
export {
  StructuredData,
  PageStructuredData,
  ProductStructuredData,
  ArticleStructuredData,
  OrganizationStructuredData,
  BreadcrumbsStructuredData,
  FAQStructuredData
} from '../components/SEO/StructuredDataComponents';

// Example Data
export {
  StructuredDataGenerator as Examples
} from './structured-data';