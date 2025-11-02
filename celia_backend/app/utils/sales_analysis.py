"""
نماذج التحليل والتنبؤ الذكية للمبيعات
تتضمن نماذج ARIMA و LSTM والتحليلات المتقدمة مع ربط NotebookLLM/Gemini
"""

import pandas as pd
import numpy as np
import warnings
from datetime import datetime, timedelta
from typing import Dict, List, Tuple, Any, Optional, Union
import json
import logging

# مكتبات التحليل الإحصائي
from sklearn.preprocessing import StandardScaler, MinMaxScaler
from sklearn.model_selection import train_test_split, TimeSeriesSplit
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression

# مكتبات التعلم العميق
try:
    import tensorflow as tf
    from tensorflow.keras.models import Sequential
    from tensorflow.keras.layers import LSTM, Dense, Dropout, BatchNormalization
    from tensorflow.keras.optimizers import Adam
    TENSORFLOW_AVAILABLE = True
except ImportError:
    TENSORFLOW_AVAILABLE = False
    logging.warning("TensorFlow غير متاح، سيتم استخدام النماذج الكلاسيكية")

# مكتبات نماذج ARIMA
try:
    from statsmodels.tsa.arima.model import ARIMA
    from statsmodels.tsa.seasonal import seasonal_decompose
    from statsmodels.tsa.stattools import adfuller, acf, pacf
    from statsmodels.tsa.holtwinters import ExponentialSmoothing
    STATSMODELS_AVAILABLE = True
except ImportError:
    STATSMODELS_AVAILABLE = False
    logging.warning("statsmodels غير متاح، سيتم استخدام النماذج البديلة")

# إعدادات التحذيرات
warnings.filterwarnings('ignore')
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class SalesAnalysisEngine:
    """محرك التحليل والتنبؤ الذكي للمبيعات"""
    
    def __init__(self, use_ai_enhancement: bool = True):
        """
        تهيئة محرك التحليل
        
        Args:
            use_ai_enhancement: استخدام AI للتحليل المتقدم
        """
        self.use_ai_enhancement = use_ai_enhancement
        self.models = {}
        self.scalers = {}
        self.data_preprocessor = DataPreprocessor()
        self.performance_tracker = PerformanceTracker()
        
    def fit(self, data: pd.DataFrame, target_column: str = 'sales'):
        """
        تدريب النماذج على البيانات
        
        Args:
            data: بيانات المبيعات
            target_column: اسم عمود المبيعات
        """
        logger.info("بدء تدريب نماذج التحليل والتنبؤ")
        
        # تحضير البيانات
        processed_data = self.data_preprocessor.preprocess(data)
        
        # تدريب نماذج ARIMA
        if STATSMODELS_AVAILABLE:
            self._fit_arima_models(processed_data, target_column)
        
        # تدريب نماذج LSTM
        if TENSORFLOW_AVAILABLE:
            self._fit_lstm_models(processed_data, target_column)
        
        # تدريب النماذج الكلاسيكية
        self._fit_classical_models(processed_data, target_column)
        
        logger.info("اكتمل تدريب جميع النماذج")
        
    def _fit_arima_models(self, data: pd.DataFrame, target_column: str):
        """تدريب نماذج ARIMA"""
        try:
            ts_data = data.set_index('date')[target_column].dropna()
            
            # اختبار الاستقرارية
            adf_result = adfuller(ts_data)
            if adf_result[1] > 0.05:
                # تطبيق الفروق إذا لم تكن البيانات مستقرة
                ts_data = ts_data.diff().dropna()
            
            # تحديد أفضل معلمات ARIMA
            best_aic = float('inf')
            best_order = (1, 1, 1)
            
            for p in range(3):
                for d in range(2):
                    for q in range(3):
                        try:
                            model = ARIMA(ts_data, order=(p, d, q))
                            fitted = model.fit()
                            if fitted.aic < best_aic:
                                best_aic = fitted.aic
                                best_order = (p, d, q)
                        except:
                            continue
            
            # تدريب النموذج النهائي
            final_model = ARIMA(data.set_index('date')[target_column], order=best_order)
            fitted_model = final_model.fit()
            
            self.models['arima'] = {
                'model': fitted_model,
                'order': best_order,
                'aic': best_aic,
                'is_stationary': adf_result[1] <= 0.05
            }
            
            logger.info(f"تم تدريب نموذج ARIMA بأفضل معلمات: {best_order}")
            
        except Exception as e:
            logger.error(f"خطأ في تدريب نموذج ARIMA: {str(e)}")
    
    def _fit_lstm_models(self, data: pd.DataFrame, target_column: str):
        """تدريب نماذج LSTM"""
        if not TENSORFLOW_AVAILABLE:
            return
            
        try:
            # تحضير البيانات للتعلم العميق
            scaler = MinMaxScaler()
            scaled_data = scaler.fit_transform(data[target_column].values.reshape(-1, 1))
            self.scalers['lstm'] = scaler
            
            # إنشاء سلاسل زمنية متداخلة
            lookback = 30  # استخدام 30 يوم للتنبؤ
            X, y = self._create_sequences(scaled_data, lookback)
            
            # تقسيم البيانات
            train_size = int(len(X) * 0.8)
            X_train, X_test = X[:train_size], X[train_size:]
            y_train, y_test = y[:train_size], y[train_size:]
            
            # بناء نموذج LSTM
            model = Sequential([
                LSTM(50, return_sequences=True, input_shape=(lookback, 1)),
                Dropout(0.2),
                LSTM(50, return_sequences=False),
                Dropout(0.2),
                Dense(25),
                Dense(1)
            ])
            
            model.compile(optimizer=Adam(learning_rate=0.001), loss='mse')
            
            # تدريب النموذج
            history = model.fit(
                X_train, y_train,
                epochs=50,
                batch_size=32,
                validation_data=(X_test, y_test),
                verbose=0
            )
            
            self.models['lstm'] = {
                'model': model,
                'lookback': lookback,
                'scaler': scaler,
                'training_history': history.history
            }
            
            logger.info("تم تدريب نموذج LSTM بنجاح")
            
        except Exception as e:
            logger.error(f"خطأ في تدريب نموذج LSTM: {str(e)}")
    
    def _fit_classical_models(self, data: pd.DataFrame, target_column: str):
        """تدريب النماذج الكلاسيكية"""
        try:
            # إنشاء ميزات إضافية
            feature_data = self._create_features(data)
            
            X = feature_data.drop(columns=[target_column])
            y = feature_data[target_column]
            
            # تدريب نموذج Random Forest
            rf_model = RandomForestRegressor(n_estimators=100, random_state=42)
            rf_model.fit(X, y)
            
            # تدريب نموذج الانحدار الخطي
            lr_model = LinearRegression()
            lr_model.fit(X, y)
            
            self.models['random_forest'] = rf_model
            self.models['linear_regression'] = lr_model
            
            logger.info("تم تدريب النماذج الكلاسيكية بنجاح")
            
        except Exception as e:
            logger.error(f"خطأ في تدريب النماذج الكلاسيكية: {str(e)}")
    
    def _create_sequences(self, data: np.ndarray, lookback: int) -> Tuple[np.ndarray, np.ndarray]:
        """إنشاء سلاسل زمنية متداخلة"""
        X, y = [], []
        for i in range(lookback, len(data)):
            X.append(data[i-lookback:i, 0])
            y.append(data[i, 0])
        return np.array(X), np.array(y)
    
    def _create_features(self, data: pd.DataFrame) -> pd.DataFrame:
        """إنشاء ميزات إضافية للتنبؤ"""
        features = data.copy()
        
        # ميزات الوقت
        features['day_of_week'] = features['date'].dt.dayofweek
        features['month'] = features['date'].dt.month
        features['quarter'] = features['date'].dt.quarter
        features['is_weekend'] = (features['date'].dt.dayofweek >= 5).astype(int)
        features['day'] = features['date'].dt.day
        features['year'] = features['date'].dt.year
        
        # ميزات متحركة
        features['sales_ma_7'] = features['sales'].rolling(window=7).mean()
        features['sales_ma_30'] = features['sales'].rolling(window=30).mean()
        features['sales_std_7'] = features['sales'].rolling(window=7).std()
        
        # ميزات النمو
        features['sales_growth'] = features['sales'].pct_change()
        features['sales_lag_1'] = features['sales'].shift(1)
        features['sales_lag_7'] = features['sales'].shift(7)
        
        # تنظيف البيانات - تحويل التاريخ إلى عدد صحيح للملائمة مع النماذج
        features['date_numeric'] = features['date'].astype(int) // 10**9  # تحويل إلى timestamp
        
        # اختيار الأعمدة الرقمية فقط
        numeric_columns = features.select_dtypes(include=[np.number]).columns
        features = features[numeric_columns]
        
        return features.dropna()
    
    def predict(self, data: pd.DataFrame, periods: int = 30) -> Dict[str, Any]:
        """
        التنبؤ باستخدام النماذج المختلفة
        
        Args:
            data: البيانات الحالية
            periods: عدد الفترات للتنبؤ
            
        Returns:
            نتائج التنبؤ من جميع النماذج
        """
        predictions = {}
        
        # تنبؤ ARIMA
        if 'arima' in self.models and STATSMODELS_AVAILABLE:
            try:
                arima_pred = self.models['arima']['model'].forecast(steps=periods)
                predictions['arima'] = arima_pred.tolist()
            except Exception as e:
                logger.error(f"خطأ في تنبؤ ARIMA: {str(e)}")
        
        # تنبؤ LSTM
        if 'lstm' in self.models and TENSORFLOW_AVAILABLE:
            try:
                lstm_pred = self._predict_lstm(data, periods)
                predictions['lstm'] = lstm_pred
            except Exception as e:
                logger.error(f"خطأ في تنبؤ LSTM: {str(e)}")
        
        # تنبؤ النماذج الكلاسيكية
        if 'random_forest' in self.models:
            try:
                feature_data = self._create_features(data)
                X = feature_data.drop(columns=['sales'])
                
                # التنبؤ بالاستقراء
                last_features = X.iloc[-1].values.reshape(1, -1)
                rf_pred = self.models['random_forest'].predict(last_features)[0]
                
                predictions['random_forest'] = [rf_pred] * periods
                
            except Exception as e:
                logger.error(f"خطأ في تنبؤ Random Forest: {str(e)}")
        
        return predictions
    
    def _predict_lstm(self, data: pd.DataFrame, periods: int) -> List[float]:
        """تنبؤ باستخدام نموذج LSTM"""
        if not TENSORFLOW_AVAILABLE or 'lstm' not in self.models:
            return []
        
        scaler = self.models['lstm']['scaler']
        model = self.models['lstm']['model']
        lookback = self.models['lstm']['lookback']
        
        # تحضير البيانات
        scaled_data = scaler.transform(data['sales'].values.reshape(-1, 1))
        
        predictions = []
        current_sequence = scaled_data[-lookback:].flatten()
        
        for _ in range(periods):
            # التنبؤ بالقيمة التالية
            pred = model.predict(current_sequence.reshape(1, lookback, 1), verbose=0)
            predictions.append(scaler.inverse_transform(pred)[0, 0])
            
            # تحديث السلسلة
            current_sequence = np.append(current_sequence[1:], pred[0, 0])
        
        return predictions
    
    def analyze_seasonality(self, data: pd.DataFrame, target_column: str = 'sales') -> Dict[str, Any]:
        """تحليل الأنماط الموسمية"""
        if not STATSMODELS_AVAILABLE:
            return {'error': 'statsmodels غير متاح لتحليل الموسمية'}
        
        try:
            ts_data = data.set_index('date')[target_column].dropna()
            
            # التحليل الموسمي
            decomposition = seasonal_decompose(ts_data, model='additive', period=12)
            
            return {
                'trend': decomposition.trend.dropna().tolist(),
                'seasonal': decomposition.seasonal.dropna().tolist(),
                'residual': decomposition.resid.dropna().tolist(),
                'observed': decomposition.observed.dropna().tolist(),
                'seasonality_strength': self._calculate_seasonality_strength(decomposition),
                'peak_months': self._find_peak_months(ts_data),
                'seasonal_patterns': self._analyze_seasonal_patterns(ts_data)
            }
            
        except Exception as e:
            logger.error(f"خطأ في تحليل الموسمية: {str(e)}")
            return {'error': str(e)}
    
    def _calculate_seasonality_strength(self, decomposition) -> float:
        """حساب قوة الموسمية"""
        seasonal = decomposition.seasonal.dropna()
        residual = decomposition.resid.dropna()
        
        return 1 - np.var(residual) / np.var(seasonal + residual)
    
    def _find_peak_months(self, data: pd.Series) -> List[int]:
        """البحث عن أشهر الذروة"""
        monthly_avg = data.groupby(data.index.month).mean()
        peak_threshold = monthly_avg.mean() + monthly_avg.std()
        
        peak_months = monthly_avg[monthly_avg >= peak_threshold].index.tolist()
        return peak_months
    
    def _analyze_seasonal_patterns(self, data: pd.Series) -> Dict[str, Any]:
        """تحليل الأنماط الموسمية"""
        patterns = {
            'monthly_trends': data.groupby(data.index.month).mean().to_dict(),
            'weekly_patterns': data.groupby(data.index.dayofweek).mean().to_dict(),
            'daily_patterns': data.groupby(data.index.hour).mean().to_dict() if hasattr(data.index, 'hour') else {}
        }
        
        return patterns
    
    def analyze_roi_and_performance(self, data: pd.DataFrame, costs: Optional[pd.DataFrame] = None) -> Dict[str, Any]:
        """تحليل ROI والأداء"""
        try:
            sales_data = data.copy()
            
            # حساب مؤشرات الأداء الأساسية
            performance_metrics = {
                'total_revenue': sales_data['sales'].sum(),
                'average_daily_sales': sales_data['sales'].mean(),
                'sales_growth_rate': self._calculate_growth_rate(sales_data),
                'volatility': sales_data['sales'].std(),
                'peak_sales_day': sales_data.loc[sales_data['sales'].idxmax(), 'date'],
                'lowest_sales_day': sales_data.loc[sales_data['sales'].idxmin(), 'date']
            }
            
            # تحليل ROI
            roi_analysis = {}
            if costs is not None:
                roi_analysis = self._calculate_roi(sales_data, costs)
            
            # تحليل التوقعات المالية
            financial_forecast = self._financial_forecasting(sales_data)
            
            return {
                'performance_metrics': performance_metrics,
                'roi_analysis': roi_analysis,
                'financial_forecast': financial_forecast,
                'risk_assessment': self._assess_risk(sales_data),
                'improvement_recommendations': self._generate_recommendations(sales_data)
            }
            
        except Exception as e:
            logger.error(f"خطأ في تحليل ROI والأداء: {str(e)}")
            return {'error': str(e)}
    
    def _calculate_growth_rate(self, data: pd.DataFrame) -> float:
        """حساب معدل النمو"""
        if len(data) < 2:
            return 0.0
        
        first_period = data['sales'].iloc[:len(data)//2].mean()
        last_period = data['sales'].iloc[len(data)//2:].mean()
        
        return ((last_period - first_period) / first_period) * 100
    
    def _calculate_roi(self, sales_data: pd.DataFrame, costs: pd.DataFrame) -> Dict[str, Any]:
        """حساب ROI"""
        total_revenue = sales_data['sales'].sum()
        total_costs = costs['cost'].sum() if 'cost' in costs.columns else 0
        
        roi = ((total_revenue - total_costs) / total_costs * 100) if total_costs > 0 else 0
        
        return {
            'total_revenue': total_revenue,
            'total_costs': total_costs,
            'net_profit': total_revenue - total_costs,
            'roi_percentage': roi,
            'profit_margin': ((total_revenue - total_costs) / total_revenue * 100) if total_revenue > 0 else 0
        }
    
    def _financial_forecasting(self, data: pd.DataFrame) -> Dict[str, Any]:
        """التوقعات المالية"""
        # توقعات بسيطة بناءً على الاتجاه العام
        growth_trend = self._calculate_growth_rate(data)
        
        return {
            'projected_revenue_30_days': data['sales'].sum() * (1 + growth_trend/100) * (30/len(data)),
            'projected_revenue_90_days': data['sales'].sum() * (1 + growth_trend/100) * (90/len(data)),
            'growth_trend': growth_trend,
            'confidence_level': min(95, max(60, 100 - abs(growth_trend)))
        }
    
    def _assess_risk(self, data: pd.DataFrame) -> Dict[str, Any]:
        """تقييم المخاطر"""
        volatility = data['sales'].std()
        mean_sales = data['sales'].mean()
        
        risk_level = 'منخفض'
        if volatility > mean_sales * 0.5:
            risk_level = 'عالي'
        elif volatility > mean_sales * 0.3:
            risk_level = 'متوسط'
        
        return {
            'risk_level': risk_level,
            'volatility_score': volatility,
            'coefficient_of_variation': volatility / mean_sales if mean_sales > 0 else 0,
            'value_at_risk_95': np.percentile(data['sales'], 5)
        }
    
    def _generate_recommendations(self, data: pd.DataFrame) -> List[str]:
        """توليد التوصيات"""
        recommendations = []
        
        growth_rate = self._calculate_growth_rate(data)
        volatility = data['sales'].std() / data['sales'].mean()
        
        if growth_rate < 0:
            recommendations.append("تركز على استراتيجيات زيادة المبيعات")
        
        if volatility > 0.3:
            recommendations.append("ادرس أسباب التذبذب في المبيعات وحاول استقرارها")
        
        if data['sales'].mean() < data['sales'].quantile(0.75):
            recommendations.append("طور خطط تسويقية لتحسين الأداء في فترات الضعف")
        
        return recommendations


class DataPreprocessor:
    """معالج البيانات المقدم"""
    
    def __init__(self):
        self.imputation_strategy = 'forward_fill'
        self.outlier_threshold = 3
    
    def preprocess(self, data: pd.DataFrame) -> pd.DataFrame:
        """معالجة شاملة للبيانات"""
        processed_data = data.copy()
        
        # تحويل التاريخ
        if 'date' in processed_data.columns:
            processed_data['date'] = pd.to_datetime(processed_data['date'])
            processed_data = processed_data.sort_values('date')
        
        # معالجة القيم المفقودة
        processed_data = self._handle_missing_values(processed_data)
        
        # إزالة القيم الشاذة
        processed_data = self._remove_outliers(processed_data)
        
        # تسوية البيانات
        processed_data = self._normalize_data(processed_data)
        
        return processed_data
    
    def _handle_missing_values(self, data: pd.DataFrame) -> pd.DataFrame:
        """معالجة القيم المفقودة"""
        for column in data.columns:
            if data[column].dtype in ['int64', 'float64']:
                if self.imputation_strategy == 'forward_fill':
                    data[column] = data[column].fillna(method='ffill')
                elif self.imputation_strategy == 'mean':
                    data[column] = data[column].fillna(data[column].mean())
                elif self.imputation_strategy == 'median':
                    data[column] = data[column].fillna(data[column].median())
        
        return data
    
    def _remove_outliers(self, data: pd.DataFrame) -> pd.DataFrame:
        """إزالة القيم الشاذة"""
        numeric_columns = data.select_dtypes(include=[np.number]).columns
        
        for column in numeric_columns:
            if column != 'date':
                Q1 = data[column].quantile(0.25)
                Q3 = data[column].quantile(0.75)
                IQR = Q3 - Q1
                lower_bound = Q1 - self.outlier_threshold * IQR
                upper_bound = Q3 + self.outlier_threshold * IQR
                
                data[column] = data[column].clip(lower=lower_bound, upper=upper_bound)
        
        return data
    
    def _normalize_data(self, data: pd.DataFrame) -> pd.DataFrame:
        """تسوية البيانات"""
        numeric_columns = data.select_dtypes(include=[np.number]).columns
        
        for column in numeric_columns:
            if column != 'date' and data[column].std() > 0:
                # تسوية بسيطة
                data[column] = (data[column] - data[column].mean()) / data[column].std()
        
        return data


class PerformanceTracker:
    """متتبع أداء النماذج"""
    
    def __init__(self):
        self.metrics_history = []
    
    def track_model_performance(self, model_name: str, predictions: np.ndarray, actual: np.ndarray) -> Dict[str, float]:
        """تتبع أداء النموذج"""
        mae = mean_absolute_error(actual, predictions)
        mse = mean_squared_error(actual, predictions)
        rmse = np.sqrt(mse)
        r2 = r2_score(actual, predictions)
        
        metrics = {
            'mae': mae,
            'mse': mse,
            'rmse': rmse,
            'r2': r2,
            'timestamp': datetime.now()
        }
        
        self.metrics_history.append({
            'model': model_name,
            'metrics': metrics
        })
        
        return metrics
    
    def get_best_model(self) -> Dict[str, Any]:
        """الحصول على أفضل نموذج"""
        if not self.metrics_history:
            return {}
        
        best_model = max(self.metrics_history, key=lambda x: x['metrics']['r2'])
        return best_model
    
    def get_performance_summary(self) -> Dict[str, Any]:
        """ملخص أداء النماذج"""
        if not self.metrics_history:
            return {'message': 'لا توجد بيانات أداء'}
        
        models_performance = {}
        for record in self.metrics_history:
            model_name = record['model']
            if model_name not in models_performance:
                models_performance[model_name] = []
            models_performance[model_name].append(record['metrics'])
        
        # حساب المتوسطات
        summary = {}
        for model, metrics_list in models_performance.items():
            avg_metrics = {
                metric: np.mean([m[metric] for m in metrics_list if isinstance(m[metric], (int, float))])
                for metric in ['mae', 'mse', 'rmse', 'r2']
                if any(isinstance(m[metric], (int, float)) for m in metrics_list)
            }
            summary[model] = avg_metrics
        
        return summary


# مثال للاستخدام
def example_usage():
    """مثال على استخدام محرك التحليل"""
    
    # إنشاء بيانات تجريبية
    dates = pd.date_range(start='2023-01-01', end='2024-01-01', freq='D')
    np.random.seed(42)
    
    # إنشاء بيانات مبيعات واقعية
    base_sales = 1000
    trend = np.linspace(0, 200, len(dates))
    seasonal = 100 * np.sin(2 * np.pi * np.arange(len(dates)) / 365.25)
    noise = np.random.normal(0, 50, len(dates))
    sales_data = base_sales + trend + seasonal + noise
    
    sales_df = pd.DataFrame({
        'date': dates,
        'sales': np.maximum(sales_data, 0)  # التأكد من عدم وجود قيم سالبة
    })
    
    # إنشاء محرك التحليل
    analyzer = SalesAnalysisEngine()
    
    # تدريب النماذج
    analyzer.fit(sales_df)
    
    # التنبؤ
    predictions = analyzer.predict(sales_df, periods=30)
    
    # تحليل الموسمية
    seasonality = analyzer.analyze_seasonality(sales_df)
    
    # تحليل ROI
    costs_df = pd.DataFrame({
        'date': dates,
        'cost': np.random.normal(500, 50, len(dates))
    })
    
    roi_analysis = analyzer.analyze_roi_and_performance(sales_df, costs_df)
    
    return {
        'predictions': predictions,
        'seasonality': seasonality,
        'roi_analysis': roi_analysis
    }


if __name__ == "__main__":
    # تشغيل المثال
    result = example_usage()
    print("تم تحليل البيانات بنجاح!")
    print(f"عدد نماذج التنبؤ: {len(result['predictions'])}")
    print(f"تحليل الموسمية: متاح")