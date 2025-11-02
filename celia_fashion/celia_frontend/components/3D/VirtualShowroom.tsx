import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';

interface Product {
  id: string;
  name: string;
  price: string;
  image: string;
  category: string;
  description?: string;
  isFeatured?: boolean;
}

interface VirtualShowroomProps {
  products: Product[];
  showroomTitle: string;
  showroomSubtitle?: string;
  autoRotate?: boolean;
  className?: string;
}

const VirtualShowroom: React.FC<VirtualShowroomProps> = ({
  products,
  showroomTitle,
  showroomSubtitle,
  autoRotate = true,
  className = ''
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isHoveringProduct, setIsHoveringProduct] = useState<string | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [cameraRotation, setCameraRotation] = useState(0);
  const [cameraZoom, setCameraZoom] = useState(1);

  const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))];
  const filteredProducts = selectedCategory === 'all' 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  // Auto camera rotation
  useEffect(() => {
    if (!autoRotate) return;
    
    const interval = setInterval(() => {
      setCameraRotation(prev => (prev + 1) % 360);
    }, 100);

    return () => clearInterval(interval);
  }, [autoRotate]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    
    setMousePosition({ x, y });
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
  };

  const handleCloseModal = () => {
    setSelectedProduct(null);
  };

  // 3D positioning for products in showroom
  const getProductPosition = (index: number) => {
    const angle = (index / filteredProducts.length) * 360 + cameraRotation;
    const radius = 150;
    const x = Math.cos((angle * Math.PI) / 180) * radius;
    const z = Math.sin((angle * Math.PI) / 180) * radius;
    const y = Math.sin(index * 0.5) * 20; // Slight height variation

    return { x, y, z, angle };
  };

  // Camera movement effect
  const cameraTransform = {
    rotateY: cameraRotation,
    scale: cameraZoom,
    x: mousePosition.x * 20,
    y: mousePosition.y * 15
  };

  return (
    <div className={`virtual-showroom ${className}`}>
      {/* Header */}
      <motion.div
        className="text-center mb-8"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <motion.h2
          className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 mb-4"
          style={{ fontFamily: 'Cairo, sans-serif' }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          {showroomTitle}
        </motion.h2>
        
        {showroomSubtitle && (
          <motion.p
            className="text-xl text-gray-300 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            {showroomSubtitle}
          </motion.p>
        )}
      </motion.div>

      {/* Category Filter */}
      <motion.div
        className="flex justify-center mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-2 border border-white/20">
          <div className="flex gap-2">
            {categories.map((category) => (
              <motion.button
                key={category}
                className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                }`}
                onClick={() => setSelectedCategory(category)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {category === 'all' ? 'الكل' : category}
              </motion.button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* 3D Showroom */}
      <motion.div
        ref={containerRef}
        className="relative w-full h-[700px] perspective-1500 overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900"
        onMouseMove={handleMouseMove}
        style={{
          perspective: '2000px',
          transformStyle: 'preserve-3d'
        }}
      >
        {/* Floor Grid */}
        <motion.div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
            transform: 'translateY(100px) rotateX(90deg)',
            transformOrigin: 'center'
          }}
        />

        {/* Main Showroom Container */}
        <motion.div
          className="relative w-full h-full"
          style={{
            transformStyle: 'preserve-3d',
            ...cameraTransform
          }}
          animate={cameraTransform}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          {/* Products Display */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              className="relative"
              style={{
                transformStyle: 'preserve-3d',
                transform: 'translateZ(0px)'
              }}
            >
              {filteredProducts.map((product, index) => {
                const position = getProductPosition(index);
                const isHovered = isHoveringProduct === product.id;

                return (
                  <motion.div
                    key={product.id}
                    className="absolute cursor-pointer"
                    style={{
                      transform: `
                        translateX(${position.x}px) 
                        translateY(${position.y}px) 
                        translateZ(${position.z}px)
                      `,
                      transformStyle: 'preserve-3d'
                    }}
                    initial={{ opacity: 0, scale: 0, rotateY: -180 }}
                    animate={{ 
                      opacity: 1, 
                      scale: isHovered ? 1.2 : 1,
                      rotateY: isHovered ? 0 : position.angle
                    }}
                    transition={{ 
                      delay: index * 0.1,
                      type: "spring", 
                      stiffness: 300, 
                      damping: 30 
                    }}
                    onHoverStart={() => setIsHoveringProduct(product.id)}
                    onHoverEnd={() => setIsHoveringProduct(null)}
                    onClick={() => handleProductClick(product)}
                    whileHover={{ 
                      scale: 1.2,
                      z: 50,
                      rotateY: 0
                    }}
                  >
                    {/* Product Card */}
                    <motion.div
                      className="relative w-32 h-40 bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 overflow-hidden"
                      style={{
                        transformStyle: 'preserve-3d',
                        boxShadow: isHovered 
                          ? '0 20px 40px rgba(0,0,0,0.3), 0 0 20px rgba(139, 92, 246, 0.5)'
                          : '0 10px 20px rgba(0,0,0,0.2)'
                      }}
                      animate={{
                        y: Math.sin(Date.now() * 0.001 + index) * 5
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 3,
                        ease: "easeInOut"
                      }}
                    >
                      {/* Product Image */}
                      <motion.img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-24 object-cover"
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.3 }}
                      />

                      {/* Product Info */}
                      <div className="p-3">
                        <motion.h3
                          className="text-white font-semibold text-sm mb-1 truncate"
                          style={{ fontFamily: 'Cairo, sans-serif' }}
                        >
                          {product.name}
                        </motion.h3>
                        
                        <motion.p
                          className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400 font-bold text-sm"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.5 }}
                        >
                          {product.price}
                        </motion.p>

                        {/* Category Badge */}
                        <div className="mt-2">
                          <span className="bg-white/20 text-white text-xs px-2 py-1 rounded-full">
                            {product.category}
                          </span>
                        </div>
                      </div>

                      {/* Hover Effect Glow */}
                      <AnimatePresence>
                        {isHovered && (
                          <motion.div
                            className="absolute inset-0 bg-gradient-to-tr from-purple-500/20 to-pink-500/20 rounded-2xl"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                          />
                        )}
                      </AnimatePresence>

                      {/* Featured Badge */}
                      {product.isFeatured && (
                        <motion.div
                          className="absolute top-2 right-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs px-2 py-1 rounded-full font-bold"
                          initial={{ scale: 0, rotate: -45 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ delay: 0.2 + index * 0.1 }}
                        >
                          مميز
                        </motion.div>
                      )}
                    </motion.div>

                    {/* Product Title Tooltip */}
                    <AnimatePresence>
                      {isHovered && (
                        <motion.div
                          className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-black/80 backdrop-blur-lg text-white px-3 py-1 rounded-lg text-sm whitespace-nowrap"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          style={{ transformStyle: 'preserve-3d' }}
                        >
                          {product.name}
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-black/80" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          {/* Center Spotlight */}
          <motion.div
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-radial from-white/10 to-transparent rounded-full blur-xl"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.6, 0.3]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />

          {/* Floating Particles */}
          <AnimatePresence>
            {[...Array(30)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-white rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  y: [0, -50, 0],
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0]
                }}
                transition={{
                  duration: 4 + Math.random() * 2,
                  delay: i * 0.2,
                  repeat: Infinity,
                  repeatDelay: 3
                }}
              />
            ))}
          </AnimatePresence>

          {/* Navigation Controls */}
          <AnimatePresence>
            {isHoveringProduct && (
              <motion.div
                className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex items-center gap-4 bg-white/10 backdrop-blur-lg rounded-2xl px-6 py-3 border border-white/20"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
              >
                <motion.button
                  className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold transition-all"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  عرض التفاصيل
                </motion.button>
                <motion.button
                  className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg font-semibold transition-all border border-white/30"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  إضافة للسلة
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Camera Controls */}
        <motion.div
          className="absolute top-6 right-6 flex flex-col gap-2"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1 }}
        >
          <motion.button
            className="bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-lg p-2 text-white transition-all"
            onClick={() => setCameraZoom(prev => Math.min(prev + 0.2, 2))}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </motion.button>
          <motion.button
            className="bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-lg p-2 text-white transition-all"
            onClick={() => setCameraZoom(prev => Math.max(prev - 0.2, 0.5))}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </motion.button>
        </motion.div>

        {/* Rotation Indicator */}
        <motion.div
          className="absolute bottom-6 left-6 bg-white/10 backdrop-blur-md rounded-lg px-3 py-2 text-white text-sm flex items-center gap-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
        >
          <motion.div
            className="w-2 h-2 bg-green-400 rounded-full"
            animate={{ scale: [1, 1.5, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          {autoRotate ? 'دوران تلقائي' : 'يدوي'}
        </motion.div>
      </motion.div>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseModal}
          >
            <motion.div
              className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 max-w-2xl w-full border border-white/20"
              initial={{ scale: 0.8, opacity: 0, rotateY: -90 }}
              animate={{ scale: 1, opacity: 1, rotateY: 0 }}
              exit={{ scale: 0.8, opacity: 0, rotateY: 90 }}
              onClick={(e) => e.stopPropagation()}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="flex justify-between items-start mb-6">
                <h3 className="text-3xl font-bold text-white" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  {selectedProduct.name}
                </h3>
                <motion.button
                  className="text-white/60 hover:text-white text-2xl"
                  onClick={handleCloseModal}
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                >
                  ×
                </motion.button>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <motion.img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="w-full h-64 object-cover rounded-2xl"
                  initial={{ opacity: 0, rotateY: -45 }}
                  animate={{ opacity: 1, rotateY: 0 }}
                  transition={{ delay: 0.2 }}
                />
                <div>
                  <motion.p
                    className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400 mb-4"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    {selectedProduct.price}
                  </motion.p>
                  
                  <motion.p
                    className="text-white/80 leading-relaxed mb-6"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    {selectedProduct.description || 'وصف غير متوفر'}
                  </motion.p>

                  <div className="flex gap-3">
                    <motion.button
                      className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-3 px-6 rounded-xl transition-all"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      إضافة للسلة
                    </motion.button>
                    <motion.button
                      className="bg-white/20 hover:bg-white/30 text-white font-bold py-3 px-6 rounded-xl transition-all border border-white/30"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      المفضلة
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VirtualShowroom;