/**
 * CELIA Fashion - الصفحة الرئيسية مع التوصيات الذكية
 * مثال متكامل لاستخدام نظام التوصيات في الصفحة الرئيسية
 */

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import SmartProductGrid from '@/components/SmartProductGrid';
import RecommendationAnalytics from '@/components/RecommendationAnalytics';
import { useSmartRecommendations } from '@/lib/recommendations/smart-recommender';
import { UserBehaviorData, AnalyticsEvent } from '@/types';

// بيانات المستخدم التجريبية
const sampleUserData: UserBehaviorData = {
  user_id: 123,
  viewed_products: [1, 2, 3, 4, 5, 6, 7, 8],
  liked_products: [1, 3, 7, 12],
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
      product: {
        id: 1,
        name: "فستان أنيق",
        slug: "elegant-dress",
        price: 299.99,
        currency: "SAR",
        main_image: "/images/products/dress-1.jpg"
      } as any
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
      subtotal: 599.98,
      shipping_cost: 25,
      tax_amount: 89.99,
      discount_amount: 50,
      total_amount: 664.97,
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
          product_name: "فستان أنيق",
          product_sku: "DRESS-001",
          product_image: "/images/products/dress-1.jpg",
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
  search_history: ["فستان أنيق", "ملابس سهرة", "إكسسوارات"],
  session_duration: 15,
  age_group: "26-35" as const,
  gender: "female" as const,
  preferred_brands: ["CELIA", "LUXE", "CHIC"],
  preferred_categories: ["فساتين", "بلوزات", "إكسسوارات"],
  price_range: { min: 150, max: 500 },
  location: "الرياض",
  browsing_frequency: "weekly" as const
};

