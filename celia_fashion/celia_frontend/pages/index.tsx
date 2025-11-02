import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  HeartIcon, 
  ShoppingBagIcon, 
  StarIcon, 
  ChevronRightIcon,
  SparklesIcon,
  EyeIcon,
  TruckIcon,
  ShieldCheckIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

// مكونات مخصصة
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import ProductCard from '../components/Products/ProductCard';
import CategoryCard from '../components/Categories/CategoryCard';
import HeroSection from '../components/Home/HeroSection';
import FeaturesSection from '../components/Home/FeaturesSection';
import NewsletterSection from '../components/Common/NewsletterSection';
import AIRecommender from '../components/AI/AIRecommender';

// SEO
import { MetaTags } from '../hooks/useSEO';

// types
import { Product, Category } from '../types';

// صفحات البيانات من Next.js API routes
export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // جلب البيانات عند تحميل الصفحة
  useEffect(() => {
    const fetchData = async () => {
      try {
        // جلب المنتجات المميزة
        const productsRes = await fetch('/api/products?featured_only=true&limit=8');
        const productsData = await productsRes.json();
        setFeaturedProducts(productsData.products);

        // جلب الفئات
        const categoriesRes = await fetch('/api/categories');
        const categoriesData = await categoriesRes.json();
        setCategories(categoriesData.slice(0, 6)); // أول 6 فئات

      } catch (error) {
        console.error('خطأ في جلب البيانات:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // إحصائيات المتجر (ثابتة للعرض)
  const stats = [
    { number: '10,000+', label: 'منتج متوفر', icon: ShoppingBagIcon },
    { number: '5,000+', label: 'عميل سعيد', icon: HeartIcon },
    { number: '50+', label: 'فئة متنوعة', icon: SparklesIcon },
    { number: '99%', label: 'رضا العملاء', icon: StarIcon },
  ];

  // أقسام الصفحة الرئيسية
  const sections = [
    {
      id: 'hero',
      component: <HeroSection />,
    },
    {
      id: 'features',
      component: <FeaturesSection />,
    },
    {
      id: 'categories',
      component: (
        <section className="section-luxury">
          <div className="container-luxury">
            <div className="section-header">
              <motion.h2 
                className="section-title"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                تسوق حسب الفئة
              </motion.h2>
              <motion.p 
                className="section-subtitle"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                اكتشف مجموعة واسعة من الملابس الفاخرة والتصاميم العصرية
              </motion.p>
            </div>
            
            <motion.div 
              className="categories-grid"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              {categories.map((category, index) => (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <CategoryCard category={category} />
                </motion.div>
              ))}
            </motion.div>

            <motion.div 
              className="text-center mt-12"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <Link href="/products" className="btn-luxury-outline">
                عرض جميع الفئات
                <ChevronRightIcon className="w-5 h-5 mr-2" />
              </Link>
            </motion.div>
          </div>
        </section>
      ),
    },
    {
      id: 'featured-products',
      component: (
        <section className="section-luxury bg-ivory-50">
          <div className="container-luxury">
            <div className="section-header">
              <motion.h2 
                className="section-title"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                المنتجات المميزة
              </motion.h2>
              <motion.p 
                className="section-subtitle"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                أحدث التصاميم والاتجاهات التي ستجذب أنظارك
              </motion.p>
            </div>
            
            {loading ? (
              <div className="products-grid">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-ivory-200 h-64 rounded-2xl mb-4"></div>
                    <div className="h-4 bg-ivory-200 rounded mb-2"></div>
                    <div className="h-4 bg-ivory-200 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : (
              <motion.div 
                className="products-grid"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                {featuredProducts.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </motion.div>
            )}

            <motion.div 
              className="text-center mt-12"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <Link href="/products" className="btn-luxury">
                عرض جميع المنتجات
                <ChevronRightIcon className="w-5 h-5 mr-2" />
              </Link>
            </motion.div>
          </div>
        </section>
      ),
    },
    {
      id: 'ai-recommender',
      component: <AIRecommender />,
    },
    {
      id: 'stats',
      component: (
        <section className="section-luxury">
          <div className="container-luxury">
            <motion.div 
              className="grid grid-cols-2 md:grid-cols-4 gap-8"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  className="text-center"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gold-100 rounded-full mb-4">
                    <stat.icon className="w-8 h-8 text-gold-600" />
                  </div>
                  <div className="text-3xl md:text-4xl font-bold text-slate-800 mb-2 font-luxury">
                    {stat.number}
                  </div>
                  <div className="text-slate-600 font-medium">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>
      ),
    },
    {
      id: 'features',
      component: (
        <section className="section-luxury bg-gradient-luxury">
          <div className="container-luxury">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              <motion.div 
                className="text-center p-6 bg-white rounded-2xl shadow-soft"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gold-100 rounded-full mb-4">
                  <TruckIcon className="w-8 h-8 text-gold-600" />
                </div>
                <h3 className="text-xl font-semibold text-slate-800 mb-2">شحن مجاني</h3>
                <p className="text-slate-600">شحن مجاني لجميع الطلبات فوق 100 دولار</p>
              </motion.div>

              <motion.div 
                className="text-center p-6 bg-white rounded-2xl shadow-soft"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gold-100 rounded-full mb-4">
                  <ShieldCheckIcon className="w-8 h-8 text-gold-600" />
                </div>
                <h3 className="text-xl font-semibold text-slate-800 mb-2">ضمان الجودة</h3>
                <p className="text-slate-600">منتجات أصلية 100% مع ضمان الجودة</p>
              </motion.div>

              <motion.div 
                className="text-center p-6 bg-white rounded-2xl shadow-soft"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gold-100 rounded-full mb-4">
                  <ClockIcon className="w-8 h-8 text-gold-600" />
                </div>
                <h3 className="text-xl font-semibold text-slate-800 mb-2">خدمة 24/7</h3>
                <p className="text-slate-600">فريق خدمة العملاء متاح على مدار الساعة</p>
              </motion.div>

              <motion.div 
                className="text-center p-6 bg-white rounded-2xl shadow-soft"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gold-100 rounded-full mb-4">
                  <EyeIcon className="w-8 h-8 text-gold-600" />
                </div>
                <h3 className="text-xl font-semibold text-slate-800 mb-2">مراجعات شفافة</h3>
                <p className="text-slate-600">مراجعات حقيقية من عملاء حقيقيين</p>
              </motion.div>
            </div>
          </div>
        </section>
      ),
    },
    {
      id: 'newsletter',
      component: <NewsletterSection />,
    },
  ];

  return (
    <>
      <MetaTags 
        type="home"
        breadcrumbs={[
          { name: 'الرئيسية' }
        ]}
      />

      <div className="min-h-screen bg-ivory-100">
        <Header />
        
        <main>
          {/* Hero Section */}
          <HeroSection />

          {/* Features Section */}
          <FeaturesSection />

          {/* Categories Section */}
          {categories.length > 0 && (
            <section className="section-luxury">
              <div className="container-luxury">
                <div className="section-header">
                  <motion.h2 
                    className="section-title"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                  >
                    تسوق حسب الفئة
                  </motion.h2>
                  <motion.p 
                    className="section-subtitle"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                  >
                    اكتشف مجموعة واسعة من الملابس الفاخرة والتصاميم العصرية
                  </motion.p>
                </div>
                
                <motion.div 
                  className="categories-grid"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                >
                  {categories.map((category, index) => (
                    <motion.div
                      key={category.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                    >
                      <Link href={`/products?category=${category.id}`}>
                        <div className="relative h-48 rounded-2xl overflow-hidden bg-white shadow-soft hover:shadow-luxury-md transition-all duration-300 hover-lift group cursor-pointer">
                          {category.image && (
                            <Image
                              src={category.image}
                              alt={category.name}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                          <div className="absolute bottom-4 left-4 right-4">
                            <h3 className="text-white text-xl font-semibold">{category.name}</h3>
                            <p className="text-white/80 text-sm">{category.product_count || 0} منتج</p>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </motion.div>

                <motion.div 
                  className="text-center mt-12"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                >
                  <Link href="/products" className="btn-luxury-outline">
                    عرض جميع الفئات
                    <ChevronRightIcon className="w-5 h-5 mr-2" />
                  </Link>
                </motion.div>
              </div>
            </section>
          )}

          {/* Featured Products Section */}
          <section className="section-luxury bg-ivory-50">
            <div className="container-luxury">
              <div className="section-header">
                <motion.h2 
                  className="section-title"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                >
                  المنتجات المميزة
                </motion.h2>
                <motion.p 
                  className="section-subtitle"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                >
                  أحدث التصاميم والاتجاهات التي ستجذب أنظارك
                </motion.p>
              </div>
              
              {loading ? (
                <div className="products-grid">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="bg-ivory-200 h-64 rounded-2xl mb-4"></div>
                      <div className="h-4 bg-ivory-200 rounded mb-2"></div>
                      <div className="h-4 bg-ivory-200 rounded w-2/3"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <motion.div 
                  className="products-grid"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                >
                  {featuredProducts.map((product, index) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                    >
                      <Link href={`/products/${product.slug}`}>
                        <div className="product-card group cursor-pointer">
                          <div className="relative h-64 overflow-hidden">
                            <Image
                              src={product.main_image}
                              alt={product.name}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            {product.discount_percentage > 0 && (
                              <div className="absolute top-4 right-4 bg-red-500 text-white px-2 py-1 rounded-full text-sm font-medium">
                                -{product.discount_percentage}%
                              </div>
                            )}
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300" />
                          </div>
                          
                          <div className="p-6">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm text-slate-500">{product.brand}</span>
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <StarIcon
                                    key={i}
                                    className={`w-4 h-4 ${
                                      i < Math.floor(product.avg_rating || 0)
                                        ? 'text-gold-500 fill-current'
                                        : 'text-slate-300'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                            
                            <h3 className="font-semibold text-lg text-slate-800 mb-2 group-hover:text-gold-600 transition-colors">
                              {product.name}
                            </h3>
                            
                            <p className="text-slate-600 text-sm mb-4 line-clamp-2">
                              {product.short_description}
                            </p>
                            
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <span className="text-xl font-bold text-slate-800">
                                  ${product.price}
                                </span>
                                {product.compare_at_price && product.compare_at_price > product.price && (
                                  <span className="text-sm text-slate-500 line-through">
                                    ${product.compare_at_price}
                                  </span>
                                )}
                              </div>
                              
                              <div className="flex items-center space-x-2">
                                <button className="p-2 rounded-full bg-ivory-200 hover:bg-gold-200 transition-colors">
                                  <HeartIcon className="w-5 h-5 text-slate-600 hover:text-gold-600" />
                                </button>
                                <button className="p-2 rounded-full bg-gold-500 hover:bg-gold-600 transition-colors">
                                  <ShoppingBagIcon className="w-5 h-5 text-white" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </motion.div>
              )}

              <motion.div 
                className="text-center mt-12"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.5 }}
              >
                <Link href="/products" className="btn-luxury">
                  عرض جميع المنتجات
                  <ChevronRightIcon className="w-5 h-5 mr-2" />
                </Link>
              </motion.div>
            </div>
          </section>

          {/* Stats Section */}
          <section className="section-luxury">
            <div className="container-luxury">
              <motion.div 
                className="grid grid-cols-2 md:grid-cols-4 gap-8"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                {stats.map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    className="text-center"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  >
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gold-100 rounded-full mb-4">
                      <stat.icon className="w-8 h-8 text-gold-600" />
                    </div>
                    <div className="text-3xl md:text-4xl font-bold text-slate-800 mb-2 font-luxury">
                      {stat.number}
                    </div>
                    <div className="text-slate-600 font-medium">
                      {stat.label}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </section>

          {/* AI Recommender */}
          <AIRecommender />

          {/* Newsletter */}
          <NewsletterSection />
        </main>

        <Footer />
      </div>
    </>
  );
}