"""
نماذج إدارة الخامات للإنتاج المخصص
يدير الخامات المختلفة وشروط التخزين والإنتاج
"""

from sqlalchemy import Column, Integer, String, Text, Float, DateTime, Boolean, ForeignKey, Enum, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base
import enum
from datetime import datetime

class MaterialCategory(str, enum.Enum):
    """فئات الخامات"""
    FABRICS = "fabrics"              # الأقمشة
    TRIMS = "trims"                  # الإكسسوارات (الحواف، الأزرار، إلخ)
    THREADS = "threads"              # الخيوط
    ACCESSORIES = "accessories"      # الإكسسوارات (العقد، الأقراط، إلخ)
    PACKAGING = "packaging"          # مواد التعبئة
    CHEMICALS = "chemicals"          # المواد الكيميائية
    HARDWARE = "hardware"            # المواد الصلبة (إبر، مطاط، إلخ)
    DESIGN_MATERIALS = "design_materials"  # مواد التصميم (ورق، أقلام، إلخ)
    PACKING_MATERIALS = "packing_materials"  # مواد التغليف
    YARNS = "yarns"                  # الغزول

class MaterialUnit(str, enum.Enum):
    """وحدات القياس للخامات"""
    METERS = "meters"                # متر
    YARDS = "yards"                  # يارد
    SQUARE_METERS = "sq_meters"      # متر مربع
    SQUARE_YARDS = "sq_yards"        # يارد مربع
    KILOGRAMS = "kilograms"          # كيلوغرام
    GRAMS = "grams"                  # غرام
    POUNDS = "pounds"                # رطل
    OUNCES = "ounces"                # أونصة
    PIECES = "pieces"                # قطعة
    ROLLS = "rolls"                  # لفافة
    BOXES = "boxes"                  # صندوق
    BAGS = "bags"                    # كيس

class StorageCondition(str, enum.Enum):
    """شروط التخزين"""
    ROOM_TEMP = "room_temp"          # درجة حرارة الغرفة
    COOL_DRY = "cool_dry"            # مكان بارد وجاف
    REFRIGERATED = "refrigerated"    # مبرد
    FROZEN = "frozen"                # مجمد
    HUMIDITY_CONTROLED = "humidity_controlled"  # تحكم بالرطوبة
    VENTILATED = "ventilated"        # مهو
    DARK = "dark"                    # مظلم
    SPECIALIZED = "specialized"      # متخصص

