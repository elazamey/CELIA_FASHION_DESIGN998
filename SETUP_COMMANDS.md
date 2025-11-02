# 🚀 أوامر سريعة لإعداد مشروع CELIA FASHION

## 📋 إعداد المشروع الكامل

### 1. إنشاء هيكل المشروع
```bash
# إنشاء مجلد المشروع الرئيسي
mkdir celia-fashion-ecommerce && cd celia-fashion-ecommerce

# إنشاء مجلدات فرعية
mkdir frontend backend database deployment docs

echo "Project structure created successfully!"
```

### 2. إعداد Frontend (React + TypeScript)
```bash
cd frontend

# إنشاء مشروع React مع Vite + TypeScript
npm create vite@latest . -- --template react-ts

# تثبيت المكتبات الأساسية
npm install react-router-dom @tanstack/react-query axios react-hook-form framer-motion

# تثبيت Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# تثبيت مكونات UI
npm install @headlessui/react @heroicons/react

# تثبيت Stripe
npm install @stripe/react-stripe-js @stripe/stripe-js

# تثبيت مخططات بيانية
npm install recharts

# تثبيت أدوات التطوير
npm install -D @types/node eslint prettier

echo "Frontend dependencies installed successfully!"
```

### 3. إعداد Backend (FastAPI)
```bash
cd ../backend

# إنشاء بيئة افتراضية
python -m venv venv

# تفعيل البيئة الافتراضية
# Windows
# venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

# تثبيت المكتبات الأساسية
pip install fastapi uvicorn[standard] sqlalchemy pydantic

# تثبيت أمان ومصادقة
pip install passlib[bcrypt] python-jose[cryptography] python-multipart

# تثبيت APIs خارجية
pip install stripe sendgrid cloudinary

# تثبيت قاعدة البيانات
pip install alembic psycopg2-binary

# تثبيت التخزين المؤقت والأداء
pip install redis slowapi

# تثبيت الاختبارات
pip install pytest pytest-asyncio httpx

# تثبيت أدوات التطوير
pip install black isort flake8 mypy

echo "Backend dependencies installed successfully!"
```

### 4. إعداد متغيرات البيئة

#### Backend (.env)
```bash
cd backend
cat > .env << 'EOF'
# Database
DATABASE_URL=sqlite:///./celia_fashion.db

# Security
SECRET_KEY=your-super-secret-key-change-in-production
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS
ALLOWED_ORIGINS=["http://localhost:3000","https://celia-fashion.vercel.app"]

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key

# SendGrid
SENDGRID_API_KEY=SG.your_sendgrid_api_key

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Redis
REDIS_URL=redis://localhost:6379

# Environment
ENVIRONMENT=development

# App Configuration
APP_NAME=CELIA FASHION
DEBUG=true
EOF

echo "Backend .env file created!"
```

#### Frontend (.env.local)
```bash
cd ../frontend
cat > .env.local << 'EOF'
VITE_API_URL=http://localhost:8000
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
VITE_CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
EOF

echo "Frontend .env.local file created!"
```

### 5. إعداد الملفات الأساسية

#### إنشاء ملفات Frontend الأساسية
```bash
# src/main.tsx
cat > src/main.tsx << 'EOF'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App.tsx'
import './index.css'

const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
)
EOF

# index.css
cat > src/index.css << 'EOF'
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;600;700&family=Inter:wght@300;400;500;600;700&display=swap');

@layer components {
  .btn-primary {
    @apply bg-neutral-900 text-white uppercase tracking-wider font-medium px-8 h-14 border border-neutral-900 transition-all duration-300 hover:bg-neutral-50 hover:text-neutral-900;
  }
  
  .btn-secondary {
    @apply bg-neutral-50 text-neutral-900 uppercase tracking-wider font-medium px-8 h-14 border border-neutral-300 transition-all duration-300 hover:bg-neutral-900 hover:text-white;
  }
  
  .input-primary {
    @apply w-full h-14 px-4 border-0 border-b-2 border-neutral-300 focus:border-neutral-900 focus:outline-none bg-transparent transition-colors duration-300;
  }
}
EOF

echo "Frontend core files created!"
```

