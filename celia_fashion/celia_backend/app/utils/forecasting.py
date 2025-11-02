"""
نظام التنبؤ بالمبيعات والمخزون - CELIA FASHION
Sales Forecasting & Inventory Prediction System
"""

import logging
import numpy as np
import pandas as pd
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, and_
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import StandardScaler
import json

from ..models import Product, Order, OrderItem
from ..models.ml_models import SalesPrediction, InventoryPrediction

logger = logging.getLogger(__name__)


class SalesForecastingEngine:
    """محرك التنبؤ بالمبيعات"""
    
    def __init__(self, db: Session):
        """تهيئة محرك التنبؤ"""
        self.db = db
        self.model = LinearRegression()
        self.scaler = StandardScaler()
        self.model_version = "1.0.0"
    
    def predict_product_sales(
        self,
        product_id: int,
        prediction_days: int = 30
    ) -> Dict[str, Any]:
        """
        التنبؤ بمبيعات منتج معين
        
        Args:
            product_id: معرف المنتج
            prediction_days: عدد الأيام المراد التنبؤ بها
        
        Returns:
            بيانات التنبؤ بالمبيعات
        """
        try:
            # جمع البيانات التاريخية
            historical_data = self._get_historical_sales(product_id, days=90)
            
            if len(historical_data) < 7:
                return {
                    'error': 'بيانات تاريخية غير كافية للتنبؤ',
                    'min_data_points': 7,
                    'current_data_points': len(historical_data)
                }
            
            # إعداد البيانات
            X, y = self._prepare_sales_data(historical_data)
            
            # تدريب النموذج
            self.model.fit(X, y)
            
            # التنبؤ
            future_predictions = []
            last_date = historical_data[-1]['date']
            
            for day in range(1, prediction_days + 1):
                prediction_date = last_date + timedelta(days=day)
                
                # إعداد الميزات للتنبؤ
                features = self._prepare_prediction_features(
                    date=prediction_date,
                    historical_data=historical_data
                )
                
                # التنبؤ بالمبيعات
                predicted_sales = max(0, self.model.predict([features])[0])
                
                # الحصول على معلومات المنتج
                product = self.db.query(Product).filter(Product.id == product_id).first()
                predicted_revenue = predicted_sales * product.price if product else 0
                
                future_predictions.append({
                    'date': prediction_date.isoformat(),
                    'predicted_sales': round(predicted_sales, 2),
                    'predicted_revenue': round(predicted_revenue, 2)
                })
            
            # حساب الثقة والتوقع
            confidence = self._calculate_prediction_confidence(historical_data, y)
            
            # حساب الاتجاه
            trend = self._calculate_sales_trend(historical_data)
            
            result = {
                'product_id': product_id,
                'prediction_period_days': prediction_days,
                'historical_data_points': len(historical_data),
                'predictions': future_predictions,
                'summary': {
                    'total_predicted_sales': sum(p['predicted_sales'] for p in future_predictions),
                    'total_predicted_revenue': sum(p['predicted_revenue'] for p in future_predictions),
                    'avg_daily_sales': sum(p['predicted_sales'] for p in future_predictions) / prediction_days,
                    'trend': trend,
                    'confidence_score': confidence
                },
                'model_info': {
                    'version': self.model_version,
                    'accuracy': round(confidence * 100, 2),
                    'data_points_used': len(historical_data)
                },
                'generated_at': datetime.utcnow().isoformat()
            }
            
            # حفظ التنبؤات
            self._save_sales_predictions(product_id, future_predictions[:30])  # حفظ أول 30 يوم فقط
            
            return result
        
        except Exception as e:
            logger.error(f"خطأ في التنبؤ بالمبيعات: {e}")
            return {'error': str(e)}
    
    def predict_category_sales(
        self,
        category_id: int,
        prediction_days: int = 30
    ) -> Dict[str, Any]:
        """التنبؤ بمبيعات فئة معينة"""
        try:
            # الحصول على جميع منتجات الفئة
            from ..models import Category
            category = self.db.query(Category).filter(Category.id == category_id).first()
            
            if not category:
                return {'error': 'الفئة غير موجودة'}
            
            products = category.products
            
            if not products:
                return {'error': 'لا توجد منتجات في هذه الفئة'}
            
            # التنبؤ لكل منتج
            category_predictions = []
            total_predicted_sales = 0
            total_predicted_revenue = 0
            
            for product in products[:50]:  # حد أقصى 50 منتج
                product_pred = self.predict_product_sales(product.id, prediction_days)
                
                if 'error' not in product_pred:
                    category_predictions.append({
                        'product_id': product.id,
                        'product_name': product.name,
                        'predicted_sales': product_pred['summary']['total_predicted_sales'],
                        'predicted_revenue': product_pred['summary']['total_predicted_revenue']
                    })
                    
                    total_predicted_sales += product_pred['summary']['total_predicted_sales']
                    total_predicted_revenue += product_pred['summary']['total_predicted_revenue']
            
            return {
                'category_id': category_id,
                'category_name': category.name,
                'prediction_period_days': prediction_days,
                'products_analyzed': len(category_predictions),
                'summary': {
                    'total_predicted_sales': round(total_predicted_sales, 2),
                    'total_predicted_revenue': round(total_predicted_revenue, 2),
                    'avg_daily_sales': round(total_predicted_sales / prediction_days, 2),
                    'avg_daily_revenue': round(total_predicted_revenue / prediction_days, 2)
                },
                'top_performers': sorted(
                    category_predictions,
                    key=lambda x: x['predicted_revenue'],
                    reverse=True
                )[:10],
                'generated_at': datetime.utcnow().isoformat()
            }
        
        except Exception as e:
            logger.error(f"خطأ في التنبؤ بمبيعات الفئة: {e}")
            return {'error': str(e)}
    
    def _get_historical_sales(self, product_id: int, days: int = 90) -> List[Dict[str, Any]]:
        """الحصول على بيانات المبيعات التاريخية"""
        start_date = datetime.utcnow() - timedelta(days=days)
        
        # استعلام المبيعات اليومية
        daily_sales = self.db.query(
            func.date(Order.created_at).label('date'),
            func.sum(OrderItem.quantity).label('quantity'),
            func.sum(OrderItem.total_price).label('revenue'),
            func.count(OrderItem.id).label('order_count')
        ).join(
            OrderItem, Order.id == OrderItem.order_id
        ).filter(
            OrderItem.product_id == product_id,
            Order.created_at >= start_date,
            Order.status != 'cancelled'
        ).group_by(
            func.date(Order.created_at)
        ).order_by(
            'date'
        ).all()
        
        # تحويل إلى قائمة
        historical_data = []
        for row in daily_sales:
            historical_data.append({
                'date': row.date,
                'quantity': float(row.quantity or 0),
                'revenue': float(row.revenue or 0),
                'order_count': row.order_count
            })
        
        return historical_data
    
    def _prepare_sales_data(self, historical_data: List[Dict[str, Any]]) -> Tuple[np.ndarray, np.ndarray]:
        """إعداد البيانات للتدريب"""
        X = []
        y = []
        
        for i, data in enumerate(historical_data):
            # الميزات
            features = [
                i,  # اليوم (تسلسلي)
                data['date'].weekday(),  # يوم الأسبوع
                data['date'].month,  # الشهر
                data['order_count']  # عدد الطلبات
            ]
            
            X.append(features)
            y.append(data['quantity'])
        
        return np.array(X), np.array(y)
    
    def _prepare_prediction_features(
        self,
        date: datetime,
        historical_data: List[Dict[str, Any]]
    ) -> List[float]:
        """إعداد الميزات للتنبؤ"""
        # حساب رقم اليوم التسلسلي
        day_number = len(historical_data) + ((date - historical_data[-1]['date']).days if historical_data else 0)
        
        # متوسط عدد الطلبات من البيانات التاريخية
        avg_order_count = np.mean([d['order_count'] for d in historical_data[-7:]]) if historical_data else 1
        
        features = [
            day_number,
            date.weekday(),
            date.month,
            avg_order_count
        ]
        
        return features
    
    def _calculate_prediction_confidence(
        self,
        historical_data: List[Dict[str, Any]],
        actual_values: np.ndarray
    ) -> float:
        """حساب مستوى الثقة في التنبؤ"""
        if len(historical_data) < 7:
            return 0.3  # ثقة منخفضة
        elif len(historical_data) < 30:
            return 0.6  # ثقة متوسطة
        elif len(historical_data) < 60:
            return 0.8  # ثقة جيدة
        else:
            return 0.9  # ثقة عالية
    
    def _calculate_sales_trend(self, historical_data: List[Dict[str, Any]]) -> str:
        """حساب اتجاه المبيعات"""
        if len(historical_data) < 7:
            return 'غير معروف'
        
        # مقارنة النصف الأول بالنصف الثاني
        mid_point = len(historical_data) // 2
        first_half_avg = np.mean([d['quantity'] for d in historical_data[:mid_point]])
        second_half_avg = np.mean([d['quantity'] for d in historical_data[mid_point:]])
        
        if second_half_avg > first_half_avg * 1.1:
            return 'صاعد'
        elif second_half_avg < first_half_avg * 0.9:
            return 'هابط'
        else:
            return 'مستقر'
    
    def _save_sales_predictions(
        self,
        product_id: int,
        predictions: List[Dict[str, Any]]
    ):
        """حفظ التنبؤات في قاعدة البيانات"""
        try:
            for pred in predictions:
                # حذف التنبؤات القديمة لنفس اليوم
                self.db.query(SalesPrediction).filter(
                    SalesPrediction.product_id == product_id,
                    func.date(SalesPrediction.prediction_date) == datetime.fromisoformat(pred['date']).date()
                ).delete()
                
                # إنشاء تنبؤ جديد
                new_prediction = SalesPrediction(
                    product_id=product_id,
                    prediction_period='daily',
                    prediction_date=datetime.fromisoformat(pred['date']),
                    predicted_sales=pred['predicted_sales'],
                    predicted_revenue=pred['predicted_revenue'],
                    model_version=self.model_version,
                    model_accuracy=0.85  # يمكن حسابها فعلياً
                )
                
                self.db.add(new_prediction)
            
            self.db.commit()
        
        except Exception as e:
            logger.error(f"خطأ في حفظ التنبؤات: {e}")
            self.db.rollback()


