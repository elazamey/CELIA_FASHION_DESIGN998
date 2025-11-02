import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';

interface Product3DViewerProps {
  productId?: string;
  productImages: string[];
  productName: string;
  productPrice: string;
  productDescription?: string;
  autoRotate?: boolean;
  className?: string;
}

const Product3DViewer: React.FC<Product3DViewerProps> = ({
  productId,
  productImages,
  productName,
  productPrice,
  productDescription,
  autoRotate = true,
  className = ''
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [rotationY, setRotationY] = useState(0);
  const [rotationX, setRotationX] = useState(0);
  const [zoom, setZoom] = useState(1);

  // Motion values for 3D rotation
  const motionY = useMotionValue(0);
  const motionX = useMotionValue(0);
  
  // Transform values for CSS 3D
  const rotateY = useTransform(motionY, [0, 360], [0, 360]);
  const rotateX = useTransform(motionX, [0, 360], [0, 360]);

  // Auto-rotation effect
  useEffect(() => {
    if (!autoRotate || isHovered) return;

    const interval = setInterval(() => {
      setRotationY(prev => (prev + 2) % 360);
      motionY.set(rotationY);
    }, 50);

    return () => clearInterval(interval);
  }, [autoRotate, isHovered, motionY, rotationY]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const deltaX = e.clientX - centerX;
    const deltaY = e.clientY - centerY;
    
    const newRotationY = (deltaX / rect.width) * 30;
    const newRotationX = -(deltaY / rect.height) * 30;
    
    setRotationY(newRotationX);
    setRotationX(newRotationY);
    
    motionY.set(newRotationX);
    motionX.set(newRotationY);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotationY(0);
    setRotationX(0);
    motionY.set(0);
    motionX.set(0);
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.2, 3));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.2, 0.5));
  };

  const handleImageChange = (index: number) => {
    setCurrentImageIndex(index);
    // Reset rotation when changing images
    setRotationY(0);
    setRotationX(0);
    motionY.set(0);
    motionX.set(0);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % productImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + productImages.length) % productImages.length);
  };

  return (
    <div className={`product-3d-viewer ${className}`}>
      {/* Main 3D Container */}
      <motion.div
        ref={containerRef}
        className="relative w-full h-96 overflow-hidden rounded-2xl bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 cursor-grab active:cursor-grabbing"
        style={{
          perspective: '1000px',
          transformStyle: 'preserve-3d'
        }}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        whileHover={{ scale: 1.05 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        {/* 3D Product Container */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            rotateY,
            rotateX,
            scale: zoom,
            transformStyle: 'preserve-3d'
          }}
          animate={{ 
            rotateY: rotationY,
            rotateX: rotationX,
            scale: zoom
          }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          {/* Product Image with 3D Effect */}
          <motion.div
            className="relative w-64 h-64 rounded-xl overflow-hidden shadow-2xl"
            style={{
              transformStyle: 'preserve-3d',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.2)'
            }}
            whileHover={{ 
              rotateY: 15,
              rotateX: 5,
              z: 50
            }}
          >
            <motion.img
              key={currentImageIndex}
              src={productImages[currentImageIndex]}
              alt={productName}
              className="w-full h-full object-cover"
              initial={{ opacity: 0, rotateY: 90, scale: 0.8 }}
              animate={{ opacity: 1, rotateY: 0, scale: 1 }}
              exit={{ opacity: 0, rotateY: -90, scale: 0.8 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              style={{
                filter: isHovered ? 'brightness(1.1) contrast(1.1)' : 'brightness(1)',
                transform: 'translateZ(30px)'
              }}
            />
            
            {/* Overlay Glow Effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/20"
              initial={{ opacity: 0 }}
              animate={{ opacity: isHovered ? 1 : 0 }}
              transition={{ duration: 0.3 }}
            />
          </motion.div>
        </motion.div>

        {/* Floating Particles Effect */}
        <AnimatePresence>
          {isHovered && (
            <div className="absolute inset-0 pointer-events-none">
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-1 h-1 bg-white rounded-full"
                  initial={{
                    opacity: 0,
                    x: Math.random() * 100 + '%',
                    y: Math.random() * 100 + '%',
                    scale: 0
                  }}
                  animate={{
                    opacity: [0, 1, 0],
                    y: [null, '-20px'],
                    scale: [0, 1, 0],
                    x: [null, `+${Math.random() * 40 - 20}px`]
                  }}
                  transition={{
                    duration: 2,
                    delay: i * 0.1,
                    repeat: Infinity,
                    repeatDelay: 3
                  }}
                />
              ))}
            </div>
          )}
        </AnimatePresence>

        {/* Navigation Arrows */}
        <AnimatePresence>
          {isHovered && (
            <>
              <motion.button
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full p-3 text-white transition-all"
                onClick={(e) => {
                  e.stopPropagation();
                  prevImage();
                }}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </motion.button>
              
              <motion.button
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full p-3 text-white transition-all"
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </motion.button>
            </>
          )}
        </AnimatePresence>

        {/* Zoom Controls */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              className="absolute bottom-4 right-4 flex flex-col gap-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
            >
              <button
                className="bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-lg p-2 text-white transition-all"
                onClick={(e) => {
                  e.stopPropagation();
                  handleZoomIn();
                }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </button>
              <button
                className="bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-lg p-2 text-white transition-all"
                onClick={(e) => {
                  e.stopPropagation();
                  handleZoomOut();
                }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 12H6" />
                </svg>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* View Counter */}
        <motion.div
          className="absolute top-4 left-4 bg-white/10 backdrop-blur-md rounded-lg px-3 py-1 text-white text-sm"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {currentImageIndex + 1} / {productImages.length}
        </motion.div>
      </motion.div>

      {/* Product Info Card */}
      <motion.div
        className="mt-6 p-6 bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 shadow-2xl"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <motion.h3
          className="text-2xl font-bold text-white mb-2"
          style={{ fontFamily: 'Cairo, sans-serif' }}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          {productName}
        </motion.h3>
        
        <motion.p
          className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400 mb-4"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          {productPrice}
        </motion.p>

        {productDescription && (
          <motion.p
            className="text-white/80 leading-relaxed"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            {productDescription}
          </motion.p>
        )}

        {/* Image Thumbnails */}
        <motion.div
          className="flex gap-2 mt-4 justify-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          {productImages.map((image, index) => (
            <motion.button
              key={index}
              className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                index === currentImageIndex 
                  ? 'border-pink-400 ring-2 ring-pink-400/50' 
                  : 'border-white/30 hover:border-white/50'
              }`}
              onClick={() => handleImageChange(index)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <img
                src={image}
                alt={`${productName} ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </motion.button>
          ))}
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          className="flex gap-3 mt-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <motion.button
            className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg"
            whileHover={{ scale: 1.05, boxShadow: "0 10px 20px rgba(0,0,0,0.3)" }}
            whileTap={{ scale: 0.95 }}
          >
            أضف إلى السلة
          </motion.button>
          
          <motion.button
            className="bg-white/20 hover:bg-white/30 text-white font-bold py-3 px-6 rounded-xl transition-all border border-white/30"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Product3DViewer;