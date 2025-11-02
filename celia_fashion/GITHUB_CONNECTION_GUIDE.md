# 🔗 دليل ربط Celia Fashion بـ GitHub

## 📋 الخطوات المطلوبة

### الخطوة 1: إنشاء Repository على GitHub

1. **اذهب إلى GitHub.com**
2. **انقر على "+" في أعلى اليسار**
3. **اختر "New repository"**
4. **أدخل التفاصيل:**
   ```
   Repository name: CELIA_FASHION_DESIGN
   Description: 🛍️ Smart AI-Powered E-commerce Platform for Fashion
   Visibility: Public (أو Private حسب تفضيلك)
   ⚠️ لا تقم بإنشاء README, .gitignore, أو license (لأن لديناها بالفعل)
   ```

### الخطوة 2: ربط المشروع بـ GitHub

```bash
# 1. الانتقال إلى مجلد المشروع
cd /path/to/your/local/project/celia_fashion

# 2. إضافة remote origin (استبدل YOUR_USERNAME بمستخدم GitHub)
git remote add origin https://github.com/elazamey/CELIA_FASHION_DESIGN.git

# 3. التحقق من remote
git remote -v

# 4. إعادة تسمية branch إلى main (الآن main هو الـ branch الافتراضي)
git branch -M main

# 5. رفع الكود
git push -u origin main
```

### الخطوة 3: إعداد الأمان في GitHub

بعد رفع الكود، يجب إعداد GitHub Secrets والأمان:

#### أ) إعداد GitHub Secrets:

1. **اذهب إلى repository في GitHub**
2. **Settings → Secrets and variables → Actions**
3. **اضغط "New repository secret"**
4. **أضف المفاتيح التالية:**

| اسم المفتاح | القيمة المطلوبة |
|------------|----------------|
| `SUPABASE_URL` | `https://fgmrxrjncemhtftdmwyy.supabase.co` |
| `SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZnbXJ4cmpuY2VtaHRmdGRtd3l5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE4OTA3MzksImV4cCI6MjA3NzQ2NjczOX0.ZKYbOSTFoJ1phs0rrE4gP_cIaGEkQl5o0wlpj-2f-2E` |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZnbXJ4cmpuY2VtaHRmdGRtd3l5Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MTg5MDczOSwiZXhwIjoyMDc3NDY2NzM5fQ.hTmQd-3Nc_CuOX1GvwvipCN2Gqkz7Lx7vHi_GMLkuQg` |
| `SUPABASE_ACCESS_TOKEN` | `sbp_oauth_48bfb35aeb3df1f38441bf2f2b9ea4b953c2fa72` |
| `SUPABASE_PROJECT_ID` | `fgmrxrjncemhtftdmwyy` |
| `GOOGLE_MAP_API_KEY` | `AIzaSyCO0kKndUNlmQi3B5mxy4dblg_8WYcuKuk` |

#### ب) تفعيل الأمان في GitHub:

1. **Settings → Security:**
   - ✅ Enable secret scanning
   - ✅ Push protection from secret scanning
   - ✅ Dependabot alerts
   - ✅ Dependabot security updates

2. **Settings → Code security and analysis:**
   - ✅ CodeQL analysis
   - ✅ Dependabot alerts
   - ✅ Dependency graph
   - ✅ Push protection

3. **Settings → Branches:**
   - إضافة protection rule للـ `main` branch:
     - ✅ Require pull request reviews (minimum 1 reviewer)
     - ✅ Dismiss stale reviews
     - ✅ Dismiss approvals when new commits are pushed
     - ✅ Require status checks to pass
     - ✅ Require branches to be up to date

### الخطوة 4: إعداد GitHub Actions

سيتم تشغيل workflows تلقائياً بعد رفع الكود:

- **Security Scanning** - كل push و PR
- **Dependency Check** - فحص أسبوعي للثغرات
- **CodeQL Analysis** - تحليل الأمان للكود

### الخطوة 5: إضافة Collaborators (اختياري)

إذا كنت تريد إضافة فريق عمل:

1. **Settings → Manage access**
2. **Invite a collaborator**
3. **أضف أسماء المستخدمين**

### الخطوة 6: إعداد Branch Protection

```bash
# في GitHub Dashboard:
# 1. Settings → Branches
# 2. Add rule for "main"
# 3. Configure:
#    ✅ Require pull request reviews before merging
#    ✅ Require branches to be up to date before merging
#    ✅ Require status checks to pass
#    ✅ Include administrators
#    ✅ Restrict pushes to matching branches
```

## 🔒 نصائح الأمان

### 1. Never Commit Sensitive Files:
- ✅ `.env` (الملفات الفعلية)
- ❌ `.env.local` مع مفاتيح حقيقية
- ❌ مفاتيح API مباشرة
- ❌ كلمات مرور قاعدة البيانات

### 2. استخدام Environment Variables:
```javascript
// في Frontend
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

// في Backend  
const supabaseKey = os.getenv('SUPABASE_SERVICE_ROLE_KEY')
```

### 3. إعداد CI/CD آمن:
- جميع secrets في GitHub Secrets
- لا secrets في الكود
- فحص تلقائي للثغرات

## 📝 بعد رفع الكود

### 1. فحص نتائج GitHub Actions:
- اذهب إلى Actions tab في repository
- تأكد من نجاح جميع الـ workflows
- راجع أي تحذيرات أمنية

### 2. اختبار الموقع:
```bash
# Frontend
cd celia_frontend
npm run dev

# Backend  
cd celia_backend
python run_backend.py

# AI Marketing System
cd marketing_ai
python main_system.py
```

### 3. إعداد Domain (اختياري):
- شراء domain للـ production
- إعداد SSL certificate
- تحديث DNS records

## 🎯 النتيجة النهائية

بعد إكمال هذه الخطوات ستحصل على:

✅ **Repository آمن على GitHub** مع:
- كود محمي من التسريب
- فحص أمني تلقائي
- مراجعة الكود إلزامية
- نسخ احتياطية تلقائية

✅ **منصة تجارة إلكترونية متكاملة** تشمل:
- واجهة أمامية ذكية
- خوادم خلفية قوية  
- نظام ذكاء اصطناعي
- لوحة تحكم متقدمة
- أمان عالي المستوى

## 📞 الدعم

إذا واجهت أي مشاكل:
1. راجع `GITHUB_SECURITY_COMPLETE.md` للتفاصيل
2. راجع `SECURITY.md` للسياسات
3. افتح Issue في GitHub للمشاكل التقنية

---

**🎉 مبروك! مشروع Celia Fashion جاهز للإنتاج!**
