import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
  HeartIcon
} from '@heroicons/react/24/outline';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  // روابط سريعة
  const quickLinks = [
    { name: 'الرئيسية', href: '/' },
    { name: 'المنتجات', href: '/products' },
    { name: 'الفئات', href: '/products' },
    { name: 'العروض', href: '/deals' },
    { name: 'من نحن', href: '/about' },
    { name: 'اتصل بنا', href: '/contact' },
  ];

  // روابط خدمة العملاء
  const customerService = [
    { name: 'مركز المساعدة', href: '/help' },
    { name: 'تتبع الطلب', href: '/track-order' },
    { name: 'سياسة الإرجاع', href: '/return-policy' },
    { name: 'الشحن والتوصيل', href: '/shipping' },
    { name: 'دليل المقاسات', href: '/size-guide' },
    { name: 'طرق الدفع', href: '/payment-methods' },
  ];

  // وسائل التواصل الاجتماعي
  const socialLinks = [
    {
      name: 'Instagram',
      href: 'https://instagram.com/celia_fashion',
      icon: (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 6.621 5.367 11.988 11.988 11.988s11.987-5.367 11.987-11.988C24.004 5.367 18.638.001 12.017.001zM8.449 16.988c-1.297 0-2.448-.49-3.323-1.297C4.198 14.895 3.708 13.743 3.708 12.446s.49-2.448 1.418-3.323C6.001 8.149 7.152 7.66 8.449 7.66s2.448.49 3.323 1.464c.875.807 1.297 1.959 1.297 3.256s-.49 2.448-1.297 3.323c-.875.807-2.026 1.297-3.323 1.297zm7.718-9.136c-.875-.807-2.026-1.297-3.323-1.297s-2.448.49-3.323 1.297c-.875.807-1.297 1.959-1.297 3.256s.49 2.448 1.297 3.323c.875.807 2.026 1.297 3.323 1.297s2.448-.49 3.323-1.297c.875-.807 1.297-1.959 1.297-3.323s-.49-2.448-1.297-3.256z"/>
        </svg>
      )
    },
    {
      name: 'Facebook',
      href: 'https://facebook.com/celia_fashion',
      icon: (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
      )
    },
    {
      name: 'Twitter',
      href: 'https://twitter.com/celia_fashion',
      icon: (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
        </svg>
      )
    },
    {
      name: 'TikTok',
      href: 'https://tiktok.com/@celia_fashion',
      icon: (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
        </svg>
      )
    },
  ];

  return (
    <footer className="bg-slate-900 text-white">
      {/* النشرة الإخبارية */}
      <div className="bg-gradient-gold py-16">
        <div className="container-luxury">
          <motion.div 
            className="text-center max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h3 className="text-3xl md:text-4xl font-luxury font-bold text-slate-800 mb-4">
              انضم إلى عائلة CELIA
            </h3>
            <p className="text-slate-600 text-lg mb-8">
              احصل على آخر العروض والأخبار قبل الجميع
            </p>
            
            <form className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
              <input
                type="email"
                placeholder="بريدك الإلكتروني"
                className="flex-1 px-6 py-4 rounded-xl bg-white text-slate-700 placeholder-slate-400 
                         focus:outline-none focus:ring-2 focus:ring-gold-600 transition-all duration-300"
              />
              <button
                type="submit"
                className="px-8 py-4 bg-slate-800 text-white rounded-xl hover:bg-slate-700 
                         transform hover:-translate-y-0.5 transition-all duration-300
                         font-semibold focus:outline-none focus:ring-2 focus:ring-gold-600"
              >
                اشتراك
              </button>
            </form>
          </motion.div>
        </div>
      </div>

      {/* المحتوى الرئيسي */}
      <div className="py-16">
        <div className="container-luxury">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* معلومات الشركة */}
            <motion.div 
              className="lg:col-span-1"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex items-center space-x-2 mb-6">
                <div className="w-12 h-12 bg-gradient-gold rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-xl">C</span>
                </div>
                <div className="text-2xl font-luxury font-bold">
                  CELIA
                  <span className="block text-sm font-normal text-slate-400 -mt-1">
                    FASHION
                  </span>
                </div>
              </div>
              
              <p className="text-slate-300 mb-6 leading-relaxed">
                علامة تجارية رائدة في عالم الأزياء الفاخرة، نقدم تصاميم عصرية وأنيقة للرجال والنساء. 
                نحن نؤمن بأن الأسلوب الشخصي يعبر عن أصالة كل فرد.
              </p>

              {/* معلومات التواصل */}
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <MapPinIcon className="w-5 h-5 text-gold-400" />
                  <span className="text-slate-300">الرياض، المملكة العربية السعودية</span>
                </div>
                <div className="flex items-center space-x-3">
                  <PhoneIcon className="w-5 h-5 text-gold-400" />
                  <span className="text-slate-300">+966 11 234 5678</span>
                </div>
                <div className="flex items-center space-x-3">
                  <EnvelopeIcon className="w-5 h-5 text-gold-400" />
                  <span className="text-slate-300">info@celiafashion.com</span>
                </div>
              </div>
            </motion.div>

            {/* روابط سريعة */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <h4 className="text-xl font-semibold mb-6 text-gold-400">روابط سريعة</h4>
              <ul className="space-y-3">
                {quickLinks.map((link) => (
                  <li key={link.name}>
                    <Link 
                      href={link.href}
                      className="text-slate-300 hover:text-gold-400 transition-colors duration-300"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* خدمة العملاء */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <h4 className="text-xl font-semibold mb-6 text-gold-400">خدمة العملاء</h4>
              <ul className="space-y-3">
                {customerService.map((link) => (
                  <li key={link.name}>
                    <Link 
                      href={link.href}
                      className="text-slate-300 hover:text-gold-400 transition-colors duration-300"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* وسائل التواصل */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <h4 className="text-xl font-semibold mb-6 text-gold-400">تابعنا</h4>
              <p className="text-slate-300 mb-6">
                تابعنا على وسائل التواصل الاجتماعي للحصول على آخر التصاميم والعروض الحصرية
              </p>
              
              <div className="flex space-x-4">
                {socialLinks.map((social) => (
                  <motion.a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center
                             text-slate-300 hover:bg-gold-500 hover:text-white
                             transition-all duration-300 hover-lift"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {social.icon}
                  </motion.a>
                ))}
              </div>

              {/* ساعات العمل */}
              <div className="mt-8">
                <h5 className="font-semibold mb-3 text-gold-400">ساعات العمل</h5>
                <div className="text-slate-300 text-sm space-y-1">
                  <div>السبت - الخميس: 9:00 ص - 10:00 م</div>
                  <div>الجمعة: 2:00 م - 10:00 م</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* الشريط السفلي */}
      <div className="border-t border-slate-800 py-8">
        <div className="container-luxury">
          <div className="flex flex-col md:flex-row items-center justify-between">
            {/* حقوق الطبع والنشر */}
            <motion.div 
              className="text-slate-400 text-sm mb-4 md:mb-0"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              © {currentYear} CELIA FASHION. جميع الحقوق محفوظة.
              <span className="flex items-center mt-1">
                صُنع بـ 
                <HeartIcon className="w-4 h-4 text-red-500 mx-1" />
                بواسطة MiniMax Agent
              </span>
            </motion.div>

            {/* روابط قانونية */}
            <motion.div 
              className="flex flex-wrap items-center space-x-6 text-sm"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <Link href="/privacy-policy" className="text-slate-400 hover:text-gold-400 transition-colors">
                سياسة الخصوصية
              </Link>
              <Link href="/terms-of-service" className="text-slate-400 hover:text-gold-400 transition-colors">
                شروط الخدمة
              </Link>
              <Link href="/cookies" className="text-slate-400 hover:text-gold-400 transition-colors">
                سياسة ملفات تعريف الارتباط
              </Link>
              <div className="flex items-center space-x-2">
                <span className="text-slate-400">نحن نقبل:</span>
                <div className="flex space-x-2">
                  <div className="w-8 h-6 bg-slate-700 rounded text-xs flex items-center justify-center">
                    VISA
                  </div>
                  <div className="w-8 h-6 bg-slate-700 rounded text-xs flex items-center justify-center">
                    MC
                  </div>
                  <div className="w-8 h-6 bg-slate-700 rounded text-xs flex items-center justify-center">
                    MADA
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* زر العودة للأعلى */}
      <motion.button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-8 left-8 w-12 h-12 bg-gold-500 text-white rounded-full
                   shadow-luxury hover:bg-gold-600 hover:-translate-y-1
                   transition-all duration-300 z-40"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
      >
        <svg className="w-6 h-6 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        </svg>
      </motion.button>
    </footer>
  );
};

export default Footer;