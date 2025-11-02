#!/bin/bash

# ==============================================================================
# 🧪 اختبار سريع لـ APIs Celia Fashion
# ==============================================================================

echo "🧪 اختبار Celia Fashion APIs"
echo "============================="

# رابط Supabase
SUPABASE_URL="https://fgmrxrjncemhtftdmwyy.supabase.co"
SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZnbXJ4cmpuY2VtaHRmdGRtd3l5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE4OTA3MzksImV4cCI6MjA3NzQ2NjczOX0.ZKYbOSTFoJ1phs0rrE4gP_cIaGEkQl5o0wlpj-2f-2E"

echo ""
echo "🔍 اختبار Supabase الاتصال الأساسي..."
echo "======================================="

# اختبار الاتصال
echo "1️⃣ اختبار الاتصال الأساسي:"
response=$(curl -s -w "%{http_code}" -X GET "$SUPABASE_URL/rest/v1/" \
  -H "apikey: $SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY")

http_code="${response: -3}"
body="${response%???}"

if [ "$http_code" = "200" ]; then
    echo "✅ نجح الاتصال!"
    echo "استجابة: HTTP $http_code"
else
    echo "❌ فشل الاتصال!"
    echo "رمز الخطأ: HTTP $http_code"
    echo "الاستجابة: $body"
fi

echo ""
echo "2️⃣ اختبار جلب الجداول المتاحة:"
# جلب الجداول
tables_response=$(curl -s -w "%{http_code}" -X GET "$SUPABASE_URL/rest/v1/" \
  -H "apikey: $SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
  -H "Accept: application/json")

tables_http="${tables_response: -3}"
tables_body="${tables_response%???}"

if [ "$tables_http" = "200" ]; then
    echo "✅ تم جلب الجداول بنجاح!"
    echo "$tables_body" | jq '.' 2>/dev/null || echo "$tables_body"
else
    echo "❌ فشل جلب الجداول!"
    echo "رمز الخطأ: HTTP $tables_http"
fi

echo ""
echo "3️⃣ اختبار جلب المنتجات:"
products_response=$(curl -s -w "%{http_code}" -X GET "$SUPABASE_URL/rest/v1/products?limit=5" \
  -H "apikey: $SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
  -H "Accept: application/json")

products_http="${products_response: -3}"
products_body="${products_response%???}"

if [ "$products_http" = "200" ]; then
    echo "✅ تم جلب المنتجات بنجاح!"
    echo "عدد المنتجات: $(echo "$products_body" | jq 'length' 2>/dev/null || echo "غير محدد")"
    echo "عينة من المنتجات:"
    echo "$products_body" | jq '.[0]' 2>/dev/null || echo "$products_body"
else
    echo "❌ فشل جلب المنتجات!"
    echo "رمز الخطأ: HTTP $products_http"
    echo "الاستجابة: $products_body"
fi

echo ""
echo "4️⃣ اختبار جلب المستخدمين:"
users_response=$(curl -s -w "%{http_code}" -X GET "$SUPABASE_URL/rest/v1/users?limit=5" \
  -H "apikey: $SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
  -H "Accept: application/json")

users_http="${users_response: -3}"
users_body="${users_response%???}"

if [ "$users_http" = "200" ]; then
    echo "✅ تم جلب المستخدمين بنجاح!"
    echo "عدد المستخدمين: $(echo "$users_body" | jq 'length' 2>/dev/null || echo "غير محدد")"
else
    echo "❌ فشل جلب المستخدمين!"
    echo "رمز الخطأ: HTTP $users_http"
    echo "الاستجابة: $users_body"
fi

echo ""
echo "📊 ملخص اختبار Supabase:"
echo "========================"
if [ "$http_code" = "200" ] && [ "$tables_http" = "200" ]; then
    echo "✅ Supabase يعمل بشكل صحيح!"
    echo "🔗 الرابط: $SUPABASE_URL"
    echo "🔑 API Key: متوفرة ومفعلة"
else
    echo "❌ مشاكل في Supabase"
    echo "🔧 يتطلب مراجعة الإعدادات"
fi

echo ""
echo "🔧 لاختبار باقي الخدمات:"
echo "========================="
echo "Google Sheets: تشغيل Backend محلياً وتجربة Google Sheets APIs"
echo "Notion Book Bot: تطوير جديد مطلوب"
echo "NotebookLLM: يتطلب OpenAI API Key"
echo ""
echo "📖 راجع ملف: API_TESTING_GUIDE.md للتفاصيل الكاملة"
echo ""
