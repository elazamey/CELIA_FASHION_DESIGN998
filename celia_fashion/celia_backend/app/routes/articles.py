"""
مسارات المقالات - CELIA FASHION
عرض، إنشاء، وإدارة مقالات الموضة والأناقة مع تكامل الذكاء الاصطناعي
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query, Body
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_, desc
from typing import List, Optional, Dict, Any
from math import ceil
from datetime import datetime, timedelta

from ..database import get_db
from ..models import Article, User, Product, Category
from ..schemas import (
    ArticleCreate, ArticleUpdate, Article, ArticleListResponse, 
    ArticleList, ArticleSummary, ArticleAnalytics,
    ErrorResponse, ValidationErrorResponse
)
from ..auth import get_current_user, get_current_admin_user, get_current_active_user
from ..utils.ai_articles import (
    generate_article_content, get_fashion_trends, extract_keywords_from_product,
    optimize_content_for_seo, analyze_readability
)
from ..utils.trend_analyzer import (
    get_trend_analyzer, analyze_fashion_keywords_trend,
    get_content_strategy_recommendations, analyze_seasonal_fashion_trends
)

router = APIRouter(prefix="/api/articles", tags=["مقالات الموضة"])

# ==================== مسارات المقالات الأساسية ====================

@router.get("/", response_model=ArticleListResponse)
async def get_articles(
    db: Session = Depends(get_db),
    skip: int = Query(0, ge=0, description="عدد المقالات المراد تجاوزها"),
    limit: int = Query(20, ge=1, le=100, description="عدد المقالات في الصفحة"),
    search: Optional[str] = Query(None, description="البحث في العناوين والمحتوى"),
    category: Optional[str] = Query(None, description="تصفية حسب الفئة"),
    author_id: Optional[int] = Query(None, description="تصفية حسب الكاتب"),
    is_published: Optional[bool] = Query(True, description="المقالات المنشورة فقط"),
    is_featured: Optional[bool] = Query(None, description="المقالات المميزة"),
    tags: Optional[List[str]] = Query(None, description="تصفية حسب العلامات"),
    sort_by: str = Query("created_at", regex="^(created_at|view_count|like_count|title)$", description="ترتيب حسب"),
    sort_order: str = Query("desc", regex="^(asc|desc)$", description="ترتيب تصاعدي أو تنازلي")
):
    """الحصول على قائمة المقالات مع الترقيم والفلاتر"""
    
    # بناء الاستعلام الأساسي
    query = db.query(Article).join(User).outerjoin(Category)
    
    # تطبيق الفلاتر
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                Article.title.ilike(search_term),
                Article.content.ilike(search_term),
                Article.excerpt.ilike(search_term)
            )
        )
    
    if category:
        query = query.filter(Category.name.ilike(f"%{category}%"))
    
    if author_id:
        query = query.filter(Article.author_id == author_id)
    
    if is_published is not None:
        query = query.filter(Article.is_published == is_published)
    
    if is_featured is not None:
        query = query.filter(Article.is_featured == is_featured)
    
    if tags:
        for tag in tags:
            query = query.filter(Article.tags.ilike(f"%{tag}%"))
    
    # حساب إجمالي النتائج
    total_query = query.with_entities(func.count(Article.id))
    total = total_query.scalar()
    
    # تطبيق الترتيب
    sort_field = getattr(Article, sort_by, Article.created_at)
    if sort_order == "desc":
        query = query.order_by(desc(sort_field))
    else:
        query = query.order_by(sort_field)
    
    # تطبيق الترقيم
    articles = query.offset(skip).limit(limit).all()
    
    # تحويل إلى نماذج الاستجابة
    article_summaries = []
    for article in articles:
        summary = ArticleSummary(
            id=article.id,
            title=article.title,
            slug=article.slug,
            excerpt=article.excerpt,
            featured_image=article.featured_image,
            is_published=article.is_published,
            is_featured=article.is_featured,
            author_name=article.author.full_name,
            author_id=article.author_id,
            category_name=article.category if hasattr(article, 'category') else None,
            category_id=article.product_id if hasattr(article, 'category_id') else None,
            created_at=article.created_at,
            published_at=article.published_at,
            view_count=article.view_count,
            like_count=article.like_count,
            comment_count=article.comment_count,
            word_count=len(article.content.split()) if article.content else 0,
            ai_reading_time=article.ai_reading_time,
            ai_generated_tags=article.tags.split(',') if article.tags else [],
            ai_sentiment_score=article.ai_sentiment_score
        )
        article_summaries.append(summary)
    
    # حساب إجمالي الصفحات
    total_pages = ceil(total / limit) if limit > 0 else 0
    
    return ArticleListResponse(
        articles=article_summaries,
        total=total,
        page=skip // limit + 1 if limit > 0 else 1,
        per_page=limit,
        total_pages=total_pages
    )

@router.post("/", response_model=Article, status_code=status.HTTP_201_CREATED)
async def create_article(
    article_data: ArticleCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """إنشاء مقال جديد مع تكامل الذكاء الاصطناعي"""
    
    try:
        # التحقق من عدم وجود slug مكرر
        slug = article_data.slug or generate_article_slug(article_data.title)
        existing_article = db.query(Article).filter(Article.slug == slug).first()
        if existing_article:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"مقال بـ slug '{slug}' موجود بالفعل"
            )
        
        # إنشاء المقال الجديد
        article = Article(
            title=article_data.title,
            slug=slug,
            content=article_data.content,
            excerpt=article_data.excerpt,
            author_id=current_user.id,
            category=article_data.category_id,
            keywords=article_data.keywords,
            tags=','.join(article_data.tags) if article_data.tags else None,
            meta_title=article_data.meta_title,
            meta_description=article_data.meta_description,
            featured_image=article_data.featured_image,
            is_published=article_data.is_published or False,
            is_featured=article_data.is_featured or False,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        
        # حفظ المقال في قاعدة البيانات
        db.add(article)
        db.commit()
        db.refresh(article)
        
        # تحسين المحتوى بـ AI إذا كان محتوى جديد
        if article_data.ai_generated_content:
            try:
                # تحسين SEO
                seo_analysis = optimize_content_for_seo(
                    content=article.content,
                    target_keywords=article_data.tags or [],
                    content_type="article"
                )
                
                # تحديث المقال بتحليل SEO
                article.seo_score = seo_analysis.get('seo_score', 0)
                article.readability_score = seo_analysis.get('readability_score', 0)
                
                # تحليل المحتوى للكلمات المفتاحية
                if article_data.keywords:
                    article.keywords = ','.join(article_data.keywords)
                
                # حساب وقت القراءة
                word_count = len(article.content.split())
                reading_time = max(1, word_count // 200)  # 200 كلمة في الدقيقة
                article.ai_reading_time = reading_time
                
                db.commit()
                db.refresh(article)
                
            except Exception as ai_error:
                # في حالة فشل AI، نتابع بدون تحسينات
                print(f"خطأ في تحسين AI: {ai_error}")
        
        return article
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في إنشاء المقال: {str(e)}"
        )

@router.get("/{article_id}", response_model=Article)
async def get_article(
    article_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    """الحصول على مقال واحد بالتفصيل"""
    
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="المقال غير موجود"
        )
    
    # زيادة عدد المشاهدات
    article.view_count += 1
    
    # تحديث آخر مشاهدة
    article.updated_at = datetime.utcnow()
    db.commit()
    
    # تحضير بيانات المقال للاستجابة
    response_data = {
        "id": article.id,
        "title": article.title,
        "slug": article.slug,
        "content": article.content,
        "excerpt": article.excerpt,
        "featured_image": article.featured_image,
        "keywords": article.keywords,
        "tags": article.tags,
        "category": article.category,
        "is_ai_generated": article.is_ai_generated,
        "is_published": article.is_published,
        "is_featured": article.is_featured,
        "meta_title": article.meta_title,
        "meta_description": article.meta_description,
        "view_count": article.view_count,
        "like_count": article.like_count,
        "comment_count": article.comment_count,
        "created_at": article.created_at,
        "updated_at": article.updated_at,
        "published_at": article.published_at,
        "word_count": len(article.content.split()) if article.content else 0,
        "ai_reading_time": article.ai_reading_time,
        "ai_sentiment_score": article.ai_sentiment_score,
        "seo_score": getattr(article, 'seo_score', 0),
        "readability_score": getattr(article, 'readability_score', 0)
    }
    
    # إضافة معلومات الكاتب
    if article.author:
        response_data["author"] = {
            "id": article.author.id,
            "full_name": article.author.full_name,
            "profile_image": article.author.profile_image
        }
    
    # إضافة معلومات المنتج المرتبط (إن وُجد)
    if article.product:
        response_data["product"] = {
            "id": article.product.id,
            "name": article.product.name,
            "slug": article.product.slug,
            "main_image": article.product.main_image,
            "price": article.product.price
        }
    
    return response_data

@router.put("/{article_id}", response_model=Article)
async def update_article(
    article_id: int,
    article_data: ArticleUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """تحديث مقال موجود"""
    
    # البحث عن المقال
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="المقال غير موجود"
        )
    
    # التحقق من الصلاحية (المالك أو المدير)
    if article.author_id != current_user.id and not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="غير مصرح بتعديل هذا المقال"
        )
    
    try:
        # تحديث الحقول المحدثة
        update_data = article_data.dict(exclude_unset=True)
        
        for field, value in update_data.items():
            if hasattr(article, field):
                # معالجة خاصة للعلامات
                if field == 'tags' and value:
                    setattr(article, field, ','.join(value))
                else:
                    setattr(article, field, value)
        
        # تحديث تاريخ التعديل
        article.updated_at = datetime.utcnow()
        
        # إذا تم النشر вперًة، اضبط تاريخ النشر
        if article.is_published and not article.published_at:
            article.published_at = datetime.utcnow()
        
        # تحسين المحتوى بـ AI إذا طُلب
        if article_data.ai_generated_summary or article_data.ai_generated_tags:
            try:
                seo_analysis = optimize_content_for_seo(
                    content=article.content,
                    target_keywords=article_data.tags or [],
                    content_type="article"
                )
                article.seo_score = seo_analysis.get('seo_score', 0)
                article.readability_score = seo_analysis.get('readability_score', 0)
                
                # حساب وقت القراءة
                word_count = len(article.content.split())
                article.ai_reading_time = max(1, word_count // 200)
                
            except Exception as ai_error:
                print(f"خطأ في تحسين AI: {ai_error}")
        
        # حفظ التغييرات
        db.commit()
        db.refresh(article)
        
        return article
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في تحديث المقال: {str(e)}"
        )

@router.delete("/{article_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_article(
    article_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """حذف مقال"""
    
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="المقال غير موجود"
        )
    
    # التحقق من الصلاحية (المالك أو المدير)
    if article.author_id != current_user.id and not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="غير مصرح بحذف هذا المقال"
        )
    
    try:
        # حذف المقال
        db.delete(article)
        db.commit()
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في حذف المقال: {str(e)}"
        )

# ==================== مسارات الذكاء الاصطناعي للمقالات ====================

@router.post("/generate", response_model=Dict[str, Any])
async def generate_article_with_ai(
    keywords: List[str],
    title: Optional[str] = Query(None, description="عنوان مقترح للمقال"),
    article_type: str = Query("fashion", description="نوع المقال"),
    target_length: int = Query(800, ge=300, le=3000, description="الطول المستهدف بالكلمات"),
    tone: str = Query("professional", description="نبرة الكتابة"),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """توليد مقال جديد باستخدام الذكاء الاصطناعي"""
    
    try:
        # توليد المحتوى
        generated_content = generate_article_content(
            keywords=keywords,
            title=title,
            article_type=article_type,
            target_length=target_length,
            tone=tone
        )
        
        # إنشاء مقال في قاعدة البيانات
        article = Article(
            title=generated_content["title"],
            slug=generate_article_slug(generated_content["title"]),
            content=generated_content["content"],
            excerpt=generate_excerpt(generated_content["content"]),
            author_id=current_user.id,
            keywords=','.join(generated_content["keywords"]),
            tags=','.join(generated_content["keywords"][:5]),  # أول 5 كلمات كعلامات
            is_ai_generated=True,
            is_published=False,  # افتراضياً غير منشور
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
            ai_reading_time=generated_content.get("word_count", 0) // 200,
            seo_score=generated_content.get("seo_score", 0),
            read_time=generated_content.get("readability_score", 0)
        )
        
        # حفظ المقال
        db.add(article)
        db.commit()
        db.refresh(article)
        
        return {
            "article_id": article.id,
            "generated_content": generated_content,
            "message": "تم توليد المقال بنجاح"
        }
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في توليد المقال: {str(e)}"
        )

@router.get("/trends", response_model=Dict[str, Any])
async def get_fashion_trends(
    season: str = Query("current", description="الموسم"),
    category: str = Query("general", description="فئة الموضة"),
    region: str = Query("arab", description="المنطقة الجغرافية"),
    db: Session = Depends(get_db)
):
    """الحصول على الترندات الحديثة في الموضة"""
    
    try:
        # الحصول على الترندات من AI
        trends_data = get_fashion_trends(
            season=season,
            category=category,
            region=region
        )
        
        return {
            "trends": trends_data.get("trends", {}),
            "season": season,
            "category": category,
            "region": region,
            "fetched_at": trends_data.get("fetched_at", datetime.utcnow().isoformat()),
            "confidence_score": trends_data.get("confidence_score", 0.85)
        }
        
    except Exception as e:
        # في حالة فشل AI، إرجاع ترندات افتراضية
        return {
            "trends": {
                "colors": ["الألوان الكلاسيكية", "النيون الناعم", "الألوان الطبيعية"],
                "styles": ["الطابع الكاجوال", "الأناقة البسيطة", "الملابس المريحة"],
                "accessories": ["الأكياس الصغيرة", "الحلقات الكبيرة", "الساعات الكلاسيكية"]
            },
            "season": season,
            "category": category,
            "region": region,
            "fetched_at": datetime.utcnow().isoformat(),
            "confidence_score": 0.5,
            "note": "بيانات افتراضية بسبب خطأ في الخدمة"
        }

# ==================== مسارات التفاعل مع المقالات ====================

@router.post("/{article_id}/like", response_model=Dict[str, Any])
async def like_article(
    article_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """إعجاب بمقال"""
    
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="المقال غير موجود"
        )
    
    try:
        # زيادة عدد الإعجابات
        article.like_count += 1
        article.updated_at = datetime.utcnow()
        
        db.commit()
        
        return {
            "message": "تم إضافة الإعجاب بنجاح",
            "article_id": article_id,
            "like_count": article.like_count
        }
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في إضافة الإعجاب: {str(e)}"
        )

@router.delete("/{article_id}/like", response_model=Dict[str, Any])
async def unlike_article(
    article_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """إلغاء الإعجاب بمقال"""
    
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="المقال غير موجود"
        )
    
    try:
        # تقليل عدد الإعجابات (مع التأكد من عدم النقص عن الصفر)
        article.like_count = max(0, article.like_count - 1)
        article.updated_at = datetime.utcnow()
        
        db.commit()
        
        return {
            "message": "تم إلغاء الإعجاب بنجاح",
            "article_id": article_id,
            "like_count": article.like_count
        }
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في إلغاء الإعجاب: {str(e)}"
        )

# ==================== مسارات إحصائيات ومقالات مميزة ====================

@router.get("/featured", response_model=ArticleListResponse)
async def get_featured_articles(
    limit: int = Query(10, ge=1, le=50, description="عدد المقالات المميزة"),
    db: Session = Depends(get_db)
):
    """الحصول على المقالات المميزة"""
    
    articles = (db.query(Article)
                .filter(Article.is_featured == True, Article.is_published == True)
                .order_by(desc(Article.view_count))
                .limit(limit)
                .all())
    
    # تحويل إلى ملخصات
    article_summaries = []
    for article in articles:
        summary = ArticleSummary(
            id=article.id,
            title=article.title,
            slug=article.slug,
            excerpt=article.excerpt,
            featured_image=article.featured_image,
            is_published=article.is_published,
            is_featured=article.is_featured,
            author_name=article.author.full_name if article.author else "مجهول",
            author_id=article.author_id,
            created_at=article.created_at,
            published_at=article.published_at,
            view_count=article.view_count,
            like_count=article.like_count,
            comment_count=article.comment_count,
            word_count=len(article.content.split()) if article.content else 0
        )
        article_summaries.append(summary)
    
    return ArticleListResponse(
        articles=article_summaries,
        total=len(article_summaries),
        page=1,
        per_page=len(article_summaries),
        total_pages=1
    )

@router.get("/popular", response_model=ArticleListResponse)
async def get_popular_articles(
    limit: int = Query(10, ge=1, le=50, description="عدد المقالات الشائعة"),
    days: int = Query(30, ge=1, le=365, description="فترة الأيام للبحث"),
    db: Session = Depends(get_db)
):
    """الحصول على المقالات الأكثر شعبية في فترة معينة"""
    
    # تاريخ البداية
    start_date = datetime.utcnow() - timedelta(days=days)
    
    articles = (db.query(Article)
                .filter(
                    Article.is_published == True,
                    Article.created_at >= start_date
                )
                .order_by(desc(Article.view_count))
                .limit(limit)
                .all())
    
    # تحويل إلى ملخصات
    article_summaries = []
    for article in articles:
        summary = ArticleSummary(
            id=article.id,
            title=article.title,
            slug=article.slug,
            excerpt=article.excerpt,
            featured_image=article.featured_image,
            is_published=article.is_published,
            is_featured=article.is_featured,
            author_name=article.author.full_name if article.author else "مجهول",
            author_id=article.author_id,
            created_at=article.created_at,
            published_at=article.published_at,
            view_count=article.view_count,
            like_count=article.like_count,
            comment_count=article.comment_count,
            word_count=len(article.content.split()) if article.content else 0
        )
        article_summaries.append(summary)
    
    return ArticleListResponse(
        articles=article_summaries,
        total=len(article_summaries),
        page=1,
        per_page=len(article_summaries),
        total_pages=1
    )

@router.get("/analytics/{article_id}", response_model=ArticleAnalytics)
async def get_article_analytics(
    article_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """الحصول على تحليلات المقال (للمديرين فقط)"""
    
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="المقال غير موجود"
        )
    
    # حساب إحصائيات أساسية
    view_count = article.view_count
    like_count = article.like_count
    comment_count = article.comment_count
    
    # حساب وقت القراءة المتوسط
    word_count = len(article.content.split()) if article.content else 0
    avg_reading_time = max(1, word_count // 200)
    
    # نقاط AI (إذا كانت متوفرة)
    ai_engagement_score = min(100, (like_count + comment_count) * 2)
    ai_content_quality_score = getattr(article, 'seo_score', 75)
    ai_seo_optimization_score = getattr(article, 'readability_score', 70)
    ai_sentiment_trend = getattr(article, 'ai_sentiment_score', 0.5)
    
    return ArticleAnalytics(
        article_id=article_id,
        total_views=view_count,
        total_likes=like_count,
        total_shares=getattr(article, 'share_count', 0),
        total_comments=comment_count,
        average_reading_time=avg_reading_time,
        bounce_rate=0.0,  # يمكن حسابها لاحقاً
        conversion_rate=0.0,  # يمكن حسابها لاحقاً
        ai_engagement_score=ai_engagement_score,
        ai_content_quality_score=ai_content_quality_score,
        ai_seo_optimization_score=ai_seo_optimization_score,
        ai_sentiment_trend=ai_sentiment_trend,
        views_by_day=None,  # يمكن حسابها لاحقاً
        views_by_hour=None,  # يمكن حسابها لاحقاً
        top_traffic_sources=None,  # يمكن حسابها لاحقاً
        previous_period_views=None,  # يمكن حسابها لاحقاً
        growth_rate=None,  # يمكن حسابها لاحقاً
        performance_vs_average=None  # يمكن حسابها لاحقاً
    )

# ==================== وظائف مساعدة ====================

def generate_article_slug(title: str) -> str:
    """توليد slug فريد من عنوان المقال"""
    import re
    import uuid
    
    # تحويل إلى أحرف صغيرة وإزالة الأحرف الخاصة
    slug = re.sub(r'[^\w\s-]', '', title).strip().lower()
    slug = re.sub(r'[-\s]+', '-', slug)
    
    # إضافة معرف فريد لتجنب التضارب
    short_id = str(uuid.uuid4())[:8]
    return f"{slug}-{short_id}"

def generate_excerpt(content: str, max_length: int = 200) -> str:
    """توليد مقتطف من المحتوى"""
    if not content:
        return ""
    
    # إزالة العناوين والرموز
    clean_content = content.replace('#', '').replace('*', '').strip()
    
    if len(clean_content) <= max_length:
        return clean_content
    
    # قطع عند آخر جملة كاملة
    sentences = clean_content[:max_length].split('.')
    if len(sentences) > 1:
        return '.'.join(sentences[:-1]) + '.'
    
    return clean_content[:max_length].rsplit(' ', 1)[0] + '...'

# ==================== مسارات إدارة للمقالات ====================

@router.get("/admin/all", response_model=ArticleList)
async def get_all_articles_admin(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """الحصول على جميع المقالات للمديرين (مع المقالات غير المنشورة)"""
    
    articles = (db.query(Article)
                .order_by(desc(Article.created_at))
                .offset(skip)
                .limit(limit)
                .all())
    
    # تحويل إلى نماذج Article
    article_list = []
    for article in articles:
        article_data = Article(
            id=article.id,
            title=article.title,
            slug=article.slug,
            content=article.content,
            excerpt=article.excerpt,
            featured_image=article.featured_image,
            is_published=article.is_published,
            is_featured=article.is_featured,
            author_id=article.author_id,
            created_at=article.created_at,
            updated_at=article.updated_at,
            published_at=article.published_at,
            view_count=article.view_count,
            like_count=article.like_count,
            comment_count=article.comment_count,
            word_count=len(article.content.split()) if article.content else 0
        )
        article_list.append(article_data)
    
    total = db.query(func.count(Article.id)).scalar()
    total_pages = ceil(total / limit) if limit > 0 else 0
    
    return ArticleList(
        articles=article_list,
        total=total,
        page=skip // limit + 1 if limit > 0 else 1,
        per_page=limit,
        total_pages=total_pages,
        total_views=sum(a.view_count for a in articles),
        total_likes=sum(a.like_count for a in articles),
        featured_count=sum(1 for a in articles if a.is_featured),
        published_count=sum(1 for a in articles if a.is_published)
    )

# ==================== مسارات البحث المتقدم والفلاتر ====================

@router.get("/search/advanced", response_model=ArticleListResponse)
async def advanced_search(
    query: str = Query(..., description="نص البحث الرئيسي"),
    filters: Optional[Dict[str, Any]] = Body(None, description="فلاتر البحث المتقدم"),
    sort_options: Optional[Dict[str, str]] = Body(None, description="خيارات الترتيب"),
    pagination: Optional[Dict[str, int]] = Body(None, description="خيارات الترقيم"),
    search_type: str = Query("semantic", regex="^(semantic|keyword|fuzzy)$", description="نوع البحث"),
    db: Session = Depends(get_db)
):
    """البحث المتقدم في المقالات مع فلاتر شاملة"""
    
    try:
        # بناء استعلام أساسي مع joins
        search_query = db.query(Article).join(User).outerjoin(Category)
        
        # تطبيق البحث الأساسي
        if search_type == "semantic":
            # بحث دلالي (محاكاة)
            search_terms = query.split()
            search_conditions = []
            for term in search_terms:
                search_conditions.append(
                    or_(
                        Article.title.ilike(f"%{term}%"),
                        Article.content.ilike(f"%{term}%"),
                        Article.excerpt.ilike(f"%{term}%"),
                        Article.keywords.ilike(f"%{term}%"),
                        Article.tags.ilike(f"%{term}%")
                    )
                )
            if search_conditions:
                search_query = search_query.filter(and_(*search_conditions))
        
        elif search_type == "keyword":
            # بحث دقيق بالكلمات المفتاحية
            search_query = search_query.filter(
                or_(
                    Article.title.ilike(f"%{query}%"),
                    Article.keywords.ilike(f"%{query}%"),
                    Article.tags.ilike(f"%{query}%")
                )
            )
        
        elif search_type == "fuzzy":
            # بحث غامض (تقريب)
            search_query = search_query.filter(
                or_(
                    func.similarity(Article.title, query) > 0.3,
                    func.similarity(Article.content, query) > 0.3
                )
            )
        
        # تطبيق الفلاتر إذا وُجدت
        if filters:
            # فلتر التاريخ
            if filters.get('date_from'):
                search_query = search_query.filter(
                    Article.created_at >= filters['date_from']
                )
            
            if filters.get('date_to'):
                search_query = search_query.filter(
                    Article.created_at <= filters['date_to']
                )
            
            # فلتر عدد المشاهدات
            if filters.get('min_views'):
                search_query = search_query.filter(
                    Article.view_count >= filters['min_views']
                )
            
            # فلتر عدد الإعجابات
            if filters.get('min_likes'):
                search_query = search_query.filter(
                    Article.like_count >= filters['min_likes']
                )
            
            # فلتر طول المحتوى
            if filters.get('min_word_count'):
                search_query = search_query.filter(
                    func.length(Article.content) >= filters['min_word_count']
                )
            
            if filters.get('max_word_count'):
                search_query = search_query.filter(
                    func.length(Article.content) <= filters['max_word_count']
                )
            
            # فلتر الحالة
            if filters.get('is_published') is not None:
                search_query = search_query.filter(
                    Article.is_published == filters['is_published']
                )
            
            # فلتر المميزة
            if filters.get('is_featured') is not None:
                search_query = search_query.filter(
                    Article.is_featured == filters['is_featured']
                )
            
            # فلتر الذكاء الاصطناعي
            if filters.get('is_ai_generated') is not None:
                search_query = search_query.filter(
                    Article.is_ai_generated == filters['is_ai_generated']
                )
        
        # حساب إجمالي النتائج
        total_query = search_query.with_entities(func.count(Article.id))
        total = total_query.scalar()
        
        # تطبيق الترتيب
        sort_by = sort_options.get('field', 'created_at') if sort_options else 'created_at'
        sort_order = sort_options.get('order', 'desc') if sort_options else 'desc'
        
        sort_field = getattr(Article, sort_by, Article.created_at)
        if sort_order == "desc":
            search_query = search_query.order_by(desc(sort_field))
        else:
            search_query = search_query.order_by(sort_field)
        
        # تطبيق الترقيم
        skip = (pagination.get('page', 1) - 1) * pagination.get('per_page', 20) if pagination else 0
        limit = pagination.get('per_page', 20) if pagination else 20
        
        articles = search_query.offset(skip).limit(limit).all()
        
        # تحويل النتائج
        article_summaries = []
        for article in articles:
            summary = ArticleSummary(
                id=article.id,
                title=article.title,
                slug=article.slug,
                excerpt=article.excerpt,
                featured_image=article.featured_image,
                is_published=article.is_published,
                is_featured=article.is_featured,
                author_name=article.author.full_name if article.author else "مجهول",
                author_id=article.author_id,
                created_at=article.created_at,
                published_at=article.published_at,
                view_count=article.view_count,
                like_count=article.like_count,
                comment_count=article.comment_count,
                word_count=len(article.content.split()) if article.content else 0,
                ai_reading_time=article.ai_reading_time,
                ai_generated_tags=article.tags.split(',') if article.tags else [],
                ai_sentiment_score=article.ai_sentiment_score
            )
            article_summaries.append(summary)
        
        # حساب إجمالي الصفحات
        total_pages = ceil(total / limit) if limit > 0 else 0
        current_page = skip // limit + 1 if limit > 0 else 1
        
        return ArticleListResponse(
            articles=article_summaries,
            total=total,
            page=current_page,
            per_page=limit,
            total_pages=total_pages,
            search_info={
                "query": query,
                "search_type": search_type,
                "filters_applied": filters or {},
                "sort_options": sort_options or {}
            }
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في البحث المتقدم: {str(e)}"
        )

@router.get("/search/suggestions", response_model=Dict[str, Any])
async def get_search_suggestions(
    query: str = Query(..., min_length=2, description="نص البحث لجلب الاقتراحات"),
    limit: int = Query(10, ge=1, le=50, description="عدد الاقتراحات"),
    include_trending: bool = Query(True, description="تضمين الترندات الشائعة"),
    db: Session = Depends(get_db)
):
    """الحصول على اقتراحات البحث التلقائية"""
    
    try:
        suggestions = {
            "query_suggestions": [],
            "trending_searches": [],
            "popular_tags": [],
            "related_keywords": []
        }
        
        # اقتراحات من المقالات الموجودة
        if query:
            # البحث في العناوين
            title_matches = db.query(Article.title).filter(
                Article.title.ilike(f"%{query}%"),
                Article.is_published == True
            ).limit(limit // 2).all()
            
            suggestions["query_suggestions"] = [
                match[0] for match in title_matches if match[0]
            ]
            
            # البحث في الكلمات المفتاحية
            keyword_matches = db.query(Article.keywords).filter(
                Article.keywords.ilike(f"%{query}%"),
                Article.is_published == True
            ).limit(limit // 2).all()
            
            for match in keyword_matches:
                if match[0]:
                    keywords = [k.strip() for k in match[0].split(',') if query.lower() in k.lower()]
                    suggestions["related_keywords"].extend(keywords)
        
        # الترندات الشائعة
        if include_trending:
            # المقالات الأكثر مشاهدة في الأسبوع الماضي
            week_ago = datetime.utcnow() - timedelta(days=7)
            trending_articles = db.query(Article).filter(
                Article.is_published == True,
                Article.created_at >= week_ago
            ).order_by(desc(Article.view_count)).limit(5).all()
            
            suggestions["trending_searches"] = [
                {
                    "title": article.title,
                    "slug": article.slug,
                    "view_count": article.view_count,
                    "trending_score": article.view_count + (article.like_count * 2)
                }
                for article in trending_articles
            ]
            
            # العلامات الشائعة
            all_tags_query = db.query(Article.tags).filter(
                Article.is_published == True,
                Article.tags.isnot(None)
            ).all()
            
            tag_counter = Counter()
            for tag_row in all_tags_query:
                if tag_row[0]:
                    tags = [t.strip() for t in tag_row[0].split(',')]
                    tag_counter.update(tags)
            
            suggestions["popular_tags"] = [
                {"tag": tag, "count": count}
                for tag, count in tag_counter.most_common(10)
            ]
        
        # إزالة التكرارات
        suggestions["related_keywords"] = list(set(suggestions["related_keywords"]))[:5]
        
        return {
            "suggestions": suggestions,
            "search_query": query,
            "generated_at": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في جلب اقتراحات البحث: {str(e)}"
        )

@router.get("/filters/categories", response_model=List[Dict[str, Any]])
async def get_article_categories(
    include_counts: bool = Query(True, description="تضمين عدد المقالات"),
    db: Session = Depends(get_db)
):
    """الحصول على قائمة فئات المقالات مع الإحصائيات"""
    
    try:
        categories = db.query(Category).all()
        category_list = []
        
        for category in categories:
            # حساب عدد المقالات في هذه الفئة
            count_query = db.query(func.count(Article.id)).filter(
                Article.category == category.name,
                Article.is_published == True
            )
            article_count = count_query.scalar() if include_counts else 0
            
            category_info = {
                "id": category.id,
                "name": category.name,
                "description": getattr(category, 'description', None),
                "slug": getattr(category, 'slug', category.name.lower().replace(' ', '-')),
                "article_count": article_count,
                "created_at": category.created_at
            }
            category_list.append(category_info)
        
        # ترتيب حسب عدد المقالات
        if include_counts:
            category_list.sort(key=lambda x: x['article_count'], reverse=True)
        
        return category_list
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في جلب فئات المقالات: {str(e)}"
        )

@router.get("/filters/tags", response_model=List[Dict[str, Any]])
async def get_popular_tags(
    limit: int = Query(50, ge=1, le=100, description="عدد العلامات"),
    min_usage: int = Query(1, ge=1, description="الحد الأدنى للاستخدام"),
    db: Session = Depends(get_db)
):
    """الحصول على العلامات الشائعة مع إحصائيات الاستخدام"""
    
    try:
        # استخراج جميع العلامات من المقالات المنشورة
        all_tags_query = db.query(Article.tags).filter(
            Article.is_published == True,
            Article.tags.isnot(None)
        ).all()
        
        tag_counter = Counter()
        for tag_row in all_tags_query:
            if tag_row[0]:
                tags = [t.strip() for t in tag_row[0].split(',')]
                for tag in tags:
                    if len(tag) >= 2:  # تجاهل العلامات القصيرة جداً
                        tag_counter[tag] += 1
        
        # فلترة حسب الحد الأدنى
        popular_tags = [
            {"tag": tag, "usage_count": count}
            for tag, count in tag_counter.items()
            if count >= min_usage
        ]
        
        # ترتيب حسب الاستخدام
        popular_tags.sort(key=lambda x: x['usage_count'], reverse=True)
        
        return popular_tags[:limit]
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في جلب العلامات الشائعة: {str(e)}"
        )

@router.get("/filters/authors", response_model=List[Dict[str, Any]])
async def get_authors_list(
    include_stats: bool = Query(True, description="تضمين إحصائيات الكاتب"),
    limit: int = Query(50, ge=1, le=100, description="عدد الكتاب"),
    db: Session = Depends(get_db)
):
    """الحصول على قائمة الكتاب مع إحصائياتهم"""
    
    try:
        authors_query = db.query(User).join(Article).filter(
            Article.is_published == True
        ).distinct()
        
        authors = authors_query.limit(limit).all()
        authors_list = []
        
        for author in authors:
            author_stats = {}
            
            if include_stats:
                # إحصائيات الكاتب
                author_articles = db.query(Article).filter(
                    Article.author_id == author.id,
                    Article.is_published == True
                ).all()
                
                total_views = sum(a.view_count for a in author_articles)
                total_likes = sum(a.like_count for a in author_articles)
                avg_views = total_views / len(author_articles) if author_articles else 0
                
                author_stats = {
                    "total_articles": len(author_articles),
                    "total_views": total_views,
                    "total_likes": total_likes,
                    "average_views": round(avg_views, 2),
                    "first_article_date": min(a.created_at for a in author_articles) if author_articles else None,
                    "last_article_date": max(a.created_at for a in author_articles) if author_articles else None
                }
            
            author_info = {
                "id": author.id,
                "full_name": author.full_name,
                "email": author.email,
                "profile_image": author.profile_image,
                "bio": getattr(author, 'bio', None),
                "is_active": author.is_active,
                "created_at": author.created_at,
                "stats": author_stats if include_stats else {}
            }
            authors_list.append(author_info)
        
        # ترتيب حسب عدد المقالات (إذا كانت الإحصائيات مضمنة)
        if include_stats:
            authors_list.sort(key=lambda x: x['stats'].get('total_articles', 0), reverse=True)
        
        return authors_list
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في جلب قائمة الكتاب: {str(e)}"
        )

@router.post("/search/save", response_model=Dict[str, Any])
async def save_search_query(
    search_data: Dict[str, Any],
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """حفظ استعلام بحث للاستخدام المستقبلي"""
    
    try:
        # يمكن إضافة جدول للحفظ المؤقت هنا
        # أو استخدام Redis للكاش المؤقت
        
        saved_search = {
            "user_id": current_user.id,
            "search_query": search_data.get("query", ""),
            "search_type": search_data.get("search_type", "semantic"),
            "filters": search_data.get("filters", {}),
            "sort_options": search_data.get("sort_options", {}),
            "created_at": datetime.utcnow(),
            "last_used": datetime.utcnow()
        }
        
        # في التطبيق الحقيقي، يتم الحفظ في قاعدة البيانات
        # db.add(saved_search_instance)
        # db.commit()
        
        return {
            "message": "تم حفظ استعلام البحث بنجاح",
            "saved_search_id": f"search_{current_user.id}_{int(datetime.utcnow().timestamp())}",
            "saved_search": saved_search
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في حفظ البحث: {str(e)}"
        )

@router.get("/search/history", response_model=List[Dict[str, Any]])
async def get_search_history(
    current_user: User = Depends(get_current_active_user),
    limit: int = Query(20, ge=1, le=100, description="عدد عمليات البحث"),
    db: Session = Depends(get_db)
):
    """الحصول على تاريخ عمليات البحث للمستخدم"""
    
    try:
        # في التطبيق الحقيقي، يتم جلب البيانات من جدول البحث المحفوظ
        # searches = db.query(SavedSearch).filter(
        #     SavedSearch.user_id == current_user.id
        # ).order_by(desc(SavedSearch.last_used)).limit(limit).all()
        
        # محاكاة بيانات تاريخ البحث
        mock_history = [
            {
                "id": i + 1,
                "search_query": f"عملية بحث {i + 1}",
                "search_type": "semantic",
                "filters": {},
                "timestamp": datetime.utcnow() - timedelta(days=i),
                "results_count": 10 + i * 2
            }
            for i in range(min(limit, 10))
        ]
        
        return {
            "search_history": mock_history,
            "total_searches": len(mock_history),
            "user_id": current_user.id
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في جلب تاريخ البحث: {str(e)}"
        )

# ==================== مسارات تحليل الترندات والذكاء الاصطناعي ====================

@router.get("/trends/analysis", response_model=Dict[str, Any])
async def get_trends_analysis(
    timeframe_days: int = Query(30, ge=1, le=365, description="فترة التحليل بالأيام"),
    category_filter: Optional[str] = Query(None, description="فلتر الفئة"),
    include_predictions: bool = Query(True, description="تضمين التوقعات"),
    db: Session = Depends(get_db)
):
    """تحليل شامل للترندات في المقالات"""
    
    try:
        analyzer = get_trend_analyzer(db)
        
        # تحليل الترندات الحالية
        current_trends = analyzer.analyze_current_trends(
            timeframe_days=timeframe_days,
            category_filter=category_filter
        )
        
        # تحليل الموسمية
        seasonal_analysis = analyzer.analyze_seasonal_trends(
            category=category_filter,
            include_predictions=include_predictions
        )
        
        # تحليل سلوك المستخدمين
        behavior_analysis = analyzer.analyze_user_behavior(
            timeframe_days=timeframe_days
        )
        
        return {
            "current_trends": current_trends,
            "seasonal_analysis": seasonal_analysis,
            "user_behavior": behavior_analysis,
            "analysis_params": {
                "timeframe_days": timeframe_days,
                "category_filter": category_filter,
                "include_predictions": include_predictions
            },
            "analysis_date": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في تحليل الترندات: {str(e)}"
        )

@router.post("/trends/keyword-prediction", response_model=Dict[str, Any])
async def predict_keyword_trends(
    keywords: List[str],
    prediction_days: int = Query(30, ge=7, le=180, description="فترة التوقع بالأيام"),
    include_seasonal: bool = Query(True, description="تضليل التحليل الموسمي"),
    db: Session = Depends(get_db)
):
    """التنبؤ بتطور الكلمات المفتاحية"""
    
    try:
        prediction_results = analyze_fashion_keywords_trend(
            db=db,
            keywords=keywords,
            timeframe_days=prediction_days
        )
        
        return {
            "keyword_predictions": prediction_results,
            "prediction_parameters": {
                "keywords": keywords,
                "prediction_days": prediction_days,
                "include_seasonal": include_seasonal
            },
            "prediction_date": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في توقع الكلمات المفتاحية: {str(e)}"
        )

@router.get("/content-strategy/recommendations", response_model=Dict[str, Any])
async def get_content_strategy_recommendations(
    target_audience: str = Query("general", description="الجمهور المستهدف"),
    content_types: Optional[List[str]] = Query(None, description="أنواع المحتوى المطلوبة"),
    db: Session = Depends(get_db)
):
    """الحصول على توصيات استراتيجية المحتوى"""
    
    try:
        recommendations = get_content_strategy_recommendations(
            db=db,
            target_audience=target_audience
        )
        
        return {
            "content_strategy": recommendations,
            "request_params": {
                "target_audience": target_audience,
                "content_types": content_types or ["article", "guide", "review"]
            },
            "generated_at": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في توليد توصيات المحتوى: {str(e)}"
        )

@router.get("/analytics/insights", response_model=Dict[str, Any])
async def get_article_analytics_insights(
    time_period: str = Query("month", regex="^(week|month|quarter|year)$", description="فترة التحليل"),
    include_comparisons: bool = Query(True, description="تضمين المقارنات"),
    db: Session = Depends(get_db)
):
    """تحليلات وإحصائيات شاملة للمقالات"""
    
    try:
        # تحديد الفترة الزمنية
        if time_period == "week":
            start_date = datetime.utcnow() - timedelta(days=7)
        elif time_period == "month":
            start_date = datetime.utcnow() - timedelta(days=30)
        elif time_period == "quarter":
            start_date = datetime.utcnow() - timedelta(days=90)
        else:  # year
            start_date = datetime.utcnow() - timedelta(days=365)
        
        # إحصائيات عامة
        total_articles = db.query(func.count(Article.id)).filter(
            Article.created_at >= start_date,
            Article.is_published == True
        ).scalar()
        
        total_views = db.query(func.sum(Article.view_count)).filter(
            Article.created_at >= start_date,
            Article.is_published == True
        ).scalar() or 0
        
        total_likes = db.query(func.sum(Article.like_count)).filter(
            Article.created_at >= start_date,
            Article.is_published == True
        ).scalar() or 0
        
        # متوسط المشاهدات والإعجابات
        avg_views = total_views / total_articles if total_articles > 0 else 0
        avg_likes = total_likes / total_articles if total_articles > 0 else 0
        
        # أفضل المقالات
        top_articles = db.query(Article).filter(
            Article.created_at >= start_date,
            Article.is_published == True
        ).order_by(desc(Article.view_count)).limit(10).all()
        
        insights = {
            "period_summary": {
                "time_period": time_period,
                "start_date": start_date.isoformat(),
                "end_date": datetime.utcnow().isoformat(),
                "total_articles": total_articles,
                "total_views": total_views,
                "total_likes": total_likes,
                "average_views_per_article": round(avg_views, 2),
                "average_likes_per_article": round(avg_likes, 2)
            },
            "top_articles": [
                {
                    "id": article.id,
                    "title": article.title,
                    "slug": article.slug,
                    "view_count": article.view_count,
                    "like_count": article.like_count,
                    "published_date": article.published_at.isoformat() if article.published_at else None
                }
                for article in top_articles
            ],
            "performance_metrics": {
                "engagement_rate": round((total_likes / total_views) * 100, 2) if total_views > 0 else 0,
                "top_performing_category": "تحليل مطلوب",  # يمكن حسابه من البيانات
                "growth_rate": "تحليل مطلوب",  # مقارنة مع الفترة السابقة
                "content_pace": f"{total_articles} مقال في {time_period}"
            },
            "recommendations": [
                "التركيز على المواضيع عالية التفاعل",
                "تحسين توقيت النشر حسب التحليل",
                "زيادة إنتاج المحتوى المرئي",
                "استهداف الكلمات المفتاحية الصاعدة"
            ]
        }
        
        return {
            "analytics_insights": insights,
            "generated_at": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في تحليل الإحصائيات: {str(e)}"
        )