class RawMaterial(Base):
    """الخامات الأساسية"""
    __tablename__ = "raw_materials"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات المادة
    name = Column(String(255), nullable=False)
    name_ar = Column(String(255), nullable=False)
    code = Column(String(50), unique=True, nullable=False)
    
    # التصنيف
    category = Column(MaterialCategory, nullable=False)
    subcategory = Column(String(100), nullable=True)
    
    # الواصفات التقنية
    composition = Column(Text, nullable=True)  # تركيبة المادة
    weight = Column(Float, nullable=True)      # الوزن بالجرام/متر
    thickness = Column(Float, nullable=True)   # السماكة بالملليمتر
    width = Column(Float, nullable=True)       # العرض بالسنتيمتر
    length = Column(Float, nullable=True)      # الطول بالمتر
    
    # الوحدات والقيم
    standard_unit = Column(MaterialUnit, nullable=False)
    conversion_factor = Column(Float, default=1.0)  # عامل التحويل للوحدة القياسية
    
    # معلومات الجودة
    quality_grade = Column(String(50), nullable=True)  # درجة الجودة
    color = Column(String(100), nullable=True)
    pattern = Column(String(100), nullable=True)
    finish = Column(String(100), nullable=True)  # نوع الانتهاء
    
    # معلومات المزود
    primary_supplier = Column(String(255), nullable=True)
    supplier_code = Column(String(100), nullable=True)
    last_purchase_price = Column(Float, nullable=True)
    average_lead_time_days = Column(Integer, nullable=True)  # متوسط زمن التسليم
    
    # شروط التخزين
    storage_condition = Column(StorageCondition, nullable=True)
    min_temp = Column(Float, nullable=True)     # الحد الأدنى لدرجة الحرارة
    max_temp = Column(Float, nullable=True)     # الحد الأقصى لدرجة الحرارة
    min_humidity = Column(Float, nullable=True) # الحد الأدنى للرطوبة
    max_humidity = Column(Float, nullable=True) # الحد الأقصى للرطوبة
    
    # معلومات انتهاء الصلاحية
    has_expiry_date = Column(Boolean, default=False)
    shelf_life_days = Column(Integer, nullable=True)
    expiration_tracking = Column(Boolean, default=True)
    
    # معلومات السلامة
    safety_notes = Column(Text, nullable=True)
    handling_instructions = Column(Text, nullable=True)
    flammable = Column(Boolean, default=False)
    toxic = Column(Boolean, default=False)
    
    # صور ومرفقات
    images = Column(JSON, nullable=True)  # قائمة روابط الصور
    specifications = Column(JSON, nullable=True)  # مواصفات تقنية إضافية
    
    # حالة المادة
    is_active = Column(Boolean, default=True)
    is_discontinued = Column(Boolean, default=False)
    replacement_material_id = Column(Integer, ForeignKey("raw_materials.id"), nullable=True)
    
    # تواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    replacement_material = relationship("RawMaterial", remote_side=[id], backref="replacement_for")
    warehouse_stock = relationship("RawMaterialStock", back_populates="material", cascade="all, delete-orphan")
    movements = relationship("RawMaterialMovement", back_populates="material", cascade="all, delete-orphan")
    production_orders = relationship("ProductionOrderMaterial", back_populates="material")

class RawMaterialStock(Base):
    """مخزون الخامات في المستودعات"""
    __tablename__ = "raw_material_stock"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معرف المستودع والمادة
    warehouse_id = Column(Integer, ForeignKey("warehouses.id"), nullable=False)
    material_id = Column(Integer, ForeignKey("raw_materials.id"), nullable=False)
    
    # معلومات الكمية
    quantity = Column(Float, nullable=False, default=0)
    reserved_quantity = Column(Float, nullable=False, default=0)  # الكمية المحجوزة للإنتاج
    available_quantity = Column(Float, nullable=False, default=0)  # الكمية المتاحة
    
    # معلومات الجودة والشراء
    batch_number = Column(String(100), nullable=True)
    purchase_order_number = Column(String(100), nullable=True)
    supplier_batch = Column(String(100), nullable=True)
    
    # التكاليف
    cost_per_unit = Column(Float, nullable=True)
    total_value = Column(Float, nullable=True)
    
    # تواريخ
    received_date = Column(DateTime(timezone=True), nullable=False)
    expiry_date = Column(DateTime(timezone=True), nullable=True)
    last_used_date = Column(DateTime(timezone=True), nullable=True)
    last_updated = Column(DateTime(timezone=True), server_default=func.now())
    
    # معلومات الجودة
    quality_check_passed = Column(Boolean, default=True)
    quality_inspection_date = Column(DateTime(timezone=True), nullable=True)
    quality_inspector_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    quality_notes = Column(Text, nullable=True)
    
    # حالة
    is_active = Column(Boolean, default=True)
    
    # قيود فريدة
    __table_args__ = ({"extend_existing": True},)
    
    # العلاقات
    warehouse = relationship("Warehouse")
    material = relationship("RawMaterial", back_populates="warehouse_stock")
    inspector = relationship("User")

