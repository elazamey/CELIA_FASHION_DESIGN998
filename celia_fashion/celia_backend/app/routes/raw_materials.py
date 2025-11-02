"""
API routes لإدارة الخامات والإنتاج المخصص
يدير الخامات وأوامر الإنتاج المخصص والوصفات
"""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import logging

from ..database import get_db
from ..models.raw_materials import (
    RawMaterial, RawMaterialStock, RawMaterialMovement, ProductionOrder,
    ProductionOrderMaterial, MaterialRecipe, RecipeMaterial,
    MaterialCategory, MaterialUnit, StorageCondition
)
from ..models.warehouse import Warehouse
from ..models import User
from ..schemas.raw_materials import *
from ..middleware.admin_auth import get_current_admin_user

router = APIRouter(prefix="/raw-materials", tags=["raw-materials"])
logger = logging.getLogger(__name__)

# === إدارة الخامات الأساسية ===

@router.get("/materials", response_model=Dict[str, Any])
async def get_raw_materials(
    search: Optional[str] = Query(None, description="بحث في أسماء الخامات"),
    category: Optional[MaterialCategory] = Query(None, description="تصفية حسب الفئة"),
    subcategory: Optional[str] = Query(None, description="تصفية حسب الفئة الفرعية"),
    quality_grade: Optional[str] = Query(None, description="تصفية حسب درجة الجودة"),
    color: Optional[str] = Query(None, description="تصفية حسب اللون"),
    supplier: Optional[str] = Query(None, description="تصفية حسب المزود"),
    has_expiry_date: Optional[bool] = Query(None, description="تصفية حسب انتهاء الصلاحية"),
    is_active: bool = Query(True, description="عرض الخامات النشطة فقط"),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """الحصول على قائمة الخامات"""
    try:
        query = db.query(RawMaterial).options(
            RawMaterial.warehouse_stock,
            RawMaterial.replacement_material
        )
        
        # تطبيق الفلاتر
        if search:
            query = query.filter(
                or_(
                    RawMaterial.name.contains(search),
                    RawMaterial.name_ar.contains(search),
                    RawMaterial.code.contains(search)
                )
            )
        
        if category:
            query = query.filter(RawMaterial.category == category)
        
        if subcategory:
            query = query.filter(RawMaterial.subcategory == subcategory)
        
        if quality_grade:
            query = query.filter(RawMaterial.quality_grade == quality_grade)
        
        if color:
            query = query.filter(RawMaterial.color == color)
        
        if supplier:
            query = query.filter(RawMaterial.primary_supplier.contains(supplier))
        
        if has_expiry_date is not None:
            query = query.filter(RawMaterial.has_expiry_date == has_expiry_date)
        
        query = query.filter(RawMaterial.is_active == is_active)
        
        # ترتيب
        query = query.order_by(RawMaterial.name)
        
        # عد النتائج
        total = query.count()
        
        # تطبيق التصفح
        offset = (page - 1) * per_page
        materials = query.offset(offset).limit(per_page).all()
        
        result = []
        for material in materials:
            # حساب إجمالي المخزون
            total_stock = sum([stock.quantity for stock in material.warehouse_stock if stock.is_active])
            available_stock = sum([stock.available_quantity for stock in material.warehouse_stock if stock.is_active])
            reserved_stock = sum([stock.reserved_quantity for stock in material.warehouse_stock if stock.is_active])
            
            result.append({
                "id": material.id,
                "name": material.name,
                "name_ar": material.name_ar,
                "code": material.code,
                "category": material.category,
                "subcategory": material.subcategory,
                "quality_grade": material.quality_grade,
                "color": material.color,
                "pattern": material.pattern,
                "finish": material.finish,
                "standard_unit": material.standard_unit,
                "composition": material.composition,
                "specifications": {
                    "weight": material.weight,
                    "thickness": material.thickness,
                    "width": material.width,
                    "length": material.length
                },
                "supplier_info": {
                    "primary_supplier": material.primary_supplier,
                    "supplier_code": material.supplier_code,
                    "last_purchase_price": material.last_purchase_price,
                    "average_lead_time_days": material.average_lead_time_days
                },
                "storage_info": {
                    "storage_condition": material.storage_condition,
                    "temperature_range": {
                        "min": material.min_temp,
                        "max": material.max_temp
                    },
                    "humidity_range": {
                        "min": material.min_humidity,
                        "max": material.max_humidity
                    }
                },
                "expiry_info": {
                    "has_expiry_date": material.has_expiry_date,
                    "shelf_life_days": material.shelf_life_days,
                    "expiration_tracking": material.expiration_tracking
                },
                "safety_info": {
                    "safety_notes": material.safety_notes,
                    "handling_instructions": material.handling_instructions,
                    "flammable": material.flammable,
                    "toxic": material.toxic
                },
                "stock_summary": {
                    "total_quantity": total_stock,
                    "available_quantity": available_stock,
                    "reserved_quantity": reserved_stock,
                    "warehouse_count": len([s for s in material.warehouse_stock if s.is_active])
                },
                "images": material.images,
                "is_active": material.is_active,
                "is_discontinued": material.is_discontinued,
                "replacement_material": {
                    "id": material.replacement_material.id,
                    "name": material.replacement_material.name
                } if material.replacement_material else None,
                "created_at": material.created_at,
                "updated_at": material.updated_at
            })
        
        return {
            "materials": result,
            "total": total,
            "page": page,
            "per_page": per_page,
            "total_pages": (total + per_page - 1) // per_page
        }
        
    except Exception as e:
        logger.error(f"خطأ في الحصول على الخامات: {str(e)}")
        raise HTTPException(status_code=500, detail="خطأ في الخادم")

@router.post("/materials", response_model=Dict[str, Any])
async def create_raw_material(
    material_data: RawMaterialCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """إنشاء خامة جديدة"""
    try:
        # التحقق من عدم وجود الكود مسبقاً
        existing = db.query(RawMaterial).filter(RawMaterial.code == material_data.code).first()
        if existing:
            raise HTTPException(status_code=400, detail="كود الخامة موجود مسبقاً")
        
        # إنشاء الخامة
        material = RawMaterial(**material_data.dict())
        db.add(material)
        db.commit()
        db.refresh(material)
        
        logger.info(f"تم إنشاء خامة جديدة: {material.name} (الكود: {material.code})")
        
        return {
            "id": material.id,
            "name": material.name,
            "code": material.code,
            "message": "تم إنشاء الخامة بنجاح"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"خطأ في إنشاء الخامة: {str(e)}")
        raise HTTPException(status_code=500, detail="خطأ في الخادم")

@router.get("/materials/{material_id}", response_model=Dict[str, Any])
async def get_raw_material_details(
    material_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """الحصول على تفاصيل خامة محددة"""
    try:
        material = db.query(RawMaterial).options(
            RawMaterial.warehouse_stock.joinedload(WarehouseStock.warehouse),
            RawMaterial.replacement_material,
            RawMaterial.production_orders
        ).filter(RawMaterial.id == material_id).first()
        
        if not material:
            raise HTTPException(status_code=404, detail="الخامة غير موجودة")
        
        # تجميع إحصائيات المخزون
        warehouse_stocks = [stock for stock in material.warehouse_stock if stock.is_active]
        
        total_quantity = sum([stock.quantity for stock in warehouse_stocks])
        available_quantity = sum([stock.available_quantity for stock in warehouse_stocks])
        reserved_quantity = sum([stock.reserved_quantity for stock in warehouse_stocks])
        
        # تحليل المخزون حسب المستودع
        warehouse_distribution = []
        for stock in warehouse_stocks:
            days_until_expiry = None
            if stock.expiry_date:
                days_until_expiry = (stock.expiry_date - datetime.utcnow()).days
            
            warehouse_distribution.append({
                "warehouse": {
                    "id": stock.warehouse.id,
                    "name": stock.warehouse.name,
                    "code": stock.warehouse.code
                },
                "quantity": stock.quantity,
                "available_quantity": stock.available_quantity,
                "reserved_quantity": stock.reserved_quantity,
                "batch_number": stock.batch_number,
                "cost_per_unit": stock.cost_per_unit,
                "received_date": stock.received_date,
                "expiry_date": stock.expiry_date,
                "days_until_expiry": days_until_expiry,
                "quality_check_passed": stock.quality_check_passed,
                "last_updated": stock.last_updated
            })
        
        # تحليل الحركات الحديثة
        recent_movements = db.query(RawMaterialMovement).filter(
            RawMaterialMovement.material_id == material_id
        ).order_by(RawMaterialMovement.created_at.desc()).limit(10).all()
        
        movements_summary = []
        for movement in recent_movements:
            movements_summary.append({
                "type": movement.movement_type,
                "quantity_change": movement.quantity_change,
                "quantity_after": movement.quantity_after,
                "reason": movement.reason,
                "reference_type": movement.reference_type,
                "reference_number": movement.reference_number,
                "created_at": movement.created_at
            })
        
        return {
            "material": {
                "id": material.id,
                "name": material.name,
                "name_ar": material.name_ar,
                "code": material.code,
                "category": material.category,
                "subcategory": material.subcategory,
                "standard_unit": material.standard_unit,
                "composition": material.composition,
                "quality_grade": material.quality_grade,
                "color": material.color,
                "pattern": material.pattern,
                "finish": material.finish,
                "specifications": {
                    "weight": material.weight,
                    "thickness": material.thickness,
                    "width": material.width,
                    "length": material.length
                },
                "supplier_info": {
                    "primary_supplier": material.primary_supplier,
                    "supplier_code": material.supplier_code,
                    "last_purchase_price": material.last_purchase_price,
                    "average_lead_time_days": material.average_lead_time_days
                },
                "storage_info": {
                    "storage_condition": material.storage_condition,
                    "temperature_range": {"min": material.min_temp, "max": material.max_temp},
                    "humidity_range": {"min": material.min_humidity, "max": material.max_humidity}
                },
                "expiry_info": {
                    "has_expiry_date": material.has_expiry_date,
                    "shelf_life_days": material.shelf_life_days,
                    "expiration_tracking": material.expiration_tracking
                },
                "safety_info": {
                    "safety_notes": material.safety_notes,
                    "handling_instructions": material.handling_instructions,
                    "flammable": material.flammable,
                    "toxic": material.toxic
                },
                "images": material.images,
                "specifications_json": material.specifications
            },
            "stock_summary": {
                "total_quantity": total_quantity,
                "available_quantity": available_quantity,
                "reserved_quantity": reserved_quantity,
                "warehouse_count": len(warehouse_stocks),
                "low_stock": available_quantity <= 0
            },
            "warehouse_distribution": warehouse_distribution,
            "recent_movements": movements_summary,
            "is_active": material.is_active,
            "is_discontinued": material.is_discontinued,
            "created_at": material.created_at,
            "updated_at": material.updated_at
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"خطأ في الحصول على تفاصيل الخامة: {str(e)}")
        raise HTTPException(status_code=500, detail="خطأ في الخادم")

# === إدارة مخزون الخامات ===

@router.get("/stock", response_model=Dict[str, Any])
async def get_raw_materials_stock(
    warehouse_id: Optional[int] = Query(None, description="تصفية حسب المستودع"),
    material_id: Optional[int] = Query(None, description="تصفية حسب الخامة"),
    category: Optional[MaterialCategory] = Query(None, description="تصفية حسب الفئة"),
    stock_status: Optional[str] = Query(None, description="حالة المخزون"),
    has_expiry_date: Optional[bool] = Query(None, description="تصفية حسب انتهاء الصلاحية"),
    quality_check_passed: Optional[bool] = Query(None, description="تصفية حسب فحص الجودة"),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """الحصول على مخزون الخامات"""
    try:
        query = db.query(RawMaterialStock).options(
            RawMaterialStock.material,
            RawMaterialStock.warehouse
        ).filter(RawMaterialStock.is_active == True)
        
        # تطبيق الفلاتر
        if warehouse_id:
            query = query.filter(RawMaterialStock.warehouse_id == warehouse_id)
        
        if material_id:
            query = query.filter(RawMaterialStock.material_id == material_id)
        
        if has_expiry_date is not None:
            query = query.join(RawMaterial).filter(RawMaterial.has_expiry_date == has_expiry_date)
        
        if quality_check_passed is not None:
            query = query.filter(RawMaterialStock.quality_check_passed == quality_check_passed)
        
        if category:
            query = query.join(RawMaterial).filter(RawMaterial.category == category)
        
        query = query.order_by(RawMaterial.name, RawMaterialStock.received_date.desc())
        
        # عد النتائج
        total = query.count()
        
        # تطبيق التصفح
        offset = (page - 1) * per_page
        stock_items = query.offset(offset).limit(per_page).all()
        
        result = []
        for stock in stock_items:
            # تحديد حالة المخزون
            status = "normal"
            days_until_expiry = None
            
            if stock.expiry_date:
                days_until_expiry = (stock.expiry_date - datetime.utcnow()).days
                if days_until_expiry <= 0:
                    status = "expired"
                elif days_until_expiry <= 7:
                    status = "expiring_soon"
            
            if stock.quantity <= 0:
                status = "out_of_stock"
            elif stock.available_quantity <= stock.quantity * 0.1:
                status = "low_stock"
            
            # تطبيق فلتر حالة المخزون
            if stock_status and status != stock_status:
                continue
            
            result.append({
                "id": stock.id,
                "warehouse": {
                    "id": stock.warehouse.id,
                    "name": stock.warehouse.name,
                    "code": stock.warehouse.code
                },
                "material": {
                    "id": stock.material.id,
                    "name": stock.material.name,
                    "name_ar": stock.material.name_ar,
                    "code": stock.material.code,
                    "category": stock.material.category,
                    "color": stock.material.color,
                    "quality_grade": stock.material.quality_grade
                },
                "quantity": stock.quantity,
                "reserved_quantity": stock.reserved_quantity,
                "available_quantity": stock.available_quantity,
                "batch_number": stock.batch_number,
                "purchase_order_number": stock.purchase_order_number,
                "cost_per_unit": stock.cost_per_unit,
                "total_value": stock.total_value,
                "received_date": stock.received_date,
                "expiry_date": stock.expiry_date,
                "days_until_expiry": days_until_expiry,
                "quality_info": {
                    "quality_check_passed": stock.quality_check_passed,
                    "quality_inspection_date": stock.quality_inspection_date,
                    "quality_notes": stock.quality_notes
                },
                "stock_status": status,
                "last_updated": stock.last_updated
            })
        
        return {
            "stock_items": result,
            "total": total,
            "page": page,
            "per_page": per_page,
            "total_pages": (total + per_page - 1) // per_page
        }
        
    except Exception as e:
        logger.error(f"خطأ في الحصول على مخزون الخامات: {str(e)}")
        raise HTTPException(status_code=500, detail="خطأ في الخادم")

# === إدارة أوامر الإنتاج المخصص ===

@router.get("/production-orders", response_model=Dict[str, Any])
async def get_production_orders(
    status: Optional[str] = Query(None, description="تصفية حسب الحالة"),
    customer_name: Optional[str] = Query(None, description="البحث باسم العميل"),
    product_category: Optional[str] = Query(None, description="تصفية حسب فئة المنتج"),
    created_by: Optional[int] = Query(None, description="تصفية حسب منشئ الطلب"),
    assigned_to: Optional[int] = Query(None, description="تصفية حسب المكلف"),
    date_from: Optional[datetime] = Query(None, description="من تاريخ"),
    date_to: Optional[datetime] = Query(None, description="إلى تاريخ"),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """الحصول على أوامر الإنتاج المخصص"""
    try:
        query = db.query(ProductionOrder).options(
            ProductionOrder.creator,
            ProductionOrder.assignee,
            ProductionOrder.materials
        )
        
        # تطبيق الفلاتر
        if status:
            query = query.filter(ProductionOrder.status == status)
        
        if customer_name:
            query = query.filter(ProductionOrder.customer_name.contains(customer_name))
        
        if product_category:
            query = query.filter(ProductionOrder.product_category == product_category)
        
        if created_by:
            query = query.filter(ProductionOrder.created_by == created_by)
        
        if assigned_to:
            query = query.filter(ProductionOrder.assigned_to == assigned_to)
        
        if date_from:
            query = query.filter(ProductionOrder.order_date >= date_from)
        
        if date_to:
            query = query.filter(ProductionOrder.order_date <= date_to)
        
        query = query.order_by(ProductionOrder.created_at.desc())
        
        # عد النتائج
        total = query.count()
        
        # تطبيق التصفح
        offset = (page - 1) * per_page
        orders = query.offset(offset).limit(per_page).all()
        
        result = []
        for order in orders:
            # حساب إحصائيات المواد
            materials_used = sum([m.quantity_used or 0 for m in order.materials])
            total_cost_estimate = sum([
                m.quantity_required * (m.material.last_purchase_price or 0)
                for m in order.materials
            ])
            
            # حساب هامش الربح
            profit_margin = ((order.total_price - total_cost_estimate) / order.total_price * 100) if order.total_price > 0 else 0
            
            result.append({
                "id": order.id,
                "order_number": order.order_number,
                "status": order.status,
                "customer": {
                    "name": order.customer_name,
                    "phone": order.customer_phone,
                    "email": order.customer_email
                },
                "product": {
                    "name": order.product_name,
                    "description": order.product_description,
                    "category": order.product_category,
                    "quantity": order.quantity
                },
                "design": {
                    "design_file_url": order.design_file_url,
                    "color_preference": order.color_preference,
                    "size_specifications": order.size_specifications
                },
                "financial": {
                    "unit_price": order.unit_price,
                    "total_price": order.total_price,
                    "currency": order.currency,
                    "estimated_material_cost": round(total_cost_estimate, 2),
                    "profit_margin": round(profit_margin, 2)
                },
                "timeline": {
                    "order_date": order.order_date,
                    "start_date": order.start_date,
                    "estimated_completion_date": order.estimated_completion_date,
                    "actual_completion_date": order.actual_completion_date,
                    "delivery_date": order.delivery_date
                },
                "assignees": {
                    "created_by": {
                        "id": order.creator.id,
                        "name": order.creator.name
                    } if order.creator else None,
                    "assigned_to": {
                        "id": order.assignee.id,
                        "name": order.assignee.name
                    } if order.assignee else None
                },
                "materials_summary": {
                    "total_materials": len(order.materials),
                    "total_quantity_used": materials_used
                },
                "notes": {
                    "admin_notes": order.admin_notes,
                    "customer_notes": order.customer_notes
                },
                "created_at": order.created_at,
                "updated_at": order.updated_at
            })
        
        return {
            "orders": result,
            "total": total,
            "page": page,
            "per_page": per_page,
            "total_pages": (total + per_page - 1) // per_page
        }
        
    except Exception as e:
        logger.error(f"خطأ في الحصول على أوامر الإنتاج: {str(e)}")
        raise HTTPException(status_code=500, detail="خطأ في الخادم")

@router.post("/production-orders", response_model=Dict[str, Any])
async def create_production_order(
    order_data: ProductionOrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """إنشاء أمر إنتاج مخصص جديد"""
    try:
        # إنشاء رقم الطلب
        order_count = db.query(ProductionOrder).count()
        order_number = f"PO-{datetime.now().strftime('%Y%m%d')}-{order_count + 1:04d}"
        
        # إنشاء الطلب
        order = ProductionOrder(
            order_number=order_number,
            created_by=current_user.id,
            **order_data.dict()
        )
        
        db.add(order)
        db.flush()  # للحصول على ID
        
        logger.info(f"تم إنشاء أمر إنتاج جديد: {order.order_number}")
        
        return {
            "id": order.id,
            "order_number": order.order_number,
            "status": order.status,
            "message": "تم إنشاء أمر الإنتاج بنجاح"
        }
        
    except Exception as e:
        db.rollback()
        logger.error(f"خطأ في إنشاء أمر الإنتاج: {str(e)}")
        raise HTTPException(status_code=500, detail="خطأ في الخادم")

# === التحليلات والتقارير ===

@router.get("/analytics/summary")
async def get_raw_materials_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """الحصول على تحليلات شاملة للخامات"""
    try:
        # إحصائيات الخامات
        total_materials = db.query(RawMaterial).filter(RawMaterial.is_active == True).count()
        total_categories = db.query(RawMaterial.category).filter(
            RawMaterial.is_active == True
        ).distinct().count()
        
        # إحصائيات المخزون
        stock_items = db.query(RawMaterialStock).filter(RawMaterialStock.is_active == True).all()
        
        total_stock_value = sum([
            item.quantity * (item.cost_per_unit or 0) 
            for item in stock_items
        ])
        
        # تحليل المخزون المنخفض
        low_stock_materials = 0
        expired_materials = 0
        expiring_soon_materials = 0
        
        material_stock_dict = {}
        for item in stock_items:
            material_id = item.material_id
            if material_id not in material_stock_dict:
                material_stock_dict[material_id] = {
                    "total_quantity": 0,
                    "available_quantity": 0,
                    "expiring_items": 0,
                    "expired_items": 0
                }
            
            material_stock_dict[material_id]["total_quantity"] += item.quantity
            material_stock_dict[material_id]["available_quantity"] += item.available_quantity
            
            if item.expiry_date:
                days_until_expiry = (item.expiry_date - datetime.utcnow()).days
                if days_until_expiry <= 0:
                    material_stock_dict[material_id]["expired_items"] += 1
                elif days_until_expiry <= 7:
                    material_stock_dict[material_id]["expiring_items"] += 1
        
        for material_id, stock_info in material_stock_dict.items():
            if stock_info["available_quantity"] <= 10:  # حد أدنى للمخزون
                low_stock_materials += 1
            if stock_info["expired_items"] > 0:
                expired_materials += 1
            if stock_info["expiring_items"] > 0:
                expiring_soon_materials += 1
        
        # تحليل الطلبات النشطة
        active_orders = db.query(ProductionOrder).filter(
            ProductionOrder.status.in_(["pending", "approved", "in_production"])
        ).count()
        
        # تحليل الحركات
        last_30_days = datetime.utcnow() - timedelta(days=30)
        recent_movements = db.query(RawMaterialMovement).filter(
            RawMaterialMovement.created_at >= last_30_days
        ).all()
        
        movements_by_type = {}
        for movement in recent_movements:
            mov_type = movement.movement_type
            movements_by_type[mov_type] = movements_by_type.get(mov_type, 0) + 1
        
        # تحليل المزودين
        top_suppliers = db.query(
            RawMaterial.primary_supplier,
            func.count(RawMaterial.id).label('material_count')
        ).filter(
            RawMaterial.is_active == True,
            RawMaterial.primary_supplier.isnot(None)
        ).group_by(RawMaterial.primary_supplier).order_by(
            func.count(RawMaterial.id).desc()
        ).limit(5).all()
        
        # تحليل الفئات
        category_distribution = db.query(
            RawMaterial.category,
            func.count(RawMaterial.id).label('count')
        ).filter(RawMaterial.is_active == True).group_by(RawMaterial.category).all()
        
        return {
            "overview": {
                "total_materials": total_materials,
                "total_categories": total_categories,
                "active_orders": active_orders,
                "total_stock_value": round(total_stock_value, 2)
            },
            "stock_health": {
                "low_stock_materials": low_stock_materials,
                "expired_materials": expired_materials,
                "expiring_soon_materials": expiring_soon_materials,
                "healthy_stock_ratio": round((total_materials - low_stock_materials - expired_materials) / total_materials * 100, 2) if total_materials > 0 else 0
            },
            "movement_analysis": {
                "recent_movements": len(recent_movements),
                "movements_by_type": movements_by_type
            },
            "supplier_analysis": {
                "top_suppliers": [
                    {
                        "name": supplier[0],
                        "material_count": supplier[1]
                    }
                    for supplier in top_suppliers
                ]
            },
            "category_analysis": {
                "distribution": [
                    {
                        "category": category[0].value if hasattr(category[0], 'value') else str(category[0]),
                        "count": category[1]
                    }
                    for category in category_distribution
                ]
            }
        }
        
    except Exception as e:
        logger.error(f"خطأ في تحليل الخامات: {str(e)}")
        raise HTTPException(status_code=500, detail="خطأ في الخادم")