# دليل إعداد مشروع CELIA FASHION

هذا الدليل يحتوي على جميع الأوامر اللازمة لإعداد وتشغيل مشروع CELIA FASHION بالكامل.

## 📋 المتطلبات المسبقة

تأكد من تثبيت هذه البرامج على نظامك:

```bash
# Node.js (الإصدار 18 أو أحدث)
node --version  # يجب أن يكون 18+
npm --version

# Python (للـ Backend)
python --version  # يجب أن يكون 3.9+
pip --version

# Git
git --version
```

## 🚀 إعداد المشروع (الخطوات السريعة)

### 1. تحميل وتحضير المشروع

```bash
# إنشاء مجلد المشروع
mkdir celia_fashion
cd celia_fashion

# تهيئة git
git init
```

### 2. إعداد Backend (FastAPI)

```bash
# إنشاء مجلد Backend
mkdir celia_backend
cd celia_backend

# إنشاء environment
python -m venv venv

# تفعيل البيئة الافتراضية
# على Linux/Mac:
source venv/bin/activate
# على Windows:
# venv\Scripts\activate

# تثبيت المتطلبات
pip install -r requirements.txt

# إنشاء متغيرات البيئة
cp .env.example .env

# تحرير متغيرات البيئة
nano .env
```

### 3. إعداد Frontend (Next.js)

```bash
# العودة للمجلد الرئيسي
cd ..

# إنشاء مجلد Frontend
mkdir celia_frontend
cd celia_frontend

# تثبيت التبعيات
npm install

# إنشاء متغيرات البيئة
cp .env.example .env.local

# تحرير متغيرات البيئة
nano .env.local
```

### 4. إعداد قاعدة البيانات

```bash
# الرجوع للباك إند
cd ../celia_backend

# تفعيل البيئة الافتراضية
source venv/bin/activate

# إنشاء قاعدة البيانات
python -c "from app.database import create_tables; create_tables()"

# إنشاء مستخدم إداري
python -c "
from app.database import get_db, create_tables
from app.models import User
from app.auth import get_password_hash
from sqlalchemy.orm import Session

db = Session()
admin = User(
    email='admin@celiafashion.com',
    full_name='مدير النظام',
    password_hash=get_password_hash('admin123'),
    is_admin=True,
    is_active=True,
    is_verified=True
)
db.add(admin)
db.commit()
print('تم إنشاء المستخدم الإداري')
"
```

## 🗄️ إعداد قاعدة البيانات المتقدمة

### PostgreSQL (إنتاج)

```bash
# تثبيت PostgreSQL
# Ubuntu/Debian:
sudo apt update
sudo apt install postgresql postgresql-contrib

# إنشاء قاعدة بيانات
sudo -u postgres psql
CREATE DATABASE celia_fashion;
CREATE USER celia_user WITH ENCRYPTED PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE celia_fashion TO celia_user;
\q

# تحديث متغيرات البيئة في .env
DATABASE_URL=postgresql://celia_user:secure_password@localhost:5432/celia_fashion
```

### SQLite (تطوير)

```bash
# استخدام SQLite كقاعدة بيانات للتطوير
DATABASE_URL=sqlite:///./celia_fashion.db
```

## 🔧 تشغيل المشروع

### تشغيل Backend (FastAPI)

```bash
# من مجلد celia_backend
source venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

**اختبار Backend:**
- API Docs: http://localhost:8000/api/docs
- Health Check: http://localhost:8000/api/health

### تشغيل Frontend (Next.js)

```bash
# من مجلد celia_frontend
npm run dev
```

**اختبار Frontend:**
- الموقع: http://localhost:3000
- API Proxy: http://localhost:3000/api

## 🏗️ بناء المشروع للإنتاج

### بناء Frontend

```bash
# من مجلد celia_frontend
npm run build
npm run start
```

### بناء Backend

```bash
# من مجلد celia_backend
source venv/bin/activate
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

## 🐳 تشغيل باستخدام Docker

### Dockerfile للـ Backend

```dockerfile
# celia_backend/Dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Dockerfile للـ Frontend

```dockerfile
# celia_frontend/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

### Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  db:
    image: postgres:15
    environment:
      POSTGRES_DB: celia_fashion
      POSTGRES_USER: celia_user
      POSTGRES_PASSWORD: secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  backend:
    build: ./celia_backend
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: postgresql://celia_user:secure_password@db:5432/celia_fashion
    depends_on:
      - db

  frontend:
    build: ./celia_frontend
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:8000
    depends_on:
      - backend

