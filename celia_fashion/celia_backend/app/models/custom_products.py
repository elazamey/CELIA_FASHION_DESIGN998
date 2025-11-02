"""
نماذج قاعدة البيانات للمنتجات المخصصة
تحدد هيكل الجداول للمنتجات المخصصة، المواصفات، عروض الأسعار، مراحل الإنتاج
"""

from sqlalchemy import Column, Integer, String, Text, Float, DateTime, Boolean, ForeignKey, Enum, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base
import enum
from datetime import datetime

class CustomProductStatus(enum.Enum):
    """حالات المنتج المخصص"""
    DRAFT = "draft"
    RFQ_SUBMITTED = "rfq_submitted"
    QUOTE_GENERATED = "quote_generated"
    QUOTE_ACCEPTED = "quote_accepted"
    SAMPLE_REQUESTED = "sample_requested"
    SAMPLE_APPROVED = "sample_approved"
    PRODUCTION = "production"
    QUALITY_CHECK = "quality_check"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"
    REJECTED = "rejected"

class MaterialType(enum.Enum):
    """أنواع المواد"""
    COTTON = "cotton"
    POLYESTER = "polyester"
    SILK = "silk"
    WOOL = "wool"
    LINEN = "linen"
    VISCOSE = "viscose"
    LEATHER = "leather"
    DENIM = "denim"
    LACE = "lace"
    TULLE = "tulle"
    JERSEY = "jersey"
    CHIFFON = "chiffon"
    VELVET = "velvet"
    SATIN = "satin"
    TERRY = "terry"
    FLEECE = "fleece"
    CORDUROY = "corduroy"
    CANVAS = "canvas"
    OTHER = "other"

class ColorType(enum.Enum):
    """أنواع الألوان"""
    SOLID = "solid"
    STRIPED = "striped"
    CHECKERED = "checkered"
    POLKA_DOT = "polka_dot"
    FLORAL = "floral"
    ABSTRACT = "abstract"
    CAMOUFLAGE = "camouflage"
    GEOMETRIC = "geometric"

class ProductionPriority(enum.Enum):
    """أولويات الإنتاج"""
    LOW = "low"
    STANDARD = "standard"
    HIGH = "high"
    URGENT = "urgent"
    EXPRESS = "express"

class CustomProduct(Base):
    """نموذج المنتجات المخصصة"""
    __tablename__ = "custom_products"
    
    # المعرف الأساسي
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات العميل
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    guest_email = Column(String(255), nullable=True)  # للطلبات من غير المستخدمين
    customer_name = Column(String(100), nullable=False)
    customer_phone = Column(String(20), nullable=True)
    
    # معلومات المنتج المخصص
    product_name = Column(String(200), nullable=False)
    product_description = Column(Text, nullable=True)
    
    # الكمية المطلوبة
    requested_quantity = Column(Integer, nullable=False)
    minimum_order_quantity = Column(Integer, default=1)  # الحد الأدنى للكمية
    
    # الميزانية والتسعير المبدئي
    budget_range_min = Column(Float, nullable=True)
    budget_range_max = Column(Float, nullable=True)
    target_price_per_unit = Column(Float, nullable=True)
    
    # الحالة والأولوية
    status = Column(Enum(CustomProductStatus), default=CustomProductStatus.DRAFT)
    priority = Column(Enum(ProductionPriority), default=ProductionPriority.STANDARD)
    
    # التسليم
    deadline = Column(DateTime(timezone=True), nullable=True)  # الموعد المطلوب للتسليم
    rush_order = Column(Boolean, default=False)  # طلب عاجل
    
    # المعرف والتتبع
    custom_product_code = Column(String(50), unique=True, index=True, nullable=False)  # مثل CP-2024-001
    
    # المعلومات الفنية
    complexity_level = Column(Enum('simple', 'medium', 'complex', 'advanced', name='complexity_level'), 
                             default='medium')
    estimated_production_time = Column(Integer, nullable=True)  # عدد أيام الإنتاج
    
    # معلومات التصنيع
    manufacturer_id = Column(Integer, ForeignKey("manufacturers.id"), nullable=True)
    factory_location = Column(String(200), nullable=True)
    
    # الملفات والتصاميم
    design_files = Column(JSON, nullable=True)  # ملفات التصميم المرفوعة
    reference_images = Column(JSON, nullable=True)  # الصور المرجعية
    technical_specs = Column(JSON, nullable=True)  # المواصفات التقنية
    
    # ملاحظات
    customer_notes = Column(Text, nullable=True)
    internal_notes = Column(Text, nullable=True)
    manufacturer_notes = Column(Text, nullable=True)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    submitted_at = Column(DateTime(timezone=True), nullable=True)
    
    # العلاقات
    user = relationship("User", back_populates="custom_products")
    specifications = relationship("CustomSpecification", back_populates="custom_product", 
                                cascade="all, delete-orphan")
    quotes = relationship("Quote", back_populates="custom_product", cascade="all, delete-orphan")
    production_steps = relationship("ProductionStep", back_populates="custom_product", 
                                  cascade="all, delete-orphan")
    manufacturer = relationship("Manufacturer", back_populates="custom_products")

