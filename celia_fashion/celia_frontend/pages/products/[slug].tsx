/**
 * صفحة منتج ديناميكية مع Meta Tags محسنة
 */

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  HeartIcon, 
  ShoppingBagIcon, 
  StarIcon, 
  ShareIcon,
  TruckIcon,
  ShieldCheckIcon,
  ArrowLeftIcon,
  PlusIcon,
  MinusIcon
} from '@heroicons/react/24/outline';

// SEO
import { MetaTags, useDynamicSEO } from '../../hooks/useSEO';

// Types
import { Product } from '../../types';

export default function ProductPage() {
  const router = useRouter();
  const { slug } = router.query;
  
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);

  // جلب بيانات المنتج
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        // في التطبيق الحقيقي، ستأتي البيانات من API
        const response = await fetch(`/api/products/${slug}`);
        const productData = await response.json();
        setProduct(productData);
      } catch (error) {
        console.error('خطأ في جلب بيانات المنتج:', error);
        // بيانات تجريبية للتوضيح
        setProduct({
          id: '1',
          name: 'فستان أنيق فاخر',
          description: 'فستان أنيق مصنوع من أجود الأقمشة الفاخرة. يتميز بتصميم عصري وأنيق مناسب للمناسبات الخاصة.',
          short_description: 'فستان أنيق فاخر مناسب لجميع المناسبات',
          brand: 'CELIA FASHION',
          price: 299.99,
          compare_at_price: 399.99,
          discount_percentage: 25,
          category: 'فساتين',
          tags: ['فستان', 'أنيق', 'فاخر', 'مناسبات'],
          main_image: '/images/product-1.jpg',
          images: [
            '/images/product-1.jpg',
            '/images/product-1-2.jpg',
            '/images/product-1-3.jpg'
          ],
          slug: slug as string,
          availability: 'in_stock',
          rating: 4.8,
          review_count: 124,
          sku: 'CF-DR-001',
          colors: ['أسود', 'أحمر', 'أزرق'],
          sizes: ['S', 'M', 'L', 'XL']
        });
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchProduct();
    }
  }, [slug]);

  // إعداد SEO الديناميكي
  const seoData = useDynamicSEO('product', product);

  // إذا كان المنتج لم يتم تحميله بعد
  if (loading) {
    return (
      <div className="min-h-screen bg-ivory-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gold-600"></div>
      </div>
    );
  }

  // إذا لم يتم العثور على المنتج
  if (!product) {
    return (
      <>
        <MetaTags type="error" data={{ type: '404' }} />
        <div className="min-h-screen bg-ivory-100 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-slate-800 mb-4">المنتج غير موجود</h1>
            <p className="text-slate-600 mb-8">عذراً، المنتج الذي تبحث عنه غير متوفر</p>
            <Link href="/" className="btn-luxury">
              العودة للصفحة الرئيسية
            </Link>
          </div>
        </div>
      </>
    );
  }

  const breadcrumbs = [
    { name: 'الرئيسية', href: '/' },
    { name: 'المنتجات', href: '/products' },
    { name: product.category, href: `/products?category=${product.category}` },
    { name: product.name }
  ];

  const faqs = [
    {
      question: 'ما هي سياسة الإرجاع؟',
      answer: 'يمكنك إرجاع المنتج خلال 30 يوماً من تاريخ الشراء بشرط أن يكون في حالته الأصلية.'
    },
    {
      question: 'كم يستغرق الشحن؟',
      answer: 'عادة ما يستغرق الشحن 2-3 أيام عمل داخل المدينة و5-7 أيام للمحافظات.'
    },
    {
      question: 'هل المنتج متوفر بأحجام أخرى؟',
      answer: 'نعم، المنتج متوفر بجميع الأحجام من S إلى XL. يرجى التحقق من التوفر في قسم المقاسات.'
    }
  ];

  return (
    <>
      <MetaTags 
        type="product"
        data={product}
        breadcrumbs={breadcrumbs}
        faqs={faqs}
      />

      <div className="min-h-screen bg-ivory-100">
        {/* Header */}
        <header className="bg-white shadow-soft sticky top-0 z-40">
          <div className="container-luxury py-4">
            <div className="flex items-center justify-between">
              <Link href="/" className="flex items-center space-x-4">
                <ArrowLeftIcon className="w-6 h-6" />
                <span className="text-lg font-semibold">العودة للمنتجات</span>
              </Link>
              
              <div className="flex items-center space-x-4">
                <button 
                  onClick={() => setIsWishlisted(!isWishlisted)}
                  className={`p-2 rounded-full transition-colors ${
                    isWishlisted 
                      ? 'bg-red-100 text-red-600' 
                      : 'bg-ivory-100 text-slate-600 hover:bg-ivory-200'
                  }`}
                >
                  <HeartIcon className={`w-6 h-6 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
                
                <button className="p-2 rounded-full bg-ivory-100 text-slate-600 hover:bg-ivory-200">
                  <ShareIcon className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Product Details */}
        <main className="container-luxury py-8">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Product Images */}
            <div className="space-y-4">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-white">
                <Image
                  src={product.images?.[selectedImage] || product.main_image}
                  alt={product.name}
                  fill
                  className="object-cover"
                  priority
                />
                
                {product.discount_percentage > 0 && (
                  <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                    -{product.discount_percentage}%
                  </div>
                )}
              </div>
              
              {/* Thumbnail Images */}
              {product.images && product.images.length > 1 && (
                <div className="flex space-x-4 overflow-x-auto">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 ${
                        selectedImage === index 
                          ? 'ring-2 ring-gold-600' 
                          : 'hover:ring-2 hover:ring-gold-300'
                      }`}
                    >
                      <Image
                        src={image}
                        alt={`${product.name} - ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              {/* Brand */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500 font-medium">{product.brand}</span>
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <StarIcon
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.floor(product.rating || 0)
                          ? 'text-gold-500 fill-current'
                          : 'text-slate-300'
                      }`}
                    />
                  ))}
                  <span className="text-sm text-slate-600 mr-2">
                    ({product.review_count} تقييم)
                  </span>
                </div>
              </div>

              {/* Title */}
              <h1 className="text-3xl md:text-4xl font-bold text-slate-800 font-luxury">
                {product.name}
              </h1>

              {/* Price */}
              <div className="flex items-center space-x-4">
                <span className="text-3xl font-bold text-slate-800">
                  ${product.price}
                </span>
                {product.compare_at_price && product.compare_at_price > product.price && (
                  <span className="text-lg text-slate-500 line-through">
                    ${product.compare_at_price}
                  </span>
                )}
                {product.discount_percentage > 0 && (
                  <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-sm font-medium">
                    وفر {product.discount_percentage}%
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-slate-600 leading-relaxed">
                {product.description || product.short_description}
              </p>

              {/* Colors */}
              {product.colors && product.colors.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-3">اللون</h3>
                  <div className="flex space-x-3">
                    {product.colors.map((color) => (
                      <button
                        key={color}
                        className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:border-gold-600 hover:text-gold-600 transition-colors"
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes */}
              {product.sizes && product.sizes.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-3">المقاس</h3>
                  <div className="flex space-x-3">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        className="w-12 h-12 border border-slate-300 rounded-lg text-slate-700 hover:border-gold-600 hover:text-gold-600 transition-colors font-medium"
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="flex items-center space-x-4">
                <span className="text-lg font-semibold text-slate-800">الكمية</span>
                <div className="flex items-center border border-slate-300 rounded-lg">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 hover:bg-ivory-100 transition-colors"
                  >
                    <MinusIcon className="w-5 h-5" />
                  </button>
                  <span className="px-4 py-2 min-w-[60px] text-center">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-2 hover:bg-ivory-100 transition-colors"
                  >
                    <PlusIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Add to Cart */}
              <div className="flex space-x-4">
                <button className="flex-1 btn-luxury">
                  <ShoppingBagIcon className="w-5 h-5 mr-2" />
                  إضافة للسلة
                </button>
                <button className="px-8 py-4 border-2 border-gold-600 text-gold-600 rounded-lg hover:bg-gold-600 hover:text-white transition-colors font-medium">
                  اشتري الآن
                </button>
              </div>

              {/* Features */}
              <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-200">
                <div className="flex items-center space-x-3">
                  <TruckIcon className="w-6 h-6 text-gold-600" />
                  <span className="text-slate-600">شحن مجاني</span>
                </div>
                <div className="flex items-center space-x-3">
                  <ShieldCheckIcon className="w-6 h-6 text-gold-600" />
                  <span className="text-slate-600">ضمان الجودة</span>
                </div>
              </div>

              {/* SKU */}
              <div className="pt-4 border-t border-slate-200">
                <p className="text-sm text-slate-500">
                  رمز المنتج: <span className="font-mono">{product.sku}</span>
                </p>
                <p className="text-sm text-slate-500">
                  الفئة: <span className="font-medium">{product.category}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Product Details Tabs */}
          <div className="mt-16">
            <div className="border-b border-slate-200">
              <nav className="flex space-x-8">
                <button className="py-4 px-1 border-b-2 border-gold-600 text-gold-600 font-medium">
                  الوصف
                </button>
                <button className="py-4 px-1 border-b-2 border-transparent text-slate-500 hover:text-slate-700">
                  التقييمات
                </button>
                <button className="py-4 px-1 border-b-2 border-transparent text-slate-500 hover:text-slate-700">
                  المرتجعات
                </button>
              </nav>
            </div>
            
            <div className="py-8">
              <div className="prose max-w-none">
                <p className="text-slate-600 leading-relaxed">
                  {product.description}
                </p>
                
                {product.tags && product.tags.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-lg font-semibold text-slate-800 mb-3">الكلمات المفتاحية</h4>
                    <div className="flex flex-wrap gap-2">
                      {product.tags.map((tag) => (
                        <span 
                          key={tag}
                          className="px-3 py-1 bg-ivory-200 text-slate-700 rounded-full text-sm"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}