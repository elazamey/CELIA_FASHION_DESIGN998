# دليل إدارة المخزون - متجر CELIA

## 📋 نظرة عامة

دليل شامل لإدارة مخزون متجر CELIA، يغطي تتبع المواد الخام والمنتجات الجاهزة، وإدارة الموردين، ومتابعة الإنتاج، وضمان مستويات المخزون المثلى.

---

## 🎯 الأهداف الرئيسية

- ضمان توفر المنتجات للعملاء
- تقليل تكاليف التخزين
- منع نفاد المخزون
- تحسين دورة المبيعات
- ضمان جودة المنتجات

---

## 📊 بنية المخزون

### 🏗️ هيكل المخزون

```
المخزون الرئيسي:
├── المواد الخام
│   ├── أقمشة (15 نوع)
│   ├── خيوط (8 أنواع)
│   ├── إكسسوارات (12 نوع)
│   ├── مواد تغليف (6 أنواع)
│   └── مواد صباغة (4 أنواع)
├── المنتجات الجاهزة
│   ├── ملابس نسائية (25 منتج)
│   ├── ملابس رجالية (18 منتج)
│   ├── ملابس أطفال (12 منتج)
│   ├── أحذية (8 منتجات)
│   └── إكسسوارات (15 منتج)
└── المنتجات المخصصة
    ├── قيد الإنتاج
    ├── في انتظار المواد
    └── مكتملة
```

### 📍 مواقع التخزين

**المستودع الرئيسي:**
```
العنوان: مجمع الأزياء، المنطقة الصناعية الثانية، القاهرة
المساحة: 5,000 متر مربع

التوزيع:
├── المستودع A: المواد الخام (60%)
├── المستودع B: المنتجات الجاهزة (30%)
└── المستودع C: المنتجات المخصصة (10%)
```

**المستودعات الفرعية:**
- مستودع الخرطوم: 500 متر مربع
- مستودع الرياض: 300 متر مربع
- مستودع دبي: 200 متر مربع

---

## 🔄 تتبع المخزون في الوقت الفعلي

### 📱 لوحة المراقبة

**المؤشرات الرئيسية:**
```yaml
dashboard_metrics:
  total_items: 847
  low_stock_items: 12
  out_of_stock_items: 3
  overstock_items: 8
  total_value: 2,450,000 ج.م
  
alerts:
  reorder_alerts: 15
  expiring_items: 2
  damaged_items: 4
  returned_items: 7
```

**الاستعلام السريع:**
```bash
# عرض المنتجات المنخفضة المخزون
curl -H "Authorization: Bearer $TOKEN" \
     "https://api.celia-fashion.com/inventory/low-stock?limit=10"

# عرض المنتجات غير المتوفرة
curl -H "Authorization: Bearer $TOKEN" \
     "https://api.celia-fashion.com/inventory/out-of-stock"

# قيمة المخزون الإجمالية
curl -H "Authorization: Bearer $TOKEN" \
     "https://api.celia-fashion.com/inventory/value"
```

### 🔔 نظام التنبيهات

**مستويات التنبيه:**
```json
{
  "alert_levels": {
    "info": {
      "threshold": 20,
      "message": "الكمية قاربت على النفاد",
      "action": "إشعار فريق المخزون"
    },
    "warning": {
      "threshold": 10,
      "message": "الكمية منخفضة جداً",
      "action": "طلب من المورد"
    },
    "critical": {
      "threshold": 5,
      "message": "نفاد المخزون imminent",
      "action": "إيقاف البيع"
    }
  }
}
```

**إعداد التنبيهات:**
```python
# Python script to configure alerts
import requests

alert_config = {
    "product_id": 123,
    "reorder_level": 20,
    "safety_stock": 10,
    "alert_threshold": 15,
    "notifications": ["email", "sms", "dashboard"]
}

response = requests.post(
    "https://api.celia-fashion.com/inventory/alerts",
    headers={"Authorization": f"Bearer {token}"},
    json=alert_config
)
```

---

## 🏭 إدارة المواد الخام

### 📦 تتبع المواد الخام

