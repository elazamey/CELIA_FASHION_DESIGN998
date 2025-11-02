"""
نماذج Marketing Automation - CELIA FASHION
Models لأتمتة التسويق والحملات
"""

from sqlalchemy import Column, Integer, String, Text, Float, DateTime, Boolean, ForeignKey, JSON, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base
from datetime import datetime
import enum


class CampaignStatus(str, enum.Enum):
    """حالات الحملة التسويقية"""
    DRAFT = "draft"
    SCHEDULED = "scheduled"
    RUNNING = "running"
    PAUSED = "paused"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class NotificationStatus(str, enum.Enum):
    """حالات الإشعار"""
    PENDING = "pending"
    SENT = "sent"
    DELIVERED = "delivered"
    FAILED = "failed"
    OPENED = "opened"
    CLICKED = "clicked"


class MarketingCampaign(Base):
    """حملات التسويق"""
    __tablename__ = "marketing_campaigns"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات الحملة
    campaign_name = Column(String(200), nullable=False)
    campaign_type = Column(String(50), nullable=False)  # 'email', 'push', 'sms', 'in_app'
    description = Column(Text, nullable=True)
    
    # المحتوى
    subject = Column(String(200), nullable=True)  # للإيميل
    title = Column(String(100), nullable=True)  # للإشعارات
    content = Column(Text, nullable=False)
    html_content = Column(Text, nullable=True)
    
    # الاستهداف
    target_segment_id = Column(Integer, ForeignKey('user_segments.id'), nullable=True)
    target_criteria = Column(JSON, nullable=True)  # معايير إضافية
    
    # الجدولة
    status = Column(Enum(CampaignStatus), default=CampaignStatus.DRAFT)
    schedule_type = Column(String(30), default='immediate')  # 'immediate', 'scheduled', 'recurring'
    scheduled_at = Column(DateTime(timezone=True), nullable=True)
    recurring_pattern = Column(String(50), nullable=True)  # 'daily', 'weekly', 'monthly'
    
    # الإحصائيات
    total_recipients = Column(Integer, default=0)
    sent_count = Column(Integer, default=0)
    delivered_count = Column(Integer, default=0)
    opened_count = Column(Integer, default=0)
    clicked_count = Column(Integer, default=0)
    converted_count = Column(Integer, default=0)
    failed_count = Column(Integer, default=0)
    
    # معدلات الأداء
    open_rate = Column(Float, default=0.0)
    click_rate = Column(Float, default=0.0)
    conversion_rate = Column(Float, default=0.0)
    
    # الإيرادات
    revenue_generated = Column(Float, default=0.0)
    roi = Column(Float, default=0.0)  # Return on Investment
    
    # إعدادات متقدمة
    send_time_optimization = Column(Boolean, default=False)  # أفضل وقت للإرسال
    personalization_enabled = Column(Boolean, default=True)
    ab_test_enabled = Column(Boolean, default=False)
    
    # البيانات الإضافية
    tags = Column(JSON, nullable=True)
    metadata = Column(JSON, nullable=True)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    started_at = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    
    # العلاقات
    notifications = relationship("Notification", back_populates="campaign", cascade="all, delete-orphan")


