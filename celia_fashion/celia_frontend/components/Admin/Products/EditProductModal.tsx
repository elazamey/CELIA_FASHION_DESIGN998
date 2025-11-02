import React, { useState, useEffect } from 'react';
import { Product, ProductUpdate } from '../../../types';
import { 
  XMarkIcon, 
  PhotoIcon, 
  TagIcon,
  CurrencyDollarIcon,
  CubeIcon
} from '@heroicons/react/24/outline';

interface EditProductModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  onSave: (productId: number, data: ProductUpdate) => Promise<void>;
  loading?: boolean;
}

const EditProductModal: React.FC<EditProductModalProps> = ({
  product,
  isOpen,
  onClose,
  onSave,
  loading = false
}) => {
  const [formData, setFormData] = useState<ProductUpdate>({});
  const [activeTab, setActiveTab] = useState<'basic' | 'price' | 'inventory' | 'status'>('basic');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // تهيئة البيانات عند فتح المودال
  useEffect(() => {
    if (isOpen && product) {
      setFormData({
        name: product.name,
        price: product.price,
        compare_at_price: product.compare_at_price,
        quantity: product.quantity,
        min_stock_level: product.min_stock_level,
        is_active: product.is_active,
        is_featured: product.is_featured,
        description: product.description,
        short_description: product.short_description,
        brand: product.brand,
        color: product.color,
        size: product.size,
        material: product.material,
        weight: product.weight
      });
      setErrors({});
    }
  }, [isOpen, product]);

  // معالجة تغيير المدخلات
  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // إزالة الخطأ عند التعديل
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // التحقق من صحة البيانات
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name?.trim()) newErrors.name = 'اسم المنتج مطلوب';
    if (formData.price !== undefined && formData.price <= 0) newErrors.price = 'السعر يجب أن يكون أكبر من صفر';
    if (formData.quantity !== undefined && formData.quantity < 0) newErrors.quantity = 'الكمية لا يمكن أن تكون سالبة';
    if (formData.min_stock_level !== undefined && formData.min_stock_level < 0) {
      newErrors.min_stock_level = 'الحد الأدنى للمخزون لا يمكن أن يكون سالباً';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // حفظ التعديلات
  const handleSave = async () => {
    if (!validateForm()) return;
    
    try {
      await onSave(product.id, formData);
      onClose();
    } catch (error) {
      console.error('خطأ في حفظ التعديلات:', error);
    }
  };

  // إحصائيات سريعة
  const discountPercentage = formData.compare_at_price && formData.price
    ? Math.round(((formData.compare_at_price - formData.price) / formData.compare_at_price) * 100)
    : 0;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-end justify-center px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div 
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={onClose}
        />

        {/* Modal */}
        <div className="inline-block align-bottom bg-white rounded-lg text-right overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
          {/* Header */}
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                تعديل المنتج: {product.name}
              </h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>

            {/* Product Info */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-4">
                <img
                  src={product.main_image}
                  alt={product.name}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div>
                  <p className="font-medium text-gray-900">SKU: {product.sku}</p>
                  <p className="text-sm text-gray-600">تاريخ الإنشاء: {new Date(product.created_at).toLocaleDateString('ar-SA')}</p>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
              <nav className="flex space-x-8" aria-label="Tabs">
                {[
                  { key: 'basic', label: 'المعلومات الأساسية', icon: TagIcon },
                  { key: 'price', label: 'الأسعار', icon: CurrencyDollarIcon },
                  { key: 'inventory', label: 'المخزون', icon: CubeIcon },
                  { key: 'status', label: 'الحالة', icon: PhotoIcon }
                ].map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key as any)}
                    className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === key
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="space-y-6">
              {activeTab === 'basic' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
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
                      الوصف التفصيلي
                    </label>
                    <textarea
                      value={formData.description || ''}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="وصف تفصيلي للمنتج"
                    />
                  </div>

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
              )}

              {activeTab === 'price' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      السعر الحالي
                    </label>
                    <div className="text-2xl font-bold text-gray-900">
                      {product.price.toFixed(2)} {product.currency}
                    </div>
                  </div>

                  {product.compare_at_price && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        سعر المقارنة
                      </label>
                      <div className="text-xl text-gray-500 line-through">
                        {product.compare_at_price.toFixed(2)} {product.currency}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      السعر الجديد *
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
                        {product.currency}
                      </span>
                    </div>
                    {errors.price && <p className="text-red-600 text-sm mt-1">{errors.price}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      سعر المقارنة الجديد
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
                        {product.currency}
                      </span>
                    </div>
                  </div>

                  {discountPercentage > 0 && formData.compare_at_price && formData.price && (
                    <div className="md:col-span-2">
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <p className="text-green-800">
                          نسبة الخصم الجديدة: <span className="font-bold">{discountPercentage}%</span>
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'inventory' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      الكمية الحالية
                    </label>
                    <div className="text-2xl font-bold text-gray-900">
                      {product.quantity} قطعة
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      الحد الأدنى للمخزون
                    </label>
                    <div className="text-lg text-gray-600">
                      {product.min_stock_level || 5} قطعة
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      الكمية الجديدة *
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
                      الحد الأدنى للمخزون الجديد
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.min_stock_level || ''}
                      onChange={(e) => handleInputChange('min_stock_level', parseInt(e.target.value) || 0)}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        errors.min_stock_level ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="5"
                    />
                    {errors.min_stock_level && <p className="text-red-600 text-sm mt-1">{errors.min_stock_level}</p>}
                  </div>

                  {/* حالة المخزون */}
                  <div className="md:col-span-2">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-2">حالة المخزون</h4>
                      <div className="flex items-center gap-4">
                        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                          product.quantity === 0 
                            ? 'bg-red-100 text-red-800'
                            : product.quantity <= (product.min_stock_level || 5)
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {product.quantity === 0 
                            ? 'نفد المخزون'
                            : product.quantity <= (product.min_stock_level || 5)
                            ? 'مخزون منخفض'
                            : 'متوفر'
                          }
                        </div>
                        <span className="text-sm text-gray-600">
                          الكمية الحالية: {product.quantity} قطعة
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'status' && (
                <div className="space-y-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-3">الحالة الحالية</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">حالة النشر:</span>
                        <span className={`px-2 py-1 rounded text-sm font-medium ${
                          product.is_active 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {product.is_active ? 'نشط' : 'غير نشط'}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">منتج مميز:</span>
                        <span className={`px-2 py-1 rounded text-sm font-medium ${
                          product.is_featured 
                            ? 'bg-blue-100 text-blue-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {product.is_featured ? 'نعم' : 'لا'}
                        </span>
                      </div>
                      
                      {product.published_at && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">تاريخ النشر:</span>
                          <span className="text-sm font-medium">
                            {new Date(product.published_at).toLocaleDateString('ar-SA')}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.is_active ?? product.is_active}
                        onChange={(e) => handleInputChange('is_active', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="mr-3 text-sm text-gray-900">تفعيل المنتج</span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.is_featured ?? product.is_featured}
                        onChange={(e) => handleInputChange('is_featured', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="mr-3 text-sm text-gray-900">إضافة للمميزة</span>
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              onClick={handleSave}
              disabled={loading}
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'جاري الحفظ...' : 'حفظ التعديلات'}
            </button>
            
            <button
              type="button"
              onClick={onClose}
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
            >
              إلغاء
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditProductModal;