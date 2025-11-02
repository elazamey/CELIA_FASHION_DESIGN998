"""
نماذج إدارة الائتمان - Credit Management Models for CELIA FASHION DESIGN
نظام آمن لإدارة حدود الائتمان والمديونيات للعملاء
"""

from sqlalchemy import Column, String, Integer, Float, DateTime, Boolean, Text, Enum, ForeignKey, DECIMAL
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from enum import Enum as PyEnum
from uuid import uuid4
import json
from datetime import datetime, timedelta

Base = declarative_base()

class CreditStatus(PyEnum):
    """حالات الائتمان"""
    ACTIVE = "active"                    # نشط
    SUSPENDED = "suspended"             # موقوف
    EXPIRED = "expired"                 # منتهي الصلاحية
    CLOSED = "closed"                   # مغلق
    OVERDUE = "overdue"                 # متأخر
    UNDER_REVIEW = "under_review"       # تحت المراجعة

class PaymentTerms(PyEnum):
    """شروط الدفع"""
    IMMEDIATE = "immediate"             # فوري
    NET_15 = "net_15"                   # 15 يوم
    NET_30 = "net_30"                   # 30 يوم
    NET_60 = "net_60"                   # 60 يوم
    NET_90 = "net_90"                   # 90 يوم
    CUSTOM = "custom"                   # مخصص

class CreditType(PyEnum):
    """نوع الائتمان"""
    RETAIL = "retail"                   # تجزئة
    WHOLESALE = "wholesale"             # جملة
    CORPORATE = "corporate"             # شركات
    BULK_ORDER = "bulk_order"           # طلبات كبيرة

class CreditAccount(Base):
    """نموذج حساب الائتمان"""
    __tablename__ = "credit_accounts"

    # المعرفات الأساسية
    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    account_number = Column(String(50), unique=True, nullable=False, index=True)
    user_id = Column(String, nullable=False, index=True)
    
    # نوع وحد الائتمان
    credit_type = Column(Enum(CreditType), nullable=False)
    credit_limit = Column(DECIMAL(12, 2), nullable=False)
    available_credit = Column(DECIMAL(12, 2), nullable=False, default=0)
    
    # الحالة والمعلومات
    status = Column(Enum(CreditStatus), default=CreditStatus.ACTIVE)
    payment_terms = Column(Enum(PaymentTerms), default=PaymentTerms.NET_30)
    
    # المعلومات المالية
    balance = Column(DECIMAL(12, 2), nullable=False, default=0)
    minimum_payment = Column(DECIMAL(12, 2), nullable=False, default=0)
    credit_limit_used = Column(DECIMAL(5, 2), nullable=False, default=0)  # النسبة المئوية
    
    # معلومات الأمان والتخمين
    collateral_amount = Column(DECIMAL(12, 2), default=0)  # ضمانات
    guarantor_info = Column(Text)  # معلومات الضامن
    
    # معلومات المراجعة والموافقة
    approved_by = Column(String)
    approval_date = Column(DateTime)
    review_date = Column(DateTime)
    expiry_date = Column(DateTime)
    
    # معلومات إضافية
    credit_score = Column(Integer, default=750)  # نقاط الائتمان (300-850)
    payment_history_score = Column(Integer, default=100)
    usage_pattern_score = Column(Integer, default=100)
    risk_score = Column(Float, default=0.0)  # درجة المخاطر
    
    # شروط خاصة
    special_conditions = Column(Text)  # شروط خاصة
    notes = Column(Text)
    metadata = Column(Text)  # JSON metadata
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    last_activity_at = Column(DateTime)

    # العلاقات
    credit_transactions = relationship("CreditTransaction", back_populates="account")
    credit_statements = relationship("CreditStatement", back_populates="account")
    credit_applications = relationship("CreditApplication", back_populates="account")

class CreditTransaction(Base):
    """نموذج معاملات الائتمان"""
    __tablename__ = "credit_transactions"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    transaction_id = Column(String(50), unique=True, nullable=False)
    account_id = Column(String, ForeignKey("credit_accounts.id"), nullable=False)
    
    # نوع المعاملة
    transaction_type = Column(String(20), nullable=False)  # purchase, payment, adjustment, fee, interest
    direction = Column(String(10), nullable=False)  # credit, debit
    
    # المبالغ
    amount = Column(DECIMAL(12, 2), nullable=False)
    balance_before = Column(DECIMAL(12, 2), nullable=False)
    balance_after = Column(DECIMAL(12, 2), nullable=False)
    
    # معلومات المرجع
    order_id = Column(String, index=True)
    invoice_id = Column(String)
    reference_number = Column(String(100))
    reference_type = Column(String(50))  # order, invoice, payment, etc.
    
    # معلومات الفائدة والرسوم
    interest_rate = Column(DECIMAL(5, 4), default=0)
    interest_amount = Column(DECIMAL(12, 2), default=0)
    fees_amount = Column(DECIMAL(12, 2), default=0)
    
    # معلومات السداد
    due_date = Column(DateTime)
    payment_due_days = Column(Integer)
    
    # معلومات إضافية
    description = Column(Text)
    category = Column(String(50))
    tags = Column(Text)  # JSON array
    
    # حالة المعاملة
    is_reversed = Column(Boolean, default=False)
    reversal_date = Column(DateTime)
    reversal_reason = Column(Text)
    
    # الطوابع الزمنية
    transaction_date = Column(DateTime, nullable=False, default=func.now())
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    # العلاقات
    account = relationship("CreditAccount", back_populates="credit_transactions")

