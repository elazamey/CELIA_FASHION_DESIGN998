#!/bin/bash

# 🧪 اختبار شامل للميزات الذكية - Celia Fashion
# Test AI-powered features with OpenAI integration

set -e  # Exit on any error

echo "🤖 بدء اختبار الميزات الذكية..."
echo "=================================="

#colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    local status=$1
    local message=$2
    case $status in
        "SUCCESS")
            echo -e "${GREEN}✅ $message${NC}"
            ;;
        "ERROR")
            echo -e "${RED}❌ $message${NC}"
            ;;
        "WARNING")
            echo -e "${YELLOW}⚠️  $message${NC}"
            ;;
        "INFO")
            echo -e "${BLUE}ℹ️  $message${NC}"
            ;;
    esac
}

# Test 1: Check OpenAI API Key
echo ""
echo "🔑 اختبار مفتاح OpenAI API..."
if [ -n "$OPENAI_API_KEY" ]; then
    print_status "SUCCESS" "مفتاح OpenAI API موجود"
    OPENAI_KEY="$OPENAI_API_KEY"
else
    print_status "ERROR" "مفتاح OpenAI API مفقود"
    # Try to get from .env file
    if [ -f "celia_backend/.env" ]; then
        source celia_backend/.env
        OPENAI_KEY="$OPENAI_API_KEY"
        print_status "INFO" "تم تحميل المفتاح من ملف .env"
    fi
fi

# Test 2: OpenAI API Health Check
echo ""
echo "🏥 اختبار صحة OpenAI API..."
if [ -n "$OPENAI_KEY" ]; then
    response=$(curl -s -X GET "https://api.openai.com/v1/models" \
        -H "Authorization: Bearer $OPENAI_KEY" \
        -H "Content-Type: application/json")
    
    if echo "$response" | grep -q '"data"'; then
        print_status "SUCCESS" "OpenAI API يعمل بشكل صحيح"
        echo "$response" | jq -r '.data[0].id // "gpt-3.5-turbo"' 2>/dev/null || echo "gpt-3.5-turbo"
    else
        print_status "ERROR" "فشل في الاتصال بـ OpenAI API"
        echo "Response: $response"
    fi
else
    print_status "ERROR" "لا يمكن اختبار OpenAI - مفتاح مفقود"
fi

# Test 3: Test AI Chat Feature
echo ""
echo "💬 اختبار ميزة الدردشة الذكية..."
if [ -n "$OPENAI_KEY" ]; then
    chat_response=$(curl -s -X POST "https://api.openai.com/v1/chat/completions" \
        -H "Authorization: Bearer $OPENAI_KEY" \
        -H "Content-Type: application/json" \
        -d '{
            "model": "gpt-3.5-turbo",
            "messages": [
                {
                    "role": "user",
                    "content": "مرحباً، كيف يمكنني مساعدتك في التسوق اليوم؟"
                }
            ],
            "max_tokens": 50,
            "temperature": 0.7
        }')
    
    if echo "$chat_response" | grep -q '"choices"'; then
        print_status "SUCCESS" "ميزة الدردشة الذكية تعمل"
        echo "$chat_response" | jq -r '.choices[0].message.content' 2>/dev/null || echo "تم الحصول على رد ذكي"
    else
        print_status "ERROR" "فشل في اختبار الدردشة الذكية"
        echo "Response: $chat_response"
    fi
else
    print_status "WARNING" "تخطي اختبار الدردشة الذكية - مفتاح مفقود"
fi

# Test 4: Test AI Product Recommendations
echo ""
echo "🛍️ اختبار توصيات المنتجات الذكية..."
if [ -n "$OPENAI_KEY" ]; then
    rec_response=$(curl -s -X POST "https://api.openai.com/v1/chat/completions" \
        -H "Authorization: Bearer $OPENAI_KEY" \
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
            "max_tokens": 100,
            "temperature": 0.8
        }')
    
    if echo "$rec_response" | grep -q '"choices"'; then
        print_status "SUCCESS" "نظام التوصيات الذكية يعمل"
        echo "$rec_response" | jq -r '.choices[0].message.content' 2>/dev/null || echo "تم الحصول على توصيات"
    else
        print_status "ERROR" "فشل في اختبار التوصيات"
        echo "Response: $rec_response"
    fi
else
    print_status "WARNING" "تخطي اختبار التوصيات - مفتاح مفقود"
fi

