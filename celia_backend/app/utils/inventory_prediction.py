"""
نظام التنبؤ الذكي بالمخزون وتحسين مستويات الطلب
يتضمن نماذج التنبؤ بالمخزون وتحسين مستويات الطلب ونظام التجديد التلقائي
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta, date
from typing import Dict, List, Tuple, Any, Optional, Union
import warnings
import logging
from collections import defaultdict, deque
from dataclasses import dataclass
from enum import Enum

# مكتبات التحليل والتنبؤ
from sklearn.preprocessing import StandardScaler, MinMaxScaler
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error
import joblib

# مكتبات التحسين
from scipy import optimize
from scipy.stats import norm

# إعدادات
warnings.filterwarnings('ignore')
logger = logging.getLogger(__name__)


class InventoryCategory(Enum):
    """تصنيفات المخزون"""
    FAST_MOVING = "سريع الحركة"
    SLOW_MOVING = "بطيء الحركة"
    SEASONAL = "موسمي"
    NEW_PRODUCT = "منتج جديد"
    DISCONTINUED = "متوقف"


class ReorderStrategy(Enum):
    """استراتيجيات إعادة الطلب"""
    FIXED_ORDER = "كمية ثابتة"
    FIXED_PERIOD = "فترة ثابتة"
    SAFETY_STOCK = "مخزون أمان"
    ABC_ANALYSIS = "تحليل ABC"
    JIT = "في الوقت المناسب"


@dataclass
class InventoryItem:
    """عنصر المخزون"""
    sku: str
    name: str
    category: InventoryCategory
    current_stock: float
    unit_cost: float
    lead_time_days: int
    min_stock_level: float
    max_stock_level: float
    safety_stock: float = 0.0
    reorder_point: float = 0.0
    reorder_quantity: float = 0.0


@dataclass
class DemandForecast:
    """توقع الطلب"""
    item_id: str
    period_start: date
    period_end: date
    predicted_demand: float
    confidence_level: float
    prediction_method: str


class InventoryPredictionEngine:
    """محرك التنبؤ بالمخزون الذكي"""
    
    def __init__(self, confidence_level: float = 0.95):
        """
        تهيئة محرك التنبؤ
        
        Args:
            confidence_level: مستوى الثقة في التنبؤات
        """
        self.confidence_level = confidence_level
        self.inventory_data = {}
        self.demand_models = {}
        self.optimization_models = {}
        self.abc_analysis_data = {}
        
    def load_inventory_data(self, inventory_items: List[InventoryItem]):
        """
        تحميل بيانات المخزون
        
        Args:
            inventory_items: قائمة عناصر المخزون
        """
        logger.info(f"تحميل {len(inventory_items)} عنصر مخزون")
        
        for item in inventory_items:
            self.inventory_data[item.sku] = {
                'item': item,
                'demand_history': [],
                'stock_movements': [],
                'demand_forecasts': [],
                'optimization_results': {}
            }
        
        # إجراء تحليل ABC
        self._perform_abc_analysis()
        
        logger.info("اكتمل تحميل بيانات المخزون")
    
    def add_demand_data(self, sku: str, date: date, demand: float, 
                       stock_level: Optional[float] = None):
        """
        إضافة بيانات الطلب
        
        Args:
            sku: رمز المنتج
            date: التاريخ
            demand: كمية الطلب
            stock_level: مستوى المخزون (اختياري)
        """
        if sku not in self.inventory_data:
            logger.warning(f"SKU {sku} غير موجود في بيانات المخزون")
            return
        
        self.inventory_data[sku]['demand_history'].append({
            'date': date,
            'demand': demand,
            'stock_level': stock_level
        })
    
    def predict_demand(self, sku: str, forecast_periods: int = 30) -> DemandForecast:
        """
        التنبؤ بالطلب لمنتج معين
        
        Args:
            sku: رمز المنتج
            forecast_periods: عدد الفترات للتنبؤ
            
        Returns:
            توقعات الطلب
        """
        if sku not in self.inventory_data:
            raise ValueError(f"SKU {sku} غير موجود")
        
        demand_history = self.inventory_data[sku]['demand_history']
        if len(demand_history) < 7:
            # بيانات غير كافية، استخدم المتوسطات البسيطة
            return self._simple_forecast(demand_history, forecast_periods)
        
        # التنبؤ باستخدام النماذج المتقدمة
        return self._advanced_demand_forecast(sku, forecast_periods)
    
    def _simple_forecast(self, demand_history: List[Dict], forecast_periods: int) -> DemandForecast:
        """تنبؤ بسيط عند عدم كفاية البيانات"""
        if not demand_history:
            avg_demand = 0
        else:
            avg_demand = np.mean([record['demand'] for record in demand_history])
        
        today = date.today()
        period_end = today + timedelta(days=forecast_periods)
        
        return DemandForecast(
            item_id="unknown",
            period_start=today,
            period_end=period_end,
            predicted_demand=avg_demand * forecast_periods,
            confidence_level=0.5,
            prediction_method="متوسط بسيط"
        )
    
    def _advanced_demand_forecast(self, sku: str, forecast_periods: int) -> DemandForecast:
        """تنبؤ متقدم باستخدام نماذج متعددة"""
        demand_data = self.inventory_data[sku]['demand_history']
        
        # تحضير البيانات
        df = pd.DataFrame(demand_data)
        df['date'] = pd.to_datetime(df['date'])
        df = df.sort_values('date')
        
        # إنشاء الميزات
        features_df = self._create_demand_features(df)
        
        # تطبيق نماذج التنبؤ المختلفة
        forecasts = {}
        
        # 1. المتوسط المتحرك
        forecasts['moving_average'] = self._moving_average_forecast(df, forecast_periods)
        
        # 2. النموذج الخطي
        forecasts['linear_trend'] = self._linear_trend_forecast(df, forecast_periods)
        
        # 3. النموذج الموسمي
        forecasts['seasonal'] = self._seasonal_forecast(df, forecast_periods)
        
        # 4. نموذج التعلم الآلي
        forecasts['ml_model'] = self._ml_forecast(df, forecast_periods)
        
        # دمج التنبؤات
        final_forecast = self._combine_forecasts(forecasts)
        
        today = date.today()
        period_end = today + timedelta(days=forecast_periods)
        
        return DemandForecast(
            item_id=sku,
            period_start=today,
            period_end=period_end,
            predicted_demand=final_forecast['demand'],
            confidence_level=final_forecast['confidence'],
            prediction_method="دمج متقدم"
        )
    
    def _create_demand_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """إنشاء ميزات إضافية للتنبؤ"""
        features_df = df.copy()
        
        # ميزات زمنية
        features_df['day_of_week'] = features_df['date'].dt.dayofweek
        features_df['month'] = features_df['date'].dt.month
        features_df['quarter'] = features_df['date'].dt.quarter
        features_df['is_weekend'] = (features_df['day_of_week'] >= 5).astype(int)
        
        # ميزات متحركة
        features_df['demand_ma_7'] = features_df['demand'].rolling(window=7).mean()
        features_df['demand_ma_14'] = features_df['demand'].rolling(window=14).mean()
        features_df['demand_ma_30'] = features_df['demand'].rolling(window=30).mean()
        
        # ميزات النمو
        features_df['demand_growth'] = features_df['demand'].pct_change()
        features_df['demand_lag_1'] = features_df['demand'].shift(1)
        features_df['demand_lag_7'] = features_df['demand'].shift(7)
        
        # ميزات التذبذب
        features_df['demand_volatility'] = features_df['demand'].rolling(window=7).std()
        
        return features_df.dropna()
    
    def _moving_average_forecast(self, df: pd.DataFrame, periods: int) -> Dict[str, float]:
        """تنبؤ بالمتوسط المتحرك"""
        # استخدام متوسط 14 يوم للتنبؤ
        window = min(14, len(df) // 2)
        recent_avg = df['demand'].tail(window).mean()
        
        total_forecast = recent_avg * periods
        
        return {
            'demand': total_forecast,
            'confidence': min(0.9, 0.7 + (len(df) / 100))
        }
    
    def _linear_trend_forecast(self, df: pd.DataFrame, periods: int) -> Dict[str, float]:
        """تنبؤ بالاتجاه الخطي"""
        if len(df) < 3:
            return {'demand': df['demand'].mean() * periods, 'confidence': 0.6}
        
        # حساب الاتجاه
        x = np.arange(len(df))
        y = df['demand'].values
        
        # الانحدار الخطي البسيط
        slope, intercept = np.polyfit(x, y, 1)
        
        # التنبؤ
        future_x = np.arange(len(df), len(df) + periods)
        future_demand = slope * future_x + intercept
        total_forecast = np.sum(future_demand)
        
        # حساب الثقة بناءً على جودة الملاءمة
        r_squared = np.corrcoef(x, y)[0, 1] ** 2
        confidence = min(0.9, max(0.5, r_squared))
        
        return {
            'demand': max(0, total_forecast),  # التأكد من عدم وجود قيم سالبة
            'confidence': confidence
        }
    
    def _seasonal_forecast(self, df: pd.DataFrame, periods: int) -> Dict[str, float]:
        """تنبؤ موسمي"""
        if len(df) < 30:  # أقل من شهر من البيانات
            return {'demand': df['demand'].mean() * periods, 'confidence': 0.6}
        
        # حساب المعاملات الموسمية الشهرية
        monthly_factors = df.groupby(df['date'].dt.month)['demand'].mean()
        overall_mean = df['demand'].mean()
        seasonal_factors = (monthly_factors / overall_mean).to_dict()
        
        # التنبؤ بناءً على الأنماط الموسمية
        total_forecast = 0
        current_date = datetime.now()
        
        for i in range(periods):
            future_date = current_date + timedelta(days=i)
            month = future_date.month
            seasonal_factor = seasonal_factors.get(month, 1.0)
            predicted_daily = overall_mean * seasonal_factor
            total_forecast += predicted_daily
        
        return {
            'demand': total_forecast,
            'confidence': 0.8 if len(df) > 90 else 0.7
        }
    
    def _ml_forecast(self, df: pd.DataFrame, periods: int) -> Dict[str, float]:
        """تنبؤ باستخدام التعلم الآلي"""
        if len(df) < 20:
            return {'demand': df['demand'].mean() * periods, 'confidence': 0.7}
        
        # تحضير البيانات
        features_df = self._create_demand_features(df)
        if len(features_df) < 10:
            return {'demand': df['demand'].mean() * periods, 'confidence': 0.7}
        
        # تحديد الميزات والأهداف
        feature_columns = [col for col in features_df.columns 
                          if col not in ['date', 'demand'] and not features_df[col].isna().all()]
        
        X = features_df[feature_columns]
        y = features_df['demand']
        
        # إزالة القيم المفقودة
        mask = ~(X.isna().any(axis=1) | y.isna())
        X_clean = X[mask]
        y_clean = y[mask]
        
        if len(X_clean) < 5:
            return {'demand': df['demand'].mean() * periods, 'confidence': 0.7}
        
        # تدريب نموذج Random Forest
        model = RandomForestRegressor(n_estimators=50, random_state=42)
        model.fit(X_clean, y_clean)
        
        # التنبؤ (مبسط - يتطلب تنفيذ أكثر تعقيداً للتنبؤ الفعلي)
        recent_avg = y_clean.tail(min(7, len(y_clean))).mean()
        total_forecast = recent_avg * periods
        
        # حساب الثقة بناءً على أداء النموذج
        predictions = model.predict(X_clean)
        mae = mean_absolute_error(y_clean, predictions)
        confidence = max(0.5, 1 - (mae / y_clean.mean())) if y_clean.mean() > 0 else 0.5
        
        return {
            'demand': max(0, total_forecast),
            'confidence': min(0.95, confidence)
        }
    
    def _combine_forecasts(self, forecasts: Dict[str, Dict[str, float]]) -> Dict[str, float]:
        """دمج تنبؤات متعددة"""
        if not forecasts:
            return {'demand': 0, 'confidence': 0}
        
        # حساب المتوسط المرجح
        weights = [forecast['confidence'] for forecast in forecasts.values()]
        forecasts_values = [forecast['demand'] for forecast in forecasts.values()]
        
        if sum(weights) == 0:
            combined_demand = np.mean(forecasts_values)
            combined_confidence = np.mean([f['confidence'] for f in forecasts.values()])
        else:
            weighted_sum = sum(w * v for w, v in zip(weights, forecasts_values))
            weight_sum = sum(weights)
            combined_demand = weighted_sum / weight_sum
            combined_confidence = np.mean(weights)
        
        return {
            'demand': combined_demand,
            'confidence': combined_confidence
        }
    
    def optimize_inventory_levels(self, sku: str, target_service_level: float = 0.95) -> Dict[str, Any]:
        """
        تحسين مستويات المخزون
        
        Args:
            sku: رمز المنتج
            target_service_level: مستوى الخدمة المستهدف
            
        Returns:
            مستويات المخزون المحسنة
        """
        if sku not in self.inventory_data:
            raise ValueError(f"SKU {sku} غير موجود")
        
        item_data = self.inventory_data[sku]
        item = item_data['item']
        demand_history = item_data['demand_history']
        
        if len(demand_history) < 7:
            logger.warning(f"بيانات غير كافية لتحسين SKU {sku}")
            return self._basic_optimization(item)
        
        # حساب معاملات الطلب
        demand_analysis = self._analyze_demand_patterns(demand_history)
        
        # حساب المخزون الآمن
        demand_std = demand_analysis.get('daily_std', demand_analysis.get('daily_std', 0))
        safety_stock = self._calculate_safety_stock(
            demand_std, 
            item.lead_time_days, 
            target_service_level
        )
        
        # حساب نقطة إعادة الطلب
        reorder_point = self._calculate_reorder_point(
            demand_analysis['daily_avg'],
            item.lead_time_days,
            safety_stock
        )
        
        # حساب الكمية الاقتصادية للطلب
        economic_order_qty = self._calculate_economic_order_quantity(
            demand_analysis['annual_demand'],
            item.unit_cost
        )
        
        # تحديد الكمية المثلى للطلب
        optimal_order_qty = max(
            reorder_point - item.current_stock + safety_stock,
            economic_order_qty,
            item.min_stock_level
        )
        
        optimization_result = {
            'sku': sku,
            'current_stock': item.current_stock,
            'recommended_min_stock': reorder_point,
            'recommended_max_stock': reorder_point + optimal_order_qty,
            'safety_stock': safety_stock,
            'reorder_point': reorder_point,
            'optimal_order_quantity': optimal_order_qty,
            'service_level': target_service_level,
            'demand_analysis': demand_analysis
        }
        
        # حفظ النتائج
        item_data['optimization_results'] = optimization_result
        
        return optimization_result
    
    def _analyze_demand_patterns(self, demand_history: List[Dict]) -> Dict[str, Any]:
        """تحليل أنماط الطلب"""
        df = pd.DataFrame(demand_history)
        
        daily_demand = df['demand']
        
        return {
            'daily_avg': daily_demand.mean(),
            'daily_std': daily_demand.std(),
            'annual_demand': daily_demand.sum() * (365 / len(daily_demand)),
            'demand_variability': daily_demand.std() / daily_demand.mean() if daily_demand.mean() > 0 else 0,
            'trend': self._calculate_demand_trend(df),
            'seasonality': self._detect_seasonality(df)
        }
    
    def _calculate_demand_trend(self, df: pd.DataFrame) -> str:
        """حساب اتجاه الطلب"""
        if len(df) < 10:
            return "غير محدد"
        
        x = np.arange(len(df))
        y = df['demand'].values
        
        slope, _ = np.polyfit(x, y, 1)
        
        if abs(slope) < 0.1:
            return "مستقر"
        elif slope > 0:
            return "صاعد"
        else:
            return "هابط"
    
    def _detect_seasonality(self, df: pd.DataFrame) -> Dict[str, Any]:
        """كشف الموسمية"""
        if len(df) < 30:
            return {'type': 'غير محددة', 'strength': 0}
        
        # تحليل بسيط للموسمية
        df['month'] = pd.to_datetime(df['date']).dt.month
        monthly_avg = df.groupby('month')['demand'].mean()
        
        # حساب معامل الموسمية
        seasonal_index = monthly_avg.std() / monthly_avg.mean() if monthly_avg.mean() > 0 else 0
        
        season_type = "قوية" if seasonal_index > 0.3 else "متوسطة" if seasonal_index > 0.1 else "ضعيفة"
        
        return {
            'type': season_type,
            'strength': seasonal_index,
            'peak_month': monthly_avg.idxmax(),
            'low_month': monthly_avg.idxmin()
        }
    
    def _calculate_safety_stock(self, demand_std: float, lead_time: int, service_level: float) -> float:
        """حساب المخزون الآمن"""
        if demand_std == 0 or lead_time == 0:
            return 0
        
        # Z-score للخدمة المطلوبة
        z_score = norm.ppf(service_level)
        
        # معادلة المخزون الآمن
        safety_stock = z_score * demand_std * np.sqrt(lead_time)
        
        return max(0, safety_stock)
    
    def _calculate_reorder_point(self, daily_demand: float, lead_time: int, safety_stock: float) -> float:
        """حساب نقطة إعادة الطلب"""
        # الطلب خلال فترة التوريد + المخزون الآمن
        reorder_point = daily_demand * lead_time + safety_stock
        
        return max(0, reorder_point)
    
    def _calculate_economic_order_quantity(self, annual_demand: float, unit_cost: float) -> float:
        """حساب الكمية الاقتصادية للطلب"""
        # تبسيط معادلة EOQ (نحتاج لتكلفة الطلب لكننا نفترضها كنسبة)
        ordering_cost_ratio = 0.05  # 5% من تكلفة الوحدة
        
        if annual_demand == 0 or unit_cost == 0:
            return 0
        
        # EOQ مبسط
        eoq = np.sqrt((2 * annual_demand * unit_cost * ordering_cost_ratio) / unit_cost)
        
        return max(1, eoq)  # الحد الأدنى طلبية وحدة واحدة
    
    def _basic_optimization(self, item: InventoryItem) -> Dict[str, Any]:
        """تحسين أساسي للبيانات المحدودة"""
        return {
            'sku': item.sku,
            'current_stock': item.current_stock,
            'recommended_min_stock': item.min_stock_level,
            'recommended_max_stock': item.max_stock_level,
            'safety_stock': item.safety_stock,
            'reorder_point': item.reorder_point,
            'optimal_order_quantity': item.reorder_quantity,
            'service_level': 0.95,
            'note': 'تحسين أساسي بناءً على الإعدادات المحددة مسبقاً'
        }
    
    def _perform_abc_analysis(self):
        """إجراء تحليل ABC"""
        total_value = 0
        sku_values = {}
        
        # حساب القيمة السنوية لكل منتج
        for sku, data in self.inventory_data.items():
            item = data['item']
            
            # تقدير الطلب السنوي (مبسط)
            if data['demand_history']:
                daily_avg = np.mean([record['demand'] for record in data['demand_history']])
                annual_demand = daily_avg * 365
            else:
                annual_demand = 1000  # افتراضي
            
            annual_value = annual_demand * item.unit_cost
            total_value += annual_value
            sku_values[sku] = annual_value
        
        # ترتيب المنتجات حسب القيمة
        sorted_skus = sorted(sku_values.items(), key=lambda x: x[1], reverse=True)
        
        # تصنيف ABC
        cumulative_value = 0
        self.abc_analysis_data = {}
        
        for sku, value in sorted_skus:
            cumulative_value += value
            percentage = (cumulative_value / total_value) * 100
            
            if percentage <= 80:
                category = 'A'  # 80% من القيمة
            elif percentage <= 95:
                category = 'B'  # 15% إضافية من القيمة
            else:
                category = 'C'  # 5% المتبقية
            
            self.abc_analysis_data[sku] = {
                'category': category,
                'annual_value': value,
                'cumulative_percentage': percentage
            }
        
        logger.info("اكتمل تحليل ABC")
    
    def get_abc_classification(self) -> Dict[str, Any]:
        """الحصول على تصنيف ABC"""
        return self.abc_analysis_data
    
    def generate_reorder_recommendations(self, target_date: Optional[date] = None) -> List[Dict[str, Any]]:
        """
        توليد توصيات إعادة الطلب
        
        Args:
            target_date: التاريخ المستهدف (افتراضي: اليوم)
            
        Returns:
            قائمة توصيات إعادة الطلب
        """
        if target_date is None:
            target_date = date.today()
        
        recommendations = []
        
        for sku, data in self.inventory_data.items():
            item = data['item']
            optimization = data.get('optimization_results', {})
            
            if not optimization:
                # تحسين سريع إذا لم يتم تحسين مسبقاً
                optimization = self.optimize_inventory_levels(sku)
            
            # تقييم مستوى المخزون الحالي
            current_stock = item.current_stock
            reorder_point = optimization.get('reorder_point', 0)
            
            # تحديد ما إذا كان يحتاج إعادة طلب
            needs_reorder = current_stock <= reorder_point
            
            if needs_reorder:
                recommended_qty = optimization.get('optimal_order_quantity', item.reorder_quantity)
                estimated_cost = recommended_qty * item.unit_cost
                
                recommendation = {
                    'sku': sku,
                    'product_name': item.name,
                    'current_stock': current_stock,
                    'reorder_point': reorder_point,
                    'recommended_quantity': recommended_qty,
                    'estimated_cost': estimated_cost,
                    'urgency': 'عالي' if current_stock < reorder_point * 0.5 else 'متوسط',
                    'abc_category': self.abc_analysis_data.get(sku, {}).get('category', 'C'),
                    'lead_time_days': item.lead_time_days,
                    'expected_stockout_date': self._predict_stockout_date(item, optimization),
                    'justification': self._generate_reorder_justification(item, current_stock, reorder_point)
                }
                
                recommendations.append(recommendation)
        
        # ترتيب التوصيات حسب الأولوية
        recommendations.sort(key=lambda x: (
            x['abc_category'] == 'A',
            x['urgency'] == 'عالي',
            x['estimated_cost']
        ), reverse=True)
        
        return recommendations
    
    def _predict_stockout_date(self, item: InventoryItem, optimization: Dict[str, Any]) -> Optional[date]:
        """توقع تاريخ نفاد المخزون"""
        # تقدير استهلاك يومي
        demand_history = self.inventory_data.get(item.sku, {}).get('demand_history', [])
        if not demand_history:
            return None
        
        daily_consumption = np.mean([record['demand'] for record in demand_history])
        
        if daily_consumption <= 0:
            return None
        
        days_until_stockout = item.current_stock / daily_consumption
        
        return date.today() + timedelta(days=int(days_until_stockout))
    
    def _generate_reorder_justification(self, item: InventoryItem, 
                                      current_stock: float, reorder_point: float) -> str:
        """توليد تبرير لإعادة الطلب"""
        if current_stock <= 0:
            return f"نفاد المخزون - الطلب العاجل"
        elif current_stock < reorder_point * 0.3:
            return f"مخزون منخفض جداً ({current_stock:.0f} وحدة)"
        elif current_stock < reorder_point:
            return f"وصل إلى نقطة إعادة الطلب ({current_stock:.0f} / {reorder_point:.0f})"
        else:
            return "إعادة طلب دورية"
    
    def simulate_inventory_scenarios(self, sku: str, scenarios: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        محاكاة سيناريوهات المخزون المختلفة
        
        Args:
            sku: رمز المنتج
            scenarios: قائمة السيناريوهات
            
        Returns:
            نتائج المحاكاة
        """
        if sku not in self.inventory_data:
            raise ValueError(f"SKU {sku} غير موجود")
        
        item = self.inventory_data[sku]['item']
        demand_history = self.inventory_data[sku]['demand_history']
        
        # حساب معاملات الطلب الحالية
        if demand_history:
            daily_demand = np.mean([record['demand'] for record in demand_history])
            demand_std = np.std([record['demand'] for record in demand_history])
        else:
            daily_demand = 0
            demand_std = 0
        
        simulation_results = {}
        
        for i, scenario in enumerate(scenarios):
            scenario_name = scenario.get('name', f'سيناريو {i+1}')
            
            # معاملات السيناريو
            demand_multiplier = scenario.get('demand_multiplier', 1.0)
            lead_time_days = scenario.get('lead_time_days', item.lead_time_days)
            initial_stock = scenario.get('initial_stock', item.current_stock)
            simulation_days = scenario.get('simulation_days', 90)
            
            # محاكاة الطلب والمخزون
            stock_levels = []
            stockouts = 0
            total_holding_cost = 0
            total_order_cost = 0
            total_backorder_cost = 0
            
            current_stock = initial_stock
            optimization = self.optimize_inventory_levels(sku)
            reorder_point = optimization.get('reorder_point', 0)
            
            for day in range(simulation_days):
                # طلب يومي
                daily_demand_sim = max(0, np.random.normal(
                    daily_demand * demand_multiplier,
                    demand_std * demand_multiplier
                ))
                
                # تحديث المخزون
                current_stock -= daily_demand_sim
                
                # تسجيل النقص
                if current_stock < 0:
                    stockouts += abs(current_stock)
                    total_backorder_cost += abs(current_stock) * 10  # تكلفة افتراضية لكل وحدة منقضية
                    current_stock = 0
                
                stock_levels.append(current_stock)
                
                # حساب تكلفة الاحتفاظ
                total_holding_cost += current_stock * 0.05  # تكلفة افتراضية للاحتفاظ
                
                # فحص الحاجة لإعادة الطلب
                if current_stock <= reorder_point:
                    # إعادة طلب
                    order_quantity = optimization.get('optimal_order_quantity', 100)
                    current_stock += order_quantity
                    total_order_cost += order_quantity * 0.1  # تكلفة افتراضية للطلب
                
                # وصول الطلب الجديد (بعد فترة التوريد)
                if day >= lead_time_days and 'pending_orders' not in locals():
                    pass  # تبسيط - في التطبيق العملي نتبع تتبع الطلبات المعلقة
            
            # حساب مؤشرات الأداء
            simulation_results[scenario_name] = {
                'average_stock_level': np.mean(stock_levels),
                'stockout_frequency': stockouts,
                'total_holding_cost': total_holding_cost,
                'total_order_cost': total_order_cost,
                'total_backorder_cost': total_backorder_cost,
                'total_cost': total_holding_cost + total_order_cost + total_backorder_cost,
                'service_level': (simulation_days - min(simulation_days, stockouts)) / simulation_days * 100,
                'stock_turnover': (daily_demand * demand_multiplier * simulation_days) / max(1, np.mean(stock_levels))
            }
        
        return simulation_results
    
    def calculate_inventory_metrics(self) -> Dict[str, Any]:
        """حساب مؤشرات الأداء الرئيسية للمخزون"""
        total_items = len(self.inventory_data)
        total_value = 0
        total_demand = 0
        
        items_at_risk = []
        fast_moving_items = []
        slow_moving_items = []
        
        for sku, data in self.inventory_data.items():
            item = data['item']
            demand_history = data['demand_history']
            
            # القيمة الإجمالية للمخزون
            item_value = item.current_stock * item.unit_cost
            total_value += item_value
            
            # حساب الطلب السنوي
            if demand_history:
                annual_demand = sum(record['demand'] for record in demand_history) * (365 / len(demand_history))
                total_demand += annual_demand
                
                # تحليل سرعة الحركة
                daily_avg = annual_demand / 365
                if daily_avg > 5:
                    fast_moving_items.append(sku)
                elif daily_avg < 1:
                    slow_moving_items.append(sku)
            
            # تحديد العناصر المعرضة للخطر
            if demand_history:
                optimization = self.optimize_inventory_levels(sku)
                current_stock = item.current_stock
                reorder_point = optimization.get('reorder_point', 0)
                
                if current_stock <= reorder_point * 0.5:
                    items_at_risk.append({
                        'sku': sku,
                        'name': item.name,
                        'current_stock': current_stock,
                        'reorder_point': reorder_point,
                        'risk_level': 'عالي' if current_stock <= reorder_point * 0.2 else 'متوسط'
                    })
        
        # حساب المؤشرات
        inventory_metrics = {
            'total_items': total_items,
            'total_inventory_value': total_value,
            'total_annual_demand': total_demand,
            'items_at_risk': len(items_at_risk),
            'fast_moving_items': len(fast_moving_items),
            'slow_moving_items': len(slow_moving_items),
            'abc_distribution': self._get_abc_distribution(),
            'average_lead_time': np.mean([data['item'].lead_time_days for data in self.inventory_data.values()]),
            'risk_details': items_at_risk,
            'fast_moving_details': fast_moving_items,
            'slow_moving_details': slow_moving_items,
            'performance_indicators': self._calculate_performance_indicators()
        }
        
        return inventory_metrics
    
    def _get_abc_distribution(self) -> Dict[str, str]:
        """الحصول على توزيع تصنيف ABC"""
        categories = {'A': 0, 'B': 0, 'C': 0}
        
        for data in self.abc_analysis_data.values():
            category = data['category']
            categories[category] += 1
        
        total = sum(categories.values())
        if total > 0:
            return {
                'A': f"{(categories['A'] / total * 100):.1f}%",
                'B': f"{(categories['B'] / total * 100):.1f}%",
                'C': f"{(categories['C'] / total * 100):.1f}%"
            }
        else:
            return {'A': '0%', 'B': '0%', 'C': '0%'}
    
    def _calculate_performance_indicators(self) -> Dict[str, float]:
        """حساب مؤشرات الأداء"""
        indicators = {}
        
        # حساب دوران المخزون
        total_turns = 0
        valid_items = 0
        
        for data in self.inventory_data.values():
            item = data['item']
            demand_history = data['demand_history']
            
            if demand_history and item.current_stock > 0:
                annual_demand = sum(record['demand'] for record in demand_history) * (365 / len(demand_history))
                inventory_value = item.current_stock * item.unit_cost
                
                if inventory_value > 0:
                    turns = annual_demand * item.unit_cost / inventory_value
                    total_turns += turns
                    valid_items += 1
        
        indicators['average_inventory_turns'] = total_turns / valid_items if valid_items > 0 else 0
        
        # حساب متوسط مستوى الخدمة
        service_levels = []
        for sku in self.inventory_data:
            optimization = self.optimize_inventory_levels(sku)
            service_levels.append(optimization.get('service_level', 0.95))
        
        indicators['average_service_level'] = np.mean(service_levels) if service_levels else 0.95
        
        return indicators
    
    def generate_inventory_report(self, target_date: Optional[date] = None) -> Dict[str, Any]:
        """
        توليد تقرير شامل عن المخزون
        
        Args:
            target_date: التاريخ المستهدف
            
        Returns:
            تقرير شامل عن المخزون
        """
        if target_date is None:
            target_date = date.today()
        
        # جمع جميع البيانات
        metrics = self.calculate_inventory_metrics()
        reorder_recommendations = self.generate_reorder_recommendations(target_date)
        abc_analysis = self.get_abc_classification()
        
        # إنشاء التقرير
        report = {
            'report_date': target_date,
            'executive_summary': {
                'total_items': metrics['total_items'],
                'total_value': metrics['total_inventory_value'],
                'items_at_risk': metrics['items_at_risk'],
                'abc_a_items': len([item for item in abc_analysis.values() if item['category'] == 'A'])
            },
            'detailed_metrics': metrics,
            'reorder_recommendations': reorder_recommendations[:10],  # أهم 10 توصيات
            'abc_analysis': abc_analysis,
            'action_items': self._generate_action_items(metrics, reorder_recommendations),
            'trends_analysis': self._analyze_inventory_trends(),
            'cost_analysis': self._calculate_inventory_costs()
        }
        
        logger.info(f"تم إنشاء تقرير المخزون للتاريخ {target_date}")
        return report
    
    def _generate_action_items(self, metrics: Dict[str, Any], 
                              recommendations: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """توليد عناصر العمل المطلوبة"""
        action_items = []
        
        # إجراءات للعناصر المعرضة للخطر
        high_risk_items = [item for item in metrics['risk_details'] if item['risk_level'] == 'عالي']
        if high_risk_items:
            action_items.append({
                'priority': 'عاجل',
                'action': 'إعادة طلب فورية للعناصر عالية المخاطر',
                'items': [item['sku'] for item in high_risk_items],
                'estimated_cost': sum(item['current_stock'] * 10 for item in high_risk_items)  # تقدير
            })
        
        # إجراءات للمنتجات بطيئة الحركة
        if metrics['slow_moving_items'] > metrics['total_items'] * 0.2:
            action_items.append({
                'priority': 'متوسط',
                'action': 'مراجعة المنتجات بطيئة الحركة',
                'suggestion': 'تخفيض المخزون أو تحسين التسويق',
                'items_count': metrics['slow_moving_items']
            })
        
        # إجراءات لتحسين دوران المخزون
        if metrics['performance_indicators']['average_inventory_turns'] < 6:
            action_items.append({
                'priority': 'متوسط',
                'action': 'تحسين دوران المخزون',
                'suggestion': 'تقليل مستويات المخزون أو زيادة التسويق',
                'current_turns': metrics['performance_indicators']['average_inventory_turns']
            })
        
        return action_items
    
    def _analyze_inventory_trends(self) -> Dict[str, Any]:
        """تحليل اتجاهات المخزون"""
        trends = {}
        
        for sku, data in self.inventory_data.items():
            if len(data['demand_history']) > 30:
                recent_demand = np.mean([record['demand'] for record in data['demand_history'][-15:]])
                historical_demand = np.mean([record['demand'] for record in data['demand_history'][-30:-15]])
                
                trend_direction = 'مستقر'
                if recent_demand > historical_demand * 1.1:
                    trend_direction = 'صاعد'
                elif recent_demand < historical_demand * 0.9:
                    trend_direction = 'هابط'
                
                trends[sku] = {
                    'direction': trend_direction,
                    'change_percentage': ((recent_demand - historical_demand) / historical_demand * 100) if historical_demand > 0 else 0
                }
        
        return trends
    
    def _calculate_inventory_costs(self) -> Dict[str, Any]:
        """حساب تكاليف المخزون"""
        total_holding_cost = 0
        total_ordering_cost = 0
        total_stockout_cost = 0
        
        for data in self.inventory_data.values():
            item = data['item']
            # تقدير التكلفة (في التطبيق العملي ستكون أكثر دقة)
            total_holding_cost += item.current_stock * item.unit_cost * 0.25  # 25% تكلفة احتفاظ
            total_ordering_cost += item.lead_time_days * 10  # تكلفة افتراضية
            # تقدير تكلفة النفاد
            if item.current_stock < item.reorder_point:
                deficit = item.reorder_point - item.current_stock
                total_stockout_cost += deficit * item.unit_cost * 0.5
        
        return {
            'total_holding_cost': total_holding_cost,
            'total_ordering_cost': total_ordering_cost,
            'total_stockout_cost': total_stockout_cost,
            'total_inventory_cost': total_holding_cost + total_ordering_cost + total_stockout_cost,
            'cost_breakdown': {
                'holding_percentage': (total_holding_cost / (total_holding_cost + total_ordering_cost + total_stockout_cost) * 100) if (total_holding_cost + total_ordering_cost + total_stockout_cost) > 0 else 0,
                'ordering_percentage': (total_ordering_cost / (total_holding_cost + total_ordering_cost + total_stockout_cost) * 100) if (total_holding_cost + total_ordering_cost + total_stockout_cost) > 0 else 0,
                'stockout_percentage': (total_stockout_cost / (total_holding_cost + total_ordering_cost + total_stockout_cost) * 100) if (total_holding_cost + total_ordering_cost + total_stockout_cost) > 0 else 0
            }
        }
    
    def export_optimization_results(self, file_path: str):
        """تصدير نتائج التحسين"""
        results = {}
        
        for sku, data in self.inventory_data.items():
            if data.get('optimization_results'):
                results[sku] = data['optimization_results']
        
        # حفظ النتائج
        import json
        with open(file_path, 'w', encoding='utf-8') as f:
            json.dump(results, f, ensure_ascii=False, indent=2, default=str)
        
        logger.info(f"تم تصدير نتائج التحسين إلى {file_path}")


# مثال للاستخدام
def example_usage():
    """مثال على استخدام محرك التنبؤ بالمخزون"""
    
    # إنشاء عناصر مخزون تجريبية
    inventory_items = [
        InventoryItem(
            sku="PROD001",
            name="منتج أ",
            category=InventoryCategory.FAST_MOVING,
            current_stock=500,
            unit_cost=10.0,
            lead_time_days=7,
            min_stock_level=100,
            max_stock_level=1000,
            safety_stock=50,
            reorder_point=200,
            reorder_quantity=300
        ),
        InventoryItem(
            sku="PROD002",
            name="منتج ب",
            category=InventoryCategory.SEASONAL,
            current_stock=50,
            unit_cost=25.0,
            lead_time_days=14,
            min_stock_level=20,
            max_stock_level=200,
            safety_stock=10,
            reorder_point=40,
            reorder_quantity=80
        ),
        InventoryItem(
            sku="PROD003",
            name="منتج ج",
            category=InventoryCategory.SLOW_MOVING,
            current_stock=1000,
            unit_cost=5.0,
            lead_time_days=3,
            min_stock_level=50,
            max_stock_level=200,
            safety_stock=25,
            reorder_point=75,
            reorder_quantity=100
        )
    ]
    
    # إنشاء محرك التنبؤ
    engine = InventoryPredictionEngine()
    
    # تحميل بيانات المخزون
    engine.load_inventory_data(inventory_items)
    
    # إضافة بيانات طلب تاريخية
    base_date = date.today() - timedelta(days=90)
    
    # بيانات لـ PROD001
    for day in range(90):
        demand_date = base_date + timedelta(days=day)
        # طلب متغير للمنتج السريع
        base_demand = 20 + 5 * np.sin(2 * np.pi * day / 30)  # نمط شهري
        daily_demand = max(0, base_demand + np.random.normal(0, 3))
        engine.add_demand_data("PROD001", demand_date, daily_demand)
    
    # بيانات لـ PROD002
    for day in range(90):
        demand_date = base_date + timedelta(days=day)
        # طلب موسمي
        seasonal_factor = 1 + 0.5 * np.sin(2 * np.pi * day / 365)
        daily_demand = max(0, 8 * seasonal_factor + np.random.normal(0, 2))
        engine.add_demand_data("PROD002", demand_date, daily_demand)
    
    # بيانات لـ PROD003
    for day in range(90):
        demand_date = base_date + timedelta(days=day)
        # طلب قليل ومستقر
        daily_demand = max(0, 3 + np.random.normal(0, 1))
        engine.add_demand_data("PROD003", demand_date, daily_demand)
    
    # التنبؤ بالطلب
    forecast = engine.predict_demand("PROD001", 30)
    print(f"توقع الطلب لـ PROD001: {forecast.predicted_demand:.2f} وحدة")
    
    # تحسين مستويات المخزون
    optimization = engine.optimize_inventory_levels("PROD001")
    print(f"نقطة إعادة الطلب المحسنة: {optimization['reorder_point']:.2f}")
    
    # توليد توصيات إعادة الطلب
    recommendations = engine.generate_reorder_recommendations()
    print(f"عدد توصيات إعادة الطلب: {len(recommendations)}")
    
    # إنشاء التقرير
    report = engine.generate_inventory_report()
    print(f"قيمة المخزون الإجمالية: {report['executive_summary']['total_value']:,.2f}")
    
    return {
        'forecast': forecast,
        'optimization': optimization,
        'recommendations': recommendations,
        'report': report
    }


if __name__ == "__main__":
    # تشغيل المثال
    result = example_usage()
    print("تم تشغيل نظام التنبؤ بالمخزون بنجاح!")
    print(f"عدد المنتجات المعالجة: {len(result['report']['detailed_metrics'])}")