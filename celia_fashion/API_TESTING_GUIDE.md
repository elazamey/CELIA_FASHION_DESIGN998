# 🧪 دليل اختبار APIs Celia Fashion

## 📋 اختبار الخدمات المتاحة

### 1. 🟢 **اختبار Supabase (جاهز 100%)**

```bash
# اختبار الاتصال الأساسي
curl -X GET "https://fgmrxrjncemhtftdmwyy.supabase.co/rest/v1/" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZnbXJ4cmpuY2VtaHRmdGRtd3l5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE4OTA3MzksImV4cCI6MjA3NzQ2NjczOX0.ZKYbOSTFoJ1phs0rrE4gP_cIaGEkQl5o0wlpj-2f-2E" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZnbXJ4cmpuY2VtaHRmdGRtd3l5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE4OTA3MzksImV4cCI6MjA3NzQ2NjczOX0.ZKYbOSTFoJ1phs0rrE4gP_cIaGEkQl5o0wlpj-2f-2E"

# اختبار جدول المنتجات
curl -X GET "https://fgmrxrjncemhtftdmwyy.supabase.co/rest/v1/products" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# اختبار جدول المستخدمين
curl -X GET "https://fgmrxrjncemhtftdmwyy.supabase.co/rest/v1/users" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**النتيجة المتوقعة:** استجابة JSON مع بيانات قاعدة البيانات

### 2. 🟡 **اختبار OpenAI والذكاء الاصطناعي (يحتاج التحقق من المفتاح)**

```bash
# اختبار صحة OpenAI API
curl -X GET "https://api.openai.com/v1/models" \
  -H "Authorization: Bearer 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" \
  -H "Content-Type: application/json"

# اختبار الدردشة الذكية
curl -X POST "https://api.openai.com/v1/chat/completions" \
  -H "Authorization: Bearer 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" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-3.5-turbo",
    "messages": [
      {
        "role": "user",
        "content": "مرحباً، كيف يمكنني مساعدتك في التسوق اليوم؟"
      }
    ],
    "max_tokens": 50
  }'

# اختبار التوصيات الذكية
curl -X POST "https://api.openai.com/v1/chat/completions" \
  -H "Authorization: Bearer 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" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-3.5-turbo",
    "messages": [
      {
        "role": "system",
        "content": "أنت مساعد ذكي لمتجر أزياء. اقترح منتجات مناسبة للعميل."
      },
      {
        "role": "user",
        "content": "أريد فستان أنيق للمناسبات الرسمية"
      }
    ],
    "max_tokens": 100
  }'
```

**الاستجابات المتوقعة:** 
- `200 OK` مع JSON response يحتوي على `choices`
- نموذج الذكاء الاصطناعي (gpt-3.5-turbo) يعمل بشكل مثالي

**⚠️ ملاحظة مهمة:** تحقق من صحة المفتاح في OpenAI Dashboard

### 3. 🟡 **اختبار Google Sheets (يحتاج إعداد)**

**المتطلبات:**
1. تفعيل Google Sheets API في Google Cloud Console
2. إنشاء Service Account أو OAuth2 credentials
3. إضافة Google API Key إلى .env.local

### 4. 🟡 **اختبار Google Maps (يحتاج تفعيل)**

```bash
# بعد إعداد API Key
# مزامنة بيانات المبيعات
curl -X POST "http://localhost:8000/api/sheets/sync" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sheet_id": "your_google_sheet_id",
    "data_source": "sales",
    "sync_mode": "append",
    "include_headers": true
  }'

# تصدير البيانات
curl -X POST "http://localhost:8000/api/sheets/export" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "data_type": "products",
    "date_range": "30d"
  }'
```

### 3. 🟢 **اختبار Backend APIs (محلياً)**

```bash
# تشغيل Backend
cd celia_backend
python run_backend.py

# اختبار APIs المختلفة
# تحليل Gemini
curl -X POST "http://localhost:8000/api/ai/gemini-analysis" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "تحليل مبيعات هذا الشهر",
    "analysis_type": "sales_trends"
  }'

