# دليل نظام المنتجات المخصصة - متجر CELIA

## 📋 نظرة عامة

دليل شامل لنظام المنتجات المخصصة في متجر CELIA، يغطي جميع جوانب إنشاء وإدارة المنتجات المخصصة من البداية حتى التسليم النهائي، بما يشمل المواصفات، التسعير، الإنتاج، والتواصل مع العملاء.

---

## 🎯 الأهداف الرئيسية

- تمكين العملاء من إنشاء منتجات مخصصة بسهولة
- توفير تجربة سلسة من الفكرة إلى المنتج النهائي
- إدارة فعالة لسير العمل والإنتاج
- ضمان جودة المنتجات المخصصة
- تحقيق رضا العملاء بنسبة عالية

---

## 🏗️ بنية النظام

### 📊 هيكل المنتجات المخصصة

```
نظام المنتجات المخصصة:
├── Client Interface
│   ├── SpecificationBuilder
│   ├── MaterialSelector
│   ├── ColorPicker
│   ├── DesignUploader
│   └── QuoteViewer
├── Production Management
│   ├── Quote Generation
│   ├── Production Timeline
│   ├── Quality Control
│   └── Progress Tracking
└── Communication System
    ├── Customer Communication
    ├── Manufacturer Communication
    └── Notification System
```

### 🔧 المكونات التقنية

**Backend Components:**
```python
# نماذج قاعدة البيانات
class CustomProductStatus(Enum):
    DRAFT = "draft"
    RFQ_SUBMITTED = "rfq_submitted"
    QUOTE_GENERATED = "quote_generated"
    QUOTE_ACCEPTED = "quote_accepted"
    PRODUCTION = "production"
    DELIVERED = "delivered"

class MaterialType(Enum):
    COTTON = "cotton"
    SILK = "silk"
    POLYESTER = "polyester"
    WOOL = "wool"
    LEATHER = "leather"
    # ... المزيد

class ProductionPriority(Enum):
    LOW = "low"
    STANDARD = "standard"
    HIGH = "high"
    URGENT = "urgent"
    EXPRESS = "express"
```

**Frontend Components:**
```javascript
// SpecificationBuilder - بناء المواصفات
const SpecificationBuilder = ({ onSpecificationChange }) => {
  const [specifications, setSpecifications] = useState({
    material: '',
    color: '',
    sizes: [],
    quantity: 1,
    custom_requirements: ''
  });
  
  return (
    <div className="specification-builder">
      {/* اختيار المواد */}
      <MaterialSelector 
        materials={MATERIALS} 
        onSelect={handleMaterialSelect}
      />
      
      {/* اختيار الألوان */}
      <ColorPicker 
        colors={COLORS} 
        onSelect={handleColorSelect}
      />
      
      {/* إدارة المقاسات */}
      <SizeManager 
        sizes={specifications.sizes} 
        onChange={handleSizeChange}
      />
    </div>
  );
};
```

---

## 🎨 SpecificationBuilder التفاعلي

### 📋 اختيار المواد

**المواد المتاحة:**
```yaml
materials:
  cotton:
    name: "قطن طبيعي"
    base_price: 50
    moq: 100
    properties:
      - breathable
      - soft
      - hypoallergenic
      - easy_care
    suitable_for:
      - t-shirts
      - dresses
      - casual_wear
    
  silk:
    name: "حرير فاخر"
    base_price: 120
    moq: 50
    properties:
      - luxurious
      - smooth
      - temperature_regulating
      - elegant
    suitable_for:
      - formal_dresses
      - scarves
      - luxury_wear
    
  polyester:
    name: "بوليستر عالي الجودة"
    base_price: 35
    moq: 200
    properties:
      - durable
      - wrinkle_resistant
      - color_fast
      - affordable
    suitable_for:
      - sportswear
      - uniforms
      - everyday_wear
```

**تطبيق اختيار المواد:**
```javascript
const MaterialSelector = ({ materials, onSelect }) => {
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  
  const handleMaterialSelect = (materialKey) => {
    const material = materials[materialKey];
    setSelectedMaterial(material);
    
    // حساب السعر المحدث
    const updatedPrice = calculatePrice(material, currentSpecs);
    onSelect({
      material: materialKey,
      price: updatedPrice,
      moq: material.moq
    });
  };
  
  return (
    <div className="material-selector">
      <h3>اختر المادة</h3>
      <div className="materials-grid">
        {Object.entries(materials).map(([key, material]) => (
          <MaterialCard
            key={key}
            material={material}
            selected={selectedMaterial?.key === key}
            onSelect={() => handleMaterialSelect(key)}
          />
        ))}
      </div>
    </div>
  );
};
```

### 🎨 ColorPicker المتقدم

