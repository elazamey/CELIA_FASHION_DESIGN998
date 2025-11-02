#!/bin/bash

# ==============================================================================
# 🔗 أوامر ربط Celia Fashion بـ GitHub - جاهزة للتنفيذ
# ==============================================================================

echo "🔗 أوامر ربط Celia Fashion بـ GitHub"
echo "=========================================="

# التحقق من وجود Git
if ! command -v git &> /dev/null; then
    echo "❌ Git غير مثبت. يرجى تثبيت Git أولاً"
    exit 1
fi

echo "✅ Git متوفر"

# الانتقال إلى مجلد المشروع
PROJECT_DIR="/path/to/your/local/project/celia_fashion"

echo ""
echo "📂 الرجاء تحديث المسار الصحيح للمشروع في هذا السكربت:"
echo "PROJECT_DIR='$PROJECT_DIR'"
echo ""
echo "🔧 الخطوات المطلوبة:"
echo ""

# الخطوات المطلوبة
echo "1️⃣ انشئ repository جديد على GitHub:"
echo "   - اذهب إلى https://github.com/new"
echo "   - اسم المشروع: CELIA_FASHION_DESIGN"
echo "   - الوصف: 🛍️ Smart AI-Powered E-commerce Platform for Fashion"
echo "   - لا تنشئ README أو .gitignore (لديناها بالفعل)"
echo ""

echo "2️⃣ اعمل commit للمشروع الحالي:"
echo "   cd $PROJECT_DIR"
echo "   git add ."
echo "   git commit -m 'Initial commit - Celia Fashion Platform'"
echo ""

echo "3️⃣ اربط المشروع بـ GitHub:"
echo "   cd $PROJECT_DIR"
echo "   git remote add origin https://github.com/elazamey/CELIA_FASHION_DESIGN.git"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""

echo "4️⃣ إعداد GitHub Secrets (في صفحة Settings → Secrets and variables → Actions):"
echo ""
echo "المفاتيح المطلوبة:"
echo "SUPABASE_URL"
echo "SUPABASE_ANON_KEY" 
echo "SUPABASE_SERVICE_ROLE_KEY"
echo "SUPABASE_ACCESS_TOKEN"
echo "SUPABASE_PROJECT_ID"
echo "GOOGLE_MAP_API_KEY"
echo ""

echo "5️⃣ تفعيل الأمان:"
echo "   - Settings → Security: ✅ مفعل جميع خيارات الأمان"
echo "   - Settings → Branches: ✅ حماية main branch"
echo ""

echo "6️⃣ تحقق من Actions:"
echo "   - اذهب إلى Actions tab"
echo "   - تأكد من نجاح security.yml workflow"
echo ""

echo "🎉 انتهى! الآن مشروعك آمن ومحمي على GitHub"
echo ""
echo "📖 راجع ملف: GITHUB_CONNECTION_GUIDE.md للتفاصيل الكاملة"
echo ""

# إضافة الخطط للإنشاء التلقائي
echo "🤖 إنشاء repository تلقائياً (إذا كان GitHub CLI مثبت):"
echo ""
echo "# إنشاء repository"
echo "gh repo create CELIA_FASHION_DESIGN --public --description '🛍️ Smart AI-Powered E-commerce Platform for Fashion'"
echo ""
echo "# ربط المشروع"
echo "git remote add origin https://github.com/elazamey/CELIA_FASHION_DESIGN.git"
echo "git push -u origin main"
echo ""
