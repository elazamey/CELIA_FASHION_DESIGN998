# دليل متجر CELIA FASHION DESIGN الإلكتروني

## 📋 نظرة عامة على المشروع

**CELIA FASHION DESIGN** هو متجر إلكتروني راقي للملابس مصمم خصيصاً لعرض وبيع الملابس الفاخرة. يتميز بتصميم أنيق ونظيف يعكس طبيعة العلامة التجارية الفاخرة.

### 🎯 الهدف
إنشاء متجر إلكتروني متكامل (MVP) يشمل:
- واجهة مستخدم راقية وسهلة الاستخدام
- إدارة المنتجات والتصنيفات
- نظام الطلبات والمدفوعات
- لوحة تحكم إدارية
- نظام المستخدمين والحسابات

---

## 🏗️ بنية المشروع

### Frontend (React + TypeScript)
```
celia-frontend/
├── public/
│   ├── images/
│   │   ├── products/
│   │   ├── categories/
│   │   └── brand/
│   └── icons/
├── src/
│   ├── components/
│   │   ├── common/
│   │   ├── product/
│   │   ├── cart/
│   │   ├── auth/
│   │   └── admin/
│   ├── pages/
│   │   ├── home/
│   │   ├── products/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── profile/
│   │   └── admin/
│   ├── hooks/
│   ├── services/
│   ├── utils/
│   ├── types/
│   └── styles/
```

### Backend (FastAPI + SQLAlchemy)
```
celia-backend/
├── app/
│   ├── models/
│   │   ├── user.py
│   │   ├── product.py
│   │   ├── category.py
│   │   ├── order.py
│   │   └── cart.py
│   ├── schemas/
│   │   ├── user.py
│   │   ├── product.py
│   │   └── order.py
│   ├── routers/
│   │   ├── auth.py
│   │   ├── products.py
│   │   ├── orders.py
│   │   └── admin.py
│   ├── services/
│   │   ├── auth.py
│   │   ├── payment.py
│   │   └── email.py
│   ├── database.py
│   ├── main.py
│   └── config.py
```

### Database (SQLite/PostgreSQL)
```
Database Schema:
├── Users (مستخدمين)
├── Categories (تصنيفات)
├── Products (منتجات)
├── Orders (طلبات)
├── OrderItems (تفاصيل الطلبات)
├── Cart (سلة التسوق)
└── Payments (المدفوعات)
```

---

## 🛠️ التقنيات المطلوبة

### Frontend
- **React 18** - مكتبة الواجهة الأمامية
- **TypeScript** - لغة البرمجة النمطية
- **Tailwind CSS** - إطار عمل CSS
- **React Router** - التنقل
- **Axios** - طلبات API
- **React Hook Form** - إدارة النماذج
- **React Query** - إدارة البيانات
- **Framer Motion** - الرسوم المتحركة

### Backend
- **FastAPI** - إطار عمل Python
- **SQLAlchemy** - ORM لقاعدة البيانات
- **Pydantic** - التحقق من البيانات
- **JWT** - المصادقة
- **Passlib** - تشفير كلمات المرور
- **Stripe** - معالجة المدفوعات
- **SendGrid** - إرسال الإيميلات

### Database
- **SQLite** (للتطوير)
- **PostgreSQL** (للإنتاج)

### DevOps & Deployment
- **Docker** - الحاويات
- **Vercel** - نشر الفرونت إند
- **Railway** - نشر الباك إند
- **Cloudinary** - إدارة الصور

---

## 🚀 خطوات التطوير

### المرحلة 1: إعداد المشروع

#### 1.1 إنشاء مشروع React
```bash
# إنشاء مشروع React مع TypeScript
npx create-react-app celia-frontend --template typescript

# أو باستخدام Vite
npm create vite@latest celia-frontend -- --template react-ts
cd celia-frontend

# تثبيت المكتبات المطلوبة
npm install react-router-dom
npm install @tanstack/react-query
npm install axios
npm install react-hook-form
npm install framer-motion
npm install tailwindcss
npm install @headlessui/react
npm install @heroicons/react
```

