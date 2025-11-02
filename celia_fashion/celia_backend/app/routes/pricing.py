"""
APIs التسعير الديناميكي - CELIA FASHION
Dynamic Pricing & Price Optimization APIs
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from datetime import datetime

from ..database import get_db
from ..models import User, Product
from ..auth import get_current_admin_user
from ..utils.dynamic_pricing import get_dynamic_pricing_engine

router = APIRouter(prefix="/api/pricing", tags=["التسعير الديناميكي"])


@router.get("/optimize/{product_id}", response_model=Dict[str, Any])
async def optimize_product_price(
    product_id: int,
    strategy: str = Query(
        "maximize_revenue",
        regex="^(maximize_revenue|maximize_profit|clear_inventory|balanced)$",
        description="استراتيجية التحسين"
    ),
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """تحسين سعر منتج معين"""
    try:
        engine = get_dynamic_pricing_engine(db)
        
        optimization = engine.optimize_price(
            product_id=product_id,
            strategy=strategy
        )
        
        if 'error' in optimization:
            raise HTTPException(status_code=400, detail=optimization['error'])
        
        return {
            'success': True,
            'optimization': optimization
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في تحسين السعر: {str(e)}")


@router.post("/optimize/bulk", response_model=Dict[str, Any])
async def bulk_optimize_prices(
    category_id: Optional[int] = None,
    strategy: str = Query("maximize_revenue", description="استراتيجية التحسين"),
    limit: int = Query(50, ge=1, le=100, description="عدد المنتجات"),
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """تحسين أسعار عدة منتجات دفعة واحدة"""
    try:
        engine = get_dynamic_pricing_engine(db)
        
        optimizations = engine.bulk_optimize_prices(
            category_id=category_id,
            strategy=strategy,
            limit=limit
        )
        
        # تصنيف حسب توصية التغيير
        increase_recommended = [o for o in optimizations if o['pricing_analysis']['price_change_percent'] > 5]
        decrease_recommended = [o for o in optimizations if o['pricing_analysis']['price_change_percent'] < -5]
        no_change = [o for o in optimizations if -5 <= o['pricing_analysis']['price_change_percent'] <= 5]
        
        return {
            'success': True,
            'total_analyzed': len(optimizations),
            'summary': {
                'increase_recommended': len(increase_recommended),
                'decrease_recommended': len(decrease_recommended),
                'no_change_needed': len(no_change)
            },
            'optimizations': optimizations,
            'categories': {
                'increase': increase_recommended[:10],  # أول 10 فقط
                'decrease': decrease_recommended[:10],
                'stable': no_change[:10]
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في التحسين الجماعي: {str(e)}")


@router.post("/apply/{product_id}", response_model=Dict[str, Any])
async def apply_price_optimization(
    product_id: int,
    optimization_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """تطبيق تحسين السعر على المنتج"""
    try:
        from ..models.ml_models import PriceOptimization
        
        # الحصول على التحسين
        optimization = db.query(PriceOptimization).filter(
            PriceOptimization.id == optimization_id,
            PriceOptimization.product_id == product_id,
            PriceOptimization.is_applied == False
        ).first()
        
        if not optimization:
            raise HTTPException(status_code=404, detail="التحسين غير موجود أو تم تطبيقه مسبقاً")
        
        # الحصول على المنتج
        product = db.query(Product).filter(Product.id == product_id).first()
        
        if not product:
            raise HTTPException(status_code=404, detail="المنتج غير موجود")
        
        # حفظ السعر القديم
        old_price = product.price
        
        # تطبيق السعر الجديد
        product.price = optimization.recommended_price
        
        # تحديث حالة التحسين
        optimization.is_applied = True
        optimization.applied_at = datetime.utcnow()
        
        db.commit()
        
        return {
            'success': True,
            'message': 'تم تطبيق التحسين بنجاح',
            'product_id': product_id,
            'old_price': float(old_price),
            'new_price': float(product.price),
            'change_percent': round(((product.price - old_price) / old_price) * 100, 2),
            'applied_at': datetime.utcnow().isoformat()
        }
    
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"خطأ في تطبيق التحسين: {str(e)}")


@router.get("/history/{product_id}", response_model=Dict[str, Any])
async def get_price_history(
    product_id: int,
    limit: int = Query(20, ge=1, le=100, description="عدد السجلات"),
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """الحصول على تاريخ التسعير لمنتج"""
    try:
        from ..models.ml_models import PriceOptimization
        from sqlalchemy import desc
        
        # الحصول على سجل التحسينات
        price_history = db.query(PriceOptimization).filter(
            PriceOptimization.product_id == product_id
        ).order_by(
            desc(PriceOptimization.created_at)
        ).limit(limit).all()
        
        history_data = []
        for opt in price_history:
            history_data.append({
                'date': opt.created_at.isoformat(),
                'current_price': float(opt.current_price),
                'recommended_price': float(opt.recommended_price),
                'strategy': opt.optimization_strategy,
                'was_applied': opt.is_applied,
                'applied_at': opt.applied_at.isoformat() if opt.applied_at else None
            })
        
        # الحصول على السعر الحالي
        product = db.query(Product).filter(Product.id == product_id).first()
        
        return {
            'success': True,
            'product_id': product_id,
            'product_name': product.name if product else None,
            'current_price': float(product.price) if product else None,
            'history': history_data,
            'count': len(history_data)
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في الحصول على التاريخ: {str(e)}")


@router.get("/dashboard", response_model=Dict[str, Any])
async def get_pricing_dashboard(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """لوحة تحكم التسعير"""
    try:
        from ..models.ml_models import PriceOptimization
        from sqlalchemy import func, desc
        from datetime import timedelta
        
        # إحصائيات التحسينات
        total_optimizations = db.query(func.count(PriceOptimization.id)).scalar() or 0
        
        applied_optimizations = db.query(func.count(PriceOptimization.id)).filter(
            PriceOptimization.is_applied == True
        ).scalar() or 0
        
        pending_optimizations = db.query(func.count(PriceOptimization.id)).filter(
            PriceOptimization.is_applied == False,
            PriceOptimization.expires_at > datetime.utcnow()
        ).scalar() or 0
        
        # متوسط التغير في السعر
        avg_price_change = db.query(
            func.avg(
                ((PriceOptimization.recommended_price - PriceOptimization.current_price) / 
                 PriceOptimization.current_price) * 100
            )
        ).filter(
            PriceOptimization.is_applied == True
        ).scalar() or 0
        
        # أفضل الاستراتيجيات
        strategy_performance = db.query(
            PriceOptimization.optimization_strategy,
            func.count(PriceOptimization.id).label('count'),
            func.avg(PriceOptimization.expected_revenue_change).label('avg_revenue_impact')
        ).filter(
            PriceOptimization.is_applied == True
        ).group_by(
            PriceOptimization.optimization_strategy
        ).all()
        
        return {
            'success': True,
            'statistics': {
                'total_optimizations': total_optimizations,
                'applied': applied_optimizations,
                'pending': pending_optimizations,
                'avg_price_change_percent': round(float(avg_price_change), 2) if avg_price_change else 0,
                'application_rate': round((applied_optimizations / total_optimizations * 100), 2) if total_optimizations > 0 else 0
            },
            'strategy_performance': [
                {
                    'strategy': strat.optimization_strategy,
                    'times_used': strat.count,
                    'avg_revenue_impact': round(float(strat.avg_revenue_impact), 2) if strat.avg_revenue_impact else 0
                }
                for strat in strategy_performance
            ],
            'recommendations': {
                'products_need_review': pending_optimizations,
                'recommended_action': 'مراجعة التحسينات المعلقة' if pending_optimizations > 10 else 'لا توجد إجراءات مطلوبة'
            },
            'generated_at': datetime.utcnow().isoformat()
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في لوحة التحكم: {str(e)}")


@router.get("/suggestions", response_model=Dict[str, Any])
async def get_pricing_suggestions(
    limit: int = Query(20, ge=1, le=50, description="عدد الاقتراحات"),
    min_impact: float = Query(5.0, description="الحد الأدنى للتأثير المتوقع (%)"),
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """الحصول على اقتراحات التسعير الأكثر تأثيراً"""
    try:
        from ..models.ml_models import PriceOptimization
        from sqlalchemy import desc, and_
        
        # الحصول على التحسينات المعلقة ذات التأثير الأكبر
        suggestions = db.query(
            PriceOptimization,
            Product
        ).join(
            Product, PriceOptimization.product_id == Product.id
        ).filter(
            and_(
                PriceOptimization.is_applied == False,
                PriceOptimization.expires_at > datetime.utcnow(),
                PriceOptimization.expected_revenue_change != None,
                func.abs(PriceOptimization.expected_revenue_change) >= min_impact
            )
        ).order_by(
            desc(func.abs(PriceOptimization.expected_revenue_change))
        ).limit(limit).all()
        
        results = []
        for opt, product in suggestions:
            results.append({
                'optimization_id': opt.id,
                'product_id': product.id,
                'product_name': product.name,
                'current_price': float(opt.current_price),
                'recommended_price': float(opt.recommended_price),
                'price_change_percent': round(((opt.recommended_price - opt.current_price) / opt.current_price) * 100, 2),
                'expected_revenue_change': round(float(opt.expected_revenue_change), 2) if opt.expected_revenue_change else 0,
                'strategy': opt.optimization_strategy,
                'priority': 'عالية' if abs(opt.expected_revenue_change or 0) > 15 else 'متوسطة'
            })
        
        return {
            'success': True,
            'suggestions': results,
            'count': len(results),
            'total_potential_impact': sum(r['expected_revenue_change'] for r in results)
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في الحصول على الاقتراحات: {str(e)}")
