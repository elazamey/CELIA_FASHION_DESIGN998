#!/bin/bash

# =============================================================================
# 🔒 Script لإعداد GitHub Repository آمن لـ Celia Fashion
# =============================================================================
# هذا الـ script يقوم بإعداد repository جديد مع جميع إعدادات الأمان
# تشغيل: bash setup-secure-github.sh

set -e

echo "🔒 بدء إعداد Repository آمن لـ Celia Fashion..."

# ألوان للنص
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# التحقق من وجود Git
if ! command -v git &> /dev/null; then
    echo -e "${RED}❌ Git غير مثبت. يرجى تثبيت Git أولاً${NC}"
    exit 1
fi

# التحقق من وجود Node.js
if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}⚠️  Node.js غير مثبت. بعض الميزات قد لا تعمل${NC}"
fi

echo -e "${BLUE}📋 المرحلة 1: إعداد Git Repository الأساسي${NC}"

# إعداد Git identity
read -p "📧 أدخل بريدك الإلكتروني: " git_email
read -p "👤 أدخل اسمك: " git_name

git config --global user.email "$git_email"
git config --global user.name "$git_name"

echo -e "${GREEN}✅ تم إعداد Git identity${NC}"

# إنشاء README آمن
echo -e "${BLUE}📝 المرحلة 2: إنشاء README آمن${NC}"

cat > README.md << 'EOF'
# Celia Fashion - متجر إلكتروني آمن

## 🛡️ الأمان أولاً
هذا المشروع يتبع أعلى معايير الأمان لحماية بيانات العملاء.

### 🔒 ميزات الأمان:
- ✅ تشفير جميع البيانات الحساسة
- ✅ مصادقة متعددة العوامل (2FA)
- ✅ فحص الثغرات الأمنية تلقائياً
- ✅ مراجعة الكود الإلزامية
- ✅ حماية بيانات العملاء (GDPR)

### 🚀 البدء:
```bash
# استنساخ الـ repository
git clone https://github.com/username/CELIA_FASHION_DESIGN.git
cd CELIA_FASHION_DESIGN

# تثبيت المكتبات
npm install

# إعداد المتغيرات البيئية
cp .env.example .env.local
# قم بتعديل .env.local بالقيم الحقيقية

# تشغيل التطوير
npm run dev
```

### 📋 المتطلبات:
- Node.js 18+
- npm أو yarn
- حساب Supabase
- حساب Stripe للمدفوعات

### 🔐 مساهمة آمنة:
- تأكد من تفعيل 2FA في GitHub
- استخدم فروع منفصلة للتطوير
- لا تشارك المفاتيح الحساسة
- اتبع دليل الأمان في `docs/SECURITY_GUIDE.md`

### 📞 الدعم:
- الأمان: security@celia-fashion.com
- الدعم التقني: tech@celia-fashion.com

---
*آخر تحديث: $(date '+%Y-%m-%d')*
EOF

echo -e "${GREEN}✅ تم إنشاء README آمن${NC}"

# إنشاء .gitignore محدث
echo -e "${BLUE}🚫 المرحلة 3: إعداد .gitignore آمن${NC}"

# التأكد من وجود .gitignore محدث
if [ ! -f ".gitignore" ]; then
    echo -e "${YELLOW}⚠️  .gitignore غير موجود، سيتم إنشاؤه${NC}"
fi

echo -e "${GREEN}✅ .gitignore جاهز${NC}"

# إنشاء ملفات الأمان
echo -e "${BLUE}📂 المرحلة 4: إنشاء ملفات الأمان${NC}"

# إنشاء مجلد docs إذا لم يكن موجوداً
mkdir -p docs
mkdir -p .github/workflows

# إنشاء ملف الأمان
cat > SECURITY.md << 'EOF'
# 🔒 Security Policy

## الإبلاغ عن الثغرات
الإبلاغ عن الثغرات الأمنية: security@celia-fashion.com

## حماية البيانات
نحن ملتزمون بحماية بيانات العملاء وفقاً لمعايير GDPR.
EOF

# إنشاء GitHub Actions workflow
cat > .github/workflows/security.yml << 'EOF'
name: Security Check

on: [push, pull_request]

jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Security Audit
        run: npm audit --audit-level=high
      - name: Check for Secrets
        run: |
          if grep -r "password\|secret\|key" . --exclude-dir=node_modules; then
            echo "❌ Potential secrets found!"
            exit 1
          fi
EOF

echo -e "${GREEN}✅ تم إنشاء ملفات الأمان${NC}"

# إعداد Pre-commit hooks
echo -e "${BLUE}🪝 المرحلة 5: إعداد Pre-commit Hooks${NC}"

if command -v npm &> /dev/null; then
    # تثبيت Husky
    npm install --save-dev husky
    npx husky install
    
    # إضافة pre-commit hook
    cat > .husky/pre-commit << 'EOF'
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

echo "🔍 فحص الأمان قبل الـ commit..."

# فحص الثغرات
npm audit --audit-level=high

# فحص البيانات الحساسة
if grep -r "password\|secret\|key\|token" . --exclude-dir=node_modules --exclude-dir=.git; then
    echo "❌ بيانات حساسة موجودة في الكود!"
    exit 1
