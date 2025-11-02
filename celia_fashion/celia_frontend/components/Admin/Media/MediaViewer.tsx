/**
 * MediaViewer - عارض الوسائط المتقدم
 * عارض صور وفيديوهات مع تحكم كامل
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  XMarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MagnifyingGlassPlusIcon,
  MagnifyingGlassMinusIcon,
  ArrowsPointingOutIcon,
  ArrowsPointingInIcon,
  ArrowDownTrayIcon,
  ShareIcon,
  PencilIcon,
  TrashIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon
} from '@heroicons/react/24/outline';
import { useMediaStore, MediaFile } from '../../../lib/store/media';
import { cdnService } from '../../../lib/services/cdn';
import { clsx } from 'clsx';

interface MediaViewerProps {
  className?: string;
  onClose?: () => void;
  onEdit?: (file: MediaFile) => void;
  onDelete?: (file: MediaFile) => void;
  onDownload?: (file: MediaFile) => void;
  showControls?: boolean;
  autoPlay?: boolean;
  loop?: boolean;
}

const MediaViewer: React.FC<MediaViewerProps> = ({
  className,
  onClose,
  onEdit,
  onDelete,
  onDownload,
  showControls = true,
  autoPlay = false,
  loop = true
}) => {
  const {
    viewer,
    closeViewer,
    navigateViewer,
    files,
    addNotification
  } = useMediaStore();

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [showMetadata, setShowMetadata] = useState(false);

  const { isOpen, currentFile, currentIndex, files: viewerFiles } = viewer;

  // إغلاق العارض
  const handleClose = useCallback(() => {
    closeViewer();
    resetView();
    onClose?.();
  }, [closeViewer, onClose]);

  // إعادة تعيين العرض
  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  // التنقل
  const handlePrev = useCallback(() => {
    navigateViewer('prev');
    resetView();
  }, [navigateViewer, resetView]);

  const handleNext = useCallback(() => {
    navigateViewer('next');
    resetView();
  }, [navigateViewer, resetView]);

  // تكبير وتصغير
  const handleZoomIn = useCallback(() => {
    setZoom(prev => Math.min(prev * 1.2, 5));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom(prev => Math.max(prev / 1.2, 0.5));
  }, []);

  const handleZoomReset = useCallback(() => {
    resetView();
  }, [resetView]);

  // ملء الشاشة
  const toggleFullscreen = useCallback(async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  // التحكم في الصوت
  const toggleMute = useCallback(() => {
    setIsMuted(prev => !prev);
  }, []);

  // تشغيل/إيقاف الفيديو
  const togglePlay = useCallback(() => {
    setIsPlaying(prev => !prev);
  }, []);

  // تحميل الملف
  const handleDownload = useCallback(async () => {
    if (!currentFile) return;

    try {
      const downloadUrl = await cdnService.getOptimizedUrl(currentFile.id.toString());
      
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = currentFile.original_filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      addNotification('success', 'تم بدء التحميل');
    } catch (error) {
      addNotification('error', 'فشل في تحميل الملف');
    }

    onDownload?.(currentFile);
  }, [currentFile, onDownload, addNotification]);

  // مشاركة الملف
  const handleShare = useCallback(async () => {
    if (!currentFile) return;

    if (navigator.share) {
      try {
        await navigator.share({
          title: currentFile.original_filename,
          text: currentFile.alt_text || '',
          url: cdnService.getOriginalUrl(currentFile.id.toString())
        });
      } catch (error) {
        // المستخدم ألغى المشاركة
      }
    } else {
      // نسخ الرابط
      const url = cdnService.getOriginalUrl(currentFile.id.toString());
      await navigator.clipboard.writeText(url);
      addNotification('success', 'تم نسخ الرابط');
    }
  }, [currentFile, addNotification]);

  // معالجة الماوس
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (zoom > 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  }, [zoom, pan]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDragging && zoom > 1) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  }, [isDragging, zoom, dragStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // معالجة لوحة المفاتيح
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case 'Escape':
          handleClose();
          break;
        case 'ArrowLeft':
          if (currentIndex > 0) handlePrev();
          break;
        case 'ArrowRight':
          if (currentIndex < viewerFiles.length - 1) handleNext();
          break;
        case '+':
        case '=':
          e.preventDefault();
          handleZoomIn();
          break;
        case '-':
          e.preventDefault();
          handleZoomOut();
          break;
        case '0':
          e.preventDefault();
          handleZoomReset();
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'm':
        case 'M':
          e.preventDefault();
          toggleMute();
          break;
        case ' ':
          e.preventDefault();
          if (currentFile?.file_type === 'video') {
            togglePlay();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, viewerFiles.length, handleClose, handlePrev, handleNext, handleZoomIn, handleZoomOut, handleZoomReset, toggleFullscreen, toggleMute, togglePlay, currentFile?.file_type]);

  // تتبع تغيير الشاشة الكاملة
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  if (!isOpen || !currentFile) return null;

  const type = currentFile.file_type;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={clsx(
          "fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center",
          isFullscreen && "bg-black",
          className
        )}
        onClick={handleClose}
      >
        {/* المحتوى */}
        <div
          className="relative w-full h-full flex items-center justify-center"
          onClick={(e) => e.stopPropagation()}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* الصورة المصغرة */}
          {type === 'image' && (
            <motion.img
              key={currentFile.id}
              src={currentFile.cdn_url || currentFile.file_path}
              alt={currentFile.alt_text || currentFile.original_filename}
              className="max-w-none transition-transform duration-200 cursor-move"
              style={{
                transform: `scale(${zoom}) translate(${pan.x / zoom}px, ${pan.y / zoom}px)`,
                maxHeight: isFullscreen ? '100vh' : '80vh',
                maxWidth: isFullscreen ? '100vw' : '80vw'
              }}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = '/api/placeholder/800/600';
              }}
            />
          )}

          {/* الفيديو */}
          {type === 'video' && (
            <motion.video
              key={currentFile.id}
              src={currentFile.cdn_url || currentFile.file_path}
              className="max-w-none max-h-full"
              style={{
                maxHeight: isFullscreen ? '100vh' : '80vh',
                maxWidth: isFullscreen ? '100vw' : '80vw'
              }}
              autoPlay={autoPlay}
              loop={loop}
              muted={isMuted}
              playsInline
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              onError={(e) => {
                console.error('خطأ في تحميل الفيديو:', e);
              }}
            />
          )}

          {/* ملف صوتي */}
          {type === 'audio' && (
            <motion.div
              key={currentFile.id}
              className="flex flex-col items-center justify-center text-white"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <div className="text-8xl mb-8">🎵</div>
              <h3 className="text-2xl font-semibold mb-4">
                {currentFile.original_filename}
              </h3>
              <audio
                src={currentFile.cdn_url || currentFile.file_path}
                controls
                autoPlay={autoPlay}
                loop={loop}
                className="w-full max-w-md"
                onError={(e) => {
                  console.error('خطأ في تحميل الملف الصوتي:', e);
                }}
              />
            </motion.div>
          )}

          {/* زر التشغيل للفيديو */}
          {type === 'video' && (
            <div className="absolute inset-0 flex items-center justify-center">
              <button
                onClick={togglePlay}
                className="bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full p-4 transition-all duration-200"
              >
                {isPlaying ? (
                  <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            </div>
          )}
        </div>

        {/* شريط الأدوات العلوي */}
        {showControls && (
          <motion.div
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/50 to-transparent"
          >
            <div className="flex items-center justify-between text-white">
              {/* معلومات الملف */}
              <div className="flex-1">
                <h3 className="text-lg font-semibold truncate">
                  {currentFile.original_filename}
                </h3>
                <p className="text-sm text-gray-300">
                  {currentIndex + 1} من {viewerFiles.length}
                </p>
              </div>

              {/* أزرار التحكم */}
              <div className="flex items-center space-x-2">
                {/* المعلومات */}
                <button
                  onClick={() => setShowMetadata(!showMetadata)}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors"
                  title="معلومات الملف"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>

                {/* تكبير */}
                <button
                  onClick={handleZoomIn}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors"
                  title="تكبير (+)"
                >
                  <MagnifyingGlassPlusIcon className="w-5 h-5" />
                </button>

                <button
                  onClick={handleZoomOut}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors"
                  title="تصغير (-)"
                >
                  <MagnifyingGlassMinusIcon className="w-5 h-5" />
                </button>

                <button
                  onClick={handleZoomReset}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors"
                  title="إعادة تعيين (0)"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>

                {/* ملء الشاشة */}
                <button
                  onClick={toggleFullscreen}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors"
                  title="ملء الشاشة (F)"
                >
                  {isFullscreen ? (
                    <ArrowsPointingInIcon className="w-5 h-5" />
                  ) : (
                    <ArrowsPointingOutIcon className="w-5 h-5" />
                  )}
                </button>

                {/* صوت */}
                {type === 'video' && (
                  <button
                    onClick={toggleMute}
                    className="p-2 hover:bg-white/20 rounded-full transition-colors"
                    title="كتم الصوت (M)"
                  >
                    {isMuted ? (
                      <SpeakerXMarkIcon className="w-5 h-5" />
                    ) : (
                      <SpeakerWaveIcon className="w-5 h-5" />
                    )}
                  </button>
                )}

                {/* تحميل */}
                <button
                  onClick={handleDownload}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors"
                  title="تحميل"
                >
                  <ArrowDownTrayIcon className="w-5 h-5" />
                </button>

                {/* مشاركة */}
                <button
                  onClick={handleShare}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors"
                  title="مشاركة"
                >
                  <ShareIcon className="w-5 h-5" />
                </button>

                {/* تعديل */}
                {onEdit && (
                  <button
                    onClick={() => onEdit(currentFile)}
                    className="p-2 hover:bg-white/20 rounded-full transition-colors"
                    title="تعديل"
                  >
                    <PencilIcon className="w-5 h-5" />
                  </button>
                )}

                {/* حذف */}
                {onDelete && (
                  <button
                    onClick={() => onDelete(currentFile)}
                    className="p-2 hover:bg-red-500/50 rounded-full transition-colors"
                    title="حذف"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                )}

                {/* إغلاق */}
                <button
                  onClick={handleClose}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors"
                  title="إغلاق (Esc)"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* أزرار التنقل */}
        {viewerFiles.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 disabled:bg-black/20 disabled:cursor-not-allowed text-white p-3 rounded-full transition-all duration-200"
              title="السابق (←)"
            >
              <ChevronLeftIcon className="w-6 h-6" />
            </button>

            <button
              onClick={handleNext}
              disabled={currentIndex === viewerFiles.length - 1}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 disabled:bg-black/20 disabled:cursor-not-allowed text-white p-3 rounded-full transition-all duration-200"
              title="التالي (→)"
            >
              <ChevronRightIcon className="w-6 h-6" />
            </button>
          </>
        )}

        {/* شريط التقدم */}
        {viewerFiles.length > 1 && (
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
            <div className="flex space-x-2">
              {viewerFiles.map((_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    // يمكن إضافة منطق للانتقال للملف المحدد
                  }}
                  className={clsx(
                    "w-2 h-2 rounded-full transition-all duration-200",
                    index === currentIndex
                      ? "bg-white scale-125"
                      : "bg-white/50 hover:bg-white/70"
                  )}
                />
              ))}
            </div>
          </div>
        )}

        {/* معلومات الملف */}
        <AnimatePresence>
          {showMetadata && (
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent text-white"
            >
              <div className="max-w-md mx-auto">
                <h4 className="text-lg font-semibold mb-2">
                  {currentFile.original_filename}
                </h4>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-300">النوع:</span>
                    <span className="ml-2">{currentFile.file_type}</span>
                  </div>
                  <div>
                    <span className="text-gray-300">الحجم:</span>
                    <span className="ml-2">
                      {(currentFile.file_size / (1024 * 1024)).toFixed(2)} MB
                    </span>
                  </div>
                  {currentFile.width && (
                    <div>
                      <span className="text-gray-300">العرض:</span>
                      <span className="ml-2">{currentFile.width}px</span>
                    </div>
                  )}
                  {currentFile.height && (
                    <div>
                      <span className="text-gray-300">الارتفاع:</span>
                      <span className="ml-2">{currentFile.height}px</span>
                    </div>
                  )}
                  <div>
                    <span className="text-gray-300">تاريخ الرفع:</span>
                    <span className="ml-2">
                      {new Date(currentFile.created_at).toLocaleDateString('ar')}
                    </span>
                  </div>
                </div>

                {currentFile.alt_text && (
                  <div className="mt-3">
                    <span className="text-gray-300">الوصف:</span>
                    <p className="mt-1 text-sm">{currentFile.alt_text}</p>
                  </div>
                )}

                {currentFile.tags && currentFile.tags.length > 0 && (
                  <div className="mt-3">
                    <span className="text-gray-300">العلامات:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {currentFile.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="bg-white/20 px-2 py-1 rounded text-xs"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
};

export default MediaViewer;