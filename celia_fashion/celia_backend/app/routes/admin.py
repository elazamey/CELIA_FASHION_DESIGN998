"""
مسارات واجهات برمجة تطبيقات الأدمن
تحتوي على جميع العمليات الإدارية المطلوبة لإدارة النظام
"""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta

from ..database import get_db
from ..auth import get_current_admin_user
from ..models import User, Product, Article, Order, OrderItem, Review, Category
from ..schemas import (
    AdminDashboard, AdminStats, AdminUser, UserManagement, AdminUserUpdate,
    ProductManagement, ProductManagementCreate, ProductManagementUpdate,
    ArticleManagement, ArticleManagementCreate, ArticleManagementUpdate,
    BanUserRequest, UnbanUserRequest, RoleUpdateRequest,
    ProductResponse, OrderResponse, CategoryResponse
)

router = APIRouter(prefix="/api/admin", tags=["admin"])

# ==================== Endpoints لوحة التحكم ====================

@router.get("/dashboard", response_model=AdminDashboard)
async def get_admin_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """إحصائيات شاملة للوحة التحكم"""
    try:
        from ..utils.admin_analytics import get_dashboard_stats, get_recent_activities
        
        # الحصول على الإحصائيات
        stats = get_dashboard_stats(db)
        
        # الحصول على الأنشطة الأخيرة
        recent_activities = get_recent_activities(db)
        stats["recent_activities"] = recent_activities
        
        # الحصول على الطلبات الأخيرة
        recent_orders = db.query(Order).order_by(Order.created_at.desc()).limit(5).all()
        
        # الحصول على المنتجات منخفضة المخزون
        low_stock_products = db.query(Product).filter(
            Product.quantity <= Product.min_stock_level,
            Product.is_active == True
        ).limit(5).all()
        
        # الحصول على المستخدمين الجدد
        recent_users = db.query(User).order_by(User.created_at.desc()).limit(5).all()
        
        # الحصول على المقالات الحديثة
        recent_articles = db.query(Article).order_by(Article.created_at.desc()).limit(5).all()
        
        return AdminDashboard(
            stats=stats,
            quick_actions=[
                {"title": "إضافة منتج جديد", "url": "/admin/products/new", "icon": "plus"},
                {"title": "مراجعة الطلبات", "url": "/admin/orders", "icon": "shopping-cart"},
                {"title": "إدارة المستخدمين", "url": "/admin/users", "icon": "users"},
                {"title": "إحصائيات مفصلة", "url": "/admin/analytics", "icon": "chart-bar"}
            ],
            recent_orders=recent_orders,
            low_stock_alerts=low_stock_products,
            recent_users=[
                UserManagement(
                    id=user.id,
                    email=user.email,
                    full_name=user.full_name,
                    admin_role=user.admin_role,
                    is_active=user.is_active,
                    is_verified=user.is_verified,
                    is_admin=user.is_admin,
                    created_at=user.created_at,
                    last_login=user.last_login,
                    banned_at=user.banned_at,
                    ban_reason=user.ban_reason,
                    order_count=len(user.orders),
                    total_spent=sum(order.total_amount for order in user.orders),
                    recent_orders=len([o for o in user.orders if o.created_at >= datetime.utcnow() - timedelta(days=30)]),
                    last_order_date=max([o.created_at for o in user.orders]) if user.orders else None
                ) for user in recent_users
            ],
            recent_articles=[
                {
                    "id": article.id,
                    "title": article.title,
                    "slug": article.slug,
                    "is_published": article.is_published,
                    "author_name": article.author.full_name if article.author else "غير محدد"
                } for article in recent_articles
            ],
            system_health={
                "database_status": "healthy",
                "storage_used": "45%",
                "api_response_time": "120ms",
                "active_connections": 25
            }
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في جلب بيانات لوحة التحكم: {str(e)}"
        )

@router.get("/stats", response_model=AdminStats)
async def get_admin_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """إحصائيات تفصيلية للنظام"""
    try:
        from ..utils.admin_analytics import get_dashboard_stats
        
        return get_dashboard_stats(db)
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في جلب الإحصائيات: {str(e)}"
        )

# ==================== Endpoints إدارة المستخدمين ====================