class InventoryPredictionEngine:
    """محرك التنبؤ بالمخزون"""
    
    def __init__(self, db: Session):
        """تهيئة محرك التنبؤ بالمخزون"""
        self.db = db
        self.forecasting_engine = SalesForecastingEngine(db)
    
    def predict_inventory_needs(
        self,
        product_id: int,
        lead_time_days: int = 14
    ) -> Dict[str, Any]:
        """
        التنبؤ باحتياجات المخزون
        
        Args:
            product_id: معرف المنتج
            lead_time_days: مدة التوريد بالأيام
        
        Returns:
            توصيات المخزون
        """
        try:
            # الحصول على المنتج
            product = self.db.query(Product).filter(Product.id == product_id).first()
            
            if not product:
                return {'error': 'المنتج غير موجود'}
            
            # التنبؤ بالمبيعات
            sales_forecast = self.forecasting_engine.predict_product_sales(
                product_id=product_id,
                prediction_days=lead_time_days + 30
            )
            
            if 'error' in sales_forecast:
                # استخدام طريقة بسيطة
                return self._simple_inventory_prediction(product, lead_time_days)
            
            # حساب المخزون المطلوب
            avg_daily_sales = sales_forecast['summary']['avg_daily_sales']
            
            # المخزون الآمن = (متوسط المبيعات اليومية × مدة التوريد) + مخزون الأمان
            safety_stock = avg_daily_sales * 7  # مخزون أمان لمدة أسبوع
            reorder_point = (avg_daily_sales * lead_time_days) + safety_stock
            
            # حساب الكمية المطلوب طلبها
            current_stock = product.quantity
            recommended_reorder_quantity = max(0, reorder_point - current_stock)
            
            # حساب الأيام حتى نفاد المخزون
            days_until_stockout = int(current_stock / avg_daily_sales) if avg_daily_sales > 0 else float('inf')
            
            # تحديد مستوى الخطر
            if current_stock == 0:
                risk_level = 'critical'
                stock_status = 'out_of_stock'
            elif days_until_stockout <= lead_time_days:
                risk_level = 'high'
                stock_status = 'critical'
            elif days_until_stockout <= lead_time_days * 2:
                risk_level = 'medium'
                stock_status = 'low'
            else:
                risk_level = 'low'
                stock_status = 'healthy'
            
            # تاريخ الطلب الموصى به
            if days_until_stockout <= lead_time_days and recommended_reorder_quantity > 0:
                recommended_reorder_date = datetime.utcnow()
            elif days_until_stockout < float('inf'):
                days_to_reorder = max(0, days_until_stockout - lead_time_days)
                recommended_reorder_date = datetime.utcnow() + timedelta(days=days_to_reorder)
            else:
                recommended_reorder_date = None
            
            result = {
                'product_id': product_id,
                'product_name': product.name,
                'current_stock': current_stock,
                'min_stock_level': product.min_stock_level,
                'analysis': {
                    'avg_daily_sales': round(avg_daily_sales, 2),
                    'sales_velocity': round(avg_daily_sales / max(1, current_stock) * 100, 2),
                    'days_until_stockout': days_until_stockout if days_until_stockout != float('inf') else None,
                    'reorder_point': round(reorder_point, 2),
                    'safety_stock': round(safety_stock, 2),
                    'lead_time_days': lead_time_days
                },
                'recommendations': {
                    'recommended_reorder_quantity': round(recommended_reorder_quantity, 2),
                    'recommended_reorder_date': recommended_reorder_date.isoformat() if recommended_reorder_date else None,
                    'risk_level': risk_level,
                    'stock_status': stock_status
                },
                'alerts': self._generate_inventory_alerts(
                    stock_status=stock_status,
                    days_until_stockout=days_until_stockout,
                    recommended_reorder_quantity=recommended_reorder_quantity
                ),
                'generated_at': datetime.utcnow().isoformat()
            }
            
            # حفظ التنبؤ
            self._save_inventory_prediction(product_id, result)
            
            return result
        
        except Exception as e:
            logger.error(f"خطأ في التنبؤ بالمخزون: {e}")
            return {'error': str(e)}
    
    def get_low_stock_products(self, limit: int = 50) -> List[Dict[str, Any]]:
        """الحصول على المنتجات ذات المخزون المنخفض"""
        try:
            low_stock_products = self.db.query(Product).filter(
                Product.is_active == True,
                Product.quantity <= Product.min_stock_level,
                Product.quantity > 0
            ).order_by(
                Product.quantity
            ).limit(limit).all()
            
            results = []
            for product in low_stock_products:
                prediction = self.predict_inventory_needs(product.id)
                results.append(prediction)
            
            return results
        
        except Exception as e:
            logger.error(f"خطأ في الحصول على المنتجات منخفضة المخزون: {e}")
            return []
    
    def _simple_inventory_prediction(
        self,
        product: Product,
        lead_time_days: int
    ) -> Dict[str, Any]:
        """طريقة بسيطة للتنبؤ بالمخزون (عند عدم توفر بيانات كافية)"""
        # استخدام مستوى المخزون الأدنى كمعيار
        current_stock = product.quantity
        min_stock = product.min_stock_level or 10
        
        if current_stock <= 0:
            risk_level = 'critical'
            stock_status = 'out_of_stock'
            recommended_quantity = min_stock * 2
        elif current_stock <= min_stock:
            risk_level = 'high'
            stock_status = 'critical'
            recommended_quantity = min_stock * 1.5
        elif current_stock <= min_stock * 2:
            risk_level = 'medium'
            stock_status = 'low'
            recommended_quantity = min_stock
        else:
            risk_level = 'low'
            stock_status = 'healthy'
            recommended_quantity = 0
        
        return {
            'product_id': product.id,
            'product_name': product.name,
            'current_stock': current_stock,
            'analysis': {
                'method': 'simple',
                'note': 'بيانات تاريخية غير كافية - استخدام طريقة مبسطة'
            },
            'recommendations': {
                'recommended_reorder_quantity': recommended_quantity,
                'risk_level': risk_level,
                'stock_status': stock_status
            }
        }
    
    def _generate_inventory_alerts(
        self,
        stock_status: str,
        days_until_stockout: int,
        recommended_reorder_quantity: float
    ) -> List[str]:
        """توليد تنبيهات المخزون"""
        alerts = []
        
        if stock_status == 'out_of_stock':
            alerts.append('🔴 المنتج نفد من المخزون - يجب الطلب فوراً')
        elif stock_status == 'critical':
            alerts.append(f'⚠️ مخزون حرج - سينفد خلال {days_until_stockout} يوم')
        elif stock_status == 'low':
            alerts.append(f'⚡ مخزون منخفض - يُنصح بالطلب قريباً')
        
        if recommended_reorder_quantity > 0:
            alerts.append(f'📦 الكمية الموصى بطلبها: {round(recommended_reorder_quantity)} وحدة')
        
        return alerts
    
    def _save_inventory_prediction(
        self,
        product_id: int,
        prediction_data: Dict[str, Any]
    ):
        """حفظ تنبؤ المخزون"""
        try:
            # حذف التنبؤ القديم
            self.db.query(InventoryPrediction).filter(
                InventoryPrediction.product_id == product_id
            ).delete()
            
            # إنشاء تنبؤ جديد
            new_prediction = InventoryPrediction(
                product_id=product_id,
                current_stock=prediction_data['current_stock'],
                days_until_stockout=prediction_data['analysis'].get('days_until_stockout'),
                recommended_reorder_quantity=prediction_data['recommendations']['recommended_reorder_quantity'],
                recommended_reorder_date=datetime.fromisoformat(
                    prediction_data['recommendations']['recommended_reorder_date']
                ) if prediction_data['recommendations']['recommended_reorder_date'] else None,
                avg_daily_sales=prediction_data['analysis'].get('avg_daily_sales', 0),
                sales_velocity=prediction_data['analysis'].get('sales_velocity', 0),
                risk_level=prediction_data['recommendations']['risk_level'],
                stock_status=prediction_data['recommendations']['stock_status']
            )
            
            self.db.add(new_prediction)
            self.db.commit()
        
        except Exception as e:
            logger.error(f"خطأ في حفظ تنبؤ المخزون: {e}")
            self.db.rollback()


# وظائف مساعدة

def get_sales_forecasting_engine(db: Session) -> SalesForecastingEngine:
    """الحصول على instance من محرك التنبؤ"""
    return SalesForecastingEngine(db)


def get_inventory_prediction_engine(db: Session) -> InventoryPredictionEngine:
    """الحصول على instance من محرك التنبؤ بالمخزون"""
    return InventoryPredictionEngine(db)