#### 1.2 إنشاء مشروع FastAPI
```bash
# إنشاء مجلد المشروع
mkdir celia-backend && cd celia-backend

# إنشاء بيئة افتراضية
python -m venv venv

# تفعيل البيئة الافتراضية
# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

# تثبيت المكتبات
pip install fastapi
pip install uvicorn
pip install sqlalchemy
pip install passlib[bcrypt]
pip install python-jose[cryptography]
pip install python-multipart
pip install python-dotenv
pip install stripe
pip install sendgrid
pip install cloudinary
```

### المرحلة 2: إعداد قاعدة البيانات

#### 2.1 نماذج البيانات (Models)
```python
# models/user.py
from sqlalchemy import Column, Integer, String, DateTime, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True)
    full_name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    phone = Column(String)
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
```

#### 2.2 مخططات البيانات (Schemas)
```python
# schemas/user.py
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr
    username: Optional[str] = None
    full_name: str
    phone: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    username: Optional[str] = None
    full_name: Optional[str] = None
    phone: Optional[str] = None

class User(UserBase):
    id: int
    is_active: bool
    is_admin: bool
    created_at: datetime
    
    class Config:
        from_attributes = True
```

### المرحلة 3: إعداد API

#### 3.1 إعداد FastAPI
```python
# main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine
from .models import user, product, order
from .routers import auth, products, orders, admin
from .config import settings

# إنشاء الجداول
user.Base.metadata.create_all(bind=engine)
product.Base.metadata.create_all(bind=engine)
order.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CELIA FASHION API",
    description="API for CELIA FASHION DESIGN e-commerce platform",
    version="1.0.0"
)

# إعداد CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://celia-fashion.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# تسجيل المسارات
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(products.router, prefix="/api/products", tags=["Products"])
app.include_router(orders.router, prefix="/api/orders", tags=["Orders"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
```

#### 3.2 API للمسارات
```python
# routers/products.py
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..schemas import product as product_schema
from ..models import product as product_model
from ..services import auth

router = APIRouter()

@router.get("/", response_model=List[product_schema.Product])
def get_products(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    category_id: int = Query(None),
    db: Session = Depends(get_db),
    current_user: user_model.User = Depends(auth.get_current_user)
):
    """جلب جميع المنتجات مع التصفية والبحث"""
    products = product_model.Product.get_products(db, skip=skip, limit=limit, category_id=category_id)
    return products

@router.get("/{product_id}", response_model=product_schema.Product)
def get_product(product_id: int, db: Session = Depends(get_db)):
    """جلب منتج واحد بواسطة ID"""
    product = product_model.Product.get_product(db, product_id=product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@router.post("/", response_model=product_schema.Product)
def create_product(
    product: product_schema.ProductCreate,
    db: Session = Depends(get_db),
    current_user: user_model.User = Depends(auth.get_current_active_admin)
):
    """إنشاء منتج جديد (للمديرين فقط)"""
    return product_model.Product.create_product(db=db, product=product)

@router.put("/{product_id}", response_model=product_schema.Product)
def update_product(
    product_id: int,
    product_update: product_schema.ProductUpdate,
    db: Session = Depends(get_db),
    current_user: user_model.User = Depends(auth.get_current_active_admin)
):
    """تحديث منتج موجود"""
    return product_model.Product.update_product(db, product_id, product_update)

@router.delete("/{product_id}")
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: user_model.User = Depends(auth.get_current_active_admin)
):
    """حذف منتج"""
    product_model.Product.delete_product(db, product_id)
    return {"message": "Product deleted successfully"}
```

### المرحلة 4: تطوير الواجهة الأمامية

