import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

/**
 * نوع المدخلات لعنصر sitemap
 */
export interface SitemapUrl {
  url: string;
  lastModified?: Date | string;
  changeFrequency?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
  images?: SitemapImage[];
  videos?: SitemapVideo;
}

/**
 * نوع المدخلات لصورة في sitemap
 */
export interface SitemapImage {
  url: string;
  title?: string;
  caption?: string;
  geoLocation?: string;
  license?: string;
}

/**
 * نوع المدخلات لفيديو في sitemap
 */
export interface SitemapVideo {
  thumbnail_loc: string;
  title: string;
  description: string;
  content_loc?: string;
  player_loc?: string;
  duration?: number;
  publication_date?: Date;
  family_friendly?: 'yes' | 'no';
  tag?: string[];
  category?: string;
}

/**
 * نوع المدخلات لـ sitemap articles
 */
export interface ArticleSitemapItem {
  url: string;
  title: string;
  description: string;
  author: string;
  publishDate: Date;
  modifiedDate?: Date;
  category: string;
  images: string[];
  tags: string[];
}

/**
 * نوع المدخلات لـ sitemap products
 */
export interface ProductSitemapItem {
  url: string;
  title: string;
  description: string;
  brand: string;
  category: string;
  price: number;
  currency: string;
  availability: 'in stock' | 'out of stock' | 'preorder';
  images: string[];
  sku: string;
  gtin?: string;
  modifiedDate?: Date;
}

/**
 * نوع المدخلات لـ sitemap categories
 */
export interface CategorySitemapItem {
  url: string;
  title: string;
  description: string;
  image?: string;
}

/**
 * نوع المدخلات لـ sitemap tags
 */
export interface TagSitemapItem {
  url: string;
  title: string;
  count: number;
}

/**
 * مدقق صحة URL
 */
const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * تنسيق التاريخ لـ XML sitemap
 */
const formatDate = (date: Date): string => {
  return format(date, 'yyyy-MM-dd\'T\'HH:mm:ssXXX', { locale: ar });
};

/**
 * إنشاء XML header
 */
const createXmlHeader = (): string => {
  return '<?xml version="1.0" encoding="UTF-8"?>';
};

/**
 * إنشاء opening tag لـ sitemap
 */
const createSitemapOpening = (xmlns: Record<string, string> = {}): string => {
  const xmlnsAttrs = Object.entries(xmlns)
    .map(([prefix, uri]) => `xmlns:${prefix}="${uri}"`)
    .join(' ');
  
  return `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" ${xmlnsAttrs}>`;
};

/**
 * إغلاق sitemap tag
 */
const createSitemapClosing = (): string => {
  return '</urlset>';
};

/**
 * إنشاء URL entry في sitemap
 */
const createUrlEntry = (urlItem: SitemapUrl): string => {
  const { url, lastModified, changeFrequency, priority, images, videos } = urlItem;
  
  if (!isValidUrl(url)) {
    console.warn(`Invalid URL: ${url}`);
    return '';
  }

  let entry = `<url>\n`;
  entry += `<loc>${url}</loc>\n`;
  
  if (lastModified) {
    const date = lastModified instanceof Date ? lastModified : new Date(lastModified);
    entry += `<lastmod>${formatDate(date)}</lastmod>\n`;
  }
  
  if (changeFrequency) {
    entry += `<changefreq>${changeFrequency}</changefreq>\n`;
  }
  
  if (priority !== undefined) {
    entry += `<priority>${priority.toFixed(1)}</priority>\n`;
  }

  // إضافة الصور إذا وجدت
  if (images && images.length > 0) {
    images.forEach(image => {
      entry += `<image:image>\n`;
      entry += `<image:loc>${image.url}</image:loc>\n`;
      if (image.title) entry += `<image:title>${image.title}</image:title>\n`;
      if (image.caption) entry += `<image:caption>${image.caption}</image:caption>\n`;
      if (image.geoLocation) entry += `<image:geo_location>${image.geoLocation}</image:geo_location>\n`;
      if (image.license) entry += `<image:license>${image.license}</image:license>\n`;
      entry += `</image:image>\n`;
    });
  }

  // إضافة الفيديو إذا وجد
  if (videos) {
    entry += `<video:video>\n`;
    entry += `<video:thumbnail_loc>${videos.thumbnail_loc}</video:thumbnail_loc>\n`;
    entry += `<video:title><![CDATA[${videos.title}]]></video:title>\n`;
    entry += `<video:description><![CDATA[${videos.description}]]></video:description>\n`;
    
    if (videos.content_loc) entry += `<video:content_loc>${videos.content_loc}</video:content_loc>\n`;
    if (videos.player_loc) entry += `<video:player_loc>${videos.player_loc}</video:player_loc>\n`;
    if (videos.duration) entry += `<video:duration>${videos.duration}</video:duration>\n`;
    if (videos.publication_date) entry += `<video:publication_date>${formatDate(videos.publication_date)}</video:publication_date>\n`;
    if (videos.family_friendly) entry += `<video:family_friendly>${videos.family_friendly}</video:family_friendly>\n`;
    
    if (videos.tag && videos.tag.length > 0) {
      videos.tag.forEach(tag => {
        entry += `<video:tag>${tag}</video:tag>\n`;
      });
    }
    
    if (videos.category) entry += `<video:category>${videos.category}</video:category>\n`;
    entry += `</video:video>\n`;
  }

  entry += `</url>\n`;
  return entry;
};

