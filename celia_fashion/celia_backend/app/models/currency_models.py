"""
نماذج العملات والأسعار - Currency Models for CELIA FASHION DESIGN
نظام متقدم لإدارة العملات وأسعار الصرف والتسعير المتعدد
"""

from sqlalchemy import Column, String, Integer, Float, DateTime, Boolean, Text, DECIMAL, Index
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from enum import Enum as PyEnum
from uuid import uuid4
import json
from datetime import datetime, timedelta

Base = declarative_base()

class CurrencyStatus(PyEnum):
    """حالات العملة"""
    ACTIVE = "active"                    # نشطة
    INACTIVE = "inactive"               # غير نشطة
    DEPRECATED = "deprecated"           # متوقفة
    MAINTENANCE = "maintenance"         # تحت الصيانة

class ExchangeRateSource(PyEnum):
    """مصادر أسعار الصرف"""
    MANUAL = "manual"                   # يدوي
    API_EXCHANGERATE = "api_exchangerate"
    API_FIXER = "api_fixer"
    API_OPENEXCHANGE = "api_openexchange"
    API_CURRENCYAPI = "api_currencyapi"
    BANK_RATE = "bank_rate"             # سعر البنك
    CENTRAL_BANK = "central_bank"       # البنك المركزي

class PricingStrategy(PyEnum):
    """استراتيجيات التسعير"""
    FIXED = "fixed"                     # ثابت
    DYNAMIC = "dynamic"                 # ديناميكي
    REGIONAL = "regional"               # إقليمي
    PROMOTIONAL = "promotional"         # ترويجي
    BULK = "bulk"                       # جملة

class Currency(Base):
    """نموذج العملة"""
    __tablename__ = "currencies"

    # المعرفات الأساسية
    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    code = Column(String(3), unique=True, nullable=False, index=True)
    numeric_code = Column(String(3), unique=True)
    
    # معلومات العملة
    name = Column(String(100), nullable=False)
    name_ar = Column(String(100))       # الاسم بالعربية
    symbol = Column(String(10), nullable=False)
    symbol_position = Column(String(10), default="before")  # before, after
    
    # الإعدادات المحلية
    locale = Column(String(10), default="en-US")  # en-US, ar-SA, etc.
    decimal_places = Column(Integer, default=2)
    thousands_separator = Column(String(1), default=",")
    decimal_separator = Column(String(1), default=".")
    
    # معلومات العرض
    display_name = Column(String(150))
    short_name = Column(String(50))
    alternative_names = Column(Text)    # JSON array
    
    # الحالة والمعلومات
    status = Column(String(20), default=CurrencyStatus.ACTIVE)
    is_base_currency = Column(Boolean, default=False)
    is_default_display = Column(Boolean, default=False)
    
    # معلومات البنك المركزي
    central_bank = Column(String(100))
    country_code = Column(String(2))    # ISO 3166-1 alpha-2
    region = Column(String(50))         # MENA, Europe, Asia, etc.
    
    # إعدادات التحويل
    default_rounding = Column(String(20), default="half_up")
    min_amount = Column(DECIMAL(15, 4), default=0)
    max_amount = Column(DECIMAL(15, 4))
    
    # إعدادات خاصة
    special_rules = Column(Text)        # JSON rules
    metadata = Column(Text)             # JSON metadata
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