#### 4.1 إعداد Tailwind CSS
```css
/* src/styles/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;600;700&family=Inter:wght@300;400;500;600;700&display=swap');

@layer base {
  html {
    font-family: 'Inter', sans-serif;
  }
  
  .font-display {
    font-family: 'Cormorant Garamond', serif;
  }
}

@layer components {
  .btn-primary {
    @apply bg-neutral-900 text-white uppercase tracking-wider font-medium px-8 h-14 border border-neutral-900 transition-all duration-300 hover:bg-neutral-50 hover:text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2;
  }
  
  .btn-secondary {
    @apply bg-neutral-50 text-neutral-900 uppercase tracking-wider font-medium px-8 h-14 border border-neutral-300 transition-all duration-300 hover:bg-neutral-900 hover:text-white focus:outline-none focus:ring-2 focus:ring-neutral-300 focus:ring-offset-2;
  }
  
  .input-primary {
    @apply w-full h-14 px-4 border-0 border-b-2 border-neutral-300 focus:border-neutral-900 focus:outline-none bg-transparent transition-colors duration-300;
  }
  
  .card-product {
    @apply group cursor-pointer overflow-hidden transition-all duration-400 hover:scale-[1.02];
  }
  
  .product-image {
    @apply w-full aspect-[3/4] object-cover transition-transform duration-500 group-hover:scale-105;
  }
  
  .product-overlay {
    @apply absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-400 flex items-end justify-start p-6;
  }
  
  .product-info {
    @apply text-white opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-400;
  }
}
```

#### 4.2 مكون المنتج
```typescript
// src/components/product/ProductCard.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../../types/product';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  return (
    <Link to={`/products/${product.id}`} className="card-product">
      <div className="relative">
        <img
          src={product.image_url}
          alt={product.name}
          className="product-image"
        />
        <div className="product-overlay">
          <div className="product-info">
            <h3 className="font-display text-xl font-semibold mb-1">
              {product.name}
            </h3>
            <p className="text-lg font-medium">
              ${product.price}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
```

#### 4.3 صفحة المنتجات
```typescript
// src/pages/products/ProductsPage.tsx
import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getProducts } from '../../services/products';
import { Product } from '../../types/product';
import ProductCard from '../../components/product/ProductCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';

const ProductsPage: React.FC = () => {
  const [filters, setFilters] = useState({
    category: '',
    minPrice: '',
    maxPrice: '',
    sortBy: 'name'
  });

  const { data: products, isLoading, error } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => getProducts(filters)
  });

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message="Failed to load products" />;

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Hero Section */}
      <section className="relative h-[60vh] flex items-center justify-center bg-neutral-100">
        <div className="text-center">
          <h1 className="font-display text-5xl md:text-7xl font-bold text-neutral-900 mb-6">
            Collection
          </h1>
          <p className="text-lg text-neutral-700 max-w-2xl mx-auto px-4">
            Discover our curated selection of timeless fashion pieces
          </p>
        </div>
      </section>

      {/* Products Grid */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {products?.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default ProductsPage;
```

