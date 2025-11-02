/**
 * ImageCompressor - ضغط الصور المتقدم
 * ضغط الصور مع حفظ الجودة
 */

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SparklesIcon,
  AdjustmentsHorizontalIcon,
  ArrowsRightLeftIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { useMediaStore, MediaFile } from '../../../lib/store/media';
import { clsx } from 'clsx';

interface ImageCompressorProps {
  files: MediaFile[];
  onComplete?: (results: any[]) => void;
  onError?: (error: string) => void;
  className?: string;
}

interface CompressionSettings {
  quality: number;
  maxWidth: number;
  maxHeight: number;
  format: 'original' | 'jpeg' | 'png' | 'webp';
  maintainAspectRatio: boolean;
  progressive: boolean;
}

const ImageCompressor: React.FC<ImageCompressorProps> = ({
  files,
  onComplete,
  onError,
  className
}) => {
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionSettings, setCompressionSettings] = useState<CompressionSettings>({
    quality: 85,
    maxWidth: 1920,
    maxHeight: 1080,
    format: 'original',
    maintainAspectRatio: true,
    progressive: true
  });
  const [compressionResults, setCompressionResults] = useState<Array<{
    file: MediaFile;
    originalSize: number;
    compressedSize: number;
    savings: number;
    status: 'pending' | 'compressing' | 'success' | 'error';
    error?: string;
  }>>([]);

  const { bulkOptimize, addNotification } = useMediaStore();

  // بدء ضغط الصور
  const startCompression = useCallback(async () => {
    if (files.length === 0) return;

    setIsCompressing(true);
    
    // إعداد النتائج
    const results = files.map(file => ({
      file,
      originalSize: file.file_size,
      compressedSize: 0,
      savings: 0,
      status: 'pending' as const
    }));
    setCompressionResults(results);

    try {
      const selectedFiles = files.filter(f => f.file_type === 'image');
      
      await bulkOptimize(selectedFiles.map(f => f.id), {
        operation: 'compress',
        parameters: {
          quality: compressionSettings.quality,
          max_width: compressionSettings.maxWidth,
          max_height: compressionSettings.maxHeight,
          format: compressionSettings.format,
          maintain_aspect_ratio: compressionSettings.maintainAspectRatio
        }
      });

      // تحديث النتائج
      setCompressionResults(prev => prev.map(result => ({
        ...result,
        status: 'success',
        compressedSize: result.originalSize * 0.7, // تقدير تقريبي
        savings: result.originalSize * 0.3
      })));

      addNotification('success', `تم ضغط ${selectedFiles.length} صورة بنجاح`);
      onComplete?.(compressionResults);

    } catch (error) {
      const errorMessage = 'فشل في ضغط الصور';
      addNotification('error', errorMessage);
      onError?.(errorMessage);
    } finally {
      setIsCompressing(false);
    }
  }, [files, bulkOptimize, compressionSettings, addNotification, onComplete, onError]);

  // حساب إجمالي التوفير
  const totalOriginalSize = compressionResults.reduce((sum, result) => sum + result.originalSize, 0);
  const totalCompressedSize = compressionResults.reduce((sum, result) => sum + result.compressedSize, 0);
  const totalSavings = totalOriginalSize - totalCompressedSize;
  const savingsPercentage = totalOriginalSize > 0 ? (totalSavings / totalOriginalSize) * 100 : 0;

  // تنسيق حجم الملف
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={clsx("image-compressor", className)}>
      {/* إعدادات الضغط */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="flex items-center space-x-2 mb-4">
          <SparklesIcon className="h-6 w-6 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">إعدادات ضغط الصور</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* الجودة */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الجودة: {compressionSettings.quality}%
            </label>
            <input
              type="range"
              min="10"
              max="100"
              value={compressionSettings.quality}
              onChange={(e) => setCompressionSettings(prev => ({
                ...prev,
                quality: parseInt(e.target.value)
              }))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>10%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          {/* العرض الأقصى */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              العرض الأقصى (px)
            </label>
            <input
              type="number"
              value={compressionSettings.maxWidth}
              onChange={(e) => setCompressionSettings(prev => ({
                ...prev,
                maxWidth: parseInt(e.target.value) || 1920
              }))}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              min="100"
              max="8000"
            />
          </div>

          {/* الارتفاع الأقصى */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الارتفاع الأقصى (px)
            </label>
            <input
              type="number"
              value={compressionSettings.maxHeight}
              onChange={(e) => setCompressionSettings(prev => ({
                ...prev,
                maxHeight: parseInt(e.target.value) || 1080
              }))}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              min="100"
              max="8000"
            />
          </div>

          {/* التنسيق */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              تنسيق الإخراج
            </label>
            <select
              value={compressionSettings.format}
              onChange={(e) => setCompressionSettings(prev => ({
                ...prev,
                format: e.target.value as CompressionSettings['format']
              }))}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="original">الحفاظ على التنسيق الأصلي</option>
              <option value="jpeg">JPEG</option>
              <option value="png">PNG</option>
              <option value="webp">WebP</option>
            </select>
          </div>

          {/* الحفاظ على النسبة */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="maintainAspect"
              checked={compressionSettings.maintainAspectRatio}
              onChange={(e) => setCompressionSettings(prev => ({
                ...prev,
                maintainAspectRatio: e.target.checked
              }))}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="maintainAspect" className="text-sm text-gray-700">
              الحفاظ على نسبة العرض إلى الارتفاع
            </label>
          </div>

          {/* متدرج */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="progressive"
              checked={compressionSettings.progressive}
              onChange={(e) => setCompressionSettings(prev => ({
                ...prev,
                progressive: e.target.checked
              }))}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="progressive" className="text-sm text-gray-700">
              ترميز متدرج (JPEG)
            </label>
          </div>
        </div>

        {/* إحصائيات التوفير */}
        {compressionResults.length > 0 && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="text-sm font-medium text-blue-900 mb-2">تقدير التوفير</h4>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-blue-700">الحجم الأصلي:</span>
                <div className="font-semibold">{formatFileSize(totalOriginalSize)}</div>
              </div>
              <div>
                <span className="text-blue-700">الحجم المضغوط:</span>
                <div className="font-semibold">{formatFileSize(totalCompressedSize)}</div>
              </div>
              <div>
                <span className="text-blue-700">التوفير:</span>
                <div className="font-semibold">
                  {formatFileSize(totalSavings)} ({savingsPercentage.toFixed(1)}%)
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* قائمة الملفات */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-semibold text-gray-900">
              الصور المختارة ({files.filter(f => f.file_type === 'image').length})
            </h4>
            
            <motion.button
              onClick={startCompression}
              disabled={isCompressing || files.filter(f => f.file_type === 'image').length === 0}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <SparklesIcon className="h-4 w-4 mr-2" />
              {isCompressing ? 'جاري الضغط...' : 'بدء الضغط'}
            </motion.button>
          </div>
        </div>

        <div className="p-4">
          {files.filter(f => f.file_type === 'image').length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <AdjustmentsHorizontalIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>لا توجد صور للضغط</p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {compressionResults.map((result, index) => (
                  <motion.div
                    key={result.file.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg"
                  >
                    {/* الصورة المصغرة */}
                    <div className="flex-shrink-0 w-16 h-16 bg-gray-200 rounded-lg overflow-hidden">
                      <img
                        src={result.file.thumbnail_path || result.file.cdn_url}
                        alt={result.file.original_filename}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* معلومات الملف */}
                    <div className="flex-1 min-w-0">
                      <h5 className="text-sm font-medium text-gray-900 truncate">
                        {result.file.original_filename}
                      </h5>
                      <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                        <span>الحجم الأصلي: {formatFileSize(result.originalSize)}</span>
                        {result.status === 'success' && (
                          <>
                            <span>الحجم المضغوط: {formatFileSize(result.compressedSize)}</span>
                            <span className="text-green-600">
                              توفير: {formatFileSize(result.savings)} 
                              ({((result.savings / result.originalSize) * 100).toFixed(1)}%)
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* الحالة */}
                    <div className="flex-shrink-0">
                      {result.status === 'pending' && (
                        <div className="w-6 h-6 border-2 border-gray-300 rounded-full"></div>
                      )}
                      {result.status === 'compressing' && (
                        <motion.div
                          className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        />
                      )}
                      {result.status === 'success' && (
                        <CheckCircleIcon className="h-6 w-6 text-green-600" />
                      )}
                      {result.status === 'error' && (
                        <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageCompressor;