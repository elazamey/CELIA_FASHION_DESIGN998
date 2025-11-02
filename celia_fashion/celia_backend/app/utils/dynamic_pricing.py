"""
نظام التسعير الديناميكي - CELIA FASHION
Dynamic Pricing & Price Optimization System
"""

import logging
import numpy as np
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
import json

from ..models import Product, Order, OrderItem
from ..models.ml_models import PriceOptimization
from .forecasting import get_sales_forecasting_engine

logger = logging.getLogger(__name__)


class DynamicPricingEngine:
    """محرك التسعير الديناميكي"""
    
    def __init__(self, db: Session):
        """تهيئة محرك التسعير"""
        self.db = db
        self.forecasting_engine = get_sales_forecasting_engine(db)
    
    def optimize_price(
        self,
        product_id: int,
        strategy: str = 'maximize_revenue'
    ) -> Dict[str, Any]:
        """
        تحسين سعر المنتج
        
        Args:
            product_id: معرف المنتج
            strategy: استراتيجية التحسين (maximize_revenue, maximize_profit, clear_inventory)
        
        Returns:
            توصيات التسعير
        """
        try:
            product = self.db.query(Product).filter(Product.id == product_id).first()
            
            if not product:
                return {'error': 'المنتج غير موجود'}
            
            # حساب العوامل المؤثرة
            demand_factor = self._calculate_demand_factor(product_id)
            competition_factor = self._calculate_competition_factor(product)
            inventory_factor = self._calculate_inventory_factor(product)
            seasonality_factor = self._calculate_seasonality_factor(product)
            
            # السعر الحالي
            current_price = product.price
            cost_price = product.cost_price or (current_price * 0.6)  # تقدير 40% هامش
            
            # حساب السعر الموصى به
            if strategy == 'maximize_revenue':
                recommended_price = self._calculate_revenue_maximizing_price(
                    current_price, demand_factor, competition_factor
                )
            
            elif strategy == 'maximize_profit':
                recommended_price = self._calculate_profit_maximizing_price(
                    current_price, cost_price, demand_factor
                )
            
            elif strategy == 'clear_inventory':
                recommended_price = self._calculate_clearance_price(
                    current_price, inventory_factor, demand_factor
                )
            
            else:
                # استراتيجية متوازنة
                recommended_price = self._calculate_balanced_price(
                    current_price, demand_factor, competition_factor, inventory_factor
                )
            
            # حساب الحدود
            min_price = max(cost_price * 1.1, current_price * 0.7)  # 10% فوق التكلفة أو 30% تخفيض كحد أقصى
            max_price = current_price * 1.3  # 30% زيادة كحد أقصى
            
            # تطبيق الحدود
            recommended_price = max(min_price, min(max_price, recommended_price))
            
            # حساب التوقعات
            price_change_percent = ((recommended_price - current_price) / current_price) * 100
            expected_demand_change = self._estimate_demand_change(price_change_percent, demand_factor)
            expected_revenue_change = self._estimate_revenue_change(
                price_change_percent, expected_demand_change, current_price
            )
            
            # حساب هامش الربح
            current_margin = ((current_price - cost_price) / current_price) * 100 if current_price > 0 else 0
            new_margin = ((recommended_price - cost_price) / recommended_price) * 100 if recommended_price > 0 else 0
            
            result = {
                'product_id': product_id,
                'product_name': product.name,
                'pricing_analysis': {
                    'current_price': float(current_price),
                    'recommended_price': float(recommended_price),
                    'min_price': float(min_price),
                    'max_price': float(max_price),
                    'price_change': float(recommended_price - current_price),
                    'price_change_percent': round(price_change_percent, 2),
                    'current_margin': round(current_margin, 2),
                    'new_margin': round(new_margin, 2)
                },
                'factors': {
                    'demand_factor': round(demand_factor, 2),
                    'competition_factor': round(competition_factor, 2),
                    'inventory_factor': round(inventory_factor, 2),
                    'seasonality_factor': round(seasonality_factor, 2)
                },
                'expectations': {
                    'demand_change_percent': round(expected_demand_change, 2),
                    'revenue_change_percent': round(expected_revenue_change, 2),
                    'profit_change_percent': round((new_margin - current_margin) / current_margin * 100 if current_margin > 0 else 0, 2)
                },
                'strategy': strategy,
                'reasoning': self._generate_pricing_reasoning(
                    strategy=strategy,
                    price_change_percent=price_change_percent,
                    factors={
                        'demand': demand_factor,
                        'competition': competition_factor,
                        'inventory': inventory_factor,
                        'seasonality': seasonality_factor
                    }
                ),
                'recommendation': self._generate_recommendation(
                    price_change_percent, expected_revenue_change, inventory_factor
                ),
                'generated_at': datetime.utcnow().isoformat()
            }
            
            # حفظ التحسين
            self._save_price_optimization(product_id, result)
            
            return result
        
        except Exception as e:
            logger.error(f"خطأ في تحسين السعر: {e}")
            return {'error': str(e)}
    
    def bulk_optimize_prices(
        self,
        category_id: Optional[int] = None,
        strategy: str = 'maximize_revenue',
        limit: int = 50
    ) -> List[Dict[str, Any]]:
        """تحسين أسعار عدة منتجات دفعة واحدة"""
        try:
            query = self.db.query(Product).filter(
                Product.is_active == True,
                Product.quantity > 0
            )
            
            if category_id:
                from ..models import Category
                query = query.filter(
                    Product.categories.any(Category.id == category_id)
                )
            
            products = query.limit(limit).all()
            
            results = []
            for product in products:
                optimization = self.optimize_price(product.id, strategy)
                if 'error' not in optimization:
                    results.append(optimization)
            
            return results
        
        except Exception as e:
            logger.error(f"خطأ في التحسين الجماعي: {e}")
            return []
    
    def _calculate_demand_factor(self, product_id: int) -> float:
        """حساب عامل الطلب (0-2) - 1 يعني طلب طبيعي"""
        try:
            # الحصول على المبيعات الأخيرة
            last_30_days = datetime.utcnow() - timedelta(days=30)
            previous_30_days = datetime.utcnow() - timedelta(days=60)
            
            # مبيعات آخر 30 يوم
            recent_sales = self.db.query(
                func.sum(OrderItem.quantity)
            ).join(
                Order, OrderItem.order_id == Order.id
            ).filter(
                OrderItem.product_id == product_id,
                Order.created_at >= last_30_days,
                Order.status != 'cancelled'
            ).scalar() or 0
            
            # مبيعات 30-60 يوم السابقة
            previous_sales = self.db.query(
                func.sum(OrderItem.quantity)
            ).join(
                Order, OrderItem.order_id == Order.id
            ).filter(
                OrderItem.product_id == product_id,
                Order.created_at >= previous_30_days,
                Order.created_at < last_30_days,
                Order.status != 'cancelled'
            ).scalar() or 0
            
            if previous_sales == 0:
                return 1.0  # طلب طبيعي
            
            # نسبة التغير
            demand_change = recent_sales / previous_sales
            
            # تطبيع بين 0-2
            return max(0.3, min(2.0, demand_change))
        
        except Exception as e:
            logger.error(f"خطأ في حساب عامل الطلب: {e}")
            return 1.0
    
    def _calculate_competition_factor(self, product: Product) -> float:
        """حساب عامل المنافسة (0.8-1.2) - 1 يعني منافسة متوسطة"""
        try:
            # في التطبيق الحقيقي سيتم مقارنة الأسعار مع المنافسين
            # هنا نستخدم مقارنة مع متوسط أسعار الفئة
            
            if not product.categories:
                return 1.0
            
            category_ids = [c.id for c in product.categories]
            
            # متوسط سعر الفئة
            avg_category_price = self.db.query(
                func.avg(Product.price)
            ).filter(
                Product.categories.any(Category.id.in_(category_ids)),
                Product.is_active == True,
                Product.id != product.id
            ).scalar() or product.price
            
            # نسبة السعر للمتوسط
            if avg_category_price > 0:
                price_ratio = product.price / avg_category_price
                
                # إذا كان السعر أعلى من المتوسط - منافسة أقوى (عامل أقل)
                # إذا كان السعر أقل من المتوسط - منافسة أضعف (عامل أعلى)
                return max(0.8, min(1.2, 2.0 - price_ratio))
            
            return 1.0
        
        except Exception as e:
            logger.error(f"خطأ في حساب عامل المنافسة: {e}")
            return 1.0
    
    def _calculate_inventory_factor(self, product: Product) -> float:
        """حساب عامل المخزون (0.5-1.5) - 1 يعني مخزون طبيعي"""
        try:
            current_stock = product.quantity
            min_stock = product.min_stock_level or 10
            
            # نسبة المخزون الحالي للحد الأدنى
            stock_ratio = current_stock / min_stock if min_stock > 0 else 1.0
            
            if stock_ratio > 3:
                # مخزون زائد - تخفيض السعر
                return 0.5
            elif stock_ratio > 2:
                return 0.7
            elif stock_ratio > 1:
                return 0.9
            elif stock_ratio > 0.5:
                return 1.1
            else:
                # مخزون منخفض جداً - زيادة السعر
                return 1.5
        
        except Exception as e:
            logger.error(f"خطأ في حساب عامل المخزون: {e}")
            return 1.0
    
    def _calculate_seasonality_factor(self, product: Product) -> float:
        """حساب عامل الموسمية (0.8-1.2)"""
        # في التطبيق الحقيقي سيتم تحليل الاتجاهات الموسمية
        # هنا نستخدم تحليل بسيط بناءً على الشهر الحالي
        
        current_month = datetime.utcnow().month
        
        # افتراض: الشتاء والصيف مواسم رواج
        if current_month in [12, 1, 2, 6, 7, 8]:
            return 1.2  # موسم رواج
        elif current_month in [3, 4, 9, 10]:
            return 1.0  # موسم عادي
        else:
            return 0.9  # موسم هادئ
    
    def _calculate_revenue_maximizing_price(
        self,
        current_price: float,
        demand_factor: float,
        competition_factor: float
    ) -> float:
        """حساب السعر الذي يعظم الإيرادات"""
        # إذا كان الطلب مرتفع والمنافسة منخفضة - زيادة السعر
        # إذا كان الطلب منخفض أو المنافسة عالية - تخفيض السعر
        
        price_adjustment = 1.0
        
        if demand_factor > 1.3:
            price_adjustment += 0.15  # الطلب مرتفع
        elif demand_factor < 0.7:
            price_adjustment -= 0.15  # الطلب منخفض
        
        if competition_factor < 0.9:
            price_adjustment -= 0.10  # منافسة عالية
        elif competition_factor > 1.1:
            price_adjustment += 0.10  # منافسة منخفضة
        
        return current_price * price_adjustment
    
    def _calculate_profit_maximizing_price(
        self,
        current_price: float,
        cost_price: float,
        demand_factor: float
    ) -> float:
        """حساب السعر الذي يعظم الأرباح"""
        # التركيز على هامش الربح مع الأخذ بعين الاعتبار الطلب
        
        target_margin = 0.45  # هامش مستهدف 45%
        optimal_price = cost_price / (1 - target_margin)
        
        # تعديل بناءً على الطلب
        if demand_factor > 1.2:
            optimal_price *= 1.1
        elif demand_factor < 0.8:
            optimal_price *= 0.9
        
        return optimal_price
    
    def _calculate_clearance_price(
        self,
        current_price: float,
        inventory_factor: float,
        demand_factor: float
    ) -> float:
        """حساب سعر التصفية"""
        # تخفيض السعر لتصريف المخزون الزائد
        
        discount = 0.0
        
        if inventory_factor < 0.7:
            discount = 0.30  # 30% تخفيض
        elif inventory_factor < 0.9:
            discount = 0.20  # 20% تخفيض
        else:
            discount = 0.10  # 10% تخفيض
        
        # تعديل بناءً على الطلب
        if demand_factor < 0.8:
            discount += 0.10  # تخفيض إضافي
        
        return current_price * (1 - discount)
    
    def _calculate_balanced_price(
        self,
        current_price: float,
        demand_factor: float,
        competition_factor: float,
        inventory_factor: float
    ) -> float:
        """حساب سعر متوازن"""
        # متوسط جميع العوامل
        combined_factor = (demand_factor + competition_factor + inventory_factor) / 3
        
        price_adjustment = 1.0 + ((combined_factor - 1.0) * 0.5)
        
        return current_price * price_adjustment
    
    def _estimate_demand_change(
        self,
        price_change_percent: float,
        demand_factor: float
    ) -> float:
        """تقدير التغير في الطلب"""
        # مرونة السعر (price elasticity)
        # في الأزياء، التخفيض بنسبة 10% قد يزيد الطلب بنسبة 15-20%
        
        elasticity = -1.7  # مرونة سعرية
        
        # تعديل المرونة بناءً على الطلب الحالي
        if demand_factor > 1.3:
            elasticity = -1.3  # طلب مرتفع - مرونة أقل
        elif demand_factor < 0.7:
            elasticity = -2.0  # طلب منخفض - مرونة أعلى
        
        return price_change_percent * elasticity
    
    def _estimate_revenue_change(
        self,
        price_change_percent: float,
        demand_change_percent: float,
        current_price: float
    ) -> float:
        """تقدير التغير في الإيرادات"""
        # الإيرادات = السعر × الكمية
        # التغير = (1 + تغير السعر%) × (1 + تغير الطلب%) - 1
        
        new_price_factor = 1 + (price_change_percent / 100)
        new_demand_factor = 1 + (demand_change_percent / 100)
        
        revenue_factor = new_price_factor * new_demand_factor
        
        return (revenue_factor - 1) * 100
    
    def _generate_pricing_reasoning(
        self,
        strategy: str,
        price_change_percent: float,
        factors: Dict[str, float]
    ) -> List[str]:
        """توليد أسباب التسعير"""
        reasoning = []
        
        # تحليل الاستراتيجية
        if strategy == 'maximize_revenue':
            reasoning.append("استراتيجية تعظيم الإيرادات")
        elif strategy == 'maximize_profit':
            reasoning.append("استراتيجية تعظيم الأرباح")
        elif strategy == 'clear_inventory':
            reasoning.append("استراتيجية تصفية المخزون")
        
        # تحليل العوامل
        if factors['demand'] > 1.3:
            reasoning.append("الطلب مرتفع - فرصة لزيادة السعر")
        elif factors['demand'] < 0.7:
            reasoning.append("الطلب منخفض - يُنصح بتخفيض السعر")
        
        if factors['inventory'] < 0.7:
            reasoning.append("مخزون زائد - تخفيض موصى به")
        elif factors['inventory'] > 1.3:
            reasoning.append("مخزون منخفض - يمكن زيادة السعر")
        
        if factors['competition'] < 0.9:
            reasoning.append("منافسة عالية - يجب مراعاة أسعار السوق")
        
        return reasoning
    
    def _generate_recommendation(
        self,
        price_change_percent: float,
        revenue_change_percent: float,
        inventory_factor: float
    ) -> str:
        """توليد توصية عامة"""
        if abs(price_change_percent) < 3:
            return "السعر الحالي مناسب - لا حاجة للتغيير"
        
        if price_change_percent > 0:
            if revenue_change_percent > 0:
                return "يُوصى بزيادة السعر - متوقع زيادة الإيرادات"
            else:
                return "زيادة السعر قد تؤثر سلباً - يُنصح بالحذر"
        else:
            if inventory_factor < 0.8:
                return "يُوصى بتخفيض السعر لتصريف المخزون"
            else:
                return "تخفيض السعر قد يزيد الطلب والإيرادات"
    
    def _save_price_optimization(
        self,
        product_id: int,
        optimization_data: Dict[str, Any]
    ):
        """حفظ تحسين السعر"""
        try:
            # حذف التحسينات القديمة
            self.db.query(PriceOptimization).filter(
                PriceOptimization.product_id == product_id,
                PriceOptimization.is_applied == False
            ).delete()
            
            # إنشاء تحسين جديد
            new_optimization = PriceOptimization(
                product_id=product_id,
                current_price=optimization_data['pricing_analysis']['current_price'],
                recommended_price=optimization_data['pricing_analysis']['recommended_price'],
                min_price=optimization_data['pricing_analysis']['min_price'],
                max_price=optimization_data['pricing_analysis']['max_price'],
                expected_demand_change=optimization_data['expectations']['demand_change_percent'],
                expected_revenue_change=optimization_data['expectations']['revenue_change_percent'],
                competition_factor=optimization_data['factors']['competition_factor'],
                demand_factor=optimization_data['factors']['demand_factor'],
                inventory_factor=optimization_data['factors']['inventory_factor'],
                seasonality_factor=optimization_data['factors']['seasonality_factor'],
                optimization_strategy=optimization_data['strategy'],
                reasoning=optimization_data['reasoning'],
                is_applied=False,
                expires_at=datetime.utcnow() + timedelta(days=7)
            )
            
            self.db.add(new_optimization)
            self.db.commit()
        
        except Exception as e:
            logger.error(f"خطأ في حفظ تحسين السعر: {e}")
            self.db.rollback()


# وظائف مساعدة

def get_dynamic_pricing_engine(db: Session) -> DynamicPricingEngine:
    """الحصول على instance من محرك التسعير"""
    return DynamicPricingEngine(db)