class CustomSpecification(Base):
    """نموذج مواصفات المنتج المخصص"""
    __tablename__ = "custom_specifications"
    
    id = Column(Integer, primary_key=True, index=True)
    custom_product_id = Column(Integer, ForeignKey("custom_products.id"), nullable=False)
    
    # نوع المواصفة
    specification_type = Column(String(100), nullable=False)  # material, color, size, etc.
    specification_name = Column(String(100), nullable=False)
    
    # قيمة المواصفة
    value = Column(String(500), nullable=False)  # القيمة المحددة
    unit = Column(String(20), nullable=True)  # وحدة القياس (cm, kg, etc.)
    options = Column(JSON, nullable=True)  # الخيارات المتاحة (للمواصفات القابلة للاختيار)
    
    # معلومات إضافية
    price_impact = Column(Float, default=0.0)  # تأثير السعر
    time_impact = Column(Integer, default=0)  # تأثير وقت الإنتاج (بالأيام)
    complexity_impact = Column(Integer, default=0)  # تأثير التعقيد
    
    # الحالة والمتطلبات
    is_required = Column(Boolean, default=True)  # هل هي مطلوبة
    is_customizable = Column(Boolean, default=True)  # هل يمكن تخصيصها
    validation_rules = Column(JSON, nullable=True)  # قواعد التحقق
    
    # الملاحظات والوصف
    description = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    custom_product = relationship("CustomProduct", back_populates="specifications")

class Quote(Base):
    """نموذج عروض الأسعار للمنتجات المخصصة"""
    __tablename__ = "quotes"
    
    # المعرف الأساسي
    id = Column(Integer, primary_key=True, index=True)
    custom_product_id = Column(Integer, ForeignKey("custom_products.id"), nullable=False)
    manufacturer_id = Column(Integer, ForeignKey("manufacturers.id"), nullable=False)
    
    # معلومات العرض
    quote_number = Column(String(50), unique=True, index=True, nullable=False)
    quote_title = Column(String(200), nullable=False)
    
    # الأسعار والتكاليف
    unit_price = Column(Float, nullable=False)  # السعر لكل وحدة
    total_quantity = Column(Integer, nullable=False)  # إجمالي الكمية
    subtotal = Column(Float, nullable=False)  # المجموع الفرعي
    
    # التكاليف الإضافية
    material_cost = Column(Float, default=0.0)
    labor_cost = Column(Float, default=0.0)
    machinery_cost = Column(Float, default=0.0)
    overhead_cost = Column(Float, default=0.0)
    profit_margin = Column(Float, default=0.0)  # هامش الربح
    
    # خصومات وضرائب
    discount_amount = Column(Float, default=0.0)
    discount_percentage = Column(Float, default=0.0)
    tax_amount = Column(Float, default=0.0)
    tax_percentage = Column(Float, default=0.0)
    
    # إجمالي المبلغ
    total_amount = Column(Float, nullable=False)
    currency = Column(String(3), default="USD")
    
    # شروط الدفع
    payment_terms = Column(Text, nullable=True)
    deposit_percentage = Column(Float, default=0.0)
    deposit_amount = Column(Float, nullable=True)
    
    # شروط التسليم
    delivery_terms = Column(Text, nullable=True)
    estimated_production_days = Column(Integer, nullable=True)
    estimated_delivery_date = Column(DateTime(timezone=True), nullable=True)
    shipping_cost = Column(Float, default=0.0)
    
    # الحالة والموافقة
    status = Column(Enum('draft', 'sent', 'accepted', 'rejected', 'expired', 'cancelled', name='quote_status'), 
                   default='draft')
    
    # موافقات العميل
    customer_accepted_at = Column(DateTime(timezone=True), nullable=True)
    customer_rejected_at = Column(DateTime(timezone=True), nullable=True)
    customer_notes = Column(Text, nullable=True)
    
    # موافقات المصنّع
    manufacturer_approved_at = Column(DateTime(timezone=True), nullable=True)
    manufacturer_notes = Column(Text, nullable=True)
    
 # صلاحية العرض
    valid_until = Column(DateTime(timezone=True), nullable=True)
    is_sample_included = Column(Boolean, default=False)
    sample_cost = Column(Float, default=0.0)
    
    # ملفات المرفقات
    attachments = Column(JSON, nullable=True)  # ملفات إضافية مع العرض
    
    # الملاحظات
    internal_notes = Column(Text, nullable=True)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    sent_at = Column(DateTime(timezone=True), nullable=True)
    
    # العلاقات
    custom_product = relationship("CustomProduct", back_populates="quotes")
    manufacturer = relationship("Manufacturer", back_populates="quotes")
    production_steps = relationship("ProductionStep", back_populates="quote")