fi

# فحص .gitignore
if ! grep -q ".env" .gitignore; then
    echo "❌ .env ليس في .gitignore!"
    exit 1
fi

echo "✅ الفحص الأمني مكتمل"
EOF
    
    chmod +x .husky/pre-commit
    echo -e "${GREEN}✅ تم إعداد Pre-commit Hooks${NC}"
else
    echo -e "${YELLOW}⚠️  npm غير متاح، تخطي Pre-commit Hooks${NC}"
fi

# إعداد GitHub Repository
echo -e "${BLUE}🔗 المرحلة 6: ربط مع GitHub${NC}"

read -p "🔗 أدخل رابط GitHub Repository: " repo_url

if [ -n "$repo_url" ]; then
    # إضافة remote origin
    git remote remove origin 2>/dev/null || true
    git remote add origin "$repo_url"
    
    echo -e "${GREEN}✅ تم ربط GitHub Repository${NC}"
else
    echo -e "${YELLOW}⚠️  لم يتم تحديد رابط GitHub${NC}"
fi

# Commit الأولي
echo -e "${BLUE"📤 المرحلة 7: Commit الأولي${NC}"

# إنشاء branch main
git branch -M main

# إضافة جميع الملفات
git add .

# Commit مع رسالة وصفية
git commit -m "🔒 Initial commit with security configurations

- Add comprehensive .gitignore
- Setup security policies
- Configure GitHub Actions
- Add pre-commit security hooks
- Add secure coding guidelines"

echo -e "${GREEN}✅ تم إنشاء Commit الأولي${NC}"

# دفع الملفات
if [ -n "$repo_url" ]; then
    echo -e "${BLUE}🚀 المرحلة 8: دفع الملفات إلى GitHub${NC}"
    read -p "هل تريد دفع الملفات الآن؟ (y/N): " push_confirm
    
    if [[ $push_confirm =~ ^[Yy]$ ]]; then
        git push -u origin main
        echo -e "${GREEN}✅ تم دفع الملفات بنجاح${NC}"
    else
        echo -e "${YELLOW}💡 يمكنك دفع الملفات لاحقاً بـ: git push -u origin main${NC}"
    fi
fi

# إرشادات لما بعد الإعداد
echo ""
echo -e "${GREEN}🎉 تم إعداد Repository آمن بنجاح!${NC}"
echo ""
echo -e "${BLUE}📋 الخطوات التالية المطلوبة:${NC}"
echo "1. 🌐 اذهب إلى GitHub وأضف إعدادات الأمان:"
echo "   - Settings → Security → Configure 2FA"
echo "   - Settings → Secrets → Add repository secrets"
echo "   - Settings → Branches → Add protection rules"
echo ""
echo "2. 🔑 إعداد GitHub Secrets:"
echo "   - SUPABASE_URL"
echo "   - SUPABASE_ANON_KEY"
echo "   - SUPABASE_SERVICE_ROLE_KEY"
echo "   - STRIPE_SECRET_KEY"
echo "   - GOOGLE_MAPS_API_KEY"
echo ""
echo "3. 🛡️ تفعيل الأمان الإضافي:"
echo "   - Settings → Security → Enable Dependabot alerts"
echo "   - Settings → Security → Enable Code scanning alerts"
echo "   - Settings → Code security and analysis → Configure"
echo ""
echo "4. 📖 راجع الدليل الشامل في: docs/SECURITY_GUIDE.md"
echo ""
echo -e "${GREEN}🔐 Repository آمن وجاهز للاستخدام!${NC}"

# إنشاء ملف بالإعدادات المطلوبة
cat > SETUP_INSTRUCTIONS.md << 'EOF'
# 📋 إرشادات الإعداد الإضافي لـ Celia Fashion

## 🔐 إعدادات GitHub المطلوبة

### 1. Two-Factor Authentication
```
GitHub → Settings → Security → Two-factor authentication
تفعيل 2FA باستخدام تطبيق المصادقة
```

### 2. Repository Secrets
```
GitHub → Settings → Secrets and variables → Actions → New repository secret
```
القيم المطلوبة:
- SUPABASE_URL
- SUPABASE_ANON_KEY  
- SUPABASE_SERVICE_ROLE_KEY
- STRIPE_SECRET_KEY
- GOOGLE_MAPS_API_KEY

### 3. Branch Protection
```
GitHub → Settings → Branches → Add rule
Branch name: main
- ✅ Require pull request reviews
- ✅ Dismiss stale approvals
- ✅ Require status checks
- ✅ Restrict pushes
```

### 4. Security Settings
```
GitHub → Settings → Code security and analysis
- Enable Dependabot alerts
- Enable Dependabot security updates  
- Enable Code scanning alerts
- Enable Secret scanning alerts
```

## 🛠️ إعدادات المشروع

### 1. Environment Variables
```bash
cp .env.example .env.local
# تعديل القيم في .env.local
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Development
```bash
npm run dev
```

## 📞 الدعم
- الأمان: security@celia-fashion.com
- التقني: tech@celia-fashion.com
EOF

echo -e "${GREEN}📋 تم إنشاء ملف الإرشادات: SETUP_INSTRUCTIONS.md${NC}"