#### 4.4 سلة التسوق
```typescript
// src/components/cart/CartSidebar.tsx
import React, { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon, MinusIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useCart } from '../../hooks/useCart';

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const CartSidebar: React.FC<CartSidebarProps> = ({ isOpen, onClose }) => {
  const { items, updateQuantity, removeItem, total } = useCart();

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-in-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in-out duration-300"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-neutral-900/50 transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-300"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-300"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel className="pointer-events-auto w-screen max-w-md">
                  <div className="flex h-full flex-col bg-white shadow-xl">
                    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
                      <div className="flex items-start justify-between">
                        <Dialog.Title className="text-lg font-medium text-neutral-900">
                          Shopping cart
                        </Dialog.Title>
                        <div className="ml-3 flex h-7 items-center">
                          <button
                            type="button"
                            className="relative -m-2 p-2 text-neutral-400 hover:text-neutral-500"
                            onClick={onClose}
                          >
                            <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-8">
                        <div className="flow-root">
                          <ul role="list" className="-my-6 divide-y divide-neutral-200">
                            {items.map((item) => (
                              <li key={item.product.id} className="flex py-6">
                                <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border border-neutral-200">
                                  <img
                                    src={item.product.image_url}
                                    alt={item.product.name}
                                    className="h-full w-full object-cover object-center"
                                  />
                                </div>

                                <div className="ml-4 flex flex-1 flex-col">
                                  <div>
                                    <div className="flex justify-between text-base font-medium text-neutral-900">
                                      <h3>
                                        <a href={item.product.id}>
                                          {item.product.name}
                                        </a>
                                      </h3>
                                      <p className="ml-4">${item.product.price}</p>
                                    </div>
                                  </div>
                                  <div className="flex flex-1 items-end justify-between text-sm">
                                    <div className="flex items-center space-x-2">
                                      <button
                                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                                        className="p-1 rounded-full hover:bg-neutral-100"
                                      >
                                        <MinusIcon className="h-4 w-4" />
                                      </button>
                                      <span className="text-neutral-500">{item.quantity}</span>
                                      <button
                                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                                        className="p-1 rounded-full hover:bg-neutral-100"
                                      >
                                        <PlusIcon className="h-4 w-4" />
                                      </button>
                                    </div>

                                    <div className="flex">
                                      <button
                                        type="button"
                                        onClick={() => removeItem(item.product.id)}
                                        className="font-medium text-neutral-600 hover:text-neutral-500"
                                      >
                                        Remove
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-neutral-200 px-4 py-6 sm:px-6">
                      <div className="flex justify-between text-base font-medium text-neutral-900">
                        <p>Subtotal</p>
                        <p>${total.toFixed(2)}</p>
                      </div>
                      <div className="mt-6">
                        <a
                          href="/checkout"
                          className="btn-primary flex items-center justify-center w-full"
                        >
                          Checkout
                        </a>
                      </div>
                      <div className="mt-6 flex justify-center text-center text-sm text-neutral-500">
                        <p>
                          or{' '}
                          <button
                            type="button"
                            className="font-medium text-neutral-900 hover:text-neutral-500"
                            onClick={onClose}
                          >
                            Continue Shopping<span aria-hidden="true"> &rarr;</span>
                          </button>
                        </p>
                      </div>
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default CartSidebar;
```

### المرحلة 5: النظام الإداري

#### 5.1 لوحة التحكم الإدارية
```typescript
// src/pages/admin/Dashboard.tsx
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getDashboardStats } from '../../services/admin';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard: React.FC = () => {
  const { data: stats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: getDashboardStats
  });

  return (
    <div className="p-6">
      <h1 className="font-display text-3xl font-bold mb-8">Dashboard</h1>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-neutral-500 uppercase tracking-wide">Total Sales</h3>
          <p className="mt-2 text-3xl font-semibold text-neutral-900">
            ${stats?.totalSales?.toLocaleString()}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-neutral-500 uppercase tracking-wide">Orders</h3>
          <p className="mt-2 text-3xl font-semibold text-neutral-900">
            {stats?.totalOrders}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-neutral-500 uppercase tracking-wide">Products</h3>
          <p className="mt-2 text-3xl font-semibold text-neutral-900">
            {stats?.totalProducts}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-neutral-500 uppercase tracking-wide">Customers</h3>
          <p className="mt-2 text-3xl font-semibold text-neutral-900">
            {stats?.totalCustomers}
          </p>
        </div>
      </div>

      {/* Sales Chart */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-neutral-900 mb-4">Sales Overview</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={stats?.salesData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="sales" fill="#222222" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;
```

---

## 🎨 القوالب والمكتبات المجانية

### 1. قوالب واجهة المستخدم
- **Tailwind UI** - مكونات جاهزة
- **Headless UI** - مكونات بدون تصميم
- **React Spring** - رسوم متحركة
- **Framer Motion** - رسوم متحركة متقدمة

### 2. أيقونات ومخططات
- **Heroicons** - أيقونات SVG
- **Lucide React** - مكتبة أيقونات حديثة
- **Recharts** - مخططات بيانية
- **Chart.js** - مخططات تفاعلية