class ProductionStep(Base):
    """نموذج مراحل الإنتاج"""
    __tablename__ = "production_steps"
    
    id = Column(Integer, primary_key=True, index=True)
    custom_product_id = Column(Integer, ForeignKey("custom_products.id"), nullable=False)
    quote_id = Column(Integer, ForeignKey("quotes.id"), nullable=True)
    
    # معلومات المرحلة
    step_name = Column(String(100), nullable=False)
    step_number = Column(Integer, nullable=False)  # ترتيب المرحلة
    step_description = Column(Text, nullable=True)
    
    # الحالة والمدة
    status = Column(Enum('pending', 'in_progress', 'completed', 'on_hold', 'cancelled', name='production_step_status'),
                   default='pending')
    
    # التوقيتات
    estimated_duration = Column(Integer, nullable=True)  # المدة المقدرة بالساعات
    actual_duration = Column(Integer, nullable=True)  # المدة الفعلية
    start_date = Column(DateTime(timezone=True), nullable=True)
    end_date = Column(DateTime(timezone=True), nullable=True)
    completed_date = Column(DateTime(timezone=True), nullable=True)
    
    # التكاليف
    estimated_cost = Column(Float, default=0.0)
    actual_cost = Column(Float, default=0.0)
    
    # المسؤولون
    assigned_to = Column(Integer, ForeignKey("users.id"), nullable=True)  # المسؤول عن المرحلة
    supervisor_id = Column(Integer, ForeignKey("users.id"), nullable=True)  # المشرف
    
    # متطلبات مسبقة
    prerequisites = Column(JSON, nullable=True)  # مراحل مطلوبة قبل هذه المرحلة
    
    # الموارد والأدوات
    required_resources = Column(JSON, nullable=True)  # الموارد المطلوبة
    required_machinery = Column(JSON, nullable=True)  # الآلات المطلوبة
    required_skills = Column(JSON, nullable=True)  # المهارات المطلوبة
    
    # الجودة والفحص
    quality_check_required = Column(Boolean, default=True)
    quality_check_passed = Column(Boolean, nullable=True)
    quality_notes = Column(Text, nullable=True)
    
    # التوثيق والتواصل
    progress_notes = Column(Text, nullable=True)
    issues_encountered = Column(Text, nullable=True)
    resolution_notes = Column(Text, nullable=True)
    
    # الملفات والمرفقات
    attachments = Column(JSON, nullable=True)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    custom_product = relationship("CustomProduct", back_populates="production_steps")
    quote = relationship("Quote", back_populates="production_steps")

