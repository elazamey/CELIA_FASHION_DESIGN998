/**
 * CELIA Fashion - صفحة منتج مع التوصيات الذكية
 * مثال عملي لاستخدام نظام التوصيات المتقدم
 */

'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import SmartProductGrid from '@/components/SmartProductGrid';
import { useSmartRecommendations } from '@/lib/recommendations/smart-recommender';
import { UserBehaviorData, AnalyticsEvent } from '@/types';

// بيانات منتج تجريبي
const sampleProduct = {
  id: 1,
  name: "فستان أنيق أسود من CELIA",
  price: 299.99,
  compare_at_price: 399.99,
  currency: "SAR",
  brand: "CELIA",
  color: "أسود",
  main_image: "/images/products/dress-black-1.jpg",
  categories: [{ id: 1, name: "فساتين", slug: "dresses" }],
  is_in_stock: true,
  avg_rating: 4.8,
  review_count: 127
};

// بيانات المستخدم التجريبية
const sampleUserData: UserBehaviorData = {
  user_id: 123,
  viewed_products: [1, 2, 3, 4, 5],
  liked_products: [1, 3, 7],
  cart_items: [
    {
      id: 1,
      user_id: 123,
      product_id: 1,
      quantity: 1,
      color: "أسود",
      size: "M",
      customizations: "",
      added_at: "2024-01-20T10:00:00Z",
      updated_at: "2024-01-20T10:00:00Z",
      product: sampleProduct as any
    }
  ],
  purchase_history: [
    {
      id: 1,
      order_number: "ORD-001",
      user_id: 123,
      billing_name: "أحمد محمد",
      billing_email: "ahmed@example.com",
      billing_address: "شارع الملك فهد",
      billing_city: "الرياض",
      billing_state: "الرياض",
      billing_postal_code: "12345",
      billing_country: "السعودية",
      subtotal: 299.99,
      shipping_cost: 25,
      tax_amount: 44.99,
      discount_amount: 50,
      total_amount: 319.98,
      currency: "SAR",
      exchange_rate: 1,
      status: "delivered" as const,
      payment_status: "paid" as const,
      created_at: "2024-01-15T00:00:00Z",
      updated_at: "2024-01-20T00:00:00Z",
      items: [
        {
          id: 1,
          product_id: 1,
          product_name: "فستان أنيق أسود",
          product_sku: "DRESS-001-BLK",
          product_image: "/images/products/dress-black-1.jpg",
          quantity: 1,
          unit_price: 299.99,
          total_price: 299.99,
          color: "أسود",
          size: "M",
          customizations: "",
          created_at: "2024-01-15T00:00:00Z"
        }
      ]
    }
  ],
  search_history: ["فستان أنيق", "ملابس سهرة", "فستان أسود"],
  session_duration: 15,
  age_group: "26-35" as const,
  gender: "female" as const,
  preferred_brands: ["CELIA", "LUXE"],
  preferred_categories: ["فساتين", "بلوزات"],
  price_range: { min: 150, max: 400 },
  location: "الرياض",
  browsing_frequency: "weekly" as const
};

