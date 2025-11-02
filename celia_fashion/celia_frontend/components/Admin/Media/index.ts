/**
 * Media Components Index - تصدير مكونات الوسائط
 * تجميع وتصدير جميع مكونات إدارة الوسائط
 */

// Main Components
export { default as MediaUploader } from './MediaUploader';
export { default as MediaGrid } from './MediaGrid';
export { default as MediaFilters } from './MediaFilters';
export { default as MediaViewer } from './MediaViewer';

// Optimization Components
export { default as ImageCompressor } from './Optimization/ImageCompressor';

// Helper Types
export type { MediaFile, MediaFolder, MediaStats, MediaFilters as MediaFilterType } from '../../lib/store/media';

// Configuration Constants
export const MEDIA_CONFIG = {
  // Upload settings
  MAX_FILE_SIZE: 50 * 1024 * 1024, // 50MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  ALLOWED_VIDEO_TYPES: ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo'],
  ALLOWED_AUDIO_TYPES: ['audio/mpeg', 'audio/wav', 'audio/mp3', 'audio/aac'],
  
  // Thumbnail settings
  THUMBNAIL_SIZES: {
    small: 150,
    medium: 300,
    large: 600
  },
  
  // Optimization defaults
  DEFAULT_IMAGE_QUALITY: 85,
  DEFAULT_MAX_WIDTH: 1920,
  DEFAULT_MAX_HEIGHT: 1080,
  
  // Grid view settings
  GRID_COLUMNS: {
    sm: 2,
    md: 3,
    lg: 4,
    xl: 5
  },
  
  // Pagination settings
  PAGINATION_PER_PAGE: 20,
  PAGINATION_MAX_PER_PAGE: 100
} as const;

// Utility Functions
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const getFileTypeIcon = (fileType: string): string => {
  switch (fileType) {
    case 'image':
      return '🖼️';
    case 'video':
      return '🎬';
    case 'audio':
      return '🎵';
    default:
      return '📄';
  }
};

export const validateFileType = (file: File, allowedTypes: string[]): boolean => {
  return allowedTypes.some(type => {
    if (type.endsWith('/*')) {
      return file.type.startsWith(type.replace('/*', ''));
    }
    return file.type === type;
  });
};

export const generateThumbnailUrl = (fileId: string, size: 'small' | 'medium' | 'large'): string => {
  return `/api/media/${fileId}/thumbnail/${size}`;
};

export const generateOptimizedUrl = (
  fileId: string, 
  options: {
    width?: number;
    height?: number;
    quality?: number;
    format?: 'webp' | 'jpeg' | 'png';
  } = {}
): string => {
  const params = new URLSearchParams();
  
  if (options.width) params.append('w', options.width.toString());
  if (options.height) params.append('h', options.height.toString());
  if (options.quality) params.append('q', options.quality.toString());
  if (options.format) params.append('f', options.format);
  
  const queryString = params.toString();
  return `/api/media/${fileId}/optimized${queryString ? '?' + queryString : ''}`;
};

// Export version info
export const MEDIA_COMPONENTS_VERSION = '1.0.0';
export const MEDIA_FEATURES = [
  'رفع متعدد الملفات',
  'السحب والإفلات',
  'معاينة فورية',
  'ضغط تلقائي للصور',
  'إنشاء صور مصغرة',
  'عرض شبكي وقائمة',
  'فلترة متقدمة',
  'بحث ذكي',
  'عارض متقدم',
  'عمليات مجمعة',
  'تحسين الصور',
  'إدارة المجلدات',
  'روابط CDN',
  'تحميل مجمع',
  'نظام العلامات'
] as const;

console.log(`Media Components v${MEDIA_COMPONENTS_VERSION} loaded successfully!`);

// Default export
export default {
  MediaUploader,
  MediaGrid,
  MediaFilters,
  MediaViewer,
  ImageCompressor,
  formatFileSize,
  getFileTypeIcon,
  validateFileType,
  generateThumbnailUrl,
  generateOptimizedUrl,
  MEDIA_CONFIG
};