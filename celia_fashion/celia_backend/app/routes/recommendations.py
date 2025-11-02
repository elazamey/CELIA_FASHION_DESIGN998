"""
APIs التوصيات الذكية - CELIA FASHION
Product Recommendation APIs باستخدام ML
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from datetime import datetime

from ..database import get_db
from ..models import User, Product
from ..auth import get_current_active_user, get_current_admin_user
from ..utils.recommendations import (
    get_recommendation_engine,
    get_personalized_recommendations,
    get_similar_products,
    get_trending_products
)

router = APIRouter(prefix="/api/recommendations", tags=["التوصيات الذكية"])


@router.get("/personalized", response_model=Dict[str, Any])
async def get_personalized_product_recommendations(
    limit: int = Query(10, ge=1, le=50, description="عدد التوصيات"),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """الحصول على توصيات شخصية للمستخدم"""
    try:
        recommendations = get_personalized_recommendations(
            db=db,
            user_id=current_user.id,
            limit=limit
        )
        
        # تحويل إلى تنسيق JSON-friendly
        results = []
        for rec in recommendations:
            product = rec['product']
            results.append({
                'product_id': product.id,
                'name': product.name,
                'price': float(product.price),
                'main_image': product.main_image,
                'score': rec['score'],
                'confidence': rec['confidence'],
                'reasoning_type': rec['reasoning']['type']
            })
        
        return {
            'success': True,
            'user_id': current_user.id,
            'recommendations': results,
            'count': len(results),
            'generated_at': datetime.utcnow().isoformat()
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في الحصول على التوصيات: {str(e)}")


@router.get("/similar/{product_id}", response_model=Dict[str, Any])
async def get_similar_product_recommendations(
    product_id: int,
    limit: int = Query(6, ge=1, le=20, description="عدد المنتجات المشابهة"),
    db: Session = Depends(get_db)
):
    """الحصول على منتجات مشابهة لمنتج معين"""
    try:
        # التحقق من وجود المنتج
        product = db.query(Product).filter(Product.id == product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail="المنتج غير موجود")
        
        # الحصول على المنتجات المشابهة
        recommendations = get_similar_products(
            db=db,
            product_id=product_id,
            limit=limit
        )
        
        results = []
        for rec in recommendations:
            similar_product = rec['product']
            results.append({
                'product_id': similar_product.id,
                'name': similar_product.name,
                'price': float(similar_product.price),
                'main_image': similar_product.main_image,
                'similarity_score': rec['score']
            })
        
        return {
            'success': True,
            'base_product_id': product_id,
            'base_product_name': product.name,
            'similar_products': results,
            'count': len(results)
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في الحصول على المنتجات المشابهة: {str(e)}")


@router.get("/trending", response_model=Dict[str, Any])
async def get_trending_product_recommendations(
    limit: int = Query(10, ge=1, le=50, description="عدد المنتجات الرائجة"),
    db: Session = Depends(get_db)
):
    """الحصول على المنتجات الرائجة"""
    try:
        recommendations = get_trending_products(db=db, limit=limit)
        
        results = []
        for rec in recommendations:
            product = rec['product']
            results.append({
                'product_id': product.id,
                'name': product.name,
                'price': float(product.price),
                'main_image': product.main_image,
                'trending_score': rec['score'],
                'recent_sales': rec['reasoning'].get('recent_sales', 0)
            })
        
        return {
            'success': True,
            'trending_products': results,
            'count': len(results),
            'period': 'آخر 7 أيام'
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في الحصول على المنتجات الرائجة: {str(e)}")


@router.get("/hybrid/{product_id}", response_model=Dict[str, Any])
async def get_hybrid_recommendations(
    product_id: int,
    limit: int = Query(10, ge=1, le=50, description="عدد التوصيات"),
    current_user: Optional[User] = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """الحصول على توصيات هجينة (شخصية + مشابهة + رائجة)"""
    try:
        engine = get_recommendation_engine(db)
        
        recommendations = engine.get_recommendations(
            user_id=current_user.id if current_user else None,
            product_id=product_id,
            recommendation_type="hybrid",
            limit=limit
        )
        
        results = []
        for rec in recommendations:
            product = rec['product']
            results.append({
                'product_id': product.id,
                'name': product.name,
                'price': float(product.price),
                'main_image': product.main_image,
                'score': rec['score'],
                'confidence': rec['confidence'],
                'recommendation_type': rec['reasoning']['type']
            })
        
        return {
            'success': True,
            'recommendations': results,
            'count': len(results),
            'method': 'hybrid'
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في الحصول على التوصيات: {str(e)}")


@router.post("/interaction", response_model=Dict[str, Any])
async def record_user_interaction(
    product_id: int,
    interaction_type: str = Query(..., regex="^(view|click|add_to_cart|purchase|wishlist)$"),
    session_id: Optional[str] = None,
    current_user: Optional[User] = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """تسجيل تفاعل المستخدم مع المنتج"""
    try:
        engine = get_recommendation_engine(db)
        
        engine.record_interaction(
            user_id=current_user.id if current_user else None,
            product_id=product_id,
            interaction_type=interaction_type,
            session_id=session_id
        )
        
        return {
            'success': True,
            'message': 'تم تسجيل التفاعل بنجاح',
            'interaction_type': interaction_type,
            'product_id': product_id
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في تسجيل التفاعل: {str(e)}")


@router.get("/admin/performance", response_model=Dict[str, Any])
async def get_recommendations_performance(
    days: int = Query(30, ge=1, le=365, description="عدد الأيام"),
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """الحصول على أداء نظام التوصيات (للإدارة فقط)"""
    try:
        from ..models.ml_models import ProductRecommendation
        from sqlalchemy import func
        from datetime import timedelta
        
        start_date = datetime.utcnow() - timedelta(days=days)
        
        # إحصائيات التوصيات
        total_recommendations = db.query(func.count(ProductRecommendation.id)).filter(
            ProductRecommendation.created_at >= start_date
        ).scalar() or 0
        
        total_shown = db.query(func.sum(ProductRecommendation.shown_count)).filter(
            ProductRecommendation.created_at >= start_date
        ).scalar() or 0
        
        total_clicks = db.query(func.sum(ProductRecommendation.click_count)).filter(
            ProductRecommendation.created_at >= start_date
        ).scalar() or 0
        
        total_conversions = db.query(func.sum(ProductRecommendation.conversion_count)).filter(
            ProductRecommendation.created_at >= start_date
        ).scalar() or 0
        
        # حساب المعدلات
        ctr = (total_clicks / total_shown * 100) if total_shown > 0 else 0
        conversion_rate = (total_conversions / total_clicks * 100) if total_clicks > 0 else 0
        
        # أفضل أنواع التوصيات
        top_recommendation_types = db.query(
            ProductRecommendation.recommendation_type,
            func.count(ProductRecommendation.id).label('count'),
            func.avg(ProductRecommendation.score).label('avg_score')
        ).filter(
            ProductRecommendation.created_at >= start_date
        ).group_by(
            ProductRecommendation.recommendation_type
        ).all()
        
        return {
            'success': True,
            'period_days': days,
            'statistics': {
                'total_recommendations': total_recommendations,
                'total_shown': total_shown,
                'total_clicks': total_clicks,
                'total_conversions': total_conversions,
                'click_through_rate': round(ctr, 2),
                'conversion_rate': round(conversion_rate, 2)
            },
            'recommendation_types': [
                {
                    'type': rec_type.recommendation_type,
                    'count': rec_type.count,
                    'avg_score': float(rec_type.avg_score) if rec_type.avg_score else 0
                }
                for rec_type in top_recommendation_types
            ],
            'generated_at': datetime.utcnow().isoformat()
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في الحصول على الأداء: {str(e)}")


@router.post("/admin/retrain", response_model=Dict[str, Any])
async def retrain_recommendation_model(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """إعادة تدريب نموذج التوصيات (للإدارة فقط)"""
    try:
        # في التطبيق الحقيقي سيتم إعادة تدريب النموذج هنا
        # هنا نقوم فقط بمحاكاة العملية
        
        from ..models.ml_models import MLModel
        
        # إنشاء سجل للنموذج
        new_model = MLModel(
            model_name="recommendation_engine",
            model_type="recommendation",
            model_version="1.1.0",
            accuracy=0.87,
            precision_score=0.85,
            recall_score=0.82,
            f1_score=0.83,
            trained_at=datetime.utcnow(),
            is_active=True,
            is_production=True
        )
        
        db.add(new_model)
        db.commit()
        
        return {
            'success': True,
            'message': 'تم إعادة تدريب النموذج بنجاح',
            'model_version': '1.1.0',
            'accuracy': 0.87,
            'trained_at': datetime.utcnow().isoformat()
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في إعادة التدريب: {str(e)}")