export default function ProductWithSmartRecommendations() {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState('أسود');
  const [selectedSize, setSelectedSize] = useState('M');
  const [quantity, setQuantity] = useState(1);
  
  const { trackUserBehavior } = useSmartRecommendations();

  // تتبع عرض المنتج
  useEffect(() => {
    const event: AnalyticsEvent = {
      event: 'product_view',
      properties: {
        product_id: sampleProduct.id,
        product_name: sampleProduct.name,
        category: sampleProduct.categories[0].name,
        price: sampleProduct.price
      },
      user_id: sampleUserData.user_id,
      timestamp: new Date().toISOString()
    };
    
    trackUserBehavior(event);
  }, []);

  const discountPercentage = Math.round(
    ((sampleProduct.compare_at_price || sampleProduct.price) - sampleProduct.price) / (sampleProduct.compare_at_price || sampleProduct.price) * 100
  );

  const handleAddToCart = () => {
    const event: AnalyticsEvent = {
      event: 'add_to_cart',
      properties: {
        product_id: sampleProduct.id,
        product_name: sampleProduct.name,
        quantity: quantity,
        color: selectedColor,
        size: selectedSize,
        price: sampleProduct.price
      },
      user_id: sampleUserData.user_id,
      timestamp: new Date().toISOString()
    };
    
    trackUserBehavior(event);
    
    // إضافة للسلة (منطق التطبيق)
    alert(`تم إضافة ${quantity} قطعة من ${sampleProduct.name} إلى السلة`);
  };

  const handleBuyNow = () => {
    const event: AnalyticsEvent = {
      event: 'buy_now',
      properties: {
        product_id: sampleProduct.id,
        product_name: sampleProduct.name,
        quantity: quantity,
        color: selectedColor,
        size: selectedSize,
        price: sampleProduct.price,
        total_value: sampleProduct.price * quantity
      },
      user_id: sampleUserData.user_id,
      timestamp: new Date().toISOString()
    };
    
    trackUserBehavior(event);
    
    // الانتقال لصفحة الشراء (منطق التطبيق)
    window.location.href = '/checkout';
  };

  const handleRecommendationClick = (recommendation: any) => {
    console.log('تم النقر على التوصية:', recommendation);
    
    const event: AnalyticsEvent = {
      event: 'recommendation_click',
      properties: {
        recommendation_type: recommendation.type,
        product_id: recommendation.product.id,
        score: recommendation.score,
        reason: recommendation.reason
      },
      user_id: sampleUserData.user_id,
      timestamp: new Date().toISOString()
    };
    
    trackUserBehavior(event);
  };

  const handleRecommendationView = (recommendation: any) => {
    const event: AnalyticsEvent = {
      event: 'recommendation_view',
      properties: {
        recommendation_type: recommendation.type,
        product_id: recommendation.product.id,
        score: recommendation.score
      },
      user_id: sampleUserData.user_id,
      timestamp: new Date().toISOString()
    };
    
    trackUserBehavior(event);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* مسار التنقل */}
        <nav className="text-sm text-gray-600 mb-8">
          <Link href="/" className="hover:text-purple-600">الرئيسية</Link>
          {' > '}
          <Link href="/products" className="hover:text-purple-600">المنتجات</Link>
          {' > '}
          <Link href={`/products/category/${sampleProduct.categories[0].slug}`} className="hover:text-purple-600">
            {sampleProduct.categories[0].name}
          </Link>
          {' > '}
          <span className="text-gray-900 font-medium">{sampleProduct.name}</span>
        </nav>

        {/* محتوى المنتج الرئيسي */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* معرض الصور */}
          <div className="space-y-4">
            <div className="relative aspect-square bg-white rounded-xl overflow-hidden shadow-lg">
              <Image
                src={sampleProduct.main_image}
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
          </div>

          {/* تفاصيل المنتج */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {sampleProduct.name}
              </h1>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span>العلامة التجارية: {sampleProduct.brand}</span>
                <span>•</span>
                <span>متوفر في المخزن</span>
              </div>
            </div>

            {/* التقييمات */}
            <div className="flex items-center gap-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map(star => (
                  <svg 
                    key={star}
                    className={`w-5 h-5 ${
                      star <= sampleProduct.avg_rating ? 'text-yellow-400' : 'text-gray-300'
                    }`}
                    fill="currentColor" 
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <span className="font-medium">{sampleProduct.avg_rating}</span>
              <span className="text-gray-600">({sampleProduct.review_count} مراجعة)</span>
            </div>

            {/* السعر */}
            <div className="flex items-center gap-4">
              {sampleProduct.compare_at_price && (
                <span className="text-2xl text-gray-500 line-through">
                  {sampleProduct.compare_at_price} {sampleProduct.currency}
                </span>
              )}
              <span className="text-4xl font-bold text-purple-600">
                {sampleProduct.price} {sampleProduct.currency}
              </span>
            </div>

            {/* اختيار اللون */}
            <div>
              <h3 className="text-lg font-semibold mb-3">اللون:</h3>
              <div className="flex gap-3">
                {['أسود', 'أزرق ملكي', 'أحمر'].map(color => (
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
                {['S', 'M', 'L', 'XL'].map(size => (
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

            {/* الكمية */}
            <div>
              <h3 className="text-lg font-semibold mb-3">الكمية:</h3>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50"
                >
                  -
                </button>
                <span className="w-16 text-center font-semibold text-lg">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50"
                >
                  +
                </button>
              </div>
            </div>

            {/* أزرار العمل */}
            <div className="flex gap-4">
              <button 
                onClick={handleAddToCart}
                className="flex-1 bg-purple-600 text-white py-4 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
              >
                إضافة إلى السلة
              </button>
              <button 
                onClick={handleBuyNow}
                className="flex-1 bg-orange-600 text-white py-4 rounded-lg font-semibold hover:bg-orange-700 transition-colors"
              >
                شراء الآن
              </button>
            </div>

            {/* معلومات إضافية */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">الشحن:</span>
                  <span className="font-medium mr-2 text-green-600">مجاني</span>
                </div>
                <div>
                  <span className="text-gray-600">الإرجاع:</span>
                  <span className="font-medium mr-2">30 يوم</span>
                </div>
                <div>
                  <span className="text-gray-600">الضمان:</span>
                  <span className="font-medium mr-2">سنة واحدة</span>
                </div>
                <div>
                  <span className="text-gray-600">الدفع:</span>
                  <span className="font-medium mr-2">آمن 100%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* التوصيات الذكية */}
        <div className="space-y-12">
          {/* منتجات مشابهة */}
          <SmartProductGrid
            gridType="similar_products"
            productId={sampleProduct.id}
            title="منتجات مشابهة"
            subtitle="منتجات أخرى قد تعجبك بناءً على اختيارك الحالي"
            limit={8}
            showReason={true}
            showScore={true}
            columns={4}
            onRecommendationClick={handleRecommendationClick}
            onRecommendationView={handleRecommendationView}
          />

          {/* منتجات مخصصة للمستخدم */}
          <SmartProductGrid
            gridType="personalized"
            userData={sampleUserData}
            title="منتجات مخصصة لك"
            subtitle="منتجات مختارة خصيصاً بناءً على اهتماماتك وسلوكك"
            limit={12}
            showReason={true}
            showScore={true}
            columns={4}
            onRecommendationClick={handleRecommendationClick}
            onRecommendationView={handleRecommendationView}
          />

          {/* المنتجات الأكثر رواجاً */}
          <SmartProductGrid
            gridType="trending"
            title="الأكثر رواجاً الآن"
            subtitle="المنتجات الأكثر مبيعاً وشعبية هذا الأسبوع"
            limit={8}
            showReason={true}
            columns={4}
            onRecommendationClick={handleRecommendationClick}
            onRecommendationView={handleRecommendationView}
          />

          {/* منتجات مقترحة بعد الشراء (إذا كان هناك منتجات في السلة) */}
          {sampleUserData.cart_items.length > 0 && (
            <SmartProductGrid
              gridType="cart_abandoned"
              cartItems={sampleUserData.cart_items}
              userData={sampleUserData}
              title="أكمل مشترياتك"
              subtitle="منتجات أخرى تكمل سلتك الحالية"
              limit={6}
              showReason={true}
              columns={3}
              onRecommendationClick={handleRecommendationClick}
              onRecommendationView={handleRecommendationView}
            />
          )}

          {/* منتجات مقترحة بعد الشراء */}
          <SmartProductGrid
            gridType="post_purchase"
            recentOrders={sampleUserData.purchase_history}
            title="منتجات تكمل مجموعتك"
            subtitle="منتجات مكملة بناءً على مشترياتك السابقة"
            limit={8}
            showReason={true}
            columns={4}
            onRecommendationClick={handleRecommendationClick}
            onRecommendationView={handleRecommendationView}
          />

          {/* منتجات الموسمية */}
          <SmartProductGrid
            gridType="seasonal"
            title="صيحات الموسم"
            subtitle="أحدث صيحات هذا الموسم"
            limit={10}
            showReason={true}
            columns={5}
            onRecommendationClick={handleRecommendationClick}
            onRecommendationView={handleRecommendationView}
          />
        </div>
      </div>
    </div>
  );
}