**نظام الألوان:**
```javascript
const COLORS = [
  {
    id: 'classic_black',
    name: 'أسود كلاسيكي',
    hex: '#000000',
    category: 'solid',
    price_impact: 0,
    availability: 'always'
  },
  {
    id: 'royal_blue',
    name: 'أزرق ملكي',
    hex: '#4169E1',
    category: 'solid',
    price_impact: 5,
    availability: 'in_stock'
  },
  {
    id: 'floral_pattern',
    name: 'وردي بطبعات زهور',
    hex: '#FFC0CB',
    category: 'pattern',
    pattern_type: 'floral',
    price_impact: 15,
    availability: 'made_to_order'
  }
];

const ColorPicker = ({ colors, onSelect }) => {
  const [selectedColors, setSelectedColors] = useState([]);
  const [colorMixing, setColorMixing] = useState(false);
  
  const handleColorSelect = (color) => {
    let updatedColors;
    
    if (colorMixing && selectedColors.length < 3) {
      // خلط الألوان
      updatedColors = [...selectedColors, color];
      const mixedColor = mixColors(updatedColors);
      onSelect(mixedColor);
    } else {
      // اختيار لون واحد
      updatedColors = [color];
      onSelect(color);
    }
    
    setSelectedColors(updatedColors);
    
    // تحديث السعر حسب عدد الألوان
    const priceImpact = calculateColorPriceImpact(updatedColors);
    updatePricing({ color_price: priceImpact });
  };
  
  return (
    <div className="color-picker">
      <div className="color-picker-header">
        <h3>اختر الألوان</h3>
        <ColorMixingToggle 
          enabled={colorMixing}
          onToggle={setColorMixing}
        />
      </div>
      
      <div className="color-categories">
        {Object.keys(colorCategories).map(category => (
          <ColorCategory
            key={category}
            name={category}
            colors={getColorsByCategory(category)}
            selected={selectedColors}
            onSelect={handleColorSelect}
          />
        ))}
      </div>
      
      {selectedColors.length > 0 && (
        <ColorPreview 
          colors={selectedColors}
          onRemove={(index) => removeColor(index)}
        />
      )}
    </div>
  );
};
```

### 📏 SizeManager الذكي

**أنظمة المقاسات:**
```javascript
const SIZE_SYSTEMS = {
  clothing: {
    name: 'ملابس',
    standards: ['international', 'us', 'eu', 'uk'],
    measurements: {
      international: {
        XS: { chest: '84-88cm', waist: '64-68cm', length: '62cm' },
        S: { chest: '88-92cm', waist: '68-72cm', length: '64cm' },
        M: { chest: '92-96cm', waist: '72-76cm', length: '66cm' },
        L: { chest: '96-100cm', waist: '76-80cm', length: '68cm' },
        XL: { chest: '100-104cm', waist: '80-84cm', length: '70cm' }
      },
      custom: {
        measurements: ['chest', 'waist', 'length', 'shoulder', 'sleeve'],
        unit: 'cm'
      }
    }
  },
  
  footwear: {
    name: 'أحذية',
    standards: ['us', 'eu', 'uk', 'jp'],
    measurements: {
      us: ['6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10'],
      eu: ['39', '39.5', '40', '40.5', '41', '41.5', '42', '42.5', '43']
    }
  }
};

const SizeManager = ({ currentSpecs, onChange }) => {
  const [sizeSystem, setSizeSystem] = useState('international');
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [customMeasurements, setCustomMeasurements] = useState({});
  
  const handleSizeAdd = (size) => {
    const updatedSizes = [...selectedSizes, {
      ...size,
      quantity: 1,
      special_instructions: ''
    }];
    setSelectedSizes(updatedSizes);
    onChange({ sizes: updatedSizes });
  };
  
  const handleCustomMeasurement = (measurement, value) => {
    const updatedMeasurements = {
      ...customMeasurements,
      [measurement]: value
    };
    setCustomMeasurements(updatedMeasurements);
    onChange({ custom_measurements: updatedMeasurements });
  };
  
  return (
    <div className="size-manager">
      <h3>إدارة المقاسات</h3>
      
      <SizeSystemSelector
        systems={Object.keys(SIZE_SYSTEMS)}
        selected={sizeSystem}
        onSelect={setSizeSystem}
      />
      
      <SizeSelector
        sizes={SIZE_SYSTEMS.clothing.measurements[sizeSystem]}
        selected={selectedSizes}
        onSelect={handleSizeAdd}
      />
      
      {sizeSystem === 'custom' && (
        <CustomMeasurementForm
          measurements={['chest', 'waist', 'length']}
          values={customMeasurements}
          onChange={handleCustomMeasurement}
        />
      )}
      
      <SizeDistributionEditor
        sizes={selectedSizes}
        totalQuantity={currentSpecs.quantity}
        onUpdate={setSelectedSizes}
      />
    </div>
  );
};
```

---

## 💰 نظام التسعير الذكي

### 🧮 محرك التسعير