volumes:
  postgres_data:
```

### تشغيل Docker

```bash
# بناء وتشغيل جميع الخدمات
docker-compose up --build

# تشغيل في الخلفية
docker-compose up -d

# إيقاف الخدمات
docker-compose down
```

## 🌐 النشر على المنصات

### نشر Frontend على Vercel

```bash
# تثبيت Vercel CLI
npm i -g vercel

# من مجلد celia_frontend
vercel

# أو ربط مع GitHub
git add .
git commit -m "Initial commit"
git push origin main
```

### نشر Backend على Railway

```bash
# تثبيت Railway CLI
npm install -g @railway/cli

# من مجلد celia_backend
railway login
railway init
railway add postgresql
railway up
```

### نشر Backend على Render

```bash
# إنشاء حساب على render.com
# ربط GitHub repo
# إعداد متغيرات البيئة
# نشر تلقائي
```

## 🔧 إعداد متغيرات البيئة

### Backend (.env)

```env
# Security
SECRET_KEY=your-super-secret-key-change-in-production
ADMIN_API_KEY=your-admin-api-key

# Database
DATABASE_URL=postgresql://celia_user:secure_password@localhost:5432/celia_fashion

# Email
SENDGRID_API_KEY=your_sendgrid_api_key
EMAIL_FROM=noreply@celiafashion.com

# Cloudinary
CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name

# AI Services
OPENAI_API_KEY=your_openai_api_key

# Payment
STRIPE_SECRET_KEY=your_stripe_secret_key
```

### Frontend (.env.local)

```env
# API
NEXT_PUBLIC_API_URL=https://celia-backend.railway.app

# Payment
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key

# Analytics
NEXT_PUBLIC_GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX
NEXT_PUBLIC_FACEBOOK_PIXEL_ID=123456789012345

# Social
NEXT_PUBLIC_INSTAGRAM_URL=https://instagram.com/celia_fashion
NEXT_PUBLIC_FACEBOOK_URL=https://facebook.com/celia_fashion
```

## 📊 إعداد قاعدة البيانات الأولية

### إضافة بيانات تجريبية

```bash
# من مجلد celia_backend
source venv/bin/activate

# تشغيل سكريبت إضافة البيانات
python scripts/seed_data.py
```

## 🧪 اختبار النظام

### اختبار Backend

```bash
# من مجلد celia_backend
pytest

# اختبار مع تقرير تغطية
pytest --cov=app --cov-report=html
```

### اختبار Frontend

```bash
# من مجلد celia_frontend
npm test

# اختبار مع watch mode
npm run test:watch

# اختبار E2E
npm run test:e2e
```

## 📈 مراقبة الأداء

### إعداد logs

```bash
# Backend logs
tail -f celia_backend.log

# Frontend logs
npm run dev | grep "worker"
```

### إعداد Google Analytics

```bash
# إضافة Google Analytics ID
# NEXT_PUBLIC_GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX
```

## 🔐 الأمان

### إعداد HTTPS

```bash
# الحصول على شهادة SSL
certbot --nginx -d celia-fashion.com
```

### إعداد Rate Limiting

```python
# في Backend
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)
```

## 📱 PWA إعداد

```bash
# تحويل إلى PWA
npm install next-pwa
# ثم التكوين في next.config.js
```

## 🚀 نصائح للتحسين

### تحسين الصور

```bash
# استخدام Next.js Image Optimization
# تلقائياً مع next/image component
```

### تحسين الأداء

```bash
# تحليل حجم bundle
npm run analyze
```

## ❗ حل المشاكل الشائعة

### خطأ في الاتصال بقاعدة البيانات

```bash
# التحقق من حالة PostgreSQL
sudo systemctl status postgresql

# إعادة تشغيل الخدمة
sudo systemctl restart postgresql
```

### خطأ في تثبيت npm packages

```bash
# حذف node_modules وإعادة التثبيت
rm -rf node_modules package-lock.json
npm install

# أو استخدام yarn
yarn install
```

### خطأ في CORS

```bash
# التحقق من إعدادات CORS في Backend
# في app/main.py
allow_origins=["http://localhost:3000"]
```

## 🎉 تهانينا!

مشروع CELIA FASHION جاهز للتشغيل! 🎊

يمكنك الآن:
1. زيارة http://localhost:3000 لرؤية الموقع
2. زيارة http://localhost:8000/api/docs لرؤية توثيق API
3. إنشاء حساب تجريبي وتجربة جميع الميزات

---

**تم إنشاء هذا الدليل بواسطة MiniMax Agent** 🤖