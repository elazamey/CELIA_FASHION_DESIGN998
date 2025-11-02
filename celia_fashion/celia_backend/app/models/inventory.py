"""
نماذج إدارة المخزون لـ CELIA FASHION
تحدد هيكل جداول تتبع حركة المخزون والتنبيهات والجرد
"""

from sqlalchemy import Column, Integer, String, Text, Float, DateTime, Boolean, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base
import enum
from datetime import datetime

class StockMovementType(str, enum.Enum):
    """أنواع حركة المخزون"""
    PURCHASE = "purchase"           # شراء (زيادة)
    SALE = "sale"                   # بيع (نقصان)
    RETURN = "return"               # إرجاع (زيادة)
    ADJUSTMENT = "adjustment"       # تعديل (زيادة/نقصان)
    TRANSFER = "transfer"           # تحويل (نقصان/زيادة)
    DAMAGE = "damage"               # تلف (نقصان)
    EXPIRED = "expired"             # انتهاء صلاحية (نقصان)
    DAMAGED_RETURN = "damaged_return"  # إرجاع تالف (زيادة)
    COUNT_ADJUSTMENT = "count_adjustment"  # تعديل الجرد

class StockAlertType(str, enum.Enum):
    """أنواع التنبيهات"""
    LOW_STOCK = "low_stock"              # مخزون منخفض
    OUT_OF_STOCK = "out_of_stock"        # نفاد المخزون
    OVERSTOCK = "overstock"              # زيادة في المخزون
    EXPIRING_SOON = "expiring_soon"      # قريب الانتهاء
    EXPIRED = "expired"                  # منتهي الصلاحية
    SLOW_MOVING = "slow_moving"          # بطء في الحركة
    FAST_MOVING = "fast_moving"          # سرعة في الحركة

class StockAlertStatus(str, enum.Enum):
    """حالات التنبيهات"""
    ACTIVE = "active"               # نشط
    ACKNOWLEDGED = "acknowledged"   # تم الاطلاع عليه
    RESOLVED = "resolved"           # تم الحل
    DISMISSED = "dismissed"         # تم تجاهله
    HIDDEN = "hidden"              # مخفي

class InventoryCountStatus(str, enum.Enum):
    """حالات جرد المخزون"""
    PLANNED = "planned"             # مخطط
    IN_PROGRESS = "in_progress"     # قيد التنفيذ
    COMPLETED = "completed"         # مكتمل
    CANCELLED = "cancelled"         # ملغي
    PENDING_REVIEW = "pending_review"  # في انتظار المراجعة

class StockMovement(Base):
    """تتبع حركة المخزون"""
    __tablename__ = "stock_movements"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات المنتج والمستودع
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    warehouse_id = Column(Integer, ForeignKey("warehouses.id"), nullable=True)  # المستودع المتأثر
    
    # معلومات الحركة
    movement_type = Column(StockMovementType, nullable=False)
    quantity_change = Column(Float, nullable=False)  # التغيير في الكمية (موجب للزيادة، سالب للنقصان)
    quantity_before = Column(Float, nullable=False)  # الكمية قبل الحركة
    quantity_after = Column(Float, nullable=False)   # الكمية بعد الحركة
    
    # معلومات مرتبطة بالحركة
    reference_type = Column(String(50), nullable=True)  # order, purchase, adjustment, etc.
    reference_id = Column(Integer, nullable=True)       # معرف المرجع
    reference_number = Column(String(100), nullable=True)  # رقم المرجع
    
    # تفاصيل إضافية
    reason = Column(Text, nullable=True)        # سبب الحركة
    notes = Column(Text, nullable=True)         # ملاحظات إضافية
    batch_number = Column(String(100), nullable=True)  # رقم الدفعة
    location = Column(String(100), nullable=True)      # الموقع
    
    # معلومات المستخدم
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # تواريخ
    movement_date = Column(DateTime(timezone=True), nullable=True)  # تاريخ الحركة
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # العلاقات
    product = relationship("Product")
    user = relationship("User")
    warehouse = relationship("Warehouse", back_populates="stock_movements")

