# دليل تطوير APIs التحليل والتنبؤ - CELIA FASHION

## نظرة عامة
تم تطوير مجموعة متقدمة من APIs للتحليل والتنبؤ في نظام CELIA FASHION تشمل:

## 📊 1. Analytics APIs (`/api/analytics`)

### ✅ APIs المطورة:

#### 🔮 توقع المبيعات
```http
POST /api/analytics/sales-forecast
```
**الوصف**: توقع المبيعات باستخدام الذكاء الاصطناعي
**المتغيرات المطلوبة**:
- `forecast_period`: فترة التوقع (7d, 30d, 90d, 180d, 365d)
- `product_categories`: قائمة فئات المنتجات (اختيارية)
- `include_seasonal`: تضمين التحليل الموسمي (افتراضي: true)
- `confidence_level`: مستوى الثقة (0.5-0.95)

**مثال على الطلب**:
```json
{
    "forecast_period": "30d",
    "product_categories": ["ملابس نسائية", "إكسسوارات"],
    "include_seasonal": true,
    "confidence_level": 0.85
}
```

**استجابة متوقعة**:
```json
{
    "success": true,
    "data": {
        "forecast_period": "30d",
        "predicted_revenue": 145750.25,
        "predicted_orders": 875,
        "confidence_score": 0.85,
        "trends": [
            {"trend": "نمو سريع", "percentage": 15}
        ],
        "recommendations": [
            "زيادة الاستثمار في التسويق",
            "تطوير استراتيجيات زيادة التحويلات"
        ],
        "generated_at": "2025-11-01T05:23:24"
    }
}
```

#### 📈 تحليل الاتجاهات
```http
GET /api/analytics/trends
```
**الوصف**: تحليل شامل للاتجاهات والأنماط
**المتغيرات**:
- `timeframe`: النطاق الزمني (7d, 30d, 90d, 180d, 365d)
- `category`: فئة المنتجات (اختيارية)
- `include_forecasting`: تضمين التوقعات (افتراضي: true)

#### 💰 تحليل ROI
```http
POST /api/analytics/roi-analysis
```
**الوصف**: تحليل العائد على الاستثمار
**المتغيرات المطلوبة**:
- `investment_amount`: مبلغ الاستثمار (> 0)
- `timeframe_days`: المدة بالأيام (1-365)
- `campaign_type`: نوع الحملة (general, social_media, search)
- `include_competitor_analysis`: تضمين تحليل المنافسين (افتراضي: true)

#### 🌡️ الأنماط الموسمية
```http
GET /api/analytics/seasonal-patterns
```
**الوصف**: تحليل الأنماط الموسمية للمبيعات
**المتغيرات**:
- `year`: السنة المراد تحليلها (اختيارية)
- `include_forecast`: تضمين التوقعات (افتراضي: true)

#### 📦 توقع المخزون
```http
POST /api/analytics/inventory-prediction
```
**الوصف**: توقع احتياجات المخزون الذكية
**المتغيرات المطلوبة**:
- `prediction_days`: أيام التوقع (7-180)
- `categories`: قائمة الفئات (اختيارية)
- `stock_levels`: مستويات المخزون الحالية (مطلوبة)

**مثال**:
```json
{
    "prediction_days": 30,
    "categories": ["ملابس نسائية"],
    "stock_levels": {
        "قميص قطني": 50,
        "بنطلون جينز": 25,
        "فستان صيفي": 15
    }
}
```

#### 🎯 بيانات لوحة المعلومات
```http
GET /api/analytics/dashboard-data
```
**الوصف**: بيانات شاملة لواجهة لوحة المعلومات
**المتغيرات**:
- `range`: النطاق الزمني (1d, 7d, 30d, 90d, 365d)
- `widgets`: عناصر الواجهة المطلوبة (مفصولة بفاصلة)
- `refresh_rate`: معدل التحديث بالثواني (5-300)

### 🔧 مميزات إضافية:
- **Rate Limiting**: محدد معدل للطلبات (60 طلب/دقيقة)
- **Real-time Updates**: WebSocket للتحديثات المباشرة
- **Export Functions**: تصدير البيانات بصيغ مختلفة (JSON, CSV, PDF)
- **Health Monitoring**: مراقبة صحة النظام

---

## 🤖 2. AI Insights APIs (`/api/ai`)

### ✅ APIs المطورة:

#### 🔍 تحليل Gemini
```http
POST /api/ai/gemini-analysis
```
**الوصف**: تحليل ذكي للمحتوى باستخدام Google Gemini
**المتغيرات المطلوبة**:
- `content`: المحتوى المراد تحليله
- `analysis_type`: نوع التحليل (general, comprehensive)
- `include_recommendations`: تضمين التوصيات (افتراضي: true)
- `context`: السياق الإضافي (اختيارية)

**مثال على الطلب**:
```json
{
    "content": "مقال عن أحدث ترندات الموضة للصيف 2025",
    "analysis_type": "comprehensive",
    "include_recommendations": true,
    "context": {
        "target_audience": "women_25_40",
        "content_length": "medium"
    }
}
```

#### 📊 تقرير NotebookLLM
```http
POST /api/ai/notebook-llm-report
```
**الوصف**: توليد تقارير متقدمة باستخدام NotebookLLM
**المتغيرات المطلوبة**:
- `topic`: موضوع التقرير
- `data_sources`: مصادر البيانات (sales_data, product_performance, customer_behavior)
- `report_length`: طول التقرير (short, medium, long)
- `include_charts`: تضمين الرسوم البيانية (افتراضي: true)
- `target_audience`: الجمهور المستهدف

#### 🎯 التوصيات الذكية
```http
GET /api/ai/recommendations
```
**الوصف**: توصيات ذكية متقدمة للأعمال
**المتغيرات**:
- `category`: فئة التوصيات (sales, products, marketing, inventory)
- `priority`: أولوية التوصيات (all, عالية, متوسطة, منخفضة)
- `limit`: عدد التوصيات (1-50)

#### 📈 رؤى السوق
```http
POST /api/ai/market-insights
```
**الوصف**: تحليل رؤى السوق باستخدام الذكاء الاصطناعي
**المتغيرات**:
- `industry`: الصناعة (fashion, retail, etc.)
- `region`: المنطقة (arab, international)
- `timeframe`: الإطار الزمني (month, quarter, year)
- `include_competitors`: تضمين تحليل المنافسين (افتراضي: true)

#### 🔧 فحص حالة AI
```http
GET /api/ai/ai-status
```
**الوصف**: مراقبة حالة خدمات الذكاء الاصطناعي

### 🔒 مميزات الأمان:
- **Rate Limiting مخصص**: حدود مختلفة لكل نوع AI
- **User Authentication**: مصادقة مطلوبة
- **Usage Monitoring**: مراقبة الاستخدام
- **Error Handling**: معالجة أخطاء شاملة

---

## 📊 3. Google Sheets Sync APIs (`/api/sheets`)

### ✅ APIs المطورة:

#### 🔄 مزامنة البيانات
```http
POST /api/sheets/sync
```
**الوصف**: مزامنة البيانات مع Google Sheets
**المتغيرات المطلوبة**:
- `sheet_id`: معرف جدول البيانات
- `data_source`: مصدر البيانات (sales, inventory, customers)
- `worksheet_name`: اسم ورقة العمل (افتراضي: "Sheet1")
- `sync_mode`: وضع المزامنة (append, replace, update)
- `include_headers`: تضمين العناوين (افتراضي: true)
- `batch_size`: حجم الدفعة (1-10000)

**مثال على الطلب**:
```json
{
    "sheet_id": "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
    "worksheet_name": "Sales_Data",
    "data_source": "sales",
    "sync_mode": "append",
    "include_headers": true,
    "batch_size": 1000
}
```

#### 📋 حالة المزامنة
```http
GET /api/sheets/status/{sync_id}
```
**الوصف**: مراقبة حالة عملية المزامنة
**المتغيرات**: `sync_id`: معرف عملية المزامنة

#### 📤 تصدير البيانات
```http
POST /api/sheets/export
```
**الوصف**: تصدير البيانات إلى Google Sheets
**المتغيرات المطلوبة**:
- `data_type`: نوع البيانات (sales, products, customers)
- `date_range`: النطاق الزمني (7d, 30d, 90d, 180d, 365d)
- `format`: تنسيق التصدير (xlsx, csv, json)
- `filters`: المرشحات (اختيارية)

**مثال**:
```json
{
    "data_type": "sales",
    "date_range": "30d",
    "format": "xlsx",
    "filters": {
        "status": "completed",
        "min_amount": 100
    }
}
```

#### 📥 استيراد البيانات
```http
POST /api/sheets/import-data
```
**الوصف**: استيراد البيانات من Google Sheets
**المتغيرات المطلوبة**:
- `sheet_id`: معرف جدول البيانات
- `target_table`: الجدول المستهدف
- `column_mapping`: خريطة الأعمدة
- `validation_rules`: قواعد التحقق (اختيارية)

**مثال**:
```json
{
    "sheet_id": "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
    "worksheet_name": "New_Products",
    "target_table": "products",
    "column_mapping": {
        "اسم المنتج": "name",
        "SKU": "sku",
        "السعر": "price",
        "الكمية": "quantity"
    },
    "validation_rules": {
        "name": {"min_length": 3, "max_length": 255},
        "price": {"min_value": 0}
    }
}
```

#### 📜 تاريخ المزامنة
```http
GET /api/sheets/sync-history
```
**الوصف**: جلب تاريخ عمليات المزامنة
**المتغيرات**:
- `limit`: عدد النتائج (1-100)
- `offset`: البداية

#### 🔗 اختبار الاتصال
```http
GET /api/sheets/connection-test
```
**الوصف**: اختبار الاتصال بـ Google Sheets

