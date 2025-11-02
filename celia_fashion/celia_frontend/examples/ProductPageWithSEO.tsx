/**
 * CELIA Fashion - صفحة منتج مع نظام SEO متكامل
 * مثال عملي لاستخدام Open Graph و Twitter Cards
 */

'use client';

import { useState } from 'react';
import Image from 'next/image';
import { 
  AdvancedSEO, 
  OptimizedImage, 
  seoUtils,
  SEOAnalyzer 
} from '@/components/SEO';
import { SocialShare } from '@/components/SEO/SEOMeta';

// بيانات منتج تجريبية
const sampleProduct: ProductSEOData = {
  id: 'celia-elegant-dress-001',
  name: 'فستان أنيق من CELIA - مناسب للمناسبات الخاصة',
  description: 'فستان أنيق فاخر مصنوع من أجود الأقمشة، يتميز بتصميم عصري وأنيق يناسب جميع المناسبات الخاصة. مصمم بعناية فائقة ليمنحك إطلالة مميزة وجذابة.',
  price: 299.99,
  originalPrice: 399.99,
  currency: 'SAR',
  category: 'فساتين نسائية',
  brand: 'CELIA',
  images: [
    '/images/products/dress-1-main.jpg',
    '/images/products/dress-1-side.jpg',
    '/images/products/dress-1-back.jpg'
  ],
  availability: 'in_stock',
  rating: 4.8,
  reviewCount: 127,
  tags: ['فستان', 'أنيق', 'مناسبات', 'فاخر', 'سهرة', 'حفلات'],
  colors: ['أسود', 'أزرق ملكي', 'أحمر'],
  sizes: ['S', 'M', 'L', 'XL'],
  sku: 'CELIA-DR-001-BLK'
};

