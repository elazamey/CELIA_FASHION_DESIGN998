import React from 'react';
import Document, { Html, Head, Main, NextScript, DocumentContext } from 'next/document';
import { DefaultSeo } from 'next-seo';
import { generateBaseMeta, CELIA_BRAND } from '../lib/seo/meta';

class MyDocument extends Document {
  static async getInitialProps(ctx: DocumentContext) {
    const initialProps = await Document.getInitialProps(ctx);
    
    // تحديد اللغة الحالية
    const locale = ctx.locale || 'ar';
    
    return {
      ...initialProps,
      locale
    };
  }

  render() {
    const baseSEO = generateBaseMeta();
    const locale = this.props.locale || 'ar';

    return (
      <Html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
        <Head>
          {/* Next SEO - إعدادات أساسية */}
          <DefaultSeo
            titleTemplate={`%s | ${CELIA_BRAND.name}`}
            defaultTitle={`${CELIA_BRAND.name} - ${CELIA_BRAND.description}`}
            description={baseSEO.description}
            keywords={baseSEO.keywords}
            canonical={baseSEO.canonical}
            robots={{
              index: true,
              follow: true,
              googleBot: {
                index: true,
                follow: true,
                'max-video-preview': -1,
                'max-image-preview': 'large',
                'max-snippet': -1,
              },
            }}
            openGraph={{
              type: 'website',
              locale: locale === 'ar' ? 'ar_AR' : 'en_US',
              url: CELIA_BRAND.website.url,
              siteName: CELIA_BRAND.name,
              title: `${CELIA_BRAND.name} - ${CELIA_BRAND.description}`,
              description: baseSEO.description,
              images: [
                {
                  url: CELIA_BRAND.website.ogImage,
                  width: 1200,
                  height: 630,
                  alt: CELIA_BRAND.name,
                },
              ],
            }}
            twitter={{
              handle: '@celiafashion',
              site: '@celiafashion',
              cardType: 'summary_large_image',
            }}
            additionalMetaTags={[
              {
                name: 'author',
                content: CELIA_BRAND.name,
              },
              {
                name: 'application-name',
                content: CELIA_BRAND.name,
              },
              {
                name: 'apple-mobile-web-app-title',
                content: CELIA_BRAND.name,
              },
              {
                name: 'apple-mobile-web-app-capable',
                content: 'yes',
              },
              {
                name: 'apple-mobile-web-app-status-bar-style',
                content: 'default',
              },
              {
                name: 'format-detection',
                content: 'telephone=no',
              },
              {
                name: 'mobile-web-app-capable',
                content: 'yes',
              },
              {
                name: 'msapplication-TileColor',
                content: baseSEO.msapplicationTileColor,
              },
              {
                name: 'msapplication-tap-highlight',
                content: 'no',
              },
              {
                name: 'theme-color',
                content: baseSEO.themeColor,
              },
            ]}
            additionalLinkTags={[
              {
                rel: 'icon',
                href: CELIA_BRAND.website.favicon,
              },
              {
                rel: 'apple-touch-icon',
                href: '/apple-touch-icon.png',
                sizes: '180x180',
              },
              {
                rel: 'icon',
                type: 'image/png',
                sizes: '32x32',
                href: '/favicon-32x32.png',
              },
              {
                rel: 'icon',
                type: 'image/png',
                sizes: '16x16',
                href: '/favicon-16x16.png',
              },
              {
                rel: 'manifest',
                href: '/manifest.json',
              },
              {
                rel: 'mask-icon',
                href: '/safari-pinned-tab.svg',
                color: baseSEO.themeColor,
              },
              {
                rel: 'preconnect',
                href: 'https://fonts.googleapis.com',
              },
              {
                rel: 'preconnect',
                href: 'https://fonts.gstatic.com',
                crossOrigin: 'anonymous',
              },
            ]}
          />

          {/* === Structured Data (JSON-LD) - Organization === */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'Organization',
                name: CELIA_BRAND.name,
                description: CELIA_BRAND.description,
                url: CELIA_BRAND.website.url,
                logo: CELIA_BRAND.website.logo,
                sameAs: Object.values(CELIA_BRAND.social),
                contactPoint: {
                  '@type': 'ContactPoint',
                  telephone: CELIA_BRAND.contact.phone,
                  contactType: 'customer service',
                  email: CELIA_BRAND.contact.email,
                  availableLanguage: ['Arabic', 'English'],
                },
                address: {
                  '@type': 'PostalAddress',
                  addressLocality: 'New York',
                  addressRegion: 'NY',
                  addressCountry: 'US',
                },
                aggregateRating: {
                  '@type': 'AggregateRating',
                  ratingValue: '4.8',
                  reviewCount: '1234',
                },
              }, null, 2)
            }}
          />

          {/* === Performance Monitoring === */}
          <script
            dangerouslySetInnerHTML={{
              __html: `
                // Performance observer for Core Web Vitals
                if ('PerformanceObserver' in window) {
                  new PerformanceObserver((list) => {
                    const entries = list.getEntries();
                    entries.forEach((entry) => {
                      console.log('Web Vital:', entry.name, entry.value);
                      // يمكن إرسال البيانات للتحليل
                    });
                  }).observe({ entryTypes: ['largest-contentful-paint', 'first-input', 'layout-shift'] });
                }
              `,
            }}
          />

          {/* === Favicons & Icons === */}
          <link rel="icon" type="image/x-icon" href="/favicon.ico" />
          <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
          <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
          <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
          <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#F6D869" />
          <link rel="shortcut icon" href="/favicon.ico" />
          
          {/* === Web App Manifest === */}
          <link rel="manifest" href="/manifest.json" />
          
          {/* === Preconnect for Performance === */}
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://api.celia-fashion.com" />
          
          {/* === Fonts مع تحسين الأداء === */}
          <link
            href="https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@100;200;300;400;500;600;700;800;900&family=Inter:wght@100;200;300;400;500;600;700;800;900&display=swap"
            rel="stylesheet"
            crossOrigin="anonymous"
          />
          
          {/* === Font Preloading لتحسين الأداء === */}
          <link
            rel="preload"
            href="https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;500;600;700&display=swap"
            as="style"
            onload="this.onload=null;this.rel='stylesheet'"
          />
          <noscript>
            <link
              rel="stylesheet"
              href="https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@100;200;300;400;500;600;700;800;900&family=Inter:wght@100;200;300;400;500;600;700;800;900&display=swap"
            />
          </noscript>
          
          {/* === Critical CSS Inline === */}
          <style dangerouslySetInnerHTML={{
            __html: `
              /* Critical CSS for Above-the-fold Content */
              * { box-sizing: border-box; }
              html, body { 
                padding: 0; 
                margin: 0; 
                font-family: 'Noto Sans Arabic', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
                direction: rtl;
                text-align: right;
              }
              body { 
                background-color: #FAF7F0;
                color: #2D3748;
                line-height: 1.6;
                -webkit-font-smoothing: antialiased;
                -moz-osx-font-smoothing: grayscale;
              }
              .loading-spinner {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 4px;
                background: linear-gradient(90deg, #F6D869 0%, #E6B947 50%, #D69E2E 100%);
                transform-origin: 0 50%;
                animation: loading 2s ease-in-out infinite;
                z-index: 9999;
              }
              @keyframes loading {
                0% { transform: scaleX(0); }
                50% { transform: scaleX(0.7); }
                100% { transform: scaleX(1); }
              }
              
              /* RTL Support */
              [dir="rtl"] .flip-h {
                transform: scaleX(-1);
              }
              
              /* Loading States */
              .fade-enter { opacity: 0; }
              .fade-enter-active { opacity: 1; transition: opacity 300ms; }
              .fade-exit { opacity: 1; }
              .fade-exit-active { opacity: 0; transition: opacity 300ms; }
              
              /* Print Styles */
              @media print {
                .no-print { display: none !important; }
                .print-only { display: block !important; }
                * { 
                  background: white !important; 
                  color: black !important; 
                  box-shadow: none !important;
                  text-shadow: none !important;
                }
                a, a:visited { text-decoration: underline; }
                a[href]:after { content: " (" attr(href) ")"; }
                abbr[title]:after { content: " (" attr(title) ")"; }
                .ir a:after, a[href^="javascript:"]:after, a[href^="#"]:after {
                  content: "";
                }
                pre, blockquote {
                  border: 1px solid #999;
                  page-break-inside: avoid;
                }
                thead { display: table-header-group; }
                tr, img { page-break-inside: avoid; }
                img { max-width: 100% !important; }
                @page { margin: 0.5cm; }
                p, h2, h3 { orphans: 3; widows: 3; }
                h2, h3 { page-break-after: avoid; }
              }
              
              /* Accessibility */
              @media (prefers-reduced-motion: reduce) {
                *, *::before, *::after {
                  animation-duration: 0.01ms !important;
                  animation-iteration-count: 1 !important;
                  transition-duration: 0.01ms !important;
                }
              }
              
              /* High Contrast */
              @media (prefers-contrast: high) {
                body {
                  background-color: #FFFFFF;
                  color: #000000;
                }
                .bg-ivory-100 { background-color: #FFFFFF !important; }
                .text-slate-700 { color: #000000 !important; }
              }
              
              /* Focus Styles */
              :focus {
                outline: 2px solid #F6D869;
                outline-offset: 2px;
              }
              
              .focus-visible:focus {
                outline: 2px solid #F6D869;
                outline-offset: 2px;
              }
              
              /* Selection */
              ::selection {
                background-color: #F6D869;
                color: #2D3748;
              }
            `
          }} />
          
          {/* === Service Worker Registration === */}
          <script dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(function(registration) {
                    console.log('SW registered: ', registration);
                  }).catch(function(registrationError) {
                    console.log('SW registration failed: ', registrationError);
                  });
                });
              }
            `
          }} />
          
          {/* === Analytics & Tracking Scripts === */}
          {/* يمكن إضافة Google Analytics, Facebook Pixel, etc. هنا */}
          
        </Head>
        
        <body>
          {/* === Loading Spinner === */}
          <div className="loading-spinner" id="page-loader" style={{ display: 'none' }}></div>
          
          {/* === Skip Navigation Link (للإمكانية الوصولية) === */}
          <a 
            href="#main-content" 
            className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-yellow-400 text-black px-4 py-2 rounded-md z-50"
          >
            تخطي إلى المحتوى الرئيسي
          </a>
          
          {/* === Main Application === */}
          <Main />
          
          {/* === Footer Scripts === */}
          <NextScript />
          
          {/* === Inline Scripts === */}
          <script dangerouslySetInnerHTML={{
            __html: `
              // تحسين الأداء وإدارة التحديثات
              window.addEventListener('load', function() {
                // إخفاء loading spinner
                const loader = document.getElementById('page-loader');
                if (loader) {
                  loader.style.display = 'none';
                }
              });
              
              // إدارة اللغة والاتجاه
              document.documentElement.lang = 'ar';
              document.documentElement.dir = 'rtl';
              
              // إعدادات PWA
              if ('serviceWorker' in navigator) {
                navigator.serviceWorker.ready.then(function(registration) {
                  console.log('Service Worker ready:', registration.scope);
                });
              }
              
              // تحسين الخطوط
              if ('fonts' in document) {
                Promise.all([
                  document.fonts.load('400 1em "Noto Sans Arabic"'),
                  document.fonts.load('700 1em "Noto Sans Arabic"')
                ]).then(function() {
                  document.documentElement.classList.add('fonts-loaded');
                });
              }
            `
          }} />
          
          {/* === Fallback for NoScript === */}
          <noscript>
            <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 text-center">
              يتطلب هذا الموقع تفعيل JavaScript ليعمل بشكل صحيح.
            </div>
          </noscript>
        </body>
      </Html>
    );
  }
}

export default MyDocument;