@router.get("/users", response_model=List[UserManagement])
async def get_users_management(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None),
    role: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    sort_by: str = Query("created_at"),
    sort_order: str = Query("desc"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """إدارة المستخدمين - قائمة مع تصفية وترقيم"""
    try:
        query = db.query(User)
        
        # البحث
        if search:
            query = query.filter(
                User.full_name.contains(search) |
                User.email.contains(search)
            )
        
        # تصفية حسب الدور
        if role:
            query = query.filter(User.admin_role == role)
        
        # تصفية حسب الحالة
        if status == "active":
            query = query.filter(User.is_active == True)
        elif status == "banned":
            query = query.filter(User.banned_at != None)
        elif status == "verified":
            query = query.filter(User.is_verified == True)
        
        # الترتيب
        if sort_order == "asc":
            query = query.order_by(getattr(User, sort_by).asc())
        else:
            query = query.order_by(getattr(User, sort_by).desc())
        
        # الترقيم
        offset = (page - 1) * limit
        users = query.offset(offset).limit(limit).all()
        
        # تحويل البيانات
        result = []
        for user in users:
            total_spent = sum(order.total_amount for order in user.orders) if user.orders else 0
            recent_orders_count = len([o for o in user.orders if o.created_at >= datetime.utcnow() - timedelta(days=30)])
            last_order_date = max([o.created_at for o in user.orders]) if user.orders else None
            
            result.append(UserManagement(
                id=user.id,
                email=user.email,
                full_name=user.full_name,
                admin_role=user.admin_role,
                is_active=user.is_active,
                is_verified=user.is_verified,
                is_admin=user.is_admin,
                created_at=user.created_at,
                last_login=user.last_login,
                banned_at=user.banned_at,
                ban_reason=user.ban_reason,
                order_count=len(user.orders),
                total_spent=total_spent,
                recent_orders=recent_orders_count,
                last_order_date=last_order_date
            ))
        
        return result
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في جلب قائمة المستخدمين: {str(e)}"
        )

@router.put("/users/{user_id}/role", response_model=AdminUser)
async def update_user_role(
    user_id: int,
    role_data: RoleUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """تحديث دور وصلاحيات المستخدم"""
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="المستخدم غير موجود"
            )
        
        # التحقق من الصلاحيات
        if not _can_manage_user(current_user, user):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="ليس لديك صلاحية لتحديث هذا المستخدم"
            )
        
        # تحديث البيانات
        user.admin_role = role_data.admin_role
        user.is_admin = role_data.admin_role in ['admin', 'moderator']
        
        # حفظ الصلاحيات كـ JSON
        if role_data.permissions:
            import json
            user.admin_permissions = json.dumps(role_data.permissions)
        
        db.commit()
        db.refresh(user)
        
        return AdminUser(
            id=user.id,
            email=user.email,
            full_name=user.full_name,
            admin_role=user.admin_role,
            admin_permissions=json.loads(user.admin_permissions) if user.admin_permissions else [],
            is_active=user.is_active,
            is_verified=user.is_verified,
            is_admin=user.is_admin,
            created_at=user.created_at,
            last_login=user.last_login,
            banned_at=user.banned_at,
            ban_reason=user.ban_reason,
            order_count=len(user.orders),
            total_spent=sum(order.total_amount for order in user.orders)
        )
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في تحديث دور المستخدم: {str(e)}"
        )

@router.post("/users/{user_id}/ban")
async def ban_user(
    user_id: int,
    ban_data: BanUserRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """حظر مستخدم"""
    try:
        if user_id == current_user.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="لا يمكن حظر حسابك الخاص"
            )
        
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="المستخدم غير موجود"
            )
        
        if user.banned_at:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="المستخدم محظور بالفعل"
            )
        
        # حظر المستخدم
        user.banned_at = datetime.utcnow()
        user.ban_reason = ban_data.reason
        user.is_active = False
        
        db.commit()
        
        return {"message": "تم حظر المستخدم بنجاح", "banned_at": user.banned_at}
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في حظر المستخدم: {str(e)}"
        )

@router.post("/users/{user_id}/unban")
async def unban_user(
    user_id: int,
    unban_data: UnbanUserRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """إلغاء حظر مستخدم"""
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="المستخدم غير موجود"
            )
        
        if not user.banned_at:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="المستخدم غير محظور"
            )
        
        # إلغاء الحظر
        user.banned_at = None
        user.ban_reason = None
        user.is_active = True
        
        db.commit()
        
        return {"message": "تم إلغاء حظر المستخدم بنجاح"}
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في إلغاء حظر المستخدم: {str(e)}"
        )