**خوارزمية التسعير:**
```python
class PricingEngine:
    def __init__(self, db_session):
        self.db = db_session
        self.material_multipliers = self.load_material_pricing()
        self.color_pricing = self.load_color_pricing()
        self.quantity_discounts = self.load_quantity_discounts()
    
    def calculate_price(self, specifications, quantity, delivery_timeline):
        """حساب السعر الشامل للمنتج المخصص"""
        
        # السعر الأساسي حسب المادة
        base_price = self.get_base_material_price(specifications['material'])
        
        # تكلفة الألوان
        color_cost = self.calculate_color_cost(specifications['colors'])
        
        # تكلفة المقاسات المخصصة
        size_cost = self.calculate_custom_size_cost(specifications['sizes'])
        
        # تكلفة التعقيد
        complexity_cost = self.calculate_complexity_cost(specifications)
        
        # حساب الكمية والخصومات
        subtotal = (base_price + color_cost + size_cost + complexity_cost) * quantity
        quantity_discount = self.apply_quantity_discount(subtotal, quantity)
        
        # تكلفة التسليم
        delivery_cost = self.calculate_delivery_cost(specifications, delivery_timeline)
        
        # الضرائب
        tax_amount = self.calculate_taxes(subtotal - quantity_discount, specifications['country'])
        
        total_price = subtotal - quantity_discount + delivery_cost + tax_amount
        
        return {
            'base_price': base_price,
            'color_cost': color_cost,
            'size_cost': size_cost,
            'complexity_cost': complexity_cost,
            'subtotal': subtotal,
            'quantity_discount': quantity_discount,
            'delivery_cost': delivery_cost,
            'tax_amount': tax_amount,
            'total_price': total_price,
            'price_breakdown': self.generate_breakdown()
        }
    
    def get_base_material_price(self, material):
        """الحصول على السعر الأساسي للمادة"""
        material_prices = {
            'cotton': 50,
            'silk': 120,
            'polyester': 35,
            'wool': 80,
            'leather': 200
        }
        return material_prices.get(material, 50)
    
    def calculate_color_cost(self, colors):
        """حساب تكلفة الألوان"""
        if not colors:
            return 0
        
        total_color_cost = 0
        for color in colors:
            if color['category'] == 'solid':
                color_cost = 5
            elif color['category'] == 'pattern':
                color_cost = 15
            elif color['category'] == 'gradient':
                color_cost = 20
            else:
                color_cost = 10
            
            total_color_cost += color_cost
        
        return total_color_cost
    
    def calculate_complexity_cost(self, specifications):
        """حساب تكلفة التعقيد"""
        complexity_factors = {
            'embroidery': 25,
            'applique': 30,
            'printing': 15,
            'hand_stitching': 50,
            'beadwork': 40,
            'laser_cutting': 20
        }
        
        total_complexity = 0
        for detail in specifications.get('special_details', []):
            if detail in complexity_factors:
                total_complexity += complexity_factors[detail]
        
        return total_complexity
    
    def apply_quantity_discount(self, subtotal, quantity):
        """تطبيق خصومات الكمية"""
        discount_tiers = [
            {'min_qty': 500, 'discount': 0.15},
            {'min_qty': 200, 'discount': 0.10},
            {'min_qty': 100, 'discount': 0.05},
            {'min_qty': 50, 'discount': 0.02}
        ]
        
        for tier in discount_tiers:
            if quantity >= tier['min_qty']:
                return subtotal * tier['discount']
        
        return 0
    
    def estimate_delivery_time(self, specifications, manufacturer):
        """تقدير وقت التسليم"""
        base_days = manufacturer['base_production_days']
        
        # إضافة أيام حسب التعقيد
        complexity_multipliers = {
            'simple': 1.0,
            'medium': 1.3,
            'complex': 1.6,
            'advanced': 2.0
        }
        
        # إضافة أيام حسب نوع المادة
        material_days = {
            'cotton': 0,
            'polyester': 0,
            'wool': 2,
            'silk': 3,
            'leather': 5
        }
        
        complexity = specifications.get('complexity', 'medium')
        material = specifications.get('material', 'cotton')
        
        estimated_days = (base_days * 
                         complexity_multipliers.get(complexity, 1.0) + 
                         material_days.get(material, 0))
        
        # إضافة أيام للطلبات العاجلة
        if specifications.get('rush_order'):
            estimated_days *= 0.7  # تسريع 30%
        
        return max(int(estimated_days), 1)  # حد أدنى يوم واحد
```

### 💎 إدارة عروض الأسعار