class StockAlert(Base):
    """تنبيهات المخزون"""
    __tablename__ = "stock_alerts"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات المنتج
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    
    # نوع التنبيه
    alert_type = Column(StockAlertType, nullable=False)
    
    # تفاصيل التنبيه
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    
    # قيم مرجعية
    current_stock = Column(Float, nullable=True)      # المخزون الحالي
    threshold_value = Column(Float, nullable=True)    # القيمة المرجعية (الحد الأدنى، إلخ)
    
    # الحالة
    status = Column(StockAlertStatus, default=StockAlertStatus.ACTIVE)
    priority = Column(Integer, default=1)             # 1=منخفض، 2=متوسط، 3=عالي، 4=حرج
    
    # إعدادات التنبيه
    auto_resolve = Column(Boolean, default=False)     # حل تلقائي
    email_sent = Column(Boolean, default=False)       # إرسال بريد إلكتروني
    notification_sent = Column(Boolean, default=False) # إرسال إشعار
    
    # معلومات المستخدم
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    acknowledged_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # تواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    acknowledged_at = Column(DateTime(timezone=True), nullable=True)
    resolved_at = Column(DateTime(timezone=True), nullable=True)
    
    # مدة صلاحية التنبيه
    expires_at = Column(DateTime(timezone=True), nullable=True)
    
    # العلاقات
    product = relationship("Product")
    creator = relationship("User", foreign_keys=[created_by])
    acknowledger = relationship("User", foreign_keys=[acknowledged_by])

