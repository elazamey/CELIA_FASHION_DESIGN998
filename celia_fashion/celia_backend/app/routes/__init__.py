"""
مجموعة مسارات CELIA FASHION Backend
تجمع جميع مسارات النظام في مكان واحد
"""

# استيراد المسارات الرئيسية
from .users import router as users_router
from .products import router as products_router
from .articles import router as articles_router
from .orders import router as orders_router
from .ai import router as ai_router
from .media import router as media_router

# قائمة بجميع المسارات
all_routers = [
    users_router,
    products_router,
    articles_router,
    orders_router,
    ai_router,
    media_router,
]

__all__ = [
    "all_routers", 
    "users_router", 
    "products_router", 
    "articles_router",
    "orders_router",
    "ai_router",
    "media_router"
]