# NotebookLLM Report
curl -X POST "http://localhost:8000/api/ai/notebook-llm-report" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "تحليل الأداء",
    "data_sources": ["sales", "products"],
    "report_length": "medium"
  }'

# رؤى السوق
curl -X POST "http://localhost:8000/api/ai/market-insights" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "industry": "fashion",
    "region": "arab",
    "timeframe": "quarter"
  }'
```

### 4. 🟢 **اختبار Frontend (محلياً)**

```bash
# تشغيل Frontend
cd celia_frontend
npm run dev

# اختبار صفحات مختلفة
# الصفحة الرئيسية
curl -X GET "http://localhost:3000"

# لوحة التحكم الإدارية
curl -X GET "http://localhost:3000/admin" \
  -H "Cookie: admin_token=YOUR_ADMIN_TOKEN"

# صفحة المنتجات
curl -X GET "http://localhost:3000/products"

# صفحة البحث الذكي
curl -X GET "http://localhost:3000/search?q=قميص"
```

## 🔧 إعداد الخدمات المفقودة

### تفعيل Google Sheets Integration:

1. **إنشاء Google Cloud Project:**
   - اذهب إلى [Google Cloud Console](https://console.cloud.google.com/)
   - أنشئ مشروع جديد
   - فعّل Google Sheets API

2. **إنشاء Service Account:**
   ```bash
   # تحميل JSON credentials
   # إضافة GOOGLE_SHEETS_API_KEY إلى .env.local
   GOOGLE_SHEETS_API_KEY=your_service_account_json_key
   ```

3. **تحديث Backend:**
   ```python
   # في celia_backend/app/services/google_sheets_service.py
   import os
   from google.oauth2 import service_account
   
   # إضافة authentication code
   credentials = service_account.Credentials.from_service_account_file(
       os.getenv('GOOGLE_SHEETS_API_KEY')
   )
   ```

### إضافة Notion Book Bot:

1. **إنشاء Notion Integration:**
   - اذهب إلى [Notion Developers](https://developers.notion.com/)
   - إنشاء Integration جديد
   - إنشاء Database للحسابات

2. **تطوير Notion Service:**
   ```python
   # celia_backend/app/services/notion_service.py
   import os
   from notion_client import Client
   
   class NotionService:
       def __init__(self):
           self.client = Client(auth=os.getenv('NOTION_API_KEY'))
           
       async def sync_book_data(self, book_id: str):
           # مزامنة بيانات الكتاب
           pass
   ```

## 📊 مراقب الأداء

### استخدام الأدوات المتاحة:

1. **Google Analytics:** `G-XXXXXXXXXX` (في GitHub Secrets)
2. **Facebook Pixel:** `123456789012345` (في GitHub Secrets)  
3. **Hotjar:** `123456` (في GitHub Secrets)

### مراقبة APIs:

```bash
# مراقبة زمن الاستجابة
time curl -X GET "https://fgmrxrjncemhtftdmwyy.supabase.co/rest/v1/products"