class InventoryCount(Base):
    """جرد المخزون"""
    __tablename__ = "inventory_counts"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات الجرد
    count_number = Column(String(50), unique=True, index=True, nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    
    # نوع الجرد
    count_type = Column(String(50), default="full")  # full, partial, cycle
    location = Column(String(100), nullable=True)
    
    # الحالة
    status = Column(InventoryCountStatus, default=InventoryCountStatus.PLANNED)
    
    # تواريخ
    planned_date = Column(DateTime(timezone=True), nullable=True)
    started_at = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # معلومات المستخدم
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    supervisor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # إحصائيات
    total_products = Column(Integer, default=0)
    counted_products = Column(Integer, default=0)
    products_with_discrepancies = Column(Integer, default=0)
    
    # ملاحظات
    notes = Column(Text, nullable=True)
    
    # العلاقات
    creator = relationship("User", foreign_keys=[created_by])
    supervisor = relationship("User", foreign_keys=[supervisor_id])
    items = relationship("InventoryCountItem", back_populates="count", cascade="all, delete-orphan")

class InventoryCountItem(Base):
    """عناصر جرد المخزون"""
    __tablename__ = "inventory_count_items"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معرف الجرد
    count_id = Column(Integer, ForeignKey("inventory_counts.id"), nullable=False)
    
    # معلومات المنتج
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    
    # الكميات
    expected_quantity = Column(Float, nullable=False)      # الكمية المتوقعة
    counted_quantity = Column(Float, nullable=True)        # الكمية المُعدودة
    system_quantity = Column(Float, nullable=True)         # الكمية في النظام
    
    # الفروقات
    discrepancy = Column(Float, nullable=True)             # الفرق = المعدو - المتوقع
    needs_adjustment = Column(Boolean, default=False)      # يحتاج تعديل
    
    # حالة العد
    counted_at = Column(DateTime(timezone=True), nullable=True)
    counted_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    verified_at = Column(DateTime(timezone=True), nullable=True)
    verified_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # ملاحظات
    notes = Column(Text, nullable=True)
    
    # العلاقات
    count = relationship("InventoryCount", back_populates="items")
    product = relationship("Product")
    counter = relationship("User", foreign_keys=[counted_by])
    verifier = relationship("User", foreign_keys=[verified_by])

class StockLevel(Base):
    """مستويات المخزون للمنتجات"""
    __tablename__ = "stock_levels"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات المنتج
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    
    # مستويات المخزون
    min_level = Column(Float, default=0)      # الحد الأدنى
    max_level = Column(Float, default=0)      # الحد الأقصى
    reorder_point = Column(Float, default=0)  # نقطة إعادة الطلب
    target_level = Column(Float, default=0)   # المستوى المستهدف
    
    # إعدادات التنبيهات
    enable_low_stock_alert = Column(Boolean, default=True)
    enable_out_of_stock_alert = Column(Boolean, default=True)
    enable_overstock_alert = Column(Boolean, default=False)
    
    # مدة التخزين
    storage_duration_days = Column(Integer, nullable=True)  # مدة التخزين بالأيام
    expiry_date = Column(DateTime(timezone=True), nullable=True)
    
    # معلومات المزود
    supplier_name = Column(String(255), nullable=True)
    supplier_sku = Column(String(100), nullable=True)
    lead_time_days = Column(Integer, nullable=True)  # مدة التسليم
    
    # إعدادات التجديد التلقائي
    auto_reorder_enabled = Column(Boolean, default=False)
    auto_reorder_quantity = Column(Float, nullable=True)
    
    # تواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    product = relationship("Product")

class InventoryForecast(Base):
    """توقعات المخزون"""
    __tablename__ = "inventory_forecasts"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات المنتج
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    
    # الفترة الزمنية
    forecast_period = Column(String(20), nullable=False)  # weekly, monthly, quarterly
    period_start = Column(DateTime(timezone=True), nullable=False)
    period_end = Column(DateTime(timezone=True), nullable=False)
    
    # التوقعات
    predicted_demand = Column(Float, nullable=False)      # الطلب المتوقع
    recommended_stock = Column(Float, nullable=False)     # المخزون الموصى به
    confidence_level = Column(Float, nullable=False)      # مستوى الثقة (0-100)
    
    # عوامل إضافية
    trend_factor = Column(Float, default=1.0)            # عامل الاتجاه
    seasonal_factor = Column(Float, default=1.0)         # عامل الموسمية
    safety_stock = Column(Float, default=0)              # المخزون الآمن
    
    # معلومات التحديث
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    model_version = Column(String(20), nullable=True)     # إصدار النموذج
    
    # العلاقات
    product = relationship("Product")

class StockTransaction(Base):
    """معاملات المخزون المالية"""
    __tablename__ = "stock_transactions"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معرف المعاملة
    transaction_id = Column(String(100), unique=True, index=True, nullable=False)
    
    # نوع المعاملة
    transaction_type = Column(String(50), nullable=False)  # purchase, sale, return, adjustment
    
    # معلومات المنتج
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    
    # المعلومات المالية
    quantity = Column(Float, nullable=False)
    unit_cost = Column(Float, nullable=True)      # تكلفة الوحدة
    total_cost = Column(Float, nullable=True)     # التكلفة الإجمالية
    revenue = Column(Float, nullable=True)        # الإيرادات
    
    # معلومات المرجع
    reference_type = Column(String(50), nullable=True)
    reference_id = Column(Integer, nullable=True)
    
    # معلومات المستخدم
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # التواريخ
    transaction_date = Column(DateTime(timezone=True), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # ملاحظات
    notes = Column(Text, nullable=True)
    
    # العلاقات
    product = relationship("Product")
    user = relationship("User")

# إضافة العلاقات للنماذج الموجودة
def setup_inventory_relationships():
    """إعداد علاقات المخزون مع النماذج الأخرى"""
    from . import Product, User
    
    # علاقة المنتج مع حركة المخزون
    if not hasattr(Product, 'stock_movements'):
        Product.stock_movements = relationship("StockMovement", back_populates="product", cascade="all, delete-orphan")
    
    # علاقة المنتج مع التنبيهات
    if not hasattr(Product, 'stock_alerts'):
        Product.stock_alerts = relationship("StockAlert", back_populates="product", cascade="all, delete-orphan")
    
    # علاقة المنتج مع مستويات المخزون
    if not hasattr(Product, 'stock_level'):
        Product.stock_level = relationship("StockLevel", back_populates="product", uselist=False, cascade="all, delete-orphan")
    
    # علاقة المنتج مع التوقعات
    if not hasattr(Product, 'forecasts'):
        Product.forecasts = relationship("InventoryForecast", back_populates="product", cascade="all, delete-orphan")
    
    # علاقة المستخدم مع حركات المخزون
    if not hasattr(User, 'stock_movements'):
        User.stock_movements = relationship("StockMovement", back_populates="user", cascade="all, delete-orphan")