class RawMaterialMovement(Base):
    """حركة الخامات"""
    __tablename__ = "raw_material_movements"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معرف المستودع والمادة
    warehouse_id = Column(Integer, ForeignKey("warehouses.id"), nullable=True)
    material_id = Column(Integer, ForeignKey("raw_materials.id"), nullable=False)
    
    # معلومات الحركة
    movement_type = Column(String(50), nullable=False)  # purchase, usage, transfer, adjustment
    quantity_change = Column(Float, nullable=False)  # التغيير في الكمية
    
    # الكميات
    quantity_before = Column(Float, nullable=False)
    quantity_after = Column(Float, nullable=False)
    
    # معلومات الإنتاج
    production_order_id = Column(Integer, ForeignKey("production_orders.id"), nullable=True)
    operation_step_id = Column(Integer, nullable=True)
    
    # معلومات المرجع
    reference_type = Column(String(50), nullable=True)  # purchase_order, production_order, transfer, etc.
    reference_id = Column(Integer, nullable=True)
    reference_number = Column(String(100), nullable=True)
    
    # تفاصيل إضافية
    batch_number = Column(String(100), nullable=True)
    reason = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)
    unit_used = Column(MaterialUnit, nullable=True)  # الوحدة المستخدمة في الحركة
    
    # معلومات المستخدم
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # تواريخ
    movement_date = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # العلاقات
    warehouse = relationship("Warehouse")
    material = relationship("RawMaterial", back_populates="movements")
    user = relationship("User")
    production_order = relationship("ProductionOrder")

class ProductionOrder(Base):
    """أوامر الإنتاج المخصص"""
    __tablename__ = "production_orders"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات الطلب
    order_number = Column(String(50), unique=True, nullable=False)
    customer_name = Column(String(255), nullable=False)
    customer_phone = Column(String(20), nullable=False)
    customer_email = Column(String(255), nullable=True)
    
    # تفاصيل المنتج
    product_name = Column(String(255), nullable=False)
    product_description = Column(Text, nullable=True)
    product_category = Column(String(100), nullable=True)
    
    # التصميم والمواصفات
    design_file_url = Column(String(500), nullable=True)
    color_preference = Column(String(100), nullable=True)
    size_specifications = Column(JSON, nullable=True)  # {"chest": 100, "length": 70, ...}
    special_instructions = Column(Text, nullable=True)
    
    # الكمية والتسليم
    quantity = Column(Integer, nullable=False, default=1)
    unit_price = Column(Float, nullable=False)
    total_price = Column(Float, nullable=False)
    currency = Column(String(3), default="SAR")
    
    # حالة الإنتاج
    status = Column(String(50), default="pending")  # pending, approved, in_production, completed, delivered, cancelled
    
    # التواريخ
    order_date = Column(DateTime(timezone=True), default=func.now())
    start_date = Column(DateTime(timezone=True), nullable=True)
    estimated_completion_date = Column(DateTime(timezone=True), nullable=True)
    actual_completion_date = Column(DateTime(timezone=True), nullable=True)
    delivery_date = Column(DateTime(timezone=True), nullable=True)
    
    # معلومات المستخدم
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    assigned_to = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # ملاحظات
    admin_notes = Column(Text, nullable=True)
    customer_notes = Column(Text, nullable=True)
    
    # تواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    creator = relationship("User", foreign_keys=[created_by])
    assignee = relationship("User", foreign_keys=[assigned_to])
    materials = relationship("ProductionOrderMaterial", back_populates="order", cascade="all, delete-orphan")
    raw_movements = relationship("RawMaterialMovement", back_populates="production_order")

class ProductionOrderMaterial(Base):
    """مواد أوامر الإنتاج"""
    __tablename__ = "production_order_materials"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معرف أمر الإنتاج والمادة
    order_id = Column(Integer, ForeignKey("production_orders.id"), nullable=False)
    material_id = Column(Integer, ForeignKey("raw_materials.id"), nullable=False)
    
    # الكمية المطلوبة والمستخدمة
    quantity_required = Column(Float, nullable=False)
    quantity_used = Column(Float, nullable=True)
    quantity_wasted = Column(Float, default=0)  # الفاقد
    
    # معلومات الجودة
    quality_grade = Column(String(50), nullable=True)
    color_match = Column(Boolean, nullable=True)  # مطابقة اللون
    texture_match = Column(Boolean, nullable=True)  # مطابقة الملمس
    
    # ملاحظات
    notes = Column(Text, nullable=True)
    quality_notes = Column(Text, nullable=True)
    
    # تواريخ
    added_at = Column(DateTime(timezone=True), nullable=True)
    used_at = Column(DateTime(timezone=True), nullable=True)
    
    # العلاقات
    order = relationship("ProductionOrder", back_populates="materials")
    material = relationship("RawMaterial", back_populates="production_orders")