**بيانات المواد الأساسية:**
```sql
-- مثال: جدول المواد الخام
CREATE TABLE raw_materials (
    id SERIAL PRIMARY KEY,
    material_code VARCHAR(50) UNIQUE NOT NULL,
    material_name VARCHAR(200) NOT NULL,
    category VARCHAR(100),
    supplier_id INTEGER,
    unit_price DECIMAL(10,2),
    min_order_quantity INTEGER DEFAULT 1,
    lead_time_days INTEGER DEFAULT 7,
    current_stock INTEGER DEFAULT 0,
    reserved_stock INTEGER DEFAULT 0,
    available_stock INTEGER GENERATED ALWAYS AS (current_stock - reserved_stock) STORED,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**إضافة مادة جديدة:**
```sql
INSERT INTO raw_materials (
    material_code, 
    material_name, 
    category, 
    supplier_id, 
    unit_price, 
    min_order_quantity
) VALUES (
    'COT-001',
    'قطن مصري فاخر 100%',
    'أقمشة',
    1,
    45.50,
    100
);
```

### 📈 تتبع المخزون

**تحديث المخزون:**
```python
def update_material_stock(material_id, quantity, operation, reference):
    """
    تحديث كمية المواد
    
    operation: 'add', 'subtract', 'set'
    """
    with database.transaction() as tx:
        # تحديث الكمية
        if operation == 'add':
            query = """
                UPDATE raw_materials 
                SET current_stock = current_stock + %s,
                    last_updated = CURRENT_TIMESTAMP
                WHERE id = %s
            """
        elif operation == 'subtract':
            query = """
                UPDATE raw_materials 
                SET current_stock = current_stock - %s,
                    reserved_stock = GREATEST(0, reserved_stock - %s),
                    last_updated = CURRENT_TIMESTAMP
                WHERE id = %s
            """
        
        tx.execute(query, (quantity, material_id))
        
        # تسجيل العملية
        tx.execute("""
            INSERT INTO stock_movements (
                material_id, quantity_change, operation_type, 
                reference, created_at
            ) VALUES (%s, %s, %s, %s, CURRENT_TIMESTAMP)
        """, (material_id, quantity, operation, reference))
```

### 📊 تقارير المواد الخام

**تقرير المخزون الشهري:**
```sql
-- تقرير المواد الأكثر استخداماً
SELECT 
    rm.material_name,
    rm.category,
    SUM(sm.quantity_change) as total_used,
    rm.current_stock,
    (rm.current_stock / NULLIF(SUM(sm.quantity_change), 0)) * 30 as days_remaining
FROM raw_materials rm
JOIN stock_movements sm ON rm.id = sm.material_id
WHERE sm.created_at >= CURRENT_DATE - INTERVAL '30 days'
    AND sm.operation_type = 'subtract'
GROUP BY rm.id, rm.material_name, rm.category, rm.current_stock
ORDER BY total_used DESC
LIMIT 20;
```

**تقرير الموردين:**
```sql
-- أداء الموردين
SELECT 
    s.supplier_name,
    COUNT(DISTINCT rm.id) as material_types,
    SUM(rm.current_stock * rm.unit_price) as stock_value,
    AVG(rm.lead_time_days) as avg_lead_time,
    COUNT(CASE WHEN rm.current_stock < rm.min_order_quantity THEN 1 END) as low_stock_items