class ExchangeRate(Base):
    """نموذج أسعار الصرف"""
    __tablename__ = "exchange_rates"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    
    # العملات
    from_currency_code = Column(String(3), nullable=False, index=True)
    to_currency_code = Column(String(3), nullable=False, index=True)
    
    # سعر الصرف
    rate = Column(DECIMAL(15, 8), nullable=False)
    inverse_rate = Column(DECIMAL(15, 8))  # السعر العكسي
    
    # المصدر والمعلومات
    source = Column(String(50), default=ExchangeRateSource.MANUAL)
    source_url = Column(String(255))
    api_key_used = Column(String(100))
    
    # معلومات الجودة
    confidence_level = Column(Float, default=1.0)  # 0-1
    quality_score = Column(Integer, default=100)   # 0-100
    
    # معلومات التحديث
    last_updated_by = Column(String(50))
    update_reason = Column(String(100))
    is_manual_override = Column(Boolean, default=False)
    
    # معلومات إضافية
    bid_rate = Column(DECIMAL(15, 8))    # سعر الشراء
    ask_rate = Column(DECIMAL(15, 8))    # سعر البيع
    spread = Column(DECIMAL(8, 6))       # الفرق
    
    # حالة السعر
    is_active = Column(Boolean, default=True)
    is_temporary = Column(Boolean, default=False)
    expires_at = Column(DateTime)
    
    # الطوابع الزمنية
    rate_timestamp = Column(DateTime, default=func.now())
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    
    # فهارس مركبة
    __table_args__ = (
        Index('idx_exchange_rates_pair', 'from_currency_code', 'to_currency_code'),
        Index('idx_exchange_rates_timestamp', 'rate_timestamp'),
        Index('idx_exchange_rates_active', 'is_active'),
    )

class CurrencyRateHistory(Base):
    """نموذج تاريخ أسعار الصرف"""
    __tablename__ = "currency_rate_history"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    
    # العملات
    from_currency_code = Column(String(3), nullable=False, index=True)
    to_currency_code = Column(String(3), nullable=False, index=True)
    
    # سعر الصرف والتاريخ
    rate = Column(DECIMAL(15, 8), nullable=False)
    date_recorded = Column(DateTime, nullable=False, index=True)
    hour_recorded = Column(Integer, default=0)  # 0-23
    
    # المصدر والمعلومات
    source = Column(String(50), default=ExchangeRateSource.MANUAL)
    data_quality = Column(String(20))  # high, medium, low
    
    # معلومات التحليل
    daily_change = Column(DECIMAL(10, 6))   # التغيير اليومي
    weekly_change = Column(DECIMAL(10, 6))  # التغيير الأسبوعي
    monthly_change = Column(DECIMAL(10, 6)) # التغيير الشهري
    
    # معلومات إضافية
    trading_volume = Column(DECIMAL(20, 2))  # حجم التداول
    market_cap = Column(DECIMAL(20, 2))      # القيمة السوقية
    volatility = Column(DECIMAL(8, 6))       # التقلبات
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    
    # فهارس مركبة
    __table_args__ = (
        Index('idx_rate_history_pair_date', 'from_currency_code', 'to_currency_code', 'date_recorded'),
        Index('idx_rate_history_date', 'date_recorded'),
    )

class CurrencyConversion(Base):
    """نموذج عمليات تحويل العملات"""
    __tablename__ = "currency_conversions"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    conversion_id = Column(String(50), unique=True, nullable=False)
    
    # معلومات التحويل
    user_id = Column(String, nullable=True)  # قد يكون NULL للتحويلات العامة
    order_id = Column(String)                # مرتبط بالطلب
    invoice_id = Column(String)              # مرتبط بالفاتورة
    
    # تفاصيل التحويل
    from_currency_code = Column(String(3), nullable=False)
    to_currency_code = Column(String(3), nullable=False)
    amount = Column(DECIMAL(15, 4), nullable=False)
    converted_amount = Column(DECIMAL(15, 4), nullable=False)
    exchange_rate = Column(DECIMAL(15, 8), nullable=False)
    
    # معلومات الجودة
    rate_source = Column(String(50))
    rate_quality = Column(Float, default=1.0)
    conversion_method = Column(String(30))  # api, manual, cached
    
    # معلومات التكلفة
    conversion_fee = Column(DECIMAL(8, 4), default=0)
    fee_currency = Column(String(3))
    total_cost = Column(DECIMAL(15, 4))
    
    # معلومات إضافية
    purpose = Column(String(100))           # purchase, display, calculation
    reference_data = Column(Text)           # JSON metadata
    user_agent = Column(String(255))
    ip_address = Column(String(45))
    
    # معلومات الحساب
    is_calculated = Column(Boolean, default=True)  # أم محسوب فعلياً
    calculation_precision = Column(Integer, default=6)
    
    # الطوابع الزمنية
    conversion_timestamp = Column(DateTime, default=func.now())
    created_at = Column(DateTime, server_default=func.now())
    
    # فهارس
    __table_args__ = (
        Index('idx_conversion_user', 'user_id'),
        Index('idx_conversion_order', 'order_id'),
        Index('idx_conversion_timestamp', 'conversion_timestamp'),
    )

