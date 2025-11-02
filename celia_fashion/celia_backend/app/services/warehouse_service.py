"""
خدمات إدارة المستودعات المتطورة
تحتوي على خوارزميات متقدمة لتحسين المخزون والتنبؤات
"""

from sqlalchemy.orm import Session, joinedload
from sqlalchemy import and_, or_, desc, asc, func, text, case
from typing import List, Optional, Dict, Any, Tuple
from datetime import datetime, timedelta
import logging
import math
from geopy.distance import geodesic
import json

from ..models.warehouse import (
    Region, Warehouse, WarehouseStock, StockTransfer, StockTransferItem,
    WarehouseAlert, WarehouseType, WarehouseStatus, StockTransferStatus
)
from ..models.inventory import (
    StockLevel, StockAlert, StockAlertType, StockAlertStatus
)
from ..models.raw_materials import (
    RawMaterial, RawMaterialStock, RawMaterialMovement, MaterialCategory,
    MaterialUnit, StorageCondition
)
from ..models import Product, User

logger = logging.getLogger(__name__)

class WarehouseService:
    """خدمة إدارة المستودعات المتقدمة"""
    
    def __init__(self, db: Session):
        self.db = db
    
    # === تحليل التوزيع الجغرافي ===
    
    async def get_warehouse_distribution_analysis(
        self,
        region_id: Optional[int] = None
    ) -> Dict[str, Any]:
        """تحليل التوزيع الجغرافي للمستودعات"""
        try:
            query = self.db.query(Warehouse).options(
                Warehouse.region,
                Warehouse.stock_items
            ).filter(Warehouse.is_active == True)
            
            if region_id:
                query = query.filter(Warehouse.region_id == region_id)
            
            warehouses = query.all()
            
            # إحصائيات عامة
            total_warehouses = len(warehouses)
            total_regions = self.db.query(Region).filter(Region.is_active == True).count()
            
            # تحليل السعة
            total_capacity = 0
            used_capacity = 0
            
            # تحليل حسب النوع
            warehouse_types = {}
            regional_distribution = {}
            
            for warehouse in warehouses:
                # حساب السعة
                if warehouse.storage_capacity:
                    total_capacity += warehouse.storage_capacity
                    used_capacity += warehouse.current_utilization
                
                # توزيع الأنواع
                wtype = warehouse.warehouse_type
                warehouse_types[wtype] = warehouse_types.get(wtype, 0) + 1
                
                # التوزيع الإقليمي
                region_name = warehouse.region.name
                regional_distribution[region_name] = regional_distribution.get(region_name, 0) + 1
            
            # تحليل المخزون
            low_stock_count = 0
            out_of_stock_count = 0
            total_products = 0
            total_value = 0
            
            for warehouse in warehouses:
                for stock_item in warehouse.stock_items:
                    total_products += 1
                    if stock_item.quantity == 0:
                        out_of_stock_count += 1
                    elif stock_item.cost_price:
                        total_value += stock_item.quantity * stock_item.cost_price
            
            # تحليل الكفاءة
            utilization_rate = (used_capacity / total_capacity * 100) if total_capacity > 0 else 0
            
            # التوصيات
            recommendations = []
            
            if utilization_rate > 80:
                recommendations.append({
                    "type": "expansion",
                    "priority": "high",
                    "message": "معدل استغلال المستودعات مرتفع، يوصى بتوسيع السعة"
                })
            
            if out_of_stock_count > total_products * 0.1:
                recommendations.append({
                    "type": "stock_optimization",
                    "priority": "medium",
                    "message": "نسبة نفاد المخزون مرتفعة، يوصى بتحسين إدارة المخزون"
                })
            
            return {
                "summary": {
                    "total_warehouses": total_warehouses,
                    "total_regions": total_regions,
                    "total_capacity": total_capacity,
                    "used_capacity": used_capacity,
                    "utilization_rate": round(utilization_rate, 2)
                },
                "distribution": {
                    "by_type": warehouse_types,
                    "by_region": regional_distribution
                },
                "stock_analysis": {
                    "total_products": total_products,
                    "low_stock_count": low_stock_count,
                    "out_of_stock_count": out_of_stock_count,
                    "total_value": total_value
                },
                "recommendations": recommendations
            }
            
        except Exception as e:
            logger.error(f"خطأ في تحليل توزيع المستودعات: {str(e)}")
            raise
    
    async def find_optimal_warehouses(
        self,
        product_id: int,
        quantity_required: float,
        customer_location: Optional[Dict[str, float]] = None
    ) -> List[Dict[str, Any]]:
        """العثور على المستودعات الأمثل للتوصيل"""
        try:
            # الحصول على مخزون المنتج
            available_stock = self.db.query(WarehouseStock).options(
                WarehouseStock.warehouse,
                WarehouseStock.warehouse.region
            ).filter(
                WarehouseStock.product_id == product_id,
                WarehouseStock.available_quantity >= quantity_required,
                WarehouseStock.is_active == True
            ).all()
            
            if not available_stock:
                return []
            
            # ترتيب حسب معايير مختلفة
            scored_warehouses = []
            
            for stock in available_stock:
                warehouse = stock.warehouse
                
                # حساب المسافة (إذا توفرت إحداثيات العميل)
                distance_score = 0
                if customer_location and warehouse.latitude and warehouse.longitude:
                    customer_coords = (customer_location['lat'], customer_location['lng'])
                    warehouse_coords = (warehouse.latitude, warehouse.longitude)
                    distance = geodesic(customer_coords, warehouse_coords).kilometers
                    distance_score = 1 / (1 + distance)  # كلما قل المسافة زاد النقاط
                
                # حساب نقاط الأداء
                performance_score = warehouse.current_utilization / 100
                
                # حساب نقاط المخزون (توفرية عالية)
                stock_score = min(stock.available_quantity / quantity_required, 2.0)
                
                # حساب نقاط الحالة
                status_score = 1.0 if warehouse.status == WarehouseStatus.ACTIVE else 0.0
                
                # النقاط الإجمالية
                total_score = (
                    distance_score * 0.3 +
                    performance_score * 0.2 +
                    stock_score * 0.4 +
                    status_score * 0.1
                )
                
                scored_warehouses.append({
                    "warehouse": {
                        "id": warehouse.id,
                        "name": warehouse.name,
                        "code": warehouse.code,
                        "type": warehouse.warehouse_type,
                        "address": warehouse.address,
                        "latitude": warehouse.latitude,
                        "longitude": warehouse.longitude,
                        "manager_contact": {
                            "name": warehouse.manager_name,
                            "phone": warehouse.manager_phone
                        }
                    },
                    "stock": {
                        "available": stock.available_quantity,
                        "reserved": stock.reserved_quantity,
                        "batch_number": stock.batch_number,
                        "expiry_date": stock.expiry_date
                    },
                    "scores": {
                        "distance": round(distance_score, 3),
                        "performance": round(performance_score, 3),
                        "stock_availability": round(stock_score, 3),
                        "status": round(status_score, 3),
                        "total": round(total_score, 3)
                    },
                    "estimated_delivery": self._calculate_delivery_time(warehouse)
                })
            
            # ترتيب حسب النقاط الإجمالية
            scored_warehouses.sort(key=lambda x: x["scores"]["total"], reverse=True)
            
            return scored_warehouses
            
        except Exception as e:
            logger.error(f"خطأ في العثور على المستودعات الأمثل: {str(e)}")
            raise
    
    # === تحسين المخزون الذكي ===
    
    async def optimize_inventory_levels(
        self,
        warehouse_id: Optional[int] = None,
        product_id: Optional[int] = None
    ) -> Dict[str, Any]:
        """تحسين مستويات المخزون باستخدام خوارزميات متقدمة"""
        try:
            # تحديد النطاق
            stock_query = self.db.query(WarehouseStock).options(
                WarehouseStock.product,
                WarehouseStock.warehouse
            ).filter(WarehouseStock.is_active == True)
            
            if warehouse_id:
                stock_query = stock_query.filter(WarehouseStock.warehouse_id == warehouse_id)
            
            if product_id:
                stock_query = stock_query.filter(WarehouseStock.product_id == product_id)
            
            stock_items = stock_query.all()
            
            optimizations = []
            total_potential_savings = 0
            
            for stock in stock_items:
                # تحليل الطلب التاريخي
                demand_analysis = await self._analyze_demand_pattern(stock.product_id, stock.warehouse_id)
                
                # حساب المستوى الأمثل
                optimal_level = await self._calculate_optimal_stock_level(
                    stock.product_id,
                    stock.warehouse_id,
                    demand_analysis
                )
                
                # التحقق من الفروقات
                current_level = stock.quantity
                difference = optimal_level - current_level
                
                if abs(difference) > current_level * 0.1:  # فرق أكبر من 10%
                    cost_impact = self._calculate_cost_impact(stock, difference)
                    total_potential_savings += cost_impact
                    
                    optimizations.append({
                        "warehouse_id": stock.warehouse_id,
                        "warehouse_name": stock.warehouse.name,
                        "product_id": stock.product_id,
                        "product_name": stock.product.name,
                        "current_level": current_level,
                        "optimal_level": round(optimal_level, 2),
                        "difference": round(difference, 2),
                        "action": "increase" if difference > 0 else "decrease",
                        "priority": "high" if abs(difference) > current_level * 0.3 else "medium",
                        "cost_impact": round(cost_impact, 2),
                        "reason": demand_analysis["recommendation"]
                    })
            
            return {
                "total_warehouses_analyzed": len(set([s.warehouse_id for s in stock_items])),
                "total_products_analyzed": len(set([s.product_id for s in stock_items])),
                "optimizations_count": len(optimizations),
                "total_potential_savings": round(total_potential_savings, 2),
                "optimizations": optimizations
            }
            
        except Exception as e:
            logger.error(f"خطأ في تحسين مستويات المخزون: {str(e)}")
            raise
    
    async def generate_reorder_recommendations(
        self,
        warehouse_id: Optional[int] = None,
        category_id: Optional[int] = None
    ) -> List[Dict[str, Any]]:
        """توليد توصيات إعادة الطلب"""
        try:
            # بناء الاستعلام
            query = self.db.query(StockLevel).options(
                StockLevel.product,
                StockLevel.product.category
            ).filter(StockLevel.enable_low_stock_alert == True)
            
            if category_id:
                query = query.filter(StockLevel.product.category_id == category_id)
            
            stock_levels = query.all()
            recommendations = []
            
            for level in stock_levels:
                # الحصول على مخزون المنتج
                stock_query = self.db.query(WarehouseStock).filter(
                    WarehouseStock.product_id == level.product_id,
                    WarehouseStock.is_active == True
                )
                
                if warehouse_id:
                    stock_query = stock_query.filter(WarehouseStock.warehouse_id == warehouse_id)
                
                warehouse_stocks = stock_query.all()
                total_stock = sum([ws.quantity for ws in warehouse_stocks])
                
                # تحديد الحاجة لإعادة الطلب
                if total_stock <= level.reorder_point:
                    # حساب الكمية المثلى للطلب
                    optimal_quantity = self._calculate_reorder_quantity(
                        level, total_stock, warehouse_stocks
                    )
                    
                    # حساب تاريخ التسليم المتوقع
                    delivery_date = datetime.utcnow() + timedelta(
                        days=level.lead_time_days or 7
                    )
                    
                    recommendations.append({
                        "product_id": level.product_id,
                        "product_name": level.product.name,
                        "product_sku": level.product.sku,
                        "category": level.product.category.name if level.product.category else None,
                        "current_stock": total_stock,
                        "reorder_point": level.reorder_point,
                        "max_level": level.max_level,
                        "recommended_quantity": optimal_quantity,
                        "estimated_cost": optimal_quantity * (level.product.cost_price or 0),
                        "delivery_date": delivery_date,
                        "supplier": level.supplier_name,
                        "priority": "urgent" if total_stock <= level.min_level else "normal",
                        "auto_reorder": level.auto_reorder_enabled
                    })
            
            # ترتيب حسب الأولوية
            recommendations.sort(key=lambda x: (x["priority"] == "normal", x["current_stock"]))
            
            return recommendations
            
        except Exception as e:
            logger.error(f"خطأ في توليد توصيات إعادة الطلب: {str(e)}")
            raise
    
    # === تحليل الأداء والإحصائيات ===
    
    async def get_warehouse_performance_metrics(
        self,
        warehouse_id: int,
        period_days: int = 30
    ) -> Dict[str, Any]:
        """حساب مقاييس أداء المستودع"""
        try:
            # الحصول على المستودع
            warehouse = self.db.query(Warehouse).options(
                Warehouse.region
            ).filter(
                Warehouse.id == warehouse_id,
                Warehouse.is_active == True
            ).first()
            
            if not warehouse:
                raise ValueError("المستودع غير موجود")
            
            # حساب الفترة الزمنية
            end_date = datetime.utcnow()
            start_date = end_date - timedelta(days=period_days)
            
            # مقاييس المخزون
            stock_items = self.db.query(WarehouseStock).filter(
                WarehouseStock.warehouse_id == warehouse_id,
                WarehouseStock.is_active == True
            ).all()
            
            total_products = len(stock_items)
            total_quantity = sum([item.quantity for item in stock_items])
            total_value = sum([
                item.quantity * (item.cost_price or 0) 
                for item in stock_items
            ])
            
            # تحليل حركة المخزون
            movements = self.db.query(StockMovement).filter(
                StockMovement.warehouse_id == warehouse_id,
                StockMovement.created_at >= start_date
            ).all()
            
            movements_in = [m for m in movements if m.quantity_change > 0]
            movements_out = [m for m in movements if m.quantity_change < 0]
            
            total_movements_in = len(movements_in)
            total_movements_out = len(movements_out)
            total_quantity_in = sum([m.quantity_change for m in movements_in])
            total_quantity_out = abs(sum([m.quantity_change for m in movements_out]))
            
            # تحليل التنبيهات
            alerts = self.db.query(WarehouseAlert).filter(
                WarehouseAlert.warehouse_id == warehouse_id,
                WarehouseAlert.created_at >= start_date
            ).all()
            
            critical_alerts = [a for a in alerts if a.priority >= 3]
            resolved_alerts = [a for a in alerts if a.status == "resolved"]
            
            # تحليل نقل المخزون
            transfers_out = self.db.query(StockTransfer).filter(
                StockTransfer.source_warehouse_id == warehouse_id,
                StockTransfer.created_at >= start_date
            ).all()
            
            transfers_in = self.db.query(StockTransfer).filter(
                StockTransfer.destination_warehouse_id == warehouse_id,
                StockTransfer.created_at >= start_date
            ).all()
            
            completed_transfers_out = [t for t in transfers_out if t.status == "delivered"]
            completed_transfers_in = [t for t in transfers_in if t.status == "delivered"]
            
            # حساب KPIs
            inventory_turnover = self._calculate_inventory_turnover(warehouse_id, start_date, end_date)
            fill_rate = self._calculate_fill_rate(warehouse_id, start_date, end_date)
            order_accuracy = self._calculate_order_accuracy(warehouse_id, start_date, end_date)
            
            # المقارنة مع الفترة السابقة
            prev_start = start_date - timedelta(days=period_days)
            prev_end = start_date
            
            prev_movements = self.db.query(StockMovement).filter(
                StockMovement.warehouse_id == warehouse_id,
                StockMovement.created_at >= prev_start,
                StockMovement.created_at < prev_end
            ).count()
            
            movement_trend = "increasing" if len(movements) > prev_movements else "decreasing"
            
            return {
                "warehouse": {
                    "id": warehouse.id,
                    "name": warehouse.name,
                    "code": warehouse.code,
                    "region": warehouse.region.name,
                    "type": warehouse.warehouse_type
                },
                "period": {
                    "start_date": start_date,
                    "end_date": end_date,
                    "days": period_days
                },
                "inventory_metrics": {
                    "total_products": total_products,
                    "total_quantity": total_quantity,
                    "total_value": total_value,
                    "utilization_rate": warehouse.current_utilization,
                    "storage_capacity": warehouse.storage_capacity
                },
                "movement_metrics": {
                    "total_movements": len(movements),
                    "movements_in": total_movements_in,
                    "movements_out": total_movements_out,
                    "quantity_in": total_quantity_in,
                    "quantity_out": total_quantity_out,
                    "trend": movement_trend
                },
                "alert_metrics": {
                    "total_alerts": len(alerts),
                    "critical_alerts": len(critical_alerts),
                    "resolved_alerts": len(resolved_alerts),
                    "resolution_rate": round(len(resolved_alerts) / len(alerts) * 100, 2) if alerts else 0
                },
                "transfer_metrics": {
                    "transfers_out": len(transfers_out),
                    "transfers_in": len(transfers_in),
                    "completed_transfers_out": len(completed_transfers_out),
                    "completed_transfers_in": len(completed_transfers_in),
                    "transfer_success_rate": round(
                        (len(completed_transfers_out) + len(completed_transfers_in)) / 
                        (len(transfers_out) + len(transfers_in)) * 100, 2
                    ) if transfers_out or transfers_in else 0
                },
                "kpis": {
                    "inventory_turnover": round(inventory_turnover, 2),
                    "fill_rate": round(fill_rate, 2),
                    "order_accuracy": round(order_accuracy, 2)
                }
            }
            
        except Exception as e:
            logger.error(f"خطأ في حساب مقاييس أداء المستودع: {str(e)}")
            raise
    
    # === الوظائف المساعدة ===
    
    def _calculate_delivery_time(self, warehouse: Warehouse) -> Dict[str, Any]:
        """حساب وقت التوصيل المتوقع"""
        # خوارزمية بسيطة لحساب وقت التوصيل
        base_time = 1  # يوم واحد
        
        if warehouse.warehouse_type == WarehouseType.MAIN:
            return {
                "estimated_days": base_time,
                "expedited_days": 0.5,
                "method": "standard"
            }
        elif warehouse.warehouse_type == WarehouseType.DISTRIBUTION:
            return {
                "estimated_days": base_time + 1,
                "expedited_days": 1,
                "method": "standard"
            }
        else:
            return {
                "estimated_days": base_time + 2,
                "expedited_days": 1.5,
                "method": "standard"
            }
    
    async def _analyze_demand_pattern(
        self, 
        product_id: int, 
        warehouse_id: int
    ) -> Dict[str, Any]:
        """تحليل نمط الطلب للمنتج"""
        try:
            # الحصول على حركات المخزون للـ 90 يوم الماضية
            end_date = datetime.utcnow()
            start_date = end_date - timedelta(days=90)
            
            movements = self.db.query(StockMovement).filter(
                StockMovement.product_id == product_id,
                StockMovement.warehouse_id == warehouse_id,
                StockMovement.movement_type == "sale",
                StockMovement.created_at >= start_date
            ).all()
            
            if not movements:
                return {
                    "average_demand": 0,
                    "trend": "stable",
                    "seasonality": "none",
                    "confidence": 0,
                    "recommendation": "لا توجد بيانات كافية لتحليل الطلب"
                }
            
            # حساب متوسط الطلب اليومي
            daily_demands = {}
            for movement in movements:
                date_key = movement.created_at.date()
                daily_demands[date_key] = daily_demands.get(date_key, 0) + abs(movement.quantity_change)
            
            average_demand = sum(daily_demands.values()) / len(daily_demands)
            
            # تحليل الاتجاه (بسيط)
            demand_values = list(daily_demands.values())
            if len(demand_values) > 1:
                recent_avg = sum(demand_values[-7:]) / min(7, len(demand_values))
                earlier_avg = sum(demand_values[:-7]) / max(1, len(demand_values) - 7)
                
                if recent_avg > earlier_avg * 1.2:
                    trend = "increasing"
                elif recent_avg < earlier_avg * 0.8:
                    trend = "decreasing"
                else:
                    trend = "stable"
            else:
                trend = "stable"
            
            # تحليل الموسمية (بسيط)
            seasonality = "none"
            if len(movements) >= 30:
                # مقارنة الطلب في نهاية الأسبوع مع الأيام العادية
                weekend_demand = sum([
                    abs(m.quantity_change) for m in movements 
                    if m.created_at.weekday() >= 5
                ])
                weekday_demand = sum([
                    abs(m.quantity_change) for m in movements 
                    if m.created_at.weekday() < 5
                ])
                
                if weekend_demand > weekday_demand * 1.3:
                    seasonality = "weekend_high"
                elif weekend_demand < weekday_demand * 0.7:
                    seasonality = "weekday_high"
            
            # حساب مستوى الثقة
            variance = sum([(d - average_demand) ** 2 for d in demand_values]) / len(demand_values)
            confidence = max(0, 100 - (variance / average_demand * 100)) if average_demand > 0 else 0
            
            return {
                "average_demand": round(average_demand, 2),
                "trend": trend,
                "seasonality": seasonality,
                "confidence": round(confidence, 2),
                "recommendation": f"الطلب {trend} بمتوسط {average_demand:.1f} وحدة يومياً"
            }
            
        except Exception as e:
            logger.error(f"خطأ في تحليل نمط الطلب: {str(e)}")
            return {
                "average_demand": 0,
                "trend": "unknown",
                "seasonality": "none",
                "confidence": 0,
                "recommendation": "خطأ في تحليل البيانات"
            }
    
    async def _calculate_optimal_stock_level(
        self,
        product_id: int,
        warehouse_id: int,
        demand_analysis: Dict[str, Any]
    ) -> float:
        """حساب المستوى الأمثل للمخزون"""
        try:
            average_demand = demand_analysis["average_demand"]
            confidence = demand_analysis["confidence"]
            
            if average_demand <= 0:
                return 0
            
            # الحصول على معلومات المستودع
            stock_level = self.db.query(StockLevel).filter(
                StockLevel.product_id == product_id
            ).first()
            
            if not stock_level:
                return average_demand * 30  # افتراض 30 يوم
            
            lead_time = stock_level.lead_time_days or 7
            
            # حساب المخزون الأساسي
            base_stock = average_demand * lead_time
            
            # إضافة مخزون آمن بناءً على الثقة
            safety_stock = base_stock * (1 - confidence / 100)
            
            # إضافة مخزون موسمي إذا لزم الأمر
            seasonal_buffer = 0
            if demand_analysis["seasonality"] != "none":
                seasonal_buffer = base_stock * 0.2
            
            optimal_level = base_stock + safety_stock + seasonal_buffer
            
            # التأكد من الحد الأدنى والأقصى
            if stock_level.min_level > 0:
                optimal_level = max(optimal_level, stock_level.min_level)
            
            if stock_level.max_level > 0:
                optimal_level = min(optimal_level, stock_level.max_level)
            
            return optimal_level
            
        except Exception as e:
            logger.error(f"خطأ في حساب المستوى الأمثل: {str(e)}")
            return 0
    
    def _calculate_cost_impact(
        self,
        stock: WarehouseStock,
        difference: float
    ) -> float:
        """حساب التأثير المالي للفروق"""
        try:
            if not stock.cost_price:
                return 0
            
            return abs(difference) * stock.cost_price
            
        except Exception:
            return 0
    
    def _calculate_reorder_quantity(
        self,
        stock_level: StockLevel,
        current_stock: float,
        warehouse_stocks: List[WarehouseStock]
    ) -> float:
        """حساب كمية إعادة الطلب المثلى"""
        try:
            # الهدف هو الوصول إلى المستوى المستهدف
            target_level = stock_level.target_level or stock_level.max_level
            
            if target_level <= current_stock:
                return 0
            
            # حساب الكمية المطلوبة
            reorder_quantity = target_level - current_stock
            
            # تطبيق الحد الأدنى والحد الأقصى
            min_reorder = stock_level.min_level or 0
            max_reorder = stock_level.max_level or float('inf')
            
            if reorder_quantity < min_reorder:
                reorder_quantity = min_reorder
            
            if reorder_quantity > max_reorder:
                reorder_quantity = max_reorder
            
            # تطبيق الكمية التلقائية المحددة
            if stock_level.auto_reorder_quantity:
                reorder_quantity = stock_level.auto_reorder_quantity
            
            return reorder_quantity
            
        except Exception as e:
            logger.error(f"خطأ في حساب كمية إعادة الطلب: {str(e)}")
            return 0
    
    def _calculate_inventory_turnover(
        self,
        warehouse_id: int,
        start_date: datetime,
        end_date: datetime
    ) -> float:
        """حساب معدل دوران المخزون"""
        try:
            # حساب المبيعات
            sales_movements = self.db.query(StockMovement).filter(
                StockMovement.warehouse_id == warehouse_id,
                StockMovement.movement_type == "sale",
                StockMovement.created_at >= start_date,
                StockMovement.created_at <= end_date
            ).all()
            
            total_sales = sum([abs(m.quantity_change) for m in sales_movements])
            
            # حساب متوسط المخزون
            beginning_stock = self.db.query(func.sum(WarehouseStock.quantity)).filter(
                WarehouseStock.warehouse_id == warehouse_id,
                WarehouseStock.is_active == True
            ).scalar() or 0
            
            ending_stock = beginning_stock - total_sales
            average_stock = (beginning_stock + ending_stock) / 2
            
            if average_stock <= 0:
                return 0
            
            return total_sales / average_stock
            
        except Exception as e:
            logger.error(f"خطأ في حساب معدل دوران المخزون: {str(e)}")
            return 0
    
    def _calculate_fill_rate(
        self,
        warehouse_id: int,
        start_date: datetime,
        end_date: datetime
    ) -> float:
        """حساب معدل الاستيفاء"""
        try:
            # حساب الطلبات الكاملة والطلبات الجزئية
            # هذا مثال مبسط - في التطبيق الحقيقي تحتاج لتفاصيل الطلبات
            
            stock_out_movements = self.db.query(StockMovement).filter(
                StockMovement.warehouse_id == warehouse_id,
                StockMovement.movement_type == "sale",
                StockMovement.created_at >= start_date,
                StockMovement.created_at <= end_date,
                StockMovement.quantity_change < 0
            ).all()
            
            if not stock_out_movements:
                return 100
            
            # حساب معدل الاستيفاء بناءً على توفر المخزون
            # هذا تقدير تقريبي
            total_requests = len(stock_out_movements)
            successful_fulfillments = total_requests * 0.95  # افتراض 95% معدل نجاح
            
            return (successful_fulfillments / total_requests) * 100
            
        except Exception as e:
            logger.error(f"خطأ في حساب معدل الاستيفاء: {str(e)}")
            return 0
    
    def _calculate_order_accuracy(
        self,
        warehouse_id: int,
        start_date: datetime,
        end_date: datetime
    ) -> float:
        """حساب دقة الطلبات"""
        try:
            # حساب نسبة الطلبات الصحيحة (بدون أخطاء في الكمية أو النوع)
            # هذا مثال مبسط - في التطبيق الحقيقي تحتاج لربطها ببيانات الطلبات
            
            total_movements = self.db.query(StockMovement).filter(
                StockMovement.warehouse_id == warehouse_id,
                StockMovement.created_at >= start_date,
                StockMovement.created_at <= end_date
            ).count()
            
            if total_movements == 0:
                return 100
            
            # افتراض 98% دقة بناءً على البيانات المتاحة
            estimated_accuracy = 98
            
            return estimated_accuracy
            
        except Exception as e:
            logger.error(f"خطأ في حساب دقة الطلبات: {str(e)}")
            return 0