FROM suppliers s
JOIN raw_materials rm ON s.id = rm.supplier_id
GROUP BY s.id, s.supplier_name
ORDER BY stock_value DESC;
```

---

## 🤝 إدارة الموردين

### 👥 قاعدة بيانات الموردين

**معلومات المورد:**
```sql
CREATE TABLE suppliers (
    id SERIAL PRIMARY KEY,
    supplier_code VARCHAR(50) UNIQUE NOT NULL,
    company_name VARCHAR(200) NOT NULL,
    contact_person VARCHAR(100),
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    country VARCHAR(100),
    city VARCHAR(100),
    payment_terms INTEGER DEFAULT 30, -- days
    credit_limit DECIMAL(15,2) DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 📊 تقييم الموردين

**معايير التقييم:**
```yaml
supplier_evaluation:
  quality_score: 30%    # جودة المواد
  delivery_time: 25%    # الالتزام بالمواعيد
  price_competitiveness: 20%  # المنافسة السعرية
  reliability: 15%      # الموثوقية
  communication: 10%    # جودة التواصل
```

**حساب التقييم:**
```python
def calculate_supplier_score(supplier_id):
    """حساب تقييم المورد بناءً على الأداء"""
    with database.cursor() as cur:
        # جودة المواد
        cur.execute("""
            SELECT AVG(quality_score) 
            FROM delivered_materials 
            WHERE supplier_id = %s
        """, (supplier_id,))
        quality = cur.fetchone()[0] or 0
        
        # الالتزام بالمواعيد
        cur.execute("""
            SELECT 
                COUNT(*) as total_deliveries,
                COUNT(*) FILTER (WHERE delivery_date <= expected_date) as on_time
            FROM supplier_orders
            WHERE supplier_id = %s
        """, (supplier_id,))
        delivery_stats = cur.fetchone()
        on_time_rate = delivery_stats[1] / delivery_stats[0] if delivery_stats[0] > 0 else 0
        
        # حساب النقاط النهائية
        total_score = (quality * 0.3 + 
                      on_time_rate * 100 * 0.25 + 
                      80 * 0.2 +  # سعر تنافسي افتراضي
                      85 * 0.15 +  # موثوقية افتراضية
                      90 * 0.1)    # تواصل افتراضي
        
        # تحديث التقييم
        cur.execute("""
            UPDATE suppliers 
            SET rating = %s, updated_at = CURRENT_TIMESTAMP 
            WHERE id = %s
        """, (total_score, supplier_id))
        
        return total_score
```

### 📋 إدارة الطلبات

**إنشاء طلب شراء:**
```python
def create_purchase_order(supplier_id, items, delivery_date):
    """إنشاء طلب شراء جديد"""
    with database.transaction() as tx:
        # إنشاء رقم الطلب
        po_number = f"PO-{datetime.now().strftime('%Y%m%d')}-{supplier_id:04d}"
        
        # إنشاء الطلب
        tx.execute("""
            INSERT INTO purchase_orders (
                supplier_id, po_number, order_date, expected_delivery,
                status, created_at
            ) VALUES (%s, %s, %s, %s, 'pending', CURRENT_TIMESTAMP)
            RETURNING id
        """, (supplier_id, po_number, datetime.now(), delivery_date))
        
        order_id = tx.fetchone()[0]
        
        # إضافة المواد
        for item in items:
            tx.execute("""
                INSERT INTO purchase_order_items (
                    order_id, material_id, quantity, unit_price, subtotal
                ) VALUES (%s, %s, %s, %s, %s * %s)
            """, (order_id, item['material_id'], item['quantity'], 
                  item['unit_price'], item['quantity'], item['unit_price']))
        
        return order_id
```

---

## 📦 إدارة المنتجات الجاهزة

### 🏷️ تتبع المنتجات الجاهزة

**بيانات المنتج:**
```sql
CREATE TABLE finished_products (
    id SERIAL PRIMARY KEY,
    sku VARCHAR(100) UNIQUE NOT NULL,
    product_name VARCHAR(200) NOT NULL,
    category VARCHAR(100),
    subcategory VARCHAR(100),
    brand VARCHAR(100),
    size_system VARCHAR(50),
    colors JSON,  -- قائمة الألوان المتاحة
    base_price DECIMAL(10,2),
    cost_price DECIMAL(10,2),
    current_stock INTEGER DEFAULT 0,
    reserved_stock INTEGER DEFAULT 0,
    min_stock_level INTEGER DEFAULT 10,
    reorder_quantity INTEGER DEFAULT 50,
    is_active BOOLEAN DEFAULT true,
    weight_grams INTEGER,
    dimensions_cm JSON,  -- {"length": 30, "width": 20, "height": 5}
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**تحديث مخزون المنتجات:**
```python
def update_product_stock(sku, quantity, operation, reason):
    """تحديث مخزون المنتج"""
    with database.transaction() as tx:
        if operation == 'sale':
            # خصم من المخزون
            tx.execute("""
                UPDATE finished_products 
                SET current_stock = current_stock - %s,
                    reserved_stock = GREATEST(0, reserved_stock - %s),
                    last_updated = CURRENT_TIMESTAMP
                WHERE sku = %s
            """, (quantity, quantity, sku))
            
            # تسجيل البيع
            tx.execute("""
                INSERT INTO stock_movements (
                    product_sku, quantity_change, operation_type, 
                    reference, created_at
                ) VALUES (%s, %s, 'subtract', %s, CURRENT_TIMESTAMP)
            """, (sku, quantity, reason))
            
        elif operation == 'restock':
            # إضافة مخزون
            tx.execute("""
                UPDATE finished_products 
                SET current_stock = current_stock + %s,
                    last_updated = CURRENT_TIMESTAMP
                WHERE sku = %s
            """, (quantity, sku))
            
            # تسجيل الإضافة
            tx.execute("""
                INSERT INTO stock_movements (
                    product_sku, quantity_change, operation_type, 
                    reference, created_at
                ) VALUES (%s, %s, 'add', %s, CURRENT_TIMESTAMP)
            """, (sku, quantity, reason))
```

### 📊 تحليل المبيعات

**تقرير المبيعات الشهري:**
```sql
-- تحليل المبيعات حسب المنتج
SELECT 
    fp.sku,
    fp.product_name,
    fp.category,
    SUM(oi.quantity) as total_sold,
    SUM(oi.quantity * oi.unit_price) as revenue,
    fp.current_stock,
    ROUND((
        SUM(oi.quantity) * 100.0 / 
        NULLIF(SUM(SUM(oi.quantity)) OVER(), 0)
    ), 2) as sales_percentage
FROM finished_products fp
JOIN order_items oi ON fp.sku = oi.product_sku
JOIN orders o ON oi.order_id = o.id
WHERE o.order_date >= DATE_TRUNC('month', CURRENT_DATE)
    AND o.status = 'completed'
GROUP BY fp.sku, fp.product_name, fp.category, fp.current_stock
ORDER BY total_sold DESC
LIMIT 20;
```

**تقرير دوران المخزون:**
```sql
-- حساب معدل دوران المخزون
SELECT 
    fp.sku,
    fp.product_name,
    fp.category,
    fp.current_stock,
    SUM(sm.quantity_change) as total_movements,
    ROUND(ABS(SUM(sm.quantity_change)) / NULLIF(fp.current_stock, 0), 2) as turnover_ratio,
    CASE 
        WHEN ABS(SUM(sm.quantity_change)) / NULLIF(fp.current_stock, 0) > 6 THEN 'عالي'
        WHEN ABS(SUM(sm.quantity_change)) / NULLIF(fp.current_stock, 0) > 2 THEN 'متوسط'
        ELSE 'منخفض'
    END as turnover_category
FROM finished_products fp
JOIN stock_movements sm ON fp.sku = sm.product_sku
WHERE sm.created_at >= CURRENT_DATE - INTERVAL '30 days'
    AND sm.operation_type = 'subtract'
GROUP BY fp.sku, fp.product_name, fp.category, fp.current_stock
ORDER BY turnover_ratio DESC;
```

---

## 🔄 دورة المراجعة والتقييم

### 📅 المراجعة الأسبوعية

**مهام المراجعة:**
```markdown
## قائمة المراجعة الأسبوعية

### المخزون:
- [ ] مراجعة المنتجات منخفضة المخزون
- [ ] التحقق من اكتمال الطلبيات المعلقة
- [ ] تحديث أسعار المواد الخام
- [ ] مراجعة التلف والضرر

### الموردين:
- [ ] تقييم أداء الموردين
- [ ] مراجعة شروط الدفع
- [ ] تحديث معلومات الموردين
- [ ] تقييم جودة المواد المستلمة

### التقارير:
- [ ] إعداد تقرير المبيعات الأسبوعي
- [ ] تحديث توقعات الطلب
- [ ] مراجعة خطط إعادة الطلب
- [ ] تحليل دوران المخزون
```

### 📊 مؤشرات الأداء الرئيسية (KPIs)

**مؤشرات المخزون:**
```yaml
kpis:
  inventory_turnover:
    target: "> 4 times per year"
    current: 3.2
    status: "تحت الهدف"
  
  stockout_rate:
    target: "< 2%"
    current: 1.5%
    status: "جيد"
  
  holding_costs:
    target: "< 15% of inventory value"
    current: 12.3%
    status: "ممتاز"
  
  supplier_performance:
    target: "> 95% on-time delivery"
    current: 92.8%
    status: "يحتاج تحسين"
  
  accuracy_rate:
    target: "> 99.5%"
    current: 99.2%
    status: "قريب من الهدف"
```

---

## 🤖 الأتمتة والذكاء الاصطناعي

### 🧠 التنبؤ بالطلب

**نموذج التنبؤ:**
```python
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import StandardScaler

def predict_demand(product_id, days_ahead=30):
    """التنبؤ بطلب المنتج خلال الأيام القادمة"""
    
    # جلب بيانات المبيعات التاريخية
    data = get_sales_history(product_id, period='2_years')
    
    # تحضير البيانات
    df = pd.DataFrame(data)
    df['date'] = pd.to_datetime(df['date'])
    df = df.sort_values('date')
    
    # إنشاء ميزات الوقت
    df['day_of_week'] = df['date'].dt.dayofweek
    df['month'] = df['date'].dt.month
    df['quarter'] = df['date'].dt.quarter
    
    # إضافة ميزات الموسمية
    df['season'] = df['month'].map({
        12: 1, 1: 1, 2: 1,  # شتاء
        3: 2, 4: 2, 5: 2,   # ربيع
        6: 3, 7: 3, 8: 3,   # صيف
        9: 4, 10: 4, 11: 4  # خريف
    })
    
    # الميزات والمخرجات
    features = ['day_of_week', 'month', 'quarter', 'season', 'price']
    target = 'quantity_sold'
    
    X = df[features].fillna(0)
    y = df[target]
    
    # تدريب النموذج
    model = LinearRegression()
    model.fit(X, y)
    
    # التنبؤ للفترة القادمة
    future_dates = pd.date_range(start=df['date'].max() + pd.Timedelta(days=1), 
                                periods=days_ahead)
    
    future_data = pd.DataFrame({
        'date': future_dates,
        'day_of_week': future_dates.dayofweek,
        'month': future_dates.month,
        'quarter': future_dates.quarter,
        'season': future_dates.month.map({
            12: 1, 1: 1, 2: 1,
            3: 2, 4: 2, 5: 2,
            6: 3, 7: 3, 8: 3,
            9: 4, 10: 4, 11: 4
        })
    })
    
    # استخدام السعر الحالي
    current_price = get_current_price(product_id)
    future_data['price'] = current_price
    
    X_future = future_data[features]
    predictions = model.predict(X_future)
    
    return pd.DataFrame({
        'date': future_dates,
        'predicted_demand': np.maximum(predictions, 0)  # لا يمكن أن يكون الطلب سالباً
    })
```

### 🔄 إعادة الطلب التلقائية

**خوارزمية إعادة الطلب:**
```python
def auto_reorder_decision(product_id):
    """اتخاذ قرار إعادة الطلب تلقائياً"""
    
    # جلب بيانات المنتج
    product = get_product_info(product_id)
    current_stock = product['current_stock']
    reserved_stock = product['reserved_stock']
    min_stock = product['min_stock_level']
    reorder_qty = product['reorder_quantity']
    
    # حساب المخزون المتاح
    available_stock = current_stock - reserved_stock
    
    # التنبؤ بالطلب للفترة القادمة
    predicted_demand = predict_demand(product_id, days_ahead=14)
    next_2_week_demand = predicted_demand['predicted_demand'].sum()
    
    # حساب نقطة إعادة الطلب
    reorder_point = max(min_stock, next_2_week_demand)
    
    # اتخاذ القرار
    if available_stock <= reorder_point:
        # بدء عملية إعادة الطلب
        create_reorder_request(
            product_id=product_id,
            quantity=reorder_qty,
            reason=f"المخزون الحالي ({available_stock}) أقل من نقطة إعادة الطلب ({reorder_point})",
            urgency="normal"
        )
        return True
    else:
        return False
```

---

## 📈 التقارير والتحليلات

### 📋 التقرير اليومي

**قالب التقرير اليومي:**
```markdown
# تقرير المخزون اليومي
التاريخ: 2025-10-31

## الملخص:
- إجمالي المنتجات: 847
- المنتجات منخفضة المخزون: 12
- المنتجات نفدت: 3
- قيمة المخزون الإجمالية: 2,450,000 ج.م

## أهم الأحداث:
1. استلام 500 متر من القطن الطبيعي من المورد XYZ
2. بيع 50 قميص من مجموعة الصيف
3. تلف 3 أحذية بسبب مشاكل في التخزين

## التنبيهات:
- إعادة طلب مطلوبة لـ 8 منتجات
- موعد استلام طلبيات من 3 موردين
- مراجعة أسعار 12 مادة خام
```

### 📊 التقارير الأسبوعية

**تقرير الأداء الأسبوعي:**
```sql
-- تقرير دوران المخزون
SELECT 
    category,
    COUNT(*) as total_products,
    AVG(current_stock) as avg_stock,
    SUM(current_stock * fp.base_price) as total_value,
    AVG(turnover_ratio) as avg_turnover
FROM (
    SELECT 
        fp.*,
        ABS(SUM(sm.quantity_change)) / NULLIF(fp.current_stock, 0) as turnover_ratio
    FROM finished_products fp
    LEFT JOIN stock_movements sm ON fp.sku = sm.product_sku
    WHERE sm.created_at >= CURRENT_DATE - INTERVAL '7 days'
    GROUP BY fp.id, fp.sku, fp.product_name, fp.category, 
             fp.current_stock, fp.base_price
) stock_data
GROUP BY category;
```

**تقرير الموردين:**
```sql
-- أداء الموردين الأسبوعي
SELECT 
    s.company_name,
    COUNT(po.id) as orders_placed,
    SUM(poi.quantity) as total_items_ordered,
    AVG(po.expected_delivery::date - po.order_date::date) as avg_lead_time,
    COUNT(CASE WHEN po.status = 'delivered' THEN 1 END) as delivered_orders
FROM suppliers s
JOIN purchase_orders po ON s.id = po.supplier_id
JOIN purchase_order_items poi ON po.id = poi.order_id
WHERE po.order_date >= CURRENT_DATE - INTERVAL '7 days'
GROUP BY s.id, s.company_name
ORDER BY orders_placed DESC;
```

---

## 🛡️ إدارة المخاطر

### ⚠️ مخاطر المخزون

**مخاطر المحتملة:**
```yaml
risks:
  stockouts:
    probability: "Medium"
    impact: "High"
    mitigation: "حفظ مخزون أمان وفنظام تنبؤ دقيق"
  
  overstocking:
    probability: "Medium"
    impact: "Medium"
    mitigation: "مراجعة دورية للمخزون وتحسين التوقعات"
  
  supplier_delays:
    probability: "High"
    impact: "Medium"
    mitigation: "متنوع الموردين وعقود واضحة"
  
  quality_issues:
    probability: "Low"
    impact: "High"
    mitigation: "فحص جودة صارم ونظام شكاوى فعال"
  
  price_volatility:
    probability: "Medium"
    impact: "Medium"
    mitigation: "عقود طويلة المدى وتتبع أسعار السوق"
```

### 🛡️ خطة الطوارئ

**سيناريوهات الطوارئ:**
```markdown
## سيناريو 1: نفاد مفاجئ لمنتج热销

الإجراءات:
1. إيقاف البيع فوراً
2. التواصل مع الموردين للطوارئ
3. اقتراح بدائل للعملاء
4. زيادة الإنتاج الداخلي
5. إعادة تقييم مستويات المخزون

المدة المتوقعة: 3-5 أيام
```

```markdown
## سيناريو 2: تلف جزء كبير من المخزون

الإجراءات:
1. عزل المواد التالفة
2. تقييم الخسائر
3. تقديم المطالبات للتأمين
4. إعادة تنظيم المخزون
5. تحسين إجراءات التخزين

المدة المتوقعة: 1-2 أسبوع
```

---

## 📞 الدعم والمساعدة

### 👥 فريق إدارة المخزون

**أعضاء الفريق:**
- **مدير المخزون الرئيسي**: سارة أحمد - +20-XXX-XXX-011
- **مختص المواد الخام**: عمر محمد - +20-XXX-XXX-012
- **مختص المنتجات الجاهزة**: نادية علي - +20-XXX-XXX-013
- **منسق الموردين**: خالد حسن - +20-XXX-XXX-014

### 📞 أرقام الطوارئ

**أرقام الاتصال:**
```
الطوارئ المخزنية: +20-XXX-XXX-015
طلب مورد طارئ: +20-XXX-XXX-016
مشاكل التخزين: +20-XXX-XXX-017
```

### 🔗 الروابط المهمة

**أنظمة المراقبة:**
- لوحة تحكم المخزون: https://inventory.celia-fashion.com
- تقارير الموردين: https://suppliers.celia-fashion.com
- تحليل المبيعات: https://analytics.celia-fashion.com

---

## 📚 المراجع والملاحق

### 📖 المراجع الإضافية
- [دليل إدارة النظام](1_system_management_guide.md)
- [دليل معالجة الطلبات الدولية](3_international_orders_guide.md)
- [دليل نظام المنتجات المخصصة](4_custom_products_guide.md)
- [دليل الصيانة والBackups](5_maintenance_backup_guide.md)
- [دليل استكشاف الأخطاء](6_troubleshooting_guide.md)

### 🔧 الأدوات المساعدة
- سكريبت تتبع المخزون: `/scripts/inventory_tracker.py`
- أداة تحليل دوران المخزون: `/tools/inventory_analyzer.py`
- نموذج التنبؤ بالطلب: `/ai/demand_predictor.py`

---

*آخر تحديث: 31 أكتوبر 2025*  
*الإصدار: v2.1.0*  
*إعداد: فريق إدارة المخزون CELIA*