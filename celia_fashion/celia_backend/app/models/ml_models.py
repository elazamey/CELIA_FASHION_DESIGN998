"""
نماذج Machine Learning - CELIA FASHION
Models للذكاء الاصطناعي والتعلم الآلي
"""

from sqlalchemy import Column, Integer, String, Text, Float, DateTime, Boolean, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base
from datetime import datetime


class ProductRecommendation(Base):
    """نموذج توصيات المنتجات"""
    __tablename__ = "product_recommendations"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=True)  # null للتوصيات العامة
    product_id = Column(Integer, ForeignKey('products.id'), nullable=False)
    
    # نوع التوصية
    recommendation_type = Column(String(50), nullable=False)  # 'collaborative', 'content_based', 'trending', 'similar'
    
    # البيانات والنقاط
    score = Column(Float, nullable=False)  # نقاط التوصية (0-1)
    confidence = Column(Float, nullable=False)  # مستوى الثقة (0-1)
    
    # البيانات التفسيرية
    reasoning = Column(JSON, nullable=True)  # سبب التوصية
    
    # معلومات النموذج
    model_version = Column(String(20), nullable=True)
    model_type = Column(String(50), nullable=True)  # 'ml_model', 'rule_based', 'hybrid'
    
    # الفعالية
    shown_count = Column(Integer, default=0)  # عدد مرات العرض
    click_count = Column(Integer, default=0)  # عدد النقرات
    conversion_count = Column(Integer, default=0)  # عدد التحويلات (الشراء)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    expires_at = Column(DateTime(timezone=True), nullable=True)  # تاريخ انتهاء الصلاحية
    last_shown_at = Column(DateTime(timezone=True), nullable=True)


class UserInteraction(Base):
    """سجل تفاعلات المستخدم"""
    __tablename__ = "user_interactions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=True)  # null للزوار غير المسجلين
    session_id = Column(String(100), nullable=True)  # معرف الجلسة
    
    # بيانات التفاعل
    interaction_type = Column(String(50), nullable=False)  # 'view', 'click', 'add_to_cart', 'purchase', 'search', 'wishlist'
    product_id = Column(Integer, ForeignKey('products.id'), nullable=True)
    category_id = Column(Integer, ForeignKey('categories.id'), nullable=True)
    
    # بيانات إضافية
    interaction_data = Column(JSON, nullable=True)  # بيانات تفصيلية
    duration_seconds = Column(Integer, nullable=True)  # مدة التفاعل
    page_url = Column(String(500), nullable=True)
    referrer_url = Column(String(500), nullable=True)
    
    # معلومات الجهاز
    device_type = Column(String(20), nullable=True)  # 'desktop', 'mobile', 'tablet'
    browser = Column(String(50), nullable=True)
    ip_address = Column(String(45), nullable=True)
    
    # التوقيت
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class SalesPrediction(Base):
    """توقعات المبيعات"""
    __tablename__ = "sales_predictions"
    
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey('products.id'), nullable=False)
    
    # فترة التوقع
    prediction_period = Column(String(20), nullable=False)  # 'daily', 'weekly', 'monthly'
    prediction_date = Column(DateTime(timezone=True), nullable=False)
    
    # التوقعات
    predicted_sales = Column(Float, nullable=False)  # الكمية المتوقعة
    predicted_revenue = Column(Float, nullable=False)  # الإيرادات المتوقعة
    confidence_interval_low = Column(Float, nullable=True)  # الحد الأدنى
    confidence_interval_high = Column(Float, nullable=True)  # الحد الأعلى
    
    # المبيعات الفعلية (للمقارنة لاحقاً)
    actual_sales = Column(Float, nullable=True)
    actual_revenue = Column(Float, nullable=True)
    
    # معلومات النموذج
    model_version = Column(String(20), nullable=True)
    model_accuracy = Column(Float, nullable=True)  # دقة النموذج
    
    # بيانات إضافية
    factors = Column(JSON, nullable=True)  # العوامل المؤثرة
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class InventoryPrediction(Base):
    """توقعات المخزون"""
    __tablename__ = "inventory_predictions"
    
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey('products.id'), nullable=False)
    
    # الحالة الحالية
    current_stock = Column(Integer, nullable=False)
    
    # التوقعات
    days_until_stockout = Column(Integer, nullable=True)  # أيام حتى نفاد المخزون
    recommended_reorder_quantity = Column(Integer, nullable=True)  # الكمية الموصى بطلبها
    recommended_reorder_date = Column(DateTime(timezone=True), nullable=True)
    
    # معدلات البيع
    avg_daily_sales = Column(Float, nullable=False)
    sales_velocity = Column(Float, nullable=False)  # سرعة البيع
    
    # مستويات الخطر
    risk_level = Column(String(20), nullable=False)  # 'low', 'medium', 'high', 'critical'
    stock_status = Column(String(30), nullable=False)  # 'healthy', 'low', 'critical', 'out_of_stock'
    
    # معلومات إضافية
    seasonality_factor = Column(Float, nullable=True)  # عامل الموسمية
    trend_factor = Column(Float, nullable=True)  # عامل الاتجاه
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class PriceOptimization(Base):
    """تحسين الأسعار الديناميكية"""
    __tablename__ = "price_optimizations"
    
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey('products.id'), nullable=False)
    
    # الأسعار
    current_price = Column(Float, nullable=False)
    recommended_price = Column(Float, nullable=False)
    min_price = Column(Float, nullable=True)  # الحد الأدنى
    max_price = Column(Float, nullable=True)  # الحد الأقصى
    
    # التوقعات
    expected_demand_change = Column(Float, nullable=True)  # التغير المتوقع في الطلب (%)
    expected_revenue_change = Column(Float, nullable=True)  # التغير المتوقع في الإيرادات (%)
    expected_profit_change = Column(Float, nullable=True)  # التغير المتوقع في الأرباح (%)
    
    # العوامل المؤثرة
    competition_factor = Column(Float, nullable=True)
    demand_factor = Column(Float, nullable=True)
    inventory_factor = Column(Float, nullable=True)
    seasonality_factor = Column(Float, nullable=True)
    
    # البيانات التفسيرية
    optimization_strategy = Column(String(50), nullable=True)  # 'maximize_revenue', 'maximize_profit', 'clear_inventory'
    reasoning = Column(JSON, nullable=True)
    
    # الحالة
    is_applied = Column(Boolean, default=False)
    applied_at = Column(DateTime(timezone=True), nullable=True)
    
    # النتائج
    actual_impact = Column(JSON, nullable=True)  # النتائج الفعلية بعد التطبيق
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    expires_at = Column(DateTime(timezone=True), nullable=True)


