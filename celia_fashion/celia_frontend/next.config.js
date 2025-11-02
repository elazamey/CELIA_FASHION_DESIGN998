/** @type {import('next').NextConfig} */
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  
  // إعدادات الصور
  images: {
    domains: [
      'localhost',
      'celia-fashion.vercel.app',
      'celia-backend.railway.app',
      'res.cloudinary.com',
      'images.unsplash.com'
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  
  // إعدادات PWA
  pwa: {
    dest: 'public',
    register: true,
    skipWaiting: true,
    disable: process.env.NODE_ENV === 'development',
  },
  
  // إعدادات الأداء المتقدمة
  experimental: {
    optimizeCss: true,
    optimizePackageImports: ['lucide-react', '@heroicons/react', 'framer-motion'],
    optimizeCss: {
      showAllErrors: false,
      purgeCSSOptions: {
        safelist: ['bg-red-500', 'text-green-600', 'hover:bg-blue-700']
      }
    },
    optimizeCssNanoOptions: {
      plugins: ['preset-default', 'discardComments']
    }
  },
  
  // إعدادات تجميع الخطوط
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  
  // إعدادات الأمان والأداء المتقدمة
  headers: async () => {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          // تحسين التخزين المؤقت للموارد الثابتة
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      // إعدادات خاصة للملفات الثابتة
      {
        source: '/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
        ],
      },
      // إعدادات للخطوط
      {
        source: '/fonts/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
        ],
      },
      // إعدادات للصور
      {
        source: '/images/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      // ضغط responses
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Encoding',
            value: 'gzip, br',
          },
        ],
      },
    ];
  },
  
  // إعداد مصادر البيانات
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },
  
  // إعداد Webpack المتقدم للأداء
  webpack: (config, { buildId, dev, isServer, defaultLoaders, webpack }) => {
    // تحسين الخطوط
    config.module.rules.push({
      test: /\.(woff|woff2|eot|ttf|otf)$/i,
      type: 'asset/resource',
      generator: {
        filename: 'static/fonts/[name].[hash][ext]',
      },
    });
    
    // تحسين bundling
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': __dirname,
      '~': __dirname,
    };

    // تحسين التحميل والضغط
    config.optimization = {
      ...config.optimization,
      splitChunks: {
        chunks: 'all',
        minSize: 20000,
        maxSize: 244000,
        cacheGroups: {
          vendor: {
            test: /[\\/]node_modules[\\/]/,
            name: 'vendors',
            priority: 10,
            chunks: 'all',
          },
          common: {
            name: 'common',
            minChunks: 2,
            priority: 5,
            chunks: 'all',
            enforce: true,
          },
        },
      },
      minimize: true,
      usedExports: true,
      sideEffects: false,
      innerGraph: true,
      moduleIds: 'deterministic',
      runtimeChunk: {
        name: 'runtime',
      },
    };

    // إضافة plugins للأداء في الإنتاج
    if (!dev && !isServer) {
      config.plugins.push(
        new webpack.DefinePlugin({
          'process.env.NODE_ENV': JSON.stringify('production'),
        })
      );
    }

    // تحسين Source Maps في الإنتاج
    if (!dev) {
      config.devtool = false;
    }

    return config;
  },
  
  // إعداد TypeScript
  typescript: {
    // تجاهل الأخطاء في مرحلة التطوير
    ignoreBuildErrors: false,
  },
  
  // إعداد ESLint
  eslint: {
    // تجاهل الأخطاء أثناء البناء
    ignoreDuringBuilds: false,
  },
  
  // إعدادات قاعدة البيانات
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    NEXT_PUBLIC_GOOGLE_ANALYTICS_ID: process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID,
    NEXT_PUBLIC_FACEBOOK_PIXEL_ID: process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID,
  },
  
  // إعداد إعادة التوجيه
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.NEXT_PUBLIC_API_URL}/api/:path*`,
      },
    ];
  },
  
  // إعداد إعادة التوجيه للتوجيه
  async redirects() {
    return [
      {
        source: '/home',
        destination: '/',
        permanent: true,
      },
    ];
  },
};

module.exports = withBundleAnalyzer(nextConfig);