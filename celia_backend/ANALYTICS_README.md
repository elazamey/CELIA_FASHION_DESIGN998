# 🔍 نظام التحليل والتنبؤ الذكي للمبيعات والمخزون

## 📋 نظرة عامة

نظام متقدم للتحليل والتنبؤ الذكي يتضمن نماذج متطورة لتحليل المبيعات وتنبؤ اتجاهات السوق وإدارة المخزون بكفاءة عالية.

## 🛠️ المكونات الرئيسية

### 1. 📈 محرك تحليل المبيعات (`sales_analysis.py`)

#### المميزات:
- **نماذج ARIMA** للتنبؤ بالاتجاهات الزمنية
- **نماذج LSTM** للتحليل العميق والتعلم الآلي
- **تحليل الأنماط الموسمية** الشامل
- **نماذج التنبؤ بالمخزون** 
- **نظام تحليل ROI والأداء** المالي
- **معالجة البيانات المفقودة** تلقائياً
- **ربط مع AI متقدم** للتحليل الذكي

#### الاستخدام:
```python
from celia_backend.app.utils.sales_analysis import SalesAnalysisEngine
import pandas as pd

# إنشاء محرك التحليل
analyzer = SalesAnalysisEngine()

# تحضير البيانات
data = pd.DataFrame({
    'date': pd.date_range('2023-01-01', periods=365),
    'sales': [1000 + np.random.normal(0, 100) for _ in range(365)]
})

# تدريب النماذج
analyzer.fit(data)

# التنبؤ للـ 30 يوم القادمة
predictions = analyzer.predict(data, periods=30)

# تحليل الموسمية
seasonality = analyzer.analyze_seasonality(data)

# تحليل ROI
roi_analysis = analyzer.analyze_roi_and_performance(data)
```

### 2. 📊 محلل الاتجاهات (`trend_analyzer.py`)

#### المميزات:
- **تحليل الاتجاهات اليومية/الشهرية/السنوية**
- **كشف الأنماط والمواسم** تلقائياً
- **توقعات الطلب** متقدمة
- **تحليل المنافسين والسوق**
- **توليد رؤى قابلة للتنفيذ**
- **تقييم المخاطر** التجاري

#### الاستخدام:
```python
from celia_backend.app.utils.trend_analyzer import TrendAnalyzer

# إنشاء محلل الاتجاهات
analyzer = TrendAnalyzer()

# التحليل الشامل
comprehensive_analysis = analyzer.get_comprehensive_analysis(data)

# تحليل الاتجاهات اليومية
daily_trends = analyzer.analyze_daily_trends(data)

# كشف الأنماط
patterns = analyzer.detect_patterns(data)

# توقعات الطلب
demand_forecasts = analyzer.predict_demand(data, prediction_periods=60)

# تحليل السوق والمنافسة
market_analysis = analyzer.analyze_market_competition(internal_data, competitor_data)
```

### 3. 📦 نظام التنبؤ بالمخزون (`inventory_prediction.py`)

#### المميزات:
- **نماذج التنبؤ بالمخزون** متقدمة
- **تحسين مستويات الطلب** باستخدام خوارزميات التحسين
- **نظام التجديد التلقائي** الذكي
- **تحليل ABC** للتصنيف الذكي
- **محاكاة السيناريوهات** المختلفة
- **حساب تكاليف المخزون** الشاملة

#### الاستخدام:
```python
from celia_backend.app.utils.inventory_prediction import (
    InventoryPredictionEngine, 
    InventoryItem, 
    InventoryCategory
)

# إنشاء محرك التنبؤ بالمخزون
engine = InventoryPredictionEngine()

# إنشاء عناصر المخزون
items = [
    InventoryItem(
        sku="PROD001",
        name="منتج سريع الحركة",
        category=InventoryCategory.FAST_MOVING,
        current_stock=500,
        unit_cost=10.0,
        lead_time_days=7,
        min_stock_level=100,
        max_stock_level=1000
    )
]

# تحميل البيانات
engine.load_inventory_data(items)

# التنبؤ بالطلب
forecast = engine.predict_demand("PROD001", 30)

# تحسين مستويات المخزون
optimization = engine.optimize_inventory_levels("PROD001")

# توليد توصيات إعادة الطلب
recommendations = engine.generate_reorder_recommendations()

# إنشاء التقرير الشامل
report = engine.generate_inventory_report()
```

## 🚀 التثبيت والإعداد

### 1. تثبيت المتطلبات

```bash
pip install -r requirements_analytics.txt
```

### 2. التحقق من الحالة

```python
import celia_backend.app.utils as utils

# التحقق من توفر جميع المكونات
status = utils.check_dependencies()
print(status)
```

### 3. تشغيل العرض التوضيحي

```python
import celia_backend.app.utils as utils

# تشغيل العرض التوضيحي الشامل
demo_results = utils.comprehensive_analytics_demo()
```

