# AI Articles Utilities
# أدوات الذكاء الاصطناعي لتوليد المقالات

هذه الحزمة تحتوي على أدوات الذكاء الاصطناعي المتقدمة لتوليد وتحسين المقالات والمحتوى لمتجر الأزياء CELIA.

## الوظائف الرئيسية

### 1. توليد محتوى المقالات
```python
from app.utils.ai_articles import generate_article_content

article = generate_article_content(
    keywords=["أزياء شتوية", "ملابس كاجوال", "موضة 2025"],
    title="دليل الأزياء الشتوية 2025",
    article_type="fashion",
    target_length=800,
    tone="professional"
)
```

### 2. استخراج الكلمات المفتاحية من المنتجات
```python
from app.utils.ai_articles import extract_keywords_from_product

product_data = {
    "name": "فستان كاجوال قطني",
    "category": "فساتين",
    "brand": "إيلي صعب",
    "description": "فستان قطني مريح ومناسب للاستخدام اليومي"
}

keywords = extract_keywords_from_product(product_data)
```

### 3. الحصول على ترندات الموضة
```python
from app.utils.ai_articles import get_fashion_trends

trends = get_fashion_trends(
    season="winter",
    category="clothing",
    region="arab"
)
```

### 4. تحسين المحتوى لمحركات البحث
```python
from app.utils.ai_articles import optimize_content_for_seo

seo_result = optimize_content_for_seo(
    content="محتوى المقال...",
    target_keywords=["كلمات مفتاحية"],
    content_type="article"
)
```

## الملفات

- **`ai_articles.py`** - الوظائف الرئيسية لتوليد المقالات
- **`examples.py`** - أمثلة عملية للاستخدام
- **`__init__.py`** - إعدادات الحزمة

## المتطلبات

تأكد من تثبيت المكتبات المطلوبة:
```bash
pip install openai requests loguru
```

## إعداد OpenAI API

ضع مفتاح OpenAI API في متغيرات البيئة:
```bash
export OPENAI_API_KEY="your-api-key-here"
```

## الأمثلة

لتجربة الأمثلة، قم بتشغيل:
```bash
python app/utils/examples.py
```

## المميزات

- ✅ توليد محتوى عربي احترافي
- ✅ تحليل SEO متقدم  
- ✅ استخراج الكلمات المفتاحية تلقائياً
- ✅ الحصول على ترندات الموضة
- ✅ تحسين المحتوى لمحركات البحث
- ✅ دعم دفعات متعددة
- ✅ معالجة الأخطاء المتقدمة
- ✅ نظام سجلات شامل

## المساهمة

للمساهمة في تطوير هذه الأدوات، يرجى:
1. إنشاء fork للمشروع
2. إنشاء branch جديد للميزة
3. إجراء التعديلات واختبارها
4. إرسال pull request

## الترخيص

هذا المشروع مرخص تحت رخصة MIT.