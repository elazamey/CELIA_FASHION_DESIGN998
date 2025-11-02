"""
نظام البحث المتقدم - FastAPI Router
بحث ذكي في المنتجات والمقالات والمستخدمين مع فلترة متقدمة
"""

from fastapi import APIRouter, HTTPException, Depends, Query, Body
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_, func, text
from typing import List, Dict, Any, Optional
from pydantic import BaseModel
import json
import math
from datetime import datetime

from ..database import get_db
from ..models import Product, User, Article, SavedSearchFilter

# إنشاء router
router = APIRouter()

# Pydantic Models للاستجابة
class SearchResponse(BaseModel):
    data: List[Dict[str, Any]]
    total: int
    page: int
    limit: int
    totalPages: int
    aggregations: Optional[Dict[str, Any]] = None
    filters_applied: Optional[Dict[str, Any]] = None
    search_query: Optional[str] = None
    search_type: Optional[str] = None

class FilterOption(BaseModel):
    key: str
    label: str
    options: List[str]

class SavedFilterResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    options: Dict[str, Any]
    is_default: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

class SuggestionResponse(BaseModel):
    suggestions: List[Dict[str, Any]]
    query: str
    search_type: str

# دوال مساعدة
def clean_search_text(text: str) -> str:
    """تنظيف النص للبحث"""
    if not text:
        return ""
    return text.strip().lower()

def build_search_conditions(query: str, search_type: str) -> List:
    """بناء شروط البحث"""
    if not query:
        return []
    
    search_terms = query.split()
    conditions = []
    
    # البحث في النصوص
    text_conditions = []
    for term in search_terms:
        term_pattern = f"%{term.lower()}%"
        
        if search_type == 'products':
            text_conditions.extend([
                Product.name.ilike(term_pattern),
                Product.description.ilike(term_pattern),
                Product.short_description.ilike(term_pattern)
            ])
        elif search_type == 'articles':
            text_conditions.extend([
                Article.title.ilike(term_pattern),
                Article.content.ilike(term_pattern),
                Article.excerpt.ilike(term_pattern)
            ])
        elif search_type == 'users':
            text_conditions.extend([
                User.full_name.ilike(term_pattern),
                User.email.ilike(term_pattern)
            ])
    
    if text_conditions:
        conditions.append(or_(*text_conditions))
    
    return conditions

def apply_date_filters(query, filters: Dict[str, Any], search_type: str):
    """تطبيق فلاتر التاريخ"""
    if not filters:
        return query
    
    # فلاتر تاريخ الإنشاء
    if 'created_at' in filters and filters['created_at']:
        start_date, end_date = filters['created_at']
        if start_date:
            query = query.filter(func.date(Product.created_at) >= start_date)
        if end_date:
            query = query.filter(func.date(Product.created_at) <= end_date)
    
    # فلاتر تاريخ التحديث
    if 'updated_at' in filters and filters['updated_at']:
        start_date, end_date = filters['updated_at']
        if start_date:
            query = query.filter(func.date(Product.updated_at) >= start_date)
        if end_date:
            query = query.filter(func.date(Product.updated_at) <= end_date)
    
    return query

def apply_status_filters(query, filters: Dict[str, Any], search_type: str):
    """تطبيق فلاتر الحالة"""
    if 'status' in filters and filters['status']:
        status_values = filters['status']
        if isinstance(status_values, str):
            status_values = [status_values]
        if search_type == 'products':
            # Map status values to actual product statuses
            mapped_statuses = []
            for status in status_values:
                if status == 'active':
                    mapped_statuses.append(True)
                elif status == 'inactive':
                    mapped_statuses.append(False)
            if mapped_statuses:
                query = query.filter(Product.is_active.in_(mapped_statuses))
        elif search_type == 'articles':
            query = query.filter(Article.is_published.in_(status_values))
    
    return query

def apply_price_filters(query, filters: Dict[str, Any]):
    """تطبيق فلاتر السعر"""
    if 'price_range' in filters and filters['price_range']:
        min_price, max_price = filters['price_range']
        if min_price is not None:
            query = query.filter(Product.price >= min_price)
        if max_price is not None:
            query = query.filter(Product.price <= max_price)
    
    return query

