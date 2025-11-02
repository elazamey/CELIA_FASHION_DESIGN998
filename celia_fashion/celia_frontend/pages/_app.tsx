import React, { useEffect } from 'react';
import type { AppProps } from 'next/app';
import Head from 'next/head';
import { ThemeProvider } from 'next-themes';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from 'react-hot-toast';
import { useRouter } from 'next/router';

// CSS
import '../styles/globals.css';

// Context
import { AuthProvider } from '../contexts/AuthContext';
import { CartProvider } from '../contexts/CartContext';
import { ThemeContextProvider } from '../contexts/ThemeContext';

// Types
import { User } from '../types';

// إعدادات Query Client مع تحسين الأداء
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 دقائق
      gcTime: 10 * 60 * 1000, // 10 دقائق
      retry: (failureCount, error: any) => {
        // لا تعيد المحاولة للـ 404
        if (error?.status === 404) return false;
        return failureCount < 3;
      },
      refetchOnWindowFocus: false,
      // تحسين الأداء مع caching محسن
      cacheTime: 5 * 60 * 1000, // 5 دقائق
      networkMode: 'online',
    },
    mutations: {
      retry: false,
      networkMode: 'online',
    },
  },
});

// نظام مراقبة الأداء
const initializePerformanceMonitoring = async () => {
  if (typeof window !== 'undefined') {
    try {
      const { performanceManager } = await import('../lib/performance');
      
      // تفعيل مراقبة الأداء
      await performanceManager.initialize();
      
      // تحميل الموارد الحرجة مسبقاً
      await performanceManager.preloadCriticalResources();
      
      // إرسال تقرير الأداء للخادم (في الإنتاج فقط)
      if (process.env.NODE_ENV === 'production') {
        setTimeout(() => {
          performanceManager.sendReportToServer();
        }, 5000); // انتظار 5 ثوانٍ لضمان تحميل الصفحة بالكامل
      }
      
      console.log('🚀 تم تفعيل نظام مراقبة الأداء');
    } catch (error) {
      console.warn('فشل في تفعيل نظام مراقبة الأداء:', error);
    }
  }
};

// مكونات التحميل
import LoadingSpinner from '../components/Common/LoadingSpinner';
import ErrorBoundary from '../components/Common/ErrorBoundary';

// CSS متقدم للطباعة والشاشات المختلفة
const printStyles = `
@media print {
  .no-print { display: none !important; }
  .print-only { display: block !important; }
  * { color: black !important; background: white !important; }
}

@media (max-width: 768px) {
  .hide-mobile { display: none !important; }
}

@media (min-width: 1024px) {
  .hide-desktop { display: none !important; }
}

@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
`;

function MyApp({ Component, pageProps }: AppProps) {
  const router = useRouter();

  // إدارة حالة التحميل العامة
  const [isLoading, setIsLoading] = React.useState(false);

  // مراقبة تغيير المسارات
  useEffect(() => {
    const handleStart = (url: string) => setIsLoading(true);
    const handleComplete = () => setIsLoading(false);
    
    router.events.on('routeChangeStart', handleStart);
    router.events.on('routeChangeComplete', handleComplete);
    router.events.on('routeChangeError', handleComplete);

    return () => {
      router.events.off('routeChangeStart', handleStart);
      router.events.off('routeChangeComplete', handleComplete);
      router.events.off('routeChangeError', handleComplete);
    };
  }, [router]);

  // إضافة CSS للطباعة والشاشات
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = printStyles;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // تفعيل نظام مراقبة الأداء
  useEffect(() => {
    initializePerformanceMonitoring();
  }, []);

  return (
    <>
      {/* Meta tags أساسية */}
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#F6D869" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="CELIA FASHION" />
        <meta name="format-detection" content="telephone=no" />
        
        {/* Manifest للـ PWA */}
        <link rel="manifest" href="/manifest.json" />
        
        {/* أيقونات */}
        <link rel="icon" type="image/x-icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#F6D869" />
        
        {/* Font Loading */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </Head>

      {/* Theme Provider للتحكم في الثيم */}
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem={true}
        disableTransitionOnChange={false}
      >
        {/* Query Client Provider */}
        <QueryClientProvider client={queryClient}>
          {/* Error Boundary للحماية من الأخطاء */}
          <ErrorBoundary>
            {/* Auth Context */}
            <AuthProvider>
              {/* Cart Context */}
              <CartProvider>
                {/* Theme Context */}
                <ThemeContextProvider>
                  {/* المحتوى الرئيسي */}
                  <div className="min-h-screen bg-ivory-100 text-slate-700">
                    {/* شريط التحميل */}
                    {isLoading && (
                      <div className="fixed top-0 left-0 right-0 z-50">
                        <LoadingSpinner />
                      </div>
                    )}

                    {/* مكون الصفحة */}
                    <Component {...pageProps} />

                    {/* التوست للإشعارات */}
                    <Toaster
                      position="top-center"
                      reverseOrder={false}
                      gutter={8}
                      containerClassName="toaster-container"
                      containerStyle={{ zIndex: 9999 }}
                      toastOptions={{
                        // إعدادات افتراضية
                        duration: 4000,
                        style: {
                          background: '#fff',
                          color: '#1E293B',
                          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                          border: '1px solid #F1E4BA',
                          borderRadius: '12px',
                          fontSize: '14px',
                          fontWeight: '500',
                          padding: '12px 16px',
                        },
                        
                        // إظهار النجاح
                        success: {
                          duration: 3000,
                          style: {
                            background: '#F0FDF4',
                            color: '#16A34A',
                            borderColor: '#22C55E',
                          },
                          iconTheme: {
                            primary: '#22C55E',
                            secondary: '#F0FDF4',
                          },
                        },
                        
                        // إظهار الأخطاء
                        error: {
                          duration: 5000,
                          style: {
                            background: '#FEF2F2',
                            color: '#DC2626',
                            borderColor: '#EF4444',
                          },
                          iconTheme: {
                            primary: '#EF4444',
                            secondary: '#FEF2F2',
                          },
                        },
                        
                        // التحذيرات
                        loading: {
                          duration: Infinity,
                          style: {
                            background: '#FFF8E1',
                            color: '#D97706',
                            borderColor: '#F59E0B',
                          },
                        },
                      }}
                    />
                  </div>
                </ThemeContextProvider>
              </CartProvider>
            </AuthProvider>
          </ErrorBoundary>

          {/* أدوات التطوير */}
          <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
      </ThemeProvider>
    </>
  );
}

export default MyApp;