class CreditStatement(Base):
    """نموذج كشوفات الائتمان"""
    __tablename__ = "credit_statements"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    statement_number = Column(String(50), unique=True, nullable=False)
    account_id = Column(String, ForeignKey("credit_accounts.id"), nullable=False)
    
    # الفترة الزمنية
    statement_period_start = Column(DateTime, nullable=False)
    statement_period_end = Column(DateTime, nullable=False)
    
    # المبالغ
    beginning_balance = Column(DECIMAL(12, 2), nullable=False)
    purchases = Column(DECIMAL(12, 2), nullable=False, default=0)
    payments = Column(DECIMAL(12, 2), nullable=False, default=0)
    fees = Column(DECIMAL(12, 2), nullable=False, default=0)
    interest_charges = Column(DECIMAL(12, 2), nullable=False, default=0)
    credits = Column(DECIMAL(12, 2), nullable=False, default=0)
    ending_balance = Column(DECIMAL(12, 2), nullable=False)
    
    # معلومات السداد
    minimum_payment_due = Column(DECIMAL(12, 2), nullable=False)
    payment_due_date = Column(DateTime, nullable=False)
    
    # معلومات الفوائد
    interest_rate_applied = Column(DECIMAL(5, 4), nullable=False)
    average_daily_balance = Column(DECIMAL(12, 2), default=0)
    total_days_in_period = Column(Integer, default=0)
    
    # معلومات الدفع
    payments_received = Column(DECIMAL(12, 2), default=0)
    payments_date = Column(Text)  # JSON array of dates
    late_fees_assessed = Column(DECIMAL(12, 2), default=0)
    
    # حالة الكشف
    is_paid = Column(Boolean, default=False)
    payment_date = Column(DateTime)
    is_overdue = Column(Boolean, default=False)
    overdue_days = Column(Integer, default=0)
    
    # معلومات إضافية
    notes = Column(Text)
    metadata = Column(Text)  # JSON metadata
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    generated_at = Column(DateTime, default=func.now())

    # العلاقات
    account = relationship("CreditAccount", back_populates="credit_statements")

class CreditApplication(Base):
    """نموذج طلبات الائتمان"""
    __tablename__ = "credit_applications"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    application_number = Column(String(50), unique=True, nullable=False)
    user_id = Column(String, nullable=False, index=True)
    account_id = Column(String, ForeignKey("credit_accounts.id"))
    
    # تفاصيل الطلب
    requested_limit = Column(DECIMAL(12, 2), nullable=False)
    credit_type = Column(Enum(CreditType), nullable=False)
    purpose = Column(Text, nullable=False)
    
    # معلومات العميل
    annual_income = Column(DECIMAL(12, 2))
    employment_status = Column(String(50))
    employer_name = Column(String(100))
    business_type = Column(String(50))
    years_in_business = Column(Integer)
    number_of_employees = Column(Integer)
    
    # معلومات الضمانات
    collateral_type = Column(String(50))
    collateral_value = Column(DECIMAL(12, 2))
    collateral_description = Column(Text)
    
    # معلومات إضافية
    references = Column(Text)  # JSON array
    supporting_documents = Column(Text)  # JSON array
    special_requests = Column(Text)
    
    # الحالة والمراجعة
    status = Column(String(20), default="pending")  # pending, under_review, approved, rejected
    reviewed_by = Column(String)
    review_date = Column(DateTime)
    approval_date = Column(DateTime)
    rejection_reason = Column(Text)
    
    # النتيجة النهائية
    approved_limit = Column(DECIMAL(12, 2))
    approved_interest_rate = Column(DECIMAL(5, 4))
    special_conditions = Column(Text)
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    # العلاقات
    account = relationship("CreditAccount", back_populates="credit_applications")