**إنشاء العروض:**
```python
class QuoteService:
    def __init__(self, db_session):
        self.db = db_session
        self.pricing_engine = PricingEngine(db_session)
    
    def generate_quote(self, custom_product_id, manufacturer_id):
        """إنشاء عرض سعر شامل"""
        
        # جلب بيانات المنتج المخصص
        product = self.db.query(CustomProduct).filter(
            CustomProduct.id == custom_product_id
        ).first()
        
        # جلب بيانات المصنع
        manufacturer = self.db.query(Manufacturer).filter(
            Manufacturer.id == manufacturer_id
        ).first()
        
        # حساب السعر
        pricing_result = self.pricing_engine.calculate_price(
            specifications=product.specifications,
            quantity=product.requested_quantity,
            delivery_timeline=product.deadline,
            manufacturer=manufacturer
        )
        
        # إنشاء رقم العرض
        quote_number = self.generate_quote_number()
        
        # إنشاء العرض
        quote = Quote(
            custom_product_id=custom_product_id,
            manufacturer_id=manufacturer_id,
            quote_number=quote_number,
            quote_title=f"عرض سعر - {product.product_name}",
            unit_price=pricing_result['total_price'],
            total_quantity=product.requested_quantity,
            subtotal=pricing_result['subtotal'],
            total_amount=pricing_result['total_price'],
            delivery_terms=self.generate_delivery_terms(manufacturer, pricing_result),
            estimated_production_days=pricing_result['estimated_days'],
            valid_until=datetime.now() + timedelta(days=30),
            status='draft'
        )
        
        # حفظ العرض
        self.db.add(quote)
        self.db.commit()
        
        # إرسال الإشعار
        self.send_quote_notification(quote, product, manufacturer)
        
        return quote
    
    def compare_quotes(self, custom_product_id):
        """مقارنة العروض المختلفة"""
        quotes = self.db.query(Quote).filter(
            Quote.custom_product_id == custom_product_id,
            Quote.status == 'sent'
        ).all()
        
        comparison_data = []
        
        for quote in quotes:
            manufacturer = quote.manufacturer
            comparison_data.append({
                'quote_id': quote.id,
                'manufacturer': {
                    'name': manufacturer.company_name,
                    'rating': manufacturer.overall_rating,
                    'location': manufacturer.country
                },
                'pricing': {
                    'unit_price': quote.unit_price,
                    'total_amount': quote.total_amount,
                    'delivery_days': quote.estimated_production_days
                },
                'terms': {
                    'payment_terms': quote.payment_terms,
                    'delivery_terms': quote.delivery_terms,
                    'valid_until': quote.valid_until
                },
                'additional_services': {
                    'sample_included': quote.is_sample_included,
                    'quality_warranty': True,
                    'after_sales_support': True
                }
            })
        
        # ترتيب حسب السعر والأولوية
        comparison_data.sort(key=lambda x: (
            x['pricing']['total_amount'],
            -x['manufacturer']['rating']  # الأعلى تقييماً أولاً
        ))
        
        return comparison_data
```

---

## 🏭 إدارة الإنتاج

### 📅 خط الإنتاج الزمني

**مراحل الإنتاج:**
```python
class ProductionTimeline:
    def __init__(self, db_session):
        self.db = db_session
        self.stages = self.load_production_stages()
    
    def create_production_plan(self, custom_product_id, quote_id):
        """إنشاء خطة إنتاج شاملة"""
        
        # جلب بيانات المنتج والعرض
        product = self.db.query(CustomProduct).filter(
            CustomProduct.id == custom_product_id
        ).first()
        
        quote = self.db.query(Quote).filter(Quote.id == quote_id).first()
        
        # إنشاء المراحل
        production_steps = []
        
        for index, stage in enumerate(self.stages):
            step = ProductionStep(
                custom_product_id=custom_product_id,
                quote_id=quote_id,
                step_number=index + 1,
                step_name=stage['name'],
                step_description=stage['description'],
                estimated_duration=self.calculate_stage_duration(stage, product),
                status='pending'
            )
            
            production_steps.append(step)
        
        # حفظ المراحل
        self.db.add_all(production_steps)
        self.db.commit()
        
        return production_steps
    
    def calculate_stage_duration(self, stage, product):
        """حساب مدة المرحلة"""
        base_duration = stage['base_duration']
        
        # تعديل حسب الكمية
        quantity_factor = min(product.requested_quantity / 100, 2.0)
        
        # تعديل حسب التعقيد
        complexity_multipliers = {
            'simple': 1.0,
            'medium': 1.3,
            'complex': 1.6,
            'advanced': 2.0
        }
        
        complexity = product.complexity_level
        complexity_factor = complexity_multipliers.get(complexity, 1.0)
        
        estimated_hours = base_duration * quantity_factor * complexity_factor
        
        return max(int(estimated_hours), 1)  # حد أدنى ساعة واحدة
    
    def update_step_progress(self, step_id, status, progress_notes=None):
        """تحديث تقدم المرحلة"""
        
        step = self.db.query(ProductionStep).filter(
            ProductionStep.id == step_id
        ).first()
        
        if not step:
            return None
        
        # تحديث الحالة
        step.status = status
        
        if status == 'completed':
            step.completed_date = datetime.now()
            step.actual_duration = self.calculate_actual_duration(step)
            
            # بدء المرحلة التالية
            self.start_next_step(step.step_number + 1, step.custom_product_id)
        
        elif status == 'in_progress' and not step.start_date:
            step.start_date = datetime.now()
        
        # حفظ الملاحظات
        if progress_notes:
            step.progress_notes = progress_notes
        
        # إشعار التحديث
        self.send_progress_notification(step)
        
        self.db.commit()
        
        return step
    
    def generate_timeline_report(self, custom_product_id):
        """إنشاء تقرير الجدول الزمني"""
        
        steps = self.db.query(ProductionStep).filter(
            ProductionStep.custom_product_id == custom_product_id
        ).order_by(ProductionStep.step_number).all()
        
        total_estimated_hours = sum(step.estimated_duration for step in steps)
        total_actual_hours = sum(
            step.actual_duration or 0 for step in steps
        )
        
        completed_steps = len([s for s in steps if s.status == 'completed'])
        total_steps = len(steps)
        completion_percentage = (completed_steps / total_steps) * 100 if total_steps > 0 else 0
        
        timeline_data = {
            'product_id': custom_product_id,
            'total_steps': total_steps,
            'completed_steps': completed_steps,
            'completion_percentage': completion_percentage,
            'total_estimated_hours': total_estimated_hours,
            'total_actual_hours': total_actual_hours,
            'efficiency_ratio': (total_estimated_hours / total_actual_hours) if total_actual_hours > 0 else 0,
            'steps': []
        }
        
        for step in steps:
            step_data = {
                'step_number': step.step_number,
                'name': step.step_name,
                'status': step.status,
                'estimated_duration': step.estimated_duration,
                'actual_duration': step.actual_duration,
                'progress': self.calculate_step_progress(step),
                'estimated_completion': self.estimate_step_completion(step),
                'bottlenecks': self.identify_bottlenecks(step)
            }
            timeline_data['steps'].append(step_data)
        
        return timeline_data
```