#### 📋 قوالب المزامنة
```http
GET /api/sheets/sync-templates
```
**الوصف**: الحصول على قوالب المزامنة الجاهزة

### 🛠️ مميزات المزامنة:
- **Progress Tracking**: تتبع تقدم المزامنة
- **Error Handling**: معالجة أخطاء شاملة
- **Batch Processing**: معالجة دفعية للبيانات الكبيرة
- **Validation**: التحقق من صحة البيانات
- **Template System**: نظام قوالب جاهزة

---

## 🔧 التثبيت والإعداد

### 1. تحديث المتطلبات
```bash
pip install fastapi uvicorn pydantic sqlalchemy python-multipart google-api-python-client google-auth-httplib2 google-auth-oauthlib
```

### 2. إعداد المتغيرات البيئية
```env
# Google Sheets API
GOOGLE_SHEETS_CREDENTIALS_PATH=/path/to/credentials.json
GOOGLE_SHEETS_TOKEN_PATH=/path/to/token.json

# AI Services
GOOGLE_AI_API_KEY=your_gemini_api_key
NOTEBOOK_LLM_ENDPOINT=your_notebook_llm_endpoint

# Database
DATABASE_URL=sqlite:///./celia_fashion.db
```

### 3. تسجيل APIs في main.py
تم تحديث الملف `main.py` ليتضمن:
- `ai_insights_router` مع prefix `/api/ai`
- `google_sheets_router` مع prefix `/api/sheets`
- تحديث `analytics_router` مع prefix `/api/analytics`

---

## 📚 أمثلة الاستخدام

### 1. توقع المبيعات
```python
import requests

response = requests.post('/api/analytics/sales-forecast', json={
    "forecast_period": "30d",
    "include_seasonal": True,
    "confidence_level": 0.85
})

data = response.json()
print(f"الإيراد المتوقع: {data['predicted_revenue']}")
```

### 2. تحليل المحتوى بـ Gemini
```python
response = requests.post('/api/ai/gemini-analysis', json={
    "content": "مقال عن الموضة المستدامة",
    "analysis_type": "comprehensive"
})

analysis = response.json()
print(f"نقاط القراءة: {analysis['insights']['readability']['score']}")
```

### 3. مزامنة بيانات المبيعات
```python
response = requests.post('/api/sheets/sync', json={
    "sheet_id": "your_sheet_id",
    "data_source": "sales",
    "include_headers": True
})

sync_info = response.json()
print(f"معرف المزامنة: {sync_info['sync_id']}")
```

---

## 🔒 الأمان والحماية

### Rate Limiting مطبق على:
- **Analytics APIs**: 60 طلب/دقيقة
- **AI APIs**: حدود مختلفة لكل نوع (Gemini: 20/ساعة، NotebookLLM: 10/ساعة)
- **Sheets APIs**: 30 طلب/دقيقة

### Authentication مطلوب:
- جميع APIs تتطلب مصادقة except الصحة العامة
- يجب أن يكون المستخدم Admin للـ AI Insights و Sheets
- يمكن للمستخدم العادي استخدام بعض APIs الأساسية

---

## 📊 مراقبة الأداء

### Health Checks متوفرة:
- `/api/analytics/health`
- `/api/ai/ai-status`
- `/api/sheets/connection-test`

### Metrics متعقبة:
- عدد الطلبات
- وقت الاستجابة
- معدل النجاح
- استخدام Rate Limits

---

## 🐛 معالجة الأخطاء

جميع APIs تستخدم نظام موحد لمعالجة الأخطاء:
- **400**: Bad Request - بيانات خاطئة
- **401**: Unauthorized - غير مصرح
- **403**: Forbidden - لا يملك صلاحيات
- **429**: Too Many Requests - تجاوز حد الطلبات
- **500**: Internal Server Error - خطأ في الخادم

### مثال على رد خطأ:
```json
{
    "error": true,
    "message": "تم تجاوز حد الطلبات المسموح",
    "status_code": 429,
    "timestamp": "2025-11-01T05:23:24"
}
```

---

## 🚀 التطوير المستقبلي

### تحسينات مقترحة:
1. **Caching**: إضافة ذاكرة تخزين مؤقت للنتائج
2. **Webhooks**: إشعارات فورية للتحديثات
3. **Batch Operations**: معالجة دفعية للعمليات المتعددة
4. **Advanced Analytics**: تحليلات أكثر تطوراً
5. **Machine Learning Models**: نماذج ML مخصصة

### APIs إضافية:
- **ML Pipeline APIs**: إدارة خطوط إنتاج التعلم الآلي
- **Data Pipeline APIs**: إدارة تدفق البيانات
- **Report Automation**: أتمتة التقارير المجدولة

---

## 📞 الدعم التقني

لأي استفسارات حول APIs الجديدة:
- **التوثيق**: `/api/docs`
- **Logs**: مراجعة ملفات السجل
- **Health Monitoring**: استخدام endpoints الفحص

تم إنجاز التطوير بنجاح! 🎉
