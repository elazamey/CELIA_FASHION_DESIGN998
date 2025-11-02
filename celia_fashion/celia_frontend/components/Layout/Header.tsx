import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bars3Icon,
  XMarkIcon,
  ShoppingBagIcon,
  HeartIcon,
  UserIcon,
  MagnifyingGlassIcon,
  ChevronDownIcon,
  SunIcon,
  MoonIcon
} from '@heroicons/react/24/outline';
import { useTheme } from 'next-themes';

// types
import { User, Category } from '../../types';

interface HeaderProps {
  user?: User | null;
  cartItemsCount?: number;
  wishlistItemsCount?: number;
}

const Header: React.FC<HeaderProps> = ({ 
  user, 
  cartItemsCount = 0, 
  wishlistItemsCount = 0 
}) => {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  
  // State
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // جلب الفئات للملاحة
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories');
        const data = await response.json();
        setCategories(data);
      } catch (error) {
        console.error('خطأ في جلب الفئات:', error);
      }
    };

    fetchCategories();
  }, []);

  // تتبع التمرير
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // إغلاق القوائم عند التنقل
  useEffect(() => {
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
  }, [router.pathname]);

  // قوائم التنقل
  const navigationLinks = [
    { name: 'الرئيسية', href: '/', current: router.pathname === '/' },
    { name: 'المنتجات', href: '/products', current: router.pathname.startsWith('/products') },
    { name: 'المقالات', href: '/articles', current: router.pathname.startsWith('/articles') },
    { name: 'الفئات', href: '#categories', current: false, hasSubmenu: true },
    { name: 'العروض', href: '/deals', current: router.pathname === '/deals' },
    { name: 'من نحن', href: '/about', current: router.pathname === '/about' },
    { name: 'اتصل بنا', href: '/contact', current: router.pathname === '/contact' },
    { name: 'إدارة', href: '/admin', current: router.pathname.startsWith('/admin'), isAdmin: true },
  ];

  // قوائم المستخدم
  const userMenuItems = user ? [
    { name: 'الملف الشخصي', href: '/profile' },
    { name: 'طلباتي', href: '/orders' },
    { name: 'قائمة الرغبات', href: '/wishlist' },
    { name: 'الإعدادات', href: '/settings' },
    { name: 'لوحة التحكم', href: '/admin', isAdmin: true },
    { name: 'خروج', href: '/logout' },
  ] : [
    { name: 'تسجيل الدخول', href: '/auth/login' },
    { name: 'إنشاء حساب', href: '/auth/register' },
  ];

  // معالجة البحث
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // تحديد الفئة النشطة
  const isActivePath = (href: string) => {
    if (href === '/' && router.pathname === '/') return true;
    if (href !== '/' && router.pathname.startsWith(href)) return true;
    return false;
  };

  return (
    <>
      <motion.header 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled 
            ? 'bg-white/95 backdrop-blur-md shadow-soft' 
            : 'bg-transparent'
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* شريط علوي */}
        <div className="bg-gold-500 text-white py-2">
          <div className="container-luxury">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-4">
                <span>شحن مجاني للطلبات فوق $100</span>
              </div>
              <div className="flex items-center space-x-4">
                <Link href="/help" className="hover:text-ivory-200 transition-colors">
                  مساعدة
                </Link>
                <Link href="/track-order" className="hover:text-ivory-200 transition-colors">
                  تتبع الطلب
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* الرأس الرئيسي */}
        <div className="container-luxury">
          <div className="flex items-center justify-between py-4">
            {/* شعار CELIA */}
            <motion.div 
              className="flex items-center"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.2 }}
            >
              <Link href="/" className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-gradient-gold rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-lg">C</span>
                </div>
                <div className="text-2xl font-luxury font-bold text-slate-800">
                  CELIA
                  <span className="block text-xs font-normal text-slate-600 -mt-1">
                    FASHION
                  </span>
                </div>
              </Link>
            </motion.div>

            {/* شريط البحث - وسط الشاشة */}
            <div className="hidden md:flex flex-1 max-w-lg mx-8">
              <form onSubmit={handleSearch} className="relative w-full">
                <div className={`relative transition-all duration-300 ${
                  isSearchFocused ? 'ring-2 ring-gold-500 ring-offset-2' : ''
                }`}>
                  <input
                    type="text"
                    placeholder="ابحث عن المنتجات..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setIsSearchFocused(false)}
                    className="w-full pl-4 pr-12 py-3 bg-ivory-50 border-2 border-ivory-200 rounded-xl
                             focus:border-gold-500 focus:outline-none transition-all duration-300
                             placeholder-slate-400 text-slate-700"
                  />
                  <button
                    type="submit"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 
                             text-slate-400 hover:text-gold-600 transition-colors"
                  >
                    <MagnifyingGlassIcon className="w-5 h-5" />
                  </button>
                </div>
              </form>
            </div>

            {/* أيقونات التنقل */}
            <div className="flex items-center space-x-4">
              {/* زر الثيم */}
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-2 rounded-full bg-ivory-200 hover:bg-gold-200 transition-colors"
                aria-label="تبديل الثيم"
              >
                {theme === 'dark' ? (
                  <SunIcon className="w-5 h-5 text-slate-600" />
                ) : (
                  <MoonIcon className="w-5 h-5 text-slate-600" />
                )}
              </button>

              {/* قائمة المستخدم */}
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="p-2 rounded-full bg-ivory-200 hover:bg-gold-200 transition-colors"
                  aria-label="قائمة المستخدم"
                >
                  <UserIcon className="w-5 h-5 text-slate-600" />
                </button>

                <AnimatePresence>
                  {isUserMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-luxury-md border border-ivory-200 overflow-hidden"
                    >
                      <div className="py-2">
                        {userMenuItems.map((item) => (
                          <Link
                            key={item.name}
                            href={item.href}
                            className={`block px-4 py-2 text-sm transition-colors ${
                              item.isAdmin
                                ? 'text-purple-700 hover:bg-purple-50 hover:text-purple-600 font-medium border-t border-purple-100 mt-1 pt-3'
                                : 'text-slate-700 hover:bg-ivory-50 hover:text-gold-600'
                            }`}
                          >
                            {item.name}
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* قائمة الرغبات */}
              <Link 
                href="/wishlist" 
                className="relative p-2 rounded-full bg-ivory-200 hover:bg-gold-200 transition-colors"
                aria-label="قائمة الرغبات"
              >
                <HeartIcon className="w-5 h-5 text-slate-600" />
                {wishlistItemsCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {wishlistItemsCount}
                  </span>
                )}
              </Link>

              {/* سلة التسوق */}
              <Link 
                href="/cart" 
                className="relative p-2 rounded-full bg-ivory-200 hover:bg-gold-200 transition-colors"
                aria-label="سلة التسوق"
              >
                <ShoppingBagIcon className="w-5 h-5 text-slate-600" />
                {cartItemsCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-gold-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartItemsCount}
                  </span>
                )}
              </Link>

              {/* قائمة الهاتف */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-2 rounded-full bg-ivory-200 hover:bg-gold-200 transition-colors"
                aria-label="القائمة"
              >
                {isMenuOpen ? (
                  <XMarkIcon className="w-5 h-5 text-slate-600" />
                ) : (
                  <Bars3Icon className="w-5 h-5 text-slate-600" />
                )}
              </button>
            </div>
          </div>

          {/* شريط التنقل */}
          <nav className="hidden md:flex items-center space-x-8 pb-4 border-t border-ivory-200">
            {navigationLinks.map((link) => (
              <div key={link.name} className="relative">
                {link.hasSubmenu && categories.length > 0 ? (
                  <div className="group">
                    <button className={`flex items-center space-x-1 py-2 px-1 text-sm font-medium transition-colors ${
                      isActivePath(link.href)
                        ? 'text-gold-600 border-b-2 border-gold-600'
                        : 'text-slate-700 hover:text-gold-600'
                    }`}>
                      <span>{link.name}</span>
                      <ChevronDownIcon className="w-4 h-4" />
                    </button>
                    
                    {/* قائمة الفئات الفرعية */}
                    <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-luxury-md border border-ivory-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
                      <div className="py-4 max-h-96 overflow-y-auto">
                        <div className="grid grid-cols-1 gap-1">
                          {categories.slice(0, 8).map((category) => (
                            <Link
                              key={category.id}
                              href={`/products?category=${category.id}`}
                              className="block px-4 py-2 text-sm text-slate-700 hover:bg-ivory-50 hover:text-gold-600 transition-colors"
                            >
                              {category.name}
                            </Link>
                          ))}
                          <Link
                            href="/products"
                            className="block px-4 py-2 text-sm font-medium text-gold-600 hover:bg-ivory-50 transition-colors border-t border-ivory-200 mt-2 pt-2"
                          >
                            عرض جميع الفئات →
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <Link
                    href={link.href}
                    className={`py-2 px-1 text-sm font-medium transition-colors ${
                      link.isAdmin 
                        ? link.current || isActivePath(link.href)
                          ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50 px-2 py-1 rounded-md'
                          : 'text-purple-700 hover:text-purple-600 hover:bg-purple-50 px-2 py-1 rounded-md'
                        : link.current || isActivePath(link.href)
                          ? 'text-gold-600 border-b-2 border-gold-600'
                          : 'text-slate-700 hover:text-gold-600'
                    }`}
                  >
                    {link.name}
                  </Link>
                )}
              </div>
            ))}
          </nav>
        </div>

        {/* قائمة الهاتف */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden bg-white border-t border-ivory-200 shadow-luxury-md"
            >
              <div className="container-luxury py-4">
                {/* شريط البحث للهاتف */}
                <div className="mb-4">
                  <form onSubmit={handleSearch}>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="ابحث عن المنتجات..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-4 pr-12 py-3 bg-ivory-50 border-2 border-ivory-200 rounded-xl
                                 focus:border-gold-500 focus:outline-none transition-all duration-300
                                 placeholder-slate-400 text-slate-700"
                      />
                      <button
                        type="submit"
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 
                                 text-slate-400 hover:text-gold-600 transition-colors"
                      >
                        <MagnifyingGlassIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </form>
                </div>

                {/* روابط التنقل */}
                <nav className="space-y-2">
                  {navigationLinks.map((link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      className={`block py-3 px-4 rounded-xl text-base font-medium transition-colors ${
                        link.isAdmin
                          ? link.current || isActivePath(link.href)
                            ? 'bg-purple-100 text-purple-600 border border-purple-200'
                            : 'text-purple-700 hover:bg-purple-50 hover:text-purple-600'
                          : link.current || isActivePath(link.href)
                            ? 'bg-gold-100 text-gold-600'
                            : 'text-slate-700 hover:bg-ivory-50 hover:text-gold-600'
                      }`}
                    >
                      {link.name}
                    </Link>
                  ))}
                </nav>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* مساحة فارغة لتجنب تغطية المحتوى */}
      <div className="h-32"></div>
    </>
  );
};

export default Header;