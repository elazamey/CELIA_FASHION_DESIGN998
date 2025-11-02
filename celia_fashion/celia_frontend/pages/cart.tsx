import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBagIcon,
  TrashIcon,
  PlusIcon,
  MinusIcon,
  HeartIcon,
  GiftIcon,
  ShoppingCartIcon,
  ArrowRightIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  TagIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

// مكونات التخطيط
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';

// أنواع البيانات
import { CartItem, Product } from '../types';

// واجهة عنصر السلة المحلي (للزائرين غير المسجلين)
interface LocalCartItem {
  id: string;
  product_id: number;
  product: Product;
  quantity: number;
  color?: string;
  size?: string;
  customizations?: string;
  added_at: string;
}

// واجهة معلومات الخصم
interface DiscountInfo {
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  min_amount?: number;
  description: string;
}

// واجهة ملخص السلة
interface CartSummary {
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
  total: number;
}

// بيانات وهمية للمنتجات (في الواقع ستأتي من API)
const sampleCartItems: LocalCartItem[] = [
  {
    id: '1',
    product_id: 1,
    quantity: 2,
    color: 'أسود',
    size: 'M',
    added_at: new Date().toISOString(),
    product: {
      id: 1,
      name: 'فستان سهرة أنيق',
      slug: 'elegant-evening-dress',
      description: 'فستان سهرة أنيق مناسب للمناسبات الخاصة',
      short_description: 'فستان سهرة فاخر بتصميم عصري',
      price: 450,
      compare_at_price: 550,
      currency: 'SAR',
      sku: 'DRESS-001',
      quantity: 50,
      brand: 'سيليا فاشن',
      color: 'أسود',
      images: [
        { id: 1, image_url: '/images/products/dress-1.jpg', alt_text: 'فستان سهرة أنيق', sort_order: 1 }
      ],
      is_active: true,
      is_featured: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  },
  {
    id: '2',
    product_id: 2,
    quantity: 1,
    color: 'أبيض',
    size: 'L',
    added_at: new Date().toISOString(),
    product: {
      id: 2,
      name: 'بلوزة كاجوال مريحة',
      slug: 'casual-comfortable-blouse',
      description: 'بلوزة كاجوال مريحة للاستخدام اليومي',
      short_description: 'بلوزة عملية وأنيقة',
      price: 120,
      compare_at_price: 150,
      currency: 'SAR',
      sku: 'BLOUSE-002',
      quantity: 30,
      brand: 'سيليا فاشن',
      color: 'أبيض',
      images: [
        { id: 2, image_url: '/images/products/blouse-1.jpg', alt_text: 'بلوزة كاجوال', sort_order: 1 }
      ],
      is_active: true,
      is_featured: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  }
];

// كوبونات الخصم المتاحة (في الواقع ستأتي من API)
const availableDiscounts: { [key: string]: DiscountInfo } = {
  'WELCOME10': {
    code: 'WELCOME10',
    type: 'percentage',
    value: 10,
    min_amount: 200,
    description: 'خصم 10% للعملاء الجدد'
  },
  'SAVE50': {
    code: 'SAVE50',
    type: 'fixed',
    value: 50,
    min_amount: 300,
    description: 'خصم 50 ريال عند الشراء بأكثر من 300 ريال'
  },
  'SUMMER20': {
    code: 'SUMMER20',
    type: 'percentage',
    value: 20,
    min_amount: 500,
    description: 'خصم 20% على مجموعة الصيف'
  }
};

export default function CartPage() {
  const [cartItems, setCartItems] = useState<LocalCartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [wishlistItems, setWishlistItems] = useState<number[]>([]);
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<DiscountInfo | null>(null);
  const [discountError, setDiscountError] = useState('');
  const [isUpdating, setIsUpdating] = useState<{ [key: string]: boolean }>({});

  // تحميل بيانات السلة عند تحميل الصفحة
  useEffect(() => {
    loadCartItems();
    loadWishlistItems();
  }, []);

  // تحميل عناصر السلة من localStorage أو API
  const loadCartItems = async () => {
    try {
      // للزائرين غير المسجلين - استخدام localStorage
      const localCart = localStorage.getItem('cart');
      if (localCart) {
        setCartItems(JSON.parse(localCart));
      } else {
        // لأغراض التوضيح، سنستخدم البيانات الوهمية
        setCartItems(sampleCartItems);
        localStorage.setItem('cart', JSON.stringify(sampleCartItems));
      }
      
      // للمستخدمين المسجلين - جلب من API
      // const response = await fetch('/api/cart');
      // const data = await response.json();
      // setCartItems(data.items);
      
    } catch (error) {
      console.error('خطأ في تحميل السلة:', error);
    } finally {
      setLoading(false);
    }
  };

  // تحميل المفضلة
  const loadWishlistItems = () => {
    const localWishlist = localStorage.getItem('wishlist');
    if (localWishlist) {
      setWishlistItems(JSON.parse(localWishlist));
    }
  };

  // حفظ السلة في localStorage
  const saveCartToLocal = (items: LocalCartItem[]) => {
    localStorage.setItem('cart', JSON.stringify(items));
  };

  // حفظ المفضلة في localStorage
  const saveWishlistToLocal = (items: number[]) => {
    localStorage.setItem('wishlist', JSON.stringify(items));
  };

  // تحديث كمية المنتج
  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    
    setIsUpdating(prev => ({ ...prev, [itemId]: true }));
    
    try {
      const updatedItems = cartItems.map(item =>
        item.id === itemId ? { ...item, quantity: newQuantity } : item
      );
      
      setCartItems(updatedItems);
      saveCartToLocal(updatedItems);
      
      // تحديث في API للمستخدمين المسجلين
      // await fetch(`/api/cart/${itemId}`, {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ quantity: newQuantity })
      // });
      
    } catch (error) {
      console.error('خطأ في تحديث الكمية:', error);
    } finally {
      setIsUpdating(prev => ({ ...prev, [itemId]: false }));
    }
  };

  // حذف منتج من السلة
  const removeItem = async (itemId: string) => {
    try {
      const updatedItems = cartItems.filter(item => item.id !== itemId);
      setCartItems(updatedItems);
      saveCartToLocal(updatedItems);
      
      // حذف من API للمستخدمين المسجلين
      // await fetch(`/api/cart/${itemId}`, { method: 'DELETE' });
      
    } catch (error) {
      console.error('خطأ في حذف المنتج:', error);
    }
  };

  // إضافة/إزالة من المفضلة
  const toggleWishlist = (productId: number) => {
    const updatedWishlist = wishlistItems.includes(productId)
      ? wishlistItems.filter(id => id !== productId)
      : [...wishlistItems, productId];
    
    setWishlistItems(updatedWishlist);
    saveWishlistToLocal(updatedWishlist);
  };

  // نقل إلى المفضلة وحذف من السلة
  const moveToWishlist = async (itemId: string) => {
    const item = cartItems.find(item => item.id === itemId);
    if (item) {
      toggleWishlist(item.product_id);
      await removeItem(itemId);
    }
  };

  // تطبيق كوبون الخصم
  const applyDiscountCode = () => {
    setDiscountError('');
    
    if (!discountCode.trim()) {
      setDiscountError('يرجى إدخال رمز الخصم');
      return;
    }

    const discount = availableDiscounts[discountCode.toUpperCase()];
    
    if (!discount) {
      setDiscountError('رمز الخصم غير صحيح');
      return;
    }

    const cartSummary = calculateCartSummary();
    
    if (discount.min_amount && cartSummary.subtotal < discount.min_amount) {
      setDiscountError(`الحد الأدنى للشراء ${discount.min_amount} ريال`);
      return;
    }

    setAppliedDiscount(discount);
    setDiscountCode('');
  };

  // إزالة كوبون الخصم
  const removeDiscount = () => {
    setAppliedDiscount(null);
    setDiscountError('');
  };

  // حساب ملخص السلة
  const calculateCartSummary = (): CartSummary => {
    const subtotal = cartItems.reduce((sum, item) => 
      sum + (item.product.price * item.quantity), 0
    );
    
    const shipping = subtotal >= 300 ? 0 : 25; // شحن مجاني للطلبات أكثر من 300 ريال
    const taxRate = 0.15; // ضريبة القيمة المضافة 15%
    const taxableAmount = subtotal + shipping;
    const tax = taxableAmount * taxRate;
    
    let discount = 0;
    if (appliedDiscount) {
      if (appliedDiscount.type === 'percentage') {
        discount = subtotal * (appliedDiscount.value / 100);
      } else {
        discount = appliedDiscount.value;
      }
    }
    
    const total = subtotal + shipping + tax - discount;
    
    return {
      subtotal,
      shipping,
      tax,
      discount,
      total: Math.max(0, total)
    };
  };

  const cartSummary = calculateCartSummary();
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (loading) {
    return (
      <>
        <Header cartItemsCount={totalItems} wishlistItemsCount={wishlistItems.length} />
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-pink-200 border-t-pink-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">جاري تحميل السلة...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Head>
        <title>سلة المشتريات - سيليا فاشن | راجعي مشترياتك</title>
        <meta 
          name="description" 
          content="راجعي المنتجات في سلة المشتريات، عدلي الكميات، واطبقي كوبونات الخصم قبل إتمام الطلب من سيليا فاشن." 
        />
        <meta name="keywords" content="سلة المشتريات، مراجعة الطلب، سيليا فاشن، خصومات، كوبونات" />
        <link rel="canonical" href="https://celiafashion.com/cart" />
        
        {/* Open Graph */}
        <meta property="og:title" content="سلة المشتريات - سيليا فاشن" />
        <meta property="og:description" content="راجعي مشترياتك وأتمي طلبك من سيليا فاشن" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://celiafashion.com/cart" />
      </Head>

      <Header cartItemsCount={totalItems} wishlistItemsCount={wishlistItems.length} />

      <main className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
        
        {/* رأس الصفحة */}
        <section className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  سلة المشتريات
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  {totalItems > 0 ? `لديك ${totalItems} منتج في السلة` : 'السلة فارغة'}
                </p>
              </div>
              
              <div className="hidden md:flex items-center space-x-4 rtl:space-x-reverse">
                <div className="text-center">
                  <ShoppingCartIcon className="w-8 h-8 text-pink-600 mx-auto mb-1" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">المراجعة</p>
                </div>
                <ArrowRightIcon className="w-5 h-5 text-gray-400" />
                <div className="text-center opacity-50">
                  <GiftIcon className="w-8 h-8 text-gray-400 mx-auto mb-1" />
                  <p className="text-sm text-gray-400">الدفع</p>
                </div>
                <ArrowRightIcon className="w-5 h-5 text-gray-400" />
                <div className="text-center opacity-50">
                  <CheckCircleIcon className="w-8 h-8 text-gray-400 mx-auto mb-1" />
                  <p className="text-sm text-gray-400">التأكيد</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {cartItems.length === 0 ? (
          // السلة فارغة
          <section className="py-20">
            <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="w-24 h-24 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-8">
                  <ShoppingBagIcon className="w-12 h-12 text-gray-400" />
                </div>
                
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  السلة فارغة
                </h2>
                
                <p className="text-gray-600 dark:text-gray-400 mb-8">
                  لا توجد منتجات في سلة المشتريات حالياً. اكتشفي مجموعتنا الرائعة من الأزياء!
                </p>
                
                <Link
                  href="/products"
                  className="inline-flex items-center bg-gradient-to-r from-pink-600 to-purple-600 text-white px-8 py-3 rounded-lg font-bold hover:from-pink-700 hover:to-purple-700 transition-all duration-300"
                >
                  <ShoppingBagIcon className="w-5 h-5 ml-2" />
                  تسوقي الآن
                </Link>
              </motion.div>
            </div>
          </section>
        ) : (
          // محتوى السلة
          <section className="py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid lg:grid-cols-3 gap-8">
                
                {/* قائمة المنتجات */}
                <div className="lg:col-span-2">
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                        المنتجات ({totalItems})
                      </h2>
                    </div>
                    
                    <div className="divide-y divide-gray-200 dark:divide-gray-700">
                      <AnimatePresence>
                        {cartItems.map((item) => (
                          <motion.div
                            key={item.id}
                            initial={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="p-6"
                          >
                            <div className="flex items-start space-x-4 rtl:space-x-reverse">
                              
                              {/* صورة المنتج */}
                              <div className="relative w-24 h-24 flex-shrink-0">
                                <Image
                                  src={item.product.images?.[0]?.image_url || '/images/placeholder.jpg'}
                                  alt={item.product.name}
                                  fill
                                  className="object-cover rounded-lg"
                                />
                              </div>
                              
                              {/* معلومات المنتج */}
                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
                                      <Link 
                                        href={`/products/${item.product.slug}`}
                                        className="hover:text-pink-600 transition-colors duration-300"
                                      >
                                        {item.product.name}
                                      </Link>
                                    </h3>
                                    
                                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 space-x-4 rtl:space-x-reverse">
                                      {item.color && (
                                        <span>اللون: {item.color}</span>
                                      )}
                                      {item.size && (
                                        <span>المقاس: {item.size}</span>
                                      )}
                                    </div>
                                    
                                    <div className="flex items-center mt-2">
                                      <span className="text-lg font-bold text-pink-600 dark:text-pink-400">
                                        {item.product.price} ريال
                                      </span>
                                      {item.product.compare_at_price && (
                                        <span className="text-sm text-gray-500 line-through mr-2">
                                          {item.product.compare_at_price} ريال
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  
                                  {/* أزرار الإجراءات */}
                                  <div className="flex items-center space-x-2 rtl:space-x-reverse">
                                    <button
                                      onClick={() => toggleWishlist(item.product_id)}
                                      className="p-2 text-gray-400 hover:text-pink-600 transition-colors duration-300"
                                      title={wishlistItems.includes(item.product_id) ? "إزالة من المفضلة" : "إضافة للمفضلة"}
                                    >
                                      {wishlistItems.includes(item.product_id) ? (
                                        <HeartSolidIcon className="w-5 h-5 text-pink-600" />
                                      ) : (
                                        <HeartIcon className="w-5 h-5" />
                                      )}
                                    </button>
                                    
                                    <button
                                      onClick={() => removeItem(item.id)}
                                      className="p-2 text-gray-400 hover:text-red-600 transition-colors duration-300"
                                      title="حذف من السلة"
                                    >
                                      <TrashIcon className="w-5 h-5" />
                                    </button>
                                  </div>
                                </div>
                                
                                {/* تحكم في الكمية */}
                                <div className="flex items-center justify-between mt-4">
                                  <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg">
                                    <button
                                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                      disabled={item.quantity <= 1 || isUpdating[item.id]}
                                      className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      <MinusIcon className="w-4 h-4" />
                                    </button>
                                    
                                    <span className="px-4 py-2 text-center min-w-[60px] font-medium text-gray-900 dark:text-white">
                                      {isUpdating[item.id] ? (
                                        <div className="w-4 h-4 border-2 border-pink-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                                      ) : (
                                        item.quantity
                                      )}
                                    </span>
                                    
                                    <button
                                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                      disabled={isUpdating[item.id]}
                                      className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      <PlusIcon className="w-4 h-4" />
                                    </button>
                                  </div>
                                  
                                  <button
                                    onClick={() => moveToWishlist(item.id)}
                                    className="text-sm text-pink-600 hover:text-pink-700 dark:text-pink-400 dark:hover:text-pink-300 transition-colors duration-300"
                                  >
                                    نقل للمفضلة
                                  </button>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
                
                {/* ملخص الطلب */}
                <div className="lg:col-span-1">
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 sticky top-28">
                    
                    {/* كوبون الخصم */}
                    <div className="mb-6">
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                        كوبون الخصم
                      </h3>
                      
                      {appliedDiscount ? (
                        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-green-800 dark:text-green-400">
                                {appliedDiscount.code}
                              </p>
                              <p className="text-sm text-green-600 dark:text-green-500">
                                {appliedDiscount.description}
                              </p>
                            </div>
                            <button
                              onClick={removeDiscount}
                              className="text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
                            >
                              <TrashIcon className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="flex">
                            <input
                              type="text"
                              value={discountCode}
                              onChange={(e) => setDiscountCode(e.target.value)}
                              placeholder="أدخلي رمز الخصم"
                              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-r-lg focus:outline-none focus:border-pink-500 dark:bg-gray-700 dark:text-white"
                            />
                            <button
                              onClick={applyDiscountCode}
                              className="bg-pink-600 text-white px-4 py-2 rounded-l-lg hover:bg-pink-700 transition-colors duration-300"
                            >
                              <TagIcon className="w-5 h-5" />
                            </button>
                          </div>
                          
                          {discountError && (
                            <p className="text-sm text-red-600 dark:text-red-400 flex items-center">
                              <ExclamationTriangleIcon className="w-4 h-4 ml-1" />
                              {discountError}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                    
                    {/* ملخص الأسعار */}
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                        ملخص الطلب
                      </h3>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">المجموع الفرعي</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {cartSummary.subtotal.toFixed(2)} ريال
                          </span>
                        </div>
                        
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">
                            الشحن
                            {cartSummary.shipping === 0 && (
                              <span className="text-xs text-green-600 dark:text-green-400 block">
                                شحن مجاني!
                              </span>
                            )}
                          </span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {cartSummary.shipping === 0 ? 'مجاني' : `${cartSummary.shipping.toFixed(2)} ريال`}
                          </span>
                        </div>
                        
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">ضريبة القيمة المضافة (15%)</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {cartSummary.tax.toFixed(2)} ريال
                          </span>
                        </div>
                        
                        {cartSummary.discount > 0 && (
                          <div className="flex justify-between text-green-600 dark:text-green-400">
                            <span>الخصم</span>
                            <span className="font-medium">
                              -{cartSummary.discount.toFixed(2)} ريال
                            </span>
                          </div>
                        )}
                      </div>
                      
                      <div className="border-t border-gray-200 dark:border-gray-700 mt-4 pt-4">
                        <div className="flex justify-between">
                          <span className="text-lg font-bold text-gray-900 dark:text-white">المجموع النهائي</span>
                          <span className="text-lg font-bold text-pink-600 dark:text-pink-400">
                            {cartSummary.total.toFixed(2)} ريال
                          </span>
                        </div>
                      </div>
                      
                      {/* رسالة الشحن المجاني */}
                      {cartSummary.subtotal < 300 && (
                        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mt-4">
                          <p className="text-sm text-blue-800 dark:text-blue-400">
                            أضيفي {(300 - cartSummary.subtotal).toFixed(2)} ريال للحصول على شحن مجاني!
                          </p>
                        </div>
                      )}
                      
                      {/* زر إتمام الطلب */}
                      <Link
                        href="/checkout"
                        className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-4 rounded-lg font-bold text-center hover:from-pink-700 hover:to-purple-700 transition-all duration-300 block mt-6"
                      >
                        إتمام الطلب
                      </Link>
                      
                      {/* رابط المتابعة للتسوق */}
                      <Link
                        href="/products"
                        className="w-full border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 py-3 rounded-lg font-medium text-center hover:border-pink-600 hover:text-pink-600 dark:hover:border-pink-400 dark:hover:text-pink-400 transition-all duration-300 block mt-3"
                      >
                        متابعة التسوق
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* منتجات مقترحة */}
        {cartItems.length > 0 && (
          <section className="py-16 bg-white dark:bg-gray-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                  منتجات قد تعجبك
                </h2>
                <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                  اكتشفي المزيد من التصاميم الرائعة التي تناسب ذوقك
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* هنا يمكن إضافة مكون المنتجات المقترحة */}
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="bg-gray-100 dark:bg-gray-700 rounded-lg h-80 flex items-center justify-center">
                    <p className="text-gray-500 dark:text-gray-400">منتج مقترح {item}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

      </main>

      <Footer />
    </>
  );
}