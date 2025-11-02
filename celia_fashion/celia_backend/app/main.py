"""
CELIA FASHION - FastAPI Backend
تطبيق التجارة الإلكترونية الفاخر للملابس
"""

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from datetime import datetime
import uvicorn
from loguru import logger
import os

from .database import create_tables, get_db
from .utils.shipping_initial_data import initialize_shipping_data
from .routes import products, users, orders, ai, articles, media, analytics
from .routes.search_fastapi import router as search_router
from .routes.admin import router as admin_router
from .routes.shipping import router as shipping_router
from .routes.reports import router as reports_router
from .routes.inventory import router as inventory_router
from .routes.raw_materials import router as raw_materials_router
from .routes.custom_products import router as custom_products_router
# APIs التحليل والتنبؤ المتقدمة
from .routes.ai_insights import router as ai_insights_router
from .routes.google_sheets_sync import router as google_sheets_router
# Phase 4: AI و Smart Features
from .routes.recommendations import router as recommendations_router
from .routes.forecasting import router as forecasting_router
from .routes.pricing import router as pricing_router
from .routes.marketing import router as marketing_router
from .auth import get_current_user

# إعداد التطبيق
@asynccontextmanager
async def lifespan(app: FastAPI):
    """إعداد وتحضير التطبيق"""
    # بدء التشغيل
    logger.info("🚀 بدء تشغيل CELIA FASHION Backend...")
    
    # إنشاء الجداول
    create_tables()
    logger.info("✅ تم إنشاء جداول قاعدة البيانات")
    
    # تهيئة بيانات الشحن الأولية
    from .database import SessionLocal
    db = SessionLocal()
    try:
        initialize_shipping_data(db)
        logger.info("✅ تم تهيئة بيانات الشحن")
        
        # تهيئة نظام التسويق الذكي
        from .utils.ai_marketing_initialization import initialize_ai_marketing_system
        ai_init_result = initialize_ai_marketing_system(db)
        if ai_init_result['success']:
            logger.info("🤖 تم تهيئة نظام التسويق الذكي بنجاح")
        else:
            logger.warning(f"⚠️ خطأ في تهيئة نظام التسويق الذكي: {ai_init_result.get('error', 'خطأ غير معروف')}")
    except Exception as e:
        logger.error(f"❌ خطأ في التهيئة: {e}")
    finally:
        db.close()
        logger.info("✅ تم تهيئة بيانات الشحن الأولية")
    except Exception as e:
        logger.error(f"❌ خطأ في تهيئة بيانات الشحن: {e}")
    finally:
        db.close()
    
    # إعداد سجلات النظام
    logger.info("📋 تم إعداد نظام السجلات")
    
    yield
    
    # إغلاق التطبيق
    logger.info("🛑 إيقاف تشغيل CELIA FASHION Backend")

# إنشاء تطبيق FastAPI
app = FastAPI(
    title="CELIA FASHION API",
    description="الواجهة البرمجية لمتجر CELIA FASHION الفاخر",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",  # توثيق Swagger
    redoc_url="/api/redoc",  # توثيق ReDoc
)

# إعداد CORS للسماح للواجهة الأمامية
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",  # Next.js محلياً
        "https://celia-fashion.vercel.app",  # Vercel للإنتاج
        "https://*.vercel.app",  # جميع إصدارات Vercel
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH"],
    allow_headers=["*"],
)

# إعداد Trusted Hosts للحماية
app.add_middleware(
    TrustedHostMiddleware, 
    allowed_hosts=["localhost", "127.0.0.1", "*.vercel.app", "*.railway.app"]
)

# تضمين المسارات
app.include_router(users.router, prefix="/api/users", tags=["المستخدمين"])
app.include_router(products.router, prefix="/api/products", tags=["المنتجات"])
app.include_router(orders.router, prefix="/api/orders", tags=["الطلبات"])
app.include_router(articles.router, prefix="/api/articles", tags=["مقالات الموضة"])
app.include_router(ai.router, prefix="/api/ai", tags=["الذكاء الاصطناعي"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["الإحصائيات والتحليلات"])
app.include_router(ai_insights_router, prefix="/api/ai", tags=["التحليل الذكي"])
app.include_router(google_sheets_router, prefix="/api/sheets", tags=["مزامنة Google Sheets"])
app.include_router(search_router, prefix="/api/admin/search", tags=["البحث المتقدم"])
app.include_router(admin_router, prefix="/api/admin", tags=["إدارة النظام"])
app.include_router(media.router, prefix="/api/admin/media", tags=["إدارة الوسائط"])
app.include_router(shipping_router, prefix="/api", tags=["الشحن والجمارك"])
app.include_router(reports_router, prefix="/api", tags=["التقارير المتقدمة"])
app.include_router(inventory_router, prefix="/api/admin/inventory", tags=["إدارة المخزون المتقدم"])
app.include_router(raw_materials_router, prefix="/api/admin/raw-materials", tags=["إدارة الخامات والإنتاج"])
app.include_router(custom_products_router, prefix="/api/custom-products", tags=["المنتجات المخصصة"])

# Phase 4: AI و Smart Features
app.include_router(recommendations_router, tags=["التوصيات الذكية"])
app.include_router(forecasting_router, tags=["التنبؤ والمخزون الذكي"])
app.include_router(pricing_router, tags=["التسعير الديناميكي"])
app.include_router(marketing_router, tags=["التسويق الآلي"])


# الصفحة الرئيسية
@app.get("/")
async def root():
    """الصفحة الرئيسية للـ API"""
    return {
        "message": "مرحباً بكم في CELIA FASHION API",
        "version": "1.0.0",
        "status": "متاح",
        "docs": "/api/docs"
    }

# اختبار قاعدة البيانات
@app.get("/api/health")
async def health_check(db=Depends(get_db)):
    """فحص صحة النظام"""
    try:
        # اختبار اتصال قاعدة البيانات
        db.execute("SELECT 1")
        
        # فحص نظام التسويق الذكي
        from .utils.ai_marketing_initialization import health_check_ai_marketing, get_ai_system_info
        ai_health = health_check_ai_marketing()
        ai_info = get_ai_system_info()
        
        return {
            "status": "healthy",
            "database": "متصل",
            "ai_marketing_system": {
                "healthy": ai_health['healthy'],
                "status": ai_info.get('initialization_status', 'غير معروف'),
                "subsystems": ai_info.get('subsystems_count', 0),
                "last_update": ai_info.get('last_update', 'غير معروف')
            },
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"خطأ في فحص الصحة: {e}")
        raise HTTPException(status_code=500, detail="خطأ في النظام")

# معالجة الأخطاء العامة
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    """معالج الأخطاء HTTP"""
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": True,
            "message": exc.detail,
            "status_code": exc.status_code
        }
    )

# معالجة الأخطاء العامة
@app.exception_handler(500)
async def internal_server_error(request, exc):
    """معالج أخطاء الخادم الداخلية"""
    logger.error(f"خطأ داخلي في الخادم: {exc}")
    return JSONResponse(
        status_code=500,
        content={
            "error": True,
            "message": "خطأ داخلي في الخادم",
            "status_code": 500
        }
    )

if __name__ == "__main__":
    # تشغيل الخادم للتطوير
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )