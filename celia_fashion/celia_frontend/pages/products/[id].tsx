/**
 * Product Page with Structured Data Example
 * مثال على صفحة منتج مع البيانات المنظمة
 */

import React, { useMemo } from 'react';
import Head from 'next/head';
import { GetServerSideProps } from 'next';
import { 
  ProductStructuredData, 
  BreadcrumbsStructuredData,
  FAQStructuredData 
} from '../../../components/SEO/StructuredDataComponents';
import { 
  useProductStructuredData, 
  useFAQStructuredData 
} from '../../../lib/seo/use-structured-data';
import { 
  ProductData, 
  BreadcrumbItem 
} from '../../../lib/seo/structured-data';

// مثال على منتج
const sampleProduct: ProductData = {
  id: 'elegant-dress-001',
  name: 'فستان كاجوال أنيق',
  description: 'فستان كاجوال مريح وأنيق مناسب للمناسبات اليومية مع تصميم عصري وألوان جذابة. مصنوع من أجود أنواع القطن الطبيعي لضمان الراحة طوال اليوم.',
  price: 299.99,
  priceCurrency: 'SAR',
  availability: 'InStock',
  condition: 'NewCondition',
  sku: 'CEL-DR-001',
  brand: 'CELIA Fashion',
  category: 'فساتين نسائية',
  images: [
    '/products/elegant-dress-001-main.jpg',
    '/products/elegant-dress-001-side.jpg',
    '/products/elegant-dress-001-back.jpg'
  ],
  weight: '0.5 kg',
  dimensions: {
    width: '45',
    height: '120',
    depth: '5'
  },
  rating: 4.5,
  reviewCount: 127,
  tags: ['فساتين', 'كاجوال', 'أنيق', 'قطن طبيعي'],
  isOnSale: true,
  originalPrice: 399.99
};

// breadcrumbs للمنتج
const productBreadcrumbs: BreadcrumbItem[] = [
  { name: 'الرئيسية', url: 'https://celia-fashion.com/', position: 1 },
  { name: 'المنتجات', url: 'https://celia-fashion.com/products', position: 2 },
  { name: 'فساتين نسائية', url: 'https://celia-fashion.com/products?category=dresses', position: 3 },
  { name: 'فستان كاجوال أنيق', url: 'https://celia-fashion.com/products/elegant-dress-001', position: 4 }
];

// مراجعات المنتج
const productReviews = [
  {
    author: 'سارة أحمد',
    rating: 5,
    datePublished: '2024-01-15',
    reviewBody: 'فستان رائع جداً! الجودة ممتازة والتصميم أنيق. أنصح بشرائه.'
  },
  {
    author: 'فاطمة علي',
    rating: 4,
    datePublished: '2024-01-10',
    reviewBody: 'فستان جميل ومريح، لكن المقاس كان أكبر قليلاً من المتوقع.'
  },
  {
    author: 'نورا خالد',
    rating: 5,
    datePublished: '2024-01-05',
    reviewBody: 'أفضل فستان اشتريته، الألوان زاهية والخامة ممتازة.'
  }
];

// أسئلة شائعة للمنتج
const productFAQs = [
  {
    question: 'ما هي خامات الفستان؟',
    answer: 'الفستان مصنوع من 95% قطن طبيعي و 5% إيلاستان لضمان الراحة والمرونة.'
  },
  {
    question: 'كيف يمكنني معرفة المقاس المناسب؟',
    answer: 'يمكنك الرجوع إلى دليل المقاسات الموجود أسفل وصف المنتج. ننصح بأخذ المقاس الاعتيادي.'
  },
  {
    question: 'هل يمكن إرجاع الفستان؟',
    answer: 'نعم، يمكن إرجاع الفستان خلال 30 يوماً من تاريخ الاستلام بشرط أن يكون في حالته الأصلية.'
  },
  {
    question: 'كم يستغرق التوصيل؟',
    answer: 'التوصيل داخل الرياض يتم خلال 1-2 يوم عمل، وباقي المدن خلال 3-5 أيام عمل.'
  }
];

interface ProductPageProps {
  product: ProductData;
}

