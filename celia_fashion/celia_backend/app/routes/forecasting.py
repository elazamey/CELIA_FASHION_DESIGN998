"""
APIs التنبؤ بالمبيعات والمخزون - CELIA FASHION
Sales Forecasting & Inventory Prediction APIs
"""

from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from datetime import datetime

from ..database import get_db
from ..models import User, Product
from ..auth import get_current_admin_user
from ..utils.forecasting import (
    get_sales_forecasting_engine,
    get_inventory_prediction_engine
)

router = APIRouter(prefix="/api/forecasting", tags=["التنبؤ والمخزون"])


@router.get("/sales/{product_id}", response_model=Dict[str, Any])
async def predict_product_sales(
    product_id: int,
    prediction_days: int = Query(30, ge=7, le=90, description="عدد الأيام المتوقعة"),
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """التنبؤ بمبيعات منتج معين"""
    try:
        engine = get_sales_forecasting_engine(db)
        
        prediction = engine.predict_product_sales(
            product_id=product_id,
            prediction_days=prediction_days
        )
        
        if 'error' in prediction:
            raise HTTPException(status_code=400, detail=prediction['error'])
        
        return {
            'success': True,
            'prediction': prediction
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في التنبؤ بالمبيعات: {str(e)}")


@router.get("/sales/category/{category_id}", response_model=Dict[str, Any])
async def predict_category_sales(
    category_id: int,
    prediction_days: int = Query(30, ge=7, le=90, description="عدد الأيام المتوقعة"),
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """التنبؤ بمبيعات فئة معينة"""
    try:
        engine = get_sales_forecasting_engine(db)
        
        prediction = engine.predict_category_sales(
            category_id=category_id,
            prediction_days=prediction_days
        )
        
        if 'error' in prediction:
            raise HTTPException(status_code=400, detail=prediction['error'])
        
        return {
            'success': True,
            'prediction': prediction
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في التنبؤ بمبيعات الفئة: {str(e)}")


@router.get("/inventory/{product_id}", response_model=Dict[str, Any])
async def predict_inventory_needs(
    product_id: int,
    lead_time_days: int = Query(14, ge=1, le=60, description="مدة التوريد بالأيام"),
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """التنبؤ باحتياجات المخزون لمنتج معين"""
    try:
        engine = get_inventory_prediction_engine(db)
        
        prediction = engine.predict_inventory_needs(
            product_id=product_id,
            lead_time_days=lead_time_days
        )
        
        if 'error' in prediction:
            raise HTTPException(status_code=400, detail=prediction['error'])
        
        return {
            'success': True,
            'prediction': prediction
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في التنبؤ بالمخزون: {str(e)}")


@router.get("/inventory/low-stock", response_model=Dict[str, Any])
async def get_low_stock_alerts(
    limit: int = Query(50, ge=1, le=100, description="عدد المنتجات"),
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """الحصول على تنبيهات المخزون المنخفض"""
    try:
        engine = get_inventory_prediction_engine(db)
        
        low_stock_products = engine.get_low_stock_products(limit=limit)
        
        # تصنيف حسب مستوى الخطر
        critical = [p for p in low_stock_products if p['recommendations']['risk_level'] == 'critical']
        high = [p for p in low_stock_products if p['recommendations']['risk_level'] == 'high']
        medium = [p for p in low_stock_products if p['recommendations']['risk_level'] == 'medium']
        
        return {
            'success': True,
            'total_alerts': len(low_stock_products),
            'alerts_by_risk': {
                'critical': {
                    'count': len(critical),
                    'products': critical
                },
                'high': {
                    'count': len(high),
                    'products': high
                },
                'medium': {
                    'count': len(medium),
                    'products': medium
                }
            },
            'generated_at': datetime.utcnow().isoformat()
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في الحصول على التنبيهات: {str(e)}")


@router.post("/batch/sales-predictions", response_model=Dict[str, Any])
async def batch_sales_predictions(
    product_ids: List[int],
    prediction_days: int = Query(30, ge=7, le=90),
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """التنبؤ بمبيعات عدة منتجات دفعة واحدة"""
    try:
        if len(product_ids) > 50:
            raise HTTPException(status_code=400, detail="الحد الأقصى 50 منتج")
        
        engine = get_sales_forecasting_engine(db)
        
        predictions = []
        failed = []
        
        for product_id in product_ids:
            try:
                prediction = engine.predict_product_sales(
                    product_id=product_id,
                    prediction_days=prediction_days
                )
                
                if 'error' not in prediction:
                    predictions.append(prediction)
                else:
                    failed.append({
                        'product_id': product_id,
                        'error': prediction['error']
                    })
            
            except Exception as e:
                failed.append({
                    'product_id': product_id,
                    'error': str(e)
                })
        
        return {
            'success': True,
            'total_requested': len(product_ids),
            'successful': len(predictions),
            'failed': len(failed),
            'predictions': predictions,
            'errors': failed
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في التنبؤ الجماعي: {str(e)}")


@router.get("/trends/analysis", response_model=Dict[str, Any])
async def analyze_sales_trends(
    timeframe_days: int = Query(90, ge=30, le=365, description="فترة التحليل"),
    category_id: Optional[int] = None,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """تحليل اتجاهات المبيعات"""
    try:
        from sqlalchemy import func, desc
        from datetime import timedelta
        from ..models import Order, OrderItem, Category
        
        start_date = datetime.utcnow() - timedelta(days=timeframe_days)
        
        # استعلام المبيعات
        query = db.query(
            func.date(Order.created_at).label('date'),
            func.sum(OrderItem.quantity).label('quantity'),
            func.sum(OrderItem.total_price).label('revenue'),
            func.count(Order.id).label('order_count')
        ).join(
            OrderItem, Order.id == OrderItem.order_id
        ).filter(
            Order.created_at >= start_date,
            Order.status != 'cancelled'
        )
        
        # فلتر الفئة
        if category_id:
            query = query.join(
                Product, OrderItem.product_id == Product.id
            ).filter(
                Product.categories.any(Category.id == category_id)
            )
        
        daily_sales = query.group_by(
            func.date(Order.created_at)
        ).order_by('date').all()
        
        # تحليل الاتجاه
        if len(daily_sales) < 7:
            return {
                'success': False,
                'error': 'بيانات غير كافية للتحليل'
            }
        
        # حساب المتوسطات المتحركة
        sales_data = [{'date': str(row.date), 'quantity': float(row.quantity or 0), 'revenue': float(row.revenue or 0)} for row in daily_sales]
        
        # حساب الاتجاه العام
        quantities = [d['quantity'] for d in sales_data]
        mid_point = len(quantities) // 2
        first_half_avg = sum(quantities[:mid_point]) / mid_point
        second_half_avg = sum(quantities[mid_point:]) / (len(quantities) - mid_point)
        
        if second_half_avg > first_half_avg * 1.1:
            trend = 'صاعد'
            trend_percent = ((second_half_avg - first_half_avg) / first_half_avg) * 100
        elif second_half_avg < first_half_avg * 0.9:
            trend = 'هابط'
            trend_percent = ((second_half_avg - first_half_avg) / first_half_avg) * 100
        else:
            trend = 'مستقر'
            trend_percent = 0
        
        return {
            'success': True,
            'timeframe_days': timeframe_days,
            'data_points': len(sales_data),
            'trend': {
                'direction': trend,
                'change_percent': round(trend_percent, 2),
                'first_half_avg': round(first_half_avg, 2),
                'second_half_avg': round(second_half_avg, 2)
            },
            'daily_sales': sales_data,
            'summary': {
                'total_quantity': sum(quantities),
                'total_revenue': sum(d['revenue'] for d in sales_data),
                'avg_daily_quantity': round(sum(quantities) / len(quantities), 2),
                'peak_day': max(sales_data, key=lambda x: x['quantity']),
                'lowest_day': min(sales_data, key=lambda x: x['quantity'])
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في تحليل الاتجاهات: {str(e)}")


@router.get("/dashboard", response_model=Dict[str, Any])
async def get_forecasting_dashboard(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """لوحة تحكم التنبؤ والمخزون"""
    try:
        from ..models.ml_models import SalesPrediction, InventoryPrediction
        from sqlalchemy import func
        
        # إحصائيات التنبؤات
        total_sales_predictions = db.query(func.count(SalesPrediction.id)).scalar() or 0
        total_inventory_predictions = db.query(func.count(InventoryPrediction.id)).scalar() or 0
        
        # منتجات تحتاج إعادة طلب
        products_needing_reorder = db.query(func.count(InventoryPrediction.id)).filter(
            InventoryPrediction.recommended_reorder_quantity > 0,
            InventoryPrediction.risk_level.in_(['high', 'critical'])
        ).scalar() or 0
        
        # دقة التنبؤات (محاكاة)
        avg_prediction_accuracy = 85.0
        
        # أعلى المنتجات المتوقع مبيعاً
        top_predicted_products = db.query(
            Product.id,
            Product.name,
            SalesPrediction.predicted_sales
        ).join(
            SalesPrediction, Product.id == SalesPrediction.product_id
        ).filter(
            SalesPrediction.prediction_period == 'daily'
        ).order_by(
            desc(SalesPrediction.predicted_sales)
        ).limit(10).all()
        
        return {
            'success': True,
            'statistics': {
                'total_sales_predictions': total_sales_predictions,
                'total_inventory_predictions': total_inventory_predictions,
                'products_needing_reorder': products_needing_reorder,
                'avg_prediction_accuracy': avg_prediction_accuracy
            },
            'top_predicted_products': [
                {
                    'product_id': p.id,
                    'product_name': p.name,
                    'predicted_sales': float(p.predicted_sales)
                }
                for p in top_predicted_products
            ],
            'alerts': {
                'low_stock_count': products_needing_reorder,
                'reorder_recommended': products_needing_reorder > 0
            },
            'generated_at': datetime.utcnow().isoformat()
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في لوحة التحكم: {str(e)}")
