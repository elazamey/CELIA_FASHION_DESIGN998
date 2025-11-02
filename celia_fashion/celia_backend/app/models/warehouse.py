"""
نماذج المستودعات والمناطق لـ CELIA FASHION
تحدد هيكل جداول إدارة المستودعات المتعددة والمناطق الجغرافية
"""

from sqlalchemy import Column, Integer, String, Text, Float, DateTime, Boolean, ForeignKey, Enum, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base
import enum
from datetime import datetime

class RegionType(str, enum.Enum):
    """أنواع المناطق"""
    ARABIC = "arabic"          # المنطقة العربية
    EUROPEAN = "european"      # المنطقة الأوروبية  
    AMERICAN = "american"      # المنطقة الأمريكية
    ASIAN = "asian"           # المنطقة الآسيوية
    AFRICAN = "african"       # المنطقة الأفريقية

class WarehouseType(str, enum.Enum):
    """أنواع المستودعات"""
    MAIN = "main"             # مستودع رئيسي
    BRANCH = "branch"         # مستودع فرعي
    DISTRIBUTION = "distribution"  # مركز توزيع
    RETAIL = "retail"         # متجر تجزئة
    RETURN = "return"         # مستودع المرتجعات
    SEASONAL = "seasonal"     # مستودع موسمي

class WarehouseStatus(str, enum.Enum):
    """حالات المستودع"""
    ACTIVE = "active"         # نشط
    INACTIVE = "inactive"     # غير نشط
    MAINTENANCE = "maintenance"  # صيانة
    CLOSED = "closed"         # مغلق

class StockTransferStatus(str, enum.Enum):
    """حالات نقل المخزون"""
    PENDING = "pending"       # معلق
    APPROVED = "approved"     # معتمد
    IN_TRANSIT = "in_transit" # في النقل
    DELIVERED = "delivered"   # وصل
    CANCELLED = "cancelled"   # ملغي
    RETURNED = "returned"     # مرتجع

class Region(Base):
    """المناطق الجغرافية"""
    __tablename__ = "regions"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات المنطقة
    name = Column(String(100), nullable=False)
    name_ar = Column(String(100), nullable=False)
    code = Column(String(10), unique=True, nullable=False)
    region_type = Column(RegionType, nullable=False)
    
    # معلومات地理位置
    country = Column(String(100), nullable=False)
    city = Column(String(100), nullable=False)
    timezone = Column(String(50), nullable=True)
    currency = Column(String(3), nullable=True)  # ISO currency code
    
    # إعدادات محلية
    language = Column(String(10), default="ar")
    date_format = Column(String(20), default="DD/MM/YYYY")
    tax_rate = Column(Float, default=0.0)
    
    # معلومات الاتصال
    phone = Column(String(20), nullable=True)
    email = Column(String(255), nullable=True)
    address = Column(Text, nullable=True)
    
    # معلومات تجارية
    business_hours = Column(JSON, nullable=True)  # {"monday": "09:00-17:00", ...}
    working_days = Column(String(50), default="saturday,sunday,monday,tuesday,wednesday,thursday")  # أيام العمل
    
    # حالة
    is_active = Column(Boolean, default=True)
    
    # تواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    warehouses = relationship("Warehouse", back_populates="region", cascade="all, delete-orphan")

