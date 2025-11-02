/**
 * CELIA Fashion - SEO Manager Component
 * مدير SEO شامل لجميع الصفحات
 */

'use client';

import { ProductSEO, ProductSEOInfo, ProductSocialShare } from '@/components/SEO/ProductSEO';
import { ArticleSEO, ArticleSEOInfo, ArticleSocialShare } from '@/components/SEO/ArticleSEO';
import { SEOMeta, ArticleSEOMeta, ProductSEOMeta, CategorySEOMeta, SocialShare, useSEO } from '@/components/SEO/SEOMeta';
import { ProductSEOData, ArticleSEOData } from '@/lib/seo/social-meta';

interface SEOManagerProps {
  type: 'page' | 'product' | 'article' | 'category';
  data?: any;
  children?: React.ReactNode;
  className?: string;
}

/**
 * مدير SEO الرئيسي
 */
export function SEOManager({ type, data, children, className = '' }: SEOManagerProps) {
  switch (type) {
    case 'product':
      return (
        <div className={`seo-manager ${className}`}>
          <ProductSEO product={data} />
          {children}
        </div>
      );

    case 'article':
      return (
        <div className={`seo-manager ${className}`}>
          <ArticleSEO article={data} />
          {children}
        </div>
      );

    case 'category':
      return (
        <div className={`seo-manager ${className}`}>
          <CategorySEOMeta 
            categoryName={data.name}
            description={data.description}
            image={data.image}
            itemCount={data.itemCount}
          />
          {children}
        </div>
      );

    case 'page':
    default:
      return (
        <div className={`seo-manager ${className}`}>
          <SEOMeta 
            title={data.title}
            description={data.description}
            image={data.image}
            canonical={data.canonical}
          />
          {children}
        </div>
      );
  }
}

/**
 * مكون SEO متقدم للصفحات المعقدة
 */
interface AdvancedSEOProps {
  type: 'product' | 'article';
  data: ProductSEOData | ArticleSEOData;
  showInfo?: boolean;
  showShareButtons?: boolean;
  customMeta?: any;
  className?: string;
}

export function AdvancedSEO({ 
  type, 
  data, 
  showInfo = false, 
  showShareButtons = true,
  customMeta,
  className = '' 
}: AdvancedSEOProps) {
  return (
    <div className={`advanced-seo ${className}`}>
      {/* Meta Tags الأساسية */}
      {type === 'product' && (
        <ProductSEOMeta 
          product={data as ProductSEOData} 
          customMeta={customMeta}
        />
      )}
      {type === 'article' && (
        <ArticleSEOMeta 
          article={data as ArticleSEOData} 
          customMeta={customMeta}
        />
      )}

      {/* معلومات SEO */}
      {showInfo && (
        <div className="mt-8">
          {type === 'product' && (
            <ProductSEOInfo product={data as ProductSEOData} />
          )}
          {type === 'article' && (
            <ArticleSEOInfo article={data as ArticleSEOData} />
          )}
        </div>
      )}

      {/* أزرار المشاركة */}
      {showShareButtons && (
        <div className="mt-8">
          <SocialShare
            url={type === 'product' 
              ? `${process.env.NEXT_PUBLIC_BASE_URL}/products/${(data as ProductSEOData).id}`
              : `${process.env.NEXT_PUBLIC_BASE_URL}/articles/${(data as ArticleSEOData).id}`
            }
            title={data.title}
            description={type === 'product' 
              ? (data as ProductSEOData).description
              : (data as ArticleSEOData).excerpt
            }
            image={type === 'product' 
              ? (data as ProductSEOData).images[0]
              : (data as ArticleSEOData).featuredImage
            }
            shareButtons={['facebook', 'twitter', 'linkedin', 'whatsapp', 'telegram']}
            className="bg-gray-50 p-6 rounded-lg"
          />
        </div>
      )}
    </div>
  );
}

/**
 * مكون تحسين الأداء للصور
 */
interface ImageOptimizationProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  placeholder?: 'blur' | 'empty';
}

export function OptimizedImage({ 
  src, 
  alt, 
  width = 1200, 
  height = 630, 
  className = '',
  priority = false,
  placeholder = 'empty'
}: ImageOptimizationProps) {
  const { updateMeta } = useSEO();

  // توليد URL محسن للصورة
  const optimizedSrc = src.startsWith('http') 
    ? src 
    : `${process.env.NEXT_PUBLIC_BASE_URL}${src}`;

  // إضافة معاملات التحسين
  const optimizedUrl = `${optimizedSrc}?w=${width}&h=${height}&fit=crop&auto=format&q=80`;

  return (
    <img
      src={optimizedUrl}
      alt={alt}
      width={width}
      height={height}
      className={`optimized-image ${className}`}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      style={{
        maxWidth: '100%',
        height: 'auto',
      }}
      onLoad={() => {
        // تحديث Meta Tags للصورة المحملة
        if (alt) {
          updateMeta({
            twitterImage: optimizedUrl,
            twitterImageAlt: alt
          });
        }
      }}
    />
  );
}

/**
 * مكون تحليل SEO للمحتوى
 */
interface SEOAnalyzerProps {
  content: string;
  title: string;
  description?: string;
  className?: string;
}

