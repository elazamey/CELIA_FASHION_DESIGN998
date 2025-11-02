import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Palette, Ruler, Package, Eye } from 'lucide-react';

// قائمة المواد المتاحة
const MATERIALS = {
  cotton: { name: 'قطن', basePrice: 50, moq: 100 },
  silk: { name: 'حرير', basePrice: 120, moq: 50 },
  polyester: { name: 'بوليستر', basePrice: 35, moq: 200 },
  wool: { name: 'صوف', basePrice: 80, moq: 75 },
  leather: { name: 'جلد', basePrice: 200, moq: 25 }
};

// قائمة الألوان المتاحة
const COLORS = [
  { id: 'red', name: 'أحمر', hex: '#EF4444' },
  { id: 'blue', name: 'أزرق', hex: '#3B82F6' },
  { id: 'green', name: 'أخضر', hex: '#10B981' },
  { id: 'yellow', name: 'أصفر', hex: '#F59E0B' },
  { id: 'purple', name: 'بنفسجي', hex: '#8B5CF6' },
  { id: 'pink', name: 'وردي', hex: '#EC4899' },
  { id: 'black', name: 'أسود', hex: '#1F2937' },
  { id: 'white', name: 'أبيض', hex: '#F9FAFB' },
  { id: 'gray', name: 'رمادي', hex: '#6B7280' },
  { id: 'brown', name: 'بني', hex: '#92400E' }
];

// الأحجام المتاحة
const SIZE_TYPES = {
  clothing: {
    name: 'ملابس',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    measurements: {
      XS: { chest: 84, length: 62, shoulder: 39 },
      S: { chest: 88, length: 64, shoulder: 40 },
      M: { chest: 92, length: 66, shoulder: 41 },
      L: { chest: 96, length: 68, shoulder: 42 },
      XL: { chest: 100, length: 70, shoulder: 43 },
      XXL: { chest: 104, length: 72, shoulder: 44 }
    }
  },
  footwear: {
    name: 'أحذية',
    sizes: ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45'],
    measurements: {
      '36': { length: 22.5, width: 8.5 },
      '37': { length: 23, width: 8.7 },
      '38': { length: 23.5, width: 8.9 },
      '39': { length: 24, width: 9.1 },
      '40': { length: 24.5, width: 9.3 },
      '41': { length: 25, width: 9.5 },
      '42': { length: 25.5, width: 9.7 },
      '43': { length: 26, width: 9.9 },
      '44': { length: 26.5, width: 10.1 },
      '45': { length: 27, width: 10.3 }
    }
  },
  custom: {
    name: 'مقاسات مخصصة',
    sizes: [],
    measurements: {}
  }
};

