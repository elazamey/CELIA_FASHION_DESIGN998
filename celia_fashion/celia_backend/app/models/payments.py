"""
نماذج المدفوعات - Payment Models for CELIA FASHION DESIGN
نظام آمن لإدارة المدفوعات مع دعم متعدد الطرق
"""

from sqlalchemy import Column, String, Integer, Float, DateTime, Boolean, Text, Enum, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from enum import Enum as PyEnum
from uuid import uuid4
import json
from datetime import datetime

Base = declarative_base()

class PaymentStatus(PyEnum):
    """حالات المدفوعات"""
    PENDING = "pending"          # في الانتظار
    PROCESSING = "processing"    # قيد المعالجة
    COMPLETED = "completed"      # مكتملة
    FAILED = "failed"           # فشلت
    CANCELLED = "cancelled"     # ملغية
    REFUNDED = "refunded"       # مستردة
    PARTIALLY_REFUNDED = "partially_refunded"  # مستردة جزئياً
    DISPUTED = "disputed"       # متنازع عليها

class PaymentMethod(PyEnum):
    """طرق الدفع"""
    CREDIT_CARD = "credit_card"           # بطاقة ائتمان
    DEBIT_CARD = "debit_card"            # بطاقة خصم
    PAYPAL = "paypal"                    # باي بال
    BANK_TRANSFER = "bank_transfer"      # تحويل بنكي
    DIGITAL_WALLET = "digital_wallet"    # محفظة رقمية
    CASH_ON_DELIVERY = "cash_on_delivery"  # الدفع عند التسليم
    APPLE_PAY = "apple_pay"              # أبل باي
    GOOGLE_PAY = "google_pay"            # جوجل باي

class Currency(PyEnum):
    """العملات المدعومة"""
    USD = "USD"
    EUR = "EUR"
    SAR = "SAR"  # الريال السعودي
    AED = "AED"  # درهم الإمارات
    KWD = "KWD"  # دينار كويتي
    QAR = "QAR"  # ريال قطري
    BHD = "BHD"  # دينار بحريني

class PaymentTransaction(Base):
    """نموذج معاملات المدفوعات"""
    __tablename__ = "payment_transactions"

    # المعرفات الأساسية
    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    transaction_id = Column(String, unique=True, nullable=False)
    
    # معلومات الطلب
    order_id = Column(String, nullable=False, index=True)
    user_id = Column(String, nullable=False, index=True)
    
    # تفاصيل المبلغ والعملة
    amount = Column(Float, nullable=False)
    currency = Column(Enum(Currency), nullable=False, default=Currency.SAR)
    original_amount = Column(Float, nullable=False)  # المبلغ قبل التحويل
    
    # معلومات الدفع
    payment_method = Column(Enum(PaymentMethod), nullable=False)
    status = Column(Enum(PaymentStatus), default=PaymentStatus.PENDING)
    
    # معلومات البطاقة (مشفرة)
    card_last_four = Column(String(4))  # آخر 4 أرقام فقط
    card_brand = Column(String(50))     # Visa, Mastercard, etc.
    card_token = Column(Text)           # رمز مشفر للبطاقة
    
    # معلومات المحفظة الرقمية
    wallet_id = Column(String)
    wallet_provider = Column(String)    # Apple Pay, Google Pay, etc.
    
    # معلومات التحويل البنكي
    bank_name = Column(String(100))
    account_number = Column(String(50))
    iban = Column(String(50))           # رقم الحساب الدولي
    
    # معلومات الـ Gateway
    gateway_name = Column(String(50))   # stripe, paypal, etc.
    gateway_transaction_id = Column(String(100))
    gateway_response = Column(Text)     # استجابة الـ Gateway
    gateway_fee = Column(Float, default=0.0)
    
    # معلومات الأمان
    fraud_score = Column(Float, default=0.0)
    is_fraud = Column(Boolean, default=False)
    risk_level = Column(String(20), default="low")  # low, medium, high
    
    # معلومات التشفير والتوقيع
    encrypted_data = Column(Text)       # بيانات مشفرة
    signature = Column(String(255))     # التوقيع الرقمي
    
    # معلومات الاسترداد
    refund_amount = Column(Float, default=0.0)
    refund_reason = Column(Text)
    refund_date = Column(DateTime)
    
    # معلومات إضافية
    metadata = Column(Text)  # JSON metadata
    notes = Column(Text)
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    completed_at = Column(DateTime)
    
    # العلاقات
    refunds = relationship("PaymentRefund", back_populates="transaction")

class PaymentRefund(Base):
    """نموذج الاستردادات"""
    __tablename__ = "payment_refunds"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    refund_id = Column(String, unique=True, nullable=False)
    transaction_id = Column(String, ForeignKey("payment_transactions.id"), nullable=False)
    
    # تفاصيل الاسترداد
    amount = Column(Float, nullable=False)
    reason = Column(Text, nullable=False)
    status = Column(String(20), default="pending")
    
    # معلومات المعالجة
    processed_by = Column(String)  # ID المستخدم الذي قام بالمعالجة
    processed_at = Column(DateTime)
    gateway_refund_id = Column(String(100))
    
    # معلومات إضافية
    metadata = Column(Text)
    notes = Column(Text)
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    
    # العلاقات
    transaction = relationship("PaymentTransaction", back_populates="refunds")