### 🔍 مراقبة الجودة

**نظام فحص الجودة:**
```python
class QualityControlSystem:
    def __init__(self, db_session):
        self.db = db_session
        self.quality_checklists = self.load_quality_checklists()
    
    def create_quality_checklist(self, product_type, specifications):
        """إنشاء قائمة فحص مخصصة"""
        
        base_checklist = self.quality_checklists.get(product_type, [])
        
        custom_checklist = []
        
        # فحص المواد
        if 'material' in specifications:
            material_checks = self.get_material_quality_checks(specifications['material'])
            custom_checklist.extend(material_checks)
        
        # فحص الألوان
        if 'colors' in specifications:
            color_checks = self.get_color_quality_checks(specifications['colors'])
            custom_checklist.extend(color_checks)
        
        # فحص المقاسات
        if 'custom_measurements' in specifications:
            measurement_checks = self.get_measurement_quality_checks(
                specifications['custom_measurements']
            )
            custom_checklist.extend(measurement_checks)
        
        return custom_checklist
    
    def conduct_quality_check(self, production_step_id, checklist_results):
        """إجراء فحص جودة"""
        
        step = self.db.query(ProductionStep).filter(
            ProductionStep.id == production_step_id
        ).first()
        
        # حساب النتيجة الإجمالية
        total_checks = len(checklist_results)
        passed_checks = len([r for r in checklist_results.values() if r['passed']])
        quality_score = (passed_checks / total_checks) * 100 if total_checks > 0 else 0
        
        # تحديث حالة الفحص
        step.quality_check_required = True
        step.quality_check_passed = quality_score >= 85  # حد أدنى 85%
        step.quality_notes = self.generate_quality_notes(checklist_results)
        
        # حفظ تفاصيل الفحص
        quality_details = {
            'checklist_results': checklist_results,
            'quality_score': quality_score,
            'checked_by': get_current_user_id(),
            'checked_at': datetime.now(),
            'issues_found': self.identify_issues(checklist_results)
        }
        
        self.save_quality_record(step.custom_product_id, quality_details)
        
        # إرسال إشعار
        self.send_quality_notification(step, quality_score)
        
        self.db.commit()
        
        return quality_score
    
    def generate_quality_report(self, custom_product_id):
        """إنشاء تقرير جودة شامل"""
        
        product = self.db.query(CustomProduct).filter(
            CustomProduct.id == custom_product_id
        ).first()
        
        quality_records = self.get_quality_records(custom_product_id)
        
        if not quality_records:
            return {'status': 'no_quality_checks'}
        
        # حساب الإحصائيات
        total_scores = [record['quality_score'] for record in quality_records]
        average_quality = sum(total_scores) / len(total_scores)
        
        quality_breakdown = self.categorize_quality_issues(quality_records)
        
        return {
            'product_id': custom_product_id,
            'average_quality_score': average_quality,
            'total_quality_checks': len(quality_records),
            'pass_rate': len([s for s in total_scores if s >= 85]) / len(total_scores) * 100,
            'quality_trend': self.calculate_quality_trend(total_scores),
            'categories': quality_breakdown,
            'recommendations': self.generate_quality_recommendations(quality_records)
        }
```

