// محسن الصور والأصول - ضغط وتحسين الصور والموارد
export class AssetOptimizer {
  
  // ضغط الصور باستخدام Canvas API
  public static async compressImage(
    file: File, 
    options: {
      maxWidth?: number;
      maxHeight?: number;
      quality?: number;
      format?: 'jpeg' | 'png' | 'webp';
    } = {}
  ): Promise<Blob> {
    const {
      maxWidth = 1920,
      maxHeight = 1080,
      quality = 0.8,
      format = 'webp'
    } = options;

    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // حساب الأبعاد الجديدة
        let { width, height } = img;
        
        if (width > maxWidth || height > maxHeight) {
          const aspectRatio = width / height;
          
          if (width > height) {
            width = maxWidth;
            height = maxWidth / aspectRatio;
          } else {
            height = maxHeight;
            width = maxHeight * aspectRatio;
          }
        }

        canvas.width = width;
        canvas.height = height;

        // رسم الصورة مع التحسين
        ctx?.drawImage(img, 0, 0, width, height);

        // تحويل إلى تنسيق محسن
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('فشل في ضغط الصورة'));
            }
          },
          `image/${format}`,
          quality
        );
      };

      img.onerror = () => reject(new Error('فشل في تحميل الصورة'));
      img.src = URL.createObjectURL(file);
    });
  }

  // تحديد تنسيق الصورة الأفضل
  public static getBestImageFormat(
    supportedFormats: string[] = []
  ): string {
    const formats = ['avif', 'webp', 'jpeg'];
    
    // التحقق من دعم المتصفح
    if (supportedFormats.length === 0) {
      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 1;
      
      supportedFormats = formats.filter(format => {
        try {
          const data = canvas.toDataURL(`image/${format}`);
          return data.indexOf(`image/${format}`) === 5;
        } catch {
          return false;
        }
      });
    }

    // إرجاع التنسيق الأفضل
    for (const format of formats) {
      if (supportedFormats.includes(format)) {
        return format;
      }
    }

    return 'jpeg'; // الافتراضي
  }

  // إنشاء responsive images
  public static generateResponsiveSrcSet(
    baseUrl: string,
    widths: number[] = [320, 640, 768, 1024, 1280, 1920],
    format?: string
  ): string {
    return widths
      .map(width => {
        const url = this.insertWidthInUrl(baseUrl, width, format);
        return `${url} ${width}w`;
      })
      .join(', ');
  }

  private static insertWidthInUrl(url: string, width: number, format?: string): string {
    const extension = format || this.getFileExtension(url);
    const baseUrl = url.replace(/\.[^/.]+$/, '');
    return `${baseUrl}-${width}w.${extension}`;
  }

  private static getFileExtension(url: string): string {
    const match = url.match(/\.([^/?]+)(?:\?|$)/);
    return match ? match[1].toLowerCase() : 'jpg';
  }

  // تحسين الخطوط
  public static async preloadFonts(fontFamily: string): Promise<void> {
    if (document.fonts?.load) {
      try {
        await document.fonts.load(`1em ${fontFamily}`);
      } catch (error) {
        console.warn(`فشل في تحميل الخط ${fontFamily}:`, error);
      }
    }
  }

  // تحديد استراتيجية عرض الخط
  public static getFontDisplayStrategy(): string {
    // استخدام swap للخطوط المخصصة، fallback للخطوط الأساسية
    return 'swap';
  }

  // ضغط CSS وحذف الأنماط غير المستخدمة
  public static async optimizeCSS(css: string): Promise<string> {
    // إزالة التعليقات
    let optimized = css.replace(/\/\*[\s\S]*?\*\//g, '');
    
    // إزالة المسافات الزائدة
    optimized = optimized.replace(/\s+/g, ' ');
    
    // إزالة الفواصل المنقوطة الأخيرة
    optimized = optimized.replace(/;}/g, '}');
    
    // ضغط الألوان
    optimized = optimized.replace(/#([0-9a-fA-F])\1([0-9a-fA-F])\2([0-9a-fA-F])\3/g, '#$1$2$3');
    
    return optimized.trim();
  }

  // تقسيم JavaScript للحزم
  public static generateBundleAnalysis(code: string): {
    size: number;
    chunks: string[];
    dependencies: string[];
  } {
    // تحليل بسيط للحجم والاعتمادات
    const chunks = this.extractChunks(code);
    const dependencies = this.extractDependencies(code);
    
    return {
      size: new Blob([code]).size,
      chunks,
      dependencies
    };
  }

  private static extractChunks(code: string): string[] {
    const chunkRegex = /import\s+.*?from\s+['"`]([^'"`]+)['"`]/g;
    const chunks: string[] = [];
    let match;
    
    while ((match = chunkRegex.exec(code)) !== null) {
      chunks.push(match[1]);
    }
    
    return chunks;
  }

  private static extractDependencies(code: string): string[] {
    const importRegex = /import\s+.*?from\s+['"`]([^'"`]+)['"`]/g;
    const dependencies: string[] = [];
    let match;
    
    while ((match = importRegex.exec(code)) !== null) {
      dependencies.push(match[1]);
    }
    
    return [...new Set(dependencies)];
  }

  // ضغط ملفات JavaScript
  public static async minifyJavaScript(code: string): Promise<string> {
    // إزالة التعليقات
    let minified = code.replace(/\/\*[\s\S]*?\*\//g, '');
    minified = minified.replace(/\/\/.*$/gm, '');
    
    // إزالة المسافات الزائدة
    minified = minified.replace(/\s+/g, ' ');
    
    // إزالة الفواصل المنقوطة غير الضرورية
    minified = minified.replace(/;}/g, '}');
    
    return minified.trim();
  }

  // تحسين التخزين المؤقت
  public static generateCacheHeaders(): Record<string, string> {
    return {
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Vary': 'Accept-Encoding',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block'
    };
  }

  // إنشاء Service Worker للـ caching
  public static generateServiceWorker(): string {
    return `
      const CACHE_NAME = 'celia-fashion-v1';
      const urlsToCache = [
        '/',
        '/static/css/main.css',
        '/static/js/main.js',
        '/images/'
      ];

      self.addEventListener('install', (event) => {
        event.waitUntil(
          caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(urlsToCache))
        );
      });

      self.addEventListener('fetch', (event) => {
        event.respondWith(
          caches.match(event.request)
            .then((response) => {
              // إرجاع النسخة المحفوظة إذا وجدت
              if (response) {
                return response;
              }
              return fetch(event.request);
            }
          )
        );
      });
    `;
  }

  // مراقبة أداء الموارد
  public static monitorResourceLoading(): void {
    if (typeof window !== 'undefined' && window.performance?.getEntriesByType) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        
        entries.forEach((entry) => {
          const resource = entry as PerformanceResourceTiming;
          
          // تنبيه إذا كان التحميل بطيء
          if (resource.duration > 2000) {
            console.warn(`بطء في تحميل المورد: ${resource.name} - ${Math.round(resource.duration)}ms`);
          }
          
          // تنبيه إذا كان الحجم كبير
          const size = (resource as any).transferSize || 0;
          if (size > 500 * 1024) {
            console.warn(`مورد كبير: ${resource.name} - ${Math.round(size / 1024)}KB`);
          }
        });
      });
      
      try {
        observer.observe({ entryTypes: ['resource'] });
      } catch (error) {
        console.warn('مراقبة الموارد غير مدعومة:', error);
      }
    }
  }
}