export default function ProductPage() {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState('أسود');
  const [selectedSize, setSelectedSize] = useState('M');
  
  const discountPercentage = Math.round(
    ((sampleProduct.originalPrice! - sampleProduct.price) / sampleProduct.originalPrice!) * 100
  );

  // تحليل SEO للمحتوى
  const seoAnalysis = seoUtils.evaluateSEO(
    sampleProduct.name,
    sampleProduct.description,
    sampleProduct.description,
    sampleProduct.tags
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* نظام SEO المتقدم */}
      <AdvancedSEO
        type="product"
        data={sampleProduct}
        showInfo={true}
        showShareButtons={true}
        customMeta={{
          // إعدادات مخصصة إضافية
          productPrice: sampleProduct.price.toString(),
          productCurrency: sampleProduct.currency,
          productAvailability: sampleProduct.availability,
          productBrand: sampleProduct.brand,
          productCategory: sampleProduct.category
        }}
      />

      {/* رأس الصفحة */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-6">
          <nav className="text-sm text-gray-600">
            <span>الرئيسية</span> {'> '}
            <span>المنتجات</span> {'> '}
            <span>{sampleProduct.category}</span> {'> '}
            <span className="text-gray-900 font-medium">{sampleProduct.name}</span>
          </nav>
        </div>
      </div>

      {/* محتوى المنتج الرئيسي */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* معرض الصور */}
          <div className="space-y-4">
            {/* الصورة الرئيسية */}
            <div className="relative aspect-square bg-white rounded-lg overflow-hidden shadow-lg">
              <Image
                src={sampleProduct.images[selectedImage]}
                alt={sampleProduct.name}
                fill
                className="object-cover"
                priority
              />
              {discountPercentage > 0 && (
                <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                  خصم {discountPercentage}%
                </div>
              )}
            </div>

            {/* الصور المصغرة */}
            <div className="flex gap-3">
              {sampleProduct.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                    selectedImage === index 
                      ? 'border-purple-500 shadow-lg' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Image
                    src={image}
                    alt={`${sampleProduct.name} - صورة ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* تفاصيل المنتج */}
          <div className="space-y-6">
            {/* العنوان والمعلومات الأساسية */}
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {sampleProduct.name}
              </h1>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span>العلامة التجارية: {sampleProduct.brand}</span>
                <span>•</span>
                <span>SKU: {sampleProduct.sku}</span>
              </div>
            </div>

            {/* التقييمات */}
            {sampleProduct.rating && (
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map(star => (
                    <svg 
                      key={star}
                      className={`w-5 h-5 ${
                        star <= sampleProduct.rating! ? 'text-yellow-400' : 'text-gray-300'
                      }`}
                      fill="currentColor" 
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="font-medium">{sampleProduct.rating}</span>
                <span className="text-gray-600">
                  ({sampleProduct.reviewCount} مراجعة)
                </span>
              </div>
            )}

            {/* السعر */}
            <div className="flex items-center gap-4">
              {sampleProduct.originalPrice && (
                <span className="text-2xl text-gray-500 line-through">
                  {sampleProduct.originalPrice} {sampleProduct.currency}
                </span>
              )}
              <span className="text-4xl font-bold text-purple-600">
                {sampleProduct.price} {sampleProduct.currency}
              </span>
              {discountPercentage > 0 && (
                <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-bold">
                  وفر {sampleProduct.originalPrice! - sampleProduct.price} {sampleProduct.currency}
                </span>
              )}
            </div>

            {/* وصف المنتج */}
            <p className="text-gray-700 leading-relaxed">
              {sampleProduct.description}
            </p>

            {/* اختيار اللون */}
            <div>
              <h3 className="text-lg font-semibold mb-3">اللون:</h3>
              <div className="flex gap-3">
                {sampleProduct.colors?.map(color => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 rounded-lg border-2 transition-all ${
                      selectedColor === color
                        ? 'border-purple-500 bg-purple-50 text-purple-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* اختيار المقاس */}
            <div>
              <h3 className="text-lg font-semibold mb-3">المقاس:</h3>
              <div className="grid grid-cols-4 gap-3">
                {sampleProduct.sizes?.map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-3 rounded-lg border-2 text-center font-medium transition-all ${
                      selectedSize === size
                        ? 'border-purple-500 bg-purple-50 text-purple-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* أزرار العمل */}
            <div className="flex gap-4">
              <button className="flex-1 bg-purple-600 text-white py-4 rounded-lg font-semibold hover:bg-purple-700 transition-colors">
                إضافة إلى السلة
              </button>
              <button className="px-6 py-4 border-2 border-purple-600 text-purple-600 rounded-lg font-semibold hover:bg-purple-50 transition-colors">
                ❤️
              </button>
            </div>

            {/* معلومات إضافية */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">التوفر:</span>
                  <span className="font-medium text-green-600 mr-2">
                    {sampleProduct.availability === 'in_stock' ? 'متوفر' : 'غير متوفر'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">الشحن:</span>
                  <span className="font-medium mr-2">مجاني</span>
                </div>
                <div>
                  <span className="text-gray-600">الإرجاع:</span>
                  <span className="font-medium mr-2">30 يوم</span>
                </div>
                <div>
                  <span className="text-gray-600">الضمان:</span>
                  <span className="font-medium mr-2">سنة واحدة</span>
                </div>
              </div>
            </div>

            {/* الكلمات المفتاحية */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">الكلمات المفتاحية:</h3>
              <div className="flex flex-wrap gap-2">
                {sampleProduct.tags.map(tag => (
                  <span 
                    key={tag}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* تحليل SEO للمحتوى */}
        <div className="mt-12">
          <SEOAnalyzer
            content={sampleProduct.description}
            title={sampleProduct.name}
            description={sampleProduct.description}
            className="mt-8"
          />
        </div>

        {/* قسم إحصائيات SEO */}
        <div className="mt-12 bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-6">تحليل SEO المتقدم</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* درجة SEO الإجمالية */}
            <div className="text-center">
              <div className={`text-3xl font-bold mb-2 ${
                seoAnalysis.grade === 'A' ? 'text-green-600' :
                seoAnalysis.grade === 'B' ? 'text-yellow-600' :
                seoAnalysis.grade === 'C' ? 'text-orange-600' : 'text-red-600'
              }`}>
                {seoAnalysis.grade}
              </div>
              <div className="text-sm text-gray-600">درجة SEO</div>
              <div className="text-xs text-gray-500">{seoAnalysis.score}/100</div>
            </div>

            {/* عدد الكلمات */}
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {seoAnalysis.analysis.wordCount}
              </div>
              <div className="text-sm text-gray-600">كلمة</div>
              <div className="text-xs text-gray-500">
                {seoAnalysis.analysis.readingTime} دقيقة قراءة
              </div>
            </div>

            {/* الصور المحسنة */}
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {sampleProduct.images.length}
              </div>
              <div className="text-sm text-gray-600">صورة محسنة</div>
              <div className="text-xs text-gray-500">OG صورة ديناميكية</div>
            </div>

            {/* الكلمات المفتاحية */}
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {sampleProduct.tags.length}
              </div>
              <div className="text-sm text-gray-600">كلمة مفتاحية</div>
              <div className="text-xs text-gray-500">محسنة للمشاركة</div>
            </div>
          </div>

          {/* توصيات التحسين */}
          {seoAnalysis.suggestions.length > 0 && (
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-3">توصيات التحسين:</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                {seoAnalysis.suggestions.map((suggestion, index) => (
                  <li key={index}>• {suggestion}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* قسم المشاركة المتقدمة */}
        <div className="mt-12 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-8 border border-purple-200">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            شارك هذا المنتج المميز
          </h3>
          
          <SocialShare
            url={`${process.env.NEXT_PUBLIC_BASE_URL}/products/${sampleProduct.id}`}
            title={sampleProduct.name}
            description={`${sampleProduct.description.substring(0, 100)}...`}
            image={sampleProduct.images[0]}
            shareButtons={['facebook', 'twitter', 'linkedin', 'whatsapp', 'telegram']}
            className="bg-white rounded-lg p-6 shadow-lg"
          />
        </div>
      </div>
    </div>
  );
}