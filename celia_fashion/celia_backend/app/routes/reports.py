"""
مسارات التقارير المتقدمة - Advanced Reports Routes
نظام متكامل لإنتاج وعرض التقارير لمتجر CELIA FASHION DESIGN
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc, asc, func
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import asyncio

from ..database import get_db
from ..models import User, Order, OrderItem
from ..services.report_service import AdvancedReportService, ReportConfig
from ..utils.multilang_processor import language_processor
from ..auth import get_current_active_user

router = APIRouter(prefix="/api/reports", tags=["التقارير المتقدمة"])

# ==================== تقارير المبيعات ====================

@router.get("/sales", response_model=Dict[str, Any])
async def get_sales_report(
    date_from: Optional[str] = Query(None, description="تاريخ البداية (YYYY-MM-DD)"),
    date_to: Optional[str] = Query(None, description="تاريخ النهاية (YYYY-MM-DD)"),
    region: Optional[str] = Query(None, description="المنطقة الجغرافية"),
    currency: Optional[str] = Query(None, description="العملة"),
    order_type: Optional[str] = Query(None, description="نوع الطلب (retail/wholesale)"),
    language: str = Query("ar", description="لغة التقرير"),
    format_type: str = Query("pdf", description="صيغة التقرير"),
    include_details: bool = Query(True, description="تضمين التفاصيل"),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """إنتاج تقرير المبيعات الشامل"""
    
    # التحقق من الصلاحيات
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="مطلوب صلاحيات الأدمن لعرض التقارير")
    
    try:
        # تحويل التواريخ
        date_from_obj = None
        date_to_obj = None
        
        if date_from:
            date_from_obj = datetime.strptime(date_from, '%Y-%m-%d')
        if date_to:
            date_to_obj = datetime.strptime(date_to, '%Y-%m-%d')
        
        # إنشاء إعدادات التقرير
        config = ReportConfig(
            report_type='sales',
            language=language,
            date_from=date_from_obj,
            date_to=date_to_obj,
            region_filter=region,
            currency_filter=currency,
            order_type_filter=order_type,
            include_details=include_details,
            format_type=format_type
        )
        
        # إنشاء خدمة التقارير
        report_service = get_report_service(db)
        
        # إنتاج التقرير
        report_path = await report_service.generate_comprehensive_report(config)
        report_url = report_service.get_report_url(report_path)
        
        return {
            "success": True,
            "message": "تم إنتاج تقرير المبيعات بنجاح",
            "report_type": "sales",
            "format": format_type,
            "language": language,
            "period": {
                "from": date_from,
                "to": date_to
            },
            "filters": {
                "region": region,
                "currency": currency,
                "order_type": order_type
            },
            "download_url": report_url,
            "generated_at": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في إنتاج تقرير المبيعات: {str(e)}")

@router.get("/sales/summary", response_model=Dict[str, Any])
async def get_sales_summary(
    period: str = Query("30d", description="الفترة الزمنية (7d, 30d, 90d, 1y)"),
    language: str = Query("ar", description="لغة التقرير"),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """ملخص المبيعات السريع"""
    
    try:
        # تحديد الفترة الزمنية
        if period == '7d':
            start_date = datetime.utcnow() - timedelta(days=7)
        elif period == '30d':
            start_date = datetime.utcnow() - timedelta(days=30)
        elif period == '90d':
            start_date = datetime.utcnow() - timedelta(days=90)
        elif period == '1y':
            start_date = datetime.utcnow() - timedelta(days=365)
        else:
            start_date = datetime.utcnow() - timedelta(days=30)
        
        # جلب الإحصائيات الأساسية
        total_orders = db.query(Order).filter(
            and_(
                Order.created_at >= start_date,
                Order.status != 'cancelled'
            )
        ).count()
        
        total_revenue = db.query(func.sum(Order.total_amount)).filter(
            and_(
                Order.created_at >= start_date,
                Order.status != 'cancelled'
            )
        ).scalar() or 0
        
        wholesale_orders = db.query(Order).filter(
            and_(
                Order.created_at >= start_date,
                Order.order_type == 'wholesale',
                Order.status != 'cancelled'
            )
        ).count()
        
        retail_orders = db.query(Order).filter(
            and_(
                Order.created_at >= start_date,
                Order.order_type == 'retail',
                Order.status != 'cancelled'
            )
        ).count()
        
        # حساب النمو
        previous_start_date = start_date - (datetime.utcnow() - start_date)
        
        previous_orders = db.query(Order).filter(
            and_(
                Order.created_at >= previous_start_date,
                Order.created_at < start_date,
                Order.status != 'cancelled'
            )
        ).count()
        
        previous_revenue = db.query(func.sum(Order.total_amount)).filter(
            and_(
                Order.created_at >= previous_start_date,
                Order.created_at < start_date,
                Order.status != 'cancelled'
            )
        ).scalar() or 0
        
        # حساب النسب المئوية
        orders_growth = ((total_orders - previous_orders) / previous_orders * 100) if previous_orders > 0 else 0
        revenue_growth = ((total_revenue - previous_revenue) / previous_revenue * 100) if previous_revenue > 0 else 0
        
        # تنسيق النتائج
        summary = {
            "period": period,
            "date_from": start_date.isoformat(),
            "date_to": datetime.utcnow().isoformat(),
            "total_orders": total_orders,
            "total_revenue": float(total_revenue),
            "wholesale_orders": wholesale_orders,
            "retail_orders": retail_orders,
            "average_order_value": float(total_revenue / total_orders) if total_orders > 0 else 0,
            "growth": {
                "orders_percentage": round(orders_growth, 2),
                "revenue_percentage": round(revenue_growth, 2)
            },
            "generated_at": datetime.utcnow().isoformat()
        }
        
        return {
            "success": True,
            "summary": summary,
            "language": language
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في جلب ملخص المبيعات: {str(e)}")

# ==================== تقارير الطلبات ====================

@router.get("/orders", response_model=Dict[str, Any])
async def get_orders_report(
    date_from: Optional[str] = Query(None, description="تاريخ البداية"),
    date_to: Optional[str] = Query(None, description="تاريخ النهاية"),
    status: Optional[str] = Query(None, description="حالة الطلب"),
    region: Optional[str] = Query(None, description="المنطقة"),
    language: str = Query("ar", description="لغة التقرير"),
    format_type: str = Query("pdf", description="صيغة التقرير"),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """إنتاج تقرير الطلبات"""
    
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="مطلوب صلاحيات الأدمن")
    
    try:
        # تحويل التواريخ
        date_from_obj = None
        date_to_obj = None
        
        if date_from:
            date_from_obj = datetime.strptime(date_from, '%Y-%m-%d')
        if date_to:
            date_to_obj = datetime.strptime(date_to, '%Y-%m-%d')
        
        config = ReportConfig(
            report_type='orders',
            language=language,
            date_from=date_from_obj,
            date_to=date_to_obj,
            region_filter=region,
            format_type=format_type
        )
        
        if status:
            config.order_type_filter = status
        
        report_service = get_report_service(db)
        report_path = await report_service.generate_comprehensive_report(config)
        report_url = report_service.get_report_url(report_path)
        
        return {
            "success": True,
            "message": "تم إنتاج تقرير الطلبات بنجاح",
            "report_type": "orders",
            "download_url": report_url,
            "generated_at": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في إنتاج تقرير الطلبات: {str(e)}")

# ==================== تقارير المناطق ====================

@router.get("/regions", response_model=Dict[str, Any])
async def get_regions_report(
    date_from: Optional[str] = Query(None, description="تاريخ البداية"),
    date_to: Optional[str] = Query(None, description="تاريخ النهاية"),
    language: str = Query("ar", description="لغة التقرير"),
    format_type: str = Query("pdf", description="صيغة التقرير"),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """إنتاج تقرير المناطق الجغرافية"""
    
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="مطلوب صلاحيات الأدمن")
    
    try:
        # تحويل التواريخ
        date_from_obj = None
        date_to_obj = None
        
        if date_from:
            date_from_obj = datetime.strptime(date_from, '%Y-%m-%d')
        if date_to:
            date_to_obj = datetime.strptime(date_to, '%Y-%m-%d')
        
        config = ReportConfig(
            report_type='regions',
            language=language,
            date_from=date_from_obj,
            date_to=date_to_obj,
            format_type=format_type
        )
        
        report_service = get_report_service(db)
        report_path = await report_service.generate_comprehensive_report(config)
        report_url = report_service.get_report_url(report_path)
        
        return {
            "success": True,
            "message": "تم إنتاج تقرير المناطق بنجاح",
            "report_type": "regions",
            "download_url": report_url,
            "generated_at": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في إنتاج تقرير المناطق: {str(e)}")

@router.get("/regions/performance", response_model=Dict[str, Any])
async def get_regions_performance(
    period: str = Query("30d", description="الفترة الزمنية"),
    language: str = Query("ar", description="لغة التقرير"),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """أداء المناطق الجغرافية"""
    
    try:
        # تحديد الفترة الزمنية
        if period == '7d':
            start_date = datetime.utcnow() - timedelta(days=7)
        elif period == '30d':
            start_date = datetime.utcnow() - timedelta(days=30)
        elif period == '90d':
            start_date = datetime.utcnow() - timedelta(days=90)
        else:
            start_date = datetime.utcnow() - timedelta(days=30)
        
        # تحليل الأداء حسب المنطقة
        regions_performance = []
        
        # جلب البيانات المجمعة
        regions_data = db.query(
            Order.billing_country,
            func.count(Order.id).label('total_orders'),
            func.sum(Order.total_amount).label('total_revenue'),
            func.avg(Order.total_amount).label('avg_order_value')
        ).filter(
            and_(
                Order.created_at >= start_date,
                Order.status != 'cancelled',
                Order.billing_country.isnot(None)
            )
        ).group_by(Order.billing_country).all()
        
        for region_data in regions_data:
            performance = {
                'region': region_data.billing_country,
                'total_orders': region_data.total_orders,
                'total_revenue': float(region_data.total_revenue or 0),
                'average_order_value': float(region_data.avg_order_value or 0),
                'orders_percentage': 0  # سيتم حسابه لاحقاً
            }
            regions_performance.append(performance)
        
        # حساب النسب المئوية
        total_orders_all = sum(r['total_orders'] for r in regions_performance)
        for region in regions_performance:
            region['orders_percentage'] = round(
                (region['total_orders'] / total_orders_all * 100), 2
            ) if total_orders_all > 0 else 0
        
        # ترتيب حسب الإيرادات
        regions_performance.sort(key=lambda x: x['total_revenue'], reverse=True)
        
        return {
            "success": True,
            "period": period,
            "date_from": start_date.isoformat(),
            "date_to": datetime.utcnow().isoformat(),
            "regions_performance": regions_performance,
            "summary": {
                "total_regions": len(regions_performance),
                "total_orders": total_orders_all,
                "total_revenue": sum(r['total_revenue'] for r in regions_performance),
                "top_region": regions_performance[0] if regions_performance else None
            },
            "generated_at": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في جلب أداء المناطق: {str(e)}")

# ==================== تقارير المنتجات ====================

@router.get("/products", response_model=Dict[str, Any])
async def get_products_report(
    date_from: Optional[str] = Query(None, description="تاريخ البداية"),
    date_to: Optional[str] = Query(None, description="تاريخ النهاية"),
    category: Optional[str] = Query(None, description="فئة المنتج"),
    language: str = Query("ar", description="لغة التقرير"),
    format_type: str = Query("pdf", description="صيغة التقرير"),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """إنتاج تقرير المنتجات"""
    
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="مطلوب صلاحيات الأدمن")
    
    try:
        # تحويل التواريخ
        date_from_obj = None
        date_to_obj = None
        
        if date_from:
            date_from_obj = datetime.strptime(date_from, '%Y-%m-%d')
        if date_to:
            date_to_obj = datetime.strptime(date_to, '%Y-%m-%d')
        
        config = ReportConfig(
            report_type='products',
            language=language,
            date_from=date_from_obj,
            date_to=date_to_obj,
            format_type=format_type
        )
        
        report_service = get_report_service(db)
        report_path = await report_service.generate_comprehensive_report(config)
        report_url = report_service.get_report_url(report_path)
        
        return {
            "success": True,
            "message": "تم إنتاج تقرير المنتجات بنجاح",
            "report_type": "products",
            "download_url": report_url,
            "generated_at": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في إنتاج تقرير المنتجات: {str(e)}")

@router.get("/products/top-selling", response_model=Dict[str, Any])
async def get_top_selling_products(
    limit: int = Query(10, ge=1, le=50, description="عدد المنتجات"),
    period: str = Query("30d", description="الفترة الزمنية"),
    language: str = Query("ar", description="لغة التقرير"),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """أكثر المنتجات مبيعاً"""
    
    try:
        # تحديد الفترة الزمنية
        if period == '7d':
            start_date = datetime.utcnow() - timedelta(days=7)
        elif period == '30d':
            start_date = datetime.utcnow() - timedelta(days=30)
        elif period == '90d':
            start_date = datetime.utcnow() - timedelta(days=90)
        else:
            start_date = datetime.utcnow() - timedelta(days=30)
        
        # جلب أكثر المنتجات مبيعاً
        top_products_query = db.query(
            OrderItem.product_name,
            func.sum(OrderItem.quantity).label('total_quantity'),
            func.sum(OrderItem.total_price).label('total_revenue'),
            func.count(OrderItem.order_id).label('total_orders')
        ).join(
            Order, OrderItem.order_id == Order.id
        ).filter(
            and_(
                Order.created_at >= start_date,
                Order.status != 'cancelled'
            )
        ).group_by(
            OrderItem.product_name
        ).order_by(
            desc('total_revenue')
        ).limit(limit)
        
        top_products = []
        for product in top_products_query.all():
            product_data = {
                'name': product.product_name,
                'total_quantity': product.total_quantity,
                'total_revenue': float(product.total_revenue or 0),
                'total_orders': product.total_orders,
                'average_price': float(product.total_revenue / product.total_quantity) if product.total_quantity > 0 else 0
            }
            top_products.append(product_data)
        
        # إحصائيات إضافية
        total_revenue = sum(p['total_revenue'] for p in top_products)
        total_quantity = sum(p['total_quantity'] for p in top_products)
        
        return {
            "success": True,
            "period": period,
            "date_from": start_date.isoformat(),
            "date_to": datetime.utcnow().isoformat(),
            "top_products": top_products,
            "summary": {
                "total_products": len(top_products),
                "total_revenue": total_revenue,
                "total_quantity": total_quantity,
                "average_product_value": total_revenue / len(top_products) if top_products else 0
            },
            "generated_at": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في جلب أكثر المنتجات مبيعاً: {str(e)}")

# ==================== تقرير شامل مخصص ====================

@router.post("/custom", response_model=Dict[str, Any])
async def generate_custom_report(
    report_config: Dict[str, Any],
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """إنتاج تقرير مخصص"""
    
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="مطلوب صلاحيات الأدمن")
    
    try:
        # التحقق من صحة الإعدادات
        required_fields = ['report_type', 'language', 'format_type']
        for field in required_fields:
            if field not in report_config:
                raise HTTPException(status_code=400, detail=f"الحقل {field} مطلوب")
        
        # تحويل التواريخ
        date_from = None
        date_to = None
        
        if report_config.get('date_from'):
            date_from = datetime.strptime(report_config['date_from'], '%Y-%m-%d')
        if report_config.get('date_to'):
            date_to = datetime.strptime(report_config['date_to'], '%Y-%m-%d')
        
        # إنشاء إعدادات التقرير
        config = ReportConfig(
            report_type=report_config['report_type'],
            language=report_config['language'],
            date_from=date_from,
            date_to=date_to,
            region_filter=report_config.get('region'),
            currency_filter=report_config.get('currency'),
            order_type_filter=report_config.get('order_type'),
            include_details=report_config.get('include_details', True),
            format_type=report_config['format_type']
        )
        
        # إنتاج التقرير
        report_service = get_report_service(db)
        report_path = await report_service.generate_comprehensive_report(config)
        report_url = report_service.get_report_url(report_path)
        
        return {
            "success": True,
            "message": "تم إنتاج التقرير المخصص بنجاح",
            "report_config": report_config,
            "download_url": report_url,
            "generated_at": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في إنتاج التقرير المخصص: {str(e)}")

# ==================== قوالب التقارير ====================

@router.get("/templates", response_model=Dict[str, Any])
async def get_report_templates(
    language: str = Query("ar", description="لغة القوالب"),
    current_user: User = Depends(get_current_active_user)
):
    """الحصول على قوالب التقارير المتاحة"""
    
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="مطلوب صلاحيات الأدمن")
    
    templates = {
        "ar": {
            "sales": {
                "name": "تقرير المبيعات الشامل",
                "description": "تحليل مفصل للمبيعات والإيرادات مع الرسوم البيانية",
                "sections": ["الملخص التنفيذي", "المبيعات اليومية", "تحليل المناطق", "أفضل المنتجات"],
                "format_options": ["pdf", "excel", "csv", "json"]
            },
            "orders": {
                "name": "تقرير الطلبات",
                "description": "تحليل شامل للطلبات وحالاتها",
                "sections": ["إحصائيات الطلبات", "تحليل الحالة", "أنواع الطلبات"],
                "format_options": ["pdf", "excel", "csv"]
            },
            "regions": {
                "name": "تقرير المناطق الجغرافية",
                "description": "تحليل الأداء حسب المنطقة الجغرافية",
                "sections": ["أداء المناطق", "إحصائيات العملات", "تحليل الشحن"],
                "format_options": ["pdf", "excel"]
            },
            "products": {
                "name": "تقرير المنتجات",
                "description": "تحليل أداء المنتجات والمخزون",
                "sections": ["أكثر المنتجات مبيعاً", "تحليل الفئات", "إدارة المخزون"],
                "format_options": ["pdf", "excel", "csv"]
            },
            "customers": {
                "name": "تقرير العملاء",
                "description": "تحليل العملاء وقيمتهم مدى الحياة",
                "sections": ["عملاء جدد", "عملاء عائدين", "قيمة العميل"],
                "format_options": ["pdf", "excel"]
            }
        },
        "en": {
            "sales": {
                "name": "Comprehensive Sales Report",
                "description": "Detailed sales and revenue analysis with charts",
                "sections": ["Executive Summary", "Daily Sales", "Regional Analysis", "Top Products"],
                "format_options": ["pdf", "excel", "csv", "json"]
            },
            "orders": {
                "name": "Orders Report",
                "description": "Comprehensive orders and status analysis",
                "sections": ["Order Statistics", "Status Analysis", "Order Types"],
                "format_options": ["pdf", "excel", "csv"]
            },
            "regions": {
                "name": "Regional Performance Report",
                "description": "Performance analysis by geographical region",
                "sections": ["Regional Performance", "Currency Statistics", "Shipping Analysis"],
                "format_options": ["pdf", "excel"]
            },
            "products": {
                "name": "Products Report",
                "description": "Product performance and inventory analysis",
                "sections": ["Top Selling Products", "Category Analysis", "Inventory Management"],
                "format_options": ["pdf", "excel", "csv"]
            },
            "customers": {
                "name": "Customers Report",
                "description": "Customer analysis and lifetime value",
                "sections": ["New Customers", "Returning Customers", "Customer Value"],
                "format_options": ["pdf", "excel"]
            }
        }
    }
    
    return {
        "success": True,
        "templates": templates.get(language, templates["ar"]),
        "supported_languages": ["ar", "en"],
        "generated_at": datetime.utcnow().isoformat()
    }

@router.get("/supported-formats", response_model=Dict[str, Any])
async def get_supported_formats(
    current_user: User = Depends(get_current_active_user)
):
    """الحصول على الصيغ المدعومة"""
    
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="مطلوب صلاحيات الأدمن")
    
    formats = {
        "pdf": {
            "name": "PDF",
            "description": "تقرير PDF قابل للطباعة مع تنسيق احترافي",
            "suitable_for": ["presentations", "printing", "sharing"],
            "features": ["charts", "tables", "custom formatting"]
        },
        "excel": {
            "name": "Excel",
            "description": "ملف Excel للتحليل المتقدم",
            "suitable_for": ["data analysis", "further processing"],
            "features": ["multiple sheets", "formulas", "pivot tables"]
        },
        "csv": {
            "name": "CSV",
            "description": "ملف CSV للاستيراد في أنظمة أخرى",
            "suitable_for": ["data import", "system integration"],
            "features": ["simple format", "wide compatibility"]
        },
        "json": {
            "name": "JSON",
            "description": "ملف JSON للربط مع تطبيقات أخرى",
            "suitable_for": ["api integration", "web applications"],
            "features": ["structured data", "api ready"]
        }
    }
    
    return {
        "success": True,
        "formats": formats,
        "default_format": "pdf",
        "generated_at": datetime.utcnow().isoformat()
    }