/**
 * إنشاء sitemap عادي
 */
export const createSitemap = (
  urls: SitemapUrl[],
  additionalNamespaces: Record<string, string> = {}
): string => {
  let sitemap = `${createXmlHeader()}\n`;
  sitemap += `${createSitemapOpening(additionalNamespaces)}\n`;
  
  urls.forEach(urlItem => {
    const entry = createUrlEntry(urlItem);
    if (entry) sitemap += entry;
  });
  
  sitemap += createSitemapClosing();
  return sitemap;
};

/**
 * إنشاء sitemap للمقالات
 */
export const createArticlesSitemap = (articles: ArticleSitemapItem[]): string => {
  const urls: SitemapUrl[] = articles.map(article => ({
    url: article.url,
    lastModified: article.modifiedDate || article.publishDate,
    changeFrequency: 'monthly',
    priority: 0.8,
    images: article.images.map((imageUrl, index) => ({
      url: imageUrl,
      title: `${article.title} - Image ${index + 1}`,
      caption: `صورة من مقال: ${article.title}`
    }))
  }));

  return createSitemap(urls, {
    image: 'http://www.google.com/schemas/sitemap-image/1.1'
  });
};

/**
 * إنشاء sitemap للمنتجات
 */
export const createProductsSitemap = (products: ProductSitemapItem[]): string => {
  const urls: SitemapUrl[] = products.map(product => ({
    url: product.url,
    lastModified: product.modifiedDate || new Date(),
    changeFrequency: 'weekly',
    priority: 0.9,
    images: product.images.map((imageUrl, index) => ({
      url: imageUrl,
      title: `${product.title} - Product Image ${index + 1}`,
      caption: `صورة منتج: ${product.title}`
    }))
  }));

  return createSitemap(urls, {
    image: 'http://www.google.com/schemas/sitemap-image/1.1'
  });
};

/**
 * إنشاء sitemap للفئات
 */
export const createCategoriesSitemap = (categories: CategorySitemapItem[]): string => {
  const urls: SitemapUrl[] = categories.map(category => ({
    url: category.url,
    changeFrequency: 'weekly',
    priority: 0.7,
    images: category.image ? [{
      url: category.image,
      title: category.title,
      caption: `صورة فئة: ${category.title}`
    }] : undefined
  }));

  return createSitemap(urls);
};

/**
 * إنشاء sitemap للعلامات
 */
export const createTagsSitemap = (tags: TagSitemapItem[]): string => {
  const urls: SitemapUrl[] = tags.map(tag => ({
    url: tag.url,
    changeFrequency: 'monthly',
    priority: 0.6
  }));

  return createSitemap(urls);
};

/**
 * إنشاء sitemap للصور فقط
 */
export const createImagesSitemap = (images: SitemapImage[], baseUrl: string): string => {
  const imageUrls: SitemapUrl[] = images.map(image => ({
    url: `${baseUrl}/image/${encodeURIComponent(image.url)}`,
    images: [image]
  }));

  return createSitemap(imageUrls, {
    image: 'http://www.google.com/schemas/sitemap-image/1.1'
  });
};

/**
 * إنشاء sitemap للفيديو فقط
 */
export const createVideosSitemap = (videos: SitemapVideo[], baseUrl: string): string => {
  const videoUrls: SitemapUrl[] = videos.map(video => ({
    url: `${baseUrl}/video/${encodeURIComponent(video.title)}`,
    videos: video
  }));

  return createSitemap(videoUrls, {
    video: 'http://www.google.com/schemas/sitemap-video/1.1'
  });
};

/**
 * إنشاء sitemap index للمتاجر الكبيرة
 */