## 📊 النتائج والتقارير

### 1. تقارير تحليل المبيعات
- **التنبؤات متعددة النماذج** (ARIMA, LSTM, Random Forest)
- **تحليل الموسمية** مع قوة الموسمية
- **تحليل ROI** الشامل مع التوقعات المالية
- **تقييم المخاطر** ومؤشرات الأداء

### 2. تقارير الاتجاهات
- **الاتجاهات اليومية/الشهرية/السنوية**
- **كشف الأنماط** السلوكية والموسمية
- **توقعات الطلب** متدرجة المدى
- **تحليل السوق** والمنافسة

### 3. تقارير المخزون
- **توصيات إعادة الطلب** مرتبة حسب الأولوية
- **تحليل ABC** للتصنيف الذكي
- **حساب تكاليف المخزون** الشاملة
- **محاكاة السيناريوهات** المختلفة

## 🎯 أمثلة متقدمة

### مثال 1: تحليل شامل للمبيعات
```python
from celia_backend.app.utils.sales_analysis import SalesAnalysisEngine
import pandas as pd

# إنشاء بيانات واقعية
def create_realistic_sales_data():
    dates = pd.date_range('2022-01-01', '2024-01-01', freq='D')
    
    # إضافة اتجاه عام وموسمية وضوضاء
    trend = np.linspace(0, 500, len(dates))
    seasonal = 200 * np.sin(2 * np.pi * np.arange(len(dates)) / 365.25)
    noise = np.random.normal(0, 80, len(dates))
    sales = 1000 + trend + seasonal + noise
    
    return pd.DataFrame({'date': dates, 'sales': np.maximum(sales, 0)})

# الاستخدام
data = create_realistic_sales_data()
analyzer = SalesAnalysisEngine()
analyzer.fit(data)

# نتائج شاملة
results = {
    'predictions': analyzer.predict(data, 30),
    'seasonality': analyzer.analyze_seasonality(data),
    'roi_analysis': analyzer.analyze_roi_and_performance(data)
}
```

### مثال 2: تحليل متقدم للمخزون
```python
from celia_backend.app.utils.inventory_prediction import (
    InventoryPredictionEngine, InventoryItem, InventoryCategory
)

# إنشاء محاكاة واقعية للمخزون
def simulate_inventory_scenario():
    items = []
    
    # منتجات سريعة الحركة (A)
    for i in range(10):
        items.append(InventoryItem(
            sku=f"FAST_{i:03d}",
            name=f"منتج سريع {i}",
            category=InventoryCategory.FAST_MOVING,
            current_stock=np.random.randint(100, 500),
            unit_cost=np.random.uniform(5, 50),
            lead_time_days=np.random.randint(3, 10),
            min_stock_level=50,
            max_stock_level=1000
        ))
    
    # منتجات موسمية (B)
    for i in range(5):
        items.append(InventoryItem(
            sku=f"SEASON_{i:03d}",
            name=f"منتج موسمي {i}",
            category=InventoryCategory.SEASONAL,
            current_stock=np.random.randint(20, 200),
            unit_cost=np.random.uniform(20, 100),
            lead_time_days=np.random.randint(7, 21),
            min_stock_level=10,
            max_stock_level=500
        ))
    
    return items

# الاستخدام
engine = InventoryPredictionEngine()
items = simulate_inventory_scenario()
engine.load_inventory_data(items)

# إضافة بيانات طلب تاريخية
base_date = pd.Timestamp.now().date() - pd.Timedelta(days=90)
for item in items:
    for day in range(90):
        # محاكاة طلبات واقعية
        base_demand = np.random.poisson(5)  # طلب أساسي
        if item.category == InventoryCategory.SEASONAL:
            # إضافة موسمية للمنتجات الموسمية
            seasonal_factor = 1 + 0.5 * np.sin(2 * np.pi * day / 365)
            base_demand = int(base_demand * seasonal_factor)
        
        engine.add_demand_data(
            item.sku, 
            base_date + pd.Timedelta(days=day),
            max(0, base_demand)
        )

# تحليل شامل
report = engine.generate_inventory_report()
print(f"إجمالي المنتجات: {report['executive_summary']['total_items']}")
print(f"قيمة المخزون: {report['executive_summary']['total_value']:,.2f}")
print(f"العناصر المعرضة للخطر: {report['executive_summary']['items_at_risk']}")
```