# مراقبة استهلاك quota
# Supabase Dashboard → Usage → API Calls
```

## 🎯 الخلاصة

**جاهز للاختبار الآن:**
- ✅ Supabase (قاعدة البيانات)
- ✅ Backend APIs (محلياً)
- ✅ Frontend (محلياً)
- 🟡 OpenAI & NotebookLLM (يحتاج التحقق من صحة المفتاح)
- ✅ Google Sheets (يحتاج Google API Key)
- ✅ Notion Book Bot (غير موجود - يحتاج تطوير)

## 🤖 دليل الذكاء الاصطناعي الشامل

### الميزات الذكية المتاحة:

#### 1. **الدردشة الذكية (AI Chat)**
```javascript
// مثال للاستخدام في Frontend
const response = await fetch('/api/ai/chat', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + token
  },
  body: JSON.stringify({
    message: "مرحباً، أريد فستان للمناسبات",
    context: "fashion_help"
  })
});
```

#### 2. **توصيات المنتجات الذكية**
```javascript
// مثال للاستخدام
const recommendations = await fetch('/api/ai/recommendations', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    user_preferences: ["فستان", "أحمر", "كاجوال"],
    budget: 300,
    occasion: "عمل"
  })
});
```

#### 3. **حساب المقاسات الذكي**
```javascript
// مثال للاستخدام
const sizeRecommendation = await fetch('/api/ai/size-guide', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    height: 170,
    weight: 65,
    preferred_fit: "regular",
    garment_type: "dress"
  })
});
```

#### 4. **NotebookLLM للتقارير**
```javascript
// مثال للاستخدام
const report = await fetch('/api/ai/notebook-llm', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    topic: "اتجاهات الموضة في السعودية 2025",
    data_sources: ["market_data", "social_trends", "sales_data"],
    report_type: "comprehensive"
  })
});
```

### 🔧 تشغيل اختبار شامل للذكاء الاصطناعي:

```bash
# تشغيل الاختبار الشامل
chmod +x test_ai_features.sh
./test_ai_features.sh

# اختبار سريع لـ OpenAI
curl -X GET "https://api.openai.com/v1/models" \
  -H "Authorization: Bearer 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"
```

### ⚠️ ملاحظة مهمة - تحقق من صحة مفتاح OpenAI:

إذا ظهر خطأ "Incorrect API key provided"، يرجى:

1. **التحقق من OpenAI Dashboard:** https://platform.openai.com/account/api-keys
2. **تأكد من أن المفتاح:**
   - غير منتهي الصلاحية
   - له الصلاحيات المطلوبة
   - تم نسخه بشكل صحيح
3. **إنشاء مفتاح جديد** إذا لزم الأمر
4. **تحديث الملف:** `/workspace/celia_fashion/celia_backend/.env`

```bash
# التحقق السريع من المفتاح
curl -s "https://api.openai.com/v1/models" \
  -H "Authorization: Bearer YOUR_API_KEY" | jq -r '.error.message // "API works"'
```

### 📊 مراقبة استخدام الذكاء الاصطناعي:

#### في OpenAI Dashboard:
- رابط: https://platform.openai.com/usage
- عرض استهلاك tokens
- مراقبة التكاليف
- تتبع الأداء

#### في التطبيق:
- معدل الاستخدام لكل ميزة
- متوسط وقت الاستجابة
- جودة الاستجابات
- معدل الأخطاء

### 🎛️ إعدادات الأداء المتقدمة:

```bash
# متغيرات البيئة للذكاء الاصطناعي
OPENAI_API_KEY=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
AI_RATE_LIMIT_PER_HOUR=100
GEMINI_ENABLED=true
OPENAI_ENABLED=true
NOTEBOOKLLM_ENABLED=true
AI_MAX_TOKENS=2000
AI_TEMPERATURE=0.7
```

### ⚠️ نصائح الأمان للذكاء الاصطناعي:

1. **حماية مفتاح API:** لا تُشارك المفتاح أبداً في Frontend
2. **Rate Limiting:** اضبط حدود الاستخدام لمنع الإساءة
3. **Input Validation:** تحقق من جميع المدخلات
4. **Output Filtering:** رشح الاستجابات غير المناسبة
5. **Privacy:** لا تُرسل بيانات شخصية حساسة

### 🔗 الموارد المفيدة:

- **OpenAI Documentation:** https://platform.openai.com/docs
- **API Reference:** https://platform.openai.com/api-reference
- **Best Practices:** https://platform.openai.com/docs/guides/safety-best-practices
- **Rate Limits:** https://platform.openai.com/docs/guides/rate-limits

**يحتاج إعداد:**
- ⚠️ Google Sheets (يحتاج API Key)
- ❌ Notion Book Bot (يحتاج تطوير كامل)

**للبدء السريع:**
1. ابدأ بـ Supabase - يعمل فوراً
2. اختبر Backend على localhost:8000
3. اختبر Frontend على localhost:3000
4. أضف Google Sheets API عند الحاجة
