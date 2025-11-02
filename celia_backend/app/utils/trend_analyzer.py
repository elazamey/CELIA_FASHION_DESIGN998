"""
محلل الاتجاهات والأنماط المتقدم
يتضمن تحليل اتجاهات المبيعات اليومية/الشهرية/السنوية وكشف الأنماط والتوقعات
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Tuple, Any, Optional, Union
import warnings
import logging
from collections import defaultdict

# مكتبات التحليل الإحصائي
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.metrics import silhouette_score

# مكتبات التصور
try:
    import matplotlib.pyplot as plt
    import seaborn as sns
    PLOTTING_AVAILABLE = True
except ImportError:
    PLOTTING_AVAILABLE = False
    logging.warning("matplotlib/seaborn غير متاح")

# مكتبات إضافية
try:
    from scipy import stats
    from scipy.signal import find_peaks
    from statsmodels.tsa.seasonal import seasonal_decompose
    from statsmodels.tsa.stattools import adfuller
    SCIPY_AVAILABLE = True
except ImportError:
    SCIPY_AVAILABLE = False
    logging.warning("scipy/statsmodels غير متاح لبعض التحليلات")

warnings.filterwarnings('ignore')
logger = logging.getLogger(__name__)


class TrendAnalyzer:
    """محلل الاتجاهات والأنماط الذكي"""
    
    def __init__(self, confidence_level: float = 0.95):
        """
        تهيئة محلل الاتجاهات
        
        Args:
            confidence_level: مستوى الثقة للتحليل
        """
        self.confidence_level = confidence_level
        self.trends_data = {}
        self.patterns_data = {}
        self.market_insights = {}
        
    def analyze_daily_trends(self, data: pd.DataFrame, 
                           target_column: str = 'sales') -> Dict[str, Any]:
        """
        تحليل الاتجاهات اليومية
        
        Args:
            data: بيانات المبيعات
            target_column: عمود المبيعات
            
        Returns:
            تحليل شامل للاتجاهات اليومية
        """
        try:
            # التأكد من وجود عمود التاريخ
            if 'date' not in data.columns:
                data['date'] = pd.to_datetime(data.index)
            
            data = data.sort_values('date')
            
            # تحليل الاتجاه اليومي
            daily_analysis = {
                'daily_averages': self._calculate_daily_averages(data, target_column),
                'trend_direction': self._determine_trend_direction(data, target_column, 'daily'),
                'growth_patterns': self._analyze_growth_patterns(data, target_column, 'daily'),
                'volatility_patterns': self._analyze_volatility_patterns(data, target_column, 'daily'),
                'peak_low_analysis': self._analyze_peaks_and_lows(data, target_column, 'daily'),
                'correlation_analysis': self._analyze_correlations(data, target_column, 'daily'),
                'predictive_insights': self._generate_predictive_insights(data, target_column, 'daily')
            }
            
            self.trends_data['daily'] = daily_analysis
            return daily_analysis
            
        except Exception as e:
            logger.error(f"خطأ في تحليل الاتجاهات اليومية: {str(e)}")
            return {'error': str(e)}
    
    def analyze_monthly_trends(self, data: pd.DataFrame,
                             target_column: str = 'sales') -> Dict[str, Any]:
        """
        تحليل الاتجاهات الشهرية
        
        Args:
            data: بيانات المبيعات
            target_column: عمود المبيعات
            
        Returns:
            تحليل شامل للاتجاهات الشهرية
        """
        try:
            # تجميع البيانات شهرياً
            monthly_data = data.set_index('date').resample('M')[target_column].sum().reset_index()
            monthly_data['month'] = monthly_data['date'].dt.month
            monthly_data['year'] = monthly_data['date'].dt.year
            
            monthly_analysis = {
                'monthly_averages': self._calculate_monthly_averages(monthly_data, target_column),
                'seasonal_patterns': self._analyze_seasonal_patterns(monthly_data, target_column),
                'year_over_year_growth': self._calculate_year_over_year_growth(monthly_data, target_column),
                'monthly_trend_strength': self._calculate_trend_strength(monthly_data, target_column),
                'cyclical_analysis': self._analyze_cyclical_patterns(monthly_data, target_column),
                'monthly_volatility': self._analyze_monthly_volatility(monthly_data, target_column),
                'best_worst_months': self._identify_best_worst_months(monthly_data, target_column)
            }
            
            self.trends_data['monthly'] = monthly_analysis
            return monthly_analysis
            
        except Exception as e:
            logger.error(f"خطأ في تحليل الاتجاهات الشهرية: {str(e)}")
            return {'error': str(e)}
    
    def analyze_yearly_trends(self, data: pd.DataFrame,
                            target_column: str = 'sales') -> Dict[str, Any]:
        """
        تحليل الاتجاهات السنوية
        
        Args:
            data: بيانات المبيعات
            target_column: عمود المبيعات
            
        Returns:
            تحليل شامل للاتجاهات السنوية
        """
        try:
            # تجميع البيانات سنوياً
            yearly_data = data.set_index('date').resample('Y')[target_column].sum().reset_index()
            yearly_data['year'] = yearly_data['date'].dt.year
            
            yearly_analysis = {
                'yearly_performance': self._calculate_yearly_performance(yearly_data, target_column),
                'long_term_trends': self._analyze_long_term_trends(yearly_data, target_column),
                'growth_trajectory': self._calculate_growth_trajectory(yearly_data, target_column),
                'annual_growth_rates': self._calculate_annual_growth_rates(yearly_data, target_column),
                'trend_consistency': self._analyze_trend_consistency(yearly_data, target_column),
                'performance_ranking': self._rank_yearly_performance(yearly_data, target_column),
                'future_projections': self._generate_future_projections(yearly_data, target_column)
            }
            
            self.trends_data['yearly'] = yearly_analysis
            return yearly_analysis
            
        except Exception as e:
            logger.error(f"خطأ في تحليل الاتجاهات السنوية: {str(e)}")
            return {'error': str(e)}
    
    def detect_patterns(self, data: pd.DataFrame,
                       target_column: str = 'sales') -> Dict[str, Any]:
        """
        كشف الأنماط في البيانات
        
        Args:
            data: بيانات المبيعات
            target_column: عمود المبيعات
            
        Returns:
            أنماط مكتشفة في البيانات
        """
        try:
            patterns = {
                'time_based_patterns': self._detect_time_based_patterns(data, target_column),
                'value_patterns': self._detect_value_patterns(data, target_column),
                'behavioral_patterns': self._detect_behavioral_patterns(data, target_column),
                'clustering_patterns': self._detect_clustering_patterns(data, target_column),
                'anomaly_patterns': self._detect_anomaly_patterns(data, target_column),
                'cycle_patterns': self._detect_cycle_patterns(data, target_column)
            }
            
            self.patterns_data = patterns
            return patterns
            
        except Exception as e:
            logger.error(f"خطأ في كشف الأنماط: {str(e)}")
            return {'error': str(e)}
    
    def predict_demand(self, data: pd.DataFrame,
                      target_column: str = 'sales',
                      prediction_periods: int = 30) -> Dict[str, Any]:
        """
        توقعات الطلب
        
        Args:
            data: بيانات المبيعات
            target_column: عمود المبيعات
            prediction_periods: عدد الفترات للتنبؤ
            
        Returns:
            توقعات الطلب
        """
        try:
            predictions = {
                'short_term_demand': self._predict_short_term_demand(data, target_column, prediction_periods),
                'medium_term_demand': self._predict_medium_term_demand(data, target_column),
                'long_term_demand': self._predict_long_term_demand(data, target_column),
                'demand_patterns': self._identify_demand_patterns(data, target_column),
                'seasonal_demand': self._predict_seasonal_demand(data, target_column),
                'demand_volatility': self._analyze_demand_volatility(data, target_column),
                'demand_elasticity': self._analyze_demand_elasticity(data, target_column)
            }
            
            return predictions
            
        except Exception as e:
            logger.error(f"خطأ في توقعات الطلب: {str(e)}")
            return {'error': str(e)}
    
    def analyze_market_competition(self, 
                                 internal_data: pd.DataFrame,
                                 competitor_data: Optional[pd.DataFrame] = None) -> Dict[str, Any]:
        """
        تحليل المنافسة والسوق
        
        Args:
            internal_data: البيانات الداخلية
            competitor_data: بيانات المنافسين (اختياري)
            
        Returns:
            تحليل السوق والمنافسة
        """
        try:
            market_analysis = {
                'market_position': self._analyze_market_position(internal_data),
                'competitive_advantages': self._identify_competitive_advantages(internal_data),
                'market_trends': self._analyze_market_trends(internal_data),
                'opportunity_analysis': self._analyze_market_opportunities(internal_data),
                'threat_assessment': self._assess_market_threats(internal_data)
            }
            
            # تحليل مقارن إذا توفرت بيانات المنافسين
            if competitor_data is not None:
                market_analysis['competitive_comparison'] = self._compare_with_competitors(
                    internal_data, competitor_data)
            
            self.market_insights = market_analysis
            return market_analysis
            
        except Exception as e:
            logger.error(f"خطأ في تحليل السوق والمنافسة: {str(e)}")
            return {'error': str(e)}
    
    def _calculate_daily_averages(self, data: pd.DataFrame, target_column: str) -> Dict[str, float]:
        """حساب المتوسطات اليومية"""
        daily_stats = {
            'mean': data[target_column].mean(),
            'median': data[target_column].median(),
            'std': data[target_column].std(),
            'min': data[target_column].min(),
            'max': data[target_column].max(),
            'q25': data[target_column].quantile(0.25),
            'q75': data[target_column].quantile(0.75)
        }
        
        # تحليل حسب أيام الأسبوع
        data['day_of_week'] = data['date'].dt.dayofweek
        day_of_week_stats = data.groupby('day_of_week')[target_column].agg(['mean', 'std']).to_dict()
        
        return {
            'overall_stats': daily_stats,
            'day_of_week_patterns': day_of_week_stats
        }
    
    def _determine_trend_direction(self, data: pd.DataFrame, target_column: str, period: str) -> Dict[str, Any]:
        """تحديد اتجاه الاتجاه"""
        if len(data) < 2:
            return {'direction': 'غير محدد', 'strength': 0}
        
        # حساب الميلان
        x = np.arange(len(data))
        y = data[target_column].values
        
        slope, intercept, r_value, p_value, std_err = stats.linregress(x, y)
        
        # تحديد الاتجاه
        if abs(slope) < std_err:
            direction = 'مستقر'
            strength = 0
        elif slope > 0:
            direction = 'صاعد'
            strength = min(100, (slope / np.std(y)) * 100)
        else:
            direction = 'هابط'
            strength = min(100, abs(slope / np.std(y)) * 100)
        
        return {
            'direction': direction,
            'strength': strength,
            'slope': slope,
            'r_squared': r_value ** 2,
            'p_value': p_value,
            'confidence': 1 - p_value if p_value < 1 else 0
        }
    
    def _analyze_growth_patterns(self, data: pd.DataFrame, target_column: str, period: str) -> Dict[str, Any]:
        """تحليل أنماط النمو"""
        growth_rates = data[target_column].pct_change().dropna()
        
        patterns = {
            'average_growth_rate': growth_rates.mean() * 100,
            'growth_volatility': growth_rates.std() * 100,
            'positive_growth_days': (growth_rates > 0).sum(),
            'negative_growth_days': (growth_rates < 0).sum(),
            'max_growth_rate': growth_rates.max() * 100,
            'min_growth_rate': growth_rates.min() * 100,
            'growth_consistency': 1 - (growth_rates.std() / abs(growth_rates.mean())) if growth_rates.mean() != 0 else 0
        }
        
        return patterns
    
    def _analyze_volatility_patterns(self, data: pd.DataFrame, target_column: str, period: str) -> Dict[str, Any]:
        """تحليل أنماط التذبذب"""
        rolling_std = data[target_column].rolling(window=7).std()
        
        return {
            'average_volatility': rolling_std.mean(),
            'volatility_trend': self._determine_trend_direction(
                pd.DataFrame({'volatility': rolling_std}), 'volatility', period)['direction'],
            'high_volatility_periods': (rolling_std > rolling_std.mean() + rolling_std.std()).sum(),
            'low_volatility_periods': (rolling_std < rolling_std.mean() - rolling_std.std()).sum()
        }
    
    def _analyze_peaks_and_lows(self, data: pd.DataFrame, target_column: str, period: str) -> Dict[str, Any]:
        """تحليل الذروات والقيعان"""
        values = data[target_column].values
        
        if SCIPY_AVAILABLE:
            # إيجاد الذروات والقيعان
            peaks, _ = find_peaks(values)
            valleys, _ = find_peaks(-values)
            
            return {
                'peak_count': len(peaks),
                'valley_count': len(valleys),
                'peak_values': values[peaks].tolist() if len(peaks) > 0 else [],
                'valley_values': values[valleys].tolist() if len(valleys) > 0 else [],
                'average_peak_height': np.mean(values[peaks]) if len(peaks) > 0 else 0,
                'average_valley_depth': np.mean(values[valleys]) if len(valleys) > 0 else 0
            }
        else:
            # طريقة بديلة بدون scipy
            return {
                'peak_count': 0,
                'valley_count': 0,
                'peak_values': [],
                'valley_values': [],
                'average_peak_height': 0,
                'average_valley_depth': 0
            }
    
    def _analyze_correlations(self, data: pd.DataFrame, target_column: str, period: str) -> Dict[str, float]:
        """تحليل الارتباطات"""
        if SCIPY_AVAILABLE:
            # ارتباط مع الوقت
            time_numeric = (data['date'] - data['date'].min()).dt.days
            time_correlation = stats.pearsonr(time_numeric, data[target_column])[0]
            
            # ارتباط مع اليوم في الأسبوع
            day_correlation = stats.pearsonr(data['date'].dt.dayofweek, data[target_column])[0]
            
            # ارتباط مع الشهر
            month_correlation = stats.pearsonr(data['date'].dt.month, data[target_column])[0]
            
            return {
                'time_correlation': time_correlation,
                'day_of_week_correlation': day_correlation,
                'month_correlation': month_correlation,
                'trend_strength': abs(time_correlation)
            }
        else:
            return {
                'time_correlation': 0,
                'day_of_week_correlation': 0,
                'month_correlation': 0,
                'trend_strength': 0
            }
    
    def _generate_predictive_insights(self, data: pd.DataFrame, target_column: str, period: str) -> Dict[str, Any]:
        """توليد رؤى تنبؤية"""
        recent_data = data.tail(30)  # آخر 30 يوم
        historical_data = data.head(len(data) - 30)
        
        recent_mean = recent_data[target_column].mean()
        historical_mean = historical_data[target_column].mean()
        
        change_percent = ((recent_mean - historical_mean) / historical_mean) * 100 if historical_mean > 0 else 0
        
        return {
            'recent_vs_historical': change_percent,
            'trend_acceleration': self._calculate_acceleration(data, target_column),
            'predicted_next_week': recent_mean * (1 + change_percent/100),
            'confidence_level': self._calculate_prediction_confidence(data, target_column),
            'recommendation': self._generate_prediction_recommendation(change_percent)
        }
    
    def _calculate_acceleration(self, data: pd.DataFrame, target_column: str) -> float:
        """حساب تسارع الاتجاه"""
        if len(data) < 14:
            return 0
        
        # حساب السرعة في النصف الأول والثاني
        mid_point = len(data) // 2
        first_half = data[target_column].iloc[:mid_point]
        second_half = data[target_column].iloc[mid_point:]
        
        first_slope = np.polyfit(range(len(first_half)), first_half, 1)[0]
        second_slope = np.polyfit(range(len(second_half)), second_half, 1)[0]
        
        return second_slope - first_slope
    
    def _calculate_prediction_confidence(self, data: pd.DataFrame, target_column: str) -> float:
        """حساب مستوى الثقة في التنبؤ"""
        volatility = data[target_column].std()
        mean_value = data[target_column].mean()
        
        if mean_value == 0:
            return 0
        
        coefficient_of_variation = volatility / mean_value
        confidence = max(0, 1 - coefficient_of_variation) * 100
        
        return min(95, confidence)
    
    def _generate_prediction_recommendation(self, change_percent: float) -> str:
        """توليد توصية بناءً على التنبؤ"""
        if change_percent > 10:
            return "اتجاه إيجابي قوي - ركز على زيادة الإنتاج والتسويق"
        elif change_percent > 5:
            return "اتجاه إيجابي معتدل - حافظ على الأداء الحالي"
        elif change_percent > -5:
            return "اتجاه مستقر - راقب التطورات بعناية"
        elif change_percent > -10:
            return "اتجاه سلبي معتدل - فكر في استراتيجيات التحفيز"
        else:
            return "اتجاه سلبي قوي - مراجعة شاملة للاستراتيجية"
    
    def _calculate_monthly_averages(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """حساب المتوسطات الشهرية"""
        monthly_stats = data.groupby('month')[target_column].agg([
            'mean', 'std', 'min', 'max', 'count'
        ]).round(2)
        
        return {
            'monthly_stats': monthly_stats.to_dict(),
            'best_month': monthly_stats['mean'].idxmax(),
            'worst_month': monthly_stats['mean'].idxmin(),
            'most_stable_month': monthly_stats['std'].idxmin()
        }
    
    def _analyze_seasonal_patterns(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """تحليل الأنماط الموسمية"""
        monthly_avg = data.groupby('month')[target_column].mean()
        
        # حساب معامل الموسمية
        overall_mean = data[target_column].mean()
        seasonal_factors = (monthly_avg / overall_mean).to_dict()
        
        return {
            'seasonal_factors': seasonal_factors,
            'peak_season': monthly_avg.idxmax(),
            'low_season': monthly_avg.idxmin(),
            'seasonality_strength': monthly_avg.std() / overall_mean,
            'seasonal_consistency': 1 - (monthly_avg.std() / monthly_avg.mean()) if monthly_avg.mean() > 0 else 0
        }
    
    def _calculate_year_over_year_growth(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """حساب النمو السنوي"""
        yearly_data = data.groupby('year')[target_column].sum()
        
        growth_rates = {}
        for year in yearly_data.index[1:]:
            prev_year = year - 1
            if prev_year in yearly_data.index:
                growth_rate = ((yearly_data[year] - yearly_data[prev_year]) / yearly_data[prev_year]) * 100
                growth_rates[year] = growth_rate
        
        return {
            'annual_growth_rates': growth_rates,
            'average_growth_rate': np.mean(list(growth_rates.values())) if growth_rates else 0,
            'best_growth_year': max(growth_rates, key=growth_rates.get) if growth_rates else None,
            'worst_growth_year': min(growth_rates, key=growth_rates.get) if growth_rates else None
        }
    
    def _calculate_trend_strength(self, data: pd.DataFrame, target_column: str) -> float:
        """حساب قوة الاتجاه"""
        if len(data) < 3:
            return 0
        
        x = data['year'].values
        y = data[target_column].values
        
        if SCIPY_AVAILABLE:
            correlation, _ = stats.pearsonr(x, y)
            return abs(correlation) * 100
        else:
            # حساب بسيط للارتباط بدون scipy
            return abs(np.corrcoef(x, y)[0, 1]) * 100 if len(x) > 1 else 0
    
    def _analyze_cyclical_patterns(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """تحليل الأنماط الدورية"""
        # تحليل بسيط للدورات
        cycles = []
        for month in data['month'].unique():
            month_data = data[data['month'] == month][target_column].values
            if len(month_data) > 1:
                cycle_strength = np.std(month_data) / np.mean(month_data)
                cycles.append({'month': month, 'cycle_strength': cycle_strength})
        
        return {
            'cycle_analysis': cycles,
            'most_consistent_months': [c['month'] for c in cycles if c['cycle_strength'] < 0.2],
            'most_variable_months': [c['month'] for c in cycles if c['cycle_strength'] > 0.5]
        }
    
    def _analyze_monthly_volatility(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """تحليل التذبذب الشهري"""
        monthly_volatility = data.groupby('month')[target_column].std()
        
        return {
            'monthly_volatility': monthly_volatility.to_dict(),
            'most_stable_month': monthly_volatility.idxmin(),
            'most_volatile_month': monthly_volatility.idxmax(),
            'average_volatility': monthly_volatility.mean()
        }
    
    def _identify_best_worst_months(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """تحديد أفضل وأسوأ الشهور"""
        monthly_performance = data.groupby('month')[target_column].mean()
        
        return {
            'top_3_months': monthly_performance.nlargest(3).index.tolist(),
            'bottom_3_months': monthly_performance.nsmallest(3).index.tolist(),
            'performance_ranking': monthly_performance.rank(ascending=False).to_dict()
        }
    
    def _calculate_yearly_performance(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """حساب الأداء السنوي"""
        yearly_stats = data.groupby('year')[target_column].agg([
            'sum', 'mean', 'std', 'min', 'max'
        ]).round(2)
        
        return {
            'yearly_stats': yearly_stats.to_dict(),
            'best_year': yearly_stats['sum'].idxmax(),
            'worst_year': yearly_stats['sum'].idxmin(),
            'most_improved_year': self._find_most_improved_year(data, target_column)
        }
    
    def _find_most_improved_year(self, data: pd.DataFrame, target_column: str) -> int:
        """العثور على أكثر سنة تحسناً"""
        yearly_totals = data.groupby('year')[target_column].sum()
        
        if len(yearly_totals) < 2:
            return yearly_totals.index[0]
        
        improvements = yearly_totals.pct_change().dropna()
        return improvements.idxmax()
    
    def _analyze_long_term_trends(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """تحليل الاتجاهات طويلة المدى"""
        if len(data) < 3:
            return {'trend': 'غير محدد', 'strength': 0}
        
        x = data['year'].values
        y = data[target_column].values
        
        # حساب الميلان العام
        slope = np.polyfit(x, y, 1)[0]
        
        # تحديد نوع الاتجاه
        if abs(slope) < 0.1:
            trend = 'مستقر'
        elif slope > 0:
            trend = 'نمو مستمر'
        else:
            trend = 'تراجع مستمر'
        
        return {
            'overall_trend': trend,
            'trend_slope': slope,
            'annual_change_rate': slope,
            'trend_strength': abs(slope) / np.std(y) * 100
        }
    
    def _calculate_growth_trajectory(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """حساب مسار النمو"""
        yearly_totals = data.groupby('year')[target_column].sum()
        
        # حساب معدل النمو السنوي المركب
        if len(yearly_totals) > 1:
            cagr = ((yearly_totals.iloc[-1] / yearly_totals.iloc[0]) ** (1 / (len(yearly_totals) - 1)) - 1) * 100
        else:
            cagr = 0
        
        # تحليل تسارع النمو
        growth_rates = yearly_totals.pct_change().dropna()
        acceleration = growth_rates.diff().mean() * 100 if len(growth_rates) > 1 else 0
        
        return {
            'cagr': cagr,
            'growth_acceleration': acceleration,
            'trajectory_type': self._classify_trajectory(growth_rates)
        }
    
    def _classify_trajectory(self, growth_rates: pd.Series) -> str:
        """تصنيف مسار النمو"""
        if len(growth_rates) < 2:
            return 'غير محدد'
        
        # حساب التسارع
        acceleration = growth_rates.diff().mean()
        
        if acceleration > 0.05:
            return 'تسارع متزايد'
        elif acceleration > -0.05:
            return 'مستقر'
        else:
            return 'تباطؤ متزايد'
    
    def _calculate_annual_growth_rates(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """حساب معدلات النمو السنوية"""
        yearly_totals = data.groupby('year')[target_column].sum()
        growth_rates = yearly_totals.pct_change().dropna() * 100
        
        return {
            'annual_growth_rates': growth_rates.to_dict(),
            'average_growth_rate': growth_rates.mean(),
            'growth_volatility': growth_rates.std(),
            'positive_growth_years': (growth_rates > 0).sum(),
            'negative_growth_years': (growth_rates < 0).sum()
        }
    
    def _analyze_trend_consistency(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """تحليل اتساق الاتجاه"""
        yearly_totals = data.groupby('year')[target_column].sum()
        growth_rates = yearly_totals.pct_change().dropna()
        
        if len(growth_rates) < 2:
            return {'consistency_score': 0, 'pattern': 'غير محدد'}
        
        # حساب معامل التباين
        cv = growth_rates.std() / abs(growth_rates.mean()) if growth_rates.mean() != 0 else float('inf')
        consistency_score = max(0, 1 - cv) * 100
        
        # تحديد النمط
        if growth_rates.std() < 0.1:
            pattern = 'مستقر'
        elif growth_rates.mean() > 0.1:
            pattern = 'نمو مستمر'
        elif growth_rates.mean() < -0.1:
            pattern = 'تراجع مستمر'
        else:
            pattern = 'متذبذب'
        
        return {
            'consistency_score': consistency_score,
            'pattern': pattern,
            'coefficient_of_variation': cv
        }
    
    def _rank_yearly_performance(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """ترتيب الأداء السنوي"""
        yearly_totals = data.groupby('year')[target_column].sum()
        ranking = yearly_totals.rank(ascending=False)
        
        return {
            'yearly_ranking': ranking.to_dict(),
            'performance_quartiles': self._calculate_quartiles(yearly_totals)
        }
    
    def _calculate_quartiles(self, data: pd.Series) -> Dict[str, Any]:
        """حساب أرباع البيانات"""
        return {
            'top_quartile': data.quantile(0.75),
            'median': data.median(),
            'bottom_quartile': data.quantile(0.25)
        }
    
    def _generate_future_projections(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """توليد التوقعات المستقبلية"""
        yearly_totals = data.groupby('year')[target_column].sum()
        
        if len(yearly_totals) < 2:
            return {'projection': 'غير متاح', 'confidence': 0}
        
        # توقع بسيط بناءً على الاتجاه
        recent_growth = yearly_totals.pct_change().mean()
        last_year_value = yearly_totals.iloc[-1]
        
        projected_next_year = last_year_value * (1 + recent_growth)
        
        return {
            'next_year_projection': projected_next_year,
            'growth_assumption': recent_growth * 100,
            'confidence_level': min(90, 100 - abs(recent_growth) * 100),
            'projection_method': 'linear_extrapolation'
        }
    
    def _detect_time_based_patterns(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """كشف الأنماط الزمنية"""
        patterns = {
            'hourly_patterns': self._analyze_hourly_patterns(data, target_column),
            'daily_patterns': self._analyze_daily_patterns(data, target_column),
            'weekly_patterns': self._analyze_weekly_patterns(data, target_column),
            'monthly_patterns': self._analyze_monthly_patterns(data, target_column)
        }
        
        return patterns
    
    def _analyze_hourly_patterns(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """تحليل الأنماط اليومية (بالساعة)"""
        if hasattr(data['date'].iloc[0], 'hour'):
            data['hour'] = data['date'].dt.hour
            hourly_avg = data.groupby('hour')[target_column].mean()
            
            return {
                'hourly_averages': hourly_avg.to_dict(),
                'peak_hour': hourly_avg.idxmax(),
                'low_hour': hourly_avg.idxmin(),
                'peak_hour_value': hourly_avg.max(),
                'low_hour_value': hourly_avg.min()
            }
        else:
            return {'message': 'لا توجد بيانات بالساعة'}
    
    def _analyze_daily_patterns(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """تحليل الأنماط اليومية"""
        data['day_of_week'] = data['date'].dt.dayofweek
        daily_avg = data.groupby('day_of_week')[target_column].mean()
        
        day_names = ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد']
        
        return {
            'daily_averages': {day_names[i]: v for i, v in daily_avg.to_dict().items()},
            'best_day': day_names[daily_avg.idxmax()],
            'worst_day': day_names[daily_avg.idxmin()],
            'weekend_vs_weekday': self._compare_weekend_weekday(data, target_column)
        }
    
    def _analyze_weekly_patterns(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """تحليل الأنماط الأسبوعية"""
        data['week'] = data['date'].dt.isocalendar().week
        weekly_avg = data.groupby('week')[target_column].mean()
        
        return {
            'weekly_averages': weekly_avg.to_dict(),
            'best_week': weekly_avg.idxmax(),
            'worst_week': weekly_avg.idxmin(),
            'weekly_consistency': 1 - (weekly_avg.std() / weekly_avg.mean()) if weekly_avg.mean() > 0 else 0
        }
    
    def _analyze_monthly_patterns(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """تحليل الأنماط الشهرية"""
        data['month'] = data['date'].dt.month
        monthly_avg = data.groupby('month')[target_column].mean()
        
        month_names = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
                      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
        
        return {
            'monthly_averages': {month_names[i-1]: v for i, v in monthly_avg.to_dict().items()},
            'best_month': month_names[monthly_avg.idxmax()-1],
            'worst_month': month_names[monthly_avg.idxmin()-1],
            'seasonal_strength': monthly_avg.std() / monthly_avg.mean() if monthly_avg.mean() > 0 else 0
        }
    
    def _compare_weekend_weekday(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """مقارنة عطلة الأسبوع مع أيام العمل"""
        data['is_weekend'] = data['date'].dt.dayofweek >= 5
        
        weekend_avg = data[data['is_weekend']][target_column].mean()
        weekday_avg = data[~data['is_weekend']][target_column].mean()
        
        return {
            'weekend_average': weekend_avg,
            'weekday_average': weekday_avg,
            'weekend_premium': ((weekend_avg - weekday_avg) / weekday_avg * 100) if weekday_avg > 0 else 0
        }
    
    def _detect_value_patterns(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """كشف الأنماط في القيم"""
        values = data[target_column].values
        
        # تحليل التوزيع
        percentiles = np.percentile(values, [25, 50, 75, 90, 95])
        
        # كشف الأنماط النمطية
        patterns = {
            'value_distribution': {
                'q25': percentiles[0],
                'median': percentiles[1],
                'q75': percentiles[2],
                'p90': percentiles[3],
                'p95': percentiles[4]
            },
            'outlier_patterns': self._detect_outliers(data, target_column),
            'value_clusters': self._cluster_values(data, target_column)
        }
        
        return patterns
    
    def _detect_outliers(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """كشف القيم الشاذة"""
        Q1 = data[target_column].quantile(0.25)
        Q3 = data[target_column].quantile(0.75)
        IQR = Q3 - Q1
        
        lower_bound = Q1 - 1.5 * IQR
        upper_bound = Q3 + 1.5 * IQR
        
        outliers = data[(data[target_column] < lower_bound) | (data[target_column] > upper_bound)]
        
        return {
            'outlier_count': len(outliers),
            'outlier_percentage': (len(outliers) / len(data)) * 100,
            'outlier_values': outliers[target_column].tolist(),
            'outlier_dates': outliers['date'].tolist() if 'date' in outliers.columns else []
        }
    
    def _cluster_values(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """تجميع القيم المتشابهة"""
        values = data[target_column].values.reshape(-1, 1)
        
        # استخدام K-means للتجميع
        kmeans = KMeans(n_clusters=3, random_state=42)
        clusters = kmeans.fit_predict(values)
        
        cluster_stats = {}
        for i in range(3):
            cluster_data = data[clusters == i][target_column]
            cluster_stats[f'cluster_{i+1}'] = {
                'count': len(cluster_data),
                'mean': cluster_data.mean(),
                'std': cluster_data.std(),
                'percentage': (len(cluster_data) / len(data)) * 100
            }
        
        return {
            'clusters': cluster_stats,
            'cluster_centers': kmeans.cluster_centers_.flatten().tolist(),
            'silhouette_score': silhouette_score(values, clusters)
        }
    
    def _detect_behavioral_patterns(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """كشف الأنماط السلوكية"""
        # تحليل أنماط التغيير
        changes = data[target_column].pct_change().dropna()
        
        patterns = {
            'change_patterns': {
                'increasing_streaks': self._find_increasing_streaks(data, target_column),
                'decreasing_streaks': self._find_decreasing_streaks(data, target_column),
                'plateau_periods': self._find_plateau_periods(data, target_column),
                'volatility_periods': self._find_volatility_periods(data, target_column)
            },
            'behavioral_indicators': {
                'momentum_score': self._calculate_momentum(data, target_column),
                'reversion_score': self._calculate_reversion(data, target_column),
                'persistence_score': self._calculate_persistence(data, target_column)
            }
        }
        
        return patterns
    
    def _find_increasing_streaks(self, data: pd.DataFrame, target_column: str) -> List[Dict[str, Any]]:
        """العثور على فترات الزيادة المتتالية"""
        streaks = []
        current_streak = 0
        max_streak = 0
        start_idx = None
        
        for i in range(1, len(data)):
            if data[target_column].iloc[i] > data[target_column].iloc[i-1]:
                if current_streak == 0:
                    start_idx = i-1
                current_streak += 1
                max_streak = max(max_streak, current_streak)
            else:
                if current_streak > 0:
                    streaks.append({
                        'start_date': data['date'].iloc[start_idx],
                        'end_date': data['date'].iloc[i-1],
                        'length': current_streak,
                        'start_value': data[target_column].iloc[start_idx],
                        'end_value': data[target_column].iloc[i-1]
                    })
                current_streak = 0
        
        return streaks
    
    def _find_decreasing_streaks(self, data: pd.DataFrame, target_column: str) -> List[Dict[str, Any]]:
        """العثور على فترات النقصان المتتالية"""
        streaks = []
        current_streak = 0
        max_streak = 0
        start_idx = None
        
        for i in range(1, len(data)):
            if data[target_column].iloc[i] < data[target_column].iloc[i-1]:
                if current_streak == 0:
                    start_idx = i-1
                current_streak += 1
                max_streak = max(max_streak, current_streak)
            else:
                if current_streak > 0:
                    streaks.append({
                        'start_date': data['date'].iloc[start_idx],
                        'end_date': data['date'].iloc[i-1],
                        'length': current_streak,
                        'start_value': data[target_column].iloc[start_idx],
                        'end_value': data[target_column].iloc[i-1]
                    })
                current_streak = 0
        
        return streaks
    
    def _find_plateau_periods(self, data: pd.DataFrame, target_column: str) -> List[Dict[str, Any]]:
        """العثور على فترات الاستقرار"""
        threshold = 0.02  # 2% تغيير
        streaks = []
        current_streak = 0
        start_idx = None
        
        for i in range(1, len(data)):
            change_percent = abs(data[target_column].iloc[i] - data[target_column].iloc[i-1]) / data[target_column].iloc[i-1]
            if change_percent < threshold:
                if current_streak == 0:
                    start_idx = i-1
                current_streak += 1
            else:
                if current_streak >= 5:  # استقرار لمدة 5 أيام على الأقل
                    streaks.append({
                        'start_date': data['date'].iloc[start_idx],
                        'end_date': data['date'].iloc[i-1],
                        'length': current_streak,
                        'avg_value': data[target_column].iloc[start_idx:i].mean()
                    })
                current_streak = 0
        
        return streaks
    
    def _find_volatility_periods(self, data: pd.DataFrame, target_column: str) -> List[Dict[str, Any]]:
        """العثور على فترات التذبذب العالي"""
        rolling_std = data[target_column].rolling(window=7).std()
        threshold = rolling_std.mean() + rolling_std.std()
        
        high_volatility_periods = rolling_std > threshold
        
        periods = []
        start_idx = None
        for i, is_volatile in enumerate(high_volatility_periods):
            if is_volatile and not pd.isna(is_volatile):
                if start_idx is None:
                    start_idx = i
            else:
                if start_idx is not None:
                    periods.append({
                        'start_date': data['date'].iloc[start_idx],
                        'end_date': data['date'].iloc[i-1],
                        'length': i - start_idx,
                        'avg_volatility': rolling_std.iloc[start_idx:i].mean()
                    })
                    start_idx = None
        
        return periods
    
    def _calculate_momentum(self, data: pd.DataFrame, target_column: str) -> float:
        """حساب مؤشر الزخم"""
        if len(data) < 10:
            return 0
        
        recent = data[target_column].tail(5).mean()
        historical = data[target_column].head(-5).mean()
        
        return ((recent - historical) / historical) * 100 if historical > 0 else 0
    
    def _calculate_reversion(self, data: pd.DataFrame, target_column: str) -> float:
        """حساب مؤشر الارتداد"""
        if len(data) < 20:
            return 0
        
        # حساب الارتباط بين التغييرات المتتالية
        changes = data[target_column].pct_change().dropna()
        if len(changes) < 2:
            return 0
        
        return changes.autocorr(lag=1)
    
    def _calculate_persistence(self, data: pd.DataFrame, target_column: str) -> float:
        """حساب مؤشر الاستمرارية"""
        if len(data) < 10:
            return 0
        
        # حساب الارتباط مع القيمة السابقة
        values = data[target_column].values
        if len(values) < 2:
            return 0
        
        correlation = np.corrcoef(values[:-1], values[1:])[0, 1]
        return correlation if not np.isnan(correlation) else 0
    
    def _detect_clustering_patterns(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """كشف أنماط التجميع"""
        # إنشاء ميزات للتحليل
        features = self._create_clustering_features(data, target_column)
        
        # تطبيق PCA للتقليل
        pca = PCA(n_components=2)
        features_pca = pca.fit_transform(features)
        
        # تطبيق K-means
        kmeans = KMeans(n_clusters=3, random_state=42)
        clusters = kmeans.fit_predict(features_pca)
        
        # تحليل المجموعات
        cluster_analysis = {}
        for i in range(3):
            cluster_mask = clusters == i
            cluster_data = data[cluster_mask]
            cluster_analysis[f'cluster_{i+1}'] = {
                'size': len(cluster_data),
                'percentage': (len(cluster_data) / len(data)) * 100,
                'avg_sales': cluster_data[target_column].mean(),
                'date_range': {
                    'start': cluster_data['date'].min(),
                    'end': cluster_data['date'].max()
                }
            }
        
        return {
            'clusters': cluster_analysis,
            'pca_variance_ratio': pca.explained_variance_ratio_.tolist(),
            'silhouette_score': silhouette_score(features_pca, clusters)
        }
    
    def _create_clustering_features(self, data: pd.DataFrame, target_column: str) -> np.ndarray:
        """إنشاء ميزات للتحليل العنقودي"""
        features = []
        
        for _, row in data.iterrows():
            feature_vector = [
                row[target_column],
                row['date'].dayofweek,
                row['date'].month,
                row['date'].day
            ]
            features.append(feature_vector)
        
        return np.array(features)
    
    def _detect_anomaly_patterns(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """كشف أنماط الشذوذ"""
        # كشف الشذوذ باستخدام الانحراف المعياري
        mean_val = data[target_column].mean()
        std_val = data[target_column].std()
        
        threshold_upper = mean_val + 3 * std_val
        threshold_lower = mean_val - 3 * std_val
        
        anomalies = data[(data[target_column] > threshold_upper) | (data[target_column] < threshold_lower)]
        
        # تحليل أنماط الشذوذ
        anomaly_patterns = {
            'total_anomalies': len(anomalies),
            'anomaly_percentage': (len(anomalies) / len(data)) * 100,
            'anomaly_dates': anomalies['date'].tolist(),
            'anomaly_values': anomalies[target_column].tolist(),
            'anomaly_severity': self._calculate_anomaly_severity(anomalies, target_column)
        }
        
        return anomaly_patterns
    
    def _calculate_anomaly_severity(self, anomalies: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """حساب شدة الشذوذ"""
        if len(anomalies) == 0:
            return {'average_severity': 0, 'max_severity': 0}
        
        # حساب الشدة بناءً على المسافة من المتوسط
        normal_mean = 0  # سيتم حسابه من البيانات الأصلية
        normal_std = 1   # سيتم حسابه من البيانات الأصلية
        
        severities = abs(anomalies[target_column] - normal_mean) / normal_std
        
        return {
            'average_severity': severities.mean(),
            'max_severity': severities.max(),
            'severity_distribution': severities.describe().to_dict()
        }
    
    def _detect_cycle_patterns(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """كشف الأنماط الدورية"""
        # تحليل بسيط للدورات
        cycles = []
        
        # البحث عن أنماط شهرية
        monthly_data = data.set_index('date').resample('M')[target_column].mean()
        if len(monthly_data) >= 12:
            # حساب الارتباط بين كل شهر ونفسه في السنة التالية
            correlations = []
            for i in range(12, len(monthly_data)):
                corr = monthly_data.iloc[i-12:i].corr(monthly_data.iloc[i:i+12])
                if not pd.isna(corr):
                    correlations.append(corr)
            
            if correlations:
                avg_correlation = np.mean(correlations)
                cycles.append({
                    'cycle_type': 'سنوي',
                    'strength': avg_correlation,
                    'period': 12
                })
        
        return {
            'detected_cycles': cycles,
            'cycle_analysis': self._analyze_cycle_strengths(cycles)
        }
    
    def _analyze_cycle_strengths(self, cycles: List[Dict[str, Any]]) -> Dict[str, Any]:
        """تحليل قوة الدورات"""
        if not cycles:
            return {'message': 'لم يتم اكتشاف دورات واضحة'}
        
        cycle_strengths = [cycle['strength'] for cycle in cycles]
        
        return {
            'strongest_cycle': max(cycles, key=lambda x: x['strength']),
            'average_cycle_strength': np.mean(cycle_strengths),
            'cycle_consistency': 1 - np.std(cycle_strengths) / np.mean(cycle_strengths) if np.mean(cycle_strengths) > 0 else 0
        }
    
    def _predict_short_term_demand(self, data: pd.DataFrame, target_column: str, periods: int) -> Dict[str, Any]:
        """توقعات الطلب قصير المدى"""
        recent_data = data.tail(30)  # آخر 30 يوم
        
        # توقع بسيط بناءً على المتوسط المتحرك
        ma_7 = recent_data[target_column].rolling(window=7).mean().iloc[-1]
        ma_30 = recent_data[target_column].rolling(window=30).mean().iloc[-1]
        
        # توقع خطي بسيط
        trend_slope = np.polyfit(range(30), recent_data[target_column].values, 1)[0]
        
        predictions = []
        for i in range(1, periods + 1):
            pred = ma_7 + (trend_slope * i)
            predictions.append(max(0, pred))  # التأكد من عدم وجود قيم سالبة
        
        return {
            'predictions': predictions,
            'confidence_level': self._calculate_prediction_confidence(data, target_column),
            'trend_direction': 'صاعد' if trend_slope > 0 else 'هابط' if trend_slope < 0 else 'مستقر',
            'base_demand': ma_30
        }
    
    def _predict_medium_term_demand(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """توقعات الطلب متوسط المدى"""
        monthly_data = data.set_index('date').resample('M')[target_column].sum()
        
        if len(monthly_data) < 6:
            return {'message': 'بيانات غير كافية للتوقع متوسط المدى'}
        
        # توقع بناءً على الاتجاه الموسمي
        trend = np.polyfit(range(len(monthly_data)), monthly_data.values, 1)[0]
        
        next_3_months = []
        last_value = monthly_data.iloc[-1]
        
        for i in range(1, 4):
            pred = last_value + (trend * i)
            next_3_months.append(max(0, pred))
        
        return {
            'next_3_months': next_3_months,
            'trend_strength': abs(trend),
            'seasonal_adjustment': self._calculate_seasonal_adjustment(monthly_data),
            'growth_rate': (trend / last_value) * 100 if last_value > 0 else 0
        }
    
    def _predict_long_term_demand(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """توقعات الطلب طويل المدى"""
        yearly_data = data.set_index('date').resample('Y')[target_column].sum()
        
        if len(yearly_data) < 3:
            return {'message': 'بيانات غير كافية للتوقع طويل المدى'}
        
        # توقع بناءً على النمو التاريخي
        growth_rates = yearly_data.pct_change().dropna()
        avg_growth = growth_rates.mean()
        
        last_value = yearly_data.iloc[-1]
        next_year = last_value * (1 + avg_growth)
        year_after = next_year * (1 + avg_growth)
        
        return {
            'next_year_forecast': next_year,
            'year_after_forecast': year_after,
            'assumed_growth_rate': avg_growth * 100,
            'forecast_confidence': min(90, 100 - abs(avg_growth) * 100),
            'scenario_analysis': self._create_scenario_analysis(last_value, avg_growth)
        }
    
    def _calculate_seasonal_adjustment(self, data: pd.Series) -> Dict[str, Any]:
        """حساب التعديل الموسمي"""
        monthly_avg = data.groupby(data.index.month).mean()
        overall_avg = data.mean()
        
        seasonal_factors = (monthly_avg / overall_avg).to_dict()
        
        return {
            'seasonal_factors': seasonal_factors,
            'peak_month': monthly_avg.idxmax(),
            'low_month': monthly_avg.idxmin(),
            'seasonal_impact': (monthly_avg.max() - monthly_avg.min()) / overall_avg * 100
        }
    
    def _create_scenario_analysis(self, base_value: float, growth_rate: float) -> Dict[str, Any]:
        """تحليل السيناريوهات"""
        return {
            'optimistic_scenario': base_value * (1 + growth_rate * 1.5),
            'base_scenario': base_value * (1 + growth_rate),
            'pessimistic_scenario': base_value * (1 + growth_rate * 0.5)
        }
    
    def _identify_demand_patterns(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """تحديد أنماط الطلب"""
        return {
            'demand_trends': self._analyze_demand_trends(data, target_column),
            'demand_cycles': self._analyze_demand_cycles(data, target_column),
            'demand_volatility': self._analyze_demand_volatility_patterns(data, target_column)
        }
    
    def _analyze_demand_trends(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """تحليل اتجاهات الطلب"""
        return {
            'current_trend': self._determine_trend_direction(data, target_column, 'daily')['direction'],
            'trend_strength': self._determine_trend_direction(data, target_column, 'daily')['strength'],
            'trend_consistency': self._calculate_persistence(data, target_column)
        }
    
    def _analyze_demand_cycles(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """تحليل دورات الطلب"""
        return self._detect_cycle_patterns(data, target_column)
    
    def _analyze_demand_volatility_patterns(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """تحليل أنماط تذبذب الطلب"""
        rolling_volatility = data[target_column].rolling(window=7).std()
        
        return {
            'current_volatility': rolling_volatility.iloc[-1],
            'average_volatility': rolling_volatility.mean(),
            'volatility_trend': 'متزايد' if rolling_volatility.tail(7).mean() > rolling_volatility.head(7).mean() else 'متناقص'
        }
    
    def _predict_seasonal_demand(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """توقع الطلب الموسمي"""
        monthly_data = data.set_index('date').resample('M')[target_column].sum()
        
        if len(monthly_data) < 12:
            return {'message': 'بيانات موسمية غير كافية'}
        
        # حساب الأنماط الموسمية
        seasonal_patterns = monthly_data.groupby(monthly_data.index.month).mean()
        overall_mean = monthly_data.mean()
        
        # توقع العام القادم بناءً على الأنماط
        next_year_forecast = {}
        for month in range(1, 13):
            seasonal_factor = seasonal_patterns.get(month, overall_mean) / overall_mean
            next_year_forecast[f'month_{month}'] = overall_mean * seasonal_factor
        
        return {
            'seasonal_forecast': next_year_forecast,
            'peak_month': seasonal_patterns.idxmax(),
            'low_month': seasonal_patterns.idxmin(),
            'seasonal_strength': seasonal_patterns.std() / overall_mean
        }
    
    def _analyze_demand_volatility(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """تحليل تذبذب الطلب"""
        volatility = data[target_column].rolling(window=7).std()
        
        return {
            'current_volatility': volatility.iloc[-1] if len(volatility) > 0 else 0,
            'average_volatility': volatility.mean(),
            'volatility_quartiles': {
                'low_volatility': volatility.quantile(0.25),
                'medium_volatility': volatility.quantile(0.5),
                'high_volatility': volatility.quantile(0.75)
            },
            'stability_score': 1 - (volatility.std() / volatility.mean()) if volatility.mean() > 0 else 0
        }
    
    def _analyze_demand_elasticity(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """تحليل مرونة الطلب"""
        # تحليل بسيط لمرونة الطلب
        # في التطبيق العملي، ستحتاج لبيانات الأسعار أيضاً
        
        recent_data = data.tail(30)
        price_elasticity = 0
        
        # حساب التغييرات في الطلب
        demand_changes = recent_data[target_column].pct_change().dropna()
        
        # تقدير المرونة (مبسط)
        if len(demand_changes) > 1:
            volatility = demand_changes.std()
            elasticity_estimate = min(2, max(0, volatility * 10))  # تقدير بسيط
        
        return {
            'elasticity_estimate': elasticity_estimate if 'elasticity_estimate' in locals() else 0,
            'demand_sensitivity': 'منخفض' if elasticity_estimate < 0.5 else 'متوسط' if elasticity_estimate < 1.5 else 'عالي',
            'price_elasticity_category': 'غير مرن' if elasticity_estimate < 1 else 'مرن' if elasticity_estimate > 1 else 'وحدوي'
        }
    
    def _analyze_market_position(self, data: pd.DataFrame) -> Dict[str, Any]:
        """تحليل الموقع في السوق"""
        # تحليل بسيط للموقع السوقي
        total_sales = data['sales'].sum()
        growth_rate = data['sales'].pct_change().mean() * 100
        
        return {
            'market_size_proxy': total_sales,
            'growth_rate': growth_rate,
            'market_position': 'قائد' if growth_rate > 10 else 'متماسك' if growth_rate > 0 else 'متراجع',
            'stability_score': 1 - (data['sales'].std() / data['sales'].mean())
        }
    
    def _identify_competitive_advantages(self, data: pd.DataFrame) -> List[str]:
        """تحديد المزايا التنافسية"""
        advantages = []
        
        # تحليل نقاط القوة
        consistency_score = 1 - (data['sales'].std() / data['sales'].mean())
        if consistency_score > 0.8:
            advantages.append("استقرار عالي في المبيعات")
        
        growth_rate = data['sales'].pct_change().mean()
        if growth_rate > 0.05:
            advantages.append("معدل نمو قوي")
        
        # تحليل الموسمية
        monthly_sales = data.set_index('date').resample('M')['sales'].sum()
        if monthly_sales.std() / monthly_sales.mean() < 0.3:
            advantages.append("موسمية ضعيفة - طلب مستقر")
        
        return advantages
    
    def _analyze_market_trends(self, data: pd.DataFrame) -> Dict[str, Any]:
        """تحليل اتجاهات السوق"""
        return {
            'overall_trend': self._determine_trend_direction(data, 'sales', 'daily')['direction'],
            'market_maturity': self._assess_market_maturity(data),
            'trend_direction_confidence': self._determine_trend_direction(data, 'sales', 'daily')['confidence']
        }
    
    def _assess_market_maturity(self, data: pd.DataFrame) -> str:
        """تقييم نضج السوق"""
        growth_rate = data['sales'].pct_change().mean()
        
        if growth_rate > 0.1:
            return "نامي"
        elif growth_rate > 0.02:
            return "ناضج"
        else:
            return "متراجع"
    
    def _analyze_market_opportunities(self, data: pd.DataFrame) -> List[str]:
        """تحليل الفرص السوقية"""
        opportunities = []
        
        # تحليل الفجوات في الأداء
        low_performance_periods = data[data['sales'] < data['sales'].quantile(0.25)]
        if len(low_performance_periods) > 0:
            opportunities.append("فرصة لتحسين الأداء في فترات الضعف")
        
        # تحليل الموسمية
        monthly_data = data.set_index('date').resample('M')['sales'].sum()
        seasonal_strength = monthly_data.std() / monthly_data.mean()
        if seasonal_strength > 0.3:
            opportunities.append("استغلال الموسمية في التخطيط")
        
        return opportunities
    
    def _assess_market_threats(self, data: pd.DataFrame) -> List[str]:
        """تقييم التهديدات السوقية"""
        threats = []
        
        # تحليل التذبذب
        volatility = data['sales'].std() / data['sales'].mean()
        if volatility > 0.5:
            threats.append("تقلبات عالية في المبيعات")
        
        # تحليل الاتجاه
        trend_direction = self._determine_trend_direction(data, 'sales', 'daily')['direction']
        if trend_direction == 'هابط':
            threats.append("تراجع مستمر في المبيعات")
        
        return threats
    
    def _compare_with_competitors(self, internal_data: pd.DataFrame, competitor_data: pd.DataFrame) -> Dict[str, Any]:
        """مقارنة مع المنافسين"""
        internal_growth = internal_data['sales'].pct_change().mean() * 100
        competitor_growth = competitor_data['sales'].pct_change().mean() * 100
        
        comparison = {
            'growth_rate_comparison': {
                'internal_growth': internal_growth,
                'competitor_growth': competitor_growth,
                'relative_performance': internal_growth - competitor_growth
            },
            'market_share_position': 'متقدم' if internal_growth > competitor_growth else 'متأخر',
            'competitive_gap': abs(internal_growth - competitor_growth)
        }
        
        return comparison
    
    def get_comprehensive_analysis(self, data: pd.DataFrame, 
                                 target_column: str = 'sales') -> Dict[str, Any]:
        """تحليل شامل ومتكامل"""
        logger.info("بدء التحليل الشامل للمبيعات")
        
        try:
            comprehensive_analysis = {
                'executive_summary': self._generate_executive_summary(data, target_column),
                'daily_trends': self.analyze_daily_trends(data, target_column),
                'monthly_trends': self.analyze_monthly_trends(data, target_column),
                'yearly_trends': self.analyze_yearly_trends(data, target_column),
                'pattern_analysis': self.detect_patterns(data, target_column),
                'demand_forecasting': self.predict_demand(data, target_column),
                'market_analysis': self.analyze_market_competition(data),
                'actionable_insights': self._generate_actionable_insights(data, target_column),
                'risk_assessment': self._assess_business_risks(data, target_column)
            }
            
            logger.info("اكتمل التحليل الشامل")
            return comprehensive_analysis
            
        except Exception as e:
            logger.error(f"خطأ في التحليل الشامل: {str(e)}")
            return {'error': str(e)}
    
    def _generate_executive_summary(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """توليد الملخص التنفيذي"""
        total_sales = data[target_column].sum()
        avg_daily_sales = data[target_column].mean()
        growth_rate = data[target_column].pct_change().mean() * 100
        
        trend_analysis = self._determine_trend_direction(data, target_column, 'daily')
        
        return {
            'total_sales': total_sales,
            'average_daily_sales': avg_daily_sales,
            'growth_rate': growth_rate,
            'overall_trend': trend_analysis['direction'],
            'trend_strength': trend_analysis['strength'],
            'key_insight': self._generate_key_insight(data, target_column),
            'recommendation_priority': self._prioritize_recommendations(data, target_column)
        }
    
    def _generate_key_insight(self, data: pd.DataFrame, target_column: str) -> str:
        """توليد الرؤية الرئيسية"""
        growth_rate = data[target_column].pct_change().mean() * 100
        volatility = data[target_column].std() / data[target_column].mean()
        
        if growth_rate > 5 and volatility < 0.3:
            return "أداء ممتاز مع نمو مستقر"
        elif growth_rate > 5 and volatility >= 0.3:
            return "نمو قوي لكن مع تذبذب عالي"
        elif growth_rate > 0 and volatility < 0.3:
            return "نمو معتدل ومستقر"
        elif growth_rate <= 0:
            return "أداء ضعيف يتطلب مراجعة شاملة"
        else:
            return "أداء متذبذب يتطلب الاستقرار"
    
    def _prioritize_recommendations(self, data: pd.DataFrame, target_column: str) -> List[str]:
        """ترتيب أولويات التوصيات"""
        recommendations = []
        
        # تحليل النمو
        growth_rate = data[target_column].pct_change().mean() * 100
        if growth_rate < 0:
            recommendations.append("عاجل: تحسين استراتيجيات المبيعات")
        
        # تحليل التذبذب
        volatility = data[target_column].std() / data[target_column].mean()
        if volatility > 0.5:
            recommendations.append("أولوية متوسطة: تقليل التذبذب في المبيعات")
        
        # تحليل الموسمية
        monthly_data = data.set_index('date').resample('M')[target_column].sum()
        seasonal_strength = monthly_data.std() / monthly_data.mean()
        if seasonal_strength > 0.4:
            recommendations.append("تحسين التخطيط الموسمي")
        
        return recommendations[:3]  # أهم 3 توصيات
    
    def _generate_actionable_insights(self, data: pd.DataFrame, target_column: str) -> List[Dict[str, Any]]:
        """توليد الرؤى القابلة للتنفيذ"""
        insights = []
        
        # رؤى اتجاهية
        trend_direction = self._determine_trend_direction(data, target_column, 'daily')
        if trend_direction['direction'] == 'هابط':
            insights.append({
                'category': 'اتجاه',
                'insight': 'المبيعات في تراجع',
                'action': 'مراجعة فورية لاستراتيجية التسويق',
                'priority': 'عالي'
            })
        
        # رؤى موسمية
        monthly_data = data.set_index('date').resample('M')[target_column].sum()
        peak_month = monthly_data.idxmax().month
        insights.append({
            'category': 'موسمية',
            'insight': f'أعلى مبيعات في شهر {peak_month}',
            'action': 'التخطيط المسبق للفترات العالية',
            'priority': 'متوسط'
        })
        
        # رؤى التذبذب
        volatility = data[target_column].std() / data[target_column].mean()
        if volatility > 0.4:
            insights.append({
                'category': 'استقرار',
                'insight': 'تذبذب عالي في المبيعات',
                'action': 'تحسين توقعات الطلب وتخطيط المخزون',
                'priority': 'متوسط'
            })
        
        return insights
    
    def _assess_business_risks(self, data: pd.DataFrame, target_column: str) -> Dict[str, Any]:
        """تقييم المخاطر التجارية"""
        risks = []
        
        # مخاطر النمو
        recent_trend = data[target_column].tail(14).mean() - data[target_column].head(14).mean()
        if recent_trend < 0:
            risks.append({
                'risk_type': 'نمو سلبي',
                'severity': 'عالي',
                'description': 'تراجع في المبيعات خلال الأسبوعين الماضيين'
            })
        
        # مخاطر التذبذب
        volatility = data[target_column].std() / data[target_column].mean()
        if volatility > 0.6:
            risks.append({
                'risk_type': 'تذبذب عالي',
                'severity': 'متوسط',
                'description': 'تذبذب شديد يؤثر على استقرار الأعمال'
            })
        
        # مخاطر الموسمية
        monthly_data = data.set_index('date').resample('M')[target_column].sum()
        seasonal_impact = (monthly_data.max() - monthly_data.min()) / monthly_data.mean()
        if seasonal_impact > 0.8:
            risks.append({
                'risk_type': 'موسمية قوية',
                'severity': 'متوسط',
                'description': 'اعتماد مفرط على فترات معينة'
            })
        
        return {
            'identified_risks': risks,
            'risk_level': 'عالي' if len(risks) > 2 else 'متوسط' if len(risks) > 0 else 'منخفض',
            'mitigation_strategies': self._suggest_mitigation_strategies(risks)
        }
    
    def _suggest_mitigation_strategies(self, risks: List[Dict[str, Any]]) -> List[str]:
        """اقتراح استراتيجيات التخفيف"""
        strategies = []
        
        for risk in risks:
            if risk['risk_type'] == 'نمو سلبي':
                strategies.append("تحسين الاستراتيجيات التسويقية والعروض")
            elif risk['risk_type'] == 'تذبذب عالي':
                strategies.append("تحسين توقعات الطلب وتنويع المنتجات")
            elif risk['risk_type'] == 'موسمية قوية':
                strategies.append("تطوير منتجات وخدمات تقلل الاعتماد على الموسمية")
        
        return strategies


# مثال للاستخدام
def example_usage():
    """مثال على استخدام محلل الاتجاهات"""
    
    # إنشاء بيانات تجريبية
    dates = pd.date_range(start='2023-01-01', end='2024-01-01', freq='D')
    np.random.seed(42)
    
    # إنشاء بيانات مبيعات مع اتجاهات وأنماط
    base_sales = 1000
    trend = np.linspace(0, 300, len(dates))
    seasonal = 200 * np.sin(2 * np.pi * np.arange(len(dates)) / 365.25)
    noise = np.random.normal(0, 80, len(dates))
    sales_data = base_sales + trend + seasonal + noise
    
    # إضافة بعض القيم الشاذة
    sales_data[50] += 500
    sales_data[200] -= 300
    
    sales_df = pd.DataFrame({
        'date': dates,
        'sales': np.maximum(sales_data, 0)
    })
    
    # إنشاء محلل الاتجاهات
    analyzer = TrendAnalyzer()
    
    # التحليل الشامل
    comprehensive_analysis = analyzer.get_comprehensive_analysis(sales_df)
    
    return comprehensive_analysis


if __name__ == "__main__":
    # تشغيل المثال
    result = example_usage()
    print("تم تحليل الاتجاهات والأنماط بنجاح!")
    print(f"التحليل الشامل متاح مع {len(result)} قسم رئيسي")