class PricingRule(Base):
    """نموذج قواعد التسعير"""
    __tablename__ = "pricing_rules"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    rule_name = Column(String(100), unique=True, nullable=False)
    
    # نوع القاعدة والعملة
    rule_type = Column(String(50), nullable=False)  # currency_conversion, markup, discount
    target_currency_code = Column(String(3), nullable=False)
    base_currency_code = Column(String(3), nullable=False)
    
    # تفاصيل القاعدة
    markup_percentage = Column(DECIMAL(8, 4))      # نسبة الزيادة
    discount_percentage = Column(DECIMAL(8, 4))    # نسبة الخصم
    fixed_amount = Column(DECIMAL(10, 4))          # مبلغ ثابت
    
    # شروط القاعدة
    conditions = Column(Text)                      # JSON conditions
    min_amount = Column(DECIMAL(15, 4))
    max_amount = Column(DECIMAL(15, 4))
    customer_types = Column(Text)                  # JSON array
    
    # معلومات زمنية
    effective_from = Column(DateTime, nullable=False)
    effective_until = Column(DateTime)
    
    # الحالة والمعلومات
    is_active = Column(Boolean, default=True)
    priority = Column(Integer, default=0)
    auto_apply = Column(Boolean, default=False)
    
    # معلومات إضافية
    description = Column(Text)
    created_by = Column(String(50))
    metadata = Column(Text)                        # JSON metadata
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    
    # فهارس
    __table_args__ = (
        Index('idx_pricing_rule_currency', 'target_currency_code'),
        Index('idx_pricing_rule_active', 'is_active'),
        Index('idx_pricing_rule_dates', 'effective_from', 'effective_until'),
    )

class CurrencyAlert(Base):
    """نموذج تنبيهات العملات"""
    __tablename__ = "currency_alerts"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    alert_id = Column(String(50), unique=True, nullable=False)
    
    # معلومات التنبيه
    from_currency_code = Column(String(3), nullable=False)
    to_currency_code = Column(String(3), nullable=False)
    alert_type = Column(String(30))  # rate_increase, rate_decrease, threshold
    
    # تفاصيل التنبيه
    threshold_rate = Column(DECIMAL(15, 8))
    current_rate = Column(DECIMAL(15, 8))
    alert_percentage = Column(DECIMAL(8, 4))  # نسبة التغيير
    
    # معلومات التنبيه
    user_id = Column(String, nullable=False)
    alert_name = Column(String(100), nullable=False)
    
    # حالة التنبيه
    is_active = Column(Boolean, default=True)
    is_triggered = Column(Boolean, default=False)
    triggered_at = Column(DateTime)
    
    # معلومات التسليم
    delivery_methods = Column(Text)           # JSON array: email, sms, push
    recipients = Column(Text)                 # JSON array
    delivery_frequency = Column(String(20), default="once")  # once, daily, weekly
    
    # معلومات إضافية
    notes = Column(Text)
    metadata = Column(Text)                   # JSON metadata
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    
    # فهارس
    __table_args__ = (
        Index('idx_currency_alert_user', 'user_id'),
        Index('idx_currency_alert_active', 'is_active'),
        Index('idx_currency_alert_triggered', 'is_triggered'),
    )