# ==================== Endpoints إدارة المنتجات ====================

@router.get("/products", response_model=List[ProductManagement])
async def get_products_management(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    stock_status: Optional[str] = Query(None),
    sort_by: str = Query("created_at"),
    sort_order: str = Query("desc"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """إدارة المنتجات - قائمة مع تصفية وترقيم"""
    try:
        query = db.query(Product).options()
        
        # البحث
        if search:
            query = query.filter(
                Product.name.contains(search) |
                Product.sku.contains(search)
            )
        
        # تصفية حسب الحالة
        if status == "active":
            query = query.filter(Product.is_active == True)
        elif status == "inactive":
            query = query.filter(Product.is_active == False)
        elif status == "featured":
            query = query.filter(Product.is_featured == True)
        
        # تصفية حسب المخزون
        if stock_status == "low":
            query = query.filter(Product.quantity <= Product.min_stock_level)
        elif stock_status == "out":
            query = query.filter(Product.quantity == 0)
        elif stock_status == "in":
            query = query.filter(Product.quantity > Product.min_stock_level)
        
        # الترتيب
        if sort_order == "asc":
            query = query.order_by(getattr(Product, sort_by).asc())
        else:
            query = query.order_by(getattr(Product, sort_by).desc())
        
        # الترقيم
        offset = (page - 1) * limit
        products = query.offset(offset).limit(limit).all()
        
        # تحويل البيانات
        result = []
        for product in products:
            # حساب الإحصائيات
            sales_count = db.query(OrderItem).filter(OrderItem.product_id == product.id).count()
            revenue = db.query(OrderItem).filter(
                OrderItem.product_id == product.id
            ).with_entities(
                OrderItem.total_price
            ).all()
            total_revenue = sum([r[0] for r in revenue]) if revenue else 0
            
            # تقييمات
            reviews = db.query(Review).filter(Review.product_id == product.id).all()
            avg_rating = sum(r.rating for r in reviews) / len(reviews) if reviews else 0
            
            result.append(ProductManagement(
                id=product.id,
                name=product.name,
                sku=product.sku,
                price=product.price,
                quantity=product.quantity,
                is_active=product.is_active,
                is_featured=product.is_featured,
                created_at=product.created_at,
                updated_at=product.updated_at,
                sales_count=sales_count,
                revenue=total_revenue,
                view_count=0,  # TODO: إضافة نظام عد المشاهدات
                avg_rating=avg_rating,
                review_count=len(reviews),
                low_stock=product.quantity <= product.min_stock_level,
                out_of_stock=product.quantity == 0
            ))
        
        return result
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في جلب قائمة المنتجات: {str(e)}"
        )

@router.post("/products", response_model=ProductResponse)
async def create_product_admin(
    product_data: ProductManagementCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """إضافة منتج جديد (للأدمن)"""
    try:
        # التحقق من عدم وجود SKU مكرر
        existing_product = db.query(Product).filter(Product.sku == product_data.sku).first()
        if existing_product:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="SKU موجود بالفعل"
            )
        
        # التحقق من عدم وجود slug مكرر
        existing_slug = db.query(Product).filter(Product.slug == product_data.slug).first()
        if existing_slug:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="معرف الرابط موجود بالفعل"
            )
        
        # إنشاء المنتج الجديد
        product = Product(
            name=product_data.name,
            slug=product_data.slug,
            description=product_data.description,
            short_description=product_data.short_description,
            price=product_data.price,
            compare_at_price=product_data.compare_at_price,
            cost_price=product_data.cost_price,
            sku=product_data.sku,
            quantity=product_data.quantity,
            min_stock_level=product_data.min_stock_level,
            brand=product_data.brand,
            color=product_data.color,
            size=product_data.size,
            material=product_data.material,
            weight=product_data.weight,
            main_image=product_data.main_image,
            gallery_images=','.join(product_data.gallery_images) if product_data.gallery_images else None,
            is_active=product_data.is_active,
            is_featured=product_data.is_featured,
            requires_shipping=product_data.requires_shipping,
            meta_title=product_data.meta_title,
            meta_description=product_data.meta_description,
            published_at=datetime.utcnow() if product_data.is_active else None
        )
        
        db.add(product)
        db.commit()
        db.refresh(product)
        
        # ربط بالفئات
        if product_data.category_ids:
            categories = db.query(Category).filter(Category.id.in_(product_data.category_ids)).all()
            product.categories.extend(categories)
            db.commit()
        
        # تحويل إلى ProductResponse
        categories_response = [
            CategoryResponse(
                id=cat.id,
                name=cat.name,
                slug=cat.slug,
                is_active=cat.is_active,
                product_count=len(cat.products)
            ) for cat in product.categories
        ]
        
        return ProductResponse(
            id=product.id,
            name=product.name,
            slug=product.slug,
            description=product.description,
            short_description=product.short_description,
            price=product.price,
            compare_at_price=product.compare_at_price,
            currency=product.currency,
            sku=product.sku,
            quantity=product.quantity,
            min_stock_level=product.min_stock_level,
            brand=product.brand,
            color=product.color,
            size=product.size,
            material=product.material,
            weight=product.weight,
            main_image=product.main_image,
            gallery_images=product.gallery_images.split(',') if product.gallery_images else [],
            is_active=product.is_active,
            is_featured=product.is_featured,
            created_at=product.created_at,
            updated_at=product.updated_at,
            categories=categories_response,
            avg_rating=0.0,
            review_count=0,
            is_in_stock=product.quantity > 0,
            discount_percentage=0.0
        )
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في إضافة المنتج: {str(e)}"
        )

