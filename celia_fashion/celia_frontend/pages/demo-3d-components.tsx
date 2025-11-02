import React from 'react';
import { motion } from 'framer-motion';
import { Product3DViewer, Article3DViewer, VirtualShowroom } from '@/components/3D';

const DemoPage: React.FC = () => {
  // Sample product data
  const sampleProduct = {
    productImages: [
      "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=600&fit=crop",
      "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=400&h=600&fit=crop",
      "https://images.unsplash.com/photo-1566479179817-c8f91bb7e6b5?w=400&h=600&fit=crop"
    ],
    productName: "فستان أنيق من التول",
    productPrice: "299 ريال",
    productDescription: "فستان رائع مصنوع من أجود أنواع التول، مناسب للمناسبات الخاصة والسهرات."
  };

  // Sample article data
  const sampleArticle = {
    articleTitle: "أحدث صيحات الموضة الربيعية 2024",
    articleContent: `مع بداية فصل الربيع، تستعد النساء لاستقبال الموضة الجديدة بألوان زاهية وتصاميم مبتكرة.

تتميز هذه الموسم بالألوان الزاهية والمطبوعات النابضة بالحياة. من أهم الألوان الرائجة نجد:
- الوردي الناعم
- الأزرق السماوي  
- الأخضر الزمردي
- الأصفر الشمسي

كما نشهد عودة复古 90s بأسلوب عصري، مع الأكتاف المدورة والكارديجانز المزينة.

أما بالنسبة للإكسسوارات، فتشهد القبعات الكبيرة والأقراط الطويلة عودة قوية.

لا تنسي أن الموضة الشخصية هي الأهم، لذا اختاري ما يناسب شخصيتك وإطلالتك.

من المهم أيضاً الاهتمام بجودة القماش والمواد المستخدمة في التصنيع، حيث تفضل العديد من النساء الأقمشة الطبيعية والعضوية.

مع حلول فصل الربيع، نجد المزيد من التنوع في الاختيارات والأنماط، مما يمنح النساء الفرصة للتعبير عن ذوقهن الشخصي بطرق مختلفة.`,
    articleImages: [
      "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1503341960582-b45751874cf0?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1503342452485-86ff0a8b8a77?w=600&h=400&fit=crop"
    ],
    authorName: "سارة أحمد",
    publishDate: "2024-03-15",
    readingTime: "8 دقائق",
    category: "موضة"
  };

  // Sample products for virtual showroom
  const sampleProducts = [
    {
      id: "prod_1",
      name: "فستان أحمر أنيق",
      price: "199 ريال",
      image: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=600&fit=crop",
      category: "فساتين",
      description: "فستان أحمر رائع للمناسبات الخاصة",
      isFeatured: true
    },
    {
      id: "prod_2", 
      name: "قميص أبيض كلاسيكي",
      price: "149 ريال",
      image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=400&h=600&fit=crop",
      category: "قمصان",
      description: "قميص أبيض كلاسيكي للإطلالات الرسمية"
    },
    {
      id: "prod_3",
      name: "جاكيت جينز عصري", 
      price: "259 ريال",
      image: "https://images.unsplash.com/photo-1566479179817-c8f91bb7e6b5?w=400&h=600&fit=crop",
      category: "جاكيتات",
      description: "جاكيت جينز عصري مناسب لجميع المناسبات"
    },
    {
      id: "prod_4",
      name: "حقيبة يد جلدية",
      price: "399 ريال", 
      image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=600&fit=crop",
      category: "إكسسوارات",
      description: "حقيبة يد مصنوعة من الجلد الطبيعي عالي الجودة",
      isFeatured: true
    },
    {
      id: "prod_5",
      name: "ساعة ذكية رياضية",
      price: "599 ريال",
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=600&fit=crop", 
      category: "إكسسوارات",
      description: "ساعة ذكية مقاومة للماء مع متتبع اللياقة البدنية"
    },
    {
      id: "prod_6",
      name: "نظارات شمس عصرية",
      price: "179 ريال",
      image: "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=400&h=600&fit=crop",
      category: "إكسسوارات", 
      description: "نظارات شمس عصرية بتصميم كلاسيكي محدث"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-8">
      <div className="max-w-7xl mx-auto space-y-16">
        
        {/* Header */}
        <div className="text-center">
          <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400 mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
            عرض المكونات ثلاثية الأبعاد
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            اختبر أحدث تقنيات العرض ثلاثي الأبعاد مع واجهات تفاعلية مذهلة
          </p>
        </div>

        {/* Product3DViewer Demo */}
        <div className="space-y-8">
          <motion.div 
            className="text-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
              عرض المنتج ثلاثي الأبعاد
            </h2>
            <p className="text-gray-300">تفاعل مع المنتج بتأثيرات ثلاثية الأبعاد</p>
          </motion.div>
          
          <Product3DViewer
            productId="demo_product_1"
            productImages={sampleProduct.productImages}
            productName={sampleProduct.productName}
            productPrice={sampleProduct.productPrice}
            productDescription={sampleProduct.productDescription}
            autoRotate={true}
            className="mx-auto max-w-4xl"
          />
        </div>

        {/* Article3DViewer Demo */}
        <div className="space-y-8">
          <motion.div 
            className="text-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h2 className="text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
              عرض المقال التفاعلي
            </h2>
            <p className="text-gray-300">اقرأ المقالات في شكل كتاب ثلاثي الأبعاد</p>
          </motion.div>
          
          <Article3DViewer
            articleId="demo_article_1"
            articleTitle={sampleArticle.articleTitle}
            articleContent={sampleArticle.articleContent}
            articleImages={sampleArticle.articleImages}
            authorName={sampleArticle.authorName}
            publishDate={sampleArticle.publishDate}
            readingTime={sampleArticle.readingTime}
            category={sampleArticle.category}
            className="mx-auto max-w-6xl"
          />
        </div>

        {/* VirtualShowroom Demo */}
        <div className="space-y-8">
          <motion.div 
            className="text-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <h2 className="text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
              المعرض الافتراضي
            </h2>
            <p className="text-gray-300">تصفح المنتجات في معرض ثلاثي الأبعاد تفاعلي</p>
          </motion.div>
          
          <VirtualShowroom
            products={sampleProducts}
            showroomTitle="مجموعة الربيع الجديدة"
            showroomSubtitle="اكتشف أحدث التصاميم والأنماط العصرية"
            autoRotate={true}
            className="mx-auto max-w-7xl"
          />
        </div>

        {/* Instructions */}
        <motion.div 
          className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <h3 className="text-2xl font-bold text-white mb-6" style={{ fontFamily: 'Cairo, sans-serif' }}>
            تعليمات الاستخدام
          </h3>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <div className="bg-purple-500/20 rounded-full w-12 h-12 flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.122 2.122" />
                </svg>
              </div>
              <h4 className="text-lg font-semibold text-white">تفاعل بالحركة</h4>
              <p className="text-gray-300 text-sm">
                حرك الماوس على المكونات لتأثيرات تفاعلية. انقر واسحب للدوران والتكبير.
              </p>
            </div>
            
            <div className="space-y-3">
              <div className="bg-pink-500/20 rounded-full w-12 h-12 flex items-center justify-center">
                <svg className="w-6 h-6 text-pink-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h4 className="text-lg font-semibold text-white">استكشف المحتوى</h4>
              <p className="text-gray-300 text-sm">
                في عارض المقالات، استخدم أزرار التنقل لتقليب الصفحات واستكشاف الصور.
              </p>
            </div>
            
            <div className="space-y-3">
              <div className="bg-indigo-500/20 rounded-full w-12 h-12 flex items-center justify-center">
                <svg className="w-6 h-6 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h4 className="text-lg font-semibold text-white">تصفح المعرض</h4>
              <p className="text-gray-300 text-sm">
                في المعرض الافتراضي، استخدم المرشحات للتنقل بين الفئات واختر المنتجات للعرض.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Technical Info */}
        <motion.div 
          className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 backdrop-blur-lg rounded-3xl p-8 border border-purple-300/20"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <h3 className="text-2xl font-bold text-white mb-6" style={{ fontFamily: 'Cairo, sans-serif' }}>
            المواصفات التقنية
          </h3>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-lg font-semibold text-purple-300 mb-3">التقنيات المستخدمة</h4>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  React 18+ مع TypeScript
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  Framer Motion للرسوم المتحركة
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  CSS3 3D Transforms
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  Tailwind CSS للتصميم
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold text-pink-300 mb-3">المميزات الرئيسية</h4>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  تأثيرات ثلاثية الأبعاد سلسة
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  تصميم متجاوب مع جميع الأجهزة
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  تفاعلات متقدمة بالماوس واللمس
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  تحسينات الأداء والذاكرة
                </li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Footer */}
        <div className="text-center text-gray-400 text-sm">
          <p>تم تطوير هذه المكونات بواسطة فريق تطوير سيليا للموضة • 2024</p>
          <p className="mt-2">جميع الحقوق محفوظة</p>
        </div>
      </div>
    </div>
  );
};

export default DemoPage;