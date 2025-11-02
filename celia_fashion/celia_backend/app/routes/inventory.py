"""
API routes لإدارة المخزون متعدد المستودعات
يدير المستودعات والمناطق وحركة المخزون والتقارير
"""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import logging

from ..database import get_db
from ..models.warehouse import Region, Warehouse, WarehouseStock, StockTransfer, StockTransferItem, WarehouseAlert
from ..models.inventory import StockMovement, StockAlert, InventoryCount, StockLevel, InventoryForecast
from ..models import Product, User
from ..services.inventory_service import InventoryService
from ..schemas.inventory import *
from ..middleware.admin_auth import get_current_admin_user

router = APIRouter(prefix="/inventory", tags=["inventory"])
logger = logging.getLogger(__name__)

# === إدارة المستودعات والمناطق ===

@router.get("/regions", response_model=List[Dict[str, Any]])
async def get_regions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """الحصول على قائمة المناطق"""
    try:
        regions = db.query(Region).filter(Region.is_active == True).all()
        
        result = []
        for region in regions:
            # حساب عدد المستودعات
            warehouses_count = db.query(Warehouse).filter(
                Warehouse.region_id == region.id,
                Warehouse.is_active == True
            ).count()
            
            result.append({
                "id": region.id,
                "name": region.name,
                "name_ar": region.name_ar,
                "code": region.code,
                "region_type": region.region_type,
                "country": region.country,
                "city": region.city,
                "currency": region.currency,
                "warehouses_count": warehouses_count,
                "is_active": region.is_active,
                "created_at": region.created_at
            })
        
        return result
        
    except Exception as e:
        logger.error(f"خطأ في الحصول على المناطق: {str(e)}")
        raise HTTPException(status_code=500, detail="خطأ في الخادم")