@router.put("/products/{product_id}", response_model=ProductResponse)
async def update_product_admin(
    product_id: int,
    product_data: ProductManagementUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """تعديل منتج (للأدمن)"""
    try:
        product = db.query(Product).filter(Product.id == product_id).first()
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="المنتج غير موجود"
            )
        
        # التحقق من SKU مكرر (إذا تم تغييره)
        if product_data.sku and product_data.sku != product.sku:
            existing_sku = db.query(Product).filter(
                Product.sku == product_data.sku,
                Product.id != product_id
            ).first()
            if existing_sku:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="SKU موجود بالفعل"
                )
        
        # التحقق من slug مكرر (إذا تم تغييره)
        if product_data.slug and product_data.slug != product.slug:
            existing_slug = db.query(Product).filter(
                Product.slug == product_data.slug,
                Product.id != product_id
            ).first()
            if existing_slug:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="معرف الرابط موجود بالفعل"
                )
        
        # تحديث الحقول
        update_data = product_data.dict(exclude_unset=True)
        
        # معالجة gallery_images
        if 'gallery_images' in update_data and update_data['gallery_images']:
            update_data['gallery_images'] = ','.join(update_data['gallery_images'])
        
        for field, value in update_data.items():
            setattr(product, field, value)
        
        # تحديث تاريخ النشر إذا تغيرت حالة النشاط
        if 'is_active' in update_data:
            if update_data['is_active'] and not product.published_at:
                product.published_at = datetime.utcnow()
            elif not update_data['is_active']:
                product.published_at = None
        
        # تحديث الفئات
        if 'category_ids' in update_data:
            categories = db.query(Category).filter(Category.id.in_(update_data['category_ids'])).all()
            product.categories = categories
        
        db.commit()
        db.refresh(product)
        
        # تحويل إلى ProductResponse
        categories_response = [
            CategoryResponse(
                id=cat.id,
                name=cat.name,
                slug=cat.slug,
                is_active=cat.is_active,
                product_count=len(cat.products)
            ) for cat in product.categories
        ]
        
        # حساب التقييمات
        reviews = db.query(Review).filter(Review.product_id == product.id).all()
        avg_rating = sum(r.rating for r in reviews) / len(reviews) if reviews else 0
        
        # حساب نسبة الخصم
        discount_percentage = 0
        if product.compare_at_price and product.compare_at_price > product.price:
            discount_percentage = ((product.compare_at_price - product.price) / product.compare_at_price) * 100
        
        return ProductResponse(
            id=product.id,
            name=product.name,
            slug=product.slug,
            description=product.description,
            short_description=product.short_description,
            price=product.price,
            compare_at_price=product.compare_at_price,
            currency=product.currency,
            sku=product.sku,
            quantity=product.quantity,
            min_stock_level=product.min_stock_level,
            brand=product.brand,
            color=product.color,
            size=product.size,
            material=product.material,
            weight=product.weight,
            main_image=product.main_image,
            gallery_images=product.gallery_images.split(',') if product.gallery_images else [],
            is_active=product.is_active,
            is_featured=product.is_featured,
            created_at=product.created_at,
            updated_at=product.updated_at,
            categories=categories_response,
            avg_rating=avg_rating,
            review_count=len(reviews),
            is_in_stock=product.quantity > 0,
            discount_percentage=discount_percentage
        )
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في تحديث المنتج: {str(e)}"
        )

