# نظام التكامل الآمن مع Google Sheets 🔗

نظام شامل وآمن للتكامل مع Google Sheets يشمل القراءة والكتابة والتزامن مع البيانات من مصادر متعددة.

## 🌟 المميزات الرئيسية

### 🔒 الأمان
- استخدام مفاتيح الخدمة آمنة من المتغيرات البيئية
- تجنب حفظ المفاتيح في ملفات الكود
- التحقق من صحة جميع المدخلات
- معالجة آمنة للأخطاء والاستثناءات
- حماية من هجمات XSS و SQL Injection

### 📊 إدارة البيانات
- قراءة وكتابة البيانات من/إلى Google Sheets
- مزامنة تلقائية مع جداول البيانات
- نظام تخزين مؤقت للبيانات (Cache)
- إنشاء نسخ احتياطية للبيانات
- معالجة الأخطاء مع إعادة المحاولة

### 🔄 دمج البيانات
- دمج البيانات من مصادر متعددة
- تنظيف وتجهيز البيانات
- التحقق من جودة البيانات
- قواعد مخصصة للتحقق من صحة البيانات
- تحويل البيانات لصيغ مختلفة

## 📁 هيكل المشروع

```
celia_backend/
├── app/
│   ├── models/
│   │   ├── external_data.py          # نماذج البيانات الخارجية
│   │   └── __init__.py
│   └── utils/
│       ├── google_sheets_sync.py      # تكامل Google Sheets الآمن
│       ├── data_integrator.py         # دمج وتنظيف البيانات
│       └── __init__.py
├── examples/
│   └── complete_example.py            # مثال شامل
├── requirements.txt                   # التبعيات
└── README.md                          # هذا الملف
```

## 🚀 التثبيت والإعداد

### 1. تثبيت التبعيات

```bash
pip install -r requirements.txt
```

### 2. إعداد مفاتيح Google Sheets

أنشئ ملف `.env` أو اضبط المتغيرات البيئية:

```bash
# ملف .env
GOOGLE_SERVICE_ACCOUNT_JSON='{"type": "service_account", ...}'

# أو متغير بيئي
export GOOGLE_SERVICE_ACCOUNT_JSON='{"type": "service_account", ...}'
```

### 3. إعداد مفتاح الخدمة في Google Cloud Console

1. اذهب إلى [Google Cloud Console](https://console.cloud.google.com/)
2. أنشئ مشروع جديد أو اختر مشروع موجود
3. فعّل Google Sheets API
4. أنشئ حساب خدمة (Service Account)
5. قم بتنزيل ملف المفتاح بصيغة JSON
6. انسخ محتوى الملف إلى المتغير البيئي

## 📖 الاستخدام

### مثال بسيط - قراءة البيانات

```python
from app.utils.google_sheets_sync import read_from_sheets

# قراءة البيانات من جدول
data = read_from_sheets(
    spreadsheet_id="your_spreadsheet_id",
    sheet_name="العملاء"
)

print(f"تم قراءة {len(data)} صف من البيانات")
for row in data:
    print(row)
```

### مثال متقدم - تكامل شامل

```python
from app.models.external_data import ExternalDataSource, DataSourceType
from app.utils.google_sheets_sync import SecureGoogleSheets
from app.utils.data_integrator import DataIntegrator, DataCleaningConfig

# إنشاء نظام التكامل
integrator = DataIntegrator()

# إنشاء مصدر بيانات
source = ExternalDataSource(
    name="جدول العملاء",
    source_type=DataSourceType.GOOGLE_SHEETS,
    connection_config={
        "spreadsheet_id": "your_spreadsheet_id",
        "sheet_name": "العملاء"
    }
)

# قراءة البيانات
client = SecureGoogleSheets()
config = GoogleSheetsConfig(
    spreadsheet_id="your_spreadsheet_id",
    sheet_name="العملاء"
)

data = client.read_data(config)

# تحويل إلى نماذج البيانات
records = []
for row in data:
    record = DataRecord(
        source_id=source.id,
        raw_data=row
    )
    records.append(record)

# إضافة إلى نظام الدمج
integrator.add_source("customers", records)

# التحقق من جودة البيانات
validation_results = integrator.validate_data("customers")

# إنشاء مجموعة البيانات الموحدة
df = integrator.generate_integrated_dataset(["customers"])

# تصدير البيانات
export_file = integrator.export_data(["customers"], "json")
```

## 🔧 الفئات الرئيسية

### SecureGoogleSheets

فئة آمنة للتعامل مع Google Sheets:

```python
client = SecureGoogleSheets()

# التحقق من الاتصال
is_connected, message = client.validate_connection(config)

# قراءة البيانات
data = client.read_data(config)

# كتابة البيانات
success = client.write_data(config, data)

# إضافة البيانات
success = client.append_data(config, data)

# مسح النطاق
success = client.clear_range(config)

# إنشاء نسخة احتياطية
backup_path = client.backup_data(config)

# مزامنة البيانات
sync_log = client.sync_data(source, config)
```

### DataIntegrator

نظام دمج وتنظيف البيانات:

```python
integrator = DataIntegrator()

# إضافة مصدر بيانات
integrator.add_source("source1", records, cleaning_config)

# التحقق من صحة البيانات
results = integrator.validate_data("source1")

# دمج مصادر متعددة
merged_data = integrator.merge_sources(["source1", "source2"])

# إنشاء مجموعة البيانات الموحدة
df = integrator.generate_integrated_dataset(["source1", "source2"])

# حساب مقاييس الجودة
metrics = integrator.calculate_metrics(["source1"])

# تصدير البيانات
export_file = integrator.export_data(["source1"], "json")
```

### النماذج (Models)

نماذج البيانات الأساسية:

```python
from app.models.external_data import (
    ExternalDataSource,    # مصدر البيانات الخارجي
    DataRecord,           # سجل البيانات
    SyncLog,              # سجل المزامنة
    DataValidationRule,   # قاعدة التحقق
    GoogleSheetsConfig,   # إعدادات Google Sheets
    DataMetrics           # مقاييس البيانات
)
```

## ⚙️ الإعدادات المتقدمة

### تنظيف البيانات

```python
from app.utils.data_integrator import DataCleaningConfig, CleaningLevel

config = DataCleaningConfig(
    cleaning_level=CleaningLevel.ADVANCED,
    remove_duplicates=True,
    handle_missing_values="fill_na",
    fill_method="forward_fill",
    text_case="none",
    trim_whitespace=True,
    remove_special_chars=True,
    validate_types=True,
    normalize_dates=True
)
```

### قواعد التحقق

```python
from app.utils.data_integrator import create_validation_rule, DataType

rules = [
    create_validation_rule("name", "required"),
    create_validation_rule("age", "type", {"type": DataType.INTEGER}),
    create_validation_rule("email", "pattern", {"regex": r'^[^@]+@[^@]+\.[^@]+$'}),
    create_validation_rule("phone", "pattern", {"regex": r'^(\+?966|0)?[5-9]\d{8}$'})
]

integrator.add_validation_rules("source1", rules)
```

## 🛡️ الأمان والحماية

### 1. حماية المفاتيح
- استخدام متغيرات البيئة للمفاتيح
- عدم حفظ المفاتيح في ملفات الكود
- تشفير البيانات الحساسة

### 2. التحقق من المدخلات
```python
# التحقق من صحة الإعدادات
if not self._validate_sheet_config(config):
    raise ValueError("إعدادات الورقة غير صحيحة")

# التحقق من أنواع البيانات
detected_type = self._detect_data_type(value)
```

### 3. معالجة الأخطاء
```python
try:
    result = self.service.spreadsheets().values().get(...).execute()
except HttpError as e:
    if e.resp.status == 429:  # Rate limit
        wait_time = self._retry_delay * (2 ** attempt)
        time.sleep(wait_time)
        continue
```

### 4. التطهير من الهجمات
- تنظيف النصوص من علامات HTML
- التحقق من القيم المدخلة
- استخدام expressions منتظمة آمنة

## 📊 المراقبة والتسجيل

### نظام التسجيل

```python
import logging

logger = logging.getLogger(__name__)

# تسجيل العمليات
logger.info("تم قراءة البيانات بنجاح")
logger.warning("تحذير: البيانات فارغة")
logger.error("خطأ في الاتصال بالجدول")
```

### مقاييس الأداء

```python
# حساب مقاييس الجودة
metrics = integrator.calculate_metrics(["source1"])

print(f"درجة الجودة: {metrics.quality_score:.1f}%")
print(f"السجلات الصحيحة: {metrics.valid_records}")
print(f"السجلات الفاشلة: {metrics.invalid_records}")
```

## 🧪 الاختبار

### تشغيل الأمثلة

```bash
cd celia_backend
python examples/complete_example.py
```

### اختبار الاتصال

```python
from app.utils.google_sheets_sync import create_sheets_client

client = create_sheets_client()
is_connected, message = client.validate_connection(config)
print(f"الاتصال: {message}")
```

## 📋 قائمة المهام والتطوير المستقبلي

### ✅ مكتمل
- [x] فئة SecureGoogleSheets الآمنة
- [x] نظام قراءة وكتابة البيانات
- [x] نظام المزامنة التلقائية
- [x] معالجة الأخطاء المتقدمة
- [x] نظام التخزين المؤقت
- [x] نظام دمج البيانات
- [x] تنظيف وتجهيز البيانات
- [x] التحقق من جودة البيانات
- [x] نماذج البيانات الخارجية
- [x] تتبع مصادر البيانات
- [x] إعدادات المزامنة

### 🔄 قيد التطوير
- [ ] دعم مصادر البيانات الأخرى (CSV, Excel, REST API)
- [ ] واجهة ويب للإدارة
- [ ] تصدير البيانات بصيغ متعددة
- [ ] جدولة المزامنة التلقائية
- [ ] نظام الإشعارات
- [ ] تحليل البيانات والإحصائيات
- [ ] النسخ الاحتياطي التلقائي
- [ ] مراقبة الأداء

### 📋 مخطط للمستقبل
- [ ] دعم قواعد البيانات المتقدمة
- [ ] تكامل مع خدمات السحابة الأخرى
- [ ] خوارزميات تعلم آلي لتحسين جودة البيانات
- [ ] واجهة برمجة تطبيقات RESTful
- [ ] نظام إدارة المستخدمين والصلاحيات

## 🤝 المساهمة

للمساهمة في المشروع:

1. Fork المشروع
2. أنشئ فرع للميزة الجديدة (`git checkout -b feature/AmazingFeature`)
3. Commit التغييرات (`git commit -m 'Add some AmazingFeature'`)
4. Push للفرع (`git push origin feature/AmazingFeature`)
5. افتح Pull Request

## 📄 الترخيص

هذا المشروع مرخص تحت رخصة MIT - انظر ملف [LICENSE](LICENSE) للتفاصيل.

## 🆘 الدعم والمساعدة

للحصول على المساعدة:

1. راجع التوثيق أعلاه
2. تحقق من الأمثلة في مجلد `examples/`
3. ابحث في مشاكل GitHub الموجودة
4. أنشئ Issue جديد للمشاكل أو الأسئلة

## 📞 التواصل

- **المطور**: [اسمك]
- **البريد الإلكتروني**: your.email@example.com
- **GitHub**: [@yourusername]

---

**ملاحظة**: تأكد من إعداد مفتاح Google Sheets API بشكل صحيح قبل استخدام النظام. راجع قسم الإعداد أعلاه للتفاصيل.