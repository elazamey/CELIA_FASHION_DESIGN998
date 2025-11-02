/**
 * Enhanced Home Page with Structured Data
 * الصفحة الرئيسية المحسنة مع البيانات المنظمة
 */

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import Head from 'next/head';
import { 
  HeartIcon, 
  ShoppingBagIcon, 
  StarIcon, 
  ChevronRightIcon,
  SparklesIcon,
  EyeIcon,
  TruckIcon,
  ShieldCheckIcon,
  ClockIcon,
  UsersIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';

// Structured Data Components
import { 
  PageStructuredData, 
  BreadcrumbsStructuredData,
  FAQStructuredData 
} from '../components/SEO/StructuredDataComponents';
import { useHomePageStructuredData, useFAQStructuredData } from '../lib/seo/use-structured-data';
import { BreadcrumbItem } from '../lib/seo/structured-data';

// مكونات مخصصة
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';

// Breadcrumbs للصفحة الرئيسية
const homeBreadcrumbs: BreadcrumbItem[] = [
  { name: 'الرئيسية', url: 'https://celia-fashion.com/', position: 1 }
];

// أسئلة شائعة للموقع
const homePageFAQs = [
  {
    question: "ما هي سياسة التوصيل في متجر CELIA؟",
    answer: "نوفر خدمة توصيل مجانية للطلبات فوق 200 ريال داخل الرياض خلال 24 ساعة، والتوصيل لباقي المدن خلال 2-5 أيام عمل."
  },
  {
    question: "هل يمكنني إرجاع أو استبدال المنتجات؟",
    answer: "نعم، نتيح إرجاع أو استبدال المنتجات خلال 30 يوماً من تاريخ الاستلام بشرط أن تكون في حالتها الأصلية مع جميع ملحقاتها."
  },
  {
    question: "ما هي طرق الدفع المتاحة؟",
    answer: "نقبل جميع بطاقات الائتمان، مدى، PayPal، والدفع عند الاستلام للطلبات المحلية."
  },
  {
    question: "هل تقدمون استشارة مجانية للأزياء؟",
    answer: "نعم، نقدم استشارة مجانية عبر الهاتف أو الشات لتوصيتك بأفضل منتجات تناسب ذوقك ومناسباتك."
  },
  {
    question: "كيف يمكنني تتبع طلبي؟",
    answer: "ستحصل على رقم تتبع فوري بعد تأكيد الطلب، ويمكنك متابعة شحنتك عبر موقعنا أو تطبيق الجوال."
  }
];

// منتجات مميزة للعرض
const featuredProducts = [
  {
    id: 'dress-001',
    name: 'فستان كاجوال أنيق',
    price: 299.99,
    originalPrice: 399.99,
    image: '/products/elegant-dress-001.jpg',
    rating: 4.8,
    reviewCount: 156,
    isOnSale: true,
    category: 'فساتين نسائية',
    slug: 'elegant-dress-001'
  },
  {
    id: 'jacket-002',
    name: 'جاكيت جينز عصري',
    price: 449.99,
    originalPrice: null,
    image: '/products/modern-denim-jacket-002.jpg',
    rating: 4.6,
    reviewCount: 89,
    isOnSale: false,
    category: 'جاكيتات',
    slug: 'modern-denim-jacket-002'
  },
  {
    id: 'bag-003',
    name: 'حقيبة يد فاخرة',
    price: 599.99,
    originalPrice: 799.99,
    image: '/products/luxury-handbag-003.jpg',
    rating: 4.9,
    reviewCount: 234,
    isOnSale: true,
    category: 'حقائب',
    slug: 'luxury-handbag-003'
  },
  {
    id: 'shoes-004',
    name: 'أحذية كعب عالي مريح',
    price: 349.99,
    originalPrice: null,
    image: '/products/comfortable-heels-004.jpg',
    rating: 4.7,
    reviewCount: 178,
    isOnSale: false,
    category: 'أحذية نسائية',
    slug: 'comfortable-heels-004'
  }
];

// فئات المنتجات
const categories = [
  {
    id: 1,
    name: 'فساتين نسائية',
    image: '/categories/dresses.jpg',
    slug: 'dresses',
    productCount: 1200
  },
  {
    id: 2,
    name: 'جاكيتات ومعاطف',
    image: '/categories/jackets.jpg',
    slug: 'jackets',
    productCount: 850
  },
  {
    id: 3,
    name: 'حقائب وإكسسوارات',
    image: '/categories/bags.jpg',
    slug: 'bags',
    productCount: 650
  },
  {
    id: 4,
    name: 'أحذية نسائية',
    image: '/categories/shoes.jpg',
    slug: 'shoes',
    productCount: 920
  },
  {
    id: 5,
    name: 'ملابس رجالية',
    image: '/categories/menswear.jpg',
    slug: 'menswear',
    productCount: 780
  },
  {
    id: 6,
    name: 'إكسسوارات',
    image: '/categories/accessories.jpg',
    slug: 'accessories',
    productCount: 450
  }
];

export default function EnhancedHomePage() {
  const [loading, setLoading] = useState(true);

  // استخدام structured data hooks
  const {
    homePageSchema,
    searchResultsSchema,
    jsonLd
  } = useHomePageStructuredData();

  const { 
    faqSchema, 
    jsonLd: faqJsonLd 
  } = useFAQStructuredData(homePageFAQs);

  // محاكاة تحميل البيانات
  useEffect(() => {
    const fetchData = async () => {
      // محاكاة تأخير الشبكة
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLoading(false);
    };

    fetchData();
  }, []);

  // إحصائيات المتجر
  const stats = [
    { number: '10,000+', label: 'منتج متوفر', icon: ShoppingBagIcon, color: 'bg-blue-500' },
    { number: '50,000+', label: 'عميل سعيد', icon: UsersIcon, color: 'bg-green-500' },
    { number: '100+', label: 'فئة متنوعة', icon: SparklesIcon, color: 'bg-purple-500' },
    { number: '99%', label: 'رضا العملاء', icon: StarIcon, color: 'bg-yellow-500' },
    { number: '24/7', label: 'دعم العملاء', icon: ClockIcon, color: 'bg-red-500' },
    { number: '🌍', label: 'توصيل عالمي', icon: GlobeAltIcon, color: 'bg-indigo-500' },
  ];

  // مميزات المتجر
  const features = [
    {
      icon: TruckIcon,
      title: 'توصيل مجاني',
      description: 'توصيل مجاني للطلبات فوق 200 ريال'
    },
    {
      icon: ShieldCheckIcon,
      title: 'ضمان الجودة',
      description: 'منتجات أصلية 100% مع ضمان الجودة'
    },
    {
      icon: ClockIcon,
      title: 'شحن سريع',
      description: 'توصيل خلال 24 ساعة داخل الرياض'
    },
    {
      icon: HeartIcon,
      title: 'رضا مضمون',
      description: 'إرجاع مجاني خلال 30 يوم'
    }
  ];

  // إعداد Open Graph
  const openGraph = {
    title: 'CELIA Fashion - متجر الأزياء الراقي للأناقة العصرية',
    description: 'اكتشفي أحدث صيحات الموضة والأزياء في متجر CELIA. تشكيلة واسعة من الفساتين الأنيقة، الحقائب الفاخرة، والأحذية المميزة. تسوقي الآن واستمتعي بتجربة تسوق استثنائية.',
    image: '/og-home-image.jpg',
    url: 'https://celia-fashion.com',
    type: 'website'
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-ivory-100 via-gold-50 to-purple-50">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            className="relative mb-8"
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            <div className="w-20 h-20 border-4 border-gold-200 border-t-gold-600 rounded-full mx-auto"></div>
          </motion.div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">جاري تحميل المتجر...</h2>
          <p className="text-gold-600">أحدث صيحات الموضة في انتظارك</p>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      {/* Structured Data Components */}
      <PageStructuredData
        title={openGraph.title}
        description={openGraph.description}
        canonical={openGraph.url}
        openGraph={openGraph}
        breadcrumbs={homeBreadcrumbs}
      />

      {/* FAQ Section */}
      <FAQStructuredData 
        faqs={homePageFAQs}
        title="الأسئلة الشائعة"
        className="container mx-auto px-4 py-12"
      />

      {/* Breadcrumbs */}
      <BreadcrumbsStructuredData 
        breadcrumbs={homeBreadcrumbs}
        className="container mx-auto px-4 py-4"
      />

      <div className="min-h-screen bg-gradient-to-br from-ivory-100 via-gold-50 to-purple-50">
        {/* Header */}
        <Header />

        {/* Hero Section */}
        <motion.section 
          className="relative min-h-screen flex items-center justify-center overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          {/* Background Gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500 opacity-90" />
          
          {/* Animated Background Elements */}
          <div className="absolute inset-0">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-white rounded-full opacity-20"
                initial={{
                  x: Math.random() * window.innerWidth,
                  y: Math.random() * window.innerHeight,
                }}
                animate={{
                  y: [0, -20, 0],
                  opacity: [0.2, 0.5, 0.2],
                }}
                transition={{
                  duration: 3 + Math.random() * 2,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                }}
              />
            ))}
          </div>

          {/* Hero Content */}
          <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
            <motion.h1
              className="text-5xl md:text-7xl font-bold mb-6 leading-tight"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
            >
              مرحباً بك في{' '}
              <span className="bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                CELIA
              </span>
            </motion.h1>
            
            <motion.p
              className="text-xl md:text-2xl mb-8 text-gray-100 leading-relaxed"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
            >
              متجرك الموثوق للأزياء العصرية والأنيقة
              <br />
              اكتشفِ تشكيلة واسعة من أجمل التصاميم
            </motion.p>

            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
            >
              <Link href="/products">
                <motion.button
                  className="px-8 py-4 bg-white text-purple-600 rounded-full font-bold text-lg hover:bg-gray-100 transition-colors shadow-lg"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  تسوقي الآن
                </motion.button>
              </Link>
              
              <Link href="/articles">
                <motion.button
                  className="px-8 py-4 border-2 border-white text-white rounded-full font-bold text-lg hover:bg-white hover:text-purple-600 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  دليل الموضة
                </motion.button>
              </Link>
            </motion.div>
          </div>

          {/* Scroll Indicator */}
          <motion.div
            className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center">
              <div className="w-1 h-3 bg-white rounded-full mt-2" />
            </div>
          </motion.div>
        </motion.section>

        {/* Stats Section */}
        <motion.section 
          className="py-16 bg-white"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  className="text-center"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  viewport={{ once: true }}
                >
                  <div className={`w-16 h-16 ${stat.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                    <stat.icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-3xl font-bold text-slate-800 mb-2">{stat.number}</div>
                  <div className="text-sm text-slate-600">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Features Section */}
        <motion.section 
          className="py-16 bg-gradient-to-r from-purple-50 to-pink-50"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-12"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">
                لماذا تختارين CELIA؟
              </h2>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                نحن نقدم لكِ تجربة تسوق استثنائية مع ضمان الجودة والأصالة
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  className="bg-white p-6 rounded-xl shadow-lg text-center hover:shadow-xl transition-shadow"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  viewport={{ once: true }}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-800 mb-2">{feature.title}</h3>
                  <p className="text-slate-600">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Featured Products */}
        <motion.section 
          className="py-16 bg-white"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-12"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">
                المنتجات المميزة
              </h2>
              <p className="text-lg text-slate-600">
                اختياراتنا الخاصة لكِ من أجمل التصاميم
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
              {featuredProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -5 }}
                >
                  <div className="relative">
                    <div className="h-64 bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                      <ShoppingBagIcon className="w-16 h-16 text-purple-400" />
                    </div>
                    {product.isOnSale && (
                      <div className="absolute top-4 right-4 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                        خصم
                      </div>
                    )}
                  </div>
                  
                  <div className="p-6">
                    <h3 className="font-semibold text-lg text-slate-800 mb-2">{product.name}</h3>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex text-yellow-400">
                        {[...Array(5)].map((_, i) => (
                          <StarIcon
                            key={i}
                            className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'fill-current' : 'text-gray-300'}`}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-slate-500">
                        ({product.reviewCount})
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        {product.originalPrice && (
                          <span className="text-sm text-slate-400 line-through mr-2">
                            {product.originalPrice} ر.س
                          </span>
                        )}
                        <span className="text-xl font-bold text-purple-600">
                          {product.price} ر.س
                        </span>
                      </div>
                    </div>
                    
                    <Link href={`/products/${product.slug}`}>
                      <motion.button
                        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-2 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 transition-colors"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        إضافة للسلة
                      </motion.button>
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div
              className="text-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <Link href="/products">
                <motion.button
                  className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full font-semibold hover:from-purple-600 hover:to-pink-600 transition-all"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  تصفح جميع المنتجات
                  <ChevronRightIcon className="w-5 h-5" />
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </motion.section>

        {/* Categories Section */}
        <motion.section 
          className="py-16 bg-gradient-to-r from-gold-50 to-orange-50"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-12"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">
                تسوقي حسب الفئة
              </h2>
              <p className="text-lg text-slate-600">
                استكشفي مجموعتنا المتنوعة من الفئات العصرية
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {categories.map((category, index) => (
                <motion.div
                  key={category.id}
                  className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -5 }}
                  onClick={() => window.location.href = `/products?category=${category.slug}`}
                >
                  <div className="h-48 bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                    <SparklesIcon className="w-16 h-16 text-purple-400" />
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-slate-800 mb-2">{category.name}</h3>
                    <p className="text-slate-600 mb-4">{category.productCount} منتج متاح</p>
                    
                    <div className="flex items-center text-purple-600 font-semibold">
                      <span>تسوقي الآن</span>
                      <ChevronRightIcon className="w-5 h-5 mr-2" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Newsletter Section */}
        <motion.section 
          className="py-16 bg-gradient-to-r from-purple-600 to-pink-600"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <div className="container mx-auto px-4 text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                اشتركي في النشرة الإخبارية
              </h2>
              <p className="text-xl text-purple-100 mb-8 max-w-2xl mx-auto">
                كوني أول من يعرف عن العروض الجديدة والمجموعات الحصرية
              </p>
              
              <div className="max-w-md mx-auto flex gap-4">
                <input
                  type="email"
                  placeholder="أدخلي بريدك الإلكتروني"
                  className="flex-1 px-4 py-3 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-white"
                />
                <motion.button
                  className="px-6 py-3 bg-white text-purple-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  اشتراك
                </motion.button>
              </div>
            </motion.div>
          </div>
        </motion.section>

        {/* Footer */}
        <Footer />

        {/* Debug: Show structured data in development */}
        {process.env.NODE_ENV === 'development' && (
          <div className="fixed bottom-4 right-4 bg-black bg-opacity-80 text-white p-4 rounded-lg max-w-md max-h-64 overflow-auto z-50">
            <h4 className="font-bold mb-2">Home Page Structured Data:</h4>
            <pre className="text-xs">
              {JSON.stringify({ homePageSchema, faqSchema }, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </>
  );
}