### 3. إدارة البيانات
- **React Query** - إدارة حالة الخادم
- **Zustand** - إدارة حالة بسيطة
- **React Hook Form** - إدارة النماذج
- **Yup** - التحقق من البيانات

### 4. صور ووسائط
- **Unsplash API** - صور عالية الجودة
- **Cloudinary** - إدارة الصور
- **Pexels API** - صور إضافية

---

## 🔐 نظام الأمان والمصادقة

### 1. JWT Authentication
```python
# services/auth.py
from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

SECRET_KEY = "your-secret-key-here"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return username
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
```

### 2. Rate Limiting
```python
# middleware/rate_limit.py
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

limiter = Limiter(key_func=get_remote_address)

@limiter.limit("5/minute")
@app.post("/api/auth/login")
async def login(request: Request, credentials: LoginCredentials):
    # Login logic here
    pass
```

---

## 💳 نظام الدفع

### 1. إعداد Stripe
```python
# services/payment.py
import stripe
from fastapi import HTTPException
from .config import settings

stripe.api_key = settings.STRIPE_SECRET_KEY

class PaymentService:
    @staticmethod
    async def create_payment_intent(amount: int, currency: str = "usd"):
        try:
            intent = stripe.PaymentIntent.create(
                amount=amount * 100,  # Stripe expects amount in cents
                currency=currency,
                automatic_payment_methods={"enabled": True},
            )
            return intent.client_secret
        except stripe.error.StripeError as e:
            raise HTTPException(status_code=400, detail=str(e))
    
    @staticmethod
    async def confirm_payment(payment_intent_id: str):
        try:
            intent = stripe.PaymentIntent.retrieve(payment_intent_id)
            return intent.status == "succeeded"
        except stripe.error.StripeError as e:
            raise HTTPException(status_code=400, detail=str(e))
```

### 2. واجهة الدفع
```typescript
// src/components/payment/StripeCheckout.tsx
import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { processPayment } from '../../services/payment';

const stripePromise = loadStripe('your-publishable-key');

const CheckoutForm: React.FC = () => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }

    setLoading(true);
    setError(null);

    const { error: submitError } = await stripe.confirmCardPayment(
      'client_secret_from_backend',
      {
        payment_method: {
          card: elements.getElement(CardElement),
        }
      }
    );

    if (submitError) {
      setError(submitError.message || 'Payment failed');
    } else {
      // Payment succeeded
      alert('Payment successful!');
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-4 border border-neutral-300 rounded">
        <CardElement 
          options={{
            style: {
              base: {
                fontSize: '16px',
                color: '#424770',
                '::placeholder': {
                  color: '#aab7c4',
                },
              },
            },
          }}
        />
      </div>
      
      {error && (
        <div className="text-red-600 text-sm">
          {error}
        </div>
      )}
      
      <button
        type="submit"
        disabled={!stripe || loading}
        className="btn-primary w-full disabled:opacity-50"
      >
        {loading ? 'Processing...' : 'Pay Now'}
      </button>
    </form>
  );
};

const StripeCheckout: React.FC = () => {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm />
    </Elements>
  );
};

export default StripeCheckout;
```

---

## 📧 نظام الإشعارات والإيميلات