---

## 💬 نظام التواصل

### 📱 التواصل مع العملاء

**واجهة التواصل:**
```python
class CustomerCommunication:
    def __init__(self, db_session):
        self.db = db_session
        self.notification_service = NotificationService()
    
    def send_progress_update(self, custom_product_id, update_type, data):
        """إرسال تحديث تقدم للعميل"""
        
        customer = self.get_customer_info(custom_product_id)
        
        # إعداد الرسالة حسب نوع التحديث
        message_templates = {
            'specifications_received': {
                'subject': 'تم استلام مواصفات منتجك المخصص',
                'template': 'customer_specifications_received.html',
                'urgency': 'normal'
            },
            'quote_ready': {
                'subject': 'عرض السعر جاهز لمنتجك',
                'template': 'customer_quote_ready.html',
                'urgency': 'high'
            },
            'production_started': {
                'subject': 'بدأت عملية الإنتاج لمنتجك',
                'template': 'customer_production_started.html',
                'urgency': 'normal'
            },
            'production_completed': {
                'subject': 'اكتملت عملية الإنتاج',
                'template': 'customer_production_completed.html',
                'urgency': 'normal'
            },
            'quality_check_passed': {
                'subject': 'مرر منتجك فحص الجودة',
                'template': 'customer_quality_passed.html',
                'urgency': 'high'
            },
            'shipped': {
                'subject': 'تم شحن منتجك',
                'template': 'customer_shipped.html',
                'urgency': 'high'
            }
        }
        
        message_data = message_templates.get(update_type)
        if not message_data:
            return
        
        # إرسال الإشعار
        self.notification_service.send_to_customer(
            customer_id=customer['id'],
            message_type=update_type,
            subject=message_data['subject'],
            template=message_data['template'],
            data=data,
            urgency=message_data['urgency']
        )
        
        # حفظ سجل الإرسال
        self.log_communication(
            customer_id=customer['id'],
            custom_product_id=custom_product_id,
            message_type=update_type,
            sent_via=['email', 'sms', 'push_notification']
        )
    
    def handle_customer_inquiry(self, customer_id, inquiry_type, message):
        """معالجة استفسار العميل"""
        
        # تصنيف الاستفسار
        inquiry_category = self.categorize_inquiry(inquiry_type, message)
        
        # البحث عن الإجابة في قاعدة المعرفة
        answer = self.search_knowledge_base(inquiry_category, message)
        
        if answer:
            # إرسال الإجابة التلقائية
            self.send_automatic_response(customer_id, inquiry_category, answer)
        else:
            # توجيه للاستجابة اليدوية
            self.create_support_ticket(customer_id, inquiry_category, message)
        
        # تسجيل الاستفسار
        self.log_inquiry(customer_id, inquiry_type, message, answer)
        
        return {'status': 'processed', 'auto_answered': bool(answer)}
```

### 🏭 التواصل مع المصنعين

**إدارة التواصل مع المصنعين:**
```python
class ManufacturerCommunication:
    def __init__(self, db_session):
        self.db = db_session
        self.manufacturer_portal = ManufacturerPortal()
    
    def send_production_request(self, manufacturer_id, custom_product_id, specifications):
        """إرسال طلب إنتاج للمصنع"""
        
        manufacturer = self.db.query(Manufacturer).filter(
            Manufacturer.id == manufacturer_id
        ).first()
        
        # إنشاء طلب مفصل
        production_request = {
            'request_id': self.generate_request_id(),
            'manufacturer_id': manufacturer_id,
            'custom_product_id': custom_product_id,
            'specifications': specifications,
            'quantity': specifications['quantity'],
            'delivery_deadline': specifications.get('deadline'),
            'quality_requirements': self.extract_quality_requirements(specifications),
            'technical_drawings': specifications.get('design_files', []),
            'materials_required': self.calculate_materials_needed(specifications)
        }
        
        # إرسال عبر بوابة المصنع
        portal_response = self.manufacturer_portal.submit_request(
            manufacturer_id=manufacturer_id,
            request_data=production_request
        )
        
        if portal_response['success']:
            # حفظ الطلب في قاعدة البيانات
            self.save_production_request(production_request)
            
            # جدولة المتابعة
            self.schedule_follow_up(manufacturer_id, custom_product_id)
            
            return {'status': 'sent', 'request_id': production_request['request_id']}
        else:
            return {'status': 'failed', 'error': portal_response['error']}
    
    def track_production_updates(self, manufacturer_id, custom_product_id):
        """تتبع تحديثات الإنتاج"""
        
        # جلب البيانات من بوابة المصنع
        portal_data = self.manufacturer_portal.get_production_updates(
            manufacturer_id=manufacturer_id,
            custom_product_id=custom_product_id
        )
        
        if not portal_data:
            return None
        
        # تحديث قاعدة البيانات
        self.update_production_status(custom_product_id, portal_data)
        
        # إرسال تنبيهات إذا لزم الأمر
        self.process_production_alerts(portal_data)
        
        return portal_data
    
    def coordinate_quality_inspection(self, manufacturer_id, custom_product_id):
        """تنسيق فحص الجودة"""
        
        # إنشاء خطة فحص جودة
        quality_plan = self.create_quality_inspection_plan(
            manufacturer_id, custom_product_id
        )
        
        # إرسال تعليمات الفحص
        inspection_instructions = self.manufacturer_portal.send_inspection_instructions(
            manufacturer_id=manufacturer_id,
            plan=quality_plan
        )
        
        # جدولة متابعة الفحص
        self.schedule_quality_follow_up(custom_product_id)
        
        return inspection_instructions
```