class Notification(Base):
    """إشعارات فردية"""
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # الارتباط
    campaign_id = Column(Integer, ForeignKey('marketing_campaigns.id'), nullable=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    
    # نوع الإشعار
    notification_type = Column(String(30), nullable=False)  # 'email', 'push', 'sms', 'in_app'
    priority = Column(String(20), default='normal')  # 'low', 'normal', 'high', 'urgent'
    
    # المحتوى
    title = Column(String(200), nullable=True)
    message = Column(Text, nullable=False)
    html_content = Column(Text, nullable=True)
    
    # البيانات الإضافية
    action_url = Column(String(500), nullable=True)
    action_text = Column(String(50), nullable=True)
    icon_url = Column(String(500), nullable=True)
    image_url = Column(String(500), nullable=True)
    
    # الحالة
    status = Column(Enum(NotificationStatus), default=NotificationStatus.PENDING)
    
    # التفاعل
    sent_at = Column(DateTime(timezone=True), nullable=True)
    delivered_at = Column(DateTime(timezone=True), nullable=True)
    opened_at = Column(DateTime(timezone=True), nullable=True)
    clicked_at = Column(DateTime(timezone=True), nullable=True)
    
    # معلومات الإرسال
    provider = Column(String(50), nullable=True)  # 'sendgrid', 'firebase', 'twilio'
    provider_message_id = Column(String(200), nullable=True)
    error_message = Column(Text, nullable=True)
    retry_count = Column(Integer, default=0)
    
    # البيانات
    metadata = Column(JSON, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    expires_at = Column(DateTime(timezone=True), nullable=True)
    
    # العلاقات
    campaign = relationship("MarketingCampaign", back_populates="notifications")


class AutomationRule(Base):
    """قواعد الأتمتة التسويقية"""
    __tablename__ = "automation_rules"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات القاعدة
    rule_name = Column(String(100), nullable=False)
    rule_type = Column(String(50), nullable=False)  # 'trigger', 'scheduled', 'behavioral'
    description = Column(Text, nullable=True)
    
    # المحفز (Trigger)
    trigger_event = Column(String(50), nullable=False)  # 'cart_abandoned', 'first_purchase', 'birthday', etc.
    trigger_conditions = Column(JSON, nullable=True)  # شروط إضافية
    
    # التأخير
    delay_type = Column(String(20), nullable=True)  # 'immediate', 'hours', 'days'
    delay_value = Column(Integer, nullable=True)
    
    # الإجراء
    action_type = Column(String(50), nullable=False)  # 'send_email', 'send_push', 'add_to_segment', 'apply_discount'
    action_config = Column(JSON, nullable=False)  # تكوين الإجراء
    
    # الاستهداف
    target_segment_id = Column(Integer, ForeignKey('user_segments.id'), nullable=True)
    target_conditions = Column(JSON, nullable=True)
    
    # الحالة
    is_active = Column(Boolean, default=True)
    priority = Column(Integer, default=0)  # أولوية التنفيذ
    
    # الإحصائيات
    triggered_count = Column(Integer, default=0)
    success_count = Column(Integer, default=0)
    failed_count = Column(Integer, default=0)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_triggered_at = Column(DateTime(timezone=True), nullable=True)


class PromotionalOffer(Base):
    """العروض الترويجية"""
    __tablename__ = "promotional_offers"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات العرض
    offer_name = Column(String(100), nullable=False)
    offer_type = Column(String(30), nullable=False)  # 'discount', 'bogo', 'free_shipping', 'bundle'
    description = Column(Text, nullable=True)
    
    # تفاصيل العرض
    discount_type = Column(String(20), nullable=True)  # 'percentage', 'fixed_amount'
    discount_value = Column(Float, nullable=True)
    min_purchase_amount = Column(Float, nullable=True)
    max_discount_amount = Column(Float, nullable=True)
    
    # كود الخصم
    promo_code = Column(String(50), unique=True, nullable=True)
    is_public = Column(Boolean, default=True)  # عام أم خاص
    
    # الاستهداف
    target_segment_id = Column(Integer, ForeignKey('user_segments.id'), nullable=True)
    target_products = Column(JSON, nullable=True)  # قائمة معرفات المنتجات
    target_categories = Column(JSON, nullable=True)  # قائمة معرفات الفئات
    
    # القيود
    usage_limit_per_user = Column(Integer, nullable=True)
    total_usage_limit = Column(Integer, nullable=True)
    current_usage_count = Column(Integer, default=0)
    
    # الفترة
    start_date = Column(DateTime(timezone=True), nullable=False)
    end_date = Column(DateTime(timezone=True), nullable=False)
    
    # الحالة
    is_active = Column(Boolean, default=True)
    is_automated = Column(Boolean, default=False)  # تفعيل تلقائي
    
    # الإحصائيات
    view_count = Column(Integer, default=0)
    applied_count = Column(Integer, default=0)
    conversion_count = Column(Integer, default=0)
    revenue_generated = Column(Float, default=0.0)
    revenue_lost = Column(Float, default=0.0)  # الإيرادات المفقودة بسبب الخصم
    
    # البيانات الإضافية
    tags = Column(JSON, nullable=True)
    metadata = Column(JSON, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class CustomerJourney(Base):
    """رحلة العميل"""
    __tablename__ = "customer_journeys"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    
    # المرحلة
    stage = Column(String(50), nullable=False)  # 'awareness', 'consideration', 'purchase', 'retention', 'advocacy'
    previous_stage = Column(String(50), nullable=True)
    
    # نقاط الاتصال
    touchpoints = Column(JSON, nullable=True)  # قائمة نقاط التفاعل
    last_interaction_type = Column(String(50), nullable=True)
    last_interaction_date = Column(DateTime(timezone=True), nullable=True)
    
    # المقاييس
    total_visits = Column(Integer, default=0)
    total_purchases = Column(Integer, default=0)
    total_revenue = Column(Float, default=0.0)
    avg_order_value = Column(Float, default=0.0)
    
    # معدلات التحويل
    awareness_to_consideration = Column(Float, default=0.0)
    consideration_to_purchase = Column(Float, default=0.0)
    purchase_to_retention = Column(Float, default=0.0)
    
    # الحالة
    is_active_customer = Column(Boolean, default=True)
    churn_risk_score = Column(Float, default=0.0)  # خطر فقدان العميل (0-1)
    customer_lifetime_value = Column(Float, default=0.0)
    
    # التواريخ المهمة
    first_visit_at = Column(DateTime(timezone=True), nullable=True)
    first_purchase_at = Column(DateTime(timezone=True), nullable=True)
    last_purchase_at = Column(DateTime(timezone=True), nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class EmailTemplate(Base):
    """قوالب البريد الإلكتروني"""
    __tablename__ = "email_templates"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات القالب
    template_name = Column(String(100), nullable=False, unique=True)
    template_type = Column(String(50), nullable=False)  # 'transactional', 'promotional', 'notification'
    description = Column(Text, nullable=True)
    
    # المحتوى
    subject = Column(String(200), nullable=False)
    html_content = Column(Text, nullable=False)
    text_content = Column(Text, nullable=True)
    
    # المتغيرات
    variables = Column(JSON, nullable=True)  # قائمة المتغيرات المتاحة
    
    # التصميم
    preview_image = Column(String(500), nullable=True)
    category = Column(String(50), nullable=True)
    
    # الحالة
    is_active = Column(Boolean, default=True)
    is_default = Column(Boolean, default=False)
    
    # إحصائيات الاستخدام
    usage_count = Column(Integer, default=0)
    avg_open_rate = Column(Float, default=0.0)
    avg_click_rate = Column(Float, default=0.0)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_used_at = Column(DateTime(timezone=True), nullable=True)


class SMSCampaign(Base):
    """حملات الرسائل النصية"""
    __tablename__ = "sms_campaigns"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات الحملة
    campaign_name = Column(String(100), nullable=False)
    message_content = Column(String(160), nullable=False)  # حد الرسالة النصية
    
    # الاستهداف
    target_segment_id = Column(Integer, ForeignKey('user_segments.id'), nullable=True)
    target_phone_numbers = Column(JSON, nullable=True)  # أرقام محددة
    
    # الجدولة
    status = Column(String(20), default='draft')
    scheduled_at = Column(DateTime(timezone=True), nullable=True)
    
    # الإحصائيات
    total_recipients = Column(Integer, default=0)
    sent_count = Column(Integer, default=0)
    delivered_count = Column(Integer, default=0)
    failed_count = Column(Integer, default=0)
    clicked_count = Column(Integer, default=0)  # للروابط المختصرة
    
    # التكلفة
    cost_per_message = Column(Float, nullable=True)
    total_cost = Column(Float, default=0.0)
    
    # الموفر
    provider = Column(String(50), nullable=True)  # 'twilio', 'nexmo', etc.
    provider_campaign_id = Column(String(200), nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    sent_at = Column(DateTime(timezone=True), nullable=True)