class MLModel(Base):
    """سجل نماذج التعلم الآلي"""
    __tablename__ = "ml_models"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات النموذج
    model_name = Column(String(100), nullable=False)
    model_type = Column(String(50), nullable=False)  # 'recommendation', 'prediction', 'classification'
    model_version = Column(String(20), nullable=False)
    
    # البيانات
    training_data_size = Column(Integer, nullable=True)
    features = Column(JSON, nullable=True)  # قائمة الميزات المستخدمة
    
    # الأداء
    accuracy = Column(Float, nullable=True)
    precision_score = Column(Float, nullable=True)
    recall_score = Column(Float, nullable=True)
    f1_score = Column(Float, nullable=True)
    
    # معلومات التدريب
    trained_at = Column(DateTime(timezone=True), nullable=True)
    training_duration_seconds = Column(Integer, nullable=True)
    
    # الحالة
    is_active = Column(Boolean, default=False)
    is_production = Column(Boolean, default=False)
    
    # البيانات الإضافية
    hyperparameters = Column(JSON, nullable=True)
    metrics = Column(JSON, nullable=True)  # مقاييس إضافية
    notes = Column(Text, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class ABTest(Base):
    """اختبارات A/B"""
    __tablename__ = "ab_tests"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات الاختبار
    test_name = Column(String(100), nullable=False)
    test_type = Column(String(50), nullable=False)  # 'price', 'ui', 'recommendation', 'content'
    description = Column(Text, nullable=True)
    
    # المتغيرات
    variant_a = Column(JSON, nullable=False)  # المتغير A (control)
    variant_b = Column(JSON, nullable=False)  # المتغير B (test)
    variant_c = Column(JSON, nullable=True)  # متغير إضافي (اختياري)
    
    # الحالة
    status = Column(String(20), default='draft')  # 'draft', 'running', 'paused', 'completed'
    
    # الإحصائيات
    variant_a_views = Column(Integer, default=0)
    variant_a_conversions = Column(Integer, default=0)
    variant_b_views = Column(Integer, default=0)
    variant_b_conversions = Column(Integer, default=0)
    variant_c_views = Column(Integer, default=0)
    variant_c_conversions = Column(Integer, default=0)
    
    # النتائج
    winner_variant = Column(String(10), nullable=True)  # 'a', 'b', 'c'
    confidence_level = Column(Float, nullable=True)
    statistical_significance = Column(Boolean, default=False)
    
    # المدة
    start_date = Column(DateTime(timezone=True), nullable=True)
    end_date = Column(DateTime(timezone=True), nullable=True)
    duration_days = Column(Integer, nullable=True)
    
    # الاستهداف
    target_segment = Column(JSON, nullable=True)  # شروط الاستهداف
    traffic_split = Column(Float, default=0.5)  # نسبة التوزيع (0-1)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class UserSegment(Base):
    """تقسيم العملاء"""
    __tablename__ = "user_segments"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات القطاع
    segment_name = Column(String(100), nullable=False)
    segment_type = Column(String(50), nullable=False)  # 'behavioral', 'demographic', 'rfm', 'custom'
    description = Column(Text, nullable=True)
    
    # شروط التقسيم
    criteria = Column(JSON, nullable=False)  # شروط الانتماء للقطاع
    
    # الإحصائيات
    user_count = Column(Integer, default=0)
    avg_order_value = Column(Float, nullable=True)
    avg_lifetime_value = Column(Float, nullable=True)
    conversion_rate = Column(Float, nullable=True)
    
    # القيمة
    segment_value = Column(String(20), nullable=True)  # 'high', 'medium', 'low'
    engagement_level = Column(String(20), nullable=True)  # 'highly_engaged', 'engaged', 'at_risk', 'dormant'
    
    # الحالة
    is_active = Column(Boolean, default=True)
    is_dynamic = Column(Boolean, default=True)  # تحديث تلقائي
    
    # معلومات إضافية
    tags = Column(JSON, nullable=True)
    notes = Column(Text, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_calculated_at = Column(DateTime(timezone=True), nullable=True)