export default function HomePageWithSmartRecommendations() {
  const [selectedTab, setSelectedTab] = useState<'home' | 'analytics'>('home');
  const [greeting, setGreeting] = useState('');
  
  const { trackUserBehavior } = useSmartRecommendations();

  // تحديد التحية حسب الوقت
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) {
      setGreeting('صباح الخير');
    } else if (hour < 18) {
      setGreeting('مساء الخير');
    } else {
      setGreeting('مساء الخير');
    }
  }, []);

  // تتبع دخول الصفحة
  useEffect(() => {
    const event: AnalyticsEvent = {
      event: 'homepage_visit',
      properties: {
        user_type: 'returning',
        session_duration: sampleUserData.session_duration,
        preferred_categories: sampleUserData.preferred_categories
      },
      user_id: sampleUserData.user_id,
      timestamp: new Date().toISOString()
    };
    
    trackUserBehavior(event);
  }, []);

  const handleRecommendationClick = (recommendation: any) => {
    console.log('تم النقر على التوصية:', recommendation);
    
    const event: AnalyticsEvent = {
      event: 'homepage_recommendation_click',
      properties: {
        recommendation_type: recommendation.type,
        product_id: recommendation.product.id,
        position: recommendation.position || 0
      },
      user_id: sampleUserData.user_id,
      timestamp: new Date().toISOString()
    };
    
    trackUserBehavior(event);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* شريط التنقل العلوي */}
      <nav className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <Link href="/" className="text-2xl font-bold text-purple-600">
                CELIA Fashion
              </Link>
              <div className="hidden md:flex items-center gap-6">
                <Link href="/" className="text-gray-900 hover:text-purple-600 font-medium">
                  الرئيسية
                </Link>
                <Link href="/products" className="text-gray-600 hover:text-purple-600">
                  المنتجات
                </Link>
                <Link href="/categories" className="text-gray-600 hover:text-purple-600">
                  الفئات
                </Link>
                <Link href="/about" className="text-gray-600 hover:text-purple-600">
                  من نحن
                </Link>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSelectedTab(selectedTab === 'home' ? 'analytics' : 'home')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedTab === 'analytics'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {selectedTab === 'analytics' ? 'عرض التوصيات' : 'عرض التحليلات'}
              </button>
              
              <Link href="/cart" className="relative">
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m1.6 0L7 13m0 0L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H19M7 13v4a2 2 0 002 2h8a2 2 0 002-2v-4m-8 0V9a2 2 0 012-2h4a2 2 0 012 2v4.01" />
                </svg>
                {sampleUserData.cart_items.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {sampleUserData.cart_items.length}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {selectedTab === 'home' ? (
        <>
          {/* القسم الرئيسي */}
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
            <div className="container mx-auto px-4 py-16">
              <div className="text-center max-w-3xl mx-auto">
                <h1 className="text-5xl font-bold mb-4">
                  {greeting}، أهلاً بك في CELIA Fashion
                </h1>
                <p className="text-xl mb-8 text-purple-100">
                  اكتشف أحدث صيحات الموضة مع نظام التوصيات الذكي الذي يختار لك أفضل المنتجات
                </p>
                
                <div className="flex items-center justify-center gap-8 text-sm">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span>توصيات مخصصة</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                    </svg>
                    <span>8 أنواع توصيات</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                    </svg>
                    <span>دعم 24/7</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* إحصائيات سريعة */}
          <div className="bg-white border-b">
            <div className="container mx-auto px-4 py-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                <div>
                  <div className="text-3xl font-bold text-purple-600 mb-2">89.2%</div>
                  <div className="text-sm text-gray-600">دقة التوصيات</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-green-600 mb-2">12.5%</div>
                  <div className="text-sm text-gray-600">معدل النقر</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-blue-600 mb-2">8.3%</div>
                  <div className="text-sm text-gray-600">معدل التحويل</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-orange-600 mb-2">4.6/5</div>
                  <div className="text-sm text-gray-600">رضا العملاء</div>
                </div>
              </div>
            </div>
          </div>

          {/* أقسام التوصيات */}
          <div className="container mx-auto px-4 py-12">
            <div className="space-y-16">
              {/* المنتجات المخصصة */}
              <section>
                <SmartProductGrid
                  gridType="personalized"
                  userData={sampleUserData}
                  title={`مرحباً ${sampleUserData.user_id}! منتجات مخصصة لك`}
                  subtitle="منتجات مختارة خصيصاً بناءً على اهتماماتك وسلوكك"
                  limit={12}
                  showReason={true}
                  showScore={true}
                  columns={4}
                  onRecommendationClick={handleRecommendationClick}
                />
              </section>

              {/* المنتجات الأكثر رواجاً */}
              <section>
                <SmartProductGrid
                  gridType="trending"
                  title="الأكثر رواجاً الآن 🔥"
                  subtitle="المنتجات الأكثر مبيعاً وشعبية هذا الأسبوع"
                  limit={8}
                  showReason={true}
                  columns={4}
                  onRecommendationClick={handleRecommendationClick}
                />
              </section>

              {/* منتجات موسمية */}
              <section>
                <SmartProductGrid
                  gridType="seasonal"
                  title="صيحات الموسم 🍂"
                  subtitle="أحدث صيحات هذا الموسم"
                  limit={10}
                  showReason={true}
                  columns={5}
                  onRecommendationClick={handleRecommendationClick}
                />
              </section>

              {/* توصيات ديموغرافية */}
              <section>
                <SmartProductGrid
                  gridType="demographic"
                  userData={sampleUserData}
                  title="مناسب لك 👤"
                  subtitle="منتجات مناسبة لملفك الشخصي والعمر"
                  limit={8}
                  showReason={true}
                  columns={4}
                  onRecommendationClick={handleRecommendationClick}
                />
              </section>

              {/* إذا كان هناك منتجات في السلة */}
              {sampleUserData.cart_items.length > 0 && (
                <section className="bg-gradient-to-r from-orange-50 to-red-50 rounded-2xl p-8 border border-orange-200">
                  <SmartProductGrid
                    gridType="cart_abandoned"
                    cartItems={sampleUserData.cart_items}
                    userData={sampleUserData}
                    title="أكمل مشترياتك ⏰"
                    subtitle="هذه المنتجات تكمل سلتك الحالية"
                    limit={6}
                    showReason={true}
                    columns={3}
                    onRecommendationClick={handleRecommendationClick}
                  />
                </section>
              )}

              {/* توصيات ما بعد الشراء */}
              <section className="bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl p-8 border border-green-200">
                <SmartProductGrid
                  gridType="post_purchase"
                  recentOrders={sampleUserData.purchase_history}
                  title="منتجات تكمل مجموعتك ✨"
                  subtitle="منتجات مكملة بناءً على مشترياتك السابقة"
                  limit={8}
                  showReason={true}
                  columns={4}
                  onRecommendationClick={handleRecommendationClick}
                />
              </section>
            </div>
          </div>

          {/* الفوتر */}
          <footer className="bg-gray-900 text-white py-12 mt-16">
            <div className="container mx-auto px-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <div>
                  <h3 className="text-xl font-bold mb-4">CELIA Fashion</h3>
                  <p className="text-gray-400">
                    متجرك المفضل للأزياء العصرية مع نظام توصيات ذكي
                  </p>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-4">روابط سريعة</h4>
                  <ul className="space-y-2 text-gray-400">
                    <li><Link href="/products" className="hover:text-white">المنتجات</Link></li>
                    <li><Link href="/categories" className="hover:text-white">الفئات</Link></li>
                    <li><Link href="/about" className="hover:text-white">من نحن</Link></li>
                    <li><Link href="/contact" className="hover:text-white">اتصل بنا</Link></li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-4">خدمة العملاء</h4>
                  <ul className="space-y-2 text-gray-400">
                    <li><Link href="/help" className="hover:text-white">المساعدة</Link></li>
                    <li><Link href="/returns" className="hover:text-white">الإرجاع</Link></li>
                    <li><Link href="/shipping" className="hover:text-white">الشحن</Link></li>
                    <li><Link href="/size-guide" className="hover:text-white">دليل المقاسات</Link></li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-4">تابعنا</h4>
                  <div className="flex gap-4">
                    <Link href="#" className="text-gray-400 hover:text-white">
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                      </svg>
                    </Link>
                    <Link href="#" className="text-gray-400 hover:text-white">
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.120.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.746-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24.009 12.017 24.009c6.624 0 11.99-5.367 11.99-11.988C24.007 5.367 18.641.001.012.001z"/>
                      </svg>
                    </Link>
                    <Link href="#" className="text-gray-400 hover:text-white">
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
              
              <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
                <p>&copy; 2025 CELIA Fashion. جميع الحقوق محفوظة.</p>
              </div>
            </div>
          </footer>
        </>
      ) : (
        // عرض التحليلات
        <div className="min-h-screen">
          <RecommendationAnalytics
            showTrends={true}
            showPerformance={true}
            showUserInsights={true}
          />
        </div>
      )}
    </div>
  );
}