export const createSitemapIndex = (
  sitemapUrls: Array<{ loc: string; lastmod?: Date }>
): string => {
  let index = `${createXmlHeader()}\n`;
  index += `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  
  sitemapUrls.forEach(sitemap => {
    index += `<sitemap>\n`;
    index += `<loc>${sitemap.loc}</loc>\n`;
    if (sitemap.lastmod) {
      index += `<lastmod>${formatDate(sitemap.lastmod)}</lastmod>\n`;
    }
    index += `</sitemap>\n`;
  });
  
  index += `</sitemapindex>`;
  return index;
};

/**
 * ضغط XML sitemap
 */
export const compressSitemap = (sitemap: string): Promise<string> => {
  return new Promise((resolve) => {
    // إزالة المسافات الزائدة والتعليقات
    let compressed = sitemap
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\s+/g, ' ')
      .replace(/>\s+</g, '><')
      .trim();
    
    resolve(compressed);
  });
};

/**
 * التحقق من صحة sitemap
 */
export const validateSitemap = (sitemap: string): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  // التحقق من XML header
  if (!sitemap.includes('<?xml version="1.0"')) {
    errors.push('XML header مفقود أو غير صحيح');
  }
  
  // التحقق من urlset
  if (!sitemap.includes('<urlset')) {
    errors.push('urlset tag مفقود');
  }
  
  // التحقق من وجود URLs
  const urlMatches = sitemap.match(/<loc>(.*?)<\/loc>/g);
  if (!urlMatches || urlMatches.length === 0) {
    errors.push('لا توجد URLs في sitemap');
  }
  
  // التحقق من صحة URLs
  if (urlMatches) {
    urlMatches.forEach((match, index) => {
      const url = match.replace(/<\/?loc>/g, '');
      if (!isValidUrl(url)) {
        errors.push(`URL غير صحيح في الموقع ${index + 1}: ${url}`);
      }
    });
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * إنشاء sitemap شامل للموقع
 */
export const createCompleteSitemap = async (
  config: {
    baseUrl: string;
    products?: ProductSitemapItem[];
    articles?: ArticleSitemapItem[];
    categories?: CategorySitemapItem[];
    tags?: TagSitemapItem[];
    images?: SitemapImage[];
    videos?: SitemapVideo[];
    useIndex?: boolean;
    compress?: boolean;
  }
): Promise<string> => {
  const {
    baseUrl,
    products = [],
    articles = [],
    categories = [],
    tags = [],
    images = [],
    videos = [],
    useIndex = false,
    compress = false
  } = config;

  const sitemaps: string[] = [];
  
  // إضافة الصفحات الأساسية
  const staticPages: SitemapUrl[] = [
    { url: baseUrl, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/about`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/contact`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/products`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/articles`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/categories`, changeFrequency: 'weekly', priority: 0.7 }
  ];
  
  sitemaps.push(createSitemap(staticPages));
  
  // إضافة sitemap المنتجات
  if (products.length > 0) {
    sitemaps.push(createProductsSitemap(products));
  }
  
  // إضافة sitemap المقالات
  if (articles.length > 0) {
    sitemaps.push(createArticlesSitemap(articles));
  }
  
  // إضافة sitemap الفئات
  if (categories.length > 0) {
    sitemaps.push(createCategoriesSitemap(categories));
  }
  
  // إضافة sitemap العلامات
  if (tags.length > 0) {
    sitemaps.push(createTagsSitemap(tags));
  }
  
  // إضافة sitemap الصور
  if (images.length > 0) {
    sitemaps.push(createImagesSitemap(images, baseUrl));
  }
  
  // إضافة sitemap الفيديو
  if (videos.length > 0) {
    sitemaps.push(createVideosSitemap(videos, baseUrl));
  }
  
  // إما إرجاع sitemap index أو sitemap موحد
  if (useIndex && sitemaps.length > 1) {
    const sitemapUrls = sitemaps.map((_, index) => ({
      loc: `${baseUrl}/sitemap-${index + 1}.xml`,
      lastmod: new Date()
    }));
    
    return createSitemapIndex(sitemapUrls);
  }
  
  // دمج جميع sitemaps في ملف واحد
  const combinedSitemap = sitemaps.join('\n');
  
  // ضغط إذا طُلب ذلك
  if (compress) {
    return await compressSitemap(combinedSitemap);
  }
  
  return combinedSitemap;
};

export default {
  createSitemap,
  createArticlesSitemap,
  createProductsSitemap,
  createCategoriesSitemap,
  createTagsSitemap,
  createImagesSitemap,
  createVideosSitemap,
  createSitemapIndex,
  createCompleteSitemap,
  compressSitemap,
  validateSitemap
};