const SpecificationBuilder = ({ 
  onSpecificationChange, 
  initialSpecification = null,
  className = "" 
}) => {
  const [specification, setSpecification] = useState(initialSpecification || {
    material: '',
    color: '',
    sizeType: 'clothing',
    sizes: [],
    customMeasurements: {},
    quantity: 1,
    specialRequirements: '',
    quality: 'standard'
  });

  const [livePreview, setLivePreview] = useState({});

  // تحديث المواصفات وتطبيق الحسابات
  const updateSpecification = (field, value) => {
    const updated = { ...specification, [field]: value };
    setSpecification(updated);
    onSpecificationChange?.(updated);
    
    // تحديث المعاينة المباشرة
    updateLivePreview(updated);
  };

  // تحديث المعاينة المباشرة
  const updateLivePreview = (spec) => {
    const material = MATERIALS[spec.material];
    const color = COLORS.find(c => c.id === spec.color);
    const sizeType = SIZE_TYPES[spec.sizeType];

    let price = 0;
    if (material) {
      price = material.basePrice * spec.quantity;
      if (spec.sizes.length > 1) {
        price *= 0.9; // خصم 10% للتنوع في المقاسات
      }
    }

    const preview = {
      material: material?.name || 'غير محدد',
      color: color ? { name: color.name, hex: color.hex } : null,
      sizeType: sizeType?.name || 'غير محدد',
      sizes: spec.sizes,
      quantity: spec.quantity,
      estimatedPrice: price,
      totalSizes: spec.sizes.length
    };

    setLivePreview(preview);
  };

  // إضافة حجم
  const addSize = (size) => {
    if (!specification.sizes.includes(size)) {
      const newSizes = [...specification.sizes, size];
      updateSpecification('sizes', newSizes);
    }
  };

  // إزالة حجم
  const removeSize = (size) => {
    const newSizes = specification.sizes.filter(s => s !== size);
    updateSpecification('sizes', newSizes);
  };

  // إضافة حجم مخصص
  const addCustomSize = () => {
    const sizeName = prompt('اسم المقاس المخصص (مثال: XXL, 48-50):');
    if (sizeName && !specification.sizes.includes(sizeName)) {
      const newSizes = [...specification.sizes, sizeName];
      updateSpecification('sizes', newSizes);
    }
  };

  // تحديث القياسات المخصصة
  const updateCustomMeasurement = (size, field, value) => {
    const newCustomMeasurements = {
      ...specification.customMeasurements,
      [size]: {
        ...specification.customMeasurements[size],
        [field]: parseFloat(value) || 0
      }
    };
    updateSpecification('customMeasurements', newCustomMeasurements);
  };

  useEffect(() => {
    updateLivePreview(specification);
  }, []);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* اختيار المادة */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            اختيار المادة
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(MATERIALS).map(([key, material]) => (
              <div
                key={key}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  specification.material === key
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => updateSpecification('material', key)}
              >
                <div className="font-medium">{material.name}</div>
                <div className="text-sm text-gray-600">
                  السعر الأساسي: {material.basePrice} ج.م
                </div>
                <div className="text-sm text-gray-600">
                  الحد الأدنى للكمية: {material.moq}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* اختيار اللون */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            اختيار اللون
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-10 gap-3">
            {COLORS.map((color) => (
              <div
                key={color.id}
                className={`flex flex-col items-center p-2 rounded-lg cursor-pointer transition-all ${
                  specification.color === color.id
                    ? 'bg-gray-100 ring-2 ring-blue-500'
                    : 'hover:bg-gray-50'
                }`}
                onClick={() => updateSpecification('color', color.id)}
              >
                <div
                  className="w-8 h-8 rounded-full mb-1 border border-gray-300"
                  style={{ backgroundColor: color.hex }}
                />
                <span className="text-xs text-center">{color.name}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* اختيار المقاسات */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Ruler className="h-5 w-5" />
            اختيار المقاسات
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* نوع المقاسات */}
          <div className="mb-4">
            <Label>نوع المقاسات</Label>
            <Select
              value={specification.sizeType}
              onValueChange={(value) => updateSpecification('sizeType', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(SIZE_TYPES).map(([key, type]) => (
                  <SelectItem key={key} value={key}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* قائمة المقاسات */}
          <div className="mb-4">
            <Label>المقاسات المطلوبة</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {SIZE_TYPES[specification.sizeType].sizes.map((size) => (
                <Badge
                  key={size}
                  variant={specification.sizes.includes(size) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => 
                    specification.sizes.includes(size) 
                      ? removeSize(size) 
                      : addSize(size)
                  }
                >
                  {size}
                  {specification.sizes.includes(size) && (
                    <span className="ml-1">×</span>
                  )}
                </Badge>
              ))}
              {specification.sizeType === 'custom' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addCustomSize}
                >
                  + إضافة مقاس مخصص
                </Button>
              )}
            </div>
          </div>

          {/* الكمية */}
          <div className="mb-4">
            <Label htmlFor="quantity">الكمية الإجمالية</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              value={specification.quantity}
              onChange={(e) => updateSpecification('quantity', parseInt(e.target.value) || 1)}
              className="w-32"
            />
            {specification.material && (
              <p className="text-sm text-gray-600 mt-1">
                الحد الأدنى للكمية: {MATERIALS[specification.material].moq}
              </p>
            )}
          </div>

          {/* القياسات المخصصة */}
          {specification.sizeType === 'custom' && specification.sizes.length > 0 && (
            <div className="space-y-3">
              <Label>القياسات المخصصة (سم)</Label>
              {specification.sizes.map((size) => (
                <div key={size} className="grid grid-cols-3 gap-2">
                  <Input
                    placeholder={`الطول - ${size}`}
                    value={specification.customMeasurements[size]?.length || ''}
                    onChange={(e) => updateCustomMeasurement(size, 'length', e.target.value)}
                  />
                  <Input
                    placeholder={`العرض - ${size}`}
                    value={specification.customMeasurements[size]?.width || ''}
                    onChange={(e) => updateCustomMeasurement(size, 'width', e.target.value)}
                  />
                  <Input
                    placeholder={`الارتفاع - ${size}`}
                    value={specification.customMeasurements[size]?.height || ''}
                    onChange={(e) => updateCustomMeasurement(size, 'height', e.target.value)}
                  />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* المتطلبات الخاصة */}
      <Card>
        <CardHeader>
          <CardTitle>المتطلبات الخاصة</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Label>جودة المنتج</Label>
            <Select
              value={specification.quality}
              onValueChange={(value) => updateSpecification('quality', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="standard">عادية</SelectItem>
                <SelectItem value="premium">مميزة</SelectItem>
                <SelectItem value="luxury">فاخرة</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="special-requirements">متطلبات خاصة إضافية</Label>
            <textarea
              id="special-requirements"
              className="w-full mt-2 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="3"
              placeholder="أي متطلبات خاصة أو ملاحظات إضافية..."
              value={specification.specialRequirements}
              onChange={(e) => updateSpecification('specialRequirements', e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* المعاينة المباشرة */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            المعاينة المباشرة
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>المادة:</span>
              <span className="font-medium">{livePreview.material}</span>
            </div>
            {livePreview.color && (
              <div className="flex justify-between items-center">
                <span>اللون:</span>
                <div className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded-full border"
                    style={{ backgroundColor: livePreview.color.hex }}
                  />
                  <span className="font-medium">{livePreview.color.name}</span>
                </div>
              </div>
            )}
            <div className="flex justify-between">
              <span>نوع المقاسات:</span>
              <span className="font-medium">{livePreview.sizeType}</span>
            </div>
            {livePreview.sizes && livePreview.sizes.length > 0 && (
              <div className="flex justify-between">
                <span>المقاسات:</span>
                <span className="font-medium">{livePreview.sizes.join(', ')}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>الكمية:</span>
              <span className="font-medium">{livePreview.quantity}</span>
            </div>
            <hr />
            <div className="flex justify-between text-lg font-bold">
              <span>السعر المقدر:</span>
              <span className="text-blue-600">
                {livePreview.estimatedPrice?.toLocaleString()} ج.م
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SpecificationBuilder;