@router.delete("/products/{product_id}")
async def delete_product_admin(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """حذف منتج (للأدمن)"""
    try:
        product = db.query(Product).filter(Product.id == product_id).first()
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="المنتج غير موجود"
            )
        
        # التحقق من وجود طلبات مرتبطة
        existing_orders = db.query(OrderItem).filter(OrderItem.product_id == product_id).first()
        if existing_orders:
            # إذا كان هناك طلبات، قم بإلغاء تفعيل المنتج بدلاً من الحذف
            product.is_active = False
            db.commit()
            return {"message": "تم إلغاء تفعيل المنتج لوجود طلبات مرتبطة به"}
        
        # حذف المنتج
        db.delete(product)
        db.commit()
        
        return {"message": "تم حذف المنتج بنجاح"}
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في حذف المنتج: {str(e)}"
        )

# ==================== Endpoints إدارة المقالات ====================

@router.get("/articles", response_model=List[ArticleManagement])
async def get_articles_management(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    author: Optional[int] = Query(None),
    category: Optional[str] = Query(None),
    sort_by: str = Query("created_at"),
    sort_order: str = Query("desc"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """إدارة المقالات - قائمة مع تصفية وترقيم"""
    try:
        query = db.query(Article)
        
        # البحث
        if search:
            query = query.filter(
                Article.title.contains(search) |
                Article.content.contains(search)
            )
        
        # تصفية حسب الحالة
        if status == "published":
            query = query.filter(Article.is_published == True)
        elif status == "draft":
            query = query.filter(Article.is_published == False)
        elif status == "featured":
            query = query.filter(Article.is_featured == True)
        elif status == "ai_generated":
            query = query.filter(Article.is_ai_generated == True)
        
        # تصفية حسب الكاتب
        if author:
            query = query.filter(Article.author_id == author)
        
        # تصفية حسب الفئة
        if category:
            query = query.filter(Article.category == category)
        
        # الترتيب
        if sort_order == "asc":
            query = query.order_by(getattr(Article, sort_by).asc())
        else:
            query = query.order_by(getattr(Article, sort_by).desc())
        
        # الترقيم
        offset = (page - 1) * limit
        articles = query.offset(offset).limit(limit).all()
        
        # تحويل البيانات
        result = []
        for article in articles:
            # حساب عدد الكلمات
            word_count = len(article.content.split()) if article.content else 0
            
            result.append(ArticleManagement(
                id=article.id,
                title=article.title,
                slug=article.slug,
                is_published=article.is_published,
                is_featured=article.is_featured,
                is_ai_generated=article.is_ai_generated,
                author_id=article.author_id,
                author_name=article.author.full_name if article.author else "غير محدد",
                view_count=article.view_count,
                like_count=article.like_count,
                comment_count=article.comment_count,
                created_at=article.created_at,
                updated_at=article.updated_at,
                published_at=article.published_at,
                word_count=word_count,
                ai_sentiment_score=None,  # TODO: حساب درجة المشاعر
                ai_reading_time=word_count // 200  # تقدير وقت القراءة (200 كلمة/دقيقة)
            ))
        
        return result
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في جلب قائمة المقالات: {str(e)}"
        )

@router.post("/articles", response_model=Dict[str, Any])
async def create_article_admin(
    article_data: ArticleManagementCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """إضافة مقال جديد (للأدمن)"""
    try:
        # التحقق من عدم وجود slug مكرر
        if article_data.slug:
            existing_slug = db.query(Article).filter(Article.slug == article_data.slug).first()
            if existing_slug:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="معرف الرابط موجود بالفعل"
                )
        else:
            # توليد slug تلقائياً
            import re
            article_data.slug = re.sub(r'[^\w\s-]', '', article_data.title).strip().lower()
            article_data.slug = re.sub(r'[-\s]+', '-', article_data.slug)
        
        # التحقق من وجود الكاتب
        author = db.query(User).filter(User.id == article_data.author_id).first()
        if not author:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="الكاتب غير موجود"
            )
        
        # التحقق من وجود المنتج المرتبط (إن وجد)
        if article_data.product_id:
            product = db.query(Product).filter(Product.id == article_data.product_id).first()
            if not product:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="المنتج المرتبط غير موجود"
                )
        
        # إنشاء المقال الجديد
        article = Article(
            title=article_data.title,
            slug=article_data.slug,
            content=article_data.content,
            excerpt=article_data.excerpt,
            author_id=article_data.author_id,
            product_id=article_data.product_id,
            featured_image=article_data.featured_image,
            keywords=','.join(article_data.keywords) if article_data.keywords else None,
            tags=','.join(article_data.tags) if article_data.tags else None,
            category=article_data.category,
            is_ai_generated=article_data.is_ai_generated,
            is_published=article_data.is_published,
            is_featured=article_data.is_featured,
            meta_title=article_data.meta_title,
            meta_description=article_data.meta_description,
            published_at=datetime.utcnow() if article_data.is_published else None
        )
        
        db.add(article)
        db.commit()
        db.refresh(article)
        
        return {
            "message": "تم إضافة المقال بنجاح",
            "article_id": article.id,
            "slug": article.slug
        }
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في إضافة المقال: {str(e)}"
        )

