"""
حاسبات المخزون المتقدمة
تحتوي على خوارزميات معقدة لحساب وتحليل المخزون
"""

import logging
from typing import Dict, List, Tuple, Optional, Any
from datetime import datetime, timedelta
from dataclasses import dataclass
from enum import Enum
import math
import statistics
from scipy import stats
import numpy as np

logger = logging.getLogger(__name__)

class DemandPattern(str, Enum):
    """أنماط الطلب"""
    STABLE = "stable"
    TRENDING_UP = "trending_up"
    TRENDING_DOWN = "trending_down"
    SEASONAL = "seasonal"
    IRREGULAR = "irregular"

class StockStatus(str, enum.Enum):
    """حالات المخزون"""
    NORMAL = "normal"
    LOW = "low"
    CRITICAL = "critical"
    OUT_OF_STOCK = "out_of_stock"
    OVERSTOCK = "overstock"
    EXPIRED = "expired"
    EXPIRING_SOON = "expiring_soon"

@dataclass
class DemandData:
    """بيانات الطلب"""
    date: datetime
    quantity: float
    product_id: int
    warehouse_id: Optional[int] = None

@dataclass
class InventoryMetrics:
    """مقاييس المخزون"""
    average_demand: float
    demand_std: float
    demand_cv: float  # Coefficient of Variation
    trend_slope: float
    seasonal_index: float
    stock_out_frequency: float
    fill_rate: float

@dataclass
class ReorderRecommendation:
    """توصية إعادة الطلب"""
    product_id: int
    current_stock: float
    reorder_point: float
    recommended_order_quantity: float
    reorder_date: datetime
    confidence_level: float
    risk_level: str
    reasoning: str

class InventoryCalculator:
    """حاسبة المخزون المتقدمة"""
    
    def __init__(self):
        self.logger = logging.getLogger(__name__)
    
    def calculate_demand_statistics(
        self,
        demand_history: List[DemandData],
        time_period_days: int = 90
    ) -> InventoryMetrics:
        """حساب إحصائيات الطلب"""
        try:
            if not demand_history:
                return InventoryMetrics(
                    average_demand=0, demand_std=0, demand_cv=0,
                    trend_slope=0, seasonal_index=1.0, stock_out_frequency=0, fill_rate=100
                )
            
            # فلترة البيانات حسب الفترة الزمنية
            cutoff_date = datetime.now() - timedelta(days=time_period_days)
            filtered_demand = [d for d in demand_history if d.date >= cutoff_date]
            
            if not filtered_demand:
                return InventoryMetrics(
                    average_demand=0, demand_std=0, demand_cv=0,
                    trend_slope=0, seasonal_index=1.0, stock_out_frequency=0, fill_rate=100
                )
            
            # تجميع البيانات اليومية
            daily_demand = {}
            for demand_point in filtered_demand:
                date_key = demand_point.date.date()
                daily_demand[date_key] = daily_demand.get(date_key, 0) + demand_point.quantity
            
            quantities = list(daily_demand.values())
            
            # حساب المتوسطات والإحصائيات
            average_demand = statistics.mean(quantities) if quantities else 0
            demand_std = statistics.stdev(quantities) if len(quantities) > 1 else 0
            demand_cv = demand_std / average_demand if average_demand > 0 else 0
            
            # حساب الاتجاه باستخدام الانحدار الخطي
            trend_slope = self._calculate_trend_slope(daily_demand)
            
            # حساب المؤشر الموسمي
            seasonal_index = self._calculate_seasonal_index(daily_demand)
            
            # حساب تكرار نفاد المخزون
            stock_out_frequency = self._calculate_stock_out_frequency(daily_demand)
            
            # حساب معدل الاستيفاء
            fill_rate = self._calculate_fill_rate(daily_demand)
            
            return InventoryMetrics(
                average_demand=average_demand,
                demand_std=demand_std,
                demand_cv=demand_cv,
                trend_slope=trend_slope,
                seasonal_index=seasonal_index,
                stock_out_frequency=stock_out_frequency,
                fill_rate=fill_rate
            )
            
        except Exception as e:
            self.logger.error(f"خطأ في حساب إحصائيات الطلب: {str(e)}")
            return InventoryMetrics(0, 0, 0, 0, 1.0, 0, 100)
    
    def calculate_optimal_inventory_level(
        self,
        metrics: InventoryMetrics,
        lead_time_days: int,
        service_level: float = 0.95,
        demand_pattern: DemandPattern = DemandPattern.STABLE
    ) -> Dict[str, float]:
        """حساب المستوى الأمثل للمخزون"""
        try:
            # حساب مخزون الأمان
            safety_stock = self._calculate_safety_stock(
                metrics, lead_time_days, service_level
            )
            
            # حساب مخزون الطلب المتوقع
            expected_demand = metrics.average_demand * lead_time_days
            
            # تطبيق المؤشر الموسمي
            expected_demand *= metrics.seasonal_index
            
            # تطبيق عامل الاتجاه
            trend_factor = 1 + (metrics.trend_slope * 30 / metrics.average_demand)  # تأثير الاتجاه ل30 يوم
            expected_demand *= max(0.5, min(2.0, trend_factor))  # تحديد النطاق
            
            # المستوى الأمثل
            optimal_level = expected_demand + safety_stock
            
            # حساب النقاط الحرجة
            reorder_point = expected_demand + (safety_stock * 0.5)
            
            # الحد الأدنى والأقصى
            min_level = reorder_point * 0.6
            max_level = optimal_level * 1.5
            
            # تطبيق القواعد حسب نمط الطلب
            if demand_pattern == DemandPattern.TRENDING_UP:
                optimal_level *= 1.2
                max_level *= 1.3
            elif demand_pattern == DemandPattern.SEASONAL:
                optimal_level *= 1.1
            elif demand_pattern == DemandPattern.IRREGULAR:
                safety_stock *= 1.5
                optimal_level = expected_demand + safety_stock
                reorder_point = expected_demand + (safety_stock * 0.7)
            
            return {
                "optimal_level": round(optimal_level, 2),
                "reorder_point": round(reorder_point, 2),
                "min_level": round(min_level, 2),
                "max_level": round(max_level, 2),
                "safety_stock": round(safety_stock, 2),
                "expected_demand": round(expected_demand, 2)
            }
            
        except Exception as e:
            self.logger.error(f"خطأ في حساب المستوى الأمثل: {str(e)}")
            return {
                "optimal_level": 0, "reorder_point": 0, "min_level": 0,
                "max_level": 0, "safety_stock": 0, "expected_demand": 0
            }
    
    def generate_reorder_recommendations(
        self,
        current_stock: float,
        demand_metrics: InventoryMetrics,
        lead_time_days: int,
        ordering_cost: float = 0,
        holding_cost_rate: float = 0.25,
        service_level: float = 0.95
    ) -> ReorderRecommendation:
        """توليد توصية إعادة الطلب"""
        try:
            # حساب المستوى الأمثل
            optimal_levels = self.calculate_optimal_inventory_level(
                demand_metrics, lead_time_days, service_level
            )
            
            # تحديد الحاجة لإعادة الطلب
            reorder_point = optimal_levels["reorder_point"]
            
            if current_stock > reorder_point:
                return ReorderRecommendation(
                    product_id=0,
                    current_stock=current_stock,
                    reorder_point=reorder_point,
                    recommended_order_quantity=0,
                    reorder_date=datetime.now() + timedelta(days=lead_time_days),
                    confidence_level=0.95,
                    risk_level="low",
                    reasoning="المخزون كافي حالياً"
                )
            
            # حساب الكمية المثلى للطلب باستخدام نموذج EOQ المعدل
            daily_demand = demand_metrics.average_demand
            annual_demand = daily_demand * 365
            
            if annual_demand > 0 and ordering_cost > 0 and holding_cost_rate > 0:
                # نموذج EOQ أساسي
                eoq = math.sqrt((2 * annual_demand * ordering_cost) / holding_cost_rate)
            else:
                # استخدام المستوى الأمثل
                eoq = optimal_levels["optimal_level"] - current_stock
            
            # تطبيق الضوابط
            eoq = max(eoq, reorder_point * 0.5)  # حد أدنى
            eoq = min(eoq, optimal_levels["max_level"] * 0.8)  # حد أقصى
            
            # حساب مستوى الثقة
            confidence = self._calculate_confidence_level(
                demand_metrics, current_stock, reorder_point
            )
            
            # تحديد مستوى المخاطر
            if current_stock <= 0:
                risk_level = "critical"
                reasoning = "نفاد مخزون حرج"
            elif current_stock <= reorder_point * 0.5:
                risk_level = "high"
                reasoning = "مخزون منخفض جداً"
            elif current_stock <= reorder_point:
                risk_level = "medium"
                reasoning = "مخزون منخفض"
            else:
                risk_level = "low"
                reasoning = "مخزون طبيعي"
            
            # تاريخ إعادة الطلب
            days_until_stock_out = current_stock / daily_demand if daily_demand > 0 else 999
            reorder_date = datetime.now() + timedelta(days=min(days_until_stock_out, lead_time_days))
            
            return ReorderRecommendation(
                product_id=0,
                current_stock=current_stock,
                reorder_point=reorder_point,
                recommended_order_quantity=round(eoq, 2),
                reorder_date=reorder_date,
                confidence_level=confidence,
                risk_level=risk_level,
                reasoning=reasoning
            )
            
        except Exception as e:
            self.logger.error(f"خطأ في توليد توصية إعادة الطلب: {str(e)}")
            return ReorderRecommendation(
                0, 0, 0, 0, datetime.now(), 0, "unknown", "خطأ في التحليل"
            )
    
    def analyze_inventory_turnover(
        self,
        sales_data: List[DemandData],
        inventory_levels: List[float],
        period_days: int = 365
    ) -> Dict[str, Any]:
        """تحليل معدل دوران المخزون"""
        try:
            if not sales_data or not inventory_levels:
                return {"error": "بيانات غير كافية"}
            
            # حساب إجمالي المبيعات
            total_sales = sum([sale.quantity for sale in sales_data])
            
            # حساب متوسط المخزون
            if len(inventory_levels) > 0:
                avg_inventory = statistics.mean(inventory_levels)
            else:
                avg_inventory = 0
            
            # حساب معدل الدوران
            turnover_rate = total_sales / avg_inventory if avg_inventory > 0 else 0
            
            # حساب أيام دوران المخزون
            inventory_days = (avg_inventory * period_days) / total_sales if total_sales > 0 else 0
            
            # تحليل الأداء
            performance_analysis = self._analyze_turnover_performance(turnover_rate)
            
            # التوصيات
            recommendations = self._generate_turnover_recommendations(
                turnover_rate, performance_analysis
            )
            
            return {
                "turnover_rate": round(turnover_rate, 2),
                "inventory_days": round(inventory_days, 1),
                "total_sales": total_sales,
                "average_inventory": round(avg_inventory, 2),
                "performance": performance_analysis,
                "recommendations": recommendations,
                "period_days": period_days
            }
            
        except Exception as e:
            self.logger.error(f"خطأ في تحليل دوران المخزون: {str(e)}")
            return {"error": str(e)}
    
    def forecast_demand(
        self,
        historical_data: List[DemandData],
        forecast_period_days: int = 30,
        method: str = "seasonal_arima"
    ) -> Dict[str, Any]:
        """التنبؤ بالطلب"""
        try:
            if len(historical_data) < 7:  # حاجة لحد أدنى من البيانات
                return {
                    "forecast": [],
                    "confidence_interval": [],
                    "method": method,
                    "error": "بيانات تاريخية غير كافية"
                }
            
            # تحويل البيانات للنموذج المطلوب
            daily_data = self._aggregate_daily_demand(historical_data)
            
            if method == "simple_average":
                forecast = self._simple_average_forecast(daily_data, forecast_period_days)
            elif method == "moving_average":
                forecast = self._moving_average_forecast(daily_data, forecast_period_days)
            elif method == "exponential_smoothing":
                forecast = self._exponential_smoothing_forecast(daily_data, forecast_period_days)
            elif method == "seasonal_arima":
                forecast = self._seasonal_arima_forecast(daily_data, forecast_period_days)
            else:
                forecast = self._simple_average_forecast(daily_data, forecast_period_days)
            
            # حساب فترة الثقة
            confidence_interval = self._calculate_confidence_intervals(
                daily_data, forecast, forecast_period_days
            )
            
            # تحليل جودة التنبؤ
            quality_metrics = self._evaluate_forecast_quality(daily_data, forecast)
            
            return {
                "forecast": [
                    {
                        "date": (datetime.now().date() + timedelta(days=i+1)).isoformat(),
                        "predicted_demand": round(pred, 2),
                        "confidence_interval": {
                            "lower": round(ci[0], 2),
                            "upper": round(ci[1], 2)
                        }
                    }
                    for i, (pred, ci) in enumerate(zip(forecast, confidence_interval))
                ],
                "method": method,
                "quality_metrics": quality_metrics,
                "historical_period_days": len(daily_data),
                "forecast_period_days": forecast_period_days
            }
            
        except Exception as e:
            self.logger.error(f"خطأ في التنبؤ بالطلب: {str(e)}")
            return {
                "forecast": [],
                "confidence_interval": [],
                "method": method,
                "error": str(e)
            }
    
    def calculate_abc_analysis(
        self,
        inventory_data: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """تحليل ABC للمنتجات"""
        try:
            if not inventory_data:
                return {"categories": {}, "analysis": "لا توجد بيانات"}
            
            # حساب القيمة الإجمالية
            for item in inventory_data:
                item["total_value"] = item.get("quantity", 0) * item.get("unit_cost", 0)
            
            # ترتيب حسب القيمة
            sorted_items = sorted(inventory_data, key=lambda x: x["total_value"], reverse=True)
            
            total_value = sum([item["total_value"] for item in sorted_items])
            
            # تصنيف المنتجات
            cumulative_value = 0
            categories = {"A": [], "B": [], "C": []}
            
            for i, item in enumerate(sorted_items):
                cumulative_value += item["total_value"]
                cumulative_percentage = (cumulative_value / total_value) * 100
                
                if cumulative_percentage <= 80:
                    categories["A"].append(item)
                elif cumulative_percentage <= 95:
                    categories["B"].append(item)
                else:
                    categories["C"].append(item)
            
            # إحصائيات التصنيف
            analysis = {}
            for category, items in categories.items():
                category_value = sum([item["total_value"] for item in items])
                analysis[category] = {
                    "count": len(items),
                    "percentage": round((len(items) / len(sorted_items)) * 100, 2),
                    "value": round(category_value, 2),
                    "value_percentage": round((category_value / total_value) * 100, 2) if total_value > 0 else 0
                }
            
            return {
                "categories": {
                    category: [
                        {
                            "id": item.get("id"),
                            "name": item.get("name"),
                            "total_value": round(item["total_value"], 2)
                        }
                        for item in items[:10]  # أهم 10 منتجات فقط
                    ]
                    for category, items in categories.items()
                },
                "analysis": analysis,
                "recommendations": self._generate_abc_recommendations(analysis)
            }
            
        except Exception as e:
            self.logger.error(f"خطأ في تحليل ABC: {str(e)}")
            return {"error": str(e)}
    
    # === الوظائف المساعدة ===
    
    def _calculate_trend_slope(self, daily_demand: Dict[datetime.date, float]) -> float:
        """حساب ميل الاتجاه"""
        try:
            if len(daily_demand) < 2:
                return 0
            
            dates = list(daily_demand.keys())
            quantities = list(daily_demand.values())
            
            # تحويل التواريخ لأرقام
            x_values = [(date - dates[0]).days for date in dates]
            
            # حساب الميل باستخدام الانحدار الخطي
            if len(x_values) > 1:
                slope, _, _, _, _ = stats.linregress(x_values, quantities)
                return slope
            
            return 0
            
        except Exception:
            return 0
    
    def _calculate_seasonal_index(self, daily_demand: Dict[datetime.date, float]) -> float:
        """حساب المؤشر الموسمي"""
        try:
            if len(daily_demand) < 30:  # حاجة ل30 يوم كحد أدنى
                return 1.0
            
            # تجميع البيانات حسب اليوم في الأسبوع
            weekly_pattern = {}
            for date, quantity in daily_demand.items():
                day_of_week = date.weekday()  # 0=Monday, 6=Sunday
                if day_of_week not in weekly_pattern:
                    weekly_pattern[day_of_week] = []
                weekly_pattern[day_of_week].append(quantity)
            
            # حساب متوسط كل يوم في الأسبوع
            weekly_averages = {}
            for day, quantities in weekly_pattern.items():
                weekly_averages[day] = statistics.mean(quantities)
            
            # حساب المتوسط العام
            overall_average = statistics.mean(daily_demand.values())
            
            # حساب المؤشر الموسمي
            seasonal_indices = []
            for day in range(7):
                if day in weekly_averages:
                    index = weekly_averages[day] / overall_average
                    seasonal_indices.append(index)
            
            # إرجاع متوسط المؤشرات
            return statistics.mean(seasonal_indices) if seasonal_indices else 1.0
            
        except Exception:
            return 1.0
    
    def _calculate_stock_out_frequency(self, daily_demand: Dict[datetime.date, float]) -> float:
        """حساب تكرار نفاد المخزون"""
        try:
            # هذا مثال مبسط - في التطبيق الحقيقي تحتاج لبيانات المخزون الفعلية
            zero_demand_days = sum([1 for q in daily_demand.values() if q == 0])
            total_days = len(daily_demand)
            
            return (zero_demand_days / total_days * 100) if total_days > 0 else 0
            
        except Exception:
            return 0
    
    def _calculate_fill_rate(self, daily_demand: Dict[datetime.date, float]) -> float:
        """حساب معدل الاستيفاء"""
        try:
            # هذا مثال مبسط - في التطبيق الحقيقي تحتاج لبيانات الطلبات الفعلية
            total_demand = sum(daily_demand.values())
            
            # افتراض 95% معدل استيفاء
            return 95.0 if total_demand > 0 else 0
            
        except Exception:
            return 100.0
    
    def _calculate_safety_stock(
        self,
        metrics: InventoryMetrics,
        lead_time_days: int,
        service_level: float
    ) -> float:
        """حساب مخزون الأمان"""
        try:
            # استخدام نموذج الخدمة_level
            z_score = self._get_z_score(service_level)
            
            # حساب التغير في الطلب خلال فترة التوريد
            demand_variation = metrics.demand_std * math.sqrt(lead_time_days)
            
            # حساب مخزون الأمان
            safety_stock = z_score * demand_variation
            
            # تطبيق مضاعف حسب نمط الطلب
            if metrics.demand_cv > 0.5:  # طلب عالي التغير
                safety_stock *= 1.3
            elif metrics.demand_cv < 0.2:  # طلب مستقر
                safety_stock *= 0.9
            
            return max(safety_stock, metrics.average_demand * lead_time_days * 0.1)  # حد أدنى 10%
            
        except Exception:
            return 0
    
    def _get_z_score(self, service_level: float) -> float:
        """الحصول على Z-score لمستوى الخدمة"""
        # جدول مبسط لـ Z-scores
        z_scores = {
            0.90: 1.28, 0.95: 1.65, 0.97: 1.88, 0.99: 2.33, 0.999: 3.09
        }
        
        # البحث عن أقرب مستوى خدمة
        closest_level = min(z_scores.keys(), key=lambda x: abs(x - service_level))
        return z_scores[closest_level]
    
    def _calculate_confidence_level(
        self,
        metrics: InventoryMetrics,
        current_stock: float,
        reorder_point: float
    ) -> float:
        """حساب مستوى الثقة"""
        try:
            if reorder_point <= 0:
                return 50.0
            
            # حساب المسافة من نقطة إعادة الطلب
            distance_ratio = max(0, (current_stock - reorder_point) / reorder_point)
            
            # حساب الثقة بناءً على مسافة المخزون ومستوى التغير
            confidence = 50 + (distance_ratio * 30)  # بدء من 50%
            
            # تطبيق تعديل حسب مستوى التغير
            if metrics.demand_cv > 0.5:
                confidence *= 0.9  # تقليل الثقة مع ارتفاع التغير
            elif metrics.demand_cv < 0.2:
                confidence *= 1.1  # زيادة الثقة مع انخفاض التغير
            
            return min(100, max(0, confidence))
            
        except Exception:
            return 50.0
    
    def _aggregate_daily_demand(self, demand_data: List[DemandData]) -> Dict[datetime.date, float]:
        """تجميع الطلب اليومي"""
        daily_demand = {}
        for demand_point in demand_data:
            date_key = demand_point.date.date()
            daily_demand[date_key] = daily_demand.get(date_key, 0) + demand_point.quantity
        return daily_demand
    
    def _simple_average_forecast(
        self,
        daily_demand: Dict[datetime.date, float],
        forecast_days: int
    ) -> List[float]:
        """التنبؤ بالمتوسط البسيط"""
        if not daily_demand:
            return [0] * forecast_days
        
        avg_demand = statistics.mean(daily_demand.values())
        return [avg_demand] * forecast_days
    
    def _moving_average_forecast(
        self,
        daily_demand: Dict[datetime.date, float],
        forecast_days: int
    ) -> List[float]:
        """التنبؤ بالمتوسط المتحرك"""
        if len(daily_demand) < 7:
            return self._simple_average_forecast(daily_demand, forecast_days)
        
        # حساب المتوسط المتحرك لآخر 7 أيام
        quantities = list(daily_demand.values())
        recent_avg = statistics.mean(quantities[-7:])
        return [recent_avg] * forecast_days
    
    def _exponential_smoothing_forecast(
        self,
        daily_demand: Dict[datetime.date, float],
        forecast_days: int
    ) -> List[float]:
        """التنبؤ بالتمهيد الأسي"""
        if not daily_demand:
            return [0] * forecast_days
        
        quantities = list(daily_demand.values())
        alpha = 0.3  # معلمة التمهيد
        
        # حساب القيمة المسلسة
        smoothed_value = quantities[0]
        for quantity in quantities[1:]:
            smoothed_value = alpha * quantity + (1 - alpha) * smoothed_value
        
        return [smoothed_value] * forecast_days
    
    def _seasonal_arima_forecast(
        self,
        daily_demand: Dict[datetime.date, float],
        forecast_days: int
    ) -> List[float]:
        """التنبؤ بنموذج ARIMA الموسمي (مبسط)"""
        # تطبيق نموذج مبسط للتنبؤ الموسمي
        return self._exponential_smoothing_forecast(daily_demand, forecast_days)
    
    def _calculate_confidence_intervals(
        self,
        daily_demand: Dict[datetime.date, float],
        forecast: List[float],
        forecast_days: int
    ) -> List[Tuple[float, float]]:
        """حساب فترات الثقة"""
        if not daily_demand:
            return [(0, 0)] * forecast_days
        
        # حساب الانحراف المعياري للتنبؤ
        historical_values = list(daily_demand.values())
        std_dev = statistics.stdev(historical_values) if len(historical_values) > 1 else 0
        
        confidence_factor = 1.96  # 95% ثقة
        
        intervals = []
        for pred in forecast:
            margin = confidence_factor * std_dev
            lower = max(0, pred - margin)
            upper = pred + margin
            intervals.append((lower, upper))
        
        return intervals
    
    def _evaluate_forecast_quality(
        self,
        historical_data: Dict[datetime.date, float],
        forecast: List[float]
    ) -> Dict[str, float]:
        """تقييم جودة التنبؤ"""
        try:
            historical_values = list(historical_data.values())
            
            if len(historical_values) < 3:
                return {"quality_score": 50.0, "stability": "unknown"}
            
            # حساب معامل التغير
            cv = statistics.stdev(historical_values) / statistics.mean(historical_values)
            
            # تقييم الاستقرار
            if cv < 0.2:
                stability = "very_stable"
                quality_score = 90
            elif cv < 0.4:
                stability = "stable"
                quality_score = 75
            elif cv < 0.6:
                stability = "moderate"
                quality_score = 60
            else:
                stability = "volatile"
                quality_score = 40
            
            return {
                "quality_score": quality_score,
                "stability": stability,
                "coefficient_of_variation": round(cv, 3),
                "data_points": len(historical_values)
            }
            
        except Exception:
            return {"quality_score": 50.0, "stability": "unknown"}
    
    def _analyze_turnover_performance(self, turnover_rate: float) -> str:
        """تحليل أداء دوران المخزون"""
        if turnover_rate >= 12:  # دوران شهري أو أفضل
            return "excellent"
        elif turnover_rate >= 6:  # دوران كل شهرين
            return "good"
        elif turnover_rate >= 3:  # دوران كل 4 أشهر
            return "acceptable"
        elif turnover_rate >= 1:  # دوران سنوي
            return "poor"
        else:
            return "very_poor"
    
    def _generate_turnover_recommendations(
        self,
        turnover_rate: float,
        performance: str
    ) -> List[str]:
        """توليد توصيات لتحسين دوران المخزون"""
        recommendations = []
        
        if performance == "excellent":
            recommendations.append("الأداء ممتاز - حافظ على الاستراتيجية الحالية")
        elif performance == "good":
            recommendations.append("الأداء جيد - يمكن تحسينه بزيادة الترويج")
        elif performance == "acceptable":
            recommendations.append("الأداء مقبول - فكر في تقليل المخزون أو زيادة المبيعات")
        elif performance == "poor":
            recommendations.append("الأداء ضعيف - ضرورة مراجعة استراتيجية المخزون")
            recommendations.append("فكر في تنفيذ حملات ترويجية لزيادة المبيعات")
        else:
            recommendations.append("الأداء ضعيف جداً - ضرورة اتخاذ إجراءات فورية")
            recommendations.append("راجع منتجات بطيئة الحركة")
            recommendations.append("فكر في تخفيض المخزون أو إعادته للمزود")
        
        return recommendations
    
    def _generate_abc_recommendations(self, analysis: Dict[str, Any]) -> List[str]:
        """توليد توصيات لتحليل ABC"""
        recommendations = []
        
        a_products = analysis.get("A", {})
        b_products = analysis.get("B", {})
        c_products = analysis.get("C", {})
        
        if a_products["value_percentage"] < 70:
            recommendations.append("فئة A لا تحقق 70% من القيمة - راجع تصنيف المنتجات")
        
        if c_products["count"] > 50:  # أكثر من 50% من المنتجات
            recommendations.append("عدد كبير من منتجات فئة C - فكر في تبسيط التشكيلة")
            recommendations.append("راجع منتجات فئة C للتخلص من المنتجات البطيئة")
        
        if b_products["value_percentage"] < 15:
            recommendations.append("فئة B تحقق أقل من 15% - قد تحتاج لإعادة تصنيف")
        
        return recommendations

# إنشاء مثيل عام من الحاسبة
inventory_calculator = InventoryCalculator()