class PaymentMethodToken(Base):
    """نموذج رموز طرق الدفع المحفوظة"""
    __tablename__ = "payment_method_tokens"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    user_id = Column(String, nullable=False, index=True)
    
    # معلومات البطاقة
    card_token = Column(String(255), nullable=False)
    card_last_four = Column(String(4), nullable=False)
    card_brand = Column(String(50))
    card_type = Column(String(20))  # credit, debit
    expiry_month = Column(Integer)
    expiry_year = Column(Integer)
    cardholder_name = Column(String(100))
    
    # معلومات المحفظة
    wallet_token = Column(String(255))
    wallet_provider = Column(String(50))
    wallet_email = Column(String(100))
    
    # معلومات الأمان
    is_default = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    
    # معلومات إضافية
    metadata = Column(Text)
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

class PaymentGateway(Base):
    """نموذج إعدادات بوابات الدفع"""
    __tablename__ = "payment_gateways"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    name = Column(String(50), unique=True, nullable=False)  # stripe, paypal, etc.
    display_name = Column(String(100), nullable=False)
    
    # إعدادات الاتصال
    api_key = Column(Text)
    secret_key = Column(Text)
    webhook_secret = Column(Text)
    environment = Column(String(20), default="sandbox")  # sandbox, production
    
    # إعدادات القبول
    supported_currencies = Column(Text)  # JSON array
    supported_payment_methods = Column(Text)  # JSON array
    minimum_amount = Column(Float, default=0.0)
    maximum_amount = Column(Float)
    
    # إعدادات الأمان
    requires_3ds = Column(Boolean, default=False)
    fraud_protection = Column(Boolean, default=True)
    risk_scoring = Column(Boolean, default=True)
    
    # الإعدادات العامة
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)
    
    # معلومات إضافية
    configuration = Column(Text)  # JSON configuration
    documentation_url = Column(String(255))
    support_url = Column(String(255))
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

class PaymentDispute(Base:
    """نموذج النزاعات"""
    __tablename__ = "payment_disputes"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    dispute_id = Column(String, unique=True, nullable=False)
    transaction_id = Column(String, ForeignKey("payment_transactions.id"), nullable=False)
    
    # تفاصيل النزاع
    reason = Column(String(100), nullable=False)
    description = Column(Text)
    status = Column(String(20), default="open")  # open, won, lost
    
    # المبالغ
    disputed_amount = Column(Float, nullable=False)
    covered_amount = Column(Float, default=0.0)
    
    # معلومات الـ Gateway
    gateway_dispute_id = Column(String(100))
    gateway_reason = Column(String(100))
    
    # معلومات الحل
    resolution = Column(Text)
    resolved_at = Column(DateTime)
    resolved_by = Column(String)
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

class PaymentAnalytics(Base):
    """نموذج تحليلات المدفوعات"""
    __tablename__ = "payment_analytics"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    
    # الفترة الزمنية
    period_start = Column(DateTime, nullable=False)
    period_end = Column(DateTime, nullable=False)
    period_type = Column(String(20))  # daily, weekly, monthly, yearly
    
    # الإحصائيات العامة
    total_transactions = Column(Integer, default=0)
    successful_transactions = Column(Integer, default=0)
    failed_transactions = Column(Integer, default=0)
    pending_transactions = Column(Integer, default=0)
    
    # المبالغ
    total_amount = Column(Float, default=0.0)
    successful_amount = Column(Float, default=0.0)
    refunded_amount = Column(Float, default=0.0)
    gateway_fees = Column(Float, default=0.0)
    
    # الإحصائيات حسب الطريقة
    payment_methods_breakdown = Column(Text)  # JSON
    currencies_breakdown = Column(Text)       # JSON
    countries_breakdown = Column(Text)        # JSON
    
    # معدلات النجاح
    success_rate = Column(Float, default=0.0)
    refund_rate = Column(Float, default=0.0)
    fraud_rate = Column(Float, default=0.0)
    
    # معلومات إضافية
    metadata = Column(Text)
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())

class PaymentNotification(Base):
    """نموذج إشعارات المدفوعات"""
    __tablename__ = "payment_notifications"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    transaction_id = Column(String, ForeignKey("payment_transactions.id"), nullable=False)
    
    # معلومات الإشعار
    type = Column(String(50), nullable=False)  # payment_completed, payment_failed, etc.
    recipient_type = Column(String(20))  # email, sms, push, webhook
    recipient = Column(String(255), nullable=False)
    
    # المحتوى
    subject = Column(String(255))
    content = Column(Text)
    metadata = Column(Text)
    
    # حالة الإرسال
    status = Column(String(20), default="pending")  # pending, sent, failed
    sent_at = Column(DateTime)
    error_message = Column(Text)
    
    # محاولة إعادة الإرسال
    retry_count = Column(Integer, default=0)
    max_retries = Column(Integer, default=3)
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())