@router.get("/warehouses", response_model=List[Dict[str, Any]])
async def get_warehouses(
    region_id: Optional[int] = Query(None, description="تصفية حسب المنطقة"),
    warehouse_type: Optional[str] = Query(None, description="تصفية حسب نوع المستودع"),
    status: Optional[str] = Query(None, description="تصفية حسب الحالة"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """الحصول على قائمة المستودعات"""
    try:
        query = db.query(Warehouse).options(
            Warehouse.region
        )
        
        if region_id:
            query = query.filter(Warehouse.region_id == region_id)
        
        if warehouse_type:
            query = query.filter(Warehouse.warehouse_type == warehouse_type)
        
        if status:
            query = query.filter(Warehouse.status == status)
        
        query = query.filter(Warehouse.is_active == True)
        
        warehouses = query.all()
        
        result = []
        for warehouse in warehouses:
            # حساب إحصائيات المخزون
            stock_items = db.query(WarehouseStock).filter(
                WarehouseStock.warehouse_id == warehouse.id,
                WarehouseStock.is_active == True
            ).all()
            
            total_products = len(stock_items)
            total_quantity = sum([item.quantity for item in stock_items])
            
            result.append({
                "id": warehouse.id,
                "name": warehouse.name,
                "code": warehouse.code,
                "warehouse_type": warehouse.warehouse_type,
                "status": warehouse.status,
                "region": {
                    "id": warehouse.region.id,
                    "name": warehouse.region.name,
                    "name_ar": warehouse.region.name_ar,
                    "country": warehouse.region.country
                },
                "address": warehouse.address,
                "latitude": warehouse.latitude,
                "longitude": warehouse.longitude,
                "manager_name": warehouse.manager_name,
                "manager_phone": warehouse.manager_phone,
                "storage_capacity": warehouse.storage_capacity,
                "current_utilization": warehouse.current_utilization,
                "total_products": total_products,
                "total_quantity": total_quantity,
                "is_active": warehouse.is_active,
                "created_at": warehouse.created_at
            })
        
        return result
        
    except Exception as e:
        logger.error(f"خطأ في الحصول على المستودعات: {str(e)}")
        raise HTTPException(status_code=500, detail="خطأ في الخادم")

@router.get("/warehouses/{warehouse_id}/stock", response_model=List[Dict[str, Any]])
async def get_warehouse_stock(
    warehouse_id: int,
    search: Optional[str] = Query(None, description="بحث في المنتجات"),
    category_id: Optional[int] = Query(None, description="تصفية حسب الفئة"),
    stock_status: Optional[str] = Query(None, description="حالة المخزون"),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """الحصول على مخزون مستودع محدد"""
    try:
        # التحقق من وجود المستودع
        warehouse = db.query(Warehouse).filter(
            Warehouse.id == warehouse_id,
            Warehouse.is_active == True
        ).first()
        
        if not warehouse:
            raise HTTPException(status_code=404, detail="المستودع غير موجود")
        
        # بناء الاستعلام
        query = db.query(WarehouseStock).options(
            WarehouseStock.product,
            WarehouseStock.warehouse
        ).filter(
            WarehouseStock.warehouse_id == warehouse_id,
            WarehouseStock.is_active == True
        )
        
        # تطبيق الفلاتر
        if search:
            query = query.join(Product).filter(
                Product.name.contains(search) |
                Product.sku.contains(search)
            )
        
        if category_id:
            query = query.join(Product).filter(Product.category_id == category_id)
        
        # عد النتائج
        total = query.count()
        
        # تطبيق التصفح
        offset = (page - 1) * per_page
        stock_items = query.offset(offset).limit(per_page).all()
        
        result = []
        for item in stock_items:
            # الحصول على مستوى المخزون
            stock_level = db.query(StockLevel).filter(
                StockLevel.product_id == item.product_id
            ).first()
            
            # تحديد حالة المخزون
            status = "normal"
            if item.quantity == 0:
                status = "out_of_stock"
            elif stock_level and item.quantity <= stock_level.min_level:
                status = "low_stock"
            elif stock_level and item.quantity >= stock_level.max_level:
                status = "overstock"
            
            # تطبيق فلتر حالة المخزون
            if stock_status and status != stock_status:
                continue
            
            result.append({
                "id": item.id,
                "product_id": item.product_id,
                "product": {
                    "id": item.product.id,
                    "name": item.product.name,
                    "sku": item.product.sku,
                    "price": item.product.price,
                    "category_id": item.product.category_id
                },
                "quantity": item.quantity,
                "reserved_quantity": item.reserved_quantity,
                "available_quantity": item.available_quantity,
                "batch_number": item.batch_number,
                "expiry_date": item.expiry_date,
                "cost_price": item.cost_price,
                "stock_status": status,
                "last_updated": item.last_updated
            })
        
        return {
            "warehouse": {
                "id": warehouse.id,
                "name": warehouse.name,
                "code": warehouse.code
            },
            "items": result,
            "total": total,
            "page": page,
            "per_page": per_page,
            "total_pages": (total + per_page - 1) // per_page
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"خطأ في الحصول على مخزون المستودع: {str(e)}")
        raise HTTPException(status_code=500, detail="خطأ في الخادم")

@router.get("/warehouses/{warehouse_id}/stats")
async def get_warehouse_stats(
    warehouse_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """الحصول على إحصائيات مستودع محدد"""
    try:
        # التحقق من وجود المستودع
        warehouse = db.query(Warehouse).filter(
            Warehouse.id == warehouse_id,
            Warehouse.is_active == True
        ).first()
        
        if not warehouse:
            raise HTTPException(status_code=404, detail="المستودع غير موجود")
        
        # إحصائيات المخزون
        stock_items = db.query(WarehouseStock).filter(
            WarehouseStock.warehouse_id == warehouse_id,
            WarehouseStock.is_active == True
        ).all()
        
        total_products = len(stock_items)
        total_quantity = sum([item.quantity for item in stock_items])
        
        # حساب حالة المخزون
        low_stock = 0
        out_of_stock = 0
        overstock = 0
        
        for item in stock_items:
            stock_level = db.query(StockLevel).filter(
                StockLevel.product_id == item.product_id
            ).first()
            
            if item.quantity == 0:
                out_of_stock += 1
            elif stock_level and item.quantity <= stock_level.min_level:
                low_stock += 1
            elif stock_level and item.quantity >= stock_level.max_level:
                overstock += 1
        
        # إحصائيات حركات المخزون
        today = datetime.utcnow().date()
        week_ago = today - timedelta(days=7)
        month_ago = today - timedelta(days=30)
        
        movements_today = db.query(StockMovement).filter(
            StockMovement.warehouse_id == warehouse_id,
            func.date(StockMovement.created_at) == today
        ).count()
        
        movements_week = db.query(StockMovement).filter(
            StockMovement.warehouse_id == warehouse_id,
            StockMovement.created_at >= week_ago
        ).count()
        
        movements_month = db.query(StockMovement).filter(
            StockMovement.warehouse_id == warehouse_id,
            StockMovement.created_at >= month_ago
        ).count()
        
        # التنبيهات النشطة
        alerts_count = db.query(WarehouseAlert).filter(
            WarehouseAlert.warehouse_id == warehouse_id,
            WarehouseAlert.status == "active"
        ).count()
        
        return {
            "warehouse": {
                "id": warehouse.id,
                "name": warehouse.name,
                "code": warehouse.code
            },
            "stock_stats": {
                "total_products": total_products,
                "total_quantity": total_quantity,
                "low_stock_products": low_stock,
                "out_of_stock_products": out_of_stock,
                "overstock_products": overstock
            },
            "movements_stats": {
                "today": movements_today,
                "this_week": movements_week,
                "this_month": movements_month
            },
            "alerts_count": alerts_count
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"خطأ في الحصول على إحصائيات المستودع: {str(e)}")
        raise HTTPException(status_code=500, detail="خطأ في الخادم")

# === نقل المخزون ===

@router.get("/transfers", response_model=List[Dict[str, Any]])
async def get_stock_transfers(
    status: Optional[str] = Query(None),
    source_warehouse_id: Optional[int] = Query(None),
    destination_warehouse_id: Optional[int] = Query(None),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """الحصول على قائمة نقل المخزون"""
    try:
        query = db.query(StockTransfer).options(
            StockTransfer.source_warehouse,
            StockTransfer.destination_warehouse,
            StockTransfer.requester
        )
        
        if status:
            query = query.filter(StockTransfer.status == status)
        
        if source_warehouse_id:
            query = query.filter(StockTransfer.source_warehouse_id == source_warehouse_id)
        
        if destination_warehouse_id:
            query = query.filter(StockTransfer.destination_warehouse_id == destination_warehouse_id)
        
        query = query.order_by(StockTransfer.created_at.desc())
        
        # عد النتائج
        total = query.count()
        
        # تطبيق التصفح
        offset = (page - 1) * per_page
        transfers = query.offset(offset).limit(per_page).all()
        
        result = []
        for transfer in transfers:
            result.append({
                "id": transfer.id,
                "transfer_number": transfer.transfer_number,
                "status": transfer.status,
                "source_warehouse": {
                    "id": transfer.source_warehouse.id,
                    "name": transfer.source_warehouse.name,
                    "code": transfer.source_warehouse.code
                },
                "destination_warehouse": {
                    "id": transfer.destination_warehouse.id,
                    "name": transfer.destination_warehouse.name,
                    "code": transfer.destination_warehouse.code
                },
                "total_items": transfer.total_items,
                "total_quantity": transfer.total_quantity,
                "total_value": transfer.total_value,
                "requested_date": transfer.requested_date,
                "expected_delivery_date": transfer.expected_delivery_date,
                "actual_delivery_date": transfer.actual_delivery_date,
                "reason": transfer.reason,
                "requested_by": {
                    "id": transfer.requester.id,
                    "name": transfer.requester.name
                },
                "created_at": transfer.created_at
            })
        
        return {
            "transfers": result,
            "total": total,
            "page": page,
            "per_page": per_page,
            "total_pages": (total + per_page - 1) // per_page
        }
        
    except Exception as e:
        logger.error(f"خطأ في الحصول على نقل المخزون: {str(e)}")
        raise HTTPException(status_code=500, detail="خطأ في الخادم")

@router.post("/transfers", response_model=Dict[str, Any])
async def create_stock_transfer(
    transfer_data: Dict[str, Any],
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """إنشاء طلب نقل مخزون جديد"""
    try:
        # التحقق من البيانات المطلوبة
        required_fields = ["source_warehouse_id", "destination_warehouse_id", "items"]
        for field in required_fields:
            if field not in transfer_data:
                raise HTTPException(status_code=400, detail=f"الحقل {field} مطلوب")
        
        # التحقق من وجود المستودعات
        source_warehouse = db.query(Warehouse).filter(
            Warehouse.id == transfer_data["source_warehouse_id"],
            Warehouse.is_active == True
        ).first()
        
        destination_warehouse = db.query(Warehouse).filter(
            Warehouse.id == transfer_data["destination_warehouse_id"],
            Warehouse.is_active == True
        ).first()
        
        if not source_warehouse:
            raise HTTPException(status_code=404, detail="المستودع المصدر غير موجود")
        
        if not destination_warehouse:
            raise HTTPException(status_code=404, detail="المستودع الوجهة غير موجود")
        
        if source_warehouse.id == destination_warehouse.id:
            raise HTTPException(status_code=400, detail="المستودع المصدر والوجهة يجب أن يكونا مختلفين")
        
        # إنشاء رقم النقل
        transfer_count = db.query(StockTransfer).count()
        transfer_number = f"TRF-{datetime.now().strftime('%Y%m%d')}-{transfer_count + 1:04d}"
        
        # إنشاء النقل
        transfer = StockTransfer(
            transfer_number=transfer_number,
            source_warehouse_id=transfer_data["source_warehouse_id"],
            destination_warehouse_id=transfer_data["destination_warehouse_id"],
            requested_date=datetime.utcnow(),
            expected_delivery_date=transfer_data.get("expected_delivery_date"),
            reason=transfer_data.get("reason"),
            notes=transfer_data.get("notes"),
            requested_by=current_user.id
        )
        
        db.add(transfer)
        db.flush()  # للحصول على ID
        
        # إضافة العناصر
        total_items = 0
        total_quantity = 0
        
        for item_data in transfer_data["items"]:
            transfer_item = StockTransferItem(
                transfer_id=transfer.id,
                product_id=item_data["product_id"],
                quantity_requested=item_data["quantity"],
                batch_number=item_data.get("batch_number"),
                notes=item_data.get("notes")
            )
            
            # التحقق من توفر الكمية في المستودع المصدر
            warehouse_stock = db.query(WarehouseStock).filter(
                WarehouseStock.warehouse_id == transfer_data["source_warehouse_id"],
                WarehouseStock.product_id == item_data["product_id"],
                WarehouseStock.is_active == True
            ).first()
            
            if not warehouse_stock or warehouse_stock.available_quantity < item_data["quantity"]:
                db.rollback()
                raise HTTPException(
                    status_code=400, 
                    detail=f"الكمية المطلوبة للمنتج {item_data['product_id']} غير متوفرة في المستودع المصدر"
                )
            
            db.add(transfer_item)
            total_items += 1
            total_quantity += item_data["quantity"]
        
        # تحديث إجماليات النقل
        transfer.total_items = total_items
        transfer.total_quantity = total_quantity
        
        db.commit()
        db.refresh(transfer)
        
        logger.info(f"تم إنشاء طلب نقل مخزون: {transfer.transfer_number}")
        
        return {
            "id": transfer.id,
            "transfer_number": transfer.transfer_number,
            "status": transfer.status,
            "message": "تم إنشاء طلب النقل بنجاح"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"خطأ في إنشاء نقل المخزون: {str(e)}")
        raise HTTPException(status_code=500, detail="خطأ في الخادم")

@router.put("/transfers/{transfer_id}/approve")
async def approve_stock_transfer(
    transfer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """اعتماد طلب نقل مخزون"""
    try:
        transfer = db.query(StockTransfer).filter(StockTransfer.id == transfer_id).first()
        
        if not transfer:
            raise HTTPException(status_code=404, detail="طلب النقل غير موجود")
        
        if transfer.status != "pending":
            raise HTTPException(status_code=400, detail="طلب النقل ليس في حالة معلق")
        
        # اعتماد النقل
        transfer.status = "approved"
        transfer.approved_by = current_user.id
        transfer.approved_at = datetime.utcnow()
        
        db.commit()
        
        logger.info(f"تم اعتماد طلب النقل: {transfer.transfer_number}")
        
        return {
            "message": "تم اعتماد طلب النقل بنجاح",
            "transfer_number": transfer.transfer_number
        }
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"خطأ في اعتماد النقل: {str(e)}")
        raise HTTPException(status_code=500, detail="خطأ في الخادم")

# === التقارير والإحصائيات ===

@router.get("/dashboard")
async def get_inventory_dashboard(
    region_id: Optional[int] = Query(None),
    warehouse_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """لوحة تحكم المخزون المتقدم"""
    try:
        # إحصائيات عامة
        total_regions = db.query(Region).filter(Region.is_active == True).count()
        total_warehouses = db.query(Warehouse).filter(
            Warehouse.is_active == True
        ).count()
        
        if region_id:
            total_warehouses = db.query(Warehouse).filter(
                Warehouse.region_id == region_id,
                Warehouse.is_active == True
            ).count()
        
        # إجمالي المنتجات
        products_query = db.query(Product).filter(Product.is_active == True)
        
        if warehouse_id:
            # منتجات مستودع محدد
            warehouse_stock_query = db.query(WarehouseStock.product_id).filter(
                WarehouseStock.warehouse_id == warehouse_id,
                WarehouseStock.is_active == True
            )
            products_query = products_query.filter(Product.id.in_(warehouse_stock_query.subquery()))
        
        total_products = products_query.count()
        
        # إحصائيات المخزون
        stock_stats = {
            "total_products": total_products,
            "low_stock": 0,
            "out_of_stock": 0,
            "overstock": 0,
            "total_quantity": 0
        }
        
        products = products_query.all()
        for product in products:
            if warehouse_id:
                # مخزون مستودع محدد
                warehouse_stock = db.query(WarehouseStock).filter(
                    WarehouseStock.warehouse_id == warehouse_id,
                    WarehouseStock.product_id == product.id,
                    WarehouseStock.is_active == True
                ).first()
                
                if warehouse_stock:
                    quantity = warehouse_stock.quantity
                    stock_level = db.query(StockLevel).filter(
                        StockLevel.product_id == product.id
                    ).first()
                    
                    if quantity == 0:
                        stock_stats["out_of_stock"] += 1
                    elif stock_level and quantity <= stock_level.min_level:
                        stock_stats["low_stock"] += 1
                    elif stock_level and quantity >= stock_level.max_level:
                        stock_stats["overstock"] += 1
                    
                    stock_stats["total_quantity"] += quantity
            else:
                # إجمالي المخزون
                if product.quantity == 0:
                    stock_stats["out_of_stock"] += 1
                else:
                    stock_level = db.query(StockLevel).filter(
                        StockLevel.product_id == product.id
                    ).first()
                    
                    if stock_level:
                        if product.quantity <= stock_level.min_level:
                            stock_stats["low_stock"] += 1
                        elif product.quantity >= stock_level.max_level:
                            stock_stats["overstock"] += 1
                    
                    stock_stats["total_quantity"] += product.quantity
        
        # النقل النشط
        active_transfers = db.query(StockTransfer).filter(
            StockTransfer.status.in_(["pending", "approved", "in_transit"])
        ).count()
        
        # التنبيهات النشطة
        alerts_query = db.query(WarehouseAlert).filter(
            WarehouseAlert.status == "active"
        )
        
        if region_id:
            alerts_query = alerts_query.join(Warehouse).filter(
                Warehouse.region_id == region_id
            )
        
        if warehouse_id:
            alerts_query = alerts_query.filter(
                WarehouseAlert.warehouse_id == warehouse_id
            )
        
        active_alerts = alerts_query.count()
        
        return {
            "summary": {
                "total_regions": total_regions,
                "total_warehouses": total_warehouses,
                "total_products": total_products,
                "active_transfers": active_transfers,
                "active_alerts": active_alerts
            },
            "stock_stats": stock_stats
        }
        
    except Exception as e:
        logger.error(f"خطأ في لوحة التحكم: {str(e)}")
        raise HTTPException(status_code=500, detail="خطأ في الخادم")

@router.get("/alerts", response_model=List[Dict[str, Any]])
async def get_warehouse_alerts(
    priority: Optional[int] = Query(None),
    alert_type: Optional[str] = Query(None),
    warehouse_id: Optional[int] = Query(None),
    region_id: Optional[int] = Query(None),
    only_unread: bool = Query(False),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """الحصول على تنبيهات مخزون المستودعات"""
    try:
        query = db.query(WarehouseAlert).options(
            WarehouseAlert.warehouse,
            WarehouseAlert.product,
            WarehouseAlert.creator,
            WarehouseAlert.acknowledger
        )
        
        # تطبيق الفلاتر
        if priority:
            query = query.filter(WarehouseAlert.priority >= priority)
        
        if alert_type:
            query = query.filter(WarehouseAlert.alert_type == alert_type)
        
        if warehouse_id:
            query = query.filter(WarehouseAlert.warehouse_id == warehouse_id)
        
        if region_id:
            query = query.join(Warehouse).filter(Warehouse.region_id == region_id)
        
        if only_unread:
            query = query.filter(WarehouseAlert.is_read == False)
        
        query = query.filter(WarehouseAlert.status == "active")
        query = query.order_by(WarehouseAlert.priority.desc(), WarehouseAlert.created_at.desc())
        
        # عد النتائج
        total = query.count()
        
        # تطبيق التصفح
        offset = (page - 1) * per_page
        alerts = query.offset(offset).limit(per_page).all()
        
        result = []
        for alert in alerts:
            result.append({
                "id": alert.id,
                "warehouse": {
                    "id": alert.warehouse.id,
                    "name": alert.warehouse.name,
                    "code": alert.warehouse.code
                },
                "product": {
                    "id": alert.product.id,
                    "name": alert.product.name,
                    "sku": alert.product.sku
                },
                "alert_type": alert.alert_type,
                "title": alert.title,
                "message": alert.message,
                "current_quantity": alert.current_quantity,
                "threshold_quantity": alert.threshold_quantity,
                "priority": alert.priority,
                "status": alert.status,
                "is_read": alert.is_read,
                "created_at": alert.created_at,
                "acknowledged_at": alert.acknowledged_at
            })
        
        return {
            "alerts": result,
            "total": total,
            "page": page,
            "per_page": per_page,
            "total_pages": (total + per_page - 1) // per_page
        }
        
    except Exception as e:
        logger.error(f"خطأ في الحصول على التنبيهات: {str(e)}")
        raise HTTPException(status_code=500, detail="خطأ في الخادم")

@router.put("/alerts/{alert_id}/acknowledge")
async def acknowledge_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """الاطلاع على تنبيه"""
    try:
        alert = db.query(WarehouseAlert).filter(WarehouseAlert.id == alert_id).first()
        
        if not alert:
            raise HTTPException(status_code=404, detail="التنبيه غير موجود")
        
        alert.status = "acknowledged"
        alert.is_read = True
        alert.acknowledged_by = current_user.id
        alert.acknowledged_at = datetime.utcnow()
        
        db.commit()
        
        return {"message": "تم الاطلاع على التنبيه"}
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"خطأ في الاطلاع على التنبيه: {str(e)}")
        raise HTTPException(status_code=500, detail="خطأ في الخادم")