### 1. إعداد SendGrid
```python
# services/email.py
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail
from .config import settings

class EmailService:
    def __init__(self):
        self.sg = SendGridAPIClient(settings.SENDGRID_API_KEY)
    
    async def send_order_confirmation(self, order, customer_email):
        message = Mail(
            from_email='orders@celia-fashion.com',
            to_emails=customer_email,
            subject=f'Order Confirmation - #{order.id}',
            html_content=self.get_order_confirmation_html(order)
        )
        
        try:
            response = self.sg.send(message)
            return response.status_code == 202
        except Exception as e:
            print(f"Error sending email: {e}")
            return False
    
    def get_order_confirmation_html(self, order):
        return f"""
        <!DOCTYPE html>
        <html>
        <head>
            <title>Order Confirmation</title>
            <style>
                body {{ font-family: 'Arial', sans-serif; line-height: 1.6; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ text-align: center; border-bottom: 2px solid #222; padding-bottom: 20px; }}
                .order-details {{ margin: 20px 0; }}
                .item {{ display: flex; justify-content: space-between; padding: 10px 0; }}
                .total {{ font-weight: bold; font-size: 18px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>CELIA FASHION DESIGN</h1>
                    <p>Order Confirmation</p>
                </div>
                
                <div class="order-details">
                    <h2>Order #{order.id}</h2>
                    <p>Thank you for your purchase!</p>
                    
                    <div class="item">
                        <span>Order Date:</span>
                        <span>{order.created_at.strftime('%B %d, %Y')}</span>
                    </div>
                    
                    <div class="item">
                        <span>Total Amount:</span>
                        <span class="total">${order.total_amount}</span>
                    </div>
                </div>
                
                <p>We'll notify you when your order ships.</p>
            </div>
        </body>
        </html>
        """
```

---

## 🛡️ تحسين الأداء والأمان

### 1. تحسين الصور
```typescript
// src/utils/imageOptimization.ts
export const getOptimizedImageUrl = (url: string, width?: number, height?: number) => {
  const cloudinaryUrl = 'https://res.cloudinary.com/your-cloudinary-account';
  const transformations = [
    width ? `w_${width}` : '',
    height ? `h_${height}` : '',
    'c_fill',
    'f_auto',
    'q_auto'
  ].filter(Boolean).join(',');
  
  return `${cloudinaryUrl}/image/upload/${transformations}/${url}`;
};
```

### 2. التخزين المؤقت
```python
# middleware/cache.py
from fastapi import Request, Response
from functools import wraps
import redis
import json

redis_client = redis.Redis(host='localhost', port=6379, db=0)

def cache_response(expire_seconds: int = 300):
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            # Generate cache key
            cache_key = f"{func.__name__}:{hash(str(args) + str(kwargs))}"
            
            # Try to get from cache
            cached = redis_client.get(cache_key)
            if cached:
                return json.loads(cached)
            
            # Call function and cache result
            result = await func(*args, **kwargs)
            redis_client.setex(cache_key, expire_seconds, json.dumps(result))
            
            return result
        return wrapper
    return decorator

@cache_response(expire_seconds=600)
@app.get("/api/products")
async def get_cached_products():
    # Your logic here
    pass
```

---

## 🚀 خطوات النشر

### 1. نشر Backend على Railway
```bash
# إنشاء Dockerfile للـ Backend
# Dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]

# إنشاء ملف requirements.txt
fastapi==0.104.1
uvicorn[standard]==0.24.0
sqlalchemy==2.0.23
passlib[bcrypt]==1.7.4
python-jose[cryptography]==3.3.0
python-multipart==0.0.6
python-dotenv==1.0.0
stripe==7.8.0
sendgrid==6.11.0
cloudinary==1.38.0
redis==5.0.1
```

```bash
# نشر على Railway
npm install -g @railway/cli
railway login
railway init
railway up
```

### 2. نشر Frontend على Vercel
```json
// package.json
{
  "scripts": {
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

```bash
# نشر على Vercel
npm install -g vercel
vercel --prod
```

### 3. إعداد متغيرات البيئة
```bash
# Backend (.env)
DATABASE_URL=postgresql://user:password@host:port/database
SECRET_KEY=your-secret-key
STRIPE_SECRET_KEY=sk_test_...
SENDGRID_API_KEY=SG...
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Frontend (.env.local)
REACT_APP_API_URL=https://your-backend-url.railway.app
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_...
REACT_APP_CLOUDINARY_CLOUD_NAME=your-cloud-name
```

---

## 📱 اختبار التطبيق

### 1. اختبارات الواجهة الأمامية
```typescript
// src/tests/ProductCard.test.tsx
import { render, screen } from '@testing-library/react';
import ProductCard from '../components/product/ProductCard';
import { mockProduct } from '../__mocks__/products';

