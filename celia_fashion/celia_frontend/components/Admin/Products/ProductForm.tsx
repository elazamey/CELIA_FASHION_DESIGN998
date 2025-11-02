import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Product, ProductCreate, ProductUpdate, Category } from '../../../types';
import { 
  PhotoIcon, 
  XMarkIcon, 
  TrashIcon, 
  PlusIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/react/24/outline';

interface ProductFormProps {
  product?: Product;
  categories: Category[];
  onSubmit: (productData: ProductCreate | ProductUpdate) => Promise<void>;
  loading?: boolean;
}

interface ProductVariant {
  id: string;
  name: string;
  values: string[];
}

interface ImageUpload {
  file: File;
  preview: string;
  id: string;
}

const ProductForm: React.FC<ProductFormProps> = ({ 
  product, 
  categories, 
  onSubmit, 
  loading = false 
}) => {
  const router = useRouter();
  const isEditing = !!product;
  
  // حالة النموذج
  const [formData, setFormData] = useState<ProductCreate | ProductUpdate>({
    name: '',
    slug: '',
    description: '',
    short_description: '',
    price: 0,
    compare_at_price: undefined,
    currency: 'SAR',
    sku: '',
    quantity: 0,
    min_stock_level: 5,
    brand: '',
    color: '',
    size: '',
    material: '',
    weight: undefined,
    main_image: '',
    gallery_images: [],
    is_active: false,
    is_featured: false,
    category_ids: []
  });

  // حالة رفع الصور
  const [mainImage, setMainImage] = useState<ImageUpload | null>(null);
  const [galleryImages, setGalleryImages] = useState<ImageUpload[]>([]);
  const [dragActive, setDragActive] = useState(false);

  // حالة المتغيرات
  const [variants, setVariants] = useState<ProductVariant[]>([
    { id: '1', name: 'الحجم', values: [] },
    { id: '2', name: 'اللون', values: [] }
  ]);

  // حالة SEO
  const [seoData, setSeoData] = useState({
    meta_title: '',
    meta_description: '',
    keywords: []
  });

  // حالة النشر
  const [saveAsDraft, setSaveAsDraft] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // التحقق من صحة البيانات
  const [errors, setErrors] = useState<Record<string, string>>({});

  // تهيئة البيانات عند التعديل
  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        slug: product.slug,
        description: product.description,
        short_description: product.short_description || '',
        price: product.price,
        compare_at_price: product.compare_at_price,
        currency: product.currency,
        sku: product.sku,
        quantity: product.quantity,
        min_stock_level: product.min_stock_level,
        brand: product.brand || '',
        color: product.color || '',
        size: product.size || '',
        material: product.material || '',
        weight: product.weight,
        main_image: product.main_image,
        gallery_images: product.gallery_images || [],
        is_active: product.is_active,
        is_featured: product.is_featured,
        category_ids: product.categories?.map(cat => cat.id) || []
      });

      setSeoData({
        meta_title: product.meta_title || '',
        meta_description: product.meta_description || '',
        keywords: []
      });

      if (product.main_image) {
        setMainImage({
          file: null as any,
          preview: product.main_image,
          id: 'main'
        });
      }

      if (product.gallery_images && product.gallery_images.length > 0) {
        const gallery = product.gallery_images.map((url, index) => ({
          file: null as any,
          preview: url,
          id: `gallery-${index}`
        }));
        setGalleryImages(gallery);
      }
    }
  }, [product]);

  // معالجة تغيير المدخلات
  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // إزالة الخطأ عند التعديل
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }

    // إنشاء slug تلقائي
    if (field === 'name' && !isEditing) {
      const slug = value.toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setFormData(prev => ({ ...prev, slug }));
    }
  };

  // معالجة تغيير الفئات
  const handleCategoryChange = (categoryId: number, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      category_ids: checked
        ? [...(prev.category_ids || []), categoryId]
        : (prev.category_ids || []).filter(id => id !== categoryId)
    }));
  };

  // معالجة رفع الصورة الرئيسية
  const handleMainImageUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    const file = files[0];
    const preview = URL.createObjectURL(file);
    
    setMainImage({
      file,
      preview,
      id: 'main'
    });
  };

  // معالجة رفع الصور المتعددة
  const handleGalleryUpload = (files: FileList | null) => {
    if (!files) return;
    
    Array.from(files).forEach(file => {
      const preview = URL.createObjectURL(file);
      const id = `gallery-${Date.now()}-${Math.random()}`;
      
      setGalleryImages(prev => [...prev, {
        file,
        preview,
        id
      }]);
    });
  };

  // معالجة السحب والإفلات
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent, type: 'main' | 'gallery') => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = e.dataTransfer.files;
    if (type === 'main') {
      handleMainImageUpload(files);
    } else {
      handleGalleryUpload(files);
    }
  };

  // حذف صورة
  const removeImage = (id: string) => {
    if (id === 'main') {
      setMainImage(null);
      setFormData(prev => ({ ...prev, main_image: '' }));
    } else {
      setGalleryImages(prev => prev.filter(img => img.id !== id));
    }
  };

  // إضافة قيمة للمتغير
  const addVariantValue = (variantId: string, value: string) => {
    if (!value.trim()) return;
    
    setVariants(prev => prev.map(variant => 
      variant.id === variantId 
        ? { ...variant, values: [...variant.values, value.trim()] }
        : variant
    ));
  };

  // حذف قيمة من المتغير
  const removeVariantValue = (variantId: string, valueIndex: number) => {
    setVariants(prev => prev.map(variant => 
      variant.id === variantId 
        ? { ...variant, values: variant.values.filter((_, i) => i !== valueIndex) }
        : variant
    ));
  };

  // إضافة كلمة مفتاحية
  const addKeyword = (keyword: string) => {
    if (!keyword.trim() || seoData.keywords.includes(keyword.trim())) return;
    setSeoData(prev => ({
      ...prev,
      keywords: [...prev.keywords, keyword.trim()]
    }));
  };

  // حذف كلمة مفتاحية
  const removeKeyword = (index: number) => {
    setSeoData(prev => ({
      ...prev,
      keywords: prev.keywords.filter((_, i) => i !== index)
    }));
  };

  // التحقق من صحة البيانات
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name?.trim()) newErrors.name = 'اسم المنتج مطلوب';
    if (!formData.slug?.trim()) newErrors.slug = 'الرابط مطلوب';
    if (!formData.description?.trim()) newErrors.description = 'وصف المنتج مطلوب';
    if (formData.price <= 0) newErrors.price = 'السعر يجب أن يكون أكبر من صفر';
    if (!formData.sku?.trim()) newErrors.sku = 'رمز المنتج مطلوب';
    if (formData.quantity < 0) newErrors.quantity = 'الكمية لا يمكن أن تكون سالبة';
    if (!mainImage && !formData.main_image) newErrors.main_image = 'الصورة الرئيسية مطلوبة';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // حفظ النموذج
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      // رفع الصور إذا لزم الأمر
      let mainImageUrl = formData.main_image;
      let galleryUrls = formData.gallery_images;

      if (mainImage?.file) {
        // رفع الصورة الرئيسية
        const mainImageFormData = new FormData();
        mainImageFormData.append('image', mainImage.file);
        const mainUploadRes = await fetch('/api/admin/upload', {
          method: 'POST',
          body: mainImageFormData
        });
        const mainUploadData = await mainUploadRes.json();
        if (mainUploadData.success) {
          mainImageUrl = mainUploadData.data.url;
        }
      }

      if (galleryImages.length > 0) {
        galleryUrls = [];
        for (const img of galleryImages) {
          if (img.file) {
            const formData_img = new FormData();
            formData_img.append('image', img.file);
            const uploadRes = await fetch('/api/admin/upload', {
              method: 'POST',
              body: formData_img
            });
            const uploadData = await uploadRes.json();
            if (uploadData.success) {
              galleryUrls.push(uploadData.data.url);
            }
          } else {
            galleryUrls.push(img.preview);
          }
        }
      }

      const finalData = {
        ...formData,
        main_image: mainImageUrl,
        gallery_images: galleryUrls,
        meta_title: seoData.meta_title,
        meta_description: seoData.meta_description,
        is_active: !saveAsDraft
      };

      await onSubmit(finalData);
      
      if (!isEditing) {
        router.push('/admin/products');
      }
    } catch (error) {
      console.error('خطأ في حفظ المنتج:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* المعلومات الأساسية */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">المعلومات الأساسية</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              اسم المنتج *
            </label>
            <input
              type="text"
              value={formData.name || ''}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.name ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="أدخل اسم المنتج"
            />
            {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الرابط (Slug) *
            </label>
            <input
              type="text"
              value={formData.slug || ''}
              onChange={(e) => handleInputChange('slug', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.slug ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="رابط-المنتج"
            />
            {errors.slug && <p className="text-red-600 text-sm mt-1">{errors.slug}</p>}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الوصف المختصر
            </label>
            <textarea
              value={formData.short_description || ''}
              onChange={(e) => handleInputChange('short_description', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="وصف مختصر للمنتج"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الوصف التفصيلي *
            </label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={6}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.description ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="وصف تفصيلي للمنتج"
            />
            {errors.description && <p className="text-red-600 text-sm mt-1">{errors.description}</p>}
          </div>
        </div>
      </div>

      {/* الأسعار والمخزون */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">الأسعار والمخزون</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              السعر *
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.price || ''}
                onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.price ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="0.00"
              />
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
                {formData.currency || 'SAR'}
              </span>
            </div>
            {errors.price && <p className="text-red-600 text-sm mt-1">{errors.price}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              سعر المقارنة
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.compare_at_price || ''}
                onChange={(e) => handleInputChange('compare_at_price', parseFloat(e.target.value) || undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0.00"
              />
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
                {formData.currency || 'SAR'}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              رمز المنتج (SKU) *
            </label>
            <input
              type="text"
              value={formData.sku || ''}
              onChange={(e) => handleInputChange('sku', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.sku ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="SKU-12345"
            />
            {errors.sku && <p className="text-red-600 text-sm mt-1">{errors.sku}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الكمية *
            </label>
            <input
              type="number"
              min="0"
              value={formData.quantity || ''}
              onChange={(e) => handleInputChange('quantity', parseInt(e.target.value) || 0)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.quantity ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="0"
            />
            {errors.quantity && <p className="text-red-600 text-sm mt-1">{errors.quantity}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الحد الأدنى للمخزون
            </label>
            <input
              type="number"
              min="0"
              value={formData.min_stock_level || ''}
              onChange={(e) => handleInputChange('min_stock_level', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="5"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              العملة
            </label>
            <select
              value={formData.currency || 'SAR'}
              onChange={(e) => handleInputChange('currency', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="SAR">ريال سعودي (SAR)</option>
              <option value="USD">دولار أمريكي (USD)</option>
              <option value="EUR">يورو (EUR)</option>
              <option value="AED">درهم إماراتي (AED)</option>
            </select>
          </div>
        </div>
      </div>

      {/* خصائص المنتج */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">خصائص المنتج</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              العلامة التجارية
            </label>
            <input
              type="text"
              value={formData.brand || ''}
              onChange={(e) => handleInputChange('brand', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="اسم العلامة التجارية"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              اللون
            </label>
            <input
              type="text"
              value={formData.color || ''}
              onChange={(e) => handleInputChange('color', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="اللون الأساسي"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              المقاس
            </label>
            <input
              type="text"
              value={formData.size || ''}
              onChange={(e) => handleInputChange('size', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="المقاس الأساسي"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الخامة
            </label>
            <input
              type="text"
              value={formData.material || ''}
              onChange={(e) => handleInputChange('material', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="خامة المنتج"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الوزن (كغ)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.weight || ''}
              onChange={(e) => handleInputChange('weight', parseFloat(e.target.value) || undefined)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="0.00"
            />
          </div>
        </div>
      </div>

      {/* الصور */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">صور المنتج</h2>
        
        {/* الصورة الرئيسية */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            الصورة الرئيسية *
          </label>
          <div
            className={`relative border-2 border-dashed rounded-lg p-6 text-center ${
              dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
            } ${errors.main_image ? 'border-red-300' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={(e) => handleDrop(e, 'main')}
          >
            {mainImage ? (
              <div className="relative inline-block">
                <Image
                  src={mainImage.preview}
                  alt="الصورة الرئيسية"
                  width={200}
                  height={200}
                  className="max-w-full h-48 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => removeImage('main')}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div>
                <PhotoIcon className="mx-auto h-12 w-12 text-gray-400" />
                <div className="mt-4">
                  <label htmlFor="main-image-upload" className="cursor-pointer">
                    <span className="mt-2 block text-sm font-medium text-gray-900">
                      اضغط لرفع الصورة الرئيسية
                    </span>
                    <input
                      id="main-image-upload"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleMainImageUpload(e.target.files)}
                      className="sr-only"
                    />
                  </label>
                  <p className="text-xs text-gray-500">
                    PNG, JPG, GIF up to 10MB
                  </p>
                </div>
              </div>
            )}
          </div>
          {errors.main_image && <p className="text-red-600 text-sm mt-1">{errors.main_image}</p>}
        </div>

        {/* معرض الصور */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            معرض الصور
          </label>
          <div
            className={`relative border-2 border-dashed rounded-lg p-6 text-center ${
              dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={(e) => handleDrop(e, 'gallery')}
          >
            <PhotoIcon className="mx-auto h-12 w-12 text-gray-400" />
            <div className="mt-4">
              <label htmlFor="gallery-upload" className="cursor-pointer">
                <span className="mt-2 block text-sm font-medium text-gray-900">
                  اضغط لإضافة صور
                </span>
                <input
                  id="gallery-upload"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => handleGalleryUpload(e.target.files)}
                  className="sr-only"
                />
              </label>
              <p className="text-xs text-gray-500">
                PNG, JPG, GIF up to 10MB each
              </p>
            </div>
          </div>

          {/* عرض الصور المرفوعة */}
          {galleryImages.length > 0 && (
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
              {galleryImages.map((image) => (
                <div key={image.id} className="relative">
                  <Image
                    src={image.preview}
                    alt="صورة المنتج"
                    width={150}
                    height={150}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(image.id)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  >
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* الفئات */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">الفئات</h2>
        
        <div className="space-y-3">
          {categories.map((category) => (
            <label key={category.id} className="flex items-center">
              <input
                type="checkbox"
                checked={(formData.category_ids || []).includes(category.id)}
                onChange={(e) => handleCategoryChange(category.id, e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="mr-3 text-sm text-gray-900">{category.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* إعدادات SEO */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">إعدادات SEO</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              العنوان الميتا
            </label>
            <input
              type="text"
              value={seoData.meta_title || ''}
              onChange={(e) => setSeoData(prev => ({ ...prev, meta_title: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="عنوان صفحة المنتج"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الوصف الميتا
            </label>
            <textarea
              value={seoData.meta_description || ''}
              onChange={(e) => setSeoData(prev => ({ ...prev, meta_description: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="وصف مختصر لمحركات البحث"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الكلمات المفتاحية
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {seoData.keywords.map((keyword, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                >
                  {keyword}
                  <button
                    type="button"
                    onClick={() => removeKeyword(index)}
                    className="mr-1 text-blue-600 hover:text-blue-800"
                  >
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                </span>
              ))}
            </div>
            <input
              type="text"
              placeholder="أضف كلمة مفتاحية واضغط Enter"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addKeyword(e.currentTarget.value);
                  e.currentTarget.value = '';
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* إعدادات النشر */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">إعدادات النشر</h2>
        
        <div className="space-y-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.is_active || false}
              onChange={(e) => handleInputChange('is_active', e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="mr-3 text-sm text-gray-900">نشر المنتج فوراً</span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.is_featured || false}
              onChange={(e) => handleInputChange('is_featured', e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="mr-3 text-sm text-gray-900">منتج مميز</span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={saveAsDraft}
              onChange={(e) => setSaveAsDraft(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="mr-3 text-sm text-gray-900">حفظ كمسودة</span>
          </label>
        </div>
      </div>

      {/* أزرار الحفظ */}
      <div className="flex justify-end gap-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          إلغاء
        </button>
        
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'جاري الحفظ...' : (isEditing ? 'تحديث المنتج' : 'إنشاء المنتج')}
        </button>
      </div>
    </form>
  );
};

export default ProductForm;