const ProductPage: React.FC<ProductPageProps> = ({ product }) => {
  // استخدام structured data hooks
  const {
    productSchema,
    breadcrumbsSchema,
    jsonLd,
    fullStructuredData
  } = useProductStructuredData(product, productBreadcrumbs);

  const { 
    faqSchema, 
    jsonLd: faqJsonLd 
  } = useFAQStructuredData(productFAQs);

  // إعداد Open Graph
  const openGraph = {
    title: `${product.name} - CELIA Fashion`,
    description: product.description,
    image: product.images[0],
    url: `/products/${product.id}`,
    type: 'product'
  };

  return (
    <>
      {/* Structured Data Components */}
      <ProductStructuredData 
        product={product}
        breadcrumbs={productBreadcrumbs}
        reviews={productReviews}
      />

      {/* Breadcrumbs */}
      <BreadcrumbsStructuredData 
        breadcrumbs={productBreadcrumbs}
        className="container mx-auto px-4 py-2"
      />

      {/* Product Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Product Images */}
          <div className="product-images">
            <div className="main-image mb-4">
              <img 
                src={product.images[0]} 
                alt={product.name}
                className="w-full h-96 object-cover rounded-lg shadow-lg"
              />
            </div>
            <div className="image-gallery grid grid-cols-3 gap-2">
              {product.images.map((image, index) => (
                <img 
                  key={index}
                  src={image} 
                  alt={`${product.name} - صورة ${index + 1}`}
                  className="w-full h-24 object-cover rounded-md cursor-pointer hover:opacity-80"
                />
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="product-info">
            <h1 className="text-3xl font-bold mb-4">{product.name}</h1>
            
            {/* Price */}
            <div className="price-section mb-6">
              {product.isOnSale && product.originalPrice && (
                <span className="text-gray-500 line-through text-xl ml-2">
                  {product.originalPrice} {product.priceCurrency}
                </span>
              )}
              <span className="text-3xl font-bold text-blue-600">
                {product.price} {product.priceCurrency}
              </span>
              {product.isOnSale && (
                <span className="bg-red-100 text-red-800 px-2 py-1 rounded-md text-sm font-medium mr-2">
                  خصم {Math.round((1 - product.price / product.originalPrice!) * 100)}%
                </span>
              )}
            </div>

            {/* Rating */}
            <div className="rating-section mb-6">
              <div className="flex items-center">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={i}
                      className={`w-5 h-5 ${i < Math.floor(product.rating!) ? 'fill-current' : 'text-gray-300'}`}
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="text-gray-600 mr-2">
                  {product.rating} ({product.reviewCount} تقييم)
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="description mb-6">
              <p className="text-gray-700 leading-relaxed">{product.description}</p>
            </div>

            {/* Product Details */}
            <div className="product-details mb-6">
              <h3 className="text-lg font-semibold mb-3">تفاصيل المنتج</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">الماركة:</span> {product.brand}
                </div>
                <div>
                  <span className="font-medium">الفئة:</span> {product.category}
                </div>
                {product.sku && (
                  <div>
                    <span className="font-medium">رمز المنتج:</span> {product.sku}
                  </div>
                )}
                {product.weight && (
                  <div>
                    <span className="font-medium">الوزن:</span> {product.weight}
                  </div>
                )}
                <div>
                  <span className="font-medium">حالة المنتج:</span> جديد
                </div>
                <div>
                  <span className="font-medium">التوفر:</span> 
                  <span className={`mr-2 ${
                    product.availability === 'InStock' ? 'text-green-600' : 
                    product.availability === 'OutOfStock' ? 'text-red-600' : 'text-yellow-600'
                  }`}>
                    {product.availability === 'InStock' ? 'متوفر' : 
                     product.availability === 'OutOfStock' ? 'غير متوفر' : 'طلب مسبق'}
                  </span>
                </div>
              </div>
            </div>

            {/* Tags */}
            {product.tags && product.tags.length > 0 && (
              <div className="tags mb-6">
                <h3 className="text-lg font-semibold mb-3">الكلمات المفتاحية</h3>
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag, index) => (
                    <span 
                      key={index}
                      className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Add to Cart Button */}
            <button 
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              disabled={product.availability === 'OutOfStock'}
            >
              {product.availability === 'InStock' ? 'أضف إلى السلة' : 
               product.availability === 'OutOfStock' ? 'غير متوفر' : 'طلب مسبق'}
            </button>
          </div>
        </div>

        {/* Reviews Section */}
        <section className="reviews-section mb-12">
          <h2 className="text-2xl font-bold mb-6">آراء العملاء</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {productReviews.map((review, index) => (
              <div key={index} className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex items-center mb-3">
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <svg
                        key={i}
                        className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-gray-300'}`}
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <span className="text-sm text-gray-600 mr-2">{review.rating}/5</span>
                </div>
                <p className="text-gray-700 mb-2">{review.reviewBody}</p>
                <div className="text-sm text-gray-500">
                  <span className="font-medium">{review.author}</span>
                  <span className="mx-2">•</span>
                  <time>{new Date(review.datePublished).toLocaleDateString('ar-SA')}</time>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <FAQStructuredData 
          faqs={productFAQs}
          title="الأسئلة الشائعة"
          className="mb-12"
        />

        {/* Related Products */}
        <section className="related-products">
          <h2 className="text-2xl font-bold mb-6">منتجات مشابهة</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Related products would be loaded here */}
            <div className="bg-gray-200 h-64 rounded-lg flex items-center justify-center">
              <span className="text-gray-500">منتجات مشابهة</span>
            </div>
          </div>
        </section>
      </div>

      {/* Debug: Show structured data in development */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-4 right-4 bg-black bg-opacity-80 text-white p-4 rounded-lg max-w-md max-h-64 overflow-auto">
          <h4 className="font-bold mb-2">Structured Data Debug:</h4>
          <pre className="text-xs">
            {JSON.stringify(fullStructuredData, null, 2)}
          </pre>
        </div>
      )}
    </>
  );
};

// SSR: Get product data
export const getServerSideProps: GetServerSideProps = async (context) => {
  const { id } = context.params!;
  
  // Here you would fetch the product data from your API
  // For this example, we'll use the sample data
  const product = sampleProduct;
  
  return {
    props: {
      product
    }
  };
};

export default ProductPage;