describe('ProductCard', () => {
  it('renders product information', () => {
    render(<ProductCard product={mockProduct} />);
    
    expect(screen.getByText(mockProduct.name)).toBeInTheDocument();
    expect(screen.getByText(`$${mockProduct.price}`)).toBeInTheDocument();
    expect(screen.getByAltText(mockProduct.name)).toHaveAttribute('src', mockProduct.image_url);
  });

  it('applies correct hover effects', () => {
    render(<ProductCard product={mockProduct} />);
    
    const card = screen.getByRole('link');
    expect(card).toHaveClass('card-product');
  });
});
```

### 2. اختبارات الواجهة الخلفية
```python
# tests/test_products.py
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_get_products():
    response = client.get("/api/products/")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_create_product():
    product_data = {
        "name": "Test Product",
        "price": 99.99,
        "description": "Test description",
        "category_id": 1
    }
    
    response = client.post("/api/products/", json=product_data)
    assert response.status_code == 201
    assert response.json()["name"] == product_data["name"]
```

---

## 📊 مراقبة الأداء والتحليلات

### 1. إعداد Google Analytics
```typescript
// src/utils/analytics.ts
import { gtag } from 'gtag';

export const trackEvent = (action: string, category: string, label?: string, value?: number) => {
  gtag('event', action, {
    event_category: category,
    event_label: label,
    value: value,
  });
};

export const trackPageView = (pageName: string) => {
  gtag('config', 'GA_MEASUREMENT_ID', {
    page_title: pageName,
    page_location: window.location.href,
  });
};
```

### 2. مراقبة الأخطاء
```typescript
// src/utils/errorReporting.ts
export const reportError = (error: Error, context?: string) => {
  console.error(`Error in ${context}:`, error);
  
  // يمكن إضافة خدمة مثل Sentry هنا
  // Sentry.captureException(error, { extra: { context } });
};
```

---

## 🎯 الخطوات التالية والتطوير المستقبلي

### المرحلة الأولى (MVP)
- ✅ واجهة مستخدم أساسية
- ✅ إدارة المنتجات
- ✅ نظام الطلبات
- ✅ المصادقة الأساسية
- ✅ سلة التسوق

### المرحلة الثانية (التحسينات)
- 🔄 نظام دفع متقدم
- 🔄 تتبع الطلبات
- 🔄 نظام التقييمات
- 🔄 بحث متقدم
- 🔄 تصفية المنتجات

### المرحلة الثالثة (التوسعات)
- 📱 تطبيق الهاتف المحمول
- 🌍 تهيئة متعدد اللغات
- 🤖 ذكاء اصطناعي للتوصيات
- 📊 تحليلات متقدمة
- 🔗 تكامل مع منصات التواصل

---

## 💡 نصائح مهمة للنجاح

### 1. تحسين محركات البحث (SEO)
- استخدم meta tags مناسبة
- أنشئ sitemap.xml
- استخدم structured data
- احرص على سرعة التحميل

### 2. تجربة المستخدم (UX)
- اجعل التصميم responsive
- قلل من خطوات الشراء
- استخدم رسائل واضحة
- وفر خيارات دفع متعددة

### 3. الأمان
- استخدم HTTPS دائماً
- قم بتشفير كلمات المرور
- فعّل المصادقة الثنائية
- راقب النشاط المشبوه

### 4. الأداء
- استخدم CDN للصور
- فعّل التخزين المؤقت
- قلل من حجم الملفات
- استخدم lazy loading

---

هذا الدليل الشامل يوفر كل ما تحتاجه لبناء متجر إلكتروني احترافي لـ CELIA FASHION DESIGN. يمكنك البدء فوراً باتباع الخطوات المذكورة وإنشاء متجرك الإلكتروني خطوة بخطوة.