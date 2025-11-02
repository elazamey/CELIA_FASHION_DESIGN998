"""
خدمات إدارة المخزون
تحتوي على منطق الأعمال والعمليات المعقدة
"""

from sqlalchemy.orm import Session, joinedload
from sqlalchemy import and_, or_, desc, asc, func, text
from typing import List, Optional, Dict, Any, Tuple
from datetime import datetime, timedelta
import logging

from ..models.inventory import (
    StockMovement, StockAlert, InventoryCount, InventoryCountItem,
    StockLevel, InventoryForecast, StockTransaction, StockMovementType,
    StockAlertType, StockAlertStatus, InventoryCountStatus
)
from ..models.warehouse import (
    Region, Warehouse, WarehouseStock, StockTransfer, StockTransferItem,
    WarehouseAlert, RegionType, WarehouseType, WarehouseStatus, StockTransferStatus
)
from ..models import Product, User
from ..schemas.inventory import (
    StockMovementCreate, StockMovementUpdate, StockAlertCreate, StockAlertUpdate,
    InventoryCountCreate, InventoryCountUpdate, StockLevelCreate, StockLevelUpdate,
    InventoryForecastCreate, InventoryForecastUpdate, InventoryFilter
)

logger = logging.getLogger(__name__)

class InventoryService:
    """خدمة إدارة المخزون الرئيسية"""
    
    def __init__(self, db: Session):
        self.db = db
    
    # === إدارة حركات المخزون ===
    
    async def create_stock_movement(
        self, 
        movement_data: StockMovementCreate, 
        user_id: Optional[int] = None
    ) -> StockMovement:
        """إنشاء حركة مخزون جديدة"""
        try:
            # الحصول على المنتج
            product = self.db.query(Product).filter(Product.id == movement_data.product_id).first()
            if not product:
                raise ValueError("المنتج غير موجود")
            
            # حساب الكميات
            quantity_before = product.quantity
            quantity_after = quantity_before + movement_data.quantity_change
            
            # التحقق من عدم كون المخزون سالباً
            if quantity_after < 0:
                raise ValueError("المخزون المتبقي سيكون سالباً - غير مسموح")
            
            # إنشاء حركة المخزون
            movement = StockMovement(
                product_id=movement_data.product_id,
                movement_type=StockMovementType.ADJUSTMENT,  # سيتم تحديده من قبل المستخدم
                quantity_change=movement_data.quantity_change,
                quantity_before=quantity_before,
                quantity_after=quantity_after,
                reference_type=movement_data.reference_type,
                reference_id=movement_data.reference_id,
                reference_number=movement_data.reference_number,
                reason=movement_data.reason,
                notes=movement_data.notes,
                batch_number=movement_data.batch_number,
                location=movement_data.location,
                movement_date=movement_data.movement_date or datetime.utcnow(),
                user_id=user_id
            )
            
            # تحديث كمية المنتج
            product.quantity = quantity_after
            
            # إضافة المعاملة المالية
            await self._create_stock_transaction(
                transaction_type="adjustment",
                product_id=product.id,
                quantity=movement_data.quantity_change,
                unit_cost=product.cost_price,
                reference_type=movement_data.reference_type,
                reference_id=movement_data.reference_id,
                user_id=user_id,
                notes=movement_data.notes
            )
            
            # فحص وتنبيهات المخزون
            await self._check_stock_alerts(product.id)
            
            self.db.add(movement)
            self.db.commit()
            self.db.refresh(movement)
            
            logger.info(f"تم إنشاء حركة مخزون: {movement.id} للمنتج {product.name}")
            return movement
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في إنشاء حركة المخزون: {str(e)}")
            raise
    
    async def get_stock_movements(
        self, 
        product_id: Optional[int] = None,
        movement_type: Optional[str] = None,
        date_from: Optional[datetime] = None,
        date_to: Optional[datetime] = None,
        user_id: Optional[int] = None,
        page: int = 1,
        per_page: int = 20
    ) -> Tuple[List[StockMovement], int]:
        """الحصول على حركات المخزون"""
        query = self.db.query(StockMovement).options(
            joinedload(StockMovement.product),
            joinedload(StockMovement.user)
        )
        
        # تطبيق الفلاتر
        if product_id:
            query = query.filter(StockMovement.product_id == product_id)
        
        if movement_type:
            query = query.filter(StockMovement.movement_type == movement_type)
        
        if date_from:
            query = query.filter(StockMovement.movement_date >= date_from)
        
        if date_to:
            query = query.filter(StockMovement.movement_date <= date_to)
        
        if user_id:
            query = query.filter(StockMovement.user_id == user_id)
        
        # ترتيب حسب التاريخ
        query = query.order_by(desc(StockMovement.created_at))
        
        # عد النتائج
        total = query.count()
        
        # تطبيق التصفح
        offset = (page - 1) * per_page
        movements = query.offset(offset).limit(per_page).all()
        
        return movements, total
    
    # === إدارة التنبيهات ===
    
    async def create_stock_alert(self, alert_data: StockAlertCreate) -> StockAlert:
        """إنشاء تنبيه مخزون"""
        try:
            alert = StockAlert(
                product_id=alert_data.product_id,
                alert_type=StockAlertType(alert_data.alert_type),
                title=alert_data.title,
                message=alert_data.message,
                current_stock=alert_data.current_stock,
                threshold_value=alert_data.threshold_value,
                priority=alert_data.priority,
                auto_resolve=alert_data.auto_resolve,
                expires_at=alert_data.expires_at
            )
            
            self.db.add(alert)
            self.db.commit()
            self.db.refresh(alert)
            
            logger.info(f"تم إنشاء تنبيه مخزون: {alert.id} للمنتج {alert.product_id}")
            return alert
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في إنشاء تنبيه المخزون: {str(e)}")
            raise
    
    async def get_active_alerts(
        self, 
        priority: Optional[int] = None,
        alert_type: Optional[str] = None,
        only_unacknowledged: bool = False
    ) -> List[StockAlert]:
        """الحصول على التنبيهات النشطة"""
        query = self.db.query(StockAlert).options(
            joinedload(StockAlert.product),
            joinedload(StockAlert.creator),
            joinedload(StockAlert.acknowledger)
        ).filter(StockAlert.status == StockAlertStatus.ACTIVE)
        
        if priority:
            query = query.filter(StockAlert.priority >= priority)
        
        if alert_type:
            query = query.filter(StockAlert.alert_type == alert_type)
        
        if only_unacknowledged:
            query = query.filter(StockAlert.acknowledged_at.is_(None))
        
        return query.order_by(desc(StockAlert.priority), desc(StockAlert.created_at)).all()
    
    async def acknowledge_alert(self, alert_id: int, user_id: int) -> StockAlert:
        """الاطلاع على تنبيه"""
        alert = self.db.query(StockAlert).filter(StockAlert.id == alert_id).first()
        if not alert:
            raise ValueError("التنبيه غير موجود")
        
        alert.status = StockAlertStatus.ACKNOWLEDGED
        alert.acknowledged_by = user_id
        alert.acknowledged_at = datetime.utcnow()
        
        self.db.commit()
        self.db.refresh(alert)
        
        return alert
    
    # === إدارة جرد المخزون ===
    
    async def create_inventory_count(self, count_data: InventoryCountCreate, user_id: int) -> InventoryCount:
        """إنشاء جرد مخزون جديد"""
        try:
            # إنشاء رقم الجرد
            count_number = f"INV-{datetime.now().strftime('%Y%m%d')}-{len(self.db.query(InventoryCount).all()) + 1:04d}"
            
            count = InventoryCount(
                count_number=count_number,
                title=count_data.title,
                description=count_data.description,
                count_type=count_data.count_type,
                location=count_data.location,
                planned_date=count_data.planned_date,
                created_by=user_id
            )
            
            self.db.add(count)
            self.db.flush()  # للحصول على ID
            
            # إضافة عناصر الجرد
            for item_data in count_data.items:
                count_item = InventoryCountItem(
                    count_id=count.id,
                    product_id=item_data.product_id,
                    expected_quantity=item_data.expected_quantity,
                    notes=item_data.notes
                )
                self.db.add(count_item)
            
            count.total_products = len(count_data.items)
            
            self.db.commit()
            self.db.refresh(count)
            
            logger.info(f"تم إنشاء جرد مخزون: {count.count_number}")
            return count
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في إنشاء جرد المخزون: {str(e)}")
            raise
    
    async def start_inventory_count(self, count_id: int, user_id: int) -> InventoryCount:
        """بدء جرد مخزون"""
        count = self.db.query(InventoryCount).filter(InventoryCount.id == count_id).first()
        if not count:
            raise ValueError("الجرد غير موجود")
        
        if count.status != InventoryCountStatus.PLANNED:
            raise ValueError("يمكن بدء جرد مخطط فقط")
        
        count.status = InventoryCountStatus.IN_PROGRESS
        count.started_at = datetime.utcnow()
        
        self.db.commit()
        self.db.refresh(count)
        
        return count
    
    async def complete_inventory_count(self, count_id: int, user_id: int) -> InventoryCount:
        """إنهاء جرد مخزون"""
        try:
            count = self.db.query(InventoryCount).filter(InventoryCount.id == count_id).first()
            if not count:
                raise ValueError("الجرد غير موجود")
            
            # تحديث حالة الجرد
            count.status = InventoryCountStatus.COMPLETED
            count.completed_at = datetime.utcnow()
            
            # حساب الإحصائيات
            items = self.db.query(InventoryCountItem).filter(
                InventoryCountItem.count_id == count_id
            ).all()
            
            count.counted_products = len([item for item in items if item.counted_quantity is not None])
            count.products_with_discrepancies = len([
                item for item in items 
                if item.needs_adjustment and item.discrepancy is not None
            ])
            
            # إنشاء حركات تصحيح للمخزون
            for item in items:
                if item.needs_adjustment and item.discrepancy is not None and item.discrepancy != 0:
                    await self.create_stock_movement(
                        StockMovementCreate(
                            product_id=item.product_id,
                            quantity_change=item.discrepancy,
                            reason=f"تصحيح جرد - {count.title}",
                            notes=f"تم تصحيح الكمية بناءً على الجرد رقم {count.count_number}",
                            reference_type="inventory_count",
                            reference_id=count.id,
                            reference_number=count.count_number
                        ),
                        user_id=user_id
                    )
            
            self.db.commit()
            self.db.refresh(count)
            
            logger.info(f"تم إنهاء جرد المخزون: {count.count_number}")
            return count
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في إنهاء جرد المخزون: {str(e)}")
            raise
    
    # === إدارة مستويات المخزون ===
    
    async def get_or_create_stock_level(self, product_id: int) -> StockLevel:
        """الحصول على أو إنشاء مستوى مخزون"""
        stock_level = self.db.query(StockLevel).filter(
            StockLevel.product_id == product_id
        ).first()
        
        if not stock_level:
            # إنشاء مستوى افتراضي
            product = self.db.query(Product).filter(Product.id == product_id).first()
            stock_level = StockLevel(
                product_id=product_id,
                min_level=product.min_stock_level if product else 10,
                max_level=100,  # افتراضي
                reorder_point=20,  # افتراضي
                target_level=50  # افتراضي
            )
            self.db.add(stock_level)
            self.db.commit()
            self.db.refresh(stock_level)
        
        return stock_level
    
    async def update_stock_level(self, product_id: int, level_data: StockLevelUpdate) -> StockLevel:
        """تحديث مستوى مخزون"""
        stock_level = await self.get_or_create_stock_level(product_id)
        
        # تحديث الحقول
        for field, value in level_data.dict(exclude_unset=True).items():
            setattr(stock_level, field, value)
        
        stock_level.updated_at = datetime.utcnow()
        
        self.db.commit()
        self.db.refresh(stock_level)
        
        return stock_level
    
    # === التوقعات والتحليلات ===
    
    async def calculate_forecast(
        self, 
        product_id: int, 
        period: str = "monthly"
    ) -> Dict[str, Any]:
        """حساب توقعات المخزون"""
        # جمع بيانات المبيعات التاريخية
        sales_data = await self._get_historical_sales_data(product_id, days=90)
        
        # حساب المتوسطات
        daily_average = sum([day['quantity'] for day in sales_data]) / len(sales_data) if sales_data else 0
        
        # حساب الاتجاه الموسمي
        seasonal_factor = await self._calculate_seasonal_factor(product_id)
        
        # حساب المخزون الآمن
        safety_stock = daily_average * 7  # أسبوع من المبيعات
        
        # التوقع للفترة القادمة
        if period == "weekly":
            predicted_demand = daily_average * 7
            recommended_stock = predicted_demand + safety_stock
        elif period == "monthly":
            predicted_demand = daily_average * 30
            recommended_stock = predicted_demand + safety_stock
        else:  # quarterly
            predicted_demand = daily_average * 90
            recommended_stock = predicted_demand + safety_stock
        
        return {
            'predicted_demand': predicted_demand,
            'recommended_stock': recommended_stock,
            'safety_stock': safety_stock,
            'daily_average': daily_average,
            'seasonal_factor': seasonal_factor,
            'confidence_level': 75 if sales_data else 50
        }
    
    # === فحص وتنبيهات المخزون ===
    
    async def _check_stock_alerts(self, product_id: int):
        """فحص وتنبيهات المخزون"""
        try:
            product = self.db.query(Product).filter(Product.id == product_id).first()
            stock_level = await self.get_or_create_stock_level(product_id)
            
            current_stock = product.quantity
            
            # فحص نفاد المخزون
            if current_stock == 0 and stock_level.enable_out_of_stock_alert:
                await self._create_out_of_stock_alert(product, current_stock)
            
            # فحص المخزون المنخفض
            elif current_stock <= stock_level.min_level and stock_level.enable_low_stock_alert:
                await self._create_low_stock_alert(product, current_stock, stock_level.min_level)
            
            # فحص زيادة المخزون
            elif current_stock >= stock_level.max_level and stock_level.enable_overstock_alert:
                await self._create_overstock_alert(product, current_stock, stock_level.max_level)
            
        except Exception as e:
            logger.error(f"خطأ في فحص تنبيهات المخزون: {str(e)}")
    
    async def _create_out_of_stock_alert(self, product: Product, current_stock: float):
        """إنشاء تنبيه نفاد المخزون"""
        existing_alert = self.db.query(StockAlert).filter(
            and_(
                StockAlert.product_id == product.id,
                StockAlert.alert_type == StockAlertType.OUT_OF_STOCK,
                StockAlert.status == StockAlertStatus.ACTIVE
            )
        ).first()
        
        if not existing_alert:
            await self.create_stock_alert(StockAlertCreate(
                product_id=product.id,
                alert_type=StockAlertType.OUT_OF_STOCK,
                title=f"نفاد مخزون - {product.name}",
                message=f"نفد مخزون المنتج {product.name} (SKU: {product.sku})",
                current_stock=current_stock,
                threshold_value=0,
                priority=4
            ))
    
    async def _create_low_stock_alert(self, product: Product, current_stock: float, min_level: float):
        """إنشاء تنبيه مخزون منخفض"""
        existing_alert = self.db.query(StockAlert).filter(
            and_(
                StockAlert.product_id == product.id,
                StockAlert.alert_type == StockAlertType.LOW_STOCK,
                StockAlert.status == StockAlertStatus.ACTIVE
            )
        ).first()
        
        if not existing_alert:
            priority = 3 if current_stock <= min_level / 2 else 2
            
            await self.create_stock_alert(StockAlertCreate(
                product_id=product.id,
                alert_type=StockAlertType.LOW_STOCK,
                title=f"مخزون منخفض - {product.name}",
                message=f"مخزون المنتج {product.name} منخفض ({current_stock} قطعة)",
                current_stock=current_stock,
                threshold_value=min_level,
                priority=priority
            ))
    
    async def _create_overstock_alert(self, product: Product, current_stock: float, max_level: float):
        """إنشاء تنبيه زيادة مخزون"""
        existing_alert = self.db.query(StockAlert).filter(
            and_(
                StockAlert.product_id == product.id,
                StockAlert.alert_type == StockAlertType.OVERSTOCK,
                StockAlert.status == StockAlertStatus.ACTIVE
            )
        ).first()
        
        if not existing_alert:
            await self.create_stock_alert(StockAlertCreate(
                product_id=product.id,
                alert_type=StockAlertType.OVERSTOCK,
                title=f"زيادة مخزون - {product.name}",
                message=f"مخزون المنتج {product.name} أعلى من الحد الأقصى ({current_stock} قطعة)",
                current_stock=current_stock,
                threshold_value=max_level,
                priority=1
            ))
    
    # === المعاملات المالية ===
    
    async def _create_stock_transaction(
        self,
        transaction_type: str,
        product_id: int,
        quantity: float,
        unit_cost: Optional[float] = None,
        reference_type: Optional[str] = None,
        reference_id: Optional[int] = None,
        user_id: Optional[int] = None,
        notes: Optional[str] = None
    ):
        """إنشاء معاملة مخزون مالية"""
        transaction = StockTransaction(
            transaction_id=f"TXN-{datetime.now().strftime('%Y%m%d%H%M%S')}-{product_id}",
            transaction_type=transaction_type,
            product_id=product_id,
            quantity=quantity,
            unit_cost=unit_cost,
            total_cost=unit_cost * quantity if unit_cost else None,
            reference_type=reference_type,
            reference_id=reference_id,
            user_id=user_id,
            transaction_date=datetime.utcnow(),
            notes=notes
        )
        
        self.db.add(transaction)
    
    # === تحليلات وإحصائيات ===
    
    async def get_inventory_stats(self) -> Dict[str, Any]:
        """الحصول على إحصائيات المخزون"""
        try:
            # إجمالي المنتجات
            total_products = self.db.query(Product).filter(Product.is_active == True).count()
            
            # المنتجات حسب حالة المخزون
            low_stock_products = 0
            out_of_stock_products = 0
            overstock_products = 0
            
            products = self.db.query(Product).filter(Product.is_active == True).all()
            for product in products:
                stock_level = await self.get_or_create_stock_level(product.id)
                
                if product.quantity == 0:
                    out_of_stock_products += 1
                elif product.quantity <= stock_level.min_level:
                    low_stock_products += 1
                elif product.quantity >= stock_level.max_level:
                    overstock_products += 1
            
            # القيمة الإجمالية
            total_value = sum([product.quantity * (product.cost_price or 0) for product in products])
            low_stock_value = sum([
                product.quantity * (product.cost_price or 0) 
                for product in products 
                if product.quantity <= (await self.get_or_create_stock_level(product.id)).min_level
            ])
            
            # حركات المخزون
            today = datetime.utcnow().date()
            week_ago = today - timedelta(days=7)
            month_ago = today - timedelta(days=30)
            
            total_movements_today = self.db.query(StockMovement).filter(
                func.date(StockMovement.created_at) == today
            ).count()
            
            total_movements_week = self.db.query(StockMovement).filter(
                StockMovement.created_at >= week_ago
            ).count()
            
            total_movements_month = self.db.query(StockMovement).filter(
                StockMovement.created_at >= month_ago
            ).count()
            
            # جرد معلق
            pending_counts = self.db.query(InventoryCount).filter(
                InventoryCount.status.in_([InventoryCountStatus.PLANNED, InventoryCountStatus.IN_PROGRESS])
            ).count()
            
            # تنبيهات نشطة
            active_alerts = self.db.query(StockAlert).filter(
                StockAlert.status == StockAlertStatus.ACTIVE
            ).count()
            
            return {
                'total_products': total_products,
                'low_stock_products': low_stock_products,
                'out_of_stock_products': out_of_stock_products,
                'overstock_products': overstock_products,
                'total_value': total_value,
                'low_stock_value': low_stock_value,
                'total_movements_today': total_movements_today,
                'total_movements_week': total_movements_week,
                'total_movements_month': total_movements_month,
                'pending_counts': pending_counts,
                'active_alerts': active_alerts
            }
            
        except Exception as e:
            logger.error(f"خطأ في حساب إحصائيات المخزون: {str(e)}")
            return {}
    
    async def _get_historical_sales_data(self, product_id: int, days: int = 90) -> List[Dict[str, Any]]:
        """جمع بيانات المبيعات التاريخية"""
        date_from = datetime.utcnow() - timedelta(days=days)
        
        movements = self.db.query(StockMovement).filter(
            and_(
                StockMovement.product_id == product_id,
                StockMovement.movement_type == StockMovementType.SALE,
                StockMovement.created_at >= date_from
            )
        ).all()
        
        # تجميع البيانات حسب اليوم
        daily_sales = {}
        for movement in movements:
            date_key = movement.created_at.date()
            if date_key not in daily_sales:
                daily_sales[date_key] = 0
            daily_sales[date_key] += abs(movement.quantity_change)
        
        return [{'date': date, 'quantity': quantity} for date, quantity in daily_sales.items()]
    
    async def _calculate_seasonal_factor(self, product_id: int) -> float:
        """حساب عامل الموسمية"""
        # حساب بسيط - يمكن تحسينه لاحقاً
        return 1.0
    
    # === خدمات إدارة المستودعات ===
    
    async def create_warehouse_stock_movement(
        self,
        warehouse_id: int,
        product_id: int,
        movement_type: str,
        quantity_change: float,
        reason: Optional[str] = None,
        notes: Optional[str] = None,
        user_id: Optional[int] = None,
        reference_type: Optional[str] = None,
        reference_id: Optional[int] = None
    ) -> Dict[str, Any]:
        """إنشاء حركة مخزون في مستودع محدد"""
        try:
            # التحقق من وجود المستودع والمنتج
            warehouse = self.db.query(Warehouse).filter(Warehouse.id == warehouse_id).first()
            if not warehouse:
                raise ValueError("المستودع غير موجود")
            
            product = self.db.query(Product).filter(Product.id == product_id).first()
            if not product:
                raise ValueError("المنتج غير موجود")
            
            # الحصول على مخزون المستودع
            warehouse_stock = self.db.query(WarehouseStock).filter(
                WarehouseStock.warehouse_id == warehouse_id,
                WarehouseStock.product_id == product_id,
                WarehouseStock.is_active == True
            ).first()
            
            # حساب الكمية قبل وبعد
            if warehouse_stock:
                quantity_before = warehouse_stock.quantity
            else:
                # إنشاء مخزون جديد للمستودع
                warehouse_stock = WarehouseStock(
                    warehouse_id=warehouse_id,
                    product_id=product_id,
                    quantity=0,
                    reserved_quantity=0,
                    available_quantity=0
                )
                self.db.add(warehouse_stock)
                quantity_before = 0
            
            quantity_after = quantity_before + quantity_change
            
            # التحقق من عدم كون المخزون سالباً
            if quantity_after < 0:
                raise ValueError("المخزون المتبقي سيكون سالباً - غير مسموح")
            
            # تحديث مخزون المستودع
            warehouse_stock.quantity = quantity_after
            warehouse_stock.available_quantity = quantity_after - warehouse_stock.reserved_quantity
            warehouse_stock.last_updated = datetime.utcnow()
            
            # إنشاء حركة مخزون
            movement = StockMovement(
                product_id=product_id,
                warehouse_id=warehouse_id,
                movement_type=StockMovementType(movement_type),
                quantity_change=quantity_change,
                quantity_before=quantity_before,
                quantity_after=quantity_after,
                reason=reason,
                notes=notes,
                user_id=user_id,
                reference_type=reference_type,
                reference_id=reference_id,
                movement_date=datetime.utcnow()
            )
            
            # تحديث إجمالي مخزون المنتج
            product.quantity = quantity_after
            
            self.db.add(movement)
            self.db.commit()
            self.db.refresh(movement)
            self.db.refresh(warehouse_stock)
            
            # فحص التنبيهات
            await self._check_warehouse_stock_alerts(warehouse_id, product_id)
            
            logger.info(f"تم إنشاء حركة مخزون للمستودع: {warehouse_id}, المنتج: {product_id}")
            
            return {
                "movement_id": movement.id,
                "warehouse_id": warehouse_id,
                "product_id": product_id,
                "quantity_before": quantity_before,
                "quantity_after": quantity_after,
                "available_quantity": warehouse_stock.available_quantity
            }
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في إنشاء حركة مخزون المستودع: {str(e)}")
            raise
    
    async def transfer_stock_between_warehouses(
        self,
        source_warehouse_id: int,
        destination_warehouse_id: int,
        product_id: int,
        quantity: float,
        user_id: int,
        reason: Optional[str] = None,
        notes: Optional[str] = None
    ) -> Dict[str, Any]:
        """نقل مخزون بين مستودعين"""
        try:
            # التحقق من المستودعات
            source_warehouse = self.db.query(Warehouse).filter(Warehouse.id == source_warehouse_id).first()
            destination_warehouse = self.db.query(Warehouse).filter(Warehouse.id == destination_warehouse_id).first()
            
            if not source_warehouse:
                raise ValueError("المستودع المصدر غير موجود")
            
            if not destination_warehouse:
                raise ValueError("مستودع الوجهة غير موجود")
            
            if source_warehouse_id == destination_warehouse_id:
                raise ValueError("المستودع المصدر والوجهة يجب أن يكونا مختلفين")
            
            # التحقق من توفر الكمية
            source_stock = self.db.query(WarehouseStock).filter(
                WarehouseStock.warehouse_id == source_warehouse_id,
                WarehouseStock.product_id == product_id,
                WarehouseStock.is_active == True
            ).first()
            
            if not source_stock or source_stock.available_quantity < quantity:
                raise ValueError("الكمية المطلوبة غير متوفرة في المستودع المصدر")
            
            # إنشاء رقم النقل
            transfer_count = self.db.query(StockTransfer).count()
            transfer_number = f"TRF-{datetime.now().strftime('%Y%m%d')}-{transfer_count + 1:04d}"
            
            # إنشاء طلب النقل
            transfer = StockTransfer(
                transfer_number=transfer_number,
                source_warehouse_id=source_warehouse_id,
                destination_warehouse_id=destination_warehouse_id,
                total_items=1,
                total_quantity=quantity,
                requested_date=datetime.utcnow(),
                reason=reason,
                notes=notes,
                requested_by=user_id,
                status=StockTransferStatus.PENDING
            )
            
            self.db.add(transfer)
            self.db.flush()
            
            # إنشاء عنصر النقل
            transfer_item = StockTransferItem(
                transfer_id=transfer.id,
                product_id=product_id,
                quantity_requested=quantity,
                quantity_approved=quantity
            )
            
            self.db.add(transfer_item)
            self.db.commit()
            self.db.refresh(transfer)
            
            logger.info(f"تم إنشاء طلب نقل مخزون: {transfer_number}")
            
            return {
                "transfer_id": transfer.id,
                "transfer_number": transfer.transfer_number,
                "status": transfer.status,
                "message": "تم إنشاء طلب النقل بنجاح"
            }
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في نقل المخزون: {str(e)}")
            raise
    
    async def execute_stock_transfer(
        self,
        transfer_id: int,
        user_id: int,
        execute_type: str = "ship"  # ship, receive, cancel
    ) -> Dict[str, Any]:
        """تنفيذ نقل مخزون"""
        try:
            transfer = self.db.query(StockTransfer).options(
                StockTransfer.items,
                StockTransfer.source_warehouse,
                StockTransfer.destination_warehouse
            ).filter(StockTransfer.id == transfer_id).first()
            
            if not transfer:
                raise ValueError("طلب النقل غير موجود")
            
            if execute_type == "ship":
                # شحن النقل
                if transfer.status not in [StockTransferStatus.APPROVED]:
                    raise ValueError("لا يمكن شحن طلب نقل غير معتمد")
                
                # تحديث حالة النقل
                transfer.status = StockTransferStatus.IN_TRANSIT
                transfer.shipped_by = user_id
                transfer.shipped_at = datetime.utcnow()
                
                # خصم الكمية من المستودع المصدر
                for item in transfer.items:
                    await self.create_warehouse_stock_movement(
                        warehouse_id=transfer.source_warehouse_id,
                        product_id=item.product_id,
                        movement_type="transfer",
                        quantity_change=-item.quantity_approved,
                        reason=f"نقل إلى {transfer.destination_warehouse.name}",
                        notes=f"طلب نقل: {transfer.transfer_number}",
                        user_id=user_id,
                        reference_type="stock_transfer",
                        reference_id=transfer.id
                    )
                
                message = "تم شحن النقل بنجاح"
                
            elif execute_type == "receive":
                # استلام النقل
                if transfer.status not in [StockTransferStatus.IN_TRANSIT]:
                    raise ValueError("لا يمكن استلام نقل غير مشحون")
                
                # تحديث حالة النقل
                transfer.status = StockTransferStatus.DELIVERED
                transfer.received_by = user_id
                transfer.actual_delivery_date = datetime.utcnow()
                transfer.received_at = datetime.utcnow()
                
                # إضافة الكمية إلى مستودع الوجهة
                for item in transfer.items:
                    await self.create_warehouse_stock_movement(
                        warehouse_id=transfer.destination_warehouse_id,
                        product_id=item.product_id,
                        movement_type="transfer",
                        quantity_change=item.quantity_approved,
                        reason=f"نقل من {transfer.source_warehouse.name}",
                        notes=f"طلب نقل: {transfer.transfer_number}",
                        user_id=user_id,
                        reference_type="stock_transfer",
                        reference_id=transfer.id
                    )
                    
                    # تحديث الكمية المستلمة
                    item.quantity_received = item.quantity_approved
                
                message = "تم استلام النقل بنجاح"
                
            elif execute_type == "cancel":
                # إلغاء النقل
                if transfer.status not in [StockTransferStatus.PENDING, StockTransferStatus.APPROVED]:
                    raise ValueError("لا يمكن إلغاء نقل في حالة متقدمة")
                
                transfer.status = StockTransferStatus.CANCELLED
                message = "تم إلغاء النقل"
            
            self.db.commit()
            
            logger.info(f"تم {execute_type} النقل: {transfer.transfer_number}")
            
            return {
                "transfer_id": transfer.id,
                "transfer_number": transfer.transfer_number,
                "status": transfer.status,
                "message": message
            }
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في تنفيذ النقل: {str(e)}")
            raise
    
    async def _check_warehouse_stock_alerts(self, warehouse_id: int, product_id: int):
        """فحص وتنبيهات مخزون المستودع"""
        try:
            warehouse = self.db.query(Warehouse).filter(Warehouse.id == warehouse_id).first()
            product = self.db.query(Product).filter(Product.id == product_id).first()
            stock_level = await self.get_or_create_stock_level(product_id)
            
            warehouse_stock = self.db.query(WarehouseStock).filter(
                WarehouseStock.warehouse_id == warehouse_id,
                WarehouseStock.product_id == product_id,
                WarehouseStock.is_active == True
            ).first()
            
            if not warehouse_stock:
                return
            
            current_stock = warehouse_stock.quantity
            
            # فحص نفاد المخزون
            if current_stock == 0:
                await self._create_warehouse_alert(
                    warehouse_id, product_id, "out_of_stock",
                    f"نفاد مخزون - {product.name}",
                    f"نفد مخزون المنتج {product.name} في {warehouse.name}",
                    current_stock, 0, 4
                )
            
            # فحص المخزون المنخفض
            elif current_stock <= stock_level.min_level:
                await self._create_warehouse_alert(
                    warehouse_id, product_id, "low_stock",
                    f"مخزون منخفض - {product.name}",
                    f"مخزون المنتج {product.name} منخفض في {warehouse.name} ({current_stock} قطعة)",
                    current_stock, stock_level.min_level, 3 if current_stock <= stock_level.min_level / 2 else 2
                )
            
            # فحص زيادة المخزون
            elif current_stock >= stock_level.max_level:
                await self._create_warehouse_alert(
                    warehouse_id, product_id, "overstock",
                    f"زيادة مخزون - {product.name}",
                    f"مخزون المنتج {product.name} أعلى من الحد الأقصى في {warehouse.name}",
                    current_stock, stock_level.max_level, 1
                )
            
        except Exception as e:
            logger.error(f"خطأ في فحص تنبيهات مخزون المستودع: {str(e)}")
    
    async def _create_warehouse_alert(
        self,
        warehouse_id: int,
        product_id: int,
        alert_type: str,
        title: str,
        message: str,
        current_quantity: float,
        threshold_quantity: float,
        priority: int
    ):
        """إنشاء تنبيه مخزون المستودع"""
        try:
            # التحقق من عدم وجود تنبيه نشط مماثل
            existing_alert = self.db.query(WarehouseAlert).filter(
                WarehouseAlert.warehouse_id == warehouse_id,
                WarehouseAlert.product_id == product_id,
                WarehouseAlert.alert_type == alert_type,
                WarehouseAlert.status == "active"
            ).first()
            
            if not existing_alert:
                alert = WarehouseAlert(
                    warehouse_id=warehouse_id,
                    product_id=product_id,
                    alert_type=alert_type,
                    title=title,
                    message=message,
                    current_quantity=current_quantity,
                    threshold_quantity=threshold_quantity,
                    priority=priority
                )
                
                self.db.add(alert)
                logger.info(f"تم إنشاء تنبيه مستودع: {title}")
                
        except Exception as e:
            logger.error(f"خطأ في إنشاء تنبيه المستودع: {str(e)}")
    
    async def get_warehouse_inventory_summary(
        self,
        region_id: Optional[int] = None,
        warehouse_id: Optional[int] = None
    ) -> Dict[str, Any]:
        """الحصول على ملخص مخزون المستودعات"""
        try:
            # بناء الاستعلام
            warehouse_query = self.db.query(Warehouse).filter(Warehouse.is_active == True)
            
            if region_id:
                warehouse_query = warehouse_query.filter(Warehouse.region_id == region_id)
            
            if warehouse_id:
                warehouse_query = warehouse_query.filter(Warehouse.id == warehouse_id)
            
            warehouses = warehouse_query.all()
            
            summary = {
                "warehouses": [],
                "total_warehouses": len(warehouses),
                "total_products": 0,
                "total_quantity": 0,
                "low_stock_products": 0,
                "out_of_stock_products": 0,
                "active_alerts": 0
            }
            
            for warehouse in warehouses:
                # إحصائيات المستودع
                stock_items = self.db.query(WarehouseStock).filter(
                    WarehouseStock.warehouse_id == warehouse.id,
                    WarehouseStock.is_active == True
                ).all()
                
                warehouse_stats = {
                    "id": warehouse.id,
                    "name": warehouse.name,
                    "code": warehouse.code,
                    "region": warehouse.region.name if warehouse.region else None,
                    "total_products": len(stock_items),
                    "total_quantity": sum([item.quantity for item in stock_items]),
                    "utilization": warehouse.current_utilization
                }
                
                # حساب حالة المخزون
                for item in stock_items:
                    product = self.db.query(Product).filter(Product.id == item.product_id).first()
                    stock_level = await self.get_or_create_stock_level(item.product_id)
                    
                    if item.quantity == 0:
                        warehouse_stats["out_of_stock_products"] = warehouse_stats.get("out_of_stock_products", 0) + 1
                        summary["out_of_stock_products"] += 1
                    elif stock_level and item.quantity <= stock_level.min_level:
                        warehouse_stats["low_stock_products"] = warehouse_stats.get("low_stock_products", 0) + 1
                        summary["low_stock_products"] += 1
                
                # التنبيهات النشطة
                warehouse_stats["active_alerts"] = self.db.query(WarehouseAlert).filter(
                    WarehouseAlert.warehouse_id == warehouse.id,
                    WarehouseAlert.status == "active"
                ).count()
                
                summary["warehouses"].append(warehouse_stats)
                summary["total_products"] += warehouse_stats["total_products"]
                summary["total_quantity"] += warehouse_stats["total_quantity"]
                summary["active_alerts"] += warehouse_stats["active_alerts"]
            
            return summary
            
        except Exception as e:
            logger.error(f"خطأ في ملخص مخزون المستودعات: {str(e)}")
            raise
    
    async def optimize_stock_distribution(
        self,
        product_id: int,
        target_warehouses: List[int],
        total_quantity: float
    ) -> Dict[str, Any]:
        """تحسين توزيع المخزون على المستودعات"""
        try:
            product = self.db.query(Product).filter(Product.id == product_id).first()
            if not product:
                raise ValueError("المنتج غير موجود")
            
            # جمع بيانات الطلب التاريخي لكل مستودع
            warehouse_demand = {}
            
            for warehouse_id in target_warehouses:
                # حساب متوسط الطلب اليومي
                movements = self.db.query(StockMovement).filter(
                    StockMovement.warehouse_id == warehouse_id,
                    StockMovement.product_id == product_id,
                    StockMovement.movement_type == StockMovementType.SALE,
                    StockMovement.created_at >= datetime.utcnow() - timedelta(days=30)
                ).all()
                
                total_sold = sum([abs(movement.quantity_change) for movement in movements])
                daily_average = total_sold / 30 if movements else 0
                
                warehouse_demand[warehouse_id] = {
                    "daily_average": daily_average,
                    "weight": daily_average
                }
            
            # حساب الوزن النسبي
            total_demand = sum([data["weight"] for data in warehouse_demand.values()])
            
            if total_demand == 0:
                # توزيع متساوي إذا لم توجد بيانات طلب
                quantity_per_warehouse = total_quantity / len(target_warehouses)
                distribution = {
                    warehouse_id: round(quantity_per_warehouse, 2)
                    for warehouse_id in target_warehouses
                }
            else:
                # توزيع حسب الطلب
                distribution = {}
                remaining_quantity = total_quantity
                
                for i, (warehouse_id, data) in enumerate(warehouse_demand.items()):
                    if i == len(warehouse_demand) - 1:
                        # المستودع الأخير يحصل على الباقي
                        distribution[warehouse_id] = round(remaining_quantity, 2)
                    else:
                        quantity = round((data["weight"] / total_demand) * total_quantity, 2)
                        distribution[warehouse_id] = quantity
                        remaining_quantity -= quantity
            
            return {
                "product_id": product_id,
                "product_name": product.name,
                "total_quantity": total_quantity,
                "distribution": distribution,
                "calculation_method": "demand_based" if total_demand > 0 else "equal_distribution"
            }
            
        except Exception as e:
            logger.error(f"خطأ في تحسين توزيع المخزون: {str(e)}")
            raise