#### إنشاء ملفات Backend الأساسية
```bash
cd ../backend

# main.py
cat > app/main.py << 'EOF'
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine
from .models import user, product, order
from .routers import auth, products, orders, users, admin

# Create database tables
user.Base.metadata.create_all(bind=engine)
product.Base.metadata.create_all(bind=engine)
order.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CELIA FASHION API",
    description="E-commerce API for CELIA FASHION DESIGN",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(products.router, prefix="/api/products", tags=["Products"])
app.include_router(orders.router, prefix="/api/orders", tags=["Orders"])

@app.get("/")
async def root():
    return {"message": "CELIA FASHION API"}

@app.get("/api/health")
async def health():
    return {"status": "healthy"}
EOF

# database.py
cat > app/database.py << 'EOF'
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from .config import settings

engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in settings.DATABASE_URL else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
EOF

# __init__.py files
touch app/__init__.py
touch app/routers/__init__.py
touch app/models/__init__.py
touch app/schemas/__init__.py

echo "Backend core files created!"
```

### 6. تشغيل المشروع

#### تشغيل Backend
```bash
cd backend

# تفعيل البيئة الافتراضية
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate

# تشغيل الخادم
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# أو في Terminal منفصل:
# uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### تشغيل Frontend
```bash
# Terminal جديد
cd frontend
npm run dev

# سيتم تشغيل التطبيق على http://localhost:5173
```

### 7. إعداد قاعدة البيانات والبيانات الأولية

#### إنشاء مستخدم المدير
```bash
cd backend
python -c "
from app.database import SessionLocal
from app.models.user import User
from app.services.auth import get_password_hash

db = SessionLocal()
admin_user = User(
    email='admin@celia-fashion.com',
    username='admin',
    full_name='Celia Fashion Admin',
    hashed_password=get_password_hash('admin123'),
    is_admin=True,
    is_active=True
)
db.add(admin_user)
db.commit()
db.close()
print('Admin user created: admin@celia-fashion.com / admin123')
"
```

#### إضافة فئات المنتجات
```bash
python -c "
from app.database import SessionLocal
from app.models.product import Category

db = SessionLocal()

categories = [
    {'name': 'Dresses', 'slug': 'dresses', 'description': 'Elegant dresses for every occasion'},
    {'name': 'Tops', 'slug': 'tops', 'description': 'Stylish tops and blouses'},
    {'name': 'Pants', 'slug': 'pants', 'description': 'Comfortable and stylish pants'},
    {'name': 'Skirts', 'slug': 'skirts', 'description': 'Beautiful skirts for women'},
    {'name': 'Outerwear', 'slug': 'outerwear', 'description': 'Premium coats and jackets'},
]

for cat_data in categories:
    category = Category(**cat_data)
    db.add(category)

db.commit()
db.close()
print('Categories created successfully!')
"
```

### 8. اختبارات سريعة

#### اختبار Backend API
```bash
# اختبار health check
curl http://localhost:8000/api/health

# اختبار تسجيل مستخدم
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "full_name": "Test User",
    "password": "test123"
  }'

# اختبار تسجيل دخول
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@celia-fashion.com",
    "password": "admin123"
  }'
```

#### اختبار Frontend
```bash
# فتح المتصفح على http://localhost:5173
# يجب أن ترى صفحة CELIA FASHION
```

### 9. رفع الكود إلى GitHub
```bash
# إعداد Git
git init
git add .
git commit -m "Initial commit: CELIA FASHION E-commerce platform"

# إضافة remote repository (استبدل YOUR_USERNAME و REPOSITORY_NAME)
git remote add origin https://github.com/YOUR_USERNAME/celia-fashion-ecommerce.git

# رفع الكود
git push -u origin main
```

### 10. إعداد النشر

#### إعداد Railway (Backend)
```bash
# تثبيت Railway CLI
npm install -g @railway/cli

# تسجيل الدخول
railway login

# إنشاء مشروع جديد
railway init

# نشر
railway up
```

#### إعداد Vercel (Frontend)
```bash
# تثبيت Vercel CLI
npm install -g vercel

# تسجيل الدخول
vercel login

# نشر
vercel --prod
```

### ✅ تحقق من إكمال الإعداد

1. **Backend**: http://localhost:8000/docs
2. **Frontend**: http://localhost:5173
3. **API Health**: http://localhost:8000/api/health
4. **Database**: sqlite:///./celia_fashion.db

### 🎯 الخطوات التالية

بعد إعداد المشروع بنجاح، يمكنك:

1. **تخصيص التصميم** - تعديل الألوان والخطوط في Tailwind
2. **إضافة منتجات** - استخدام لوحة الإدارة
3. **تكوين Stripe** - إعداد المدفوعات
4. **إضافة محتوى** - صور ووصف المنتجات
5. **اختبار شامل** - التأكد من عمل جميع الميزات
6. **النشر النهائي** - على المنصات الحقيقية

**مبروك! مشروع CELIA FASHION جاهز للاستخدام! 🎉**