class Warehouse(Base):
    """المستودعات"""
    __tablename__ = "warehouses"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات المستودع
    name = Column(String(100), nullable=False)
    code = Column(String(20), unique=True, nullable=False)
    warehouse_type = Column(WarehouseType, nullable=False)
    status = Column(WarehouseStatus, default=WarehouseStatus.ACTIVE)
    
    # معلومات المنطقة
    region_id = Column(Integer, ForeignKey("regions.id"), nullable=False)
    
    # معلومات الموقع
    address = Column(Text, nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    location_description = Column(Text, nullable=True)
    
    # معلومات الاتصال
    manager_name = Column(String(100), nullable=True)
    manager_phone = Column(String(20), nullable=True)
    manager_email = Column(String(255), nullable=True)
    
    # معلومات السعة
    total_area = Column(Float, nullable=True)  # بالمتر المربع
    storage_capacity = Column(Float, nullable=True)  # بالوحدة
    current_utilization = Column(Float, default=0.0)  # نسبة الاستغلال
    
    # إعدادات التشغيل
    operating_hours = Column(JSON, nullable=True)
    shift_schedule = Column(JSON, nullable=True)
    special_instructions = Column(Text, nullable=True)
    
    # معلومات تقنية
    temperature_controlled = Column(Boolean, default=False)  # تبريد
    humidity_controlled = Column(Boolean, default=False)     # تحكم بالرطوبة
    security_level = Column(String(20), default="standard")  # standard, high, maximum
    
    # إعدادات التوصيل
    supports_local_delivery = Column(Boolean, default=True)
    supports_pickup = Column(Boolean, default=True)
    delivery_radius = Column(Float, nullable=True)  # بالكيلومتر
    
    # حالة
    is_active = Column(Boolean, default=True)
    
    # تواريخ
    opened_date = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    region = relationship("Region", back_populates="warehouses")
    stock_items = relationship("WarehouseStock", back_populates="warehouse", cascade="all, delete-orphan")
    transfers_out = relationship("StockTransfer", foreign_keys="StockTransfer.source_warehouse_id", back_populates="source_warehouse")
    transfers_in = relationship("StockTransfer", foreign_keys="StockTransfer.destination_warehouse_id", back_populates="destination_warehouse")
    stock_movements = relationship("StockMovement", back_populates="warehouse")

class WarehouseStock(Base):
    """مخزون المستودع"""
    __tablename__ = "warehouse_stock"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معرف المستودع والمنتج
    warehouse_id = Column(Integer, ForeignKey("warehouses.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    
    # معلومات الكمية
    quantity = Column(Float, nullable=False, default=0)
    reserved_quantity = Column(Float, nullable=False, default=0)  # الكمية المحجوزة
    available_quantity = Column(Float, nullable=False, default=0)  # الكمية المتاحة
    
    # معلومات إضافية
    batch_number = Column(String(100), nullable=True)
    expiry_date = Column(DateTime(timezone=True), nullable=True)
    cost_price = Column(Float, nullable=True)
    last_updated = Column(DateTime(timezone=True), server_default=func.now())
    
    # حالة
    is_active = Column(Boolean, default=True)
    
    # قيود فريدة
    __table_args__ = ({"extend_existing": True},)
    
    # العلاقات
    warehouse = relationship("Warehouse", back_populates="stock_items")
    product = relationship("Product")

class StockTransfer(Base):
    """نقل المخزون بين المستودعات"""
    __tablename__ = "stock_transfers"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات النقل
    transfer_number = Column(String(50), unique=True, nullable=False)
    status = Column(StockTransferStatus, default=StockTransferStatus.PENDING)
    
    # المستودعات
    source_warehouse_id = Column(Integer, ForeignKey("warehouses.id"), nullable=False)
    destination_warehouse_id = Column(Integer, ForeignKey("warehouses.id"), nullable=False)
    
    # تفاصيل النقل
    total_items = Column(Integer, default=0)
    total_quantity = Column(Float, default=0)
    total_value = Column(Float, default=0)
    
    # معلومات النقل
    requested_date = Column(DateTime(timezone=True), nullable=False)
    expected_delivery_date = Column(DateTime(timezone=True), nullable=True)
    actual_delivery_date = Column(DateTime(timezone=True), nullable=True)
    
    # أسباب ومعلومات إضافية
    reason = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)
    tracking_number = Column(String(100), nullable=True)
    carrier = Column(String(100), nullable=True)
    
    # التكاليف
    transfer_cost = Column(Float, default=0.0)
    insurance_value = Column(Float, default=0.0)
    
    # معلومات المستخدم
    requested_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    approved_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    shipped_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    received_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # تواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    approved_at = Column(DateTime(timezone=True), nullable=True)
    shipped_at = Column(DateTime(timezone=True), nullable=True)
    received_at = Column(DateTime(timezone=True), nullable=True)
    
    # العلاقات
    source_warehouse = relationship("Warehouse", foreign_keys=[source_warehouse_id], back_populates="transfers_out")
    destination_warehouse = relationship("Warehouse", foreign_keys=[destination_warehouse_id], back_populates="transfers_in")
    requester = relationship("User", foreign_keys=[requested_by])
    approver = relationship("User", foreign_keys=[approved_by])
    shipper = relationship("User", foreign_keys=[shipped_by])
    receiver = relationship("User", foreign_keys=[received_by])
    items = relationship("StockTransferItem", back_populates="transfer", cascade="all, delete-orphan")

class StockTransferItem(Base):
    """عناصر نقل المخزون"""
    __tablename__ = "stock_transfer_items"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معرف النقل
    transfer_id = Column(Integer, ForeignKey("stock_transfers.id"), nullable=False)
    
    # معلومات المنتج
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    
    # الكميات
    quantity_requested = Column(Float, nullable=False)
    quantity_approved = Column(Float, nullable=True)
    quantity_shipped = Column(Float, nullable=True)
    quantity_received = Column(Float, nullable=True)
    
    # معلومات إضافية
    batch_number = Column(String(100), nullable=True)
    expiry_date = Column(DateTime(timezone=True), nullable=True)
    cost_price = Column(Float, nullable=True)
    notes = Column(Text, nullable=True)
    
    # تواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # العلاقات
    transfer = relationship("StockTransfer", back_populates="items")
    product = relationship("Product")

# تحديث نماذج المخزون الموجودة لدعم المستودعات
class WarehouseStockMovement(Base):
    """حركة المخزون مع معلومات المستودع"""
    __tablename__ = "warehouse_stock_movements"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معرف المستودع والمنتج
    warehouse_id = Column(Integer, ForeignKey("warehouses.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    
    # معلومات الحركة (مكررة من StockMovement لسهولة الوصول)
    movement_type = Column(String(50), nullable=False)
    quantity_change = Column(Float, nullable=False)
    quantity_before = Column(Float, nullable=False)
    quantity_after = Column(Float, nullable=False)
    
    # معلومات مرتبطة بالحركة
    reference_type = Column(String(50), nullable=True)
    reference_id = Column(Integer, nullable=True)
    transfer_id = Column(Integer, ForeignKey("stock_transfers.id"), nullable=True)
    
    # تفاصيل إضافية
    reason = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)
    batch_number = Column(String(100), nullable=True)
    
    # معلومات المستخدم
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # تواريخ
    movement_date = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # العلاقات
    warehouse = relationship("Warehouse", back_populates="stock_movements")
    product = relationship("Product")
    user = relationship("User")
    transfer = relationship("StockTransfer")

class WarehouseAlert(Base):
    """تنبيهات مخزون المستودع"""
    __tablename__ = "warehouse_alerts"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معرف المستودع والمنتج
    warehouse_id = Column(Integer, ForeignKey("warehouses.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    
    # نوع التنبيه
    alert_type = Column(String(50), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    
    # تفاصيل التنبيه
    current_quantity = Column(Float, nullable=True)
    threshold_quantity = Column(Float, nullable=True)
    priority = Column(Integer, default=1)
    
    # الحالة
    status = Column(String(20), default="active")
    is_read = Column(Boolean, default=False)
    
    # معلومات المستخدم
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    acknowledged_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # تواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    acknowledged_at = Column(DateTime(timezone=True), nullable=True)
    
    # العلاقات
    warehouse = relationship("Warehouse")
    product = relationship("Product")
    creator = relationship("User", foreign_keys=[created_by])
    acknowledger = relationship("User", foreign_keys=[acknowledged_by])

# تحديث نموذج StockMovement ليشمل معلومات المستودع
def update_stock_movement_model():
    """تحديث نموذج StockMovement لدعم المستودعات"""
    from .inventory import StockMovement
    
    if not hasattr(StockMovement, 'warehouse_id'):
        StockMovement.warehouse_id = Column(Integer, ForeignKey("warehouses.id"), nullable=True)
        StockMovement.warehouse = relationship("Warehouse", back_populates="stock_movements")

# إعداد علاقات النماذج
def setup_warehouse_relationships():
    """إعداد علاقات المستودعات مع النماذج الأخرى"""
    from . import Product, User
    
    # علاقة المنتج مع مخزون المستودع
    if not hasattr(Product, 'warehouse_stock'):
        Product.warehouse_stock = relationship("WarehouseStock", back_populates="product", cascade="all, delete-orphan")
    
    # علاقة المنتج مع تنبيهات المستودع
    if not hasattr(Product, 'warehouse_alerts'):
        Product.warehouse_alerts = relationship("WarehouseAlert", back_populates="product", cascade="all, delete-orphan")
    
    # علاقة المستخدم مع نقل المخزون
    if not hasattr(User, 'stock_transfers'):
        User.stock_transfers = relationship("StockTransfer", foreign_keys="StockTransfer.requested_by", cascade="all, delete-orphan")
    
    # تحديث نموذج StockMovement
    update_stock_movement_model()