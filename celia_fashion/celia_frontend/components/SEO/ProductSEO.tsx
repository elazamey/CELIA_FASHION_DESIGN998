/**
 * CELIA Fashion - Product SEO Component
 * مكون SEO مخصص لصفحات المنتجات
 */

'use client';

import { useEffect } from 'react';
import { useSEO } from '@/components/SEO/SEOMeta';
import { ProductSEOData, socialMetaGenerator } from '@/lib/seo/social-meta';

interface ProductSEOProps {
  product: ProductSEOData;
  className?: string;
}

export function ProductSEO({ product, className = '' }: ProductSEOProps) {
  const { 
    generateProductMeta, 
    updateMeta, 
    updateCanonical, 
    addStructuredData 
  } = useSEO();

  useEffect(() => {
    // توليد Meta Tags للمنتج
    const meta = generateProductMeta(product);
    updateMeta(meta);

    // تحديث الرابط الأساسي
    updateCanonical(`${process.env.NEXT_PUBLIC_BASE_URL || 'https://celia-fashion.com'}/products/${product.id}`);

    // إضافة Structured Data للمنتج
    if (meta.jsonLd) {
      addStructuredData(meta.jsonLd);
    }
  }, [product, generateProductMeta, updateMeta, updateCanonical, addStructuredData]);

  return (
    <div className={`product-seo ${className}`}>
      {/* هذا المكون لا يعرض أي محتوى مرئي */}
      {/* Meta tags تُدار من خلال Hook useSEO */}
    </div>
  );
}

/**
 * مكون لمشاركة المنتج على وسائل التواصل الاجتماعي
 */
interface ProductSocialShareProps {
  product: ProductSEOData;
  className?: string;
}

export function ProductSocialShare({ product, className = '' }: ProductSocialShareProps) {
  const productUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'https://celia-fashion.com'}/products/${product.id}`;
  const shareDescription = `${product.name} - ${product.price} ${product.currency} من ${product.brand}. ${product.description.substring(0, 100)}...`;

  const shareMeta = socialMetaGenerator.generateSocialShareMeta(
    productUrl,
    product.name,
    shareDescription,
    product.images[0],
    'product'
  );

  return (
    <div className={`product-social-share ${className}`}>
      {/* يمكن إضافة أزرار مشاركة مخصصة هنا */}
      {/* أو استخدام مكون SocialShare العام */}
    </div>
  );
}

/**
 * مكون عرض بيانات SEO المنتج
 */
interface ProductSEOInfoProps {
  product: ProductSEOData;
  className?: string;
}

export function ProductSEOInfo({ product, className = '' }: ProductSEOInfoProps) {
  const {
    name,
    price,
    originalPrice,
    currency,
    category,
    brand,
    tags,
    rating,
    reviewCount,
    availability,
    colors,
    sizes,
    sku
  } = product;

  const discountPercentage = originalPrice 
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  return (
    <div className={`product-seo-info ${className}`}>
      <div className="bg-gradient-to-r from-amber-50 to-purple-50 rounded-lg p-6 border border-amber-200">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          معلومات SEO للمنتج
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          {/* معلومات أساسية */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">الاسم:</span>
              <span className="font-medium">{name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">الفئة:</span>
              <span className="font-medium">{category}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">العلامة التجارية:</span>
              <span className="font-medium">{brand}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">SKU:</span>
              <span className="font-medium">{sku || 'غير محدد'}</span>
            </div>
          </div>

          {/* معلومات التسعير والتوفر */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">السعر:</span>
              <span className="font-bold text-lg text-purple-600">
                {price} {currency}
              </span>
            </div>
            {originalPrice && (
              <div className="flex justify-between">
                <span className="text-gray-600">السعر الأصلي:</span>
                <span className="text-gray-500 line-through">
                  {originalPrice} {currency}
                </span>
              </div>
            )}
            {discountPercentage > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-600">نسبة الخصم:</span>
                <span className="font-bold text-red-600">
                  {discountPercentage}%
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-600">التوفر:</span>
              <span className={`font-medium ${
                availability === 'in_stock' ? 'text-green-600' : 
                availability === 'out_of_stock' ? 'text-red-600' : 'text-orange-600'
              }`}>
                {availability === 'in_stock' ? 'متوفر' : 
                 availability === 'out_of_stock' ? 'غير متوفر' : 'طلب مسبق'}
              </span>
            </div>
          </div>

          {/* التقييمات والمراجعات */}
          {rating && (
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">التقييم:</span>
                <div className="flex items-center gap-1">
                  <span className="font-bold text-yellow-600">{rating}</span>
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map(star => (
                      <svg 
                        key={star}
                        className={`w-4 h-4 ${
                          star <= rating ? 'text-yellow-400' : 'text-gray-300'
                        }`}
                        fill="currentColor" 
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </div>
              </div>
              {reviewCount && (
                <div className="flex justify-between">
                  <span className="text-gray-600">عدد المراجعات:</span>
                  <span className="font-medium">{reviewCount} مراجعة</span>
                </div>
              )}
            </div>
          )}

          {/* الألوان والأحجام */}
          <div className="space-y-2">
            {colors && colors.length > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-600">الألوان:</span>
                <div className="flex gap-1">
                  {colors.slice(0, 5).map(color => (
                    <div 
                      key={color}
                      className="w-4 h-4 rounded-full border border-gray-300"
                      style={{ backgroundColor: color.toLowerCase() }}
                      title={color}
                    />
                  ))}
                  {colors.length > 5 && (
                    <span className="text-xs text-gray-500">+{colors.length - 5}</span>
                  )}
                </div>
              </div>
            )}
            {sizes && sizes.length > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-600">الأحجام:</span>
                <span className="font-medium">{sizes.join(', ')}</span>
              </div>
            )}
          </div>
        </div>

        {/* الكلمات المفتاحية */}
        {tags && tags.length > 0 && (
          <div className="mt-4 pt-4 border-t border-amber-200">
            <div className="text-gray-600 text-sm mb-2">الكلمات المفتاحية:</div>
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <span 
                  key={tag}
                  className="px-2 py-1 bg-amber-100 text-amber-800 rounded-md text-xs font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}