class Manufacturer(Base):
    """نموذج المصنّعين والموردين"""
    __tablename__ = "manufacturers"
    
    # المعرف الأساسي
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات الشركة
    company_name = Column(String(200), nullable=False)
    company_registration = Column(String(100), nullable=True)  # رقم السجل التجاري
    tax_number = Column(String(100), nullable=True)           # الرقم الضريبي
    business_license = Column(String(255), nullable=True)     # رخصة العمل
    
    # معلومات الاتصال
    contact_person = Column(String(100), nullable=False)
    contact_phone = Column(String(20), nullable=False)
    contact_email = Column(String(255), nullable=False)
    website = Column(String(255), nullable=True)
    
    # العنوان والموقع
    address_line1 = Column(String(255), nullable=False)
    address_line2 = Column(String(255), nullable=True)
    city = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False)
    postal_code = Column(String(20), nullable=False)
    country = Column(String(100), nullable=False)
    
    # التخصص والقدرات
    specialization = Column(String(200), nullable=True)  # التخصص (ملابس، أحذية، إلخ)
    product_categories = Column(JSON, nullable=True)  # فئات المنتجات المدعومة
    manufacturing_capabilities = Column(JSON, nullable=True)  # القدرات التصنيعية
    minimum_order_value = Column(Float, default=0.0)  # الحد الأدنى لقيمة الطلب
    maximum_capacity = Column(Integer, nullable=True)  # القدرة الإنتاجية الشهرية
    
    # المعايير والجودة
    certifications = Column(JSON, nullable=True)  # الشهادات
    quality_standards = Column(Text, nullable=True)  # معايير الجودة
    quality_score = Column(Float, default=0.0)  # درجة الجودة (0-5)
    reliability_score = Column(Float, default=0.0)  # درجة الموثوقية (0-5)
    
    # التقييمات والإحصائيات
    total_orders = Column(Integer, default=0)
    successful_orders = Column(Integer, default=0)
    cancelled_orders = Column(Integer, default=0)
    average_delivery_time = Column(Integer, nullable=True)  # متوسط وقت التسليم (بالأيام)
    on_time_delivery_rate = Column(Float, default=0.0)  # نسبة التسليم في الوقت المحدد
    
    # التكاليف والأسعار
    base_hourly_rate = Column(Float, default=0.0)
    rush_order_multiplier = Column(Float, default=1.5)  # مضاعف الطلبات العاجلة
    discount_tiers = Column(JSON, nullable=True)  # مستويات الخصم
    
    # معلومات مالية
    bank_details = Column(JSON, nullable=True)  # تفاصيل الحساب البنكي
    payment_methods = Column(JSON, nullable=True)  # طرق الدفع المقبولة
    currency_accepted = Column(JSON, nullable=True)  # العملات المقبولة
    
    # الحالات والتقييم
    status = Column(Enum('active', 'inactive', 'suspended', 'blacklisted', name='manufacturer_status'), 
                   default='active')
    
    verification_status = Column(Enum('pending', 'verified', 'rejected', name='verification_status'), 
                                default='pending')
    verification_date = Column(DateTime(timezone=True), nullable=True)
    
    # معلومات إضافية
    experience_years = Column(Integer, nullable=True)  # سنوات الخبرة
    employee_count = Column(Integer, nullable=True)  # عدد الموظفين
    factory_size = Column(Float, nullable=True)  # حجم المصنع بالمتر المربع
    
    # التقييم والمراجعات
    client_reviews = Column(JSON, nullable=True)  # مراجعات العملاء
    overall_rating = Column(Float, default=0.0)  # التقييم الإجمالي
    rating_count = Column(Integer, default=0)  # عدد التقييمات
    
    # ملاحظات إدارية
    internal_notes = Column(Text, nullable=True)
    blacklist_reason = Column(Text, nullable=True)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_order_date = Column(DateTime(timezone=True), nullable=True)
    
    # العلاقات
    custom_products = relationship("CustomProduct", back_populates="manufacturer")
    quotes = relationship("Quote", back_populates="manufacturer")