export function SEOAnalyzer({ content, title, description, className = '' }: SEOAnalyzerProps) {
  const wordCount = content.split(/\s+/).length;
  const readingTime = Math.ceil(wordCount / 200); // متوسط 200 كلمة في الدقيقة
  const titleLength = title.length;
  const descriptionLength = description?.length || 0;

  const getScore = (length: number, min: number, max: number) => {
    if (length >= min && length <= max) return 'excellent';
    if (length >= min * 0.8 && length <= max * 1.2) return 'good';
    return 'needs-improvement';
  };

  const titleScore = getScore(titleLength, 50, 60);
  const descriptionScore = getScore(descriptionLength, 120, 160);
  const contentScore = getScore(wordCount, 300, 2000);

  const getScoreColor = (score: string) => {
    switch (score) {
      case 'excellent': return 'text-green-600 bg-green-50 border-green-200';
      case 'good': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'needs-improvement': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getScoreIcon = (score: string) => {
    switch (score) {
      case 'excellent': return '✓';
      case 'good': return '⚠';
      case 'needs-improvement': return '⚠';
      default: return '?';
    }
  };

  return (
    <div className={`seo-analyzer ${className}`}>
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-indigo-600" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          تحليل SEO للمحتوى
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* تحليل العنوان */}
          <div className={`p-3 rounded-lg border ${getScoreColor(titleScore)}`}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg font-semibold">{getScoreIcon(titleScore)}</span>
              <span className="font-medium">العنوان</span>
            </div>
            <div className="text-sm">
              <div className="font-medium">{titleLength} حرف</div>
              <div className="text-xs opacity-75">
                {titleLength < 50 ? 'قصير جداً' : 
                 titleLength > 60 ? 'طويل جداً' : 'مثالي'}
              </div>
            </div>
          </div>

          {/* تحليل الوصف */}
          <div className={`p-3 rounded-lg border ${getScoreColor(descriptionScore)}`}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg font-semibold">{getScoreIcon(descriptionScore)}</span>
              <span className="font-medium">الوصف</span>
            </div>
            <div className="text-sm">
              <div className="font-medium">{descriptionLength} حرف</div>
              <div className="text-xs opacity-75">
                {descriptionLength < 120 ? 'قصير' : 
                 descriptionLength > 160 ? 'طويل' : 'مثالي'}
              </div>
            </div>
          </div>

          {/* تحليل المحتوى */}
          <div className={`p-3 rounded-lg border ${getScoreColor(contentScore)}`}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg font-semibold">{getScoreIcon(contentScore)}</span>
              <span className="font-medium">المحتوى</span>
            </div>
            <div className="text-sm">
              <div className="font-medium">{wordCount} كلمة</div>
              <div className="text-xs opacity-75">{readingTime} دقيقة قراءة</div>
            </div>
          </div>

          {/* النقاط الإجمالية */}
          <div className="p-3 rounded-lg border bg-indigo-50 border-indigo-200">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">📊</span>
              <span className="font-medium text-indigo-800">النقاط</span>
            </div>
            <div className="text-sm">
              <div className="font-bold text-lg text-indigo-600">
                {[titleScore, descriptionScore, contentScore].filter(s => s === 'excellent').length}/3
              </div>
              <div className="text-xs text-indigo-700">ممتاز</div>
            </div>
          </div>
        </div>

        {/* توصيات التحسين */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="font-semibold text-blue-800 mb-2">توصيات التحسين:</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            {titleScore === 'needs-improvement' && (
              <li>• تأكد من أن العنوان يحتوي على 50-60 حرف</li>
            )}
            {descriptionScore === 'needs-improvement' && (
              <li>• حافظ على طول الوصف بين 120-160 حرف</li>
            )}
            {contentScore === 'needs-improvement' && (
              <li>• أضف المزيد من المحتوى (300-2000 كلمة)</li>
            )}
            {wordCount < 100 && (
              <li>• المحتوى قصير جداً، أضف مزيد من التفاصيل</li>
            )}
            {readingTime > 10 && (
              <li>• المحتوى طويل، قسمه إلى أقسام أصغر</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}

/**
 * مكون إعدادات SEO العامة
 */
interface SEOConfigProps {
  config: any;
  onConfigChange: (config: any) => void;
  className?: string;
}

export function SEOConfig({ config, onConfigChange, className = '' }: SEOConfigProps) {
  return (
    <div className={`seo-config ${className}`}>
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">إعدادات SEO العامة</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              عنوان الموقع
            </label>
            <input
              type="text"
              value={config.siteName || ''}
              onChange={(e) => onConfigChange({ ...config, siteName: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="CELIA Fashion"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              رابط الموقع الأساسي
            </label>
            <input
              type="url"
              value={config.baseUrl || ''}
              onChange={(e) => onConfigChange({ ...config, baseUrl: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="https://celia-fashion.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              معرف تويتر
            </label>
            <input
              type="text"
              value={config.twitterHandle || ''}
              onChange={(e) => onConfigChange({ ...config, twitterHandle: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="@CeliaFashion"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              معرف فيسبوك
            </label>
            <input
              type="text"
              value={config.facebookAppId || ''}
              onChange={(e) => onConfigChange({ ...config, facebookAppId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="123456789012345"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              اللغة الافتراضية
            </label>
            <select
              value={config.locale || 'ar'}
              onChange={(e) => onConfigChange({ ...config, locale: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ar">العربية</option>
              <option value="en">الإنجليزية</option>
              <option value="ar-EG">العربية (مصر)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

// تصدير جميع المكونات
export {
  SEOManager,
  AdvancedSEO,
  OptimizedImage,
  SEOAnalyzer,
  SEOConfig,
  useSEO
};

export default SEOManager;