def apply_category_filters(query, filters: Dict[str, Any]):
    """تطبيق فلاتر الفئة"""
    if 'category' in filters and filters['category']:
        categories = filters['category']
        if isinstance(categories, str):
            categories = [categories]
        query = query.filter(Product.name.ilike(f"%{categories[0]}%"))  # تبسيط
    
    return query

def apply_rating_filters(query, filters: Dict[str, Any]):
    """تطبيق فلاتر التقييم"""
    if 'rating' in filters and filters['rating']:
        query = query.filter(Product.id >= 1)  # placeholder - يمكن تحسينه لاحقاً
    
    return query

def apply_featured_filters(query, filters: Dict[str, Any]):
    """تطبيق فلاتر المنتجات المميزة"""
    if 'featured' in filters and filters['featured'] is not None:
        query = query.filter(Product.is_featured == filters['featured'])
    
    return query

def apply_user_filters(query, filters: Dict[str, Any]):
    """تطبيق فلاتر المستخدمين"""
    if 'user_role' in filters and filters['user_role']:
        roles = filters['user_role']
        if isinstance(roles, str):
            roles = [roles]
        # Map role names to actual user roles
        query = query.filter(User.is_admin.in_([r == 'مدير' for r in roles]))
    
    if 'user_status' in filters and filters['user_status']:
        statuses = filters['user_status']
        if isinstance(statuses, str):
            statuses = [statuses]
        # Map status to actual user status
        query = query.filter(User.is_active.in_([s == 'نشط' for s in statuses]))
    
    return query

