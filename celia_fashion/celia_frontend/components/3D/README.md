# مكونات العرض ثلاثي الأبعاد - 3D Components

مكونات React متقدمة لعرض المحتوى بطرق تفاعلية ثلاثية الأبعاد مع تأثيرات بصرية مذهلة.

## المكونات المتاحة - Available Components

### 1. Product3DViewer
عرض المنتجات بطريقة ثلاثية الأبعاد مع إمكانية الدوران والتكبير والتصغير.

#### الخصائص:
- `productId?: string` - معرف المنتج (اختياري)
- `productImages: string[]` - مصفوفة صور المنتج
- `productName: string` - اسم المنتج
- `productPrice: string` - سعر المنتج
- `productDescription?: string` - وصف المنتج (اختياري)
- `autoRotate?: boolean` - تدوير تلقائي (افتراضي: true)
- `className?: string` - فئات CSS إضافية

#### المميزات:
- 🎮 تحكم تفاعلي بالحركة
- 🔄 تدوير تلقائي قابل للإيقاف
- 🔍 تكبير وتصغير
- ✨ تأثيرات بصرية متقدمة
- 📱 تصميم متجاوب

#### مثال للاستخدام:
```tsx
import { Product3DViewer } from '@/components/3D';

<Product3DViewer
  productId="prod_123"
  productImages={["img1.jpg", "img2.jpg", "img3.jpg"]}
  productName="فستان أنيق"
  productPrice="299 ريال"
  productDescription="فستان رائع للمناسبات الخاصة"
  autoRotate={true}
/>
```

---

### 2. Article3DViewer
عرض المقالات في شكل كتاب ثلاثي الأبعاد مع تقليب الصفحات.

#### الخصائص:
- `articleId?: string` - معرف المقال (اختياري)
- `articleTitle: string` - عنوان المقال
- `articleContent: string` - محتوى المقال
- `articleImages: string[]` - صور المقال
- `authorName: string` - اسم الكاتب
- `publishDate: string` - تاريخ النشر
- `readingTime?: string` - وقت القراءة (اختياري)
- `category?: string` - تصنيف المقال (اختياري)
- `className?: string` - فئات CSS إضافية

#### المميزات:
- 📖 تقليب الصفحات بتأثيرات 3D
- 🖼️ معرض صور مدمج
- ⏱️ مؤشر تقدم القراءة
- 🔖 إمكانية الحفظ والمشاركة
- 📱 تصميم متجاوب

#### مثال للاستخدام:
```tsx
import { Article3DViewer } from '@/components/3D';

<Article3DViewer
  articleId="article_456"
  articleTitle="موضة الربيع 2024"
  articleContent="محتوى المقال هنا..."
  articleImages={["gallery1.jpg", "gallery2.jpg"]}
  authorName="سارة أحمد"
  publishDate="2024-03-15"
  readingTime="5 دقائق"
  category="موضة"
/>
```

---

### 3. VirtualShowroom
معرض افتراضي ثلاثي الأبعاد لعرض منتجات متعددة.

#### الخصائص:
- `products: Product[]` - قائمة المنتجات
- `showroomTitle: string` - عنوان المعرض
- `showroomSubtitle?: string` - عنوان فرعي (اختياري)
- `autoRotate?: boolean` - تدوير تلقائي (افتراضي: true)
- `className?: string` - فئات CSS إضافية

#### نوع البيانات Product:
```typescript
interface Product {
  id: string;
  name: string;
  price: string;
  image: string;
  category: string;
  description?: string;
  isFeatured?: boolean;
}
```

#### المميزات:
- 🏪 معرض افتراضي تفاعلي
- 🎛️ تحكم في العرض بالكاميرا
- 🏷️ تصفية حسب الفئات
- 💫 جسيمات متحركة
- 📋 عرض تفاصيل المنتج
- ⭐ منتجات مميزة

#### مثال للاستخدام:
```tsx
import { VirtualShowroom } from '@/components/3D';

const products = [
  {
    id: "prod_1",
    name: "فستان أحمر",
    price: "199 ريال",
    image: "red-dress.jpg",
    category: "فساتين",
    description: "فستان أحمر أنيق للمناسبات",
    isFeatured: true
  },
  {
    id: "prod_2",
    name: "قميص أبيض",
    price: "149 ريال",
    image: "white-shirt.jpg",
    category: "قمصان",
    description: "قميص أبيض كلاسيكي"
  }
];

<VirtualShowroom
  products={products}
  showroomTitle="مجموعة الربيع الجديدة"
  showroomSubtitle="اكتشف أحدث التصاميم والأنماط"
  autoRotate={true}
/>
```

---

## التثبيت والإعداد - Installation & Setup

### 1. تثبيت التبعيات المطلوبة:
```bash
npm install framer-motion
```

### 2. إضافة الخطوط العربية:
```css
/* في ملف CSS الرئيسي */
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700&display=swap');

body {
  font-family: 'Cairo', sans-serif;
}
```

### 3. إعداد Tailwind CSS:
```javascript
// tailwind.config.js
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'cairo': ['Cairo', 'sans-serif'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(139, 92, 246, 0.5)' },
          '100%': { boxShadow: '0 0 20px rgba(139, 92, 246, 0.8)' },
        }
      }
    },
  },
  plugins: [],
}
```

---

## التأثيرات البصرية - Visual Effects

### تأثيرات CSS 3D:
- `perspective` - منظور ثلاثي الأبعاد
- `transform-style: preserve-3d` - الحفاظ على العمق
- `rotateY`, `rotateX` - دوران المحاور
- `translateZ` - عمق التأثير

### الرسوم المتحركة:
- `Framer Motion` للتحكم في الرسوم المتحركة
- تأثيرات الانتقال السلس
- تفاعلات التحويم والنقر
- تأثيرات الجسيمات المتحركة

### التفاعلات المتقدمة:
- تحكم بالماوس
- تدوير تلقائي
- تكبير وتصغير
- تقليب الصفحات

---

## ملاحظات مهمة - Important Notes

### متطلبات الأداء:
- استخدم صور محسنة للويب (WebP, PNG)
- تجنب تحميل أكثر من 10 صور في المرة الواحدة
- استخدم lazy loading للصور الكبيرة

### التخصيص:
- يمكن تخصيص الألوان عبر CSS Variables
- يمكن تعديل أبعاد المكونات
- يمكن إضافة تأثيرات إضافية

### المتصفح المدعوم:
- Chrome/Edge 36+
- Firefox 16+
- Safari 9+
- متطلبات CSS3 3D Transforms

---

## المساعدة - Support

إذا واجهت أي مشاكل:
1. تأكد من تثبيت جميع التبعيات
2. تحقق من إعدادات CSS
3. راجع Console للأخطاء
4. تأكد من دعم المتصفح للمميزات المطلوبة

---

**تم إنشاء هذه المكونات بواسطة فريق تطوير سيليا للموضة** ✨