### مثال 3: تحليل الاتجاهات المتقدم
```python
from celia_backend.app.utils.trend_analyzer import TrendAnalyzer
import pandas as pd

# تحليل شامل للاتجاهات
def comprehensive_trend_analysis():
    # إنشاء بيانات معقدة
    dates = pd.date_range('2023-01-01', '2024-01-01', freq='D')
    
    # محاكاة بيانات واقعية مع اتجاهات متعددة
    trend1 = np.linspace(0, 300, len(dates))
    trend2 = 100 * np.sin(2 * np.pi * np.arange(len(dates)) / 90)  # دورة 3 أشهر
    weekly_seasonal = 50 * np.sin(2 * np.pi * np.arange(len(dates)) / 7)  # نمط أسبوعي
    noise = np.random.normal(0, 40, len(dates))
    
    sales = 800 + trend1 + trend2 + weekly_seasonal + noise
    
    return pd.DataFrame({
        'date': dates,
        'sales': np.maximum(sales, 0)
    })

# الاستخدام
data = comprehensive_trend_analysis()
analyzer = TrendAnalyzer()

# التحليل الشامل
results = analyzer.get_comprehensive_analysis(data)

# طباعة النتائج الرئيسية
print("📊 ملخص التحليل الشامل:")
print(f"الاتجاه العام: {results['executive_summary']['overall_trend']}")
print(f"معدل النمو: {results['executive_summary']['growth_rate']:.2f}%")
print(f"قوة الاتجاه: {results['executive_summary']['trend_strength']:.1f}%")

print("\n🎯 التوصيات الرئيسية:")
for recommendation in results['actionable_insights'][:3]:
    print(f"- {recommendation['action']}")
```

## 🔧 التخصيص والتوسعة

### إضافة نماذج جديدة
```python
# تخصيص نموذج التنبؤ
class CustomForecaster:
    def __init__(self):
        self.model = YourCustomModel()
    
    def fit(self, data):
        # منطق التدريب المخصص
        pass
    
    def predict(self, periods):
        # منطق التنبؤ المخصص
        pass

# دمج النموذج الجديد
analyzer.models['custom'] = CustomForecaster()
```

### تخصيص معايير التحليل
```python
# تعديل مستوى الثقة
analyzer = SalesAnalysisEngine(confidence_level=0.90)

# تخصيص استراتيجيات المخزون
engine = InventoryPredictionEngine(confidence_level=0.98)
```

## 📈 مؤشرات الأداء الرئيسية (KPIs)

### مؤشرات المبيعات:
- **معدل النمو السنوي** (YoY Growth Rate)
- **دوران المخزون** (Inventory Turnover)
- **هامش الربح** (Profit Margin)
- **مستوى الخدمة** (Service Level)
- **دقة التنبؤ** (Forecast Accuracy)

### مؤشرات الاتجاهات:
- **اتجاه النمو** (Growth Trend)
- **قوة الموسمية** (Seasonality Strength)
- **مستوى التذبذب** (Volatility Level)
- **اتساق الأداء** (Performance Consistency)

### مؤشرات المخزون:
- **نسبة دوران المخزون** (Inventory Turnover Ratio)
- **مستوى المخزون الآمن** (Safety Stock Level)
- **تكلفة الاحتفاظ** (Holding Cost)
- **معدل نفاد المخزون** (Stockout Rate)

## 🚨 إدارة الأخطاء والتعامل مع الاستثناءات

جميع الوحدات تتضمن معالجة شاملة للأخطاء:

```python
try:
    # استخدام النظام
    results = analyzer.analyze_sales_data(data)
except ValueError as e:
    print(f"خطأ في البيانات: {e}")
except Exception as e:
    print(f"خطأ عام: {e}")
```

## 🔍 التتبع والتسجيل (Logging)

النظام يتضمن نظام تسجيل شامل:

```python
import logging

# إعداد مستوى التسجيل
logging.basicConfig(level=logging.INFO)

# أو تخصيص ملف السجل
logging.basicConfig(
    filename='analytics.log',
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
```

## 📚 الموارد والأدلة الإضافية

### المراجع العلمية:
- نماذج ARIMA: Box, G. E. P., & Jenkins, G. M. (2015)
- شبكات LSTM: Hochreiter, S., & Schmidhuber, J. (1997)
- نظرية التحكم بالمخزون: Silver, E. A., et al. (1998)

### المصادر التقنية:
- [Scikit-learn Documentation](https://scikit-learn.org/)
- [TensorFlow Tutorials](https://www.tensorflow.org/tutorials)
- [Pandas User Guide](https://pandas.pydata.org/docs/user_guide/)

## 🤝 المساهمة والتطوير

للمساهمة في تطوير النظام:

1. Fork المشروع
2. إنشاء branch جديد للميزة
3. تطبيق الاختبارات
4. إرسال Pull Request

## 📄 الترخيص

هذا المشروع مرخص تحت [MIT License](LICENSE)

## 🆘 الدعم والمساعدة

للحصول على الدعم:
- راجع الوثائق أعلاه
- اطلع على الأمثلة المتوفرة
- تحقق من سجل الأخطاء والمشاكل المعروفة

---

**تم التطوير بواسطة فريق الذكاء الاصطناعي المتقدم** 🚀