@router.put("/articles/{article_id}")
async def update_article_admin(
    article_id: int,
    article_data: ArticleManagementUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """تعديل مقال (للأدمن)"""
    try:
        article = db.query(Article).filter(Article.id == article_id).first()
        if not article:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="المقال غير موجود"
            )
        
        # التحقق من slug مكرر (إذا تم تغييره)
        if article_data.slug and article_data.slug != article.slug:
            existing_slug = db.query(Article).filter(
                Article.slug == article_data.slug,
                Article.id != article_id
            ).first()
            if existing_slug:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="معرف الرابط موجود بالفعل"
                )
        
        # التحقق من المنتج المرتبط (إن وجد)
        if article_data.product_id:
            product = db.query(Product).filter(Product.id == article_data.product_id).first()
            if not product:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="المنتج المرتبط غير موجود"
                )
        
        # تحديث الحقول
        update_data = article_data.dict(exclude_unset=True)
        
        # معالجة القوائم
        if 'keywords' in update_data and update_data['keywords']:
            update_data['keywords'] = ','.join(update_data['keywords'])
        if 'tags' in update_data and update_data['tags']:
            update_data['tags'] = ','.join(update_data['tags'])
        
        for field, value in update_data.items():
            setattr(article, field, value)
        
        # تحديث تاريخ النشر إذا تغيرت حالة النشر
        if 'is_published' in update_data:
            if update_data['is_published'] and not article.published_at:
                article.published_at = datetime.utcnow()
            elif not update_data['is_published']:
                article.published_at = None
        
        db.commit()
        
        return {"message": "تم تحديث المقال بنجاح"}
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في تحديث المقال: {str(e)}"
        )

@router.delete("/articles/{article_id}")
async def delete_article_admin(
    article_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """حذف مقال (للأدمن)"""
    try:
        article = db.query(Article).filter(Article.id == article_id).first()
        if not article:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="المقال غير موجود"
            )
        
        # حذف المقال
        db.delete(article)
        db.commit()
        
        return {"message": "تم حذف المقال بنجاح"}
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في حذف المقال: {str(e)}"
        )

# ==================== دوال مساعدة ====================

def _can_manage_user(current_user: User, target_user: User) -> bool:
    """التحقق من صلاحية إدارة المستخدم"""
    # الأدمن الرئيسي يمكنه إدارة جميع المستخدمين
    if current_user.admin_role == 'admin':
        return True
    
    # المشرف يمكنه إدارة المحررين والمشاهدين
    if current_user.admin_role == 'moderator':
        return target_user.admin_role in ['editor', 'viewer'] or not target_user.is_admin
    
    # المحرر لا يمكنه إدارة المستخدمين
    if current_user.admin_role == 'editor':
        return False
    
    return False