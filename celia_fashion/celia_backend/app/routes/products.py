"""
مسارات المنتجات - CELIA FASHION
عرض، بحث، إدارة المنتجات والفئات
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_
from typing import List, Optional
from math import ceil

from ..database import get_db
from ..models import Product, Category, User, Review
from ..schemas import (
    ProductCreate, ProductUpdate, ProductResponse, ProductListResponse,
    CategoryCreate, CategoryUpdate, CategoryResponse, ReviewCreate, ReviewResponse,
    SearchResponse
)
from ..auth import get_current_user, get_current_admin_user
# from ..utils.image_handler import upload_image, delete_image  # معطل مؤقتاً

def upload_image(*args, **kwargs):
    """دالة مؤقتة للصور"""
    return "placeholder_image_url"

def delete_image(*args, **kwargs):
    """دالة مؤقتة لحذف الصور"""
    return True

router = APIRouter()

# ==================== مسارات الفئات ====================

@router.get("/categories", response_model=List[CategoryResponse])
async def get_categories(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100,
    active_only: bool = Query(True, description="إظهار الفئات النشطة فقط")
):
    """الحصول على قائمة الفئات"""
    
    query = db.query(Category)
    
    if active_only:
        query = query.filter(Category.is_active == True)
    
    categories = query.offset(skip).limit(limit).all()
    
    # إضافة عدد المنتجات لكل فئة
    for category in categories:
        category.product_count = len(category.products)
    
    return categories

@router.post("/categories", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
async def create_category(
    category_data: CategoryCreate,
    current_admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """إنشاء فئة جديدة"""
    
    # التحقق من عدم وجود فئة بنفس الاسم أو الـ slug
    existing = db.query(Category).filter(
        or_(Category.name == category_data.name, Category.slug == category_data.slug)
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="فئة بهذا الاسم أو الـ slug موجودة بالفعل"
        )
    
    # إنشاء الفئة
    category = Category(**category_data.dict())
    db.add(category)
    db.commit()
    db.refresh(category)
    
    return category

@router.put("/categories/{category_id}", response_model=CategoryResponse)
async def update_category(
    category_id: int,
    category_update: CategoryUpdate,
    current_admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """تحديث الفئة"""
    
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="الفئة غير موجودة"
        )
    
    # تحديث البيانات
    update_data = category_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(category, field, value)
    
    db.commit()
    db.refresh(category)
    
    return category

@router.delete("/categories/{category_id}")
async def delete_category(
    category_id: int,
    current_admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """حذف الفئة"""
    
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="الفئة غير موجودة"
        )
    
    # التحقق من وجود منتجات في هذه الفئة
    if category.products:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="لا يمكن حذف فئة تحتوي على منتجات"
        )
    
    db.delete(category)
    db.commit()
    
    return {"message": "تم حذف الفئة بنجاح"}

# ==================== مسارات المنتجات ====================

@router.get("", response_model=ProductListResponse)
async def get_products(
    db: Session = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None, description="البحث في المنتجات"),
    category_id: Optional[int] = Query(None, description="تصفية حسب الفئة"),
    brand: Optional[str] = Query(None, description="تصفية حسب العلامة التجارية"),
    color: Optional[str] = Query(None, description="تصفية حسب اللون"),
    size: Optional[str] = Query(None, description="تصفية حسب المقاس"),
    price_min: Optional[float] = Query(None, ge=0),
    price_max: Optional[float] = Query(None, ge=0),
    featured_only: bool = Query(False, description="المنتجات المميزة فقط"),
    in_stock_only: bool = Query(False, description="المتوفر في المخزون فقط"),
    sort_by: str = Query("created_at", regex="^(created_at|name|price|popularity)$"),
    sort_order: str = Query("desc", regex="^(asc|desc)$")
):
    """الحصول على قائمة المنتجات مع إمكانية الفلترة"""
    
    query = db.query(Product).filter(Product.is_active == True)
    
    # البحث النصي
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                Product.name.ilike(search_term),
                Product.description.ilike(search_term),
                Product.short_description.ilike(search_term),
                Product.brand.ilike(search_term)
            )
        )
    
    # فلاتر إضافية
    if category_id:
        query = query.join(Product.categories).filter(Category.id == category_id)
    
    if brand:
        query = query.filter(Product.brand.ilike(f"%{brand}%"))
    
    if color:
        query = query.filter(Product.color.ilike(f"%{color}%"))
    
    if size:
        query = query.filter(Product.size.ilike(f"%{size}%"))
    
    if price_min:
        query = query.filter(Product.price >= price_min)
    
    if price_max:
        query = query.filter(Product.price <= price_max)
    
    if featured_only:
        query = query.filter(Product.is_featured == True)
    
    if in_stock_only:
        query = query.filter(Product.quantity > 0)
    
    # الترتيب
    if sort_by == "name":
        query = query.order_by(Product.name.asc() if sort_order == "asc" else Product.name.desc())
    elif sort_by == "price":
        query = query.order_by(Product.price.asc() if sort_order == "asc" else Product.price.desc())
    elif sort_by == "popularity":
        # ترتيب حسب عدد المبيعات (سيتم حسابها لاحقاً)
        query = query.order_by(Product.created_at.desc())
    else:
        query = query.order_by(Product.created_at.desc())
    
    # الحصول على العدد الكلي
    total = query.count()
    
    # الحصول على النتائج
    products = query.offset(skip).limit(limit).all()
    
    # إضافة معلومات إضافية لكل منتج
    for product in products:
        # متوسط التقييم
        avg_rating = db.query(func.avg(Review.rating)).filter(Review.product_id == product.id).scalar()
        product.avg_rating = round(avg_rating or 0, 1)
        
        # عدد التقييمات
        product.review_count = db.query(func.count(Review.id)).filter(Review.product_id == product.id).scalar()
        
        # حالة المخزون
        product.is_in_stock = product.quantity > 0
        
        # نسبة الخصم
        if product.compare_at_price and product.compare_at_price > product.price:
            product.discount_percentage = round(
                ((product.compare_at_price - product.price) / product.compare_at_price) * 100, 0
            )
        else:
            product.discount_percentage = 0
    
    return ProductListResponse(
        products=products,
        total=total,
        page=skip // limit + 1,
        per_page=limit,
        total_pages=ceil(total / limit)
    )

@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(product_id: int, db: Session = Depends(get_db)):
    """الحصول على تفاصيل منتج معين"""
    
    product = db.query(Product).filter(
        and_(Product.id == product_id, Product.is_active == True)
    ).first()
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="المنتج غير موجود"
        )
    
    # متوسط التقييم
    avg_rating = db.query(func.avg(Review.rating)).filter(Review.product_id == product.id).scalar()
    product.avg_rating = round(avg_rating or 0, 1)
    
    # عدد التقييمات
    product.review_count = db.query(func.count(Review.id)).filter(Review.product_id == product.id).scalar()
    
    # حالة المخزون
    product.is_in_stock = product.quantity > 0
    
    # نسبة الخصم
    if product.compare_at_price and product.compare_at_price > product.price:
        product.discount_percentage = round(
            ((product.compare_at_price - product.price) / product.compare_at_price) * 100, 0
        )
    else:
        product.discount_percentage = 0
    
    return product

@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
async def create_product(
    product_data: ProductCreate,
    current_admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """إنشاء منتج جديد"""
    
    # التحقق من عدم وجود منتج بنفس الـ SKU أو الـ slug
    existing = db.query(Product).filter(
        or_(Product.sku == product_data.sku, Product.slug == product_data.slug)
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="منتج بهذا الـ SKU أو الـ slug موجود بالفعل"
        )
    
    # إنشاء المنتج
    product_data_dict = product_data.dict(exclude={"category_ids"})
    product = Product(**product_data_dict)
    
    # إضافة الفئات
    if product_data.category_ids:
        categories = db.query(Category).filter(Category.id.in_(product_data.category_ids)).all()
        product.categories.extend(categories)
    
    db.add(product)
    db.commit()
    db.refresh(product)
    
    return product

@router.put("/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: int,
    product_update: ProductUpdate,
    current_admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """تحديث المنتج"""
    
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="المنتج غير موجود"
        )
    
    # تحديث البيانات
    update_data = product_update.dict(exclude_unset=True, exclude={"category_ids"})
    for field, value in update_data.items():
        setattr(product, field, value)
    
    # تحديث الفئات إذا تم توفيرها
    if product_update.category_ids is not None:
        categories = db.query(Category).filter(Category.id.in_(product_update.category_ids)).all()
        product.categories = categories
    
    db.commit()
    db.refresh(product)
    
    return product

@router.delete("/{product_id}")
async def delete_product(
    product_id: int,
    current_admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """حذف المنتج (تعطيله)"""
    
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="المنتج غير موجود"
        )
    
    # تعطيل المنتج بدلاً من حذفه
    product.is_active = False
    db.commit()
    
    return {"message": "تم تعطيل المنتج بنجاح"}

@router.get("/search/suggestions")
async def get_search_suggestions(
    query: str = Query(..., min_length=2),
    db: Session = Depends(get_db)
):
    """الحصول على اقتراحات البحث"""
    
    suggestions = []
    
    # اقتراحات المنتجات
    products = db.query(Product).filter(
        and_(
            Product.is_active == True,
            Product.name.ilike(f"%{query}%")
        )
    ).limit(5).all()
    
    for product in products:
        suggestions.append({
            "type": "product",
            "text": product.name,
            "id": product.id,
            "image": product.main_image
        })
    
    # اقتراحات الفئات
    categories = db.query(Category).filter(
        and_(
            Category.is_active == True,
            Category.name.ilike(f"%{query}%")
        )
    ).limit(3).all()
    
    for category in categories:
        suggestions.append({
            "type": "category",
            "text": category.name,
            "id": category.id,
            "image": category.image
        })
    
    return {"suggestions": suggestions}

@router.get("/filters/options")
async def get_filter_options(db: Session = Depends(get_db)):
    """الحصول على خيارات الفلترة"""
    
    # العلامات التجارية
    brands = db.query(Product.brand).filter(
        and_(Product.is_active == True, Product.brand.isnot(None))
    ).distinct().all()
    brand_list = [brand[0] for brand in brands if brand[0]]
    
    # الألوان
    colors = db.query(Product.color).filter(
        and_(Product.is_active == True, Product.color.isnot(None))
    ).distinct().all()
    color_list = [color[0] for color in colors if color[0]]
    
    # المقاسات
    sizes = db.query(Product.size).filter(
        and_(Product.is_active == True, Product.size.isnot(None))
    ).distinct().all()
    size_list = [size[0] for size in sizes if size[0]]
    
    # الفئات
    categories = db.query(Category).filter(Category.is_active == True).all()
    category_list = [{"id": cat.id, "name": cat.name} for cat in categories]
    
    # نطاق الأسعار
    price_range = db.query(func.min(Product.price), func.max(Product.price)).filter(
        Product.is_active == True
    ).first()
    
    return {
        "brands": brand_list,
        "colors": color_list,
        "sizes": size_list,
        "categories": category_list,
        "price_range": {
            "min": price_range[0] or 0,
            "max": price_range[1] or 1000
        }
    }

# ==================== مسارات التقييمات ====================

@router.get("/{product_id}/reviews", response_model=List[ReviewResponse])
async def get_product_reviews(
    product_id: int,
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 10
):
    """الحصول على تقييمات المنتج"""
    
    reviews = db.query(Review).filter(
        and_(Review.product_id == product_id, Review.is_approved == True)
    ).order_by(Review.created_at.desc()).offset(skip).limit(limit).all()
    
    return reviews

@router.post("/{product_id}/reviews", response_model=ReviewResponse)
async def create_product_review(
    product_id: int,
    review_data: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """إنشاء تقييم للمنتج"""
    
    # التحقق من وجود المنتج
    product = db.query(Product).filter(
        and_(Product.id == product_id, Product.is_active == True)
    ).first()
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="المنتج غير موجود"
        )
    
    # التحقق من عدم وجود تقييم سابق من نفس المستخدم
    existing_review = db.query(Review).filter(
        and_(Review.product_id == product_id, Review.user_id == current_user.id)
    ).first()
    
    if existing_review:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="تم التقييم من قبل بالفعل"
        )
    
    # إنشاء التقييم
    review = Review(
        user_id=current_user.id,
        product_id=product_id,
        rating=review_data.rating,
        title=review_data.title,
        comment=review_data.comment,
        is_approved=False,  # يحتاج موافقة المدير
        is_verified_purchase=False  # سيتم التحقق منه لاحقاً
    )
    
    db.add(review)
    db.commit()
    db.refresh(review)
    
    return review

# ==================== مسارات الصور ====================

@router.post("/{product_id}/images")
async def upload_product_image(
    product_id: int,
    image_file: dict,  # سيأتي من FastAPI UploadFile
    current_admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """رفع صورة للمنتج"""
    
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="المنتج غير موجود"
        )
    
    # رفع الصورة
    image_url = await upload_image(image_file, folder="products")
    
    # إذا كانت الصورة الرئيسية، تحديث main_image
    if not product.main_image or product.main_image == "":  # صورة أولية
        product.main_image = image_url
        db.commit()
    
    return {"image_url": image_url, "message": "تم رفع الصورة بنجاح"}

@router.delete("/{product_id}/images/{image_url}")
async def delete_product_image(
    product_id: int,
    image_url: str,
    current_admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """حذف صورة من المنتج"""
    
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="المنتج غير موجود"
        )
    
    # حذف الصورة من التخزين السحابي
    await delete_image(image_url)
    
    # إزالة من gallery_images إذا كانت موجودة هناك
    if product.gallery_images:
        import json
        try:
            gallery = json.loads(product.gallery_images)
            if image_url in gallery:
                gallery.remove(image_url)
                product.gallery_images = json.dumps(gallery)
        except:
            pass
    
    # إذا كانت الصورة الرئيسية، تعيين صورة افتراضية
    if product.main_image == image_url:
        product.main_image = "default-product-image.jpg"
    
    db.commit()
    
    return {"message": "تم حذف الصورة بنجاح"}