---

## 🔧 واجهة الإدارة

### 📊 لوحة تحكم المدير

**مؤشرات الأداء الرئيسية:**
```python
class CustomProductsDashboard:
    def __init__(self, db_session):
        self.db = db_session
        self.cache_duration = 1800  # 30 دقيقة
    
    def get_dashboard_data(self, date_from, date_to):
        """الحصول على بيانات لوحة التحكم"""
        
        # إحصائيات عامة
        general_stats = self.get_general_statistics(date_from, date_to)
        
        # أداء المصنعين
        manufacturer_performance = self.get_manufacturer_performance(date_from, date_to)
        
        # اتجاهات الأسعار
        pricing_trends = self.get_pricing_trends(date_from, date_to)
        
        # معدل الرضا
        satisfaction_metrics = self.get_customer_satisfaction(date_from, date_to)
        
        return {
            'general_stats': general_stats,
            'manufacturer_performance': manufacturer_performance,
            'pricing_trends': pricing_trends,
            'satisfaction_metrics': satisfaction_metrics,
            'alerts': self.get_active_alerts(),
            'recommendations': self.get_recommendations()
        }
    
    def get_general_statistics(self, date_from, date_to):
        """الإحصائيات العامة"""
        
        with self.db.cursor() as cur:
            # عدد الطلبات
            cur.execute("""
                SELECT 
                    COUNT(*) as total_orders,
                    COUNT(*) FILTER (WHERE status = 'draft') as draft_orders,
                    COUNT(*) FILTER (WHERE status = 'production') as production_orders,
                    COUNT(*) FILTER (WHERE status = 'delivered') as delivered_orders
                FROM custom_products 
                WHERE created_at BETWEEN %s AND %s
            """, (date_from, date_to))
            
            orders_stats = cur.fetchone()
            
            # قيمة الطلبات
            cur.execute("""
                SELECT 
                    SUM(total_amount) as total_value,
                    AVG(total_amount) as avg_order_value,
                    COUNT(DISTINCT customer_id) as unique_customers
                FROM quotes q
                JOIN custom_products cp ON q.custom_product_id = cp.id
                WHERE q.created_at BETWEEN %s AND %s
                    AND q.status = 'accepted'
            """, (date_from, date_to))
            
            financial_stats = cur.fetchone()
            
            # أوقات التسليم
            cur.execute("""
                SELECT 
                    AVG(EXTRACT(EPOCH FROM (delivered_at - submitted_at))/86400) as avg_delivery_days,
                    COUNT(*) FILTER (WHERE delivered_at <= deadline) as on_time_deliveries,
                    COUNT(*) FILTER (WHERE deadline IS NOT NULL) as total_deadlines
                FROM custom_products 
                WHERE delivered_at BETWEEN %s AND %s
                    AND status = 'delivered'
            """, (date_from, date_to))
            
            delivery_stats = cur.fetchone()
        
        return {
            'orders': dict(orders_stats),
            'financial': dict(financial_stats),
            'delivery': dict(delivery_stats),
            'period': {'from': date_from, 'to': date_to}
        }
```

### ⚙️ إدارة النظام

**إعدادات النظام:**
```python
class SystemConfiguration:
    def __init__(self, db_session):
        self.db = db_session
    
    def update_pricing_settings(self, settings):
        """تحديث إعدادات التسعير"""
        
        config_updates = {
            'default_markup_percentage': settings.get('markup', 25),
            'rush_order_multiplier': settings.get('rush_multiplier', 1.5),
            'minimum_order_value': settings.get('min_order', 100),
            'currency': settings.get('currency', 'USD'),
            'payment_terms_days': settings.get('payment_terms', 30)
        }
        
        # تحديث الإعدادات في قاعدة البيانات
        for key, value in config_updates.items():
            self.update_config_setting(key, value)
        
        # إعادة تحميل محرك التسعير
        self.reload_pricing_engine()
        
        return {'status': 'updated', 'settings': config_updates}
    
    def update_production_settings(self, settings):
        """تحديث إعدادات الإنتاج"""
        
        production_config = {
            'default_production_days': settings.get('default_days', 14),
            'quality_check_required': settings.get('quality_check', True),
            'sample_approval_required': settings.get('sample_approval', True),
            'max_production_capacity': settings.get('max_capacity', 1000),
            'manufacturer_workload_limit': settings.get('workload_limit', 50)
        }
        
        # تطبيق الإعدادات
        for key, value in production_config.items():
            self.update_config_setting(key, value)
        
        return {'status': 'updated', 'production_settings': production_config}
    
    def manage_material_library(self, action, material_data):
        """إدارة مكتبة المواد"""
        
        if action == 'add':
            return self.add_material(material_data)
        elif action == 'update':
            return self.update_material(material_data)
        elif action == 'remove':
            return self.remove_material(material_data['id'])
        elif action == 'bulk_update':
            return self.bulk_update_materials(material_data)
        
        return {'status': 'invalid_action'}
```