# Routes
@router.get("", response_model=SearchResponse)
async def search_all(
    q: str = Query("", description="نص البحث"),
    type: str = Query("all", description="نوع البحث: products, articles, users, all"),
    sortBy: str = Query("created_at", description="حقل الترتيب"),
    sortOrder: str = Query("desc", description="ترتيب الترتيب: asc, desc"),
    page: int = Query(1, description="رقم الصفحة"),
    limit: int = Query(20, description="عدد النتائج في الصفحة", le=100),
    db: Session = Depends(get_db)
):
    """بحث عام في جميع الأنواع"""
    try:
        # التحقق من المعاملات
        if limit > 100:
            limit = 100
        
        # جمع الفلاتر من الطلب
        filters = {}
        # يمكن إضافة فلاتر من query parameters هنا
        
        all_results = []
        total_results = 0
        
        # البحث في المنتجات
        if type in ['products', 'all']:
            product_query = db.query(Product)
            
            # تطبيق شروط البحث
            if q:
                search_conditions = build_search_conditions(q, 'products')
                for condition in search_conditions:
                    product_query = product_query.filter(condition)
            
            # تطبيق الفلاتر
            product_query = apply_date_filters(product_query, filters, 'products')
            product_query = apply_status_filters(product_query, filters, 'products')
            product_query = apply_price_filters(product_query, filters)
            product_query = apply_category_filters(product_query, filters)
            product_query = apply_rating_filters(product_query, filters)
            product_query = apply_featured_filters(product_query, filters)
            
            # تطبيق الترتيب
            if sortOrder.lower() == 'desc':
                product_query = product_query.order_by(getattr(Product, sortBy, Product.created_at).desc())
            else:
                product_query = product_query.order_by(getattr(Product, sortBy, Product.created_at))
            
            # حساب العدد الإجمالي
            product_count = product_query.count()
            total_results += product_count
            
            # تطبيق التقسيم
            offset = (page - 1) * limit
            products = product_query.offset(offset).limit(limit // 3 if type == 'all' else limit).all()
            
            for product in products:
                all_results.append({
                    'id': product.id,
                    'type': 'product',
                    'name': product.name,
                    'title': product.name,
                    'description': product.description,
                    'content': product.description,
                    'category': '',
                    'price': product.price,
                    'status': 'active' if product.is_active else 'inactive',
                    'rating': 0,
                    'featured': product.is_featured,
                    'image': product.main_image,
                    'stock': product.quantity,
                    'created_at': product.created_at.isoformat(),
                    'updated_at': product.updated_at.isoformat() if product.updated_at else None
                })
        
        # البحث في المقالات
        if type in ['articles', 'all']:
            article_query = db.query(Article)
            
            # تطبيق شروط البحث
            if q:
                search_conditions = build_search_conditions(q, 'articles')
                for condition in search_conditions:
                    article_query = article_query.filter(condition)
            
            # تطبيق الترتيب
            if sortOrder.lower() == 'desc':
                article_query = article_query.order_by(getattr(Article, sortBy, Article.created_at).desc())
            else:
                article_query = article_query.order_by(getattr(Article, sortBy, Article.created_at))
            
            # حساب العدد الإجمالي
            article_count = article_query.count()
            total_results += article_count
            
            # تطبيق التقسيم
            offset = (page - 1) * limit
            articles = article_query.offset(offset).limit(limit // 3 if type == 'all' else limit).all()
            
            for article in articles:
                all_results.append({
                    'id': article.id,
                    'type': 'article',
                    'name': article.title,
                    'title': article.title,
                    'description': article.excerpt or '',
                    'content': article.content,
                    'category': article.category or '',
                    'status': 'published' if article.is_published else 'draft',
                    'featured': article.is_featured,
                    'image': article.featured_image,
                    'created_at': article.created_at.isoformat(),
                    'updated_at': article.updated_at.isoformat() if article.updated_at else None
                })
        
        # البحث في المستخدمين
        if type in ['users', 'all']:
            user_query = db.query(User)
            
            # تطبيق شروط البحث
            if q:
                search_conditions = build_search_conditions(q, 'users')
                for condition in search_conditions:
                    user_query = user_query.filter(condition)
            
            # تطبيق الترتيب
            if sortOrder.lower() == 'desc':
                user_query = user_query.order_by(getattr(User, sortBy, User.created_at).desc())
            else:
                user_query = user_query.order_by(getattr(User, sortBy, User.created_at))
            
            # حساب العدد الإجمالي
            user_count = user_query.count()
            total_results += user_count
            
            # تطبيق التقسيم
            offset = (page - 1) * limit
            users = user_query.offset(offset).limit(limit // 3 if type == 'all' else limit).all()
            
            for user in users:
                all_results.append({
                    'id': user.id,
                    'type': 'user',
                    'name': user.full_name,
                    'title': user.full_name,
                    'description': '',
                    'content': '',
                    'role': 'مدير' if user.is_admin else 'عميل',
                    'status': 'active' if user.is_active else 'inactive',
                    'email': user.email,
                    'avatar': user.profile_image,
                    'created_at': user.created_at.isoformat(),
                    'updated_at': user.updated_at.isoformat() if user.updated_at else None
                })
        
        # إضافة التجميعات
        aggregations = {
            'by_type': {
                'products': len([r for r in all_results if r['type'] == 'product']),
                'articles': len([r for r in all_results if r['type'] == 'article']),
                'users': len([r for r in all_results if r['type'] == 'user'])
            },
            'total_count': total_results
        }
        
        return SearchResponse(
            data=all_results,
            total=total_results,
            page=page,
            limit=limit,
            totalPages=math.ceil(total_results / limit) if total_results > 0 else 0,
            aggregations=aggregations,
            filters_applied=filters,
            search_query=q,
            search_type=type
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/products", response_model=SearchResponse)
async def search_products(
    q: str = Query("", description="نص البحث"),
    sortBy: str = Query("created_at", description="حقل الترتيب"),
    sortOrder: str = Query("desc", description="ترتيب الترتيب: asc, desc"),
    page: int = Query(1, description="رقم الصفحة"),
    limit: int = Query(20, description="عدد النتائج في الصفحة", le=100),
    db: Session = Depends(get_db)
):
    """بحث في المنتجات فقط"""
    return await search_by_type('products', q, sortBy, sortOrder, page, limit, db)

@router.get("/articles", response_model=SearchResponse)
async def search_articles(
    q: str = Query("", description="نص البحث"),
    sortBy: str = Query("created_at", description="حقل الترتيب"),
    sortOrder: str = Query("desc", description="ترتيب الترتيب: asc, desc"),
    page: int = Query(1, description="رقم الصفحة"),
    limit: int = Query(20, description="عدد النتائج في الصفحة", le=100),
    db: Session = Depends(get_db)
):
    """بحث في المقالات فقط"""
    return await search_by_type('articles', q, sortBy, sortOrder, page, limit, db)

@router.get("/users", response_model=SearchResponse)
async def search_users(
    q: str = Query("", description="نص البحث"),
    sortBy: str = Query("created_at", description="حقل الترتيب"),
    sortOrder: str = Query("desc", description="ترتيب الترتيب: asc, desc"),
    page: int = Query(1, description="رقم الصفحة"),
    limit: int = Query(20, description="عدد النتائج في الصفحة", le=100),
    db: Session = Depends(get_db)
):
    """بحث في المستخدمين فقط"""
    return await search_by_type('users', q, sortBy, sortOrder, page, limit, db)

async def search_by_type(search_type: str, query: str, sortBy: str, sortOrder: str, page: int, limit: int, db: Session):
    """بحث حسب النوع"""
    try:
        # اختيار النموذج المناسب
        if search_type == 'products':
            model = Product
            name_field = Product.name
            description_field = Product.description
        elif search_type == 'articles':
            model = Article
            name_field = Article.title
            description_field = Article.content
        elif search_type == 'users':
            model = User
            name_field = User.full_name
            description_field = User.email
        else:
            raise HTTPException(status_code=400, detail="نوع البحث غير صحيح")
        
        # بناء الاستعلام الأساسي
        base_query = db.query(model)
        
        # تطبيق البحث النصي
        if query:
            search_terms = query.split()
            text_conditions = []
            for term in search_terms:
                term_pattern = f"%{term.lower()}%"
                text_conditions.extend([
                    name_field.ilike(term_pattern),
                    description_field.ilike(term_pattern)
                ])
            
            if text_conditions:
                base_query = base_query.filter(or_(*text_conditions))
        
        # تطبيق الترتيب
        sort_field = getattr(model, sortBy, model.created_at)
        if sortOrder.lower() == 'desc':
            base_query = base_query.order_by(sort_field.desc())
        else:
            base_query = base_query.order_by(sort_field)
        
        # حساب العدد الإجمالي
        total_count = base_query.count()
        
        # تطبيق التقسيم
        offset = (page - 1) * limit
        results = base_query.offset(offset).limit(limit).all()
        
        # تحويل النتائج
        search_results = []
        for item in results:
            result_dict = {
                'id': item.id,
                'type': search_type,
                'name': getattr(item, 'name', '') or getattr(item, 'title', '') or getattr(item, 'full_name', ''),
                'title': getattr(item, 'title', '') or getattr(item, 'name', '') or getattr(item, 'full_name', ''),
                'description': getattr(item, 'description', '') or getattr(item, 'excerpt', '') or '',
                'content': getattr(item, 'content', '') or getattr(item, 'description', '') or '',
                'status': 'active',
                'created_at': item.created_at.isoformat(),
                'updated_at': item.updated_at.isoformat() if item.updated_at else None
            }
            
            # إضافة حقول خاصة بكل نوع
            if search_type == 'products':
                result_dict.update({
                    'category': '',
                    'price': getattr(item, 'price', 0),
                    'rating': 0,
                    'featured': getattr(item, 'is_featured', False),
                    'image': getattr(item, 'main_image', ''),
                    'stock': getattr(item, 'quantity', 0)
                })
            elif search_type == 'articles':
                result_dict.update({
                    'category': getattr(item, 'category', ''),
                    'featured': getattr(item, 'is_featured', False),
                    'image': getattr(item, 'featured_image', '')
                })
            elif search_type == 'users':
                result_dict.update({
                    'email': getattr(item, 'email', ''),
                    'role': 'مدير' if getattr(item, 'is_admin', False) else 'عميل',
                    'avatar': getattr(item, 'profile_image', '')
                })
            
            search_results.append(result_dict)
        
        return SearchResponse(
            data=search_results,
            total=total_count,
            page=page,
            limit=limit,
            totalPages=math.ceil(total_count / limit) if total_count > 0 else 0,
            search_query=query,
            search_type=search_type
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/suggestions", response_model=SuggestionResponse)
async def get_search_suggestions(
    q: str = Query(..., description="نص البحث"),
    type: str = Query("all", description="نوع البحث"),
    db: Session = Depends(get_db)
):
    """الحصول على اقتراحات البحث"""
    try:
        if not q or len(q) < 2:
            return SuggestionResponse(suggestions=[], query=q, search_type=type)
        
        suggestions = []
        
        # اقتراحات المنتجات
        if type in ['products', 'all']:
            products = db.query(Product).filter(
                Product.name.ilike(f"%{q.lower()}%")
            ).limit(5).all()
            
            for product in products:
                suggestions.append({
                    'text': product.name,
                    'type': 'product',
                    'category': 'products',
                    'relevance': 0.9
                })
        
        # اقتراحات المقالات
        if type in ['articles', 'all']:
            articles = db.query(Article).filter(
                Article.title.ilike(f"%{q.lower()}%")
            ).limit(5).all()
            
            for article in articles:
                suggestions.append({
                    'text': article.title,
                    'type': 'article',
                    'category': 'articles',
                    'relevance': 0.8
                })
        
        # اقتراحات المستخدمين
        if type in ['users', 'all']:
            users = db.query(User).filter(
                User.full_name.ilike(f"%{q.lower()}%")
            ).limit(3).all()
            
            for user in users:
                suggestions.append({
                    'text': user.full_name,
                    'type': 'user',
                    'category': 'users',
                    'relevance': 0.7
                })
        
        # اقتراحات الفئات
        categories = ['فساتين', 'أحذية', 'حقائب', 'إكسسوارات', 'ملابس نوم', 'موضة', 'نصائح', 'أزياء']
        for category in categories:
            if q.lower() in category.lower():
                suggestions.append({
                    'text': category,
                    'type': 'category',
                    'category': 'filters',
                    'relevance': 0.6
                })
        
        # ترتيب الاقتراحات حسب الصلة
        suggestions.sort(key=lambda x: x['relevance'], reverse=True)
        
        return SuggestionResponse(
            suggestions=suggestions[:10],
            query=q,
            search_type=type
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/filters")
async def get_available_filters(
    type: str = Query("all", description="نوع البحث"),
    db: Session = Depends(get_db)
):
    """الحصول على الفلاتر المتاحة"""
    try:
        filters = {}
        
        if type in ['products', 'all']:
            filters['products'] = {
                'categories': ['فساتين', 'أحذية', 'حقائب', 'إكسسوارات', 'ملابس نوم'],
                'statuses': ['active', 'inactive'],
                'price_range': [0, 1000],
                'featured': True
            }
        
        if type in ['articles', 'all']:
            filters['articles'] = {
                'statuses': ['published', 'draft'],
                'featured': True
            }
        
        if type in ['users', 'all']:
            filters['users'] = {
                'roles': ['عميل', 'مدير', 'محرر', 'عميل VIP', 'عميل مميز'],
                'statuses': ['active', 'inactive']
            }
        
        return {
            'filters': filters,
            'search_type': type
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/save-filter")
async def save_search_filter(
    name: str = Query(..., description="اسم الفلتر"),
    description: str = Query("", description="وصف الفلتر"),
    options: Dict[str, Any] = Body(..., description="خيارات الفلتر"),
    db: Session = Depends(get_db)
):
    """حفظ فلتر البحث"""
    try:
        # إنشاء فلتر جديد
        saved_filter = SavedSearchFilter(
            name=name,
            description=description,
            options=json.dumps(options),
            is_default=False
        )
        
        db.add(saved_filter)
        db.commit()
        db.refresh(saved_filter)
        
        return {
            'id': saved_filter.id,
            'name': saved_filter.name,
            'description': saved_filter.description,
            'options': json.loads(saved_filter.options),
            'is_default': saved_filter.is_default,
            'created_at': saved_filter.created_at
        }
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/saved-filters", response_model=List[SavedFilterResponse])
async def get_saved_filters(
    db: Session = Depends(get_db)
):
    """الحصول على الفلاتر المحفوظة"""
    try:
        saved_filters = db.query(SavedSearchFilter).order_by(
            SavedSearchFilter.created_at.desc()
        ).all()
        
        result = []
        for filter_obj in saved_filters:
            result.append(SavedFilterResponse(
                id=filter_obj.id,
                name=filter_obj.name,
                description=filter_obj.description,
                options=json.loads(filter_obj.options) if filter_obj.options else {},
                is_default=filter_obj.is_default,
                created_at=filter_obj.created_at,
                updated_at=filter_obj.updated_at
            ))
        
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/saved-filters/{filter_id}")
async def delete_saved_filter(
    filter_id: int,
    db: Session = Depends(get_db)
):
    """حذف فلتر محفوظ"""
    try:
        saved_filter = db.query(SavedSearchFilter).filter(
            SavedSearchFilter.id == filter_id
        ).first()
        
        if not saved_filter:
            raise HTTPException(status_code=404, detail="الفلتر غير موجود")
        
        db.delete(saved_filter)
        db.commit()
        
        return {"message": "تم حذف الفلتر بنجاح"}
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))