class CurrencyAnalytics(Base):
    """نموذج تحليلات العملات"""
    __tablename__ = "currency_analytics"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    
    # الفترة الزمنية
    period_start = Column(DateTime, nullable=False)
    period_end = Column(DateTime, nullable=False)
    period_type = Column(String(20))  # hourly, daily, weekly, monthly
    
    # العملات
    currency_code = Column(String(3), nullable=False)
    pair_currency_code = Column(String(3), nullable=False)
    
    # الإحصائيات
    total_conversions = Column(Integer, default=0)
    total_volume = Column(DECIMAL(20, 4), default=0)
    average_rate = Column(DECIMAL(15, 8))
    min_rate = Column(DECIMAL(15, 8))
    max_rate = Column(DECIMAL(15, 8))
    
    # إحصائيات التداول
    highest_volume_day = Column(DateTime)
    lowest_volume_day = Column(DateTime)
    most_active_hour = Column(Integer)
    
    # معلومات الاستقرار
    volatility_index = Column(DECIMAL(8, 6))
    stability_score = Column(Integer, default=100)  # 0-100
    
    # معلومات الاتجاه
    trend_direction = Column(String(20))  # rising, falling, stable
    trend_strength = Column(Integer, default=0)  # 0-100
    
    # معلومات إضافية
    market_sentiment = Column(String(20))  # bullish, bearish, neutral
    news_impact_score = Column(Integer, default=0)  # 0-100
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    
    # فهارس
    __table_args__ = (
        Index('idx_currency_analytics_period', 'period_start', 'period_end'),
        Index('idx_currency_analytics_pair', 'currency_code', 'pair_currency_code'),
    )

class CurrencyConfiguration(Base):
    """نموذج إعدادات العملات"""
    __tablename__ = "currency_configuration"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    config_key = Column(String(100), unique=True, nullable=False)
    
    # قيمة الإعداد
    config_value = Column(Text, nullable=False)
    config_type = Column(String(30))  # string, number, boolean, json
    
    # معلومات الإعداد
    description = Column(Text)
    category = Column(String(50))  # api, display, formatting, rules
    is_system = Column(Boolean, default=False)
    is_editable = Column(Boolean, default=True)
    
    # معلومات التحقق
    validation_rules = Column(Text)  # JSON validation rules
    default_value = Column(Text)
    
    # معلومات الاستخدام
    last_modified_by = Column(String(50))
    usage_count = Column(Integer, default=0)
    
    # معلومات إضافية
    metadata = Column(Text)              # JSON metadata
    tags = Column(Text)                  # JSON array
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    
    # فهارس
    __table_args__ = (
        Index('idx_currency_config_category', 'category'),
        Index('idx_currency_config_system', 'is_system'),
    )

class CurrencyHoliday(Base):
    """نموذج عطل البنوك للعملات"""
    __tablename__ = "currency_holidays"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    
    # معلومات العطل
    currency_code = Column(String(3), nullable=False)
    country_code = Column(String(2), nullable=False)
    
    # تفاصيل العطل
    holiday_name = Column(String(100), nullable=False)
    holiday_name_ar = Column(String(100))
    holiday_date = Column(DateTime, nullable=False)
    holiday_type = Column(String(30))  # national, bank, religious
    
    # معلومات التداول
    trading_suspended = Column(Boolean, default=True)
    partial_trading = Column(Boolean, default=False)
    trading_hours = Column(String(50))  # "09:00-15:00" or "closed"
    
    # معلومات إضافية
    description = Column(Text)
    impact_level = Column(String(20))  # high, medium, low
    
    # حالة العطل
    is_annual = Column(Boolean, default=False)  # عطل سنوية
    recurrence_pattern = Column(String(50))  # yearly, monthly, etc.
    
    # معلومات البنك
    affected_banks = Column(Text)        # JSON array
    central_bank_note = Column(Text)
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    
    # فهارس
    __table_args__ = (
        Index('idx_currency_holiday_currency', 'currency_code'),
        Index('idx_currency_holiday_date', 'holiday_date'),
        Index('idx_currency_holiday_country', 'country_code'),
    )