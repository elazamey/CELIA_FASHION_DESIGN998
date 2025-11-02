/**
 * CDN Service - إدارة الشبكة التوزيعية
 * خدمات رفع وإدارة الملفات عبر CDN
 */

interface CDNConfig {
  baseUrl: string;
  apiKey?: string;
  projectName?: string;
  region?: string;
}

interface CDNUploadOptions {
  folder?: string;
  optimize?: boolean;
  createThumbnails?: boolean;
  quality?: number;
  maxWidth?: number;
  maxHeight?: number;
}

interface CDNFile {
  id: string;
  name: string;
  url: string;
  thumbnail?: string;
  size: number;
  mimeType: string;
  width?: number;
  height?: number;
  optimized?: boolean;
  cdnUrl: string;
}

interface TransformationOptions {
  width?: number;
  height?: number;
  quality?: number;
  format?: 'webp' | 'jpeg' | 'png';
  crop?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  resize?: 'cover' | 'contain' | 'fill';
}

export class CDNService {
  private config: CDNConfig;
  private baseUrl: string;

  constructor(config: CDNConfig) {
    this.config = config;
    this.baseUrl = config.baseUrl || 'https://cdn.celiafashion.com';
  }

  /**
   * رفع ملف إلى CDN
   */
  async uploadFile(
    file: File,
    options: CDNUploadOptions = {}
  ): Promise<CDNFile> {
    const formData = new FormData();
    formData.append('file', file);
    
    if (options.folder) {
      formData.append('folder', options.folder);
    }
    
    if (options.optimize) {
      formData.append('optimize', 'true');
    }
    
    if (options.createThumbnails) {
      formData.append('create_thumbnails', 'true');
    }
    
    if (options.quality) {
      formData.append('quality', options.quality.toString());
    }
    
    if (options.maxWidth) {
      formData.append('max_width', options.maxWidth.toString());
    }
    
    if (options.maxHeight) {
      formData.append('max_height', options.maxHeight.toString());
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error(`فشل في رفع الملف: ${response.statusText}`);
      }

      const result = await response.json();
      
      return {
        id: result.id,
        name: result.filename,
        url: result.url,
        thumbnail: result.thumbnail,
        size: result.file_size,
        mimeType: result.mime_type,
        width: result.width,
        height: result.height,
        optimized: result.is_optimized,
        cdnUrl: result.cdn_url
      };

    } catch (error) {
      console.error('خطأ في رفع الملف:', error);
      throw new Error(`فشل في رفع الملف: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`);
    }
  }

  /**
   * رفع ملفات متعددة
   */
  async uploadMultipleFiles(
    files: File[],
    options: CDNUploadOptions = {}
  ): Promise<CDNFile[]> {
    const uploadPromises = files.map(file => 
      this.uploadFile(file, options).catch(error => {
        console.error(`فشل في رفع ${file.name}:`, error);
        return null;
      })
    );

    const results = await Promise.all(uploadPromises);
    
    return results.filter((result): result is CDNFile => result !== null);
  }

  /**
   * حذف ملف من CDN
   */
  async deleteFile(fileId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/files/${fileId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`
        }
      });

      return response.ok;
    } catch (error) {
      console.error('خطأ في حذف الملف:', error);
      return false;
    }
  }

  /**
   * حذف ملفات متعددة
   */
  async deleteMultipleFiles(fileIds: string[]): Promise<number> {
    const deletePromises = fileIds.map(id => this.deleteFile(id));
    const results = await Promise.all(deletePromises);
    
    return results.filter(success => success).length;
  }

  /**
   * توليد رابط محول
   */
  generateTransformedUrl(
    fileId: string,
    transformations: TransformationOptions
  ): string {
    const params = new URLSearchParams();
    
    if (transformations.width) {
      params.append('w', transformations.width.toString());
    }
    
    if (transformations.height) {
      params.append('h', transformations.height.toString());
    }
    
    if (transformations.quality) {
      params.append('q', transformations.quality.toString());
    }
    
    if (transformations.format) {
      params.append('f', transformations.format);
    }
    
    if (transformations.resize) {
      params.append('fit', transformations.resize);
    }
    
    if (transformations.crop) {
      const { x, y, width, height } = transformations.crop;
      params.append('crop', `${x},${y},${width},${height}`);
    }

    return `${this.baseUrl}/files/${fileId}?${params.toString()}`;
  }

  /**
   * توليد صور مصغرة بأحجام مختلفة
   */
  generateThumbnailUrls(fileId: string, sizes: number[] = [150, 300, 600]): Record<string, string> {
    const thumbnails: Record<string, string> = {};
    
    sizes.forEach(size => {
      thumbnails[`${size}x${size}`] = this.generateTransformedUrl(fileId, {
        width: size,
        height: size,
        quality: 80,
        resize: 'cover'
      });
    });
    
    return thumbnails;
  }

  /**
   * توليد رابط للصورة الأصلية
   */
  getOriginalUrl(fileId: string): string {
    return `${this.baseUrl}/files/${fileId}/original`;
  }

  /**
   * توليد رابط للصورة المحسنة
   */
  getOptimizedUrl(fileId: string, quality: number = 85): string {
    return this.generateTransformedUrl(fileId, {
      quality,
      maxWidth: 1920,
      maxHeight: 1080
    });
  }

  /**
   * توليد رابط متجاوب
   */
  getResponsiveUrl(
    fileId: string,
    breakpoints: number[] = [320, 640, 1024, 1920]
  ): Record<string, string> {
    const responsive: Record<string, string> = {};
    
    breakpoints.forEach(width => {
      responsive[`${width}w`] = this.generateTransformedUrl(fileId, {
        width,
        quality: width <= 640 ? 70 : 85,
        resize: 'cover'
      });
    });
    
    return responsive;
  }

  /**
   * توليد srcset للصور المتجاوبة
   */
  generateSrcSet(fileId: string, sizes: number[] = [320, 640, 1024, 1920]): string {
    const urls = sizes.map(size => 
      `${this.generateTransformedUrl(fileId, {
        width: size,
        quality: 85,
        resize: 'cover'
      })} ${size}w`
    );
    
    return urls.join(', ');
  }

  /**
   * إنشاء كود HTML للصورة المتجاوبة
   */
  generateResponsiveImage(
    fileId: string,
    alt: string,
    sizes: number[] = [320, 640, 1024, 1920]
  ): string {
    const srcSet = this.generateSrcSet(fileId, sizes);
    const defaultSrc = this.generateTransformedUrl(fileId, {
      width: 1024,
      quality: 85,
      resize: 'cover'
    });
    
    return `<img src="${defaultSrc}" srcset="${srcSet}" alt="${alt}" loading="lazy">`;
  }

  /**
   * ضغط الصورة تلقائياً
   */
  async optimizeImage(
    fileId: string,
    options: {
      quality?: number;
      maxWidth?: number;
      maxHeight?: number;
      format?: 'webp' | 'jpeg' | 'png';
    } = {}
  ): Promise<string> {
    const { quality = 85, maxWidth = 1920, maxHeight = 1080, format = 'webp' } = options;
    
    return this.generateTransformedUrl(fileId, {
      quality,
      width: maxWidth,
      height: maxHeight,
      format
    });
  }

  /**
   * تحديث ذاكرة التخزين المؤقت
   */
  async refreshCache(fileIds: string[]): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/cache/refresh`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ file_ids: fileIds })
      });

      return response.ok;
    } catch (error) {
      console.error('خطأ في تحديث ذاكرة التخزين المؤقت:', error);
      return false;
    }
  }

  /**
   * التحقق من حالة الملف
   */
  async checkFileStatus(fileId: string): Promise<{
    exists: boolean;
    size: number;
    lastModified: string;
    url: string;
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/files/${fileId}/status`, {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`
        }
      });

      if (!response.ok) {
        throw new Error(`File not found: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('خطأ في التحقق من حالة الملف:', error);
      throw error;
    }
  }

  /**
   * نسخ احتياطي للملفات
   */
  async backupFiles(fileIds: string[]): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/api/backup`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ file_ids: fileIds })
      });

      if (!response.ok) {
        throw new Error(`فشل في إنشاء النسخة الاحتياطية: ${response.statusText}`);
      }

      const result = await response.json();
      return result.backup_url;
    } catch (error) {
      console.error('خطأ في إنشاء النسخة الاحتياطية:', error);
      throw error;
    }
  }

  /**
   * استعادة من النسخة الاحتياطية
   */
  async restoreFromBackup(backupId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/backup/${backupId}/restore`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`
        }
      });

      return response.ok;
    } catch (error) {
      console.error('خطأ في استعادة النسخة الاحتياطية:', error);
      return false;
    }
  }

  /**
   * الحصول على إحصائيات CDN
   */
  async getCDNStats(): Promise<{
    totalFiles: number;
    totalSize: number;
    bandwidth: number;
    requests: number;
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/stats`, {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`
        }
      });

      if (!response.ok) {
        throw new Error(`فشل في جلب الإحصائيات: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('خطأ في جلب إحصائيات CDN:', error);
      throw error;
    }
  }

  /**
   * تنظيف الملفات القديمة
   */
  async cleanupOldFiles(daysOld: number = 90): Promise<number> {
    try {
      const response = await fetch(`${this.baseUrl}/api/cleanup`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ days_old: daysOld })
      });

      if (!response.ok) {
        throw new Error(`فشل في تنظيف الملفات: ${response.statusText}`);
      }

      const result = await response.json();
      return result.deleted_count;
    } catch (error) {
      console.error('خطأ في تنظيف الملفات:', error);
      throw error;
    }
  }

  /**
   * تحويل ملفات متعددة
   */
  async batchTransform(
    fileIds: string[],
    transformation: TransformationOptions
  ): Promise<Record<string, string>> {
    const transformPromises = fileIds.map(async (fileId) => {
      const url = this.generateTransformedUrl(fileId, transformation);
      return { fileId, url };
    });

    const results = await Promise.all(transformPromises);
    
    return results.reduce((acc, { fileId, url }) => {
      acc[fileId] = url;
      return acc;
    }, {} as Record<string, string>);
  }

  /**
   * إنشاء ملف مضغوط
   */
  async createZipArchive(fileIds: string[], archiveName?: string): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/api/archive`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          file_ids: fileIds,
          archive_name: archiveName || `archive_${Date.now()}`
        })
      });

      if (!response.ok) {
        throw new Error(`فشل في إنشاء الأرشيف: ${response.statusText}`);
      }

      const result = await response.json();
      return result.download_url;
    } catch (error) {
      console.error('خطأ في إنشاء الأرشيف:', error);
      throw error;
    }
  }
}

// إنشاء实例 افتراضي
export const cdnService = new CDNService({
  baseUrl: process.env.NEXT_PUBLIC_CDN_BASE_URL || 'https://cdn.celiafashion.com',
  apiKey: process.env.NEXT_PUBLIC_CDN_API_KEY
});

export default CDNService;