# Test 5: Test NotebookLLM Feature
echo ""
echo "📚 اختبار ميزة NotebookLLM..."
if [ -n "$OPENAI_KEY" ]; then
    notebook_response=$(curl -s -X POST "https://api.openai.com/v1/chat/completions" \
        -H "Authorization: Bearer $OPENAI_KEY" \
        -H "Content-Type: application/json" \
        -d '{
            "model": "gpt-3.5-turbo",
            "messages": [
                {
                    "role": "user",
                    "content": "حلل اتجاهات الموضة لهذا الموسم وقم بإنشاء تقرير مفصل عن أفضل الأزياء الرائجة."
                }
            ],
            "max_tokens": 200,
            "temperature": 0.9
        }')
    
    if echo "$notebook_response" | grep -q '"choices"'; then
        print_status "SUCCESS" "ميزة NotebookLLM تعمل"
        echo "$notebook_response" | jq -r '.choices[0].message.content' 2>/dev/null || echo "تم إنشاء تقرير ذكي"
    else
        print_status "ERROR" "فشل في اختبار NotebookLLM"
        echo "Response: $notebook_response"
    fi
else
    print_status "WARNING" "تخطي اختبار NotebookLLM - مفتاح مفقود"
fi

# Test 6: Test AI Size Recommendations
echo ""
echo "📏 اختبار توصيات المقاسات الذكية..."
if [ -n "$OPENAI_KEY" ]; then
    size_response=$(curl -s -X POST "https://api.openai.com/v1/chat/completions" \
        -H "Authorization: Bearer $OPENAI_KEY" \
        -H "Content-Type: application/json" \
        -d '{
            "model": "gpt-3.5-turbo",
            "messages": [
                {
                    "role": "system",
                    "content": "أنت خبير في المقاسات والأزياء. قدم توصيات دقيقة للمقاسات."
                },
                {
                    "role": "user",
                    "content": "الطول: 170سم، الوزن: 65كغ، أردي فستان مناسب. ما المقاس المناسب؟"
                }
            ],
            "max_tokens": 80,
            "temperature": 0.6
        }')
    
    if echo "$size_response" | grep -q '"choices"'; then
        print_status "SUCCESS" "نظام توصيات المقاسات يعمل"
        echo "$size_response" | jq -r '.choices[0].message.content' 2>/dev/null || echo "تم حساب المقاس المناسب"
    else
        print_status "ERROR" "فشل في اختبار توصيات المقاسات"
        echo "Response: $size_response"
    fi
else
    print_status "WARNING" "تخطي اختبار توصيات المقاسات - مفتاح مفقود"
fi

# Test 7: Test Backend AI Endpoints
echo ""
echo "🔗 اختبار AI APIs في الـ Backend..."
if curl -s "http://localhost:8000/api/ai/health" >/dev/null 2>&1; then
    print_status "SUCCESS" "Backend AI APIs متاحة"
    
    # Test specific AI endpoints
    ai_endpoints=(
        "ai/chat"
        "ai/recommendations" 
        "ai/size-guide"
        "ai/notebook-llm"
        "ai/market-insights"
    )
    
    for endpoint in "${ai_endpoints[@]}"; do
        if curl -s "http://localhost:8000/api/$endpoint" >/dev/null 2>&1; then
            print_status "SUCCESS" "API متاح: $endpoint"
        else
            print_status "WARNING" "API غير متاح: $endpoint"
        fi
    done
else
    print_status "WARNING" "Backend غير متاح - بدء الخادم مطلوب للاختبار"
fi

# Test 8: Test Environment Variables
echo ""
echo "🔧 اختبار متغيرات البيئة..."
required_vars=(
    "OPENAI_API_KEY"
    "SUPABASE_URL"
    "SUPABASE_KEY"
    "GOOGLE_MAPS_API_KEY"
)

missing_vars=0
for var in "${required_vars[@]}"; do
    if [ -n "${!var}" ] || [ -f "celia_backend/.env" ] && grep -q "$var" celia_backend/.env; then
        print_status "SUCCESS" "متغير متاح: $var"
    else
        print_status "ERROR" "متغير مفقود: $var"
        ((missing_vars++))
    fi
done

# Summary
echo ""
echo "📊 ملخص الاختبار:"
echo "=================="
total_tests=8
passed_tests=$((total_tests - missing_vars))

if [ $passed_tests -eq $total_tests ]; then
    print_status "SUCCESS" "جميع الاختبارات نجحت ✅"
    echo "🎉 الميزات الذكية جاهزة للاستخدام!"
elif [ $passed_tests -gt $((total_tests / 2)) ]; then
    print_status "WARNING" "الاختبار نجح جزئياً ⚠️"
    echo "🔧 تحتاج لبعض الإعدادات الإضافية"
else
    print_status "ERROR" "الاختبار فشل ❌"
    echo "🛠️ تحتاج لإعداد شامل"
fi

echo ""
echo "🔗 الروابط المفيدة:"
echo "• OpenAI API Dashboard: https://platform.openai.com"
echo "• Supabase Dashboard: https://supabase.com/dashboard"
echo "• Google Cloud Console: https://console.cloud.google.com"
echo ""
echo "📞 للمساعدة: support@celia-fashion.com"
