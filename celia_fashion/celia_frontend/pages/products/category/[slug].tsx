/**
 * صفحة فئة منتجات مع Meta Tags محسنة
 */

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  ChevronRightIcon,
  FilterIcon,
  GridIcon,
  ListIcon,
  SortAscIcon,
  StarIcon
} from '@heroicons/react/24/outline';

// SEO
import { MetaTags, useDynamicSEO } from '../../hooks/useSEO';

// Types
import { Product, Category } from '../../types';

export default function CategoryPage() {
  const router = useRouter();
  const { category: categorySlug } = router.query;
  
  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('name');
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);

  // جلب بيانات الفئة والمنتجات
  useEffect(() => {
    const fetchCategoryData = async () => {
      try {
        // في التطبيق الحقيقي، ستأتي البيانات من API
        const categoryRes = await fetch(`/api/categories/${categorySlug}`);
        const categoryData = await categoryRes.json();
        setCategory(categoryData);

        const productsRes = await fetch(`/api/products?category=${categorySlug}`);
        const productsData = await productsRes.json();
        setProducts(productsData.products);
      } catch (error) {
        console.error('خطأ في جلب بيانات الفئة:', error);
        
        // بيانات تجريبية للتوضيح
        setCategory({
          id: '1',
          name: 'فساتين',
          description: 'مجموعة واسعة من الفساتين الأنيقة والفاخرة المناسبة لجميع المناسبات. من الفساتين الكاجوال إلى فساتين المساء الفاخرة.',
          image: '/images/category-dresses.jpg',
          slug: categorySlug as string,
          product_count: 156
        });

        setProducts([
          {
            id: '1',
            name: 'فستان أنيق أسود',
            description: 'فستان أسود أنيق مناسب للمناسبات الرسمية',
            short_description: 'فستان أسود أنيق',
            brand: 'CELIA FASHION',
            price: 299.99,
            main_image: '/images/product-1.jpg',
            slug: 'elegant-black-dress',
            category: 'فساتين',
            rating: 4.8,
            review_count: 124
          },
          {
            id: '2',
            name: 'فستان صيفي ملون',
            description: 'فستان صيفي بألوان زاهية مناسب للطقس الحار',
            short_description: 'فستان صيفي ملون',
            brand: 'CELIA FASHION',
            price: 199.99,
            main_image: '/images/product-2.jpg',
            slug: 'summer-colorful-dress',
            category: 'فساتين',
            rating: 4.6,
            review_count: 89
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    if (categorySlug) {
      fetchCategoryData();
    }
  }, [categorySlug]);

  // إعداد SEO الديناميكي
  const seoData = useDynamicSEO('category', category);

  // Filter و sort المنتجات
  const filteredProducts = products
    .filter(product => {
      const inPriceRange = product.price >= priceRange[0] && product.price <= priceRange[1];
      const inSelectedBrands = selectedBrands.length === 0 || selectedBrands.includes(product.brand || '');
      return inPriceRange && inSelectedBrands;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'newest':
          return b.id.localeCompare(a.id);
        default:
          return a.name.localeCompare(b.name);
      }
    });

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gold-600"></div>
      </div>
    );
  }

  if (!category) {
    return (
      <>
        <MetaTags type="error" data={{ type: '404' }} />
        <div className="min-h-screen bg-ivory-100 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-slate-800 mb-4">الفئة غير موجودة</h1>
            <p className="text-slate-600 mb-8">عذراً، الفئة التي تبحث عنها غير متوفرة</p>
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
    { name: category.name }
  ];

  return (
    <>
      <MetaTags 
        type="category"
        data={category}
        breadcrumbs={breadcrumbs}
      />

      <div className="min-h-screen bg-ivory-100">
        {/* Header */}
        <header className="bg-white shadow-soft">
          <div className="container-luxury py-6">
            <nav className="flex items-center space-x-2 text-sm text-slate-600 mb-4">
              {breadcrumbs.map((crumb, index) => (
                <React.Fragment key={index}>
                  {index > 0 && <ChevronRightIcon className="w-4 h-4" />}
                  <Link 
                    href={crumb.href} 
                    className={`hover:text-gold-600 ${
                      index === breadcrumbs.length - 1 ? 'text-slate-800 font-medium' : ''
                    }`}
                  >
                    {crumb.name}
                  </Link>
                </React.Fragment>
              ))}
            </nav>
          </div>
        </header>

        {/* Category Hero */}
        <section className="bg-gradient-luxury py-16">
          <div className="container-luxury">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-6">
                  {category.name}
                </h1>
                <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                  {category.description}
                </p>
                <div className="flex items-center space-x-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gold-600">
                      {category.product_count || 0}
                    </div>
                    <div className="text-sm text-slate-600">منتج متوفر</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gold-600">
                      4.8★
                    </div>
                    <div className="text-sm text-slate-600">تقييم عام</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gold-600">
                      24/7
                    </div>
                    <div className="text-sm text-slate-600">خدمة العملاء</div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative"
              >
                {category.image && (
                  <div className="relative aspect-square rounded-2xl overflow-hidden">
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </section>

        {/* Filters and Products */}
        <main className="container-luxury py-12">
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Sidebar - Filters */}
            <aside className="lg:col-span-1">
              <div className="bg-white rounded-2xl p-6 shadow-soft sticky top-24">
                <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
                  <FilterIcon className="w-5 h-5 mr-2" />
                  تصفية المنتجات
                </h3>

                {/* Price Range */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-slate-700 mb-3">
                    نطاق السعر
                  </label>
                  <div className="space-y-3">
                    <input
                      type="range"
                      min="0"
                      max="1000"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                      className="w-full"
                    />
                    <div className="flex justify-between text-sm text-slate-600">
                      <span>${priceRange[0]}</span>
                      <span>${priceRange[1]}</span>
                    </div>
                  </div>
                </div>

                {/* Brands */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-slate-700 mb-3">
                    العلامة التجارية
                  </label>
                  <div className="space-y-2">
                    {['CELIA FASHION', 'Luxury Style', 'Elegant Wear'].map((brand) => (
                      <label key={brand} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedBrands.includes(brand)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedBrands([...selectedBrands, brand]);
                            } else {
                              setSelectedBrands(selectedBrands.filter(b => b !== brand));
                            }
                          }}
                          className="rounded border-slate-300 text-gold-600 focus:ring-gold-500"
                        />
                        <span className="mr-2 text-sm text-slate-700">{brand}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </aside>

            {/* Products Grid */}
            <section className="lg:col-span-3">
              {/* Toolbar */}
              <div className="flex items-center justify-between mb-8">
                <div className="text-slate-600">
                  عرض {filteredProducts.length} من {products.length} منتج
                </div>
                
                <div className="flex items-center space-x-4">
                  {/* Sort */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="name">الاسم</option>
                    <option value="price-low">السعر: من الأقل للأعلى</option>
                    <option value="price-high">السعر: من الأعلى للأقل</option>
                    <option value="rating">التقييم</option>
                    <option value="newest">الأحدث</option>
                  </select>

                  {/* View Mode */}
                  <div className="flex border border-slate-300 rounded-lg overflow-hidden">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 ${
                        viewMode === 'grid'
                          ? 'bg-gold-600 text-white'
                          : 'bg-white text-slate-600 hover:bg-ivory-100'
                      }`}
                    >
                      <GridIcon className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 ${
                        viewMode === 'list'
                          ? 'bg-gold-600 text-white'
                          : 'bg-white text-slate-600 hover:bg-ivory-100'
                      }`}
                    >
                      <ListIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Products */}
              {filteredProducts.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-slate-600 mb-4">لا توجد منتجات تطابق معايير البحث</p>
                  <button
                    onClick={() => {
                      setPriceRange([0, 1000]);
                      setSelectedBrands([]);
                    }}
                    className="text-gold-600 hover:text-gold-700"
                  >
                    إعادة تعيين المرشحات
                  </button>
                </div>
              ) : (
                <motion.div
                  className={`grid gap-6 ${
                    viewMode === 'grid'
                      ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
                      : 'grid-cols-1'
                  }`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  {filteredProducts.map((product, index) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                    >
                      <Link href={`/products/${product.slug}`}>
                        <div className={`product-card group cursor-pointer ${
                          viewMode === 'list' ? 'flex space-x-4' : ''
                        }`}>
                          <div className={`relative overflow-hidden rounded-2xl ${
                            viewMode === 'list' 
                              ? 'w-48 h-32 flex-shrink-0' 
                              : 'aspect-square'
                          }`}>
                            <Image
                              src={product.main_image}
                              alt={product.name}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                          
                          <div className="p-6 flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm text-slate-500">{product.brand}</span>
                              <div className="flex items-center">
                                <StarIcon className="w-4 h-4 text-gold-500 fill-current" />
                                <span className="text-sm text-slate-600 mr-1">
                                  {product.rating}
                                </span>
                              </div>
                            </div>
                            
                            <h3 className="font-semibold text-lg text-slate-800 mb-2 group-hover:text-gold-600 transition-colors">
                              {product.name}
                            </h3>
                            
                            <p className="text-slate-600 text-sm mb-4 line-clamp-2">
                              {product.short_description}
                            </p>
                            
                            <div className="flex items-center justify-between">
                              <span className="text-xl font-bold text-slate-800">
                                ${product.price}
                              </span>
                              
                              <button className="px-4 py-2 bg-gold-600 text-white rounded-lg hover:bg-gold-700 transition-colors text-sm">
                                عرض المنتج
                              </button>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </section>
          </div>
        </main>
      </div>
    </>
  );
}