class MaterialLibrary(Base):
    """مكتبة المواد المتاحة"""
    __tablename__ = "material_library"
    
    # المعرف الأساسي
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات المادة
    material_name = Column(String(100), nullable=False)
    material_code = Column(String(50), unique=True, index=True, nullable=False)
    material_type = Column(Enum(MaterialType), nullable=False)
    
    # الخصائص
    description = Column(Text, nullable=True)
    composition = Column(String(200), nullable=True)  # تركيبة المادة (100% cotton, etc.)
    weight_gsm = Column(Integer, nullable=True)  # الوزن بالجرام/متر مربع
    
    # الألوان والأنماط
    available_colors = Column(JSON, nullable=True)  # قائمة الألوان المتاحة
    color_type = Column(Enum(ColorType), default=ColorType.SOLID)
    
    # خصائص الاستخدام
    suitable_for = Column(JSON, nullable=True)  # مناسب لـ (tshirts, dresses, etc.)
    wash_instructions = Column(Text, nullable=True)  # تعليمات الغسيل
    care_instructions = Column(Text, nullable=True)  # تعليمات العناية
    
    # التكاليف والأسعار
    cost_per_meter = Column(Float, nullable=False)
    currency = Column(String(3), default="USD")
    supplier_info = Column(String(200), nullable=True)  # معلومات المورد
    
    # المتاح والحد الأدنى
    minimum_order_quantity = Column(Integer, default=1)  # الحد الأدنى للطلب
    available_stock = Column(Integer, default=0)  # المخزون المتاح
    lead_time_days = Column(Integer, default=7)  # وقت التوريد بالأيام
    
    # الجودة والاختبارات
    quality_grade = Column(String(50), nullable=True)  # درجة الجودة
    testing_reports = Column(JSON, nullable=True)  # تقارير الاختبار
    
    # الصور والوصف
    image_url = Column(String(500), nullable=True)
    detailed_images = Column(JSON, nullable=True)
    
    # الحالة
    is_available = Column(Boolean, default=True)
    is_featured = Column(Boolean, default=False)  # مادة مميزة
    is_discontinued = Column(Boolean, default=False)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class SampleRequest(Base):
    """نموذج طلبات العينات"""
    __tablename__ = "sample_requests"
    
    # المعرف الأساسي
    id = Column(Integer, primary_key=True, index=True)
    custom_product_id = Column(Integer, ForeignKey("custom_products.id"), nullable=False)
    quote_id = Column(Integer, ForeignKey("quotes.id"), nullable=True)
    
    # معلومات الطلب
    sample_code = Column(String(50), unique=True, index=True, nullable=False)
    sample_type = Column(String(100), nullable=False)  # prototype, pre-production, etc.
    
    # الكمية والمواصفات
    quantity = Column(Integer, nullable=False, default=1)
    specifications = Column(JSON, nullable=True)  # مواصفات العينة
    
    # الحالة والمواعيد
    status = Column(Enum('requested', 'approved', 'in_production', 'completed', 'shipped', 'delivered', 
                        'cancelled', name='sample_status'), default='requested')
    
    # التوقيتات
    requested_date = Column(DateTime(timezone=True), server_default=func.now())
    approved_date = Column(DateTime(timezone=True), nullable=True)
    expected_completion = Column(DateTime(timezone=True), nullable=True)
    completed_date = Column(DateTime(timezone=True), nullable=True)
    shipped_date = Column(DateTime(timezone=True), nullable=True)
    delivered_date = Column(DateTime(timezone=True), nullable=True)
    
    # التكلفة
    sample_cost = Column(Float, default=0.0)
    shipping_cost = Column(Float, default=0.0)
    total_cost = Column(Float, default=0.0)
    
    # معلومات الشحن
    shipping_address = Column(Text, nullable=True)
    tracking_number = Column(String(100), nullable=True)
    shipping_method = Column(String(100), nullable=True)
    
    # التقييم والموافقة
    quality_rating = Column(Float, nullable=True)  # تقييم الجودة (0-5)
    customer_feedback = Column(Text, nullable=True)
    approval_status = Column(Enum('pending', 'approved', 'rejected', 'needs_revision', name='approval_status'), 
                            default='pending')
    
    # ملاحظات
    customer_notes = Column(Text, nullable=True)
    manufacturer_notes = Column(Text, nullable=True)
    internal_notes = Column(Text, nullable=True)
    
    # الملفات
    sample_images = Column(JSON, nullable=True)
    feedback_images = Column(JSON, nullable=True)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

# تحديث نموذج User لإضافة علاقة المنتجات المخصصة
from sqlalchemy.orm import declarative_base

if 'custom_products' not in User.__dict__.get('__table_args__', {}):
    User.custom_products = relationship("CustomProduct", back_populates="user", cascade="all, delete-orphan")