class MaterialRecipe(Base):
    """وصفات المواد للمنتجات"""
    __tablename__ = "material_recipes"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات الوصفة
    name = Column(String(255), nullable=False)
    name_ar = Column(String(255), nullable=False)
    product_type = Column(String(100), nullable=False)  # نوع المنتج
    category = Column(String(100), nullable=True)
    
    # إعدادات الإنتاج
    production_scale = Column(Float, default=1.0)  # مقياس الإنتاج
    unit_size = Column(String(50), nullable=True)   # حجم الوحدة
    
    # حالة الوصفة
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)  # تم التحقق منها
    
    # معلومات التحقق
    verified_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    verified_at = Column(DateTime(timezone=True), nullable=True)
    
    # تواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # ملاحظات
    notes = Column(Text, nullable=True)
    
    # العلاقات
    verifier = relationship("User")
    materials = relationship("RecipeMaterial", back_populates="recipe", cascade="all, delete-orphan")

class RecipeMaterial(Base):
    """مواد الوصفة"""
    __tablename__ = "recipe_materials"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # معرف الوصفة والمادة
    recipe_id = Column(Integer, ForeignKey("material_recipes.id"), nullable=False)
    material_id = Column(Integer, ForeignKey("raw_materials.id"), nullable=False)
    
    # الكمية والنسبة
    quantity = Column(Float, nullable=False)
    percentage = Column(Float, nullable=True)  # النسبة المئوية من إجمالي الوصفة
    unit = Column(MaterialUnit, nullable=False)
    
    # معلومات الاستخدام
    usage_type = Column(String(50), nullable=True)  # main, secondary, trim, accessory
    
    # الترتيب والأولوية
    step_order = Column(Integer, nullable=True)
    priority = Column(Integer, default=1)  # الأولوية في التوفر
    
    # ملاحظات
    notes = Column(Text, nullable=True)
    substitution_allowed = Column(Boolean, default=False)  # يسمح بالاستبدال
    
    # العلاقات
    recipe = relationship("MaterialRecipe", back_populates="materials")
    material = relationship("RawMaterial")

# تحديث نموذج Product لدعم الخامات
def add_raw_materials_support():
    """إضافة دعم الخامات لنموذج المنتج"""
    from . import Product
    
    if not hasattr(Product, 'raw_materials'):
        Product.raw_materials = relationship("RawMaterial", secondary="product_raw_materials", back_populates="products")

# جدول ربط المنتجات بالخامات (Many-to-Many)
class ProductRawMaterial(Base):
    """ربط المنتجات بالخامات"""
    __tablename__ = "product_raw_materials"
    
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    raw_material_id = Column(Integer, ForeignKey("raw_materials.id"), nullable=False)
    quantity_used = Column(Float, nullable=False)
    unit = Column(MaterialUnit, nullable=False)
    notes = Column(Text, nullable=True)
    
    # العلاقات
    product = relationship("Product")
    raw_material = relationship("RawMaterial", back_populates="products")

# إضافة العلاقة للمنتج
def setup_raw_materials_relationships():
    """إعداد علاقات الخامات مع النماذج الأخرى"""
    from . import Product, User
    
    if not hasattr(Product, 'product_raw_materials'):
        Product.product_raw_materials = relationship("ProductRawMaterial", back_populates="product", cascade="all, delete-orphan")
    
    if not hasattr(RawMaterial, 'products'):
        RawMaterial.products = relationship("Product", secondary="product_raw_materials", back_populates="product_raw_materials")
    
    if not hasattr(User, 'production_orders'):
        User.production_orders = relationship("ProductionOrder", foreign_keys="ProductionOrder.created_by", back_populates="creator")