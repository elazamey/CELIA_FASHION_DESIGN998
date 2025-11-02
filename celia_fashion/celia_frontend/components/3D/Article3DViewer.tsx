import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';

interface Article3DViewerProps {
  articleId?: string;
  articleTitle: string;
  articleContent: string;
  articleImages: string[];
  authorName: string;
  publishDate: string;
  readingTime?: string;
  category?: string;
  className?: string;
}

const Article3DViewer: React.FC<Article3DViewerProps> = ({
  articleId,
  articleTitle,
  articleContent,
  articleImages,
  authorName,
  publishDate,
  readingTime,
  category,
  className = ''
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const totalPages = Math.ceil(articleContent.length / 500) + (articleImages.length > 0 ? 1 : 0);
  const pages = [];

  // Create pages content
  for (let i = 0; i < totalPages; i++) {
    if (i === totalPages - 1 && articleImages.length > 0) {
      pages.push({ type: 'gallery', content: articleImages });
    } else {
      const start = i * 500;
      const end = Math.min(start + 500, articleContent.length);
      pages.push({ 
        type: 'text', 
        content: articleContent.substring(start, end) 
      });
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    
    setMousePosition({ x, y });
  };

  const nextPage = () => {
    if (currentPage < totalPages - 1 && !isFlipping) {
      setIsFlipping(true);
      setTimeout(() => {
        setCurrentPage(prev => prev + 1);
        setIsFlipping(false);
      }, 300);
    }
  };

  const prevPage = () => {
    if (currentPage > 0 && !isFlipping) {
      setIsFlipping(true);
      setTimeout(() => {
        setCurrentPage(prev => prev - 1);
        setIsFlipping(false);
      }, 300);
    }
  };

  const goToPage = (pageIndex: number) => {
    if (pageIndex !== currentPage && !isFlipping) {
      setIsFlipping(true);
      setTimeout(() => {
        setCurrentPage(pageIndex);
        setIsFlipping(false);
      }, 300);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className={`article-3d-viewer ${className}`}>
      {/* Main 3D Book Container */}
      <motion.div
        ref={containerRef}
        className="relative w-full h-[600px] perspective-1000"
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          perspective: '1500px',
          transformStyle: 'preserve-3d'
        }}
      >
        {/* Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 rounded-3xl" />
        
        {/* 3D Book */}
        <motion.div
          className="relative w-full h-full"
          style={{
            transformStyle: 'preserve-3d',
            rotateY: mousePosition.x * 15,
            rotateX: -mousePosition.y * 10
          }}
          animate={{
            rotateY: mousePosition.x * 15,
            rotateX: -mousePosition.y * 10
          }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          {/* Book Shadow */}
          <motion.div
            className="absolute inset-0 bg-black/20 rounded-3xl blur-xl"
            style={{
              transform: 'translateZ(-50px) translateY(20px)',
              scale: 1.1
            }}
          />

          {/* Book Container */}
          <motion.div
            className="relative w-full h-full bg-gradient-to-br from-amber-50 to-orange-100 rounded-3xl shadow-2xl overflow-hidden"
            style={{
              transformStyle: 'preserve-3d',
              boxShadow: `
                0 25px 50px rgba(0,0,0,0.3),
                inset 0 1px 0 rgba(255,255,255,0.8),
                inset 0 -1px 0 rgba(0,0,0,0.1)
              `
            }}
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            {/* Book Spine */}
            <div className="absolute left-0 top-0 w-16 h-full bg-gradient-to-r from-gray-800 to-gray-700 shadow-inner" />
            
            {/* Page Content */}
            <div className="mr-16 h-full flex flex-col">
              {/* Header */}
              <motion.div
                className="p-6 border-b border-gray-300 bg-gradient-to-r from-white to-gray-50"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {category && (
                      <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                        {category}
                      </span>
                    )}
                    <div className="text-sm text-gray-600">
                      <span className="font-semibold">{authorName}</span>
                      <span className="mx-2">•</span>
                      <span>{formatDate(publishDate)}</span>
                      {readingTime && (
                        <>
                          <span className="mx-2">•</span>
                          <span>{readingTime}</span>
                        </>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-sm text-gray-500">
                    {currentPage + 1} / {totalPages}
                  </div>
                </div>
              </motion.div>

              {/* Main Content Area */}
              <div className="flex-1 p-6 relative overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPage}
                    className="h-full"
                    initial={{ opacity: 0, rotateY: -90 }}
                    animate={{ 
                      opacity: 1, 
                      rotateY: 0,
                      transition: { duration: 0.5, ease: "easeInOut" }
                    }}
                    exit={{ 
                      opacity: 0, 
                      rotateY: 90,
                      transition: { duration: 0.5, ease: "easeInOut" }
                    }}
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    {pages[currentPage]?.type === 'text' ? (
                      <div className="h-full flex flex-col">
                        {currentPage === 0 && (
                          <motion.h1
                            className="text-4xl font-bold text-gray-800 mb-6 leading-tight"
                            style={{ fontFamily: 'Cairo, sans-serif' }}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                          >
                            {articleTitle}
                          </motion.h1>
                        )}
                        
                        <motion.div
                          className="flex-1 text-gray-700 leading-relaxed text-lg"
                          style={{ lineHeight: '1.8' }}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.5 }}
                        >
                          {pages[currentPage].content.split('\n').map((paragraph, index) => (
                            <motion.p
                              key={index}
                              className="mb-4"
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.7 + index * 0.1 }}
                            >
                              {paragraph}
                            </motion.p>
                          ))}
                        </motion.div>
                      </div>
                    ) : (
                      <div className="h-full">
                        <motion.h3
                          className="text-2xl font-bold text-gray-800 mb-6 text-center"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 }}
                        >
                          معرض الصور
                        </motion.h3>
                        
                        <div className="grid grid-cols-2 gap-4 h-4/5">
                          {articleImages.map((image, index) => (
                            <motion.div
                              key={index}
                              className="relative rounded-lg overflow-hidden shadow-lg"
                              initial={{ opacity: 0, scale: 0.8, rotateY: 45 }}
                              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                              transition={{ delay: 0.5 + index * 0.2 }}
                              whileHover={{ scale: 1.05, rotateY: 5 }}
                              style={{ transformStyle: 'preserve-3d' }}
                            >
                              <img
                                src={image}
                                alt={`مقال ${articleTitle} - صورة ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                              <motion.div
                                className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"
                                initial={{ opacity: 0 }}
                                whileHover={{ opacity: 1 }}
                              />
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Navigation Controls */}
              <motion.div
                className="p-4 border-t border-gray-300 bg-gradient-to-r from-white to-gray-50 flex items-center justify-between"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <motion.button
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    currentPage === 0 
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                      : 'bg-purple-100 hover:bg-purple-200 text-purple-700'
                  }`}
                  onClick={prevPage}
                  disabled={currentPage === 0 || isFlipping}
                  whileHover={currentPage > 0 ? { scale: 1.05 } : {}}
                  whileTap={currentPage > 0 ? { scale: 0.95 } : {}}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  السابق
                </motion.button>

                <div className="flex gap-2">
                  {pages.map((_, index) => (
                    <motion.button
                      key={index}
                      className={`w-3 h-3 rounded-full transition-all ${
                        index === currentPage 
                          ? 'bg-purple-500 scale-125' 
                          : 'bg-gray-300 hover:bg-gray-400'
                      }`}
                      onClick={() => goToPage(index)}
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.9 }}
                    />
                  ))}
                </div>

                <motion.button
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    currentPage === totalPages - 1 
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                      : 'bg-purple-100 hover:bg-purple-200 text-purple-700'
                  }`}
                  onClick={nextPage}
                  disabled={currentPage === totalPages - 1 || isFlipping}
                  whileHover={currentPage < totalPages - 1 ? { scale: 1.05 } : {}}
                  whileTap={currentPage < totalPages - 1 ? { scale: 0.95 } : {}}
                >
                  التالي
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </motion.button>
              </motion.div>
            </div>

            {/* 3D Page Flip Effect */}
            <AnimatePresence>
              {isFlipping && (
                <motion.div
                  className="absolute right-0 top-0 w-16 h-full bg-gradient-to-l from-gray-100 to-white shadow-2xl"
                  style={{
                    transformOrigin: 'left center',
                    transformStyle: 'preserve-3d'
                  }}
                  initial={{ rotateY: 0 }}
                  animate={{ rotateY: -180 }}
                  exit={{ rotateY: -180 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                >
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-gray-400 transform rotate-90 text-sm whitespace-nowrap">
                      جاري التحويل...
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* Floating UI Elements */}
        <AnimatePresence>
          {isHovered && (
            <>
              {/* Reading Progress */}
              <motion.div
                className="absolute top-4 left-4 bg-white/20 backdrop-blur-md rounded-lg px-3 py-2 text-white text-sm"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  <span>{Math.round(((currentPage + 1) / totalPages) * 100)}%</span>
                </div>
              </motion.div>

              {/* Bookmark Button */}
              <motion.button
                className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-lg p-2 text-white transition-all"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
              </motion.button>

              {/* Share Button */}
              <motion.button
                className="absolute bottom-4 left-4 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-lg p-2 text-white transition-all"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                </svg>
              </motion.button>
            </>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Social Share Overlay */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Floating particles for article ambiance */}
            {[...Array(15)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-purple-400 rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  y: [0, -30, 0],
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0]
                }}
                transition={{
                  duration: 3,
                  delay: i * 0.2,
                  repeat: Infinity,
                  repeatDelay: 5
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Article3DViewer;