/**
 * ArticleForm - محرر المقال الشامل
 * يحتوي على محرر نصوص غني، إدارة الصور، إعدادات SEO، ربط المنتجات، جدولة النشر
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  PhotoIcon, 
  LinkIcon, 
  CalendarIcon, 
  TagIcon, 
  EyeIcon,
  SparklesIcon,
  DocumentTextIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import {
  Article,
  ArticleFormData,
  ArticleFormErrors,
  DEFAULT_ARTICLE_FORM,
  CategoryResponse
} from '../../../types/article';
import { useCreateArticle, useUpdateArticle } from '../../../hooks/useArticles';
import { AIArticleTools } from './AIArticleTools';

interface ArticleFormProps {
  article?: Article;
  onSave?: (article: Article) => void;
  onCancel?: () => void;
  isEdit?: boolean;
}

export const ArticleForm: React.FC<ArticleFormProps> = ({
  article,
  onSave,
  onCancel,
  isEdit = false
}) => {
  // State للبيانات
  const [formData, setFormData] = useState<ArticleFormData>(DEFAULT_ARTICLE_FORM);
  const [errors, setErrors] = useState<ArticleFormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'seo' | 'media' | 'products' | 'schedule' | 'ai'>('content');
  const [previewMode, setPreviewMode] = useState(false);
  
  // State للتحكم في المحرر
  const [contentEditor, setContentEditor] = useState<any>(null);
  const [excerptEditor, setExcerptEditor] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Hooks
  const { create, isCreating } = useCreateArticle();
  const { update, isUpdating } = useUpdateArticle();

  // تحميل بيانات المقال عند التعديل
  useEffect(() => {
    if (isEdit && article) {
      setFormData({
        title: article.title || '',
        content: article.content || '',
        excerpt: article.excerpt || '',
        category_id: article.category_id,
        tags: article.tags || [],
        featured_image: article.featured_image || '',
        gallery_images: article.gallery_images || [],
        meta_title: article.meta_title || '',
        meta_description: article.meta_description || '',
        meta_keywords: article.meta_keywords || [],
        is_published: article.is_published || false,
        is_featured: article.is_featured || false,
        status: article.status || 'draft',
      });
    }
  }, [article, isEdit]);

  // معالجة تحديث البيانات
  const updateFormData = (field: keyof ArticleFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // مسح الخطأ عند التعديل
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  // معالجة إضافة/حذف العلامات
  const handleTagsChange = (tags: string[]) => {
    updateFormData('tags', tags);
  };

  const handleMetaKeywordsChange = (keywords: string[]) => {
    updateFormData('meta_keywords', keywords);
  };

  // معالجة رفع الصورة المميزة
  const handleFeaturedImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // هنا يجب رفع الملف إلى الخادم
      // مؤقتاً سنستخدم URL محلي
      const imageUrl = URL.createObjectURL(file);
      updateFormData('featured_image', imageUrl);
    }
  };

  // معالجة رفع صور المعرض
  const handleGalleryImagesUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const imageUrls = files.map(file => URL.createObjectURL(file));
    updateFormData('gallery_images', [...formData.gallery_images, ...imageUrls]);
  };

  // حذف صورة من المعرض
  const removeGalleryImage = (index: number) => {
    const newImages = formData.gallery_images.filter((_, i) => i !== index);
    updateFormData('gallery_images', newImages);
  };

  // التحقق من صحة البيانات
  const validateForm = (): boolean => {
    const newErrors: ArticleFormErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'عنوان المقال مطلوب';
    } else if (formData.title.length > 200) {
      newErrors.title = 'عنوان المقال يجب أن يكون أقل من 200 حرف';
    }

    if (!formData.content.trim()) {
      newErrors.content = 'محتوى المقال مطلوب';
    }

    if (formData.excerpt && formData.excerpt.length > 500) {
      newErrors.excerpt = 'مقتطف المقال يجب أن يكون أقل من 500 حرف';
    }

    if (formData.meta_description && formData.meta_description.length > 160) {
      newErrors.meta_description = 'وصف SEO يجب أن يكون أقل من 160 حرف';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // حفظ المقال
  const handleSave = async (publish: boolean = false) => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    
    try {
      const articleData = {
        ...formData,
        is_published: publish,
        status: publish ? 'published' : 'draft'
      };

      let savedArticle: Article;
      
      if (isEdit && article) {
        savedArticle = await update(article.id, articleData);
      } else {
        savedArticle = await create(articleData);
      }

      if (onSave) {
        onSave(savedArticle);
      }
    } catch (error) {
      console.error('خطأ في حفظ المقال:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Tab configurations
  const tabs = [
    { id: 'content', label: 'المحتوى', icon: DocumentTextIcon },
    { id: 'seo', label: 'SEO', icon: LinkIcon },
    { id: 'media', label: 'الوسائط', icon: PhotoIcon },
    { id: 'products', label: 'المنتجات', icon: TagIcon },
    { id: 'schedule', label: 'الجدولة', icon: CalendarIcon },
    { id: 'ai', label: 'الذكاء الاصطناعي', icon: SparklesIcon },
  ] as const;

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900">
            {isEdit ? 'تعديل المقال' : 'إنشاء مقال جديد'}
          </h1>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setPreviewMode(!previewMode)}
              className="flex items-center px-3 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <EyeIcon className="w-5 h-5 ml-2" />
              {previewMode ? 'تحرير' : 'معاينة'}
            </button>
            
            <button
              onClick={() => handleSave(false)}
              disabled={isLoading || isCreating || isUpdating}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              حفظ كمسودة
            </button>
            
            <button
              onClick={() => handleSave(true)}
              disabled={isLoading || isCreating || isUpdating}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
            >
              {isLoading || isCreating || isUpdating ? 'جاري الحفظ...' : 'نشر'}
            </button>
            
            {onCancel && (
              <button
                onClick={onCancel}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                إلغاء
              </button>
            )}
          </div>
        </div>

        {/* Title and Excerpt */}
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              عنوان المقال *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => updateFormData('title', e.target.value)}
              placeholder="أدخل عنوان المقال..."
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                errors.title ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">{errors.title}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              مقتطف المقال
            </label>
            <textarea
              value={formData.excerpt}
              onChange={(e) => updateFormData('excerpt', e.target.value)}
              placeholder="ملخص قصير للمقال (اختياري)..."
              rows={3}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                errors.excerpt ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.excerpt && (
              <p className="text-red-500 text-sm mt-1">{errors.excerpt}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">
              {formData.excerpt?.length || 0}/500 حرف
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-5 h-5 ml-2" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        
        {/* Content Tab */}
        {activeTab === 'content' && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                محتوى المقال *
              </label>
              {previewMode ? (
                <div className="border border-gray-300 rounded-lg p-4 bg-gray-50 min-h-[400px]">
                  <div dangerouslySetInnerHTML={{ __html: formData.content }} />
                </div>
              ) : (
                <textarea
                  value={formData.content}
                  onChange={(e) => updateFormData('content', e.target.value)}
                  placeholder="اكتب محتوى المقال هنا..."
                  rows={20}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                    errors.content ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
              )}
              {errors.content && (
                <p className="text-red-500 text-sm mt-1">{errors.content}</p>
              )}
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                العلامات (Tags)
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {formData.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 bg-purple-100 text-purple-800 text-sm rounded-full"
                  >
                    {tag}
                    <button
                      onClick={() => {
                        const newTags = formData.tags.filter((_, i) => i !== index);
                        handleTagsChange(newTags);
                      }}
                      className="mr-2 text-purple-600 hover:text-purple-800"
                    >
                      <XMarkIcon className="w-4 h-4" />
                    </button>
                  </span>
                ))}
              </div>
              <input
                type="text"
                placeholder="أضف علامة..."
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                    const newTag = e.currentTarget.value.trim();
                    if (!formData.tags.includes(newTag)) {
                      handleTagsChange([...formData.tags, newTag]);
                    }
                    e.currentTarget.value = '';
                  }
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>
        )}

        {/* SEO Tab */}
        {activeTab === 'seo' && (
          <div className="space-y-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-blue-800 mb-2">
                💡 نصائح SEO
              </h3>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• استخدم الكلمات المفتاحية في العنوان والأوصاف</li>
                <li>• اجعل العنوان بين 50-60 حرف</li>
                <li>• الوصف يجب أن يكون بين 150-160 حرف</li>
              </ul>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                عنوان SEO (Meta Title)
              </label>
              <input
                type="text"
                value={formData.meta_title}
                onChange={(e) => updateFormData('meta_title', e.target.value)}
                placeholder="عنوان مُحسَّن لمحركات البحث..."
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                  errors.meta_title ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              <p className="text-xs text-gray-500 mt-1">
                {formData.meta_title?.length || 0}/60 حرف (مُوصى به: 50-60)
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                وصف SEO (Meta Description)
              </label>
              <textarea
                value={formData.meta_description}
                onChange={(e) => updateFormData('meta_description', e.target.value)}
                placeholder="وصف مُحسَّن لمحركات البحث..."
                rows={4}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                  errors.meta_description ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              <p className="text-xs text-gray-500 mt-1">
                {formData.meta_description?.length || 0}/160 حرف (مُوصى به: 150-160)
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الكلمات المفتاحية (Meta Keywords)
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {formData.meta_keywords.map((keyword, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full"
                  >
                    {keyword}
                    <button
                      onClick={() => {
                        const newKeywords = formData.meta_keywords.filter((_, i) => i !== index);
                        handleMetaKeywordsChange(newKeywords);
                      }}
                      className="mr-2 text-green-600 hover:text-green-800"
                    >
                      <XMarkIcon className="w-4 h-4" />
                    </button>
                  </span>
                ))}
              </div>
              <input
                type="text"
                placeholder="أضف كلمة مفتاحية..."
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                    const newKeyword = e.currentTarget.value.trim();
                    if (!formData.meta_keywords.includes(newKeyword)) {
                      handleMetaKeywordsChange([...formData.meta_keywords, newKeyword]);
                    }
                    e.currentTarget.value = '';
                  }
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div className="flex items-center gap-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.is_featured}
                  onChange={(e) => updateFormData('is_featured', e.target.checked)}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                <span className="mr-2 text-sm text-gray-700">مقال مميز</span>
              </label>
            </div>
          </div>
        )}

        {/* Media Tab */}
        {activeTab === 'media' && (
          <div className="space-y-6">
            {/* Featured Image */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الصورة المميزة
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                {formData.featured_image ? (
                  <div className="relative">
                    <img
                      src={formData.featured_image}
                      alt="الصورة المميزة"
                      className="w-full h-64 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => updateFormData('featured_image', '')}
                      className="absolute top-2 left-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                    >
                      <XMarkIcon className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="text-center">
                    <PhotoIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="mt-4">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                      >
                        اختر الصورة
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      PNG, JPG, GIF حتى 10MB
                    </p>
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFeaturedImageUpload}
                className="hidden"
              />
            </div>

            {/* Gallery Images */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                صور المعرض
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                {formData.gallery_images.map((image, index) => (
                  <div key={index} className="relative">
                    <img
                      src={image}
                      alt={`صورة ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => removeGalleryImage(index)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                    >
                      <XMarkIcon className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              <button
                onClick={() => galleryInputRef.current?.click()}
                className="w-full border-2 border-dashed border-gray-300 rounded-lg p-4 text-gray-600 hover:border-gray-400 hover:text-gray-700"
              >
                <PhotoIcon className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                أضف صور للمعرض
              </button>
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleGalleryImagesUpload}
                className="hidden"
              />
            </div>
          </div>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="text-center py-8 text-gray-500">
              <TagIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p>قريباً: ربط المنتجات بالمقالات</p>
            </div>
          </div>
        )}

        {/* Schedule Tab */}
        {activeTab === 'schedule' && (
          <div className="space-y-6">
            <div className="text-center py-8 text-gray-500">
              <CalendarIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p>قريباً: جدولة النشر</p>
            </div>
          </div>
        )}

        {/* AI Tab */}
        {activeTab === 'ai' && (
          <div className="space-y-6">
            <AIArticleTools
              article={article}
              formData={formData}
              onFormDataUpdate={updateFormData}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ArticleForm;