---

## 📈 التحليلات والتقارير

### 📊 تقارير الأداء

**تقرير شهري شامل:**
```python
def generate_monthly_performance_report(year, month):
    """إنشاء تقرير الأداء الشهري"""
    
    date_from = datetime(year, month, 1)
    if month == 12:
        date_to = datetime(year + 1, 1, 1) - timedelta(days=1)
    else:
        date_to = datetime(year, month + 1, 1) - timedelta(days=1)
    
    report_data = {
        'period': {'year': year, 'month': month},
        'orders_summary': get_orders_summary(date_from, date_to),
        'financial_performance': get_financial_performance(date_from, date_to),
        'manufacturer_analysis': get_manufacturer_analysis(date_from, date_to),
        'customer_satisfaction': get_customer_satisfaction(date_from, date_to),
        'operational_metrics': get_operational_metrics(date_from, date_to),
        'recommendations': generate_recommendations(date_from, date_to)
    }
    
    # إنشاء ملف التقرير
    report_file = create_report_file(report_data)
    
    # إرسال للفريق
    send_report_to_team(report_data, report_file)
    
    return report_data
```

### 📈 تحليل الاتجاهات

**تحليل اتجاهات الأسعار:**
```python
def analyze_pricing_trends(material_type, time_period='6_months'):
    """تحليل اتجاهات الأسعار حسب المادة"""
    
    end_date = datetime.now()
    start_date = end_date - timedelta(days=30*6)
    
    pricing_data = get_pricing_history(material_type, start_date, end_date)
    
    # تحليل الاتجاهات
    trends = {
        'price_movement': calculate_price_movement(pricing_data),
        'seasonal_patterns': identify_seasonal_patterns(pricing_data),
        'volume_correlation': analyze_volume_correlation(pricing_data),
        'manufacturer_variance': analyze_manufacturer_variance(pricing_data),
        'predictions': generate_price_predictions(pricing_data)
    }
    
    return trends
```

---

## 📞 الدعم والمساعدة

### 👥 فريق الدعم

**أعضاء فريق المنتجات المخصصة:**
- **مدير المنتجات المخصصة**: منى أحمد - +20-XXX-XXX-031
- **مختص المواصفات**: عبد الرحمن محمد - +20-XXX-XXX-032
- **منسق الإنتاج**: سارة علي - +20-XXX-XXX-033
- **مختص الجودة**: كريم حسن - +20-XXX-XXX-034

### 📞 قنوات الدعم

**دعم العملاء:**
```
هاتف المنتجات المخصصة: +20-2-XXXXXXX
WhatsApp: +20-XXX-XXX-XXX
بريد إلكتروني: custom@celia-fashion.com
دردشة مباشرة: https://chat.celia-fashion.com/custom
```

**دعم المصنعين:**
```
بوابة المصنعين: https://manufacturers.celia-fashion.com
بريد إلكتروني: manufacturers@celia-fashion.com
هاتف الدعم: +20-XXX-XXX-035
```

### 🔗 الروابط المهمة

**أنظمة المراقبة:**
- لوحة المنتجات المخصصة: https://custom.celia-fashion.com/admin
- بوابة المصنعين: https://manufacturers.celia-fashion.com
- تتبع التقدم: https://progress.celia-fashion.com
- تحليلات التسعير: https://pricing-analytics.celia-fashion.com

---

## 📚 المراجع والملاحق

### 📖 المراجع الإضافية
- [دليل إدارة النظام](1_system_management_guide.md)
- [دليل إدارة المخزون](2_inventory_management_guide.md)
- [دليل معالجة الطلبات الدولية](3_international_orders_guide.md)
- [دليل الصيانة والBackups](5_maintenance_backup_guide.md)
- [دليل استكشاف الأخطاء](6_troubleshooting_guide.md)

### 🔧 أدوات النظام
- ملف التكوين: `/config/custom_products_config.yml`
- نماذج التسعير: `/models/pricing_models.py`
- قوالب الرسائل: `/templates/customer_communications/`
- API Documentation: `/docs/api/custom_products_api.md`

---

*آخر تحديث: 31 أكتوبر 2025*  
*الإصدار: v2.1.0*  
*إعداد: فريق المنتجات المخصصة CELIA*