class CreditLimitAdjustment(Base):
    """نموذج تعديلات حد الائتمان"""
    __tablename__ = "credit_limit_adjustments"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    adjustment_id = Column(String(50), unique=True, nullable=False)
    account_id = Column(String, ForeignKey("credit_accounts.id"), nullable=False)
    
    # تفاصيل التعديل
    previous_limit = Column(DECIMAL(12, 2), nullable=False)
    new_limit = Column(DECIMAL(12, 2), nullable=False)
    adjustment_amount = Column(DECIMAL(12, 2), nullable=False)
    adjustment_type = Column(String(20))  # increase, decrease, temporary
    
    # فترة التعديل المؤقت
    temporary_expiry = Column(DateTime)
    
    # السبب والملاحظات
    reason = Column(Text, nullable=False)
    notes = Column(Text)
    supporting_documentation = Column(Text)  # JSON array
    
    # معلومات التعديل
    adjusted_by = Column(String, nullable=False)
    adjustment_date = Column(DateTime, default=func.now())
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

class CreditRiskAssessment(Base):
    """نموذج تقييم المخاطر الائتمانية"""
    __tablename__ = "credit_risk_assessments"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    account_id = Column(String, ForeignKey("credit_accounts.id"), nullable=False, index=True)
    
    # تقييم المخاطر
    risk_score = Column(Integer, nullable=False)  # 0-100
    risk_level = Column(String(20), nullable=False)  # low, medium, high, very_high
    risk_category = Column(String(50))  # consumer, business, corporate
    
    # عوامل التقييم
    credit_score = Column(Integer, default=750)
    payment_history_score = Column(Integer, default=100)
    utilization_score = Column(Integer, default=100)
    length_of_credit_score = Column(Integer, default=100)
    credit_mix_score = Column(Integer, default=100)
    new_credit_score = Column(Integer, default=100)
    
    # معلومات السلوك
    on_time_payment_rate = Column(DECIMAL(5, 2), default=100)
    max_delinquency_days = Column(Integer, default=0)
    charge_off_amount = Column(DECIMAL(12, 2), default=0)
    bankruptcy_filing_count = Column(Integer, default=0)
    
    # معلومات مالية
    debt_to_income_ratio = Column(DECIMAL(5, 2))
    current_delinquency_amount = Column(DECIMAL(12, 2), default=0)
    available_income = Column(DECIMAL(12, 2))
    
    # توقعات
    probability_of_default = Column(DECIMAL(5, 4))  # 0-1
    probability_of_recovery = Column(DECIMAL(5, 4))  # 0-1
    expected_loss = Column(DECIMAL(12, 2))  # الخسارة المتوقعة
    
    # توصيات
    recommended_action = Column(String(50))  # approve, monitor, reduce_limit, suspend, close
    monitoring_frequency = Column(String(20))  # monthly, quarterly, annually
    review_triggers = Column(Text)  # JSON array
    
    # معلومات التقييم
    evaluation_method = Column(String(50))  # automated, manual, hybrid
    model_version = Column(String(50))
    evaluator_notes = Column(Text)
    
    # الطوابع الزمنية
    assessment_date = Column(DateTime, default=func.now())
    next_review_date = Column(DateTime)
    created_at = Column(DateTime, server_default=func.now())

class CreditNotification(Base):
    """نموذج إشعارات الائتمان"""
    __tablename__ = "credit_notifications"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    account_id = Column(String, ForeignKey("credit_accounts.id"), nullable=False)
    
    # نوع الإشعار
    notification_type = Column(String(50), nullable=False)  # payment_due, limit_warning, statement_ready, etc.
    priority = Column(String(20), default="normal")  # low, normal, high, urgent
    
    # المحتوى
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    action_required = Column(Boolean, default=False)
    
    # معلومات التسليم
    delivery_method = Column(String(20))  # email, sms, push, in_app
    recipient = Column(String(255))
    status = Column(String(20), default="pending")  # pending, sent, failed, delivered
    
    # معلومات إضافية
    scheduled_date = Column(DateTime)
    sent_date = Column(DateTime)
    delivery_attempts = Column(Integer, default=0)
    max_delivery_attempts = Column(Integer, default=3)
    
    # معلومات القراءة
    is_read = Column(Boolean, default=False)
    read_date = Column(DateTime)
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

class CreditRule(Base):
    """نموذج قواعد الائتمان"""
    __tablename__ = "credit_rules"

    id = Column(String, primary_key=True, default=lambda: str(uuid4()))
    rule_name = Column(String(100), unique=True, nullable=False)
    rule_type = Column(String(50), nullable=False)  # approval, limit, risk, etc.
    
    # شروط القاعدة
    conditions = Column(Text, nullable=False)  # JSON conditions
    actions = Column(Text, nullable=False)  # JSON actions
    
    # الحالة
    is_active = Column(Boolean, default=True)
    priority = Column(Integer, default=0)
    
    # معلومات التطبيق
    affected_customer_types = Column(Text)  # JSON array
    minimum_credit_score = Column(Integer)
    maximum_debt_to_income_ratio = Column(DECIMAL(5, 2))
    
    # معلومات إضافية
    description = Column(Text)
    examples = Column(Text)
    last_updated_by = Column(String)
    
    # الطوابع الزمنية
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())