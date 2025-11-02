"""
مخططات JSON للمنتجات المخصصة
تحدد نماذج البيانات للـ API
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum
import json

# ========== مخططات التعداد ==========

class CustomProductStatus(str, Enum):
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

class ProductionPriority(str, Enum):
    LOW = "low"
    STANDARD = "standard"
    HIGH = "high"
    URGENT = "urgent"
    EXPRESS = "express"

class MaterialType(str, Enum):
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

class ColorType(str, Enum):
    SOLID = "solid"
    STRIPED = "striped"
    CHECKERED = "checkered"
    POLKA_DOT = "polka_dot"
    FLORAL = "floral"
    ABSTRACT = "abstract"
    CAMOUFLAGE = "camouflage"
    GEOMETRIC = "geometric"

class QuoteStatus(str, Enum):
    DRAFT = "draft"
    SENT = "sent"
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    EXPIRED = "expired"
    CANCELLED = "cancelled"

class SampleStatus(str, Enum):
    REQUESTED = "requested"
    APPROVED = "approved"
    IN_PRODUCTION = "in_production"
    COMPLETED = "completed"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

# ========== مخططات المواصفات ==========

class SpecificationBase(BaseModel):
    specification_type: str = Field(..., description="نوع المواصفة")
    specification_name: str = Field(..., description="اسم المواصفة")
    value: str = Field(..., description="قيمة المواصفة")
    unit: Optional[str] = Field(None, description="وحدة القياس")
    is_required: bool = Field(True, description="هل هي مطلوبة")
    is_customizable: bool = Field(True, description="هل يمكن تخصيصها")
    price_impact: float = Field(0.0, description="تأثير السعر")
    time_impact: int = Field(0, description="تأثير وقت الإنتاج")
    complexity_impact: int = Field(0, description="تأثير التعقيد")
    description: Optional[str] = Field(None, description="وصف المواصفة")

class SpecificationCreate(SpecificationBase):
    options: Optional[List[str]] = Field(None, description="خيارات متاحة")
    validation_rules: Optional[Dict[str, Any]] = Field(None, description="قواعد التحقق")

class SpecificationUpdate(BaseModel):
    specification_type: Optional[str] = None
    specification_name: Optional[str] = None
    value: Optional[str] = None
    unit: Optional[str] = None
    options: Optional[List[str]] = None
    is_required: Optional[bool] = None
    is_customizable: Optional[bool] = None
    price_impact: Optional[float] = None
    time_impact: Optional[int] = None
    complexity_impact: Optional[int] = None
    description: Optional[str] = None
    validation_rules: Optional[Dict[str, Any]] = None
    notes: Optional[str] = None

class Specification(SpecificationBase):
    id: int
    custom_product_id: int
    options: Optional[List[str]] = None
    validation_rules: Optional[Dict[str, Any]] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# ========== مخططات المنتجات المخصصة ==========

class CustomProductBase(BaseModel):
    product_name: str = Field(..., description="اسم المنتج المخصص")
    product_description: Optional[str] = Field(None, description="وصف المنتج")
    requested_quantity: int = Field(..., gt=0, description="الكمية المطلوبة")
    budget_range_min: Optional[float] = Field(None, gt=0, description="الحد الأدنى للميزانية")
    budget_range_max: Optional[float] = Field(None, gt=0, description="الحد الأقصى للميزانية")
    target_price_per_unit: Optional[float] = Field(None, gt=0, description="السعر المستهدف للوحدة")
    priority: ProductionPriority = Field(ProductionPriority.STANDARD, description="أولوية الإنتاج")
    deadline: Optional[datetime] = Field(None, description="الموعد النهائي للتسليم")
    rush_order: bool = Field(False, description="طلب عاجل")
    complexity_level: str = Field("medium", description="مستوى التعقيد")
    customer_notes: Optional[str] = Field(None, description="ملاحظات العميل")

class CustomProductCreate(CustomProductBase):
    # معلومات العميل
    customer_name: str = Field(..., description="اسم العميل")
    customer_phone: Optional[str] = Field(None, description="رقم هاتف العميل")
    guest_email: Optional[str] = Field(None, description="بريد إلكتروني للضيوف")
    
    # الملفات والتصاميم
    design_files: Optional[List[Dict[str, Any]]] = Field(None, description="ملفات التصميم")
    reference_images: Optional[List[str]] = Field(None, description="الصور المرجعية")
    technical_specs: Optional[Dict[str, Any]] = Field(None, description="المواصفات التقنية")
    
    # المواصفات المبدئية
    initial_specifications: Optional[List[SpecificationCreate]] = Field(None, description="المواصفات الأولية")

class CustomProductUpdate(BaseModel):
    product_name: Optional[str] = None
    product_description: Optional[str] = None
    requested_quantity: Optional[int] = None
    budget_range_min: Optional[float] = None
    budget_range_max: Optional[float] = None
    target_price_per_unit: Optional[float] = None
    priority: Optional[ProductionPriority] = None
    deadline: Optional[datetime] = None
    rush_order: Optional[bool] = None
    complexity_level: Optional[str] = None
    customer_notes: Optional[str] = None
    internal_notes: Optional[str] = None
    manufacturer_notes: Optional[str] = None
    design_files: Optional[List[Dict[str, Any]]] = None
    reference_images: Optional[List[str]] = None
    technical_specs: Optional[Dict[str, Any]] = None
    status: Optional[CustomProductStatus] = None
    manufacturer_id: Optional[int] = None

class CustomProduct(CustomProductBase):
    id: int
    user_id: Optional[int] = None
    guest_email: Optional[str] = None
    customer_name: str
    customer_phone: Optional[str] = None
    custom_product_code: str
    status: CustomProductStatus
    estimated_production_time: Optional[int] = None
    manufacturer_id: Optional[int] = None
    factory_location: Optional[str] = None
    design_files: Optional[List[Dict[str, Any]]] = None
    reference_images: Optional[List[str]] = None
    technical_specs: Optional[Dict[str, Any]] = None
    internal_notes: Optional[str] = None
    manufacturer_notes: Optional[str] = None
    submitted_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# ========== مخطصات عروض الأسعار ==========

class QuoteBase(BaseModel):
    quote_title: str = Field(..., description="عنوان العرض")
    unit_price: float = Field(..., gt=0, description="السعر للوحدة")
    total_quantity: int = Field(..., gt=0, description="إجمالي الكمية")
    material_cost: float = Field(0.0, ge=0, description="تكلفة المواد")
    labor_cost: float = Field(0.0, ge=0, description="تكلفة العمالة")
    machinery_cost: float = Field(0.0, ge=0, description="تكلفة الآلات")
    overhead_cost: float = Field(0.0, ge=0, description="التكاليف العامة")
    profit_margin: float = Field(0.0, ge=0, description="هامش الربح")
    discount_amount: float = Field(0.0, ge=0, description="مبلغ الخصم")
    discount_percentage: float = Field(0.0, ge=0, le=100, description="نسبة الخصم")
    tax_amount: float = Field(0.0, ge=0, description="مبلغ الضرائب")
    tax_percentage: float = Field(0.0, ge=0, description="نسبة الضرائب")
    payment_terms: Optional[str] = Field(None, description="شروط الدفع")
    deposit_percentage: float = Field(0.0, ge=0, le=100, description="نسبة العربون")
    delivery_terms: Optional[str] = Field(None, description="شروط التسليم")
    estimated_production_days: Optional[int] = Field(None, gt=0, description="أيام الإنتاج المقدرة")
    estimated_delivery_date: Optional[datetime] = Field(None, description="تاريخ التسليم المقدير")
    shipping_cost: float = Field(0.0, ge=0, description="تكلفة الشحن")
    valid_until: Optional[datetime] = Field(None, description="صالح حتى")
    is_sample_included: bool = Field(False, description="هل يتضمن عينة")
    sample_cost: float = Field(0.0, ge=0, description="تكلفة العينة")
    attachments: Optional[List[Dict[str, Any]]] = Field(None, description="المرفقات")
    internal_notes: Optional[str] = Field(None, description="الملاحظات الداخلية")

class QuoteCreate(QuoteBase):
    customer_notes: Optional[str] = Field(None, description="ملاحظات العميل")

class QuoteUpdate(BaseModel):
    quote_title: Optional[str] = None
    unit_price: Optional[float] = None
    total_quantity: Optional[int] = None
    material_cost: Optional[float] = None
    labor_cost: Optional[float] = None
    machinery_cost: Optional[float] = None
    overhead_cost: Optional[float] = None
    profit_margin: Optional[float] = None
    discount_amount: Optional[float] = None
    discount_percentage: Optional[float] = None
    tax_amount: Optional[float] = None
    tax_percentage: Optional[float] = None
    payment_terms: Optional[str] = None
    deposit_percentage: Optional[float] = None
    delivery_terms: Optional[str] = None
    estimated_production_days: Optional[int] = None
    estimated_delivery_date: Optional[datetime] = None
    shipping_cost: Optional[float] = None
    valid_until: Optional[datetime] = None
    is_sample_included: Optional[bool] = None
    sample_cost: Optional[float] = None
    attachments: Optional[List[Dict[str, Any]]] = None
    internal_notes: Optional[str] = None
    status: Optional[QuoteStatus] = None
    customer_notes: Optional[str] = None
    manufacturer_notes: Optional[str] = None

class Quote(QuoteBase):
    id: int
    custom_product_id: int
    manufacturer_id: int
    quote_number: str
    subtotal: float
    total_amount: float
    currency: str
    deposit_amount: Optional[float] = None
    status: QuoteStatus
    customer_accepted_at: Optional[datetime] = None
    customer_rejected_at: Optional[datetime] = None
    customer_notes: Optional[str] = None
    manufacturer_approved_at: Optional[datetime] = None
    manufacturer_notes: Optional[str] = None
    sent_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# ========== مخططات مراحل الإنتاج ==========

class ProductionStepBase(BaseModel):
    step_name: str = Field(..., description="اسم المرحلة")
    step_number: int = Field(..., gt=0, description="رقم المرحلة")
    step_description: Optional[str] = Field(None, description="وصف المرحلة")
    estimated_duration: Optional[int] = Field(None, gt=0, description="المدة المقدرة بالساعات")
    estimated_cost: float = Field(0.0, ge=0, description="التكلفة المقدرة")
    quality_check_required: bool = Field(True, description="يتطلب فحص جودة")
    prerequisites: Optional[List[int]] = Field(None, description="متطلبات مسبقة")
    required_resources: Optional[List[str]] = Field(None, description="الموارد المطلوبة")
    required_machinery: Optional[List[str]] = Field(None, description="الآلات المطلوبة")
    required_skills: Optional[List[str]] = Field(None, description="المهارات المطلوبة")
    progress_notes: Optional[str] = Field(None, description="ملاحظات التقدم")
    issues_encountered: Optional[str] = Field(None, description="المشاكل المواجهة")

class ProductionStepCreate(ProductionStepBase):
    assigned_to: Optional[int] = Field(None, description="المسؤول عن المرحلة")
    supervisor_id: Optional[int] = Field(None, description="المشرف")

class ProductionStepUpdate(BaseModel):
    step_name: Optional[str] = None
    step_description: Optional[str] = None
    status: Optional[str] = None
    estimated_duration: Optional[int] = None
    actual_duration: Optional[int] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    estimated_cost: Optional[float] = None
    actual_cost: Optional[float] = None
    assigned_to: Optional[int] = None
    supervisor_id: Optional[int] = None
    prerequisites: Optional[List[int]] = None
    required_resources: Optional[List[str]] = None
    required_machinery: Optional[List[str]] = None
    required_skills: Optional[List[str]] = None
    quality_check_required: Optional[bool] = None
    quality_check_passed: Optional[bool] = None
    quality_notes: Optional[str] = None
    progress_notes: Optional[str] = None
    issues_encountered: Optional[str] = None
    resolution_notes: Optional[str] = None
    attachments: Optional[List[Dict[str, Any]]] = None

class ProductionStep(ProductionStepBase):
    id: int
    custom_product_id: int
    quote_id: Optional[int] = None
    status: str
    actual_duration: Optional[int] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    completed_date: Optional[datetime] = None
    actual_cost: float
    assigned_to: Optional[int] = None
    supervisor_id: Optional[int] = None
    prerequisites: Optional[List[int]] = None
    required_resources: Optional[List[str]] = None
    required_machinery: Optional[List[str]] = None
    required_skills: Optional[List[str]] = None
    quality_check_passed: Optional[bool] = None
    quality_notes: Optional[str] = None
    resolution_notes: Optional[str] = None
    attachments: Optional[List[Dict[str, Any]]] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# ========== مخططات المصنّعين ==========

class ManufacturerBase(BaseModel):
    company_name: str = Field(..., description="اسم الشركة")
    company_registration: Optional[str] = Field(None, description="رقم السجل التجاري")
    tax_number: Optional[str] = Field(None, description="الرقم الضريبي")
    contact_person: str = Field(..., description="شخص الاتصال")
    contact_phone: str = Field(..., description="رقم هاتف الاتصال")
    contact_email: str = Field(..., description="بريد إلكتروني الاتصال")
    website: Optional[str] = Field(None, description="الموقع الإلكتروني")
    address_line1: str = Field(..., description="العنوان الأساسي")
    address_line2: Optional[str] = Field(None, description="العنوان الثانوي")
    city: str = Field(..., description="المدينة")
    state: str = Field(..., description="الولاية/المحافظة")
    postal_code: str = Field(..., description="الرمز البريدي")
    country: str = Field(..., description="البلد")
    specialization: Optional[str] = Field(None, description="التخصص")
    product_categories: Optional[List[str]] = Field(None, description="فئات المنتجات")
    manufacturing_capabilities: Optional[List[str]] = Field(None, description="القدرات التصنيعية")
    minimum_order_value: float = Field(0.0, ge=0, description="الحد الأدنى لقيمة الطلب")
    maximum_capacity: Optional[int] = Field(None, gt=0, description="القدرة الإنتاجية الشهرية")
    certifications: Optional[List[str]] = Field(None, description="الشهادات")
    quality_standards: Optional[str] = Field(None, description="معايير الجودة")
    base_hourly_rate: float = Field(0.0, ge=0, description="الأساسي للساعة")
    rush_order_multiplier: float = Field(1.5, ge=1.0, description="مضاعف الطلبات العاجلة")
    experience_years: Optional[int] = Field(None, ge=0, description="سنوات الخبرة")
    employee_count: Optional[int] = Field(None, gt=0, description="عدد الموظفين")
    factory_size: Optional[float] = Field(None, gt=0, description="حجم المصنع")

class ManufacturerCreate(ManufacturerBase):
    bank_details: Optional[Dict[str, str]] = Field(None, description="تفاصيل الحساب البنكي")
    payment_methods: Optional[List[str]] = Field(None, description="طرق الدفع المقبولة")
    currency_accepted: Optional[List[str]] = Field(None, description="العملات المقبولة")

class ManufacturerUpdate(BaseModel):
    company_name: Optional[str] = None
    company_registration: Optional[str] = None
    tax_number: Optional[str] = None
    contact_person: Optional[str] = None
    contact_phone: Optional[str] = None
    contact_email: Optional[str] = None
    website: Optional[str] = None
    address_line1: Optional[str] = None
    address_line2: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    postal_code: Optional[str] = None
    country: Optional[str] = None
    specialization: Optional[str] = None
    product_categories: Optional[List[str]] = None
    manufacturing_capabilities: Optional[List[str]] = None
    minimum_order_value: Optional[float] = None
    maximum_capacity: Optional[int] = None
    certifications: Optional[List[str]] = None
    quality_standards: Optional[str] = None
    base_hourly_rate: Optional[float] = None
    rush_order_multiplier: Optional[float] = None
    experience_years: Optional[int] = None
    employee_count: Optional[int] = None
    factory_size: Optional[float] = None
    bank_details: Optional[Dict[str, str]] = None
    payment_methods: Optional[List[str]] = None
    currency_accepted: Optional[List[str]] = None
    status: Optional[str] = None
    internal_notes: Optional[str] = None

class Manufacturer(ManufacturerBase):
    id: int
    business_license: Optional[str] = None
    product_categories: Optional[List[str]] = None
    manufacturing_capabilities: Optional[List[str]] = None
    certifications: Optional[List[str]] = None
    quality_score: float
    reliability_score: float
    total_orders: int
    successful_orders: int
    cancelled_orders: int
    average_delivery_time: Optional[int] = None
    on_time_delivery_rate: float
    discount_tiers: Optional[List[Dict[str, Any]]] = None
    bank_details: Optional[Dict[str, str]] = None
    payment_methods: Optional[List[str]] = None
    currency_accepted: Optional[List[str]] = None
    status: str
    verification_status: str
    verification_date: Optional[datetime] = None
    overall_rating: float
    rating_count: int
    client_reviews: Optional[List[Dict[str, Any]]] = None
    internal_notes: Optional[str] = None
    blacklist_reason: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    last_order_date: Optional[datetime] = None

    class Config:
        from_attributes = True

# ========== مخططات طلبات العينات ==========

class SampleRequestBase(BaseModel):
    sample_type: str = Field(..., description="نوع العينة")
    quantity: int = Field(1, gt=0, description="الكمية")
    specifications: Optional[Dict[str, Any]] = Field(None, description="مواصفات العينة")
    sample_cost: float = Field(0.0, ge=0, description="تكلفة العينة")
    shipping_cost: float = Field(0.0, ge=0, description="تكلفة الشحن")
    shipping_address: Optional[str] = Field(None, description="عنوان الشحن")
    tracking_number: Optional[str] = Field(None, description="رقم التتبع")
    shipping_method: Optional[str] = Field(None, description="طريقة الشحن")
    quality_rating: Optional[float] = Field(None, ge=0, le=5, description="تقييم الجودة")
    customer_feedback: Optional[str] = Field(None, description="تعليقات العميل")
    approval_status: Optional[str] = Field("pending", description="حالة الموافقة")

class SampleRequestCreate(SampleRequestBase):
    customer_notes: Optional[str] = Field(None, description="ملاحظات العميل")

class SampleRequestUpdate(BaseModel):
    sample_type: Optional[str] = None
    quantity: Optional[int] = None
    specifications: Optional[Dict[str, Any]] = None
    status: Optional[SampleStatus] = None
    approved_date: Optional[datetime] = None
    expected_completion: Optional[datetime] = None
    completed_date: Optional[datetime] = None
    shipped_date: Optional[datetime] = None
    delivered_date: Optional[datetime] = None
    sample_cost: Optional[float] = None
    shipping_cost: Optional[float] = None
    total_cost: Optional[float] = None
    shipping_address: Optional[str] = None
    tracking_number: Optional[str] = None
    shipping_method: Optional[str] = None
    quality_rating: Optional[float] = None
    customer_feedback: Optional[str] = None
    approval_status: Optional[str] = None
    customer_notes: Optional[str] = None
    manufacturer_notes: Optional[str] = None
    internal_notes: Optional[str] = None
    sample_images: Optional[List[str]] = None
    feedback_images: Optional[List[str]] = None

class SampleRequest(SampleRequestBase):
    id: int
    custom_product_id: int
    quote_id: Optional[int] = None
    sample_code: str
    status: SampleStatus
    requested_date: datetime
    approved_date: Optional[datetime] = None
    expected_completion: Optional[datetime] = None
    completed_date: Optional[datetime] = None
    shipped_date: Optional[datetime] = None
    delivered_date: Optional[datetime] = None
    total_cost: float
    approval_status: str
    customer_notes: Optional[str] = None
    manufacturer_notes: Optional[str] = None
    internal_notes: Optional[str] = None
    sample_images: Optional[List[str]] = None
    feedback_images: Optional[List[str]] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# ========== مخططات استعلامات البحث ==========

class CustomProductSearchRequest(BaseModel):
    """طلب بحث المنتجات المخصصة"""
    query: Optional[str] = Field(None, description="نص البحث")
    status: Optional[CustomProductStatus] = Field(None, description="حالة المنتج")
    manufacturer_id: Optional[int] = Field(None, description="معرف المصنّع")
    priority: Optional[ProductionPriority] = Field(None, description="الأولوية")
    date_from: Optional[datetime] = Field(None, description="تاريخ البداية")
    date_to: Optional[datetime] = Field(None, description="تاريخ النهاية")
    min_quantity: Optional[int] = Field(None, description="الحد الأدنى للكمية")
    max_quantity: Optional[int] = Field(None, description="الحد الأقصى للكمية")
    has_approved_quote: Optional[bool] = Field(None, description="لديه عرض مقبول")
    is_rush_order: Optional[bool] = Field(None, description="طلب عاجل")
    complexity_level: Optional[str] = Field(None, description="مستوى التعقيد")
    page: int = Field(1, gt=0, description="رقم الصفحة")
    per_page: int = Field(10, gt=0, le=100, description="عدد العناصر في الصفحة")
    sort_by: str = Field("created_at", description="ترتيب حسب")
    sort_order: str = Field("desc", description="اتجاه الترتيب")

class QuoteSearchRequest(BaseModel):
    """طلب بحث عروض الأسعار"""
    query: Optional[str] = Field(None, description="نص البحث")
    status: Optional[QuoteStatus] = Field(None, description="حالة العرض")
    manufacturer_id: Optional[int] = Field(None, description="معرف المصنّع")
    custom_product_id: Optional[int] = Field(None, description="معرف المنتج المخصص")
    date_from: Optional[datetime] = Field(None, description="تاريخ البداية")
    date_to: Optional[datetime] = Field(None, description="تاريخ النهاية")
    min_amount: Optional[float] = Field(None, description="الحد الأدنى للمبلغ")
    max_amount: Optional[float] = Field(None, description="الحد الأقصى للمبلغ")
    is_expired: Optional[bool] = Field(None, description="منتهي الصلاحية")
    has_samples: Optional[bool] = Field(None, description="يحتوي على عينات")
    page: int = Field(1, gt=0, description="رقم الصفحة")
    per_page: int = Field(10, gt=0, le=100, description="عدد العناصر في الصفحة")
    sort_by: str = Field("created_at", description="ترتيب حسب")
    sort_order: str = Field("desc", description="اتجاه الترتيب")

# ========== مخططات التصدير والتقارير ==========

class CustomProductExportRequest(BaseModel):
    """طلب تصدير المنتجات المخصصة"""
    format: str = Field("csv", description="تنسيق التصدير")
    status: Optional[CustomProductStatus] = Field(None, description="حالة المنتج")
    date_from: Optional[datetime] = Field(None, description="تاريخ البداية")
    date_to: Optional[datetime] = Field(None, description="تاريخ النهاية")
    include_specifications: bool = Field(False, description="تضمين المواصفات")
    include_quotes: bool = Field(False, description="تضمين عروض الأسعار")
    include_production_steps: bool = Field(False, description="تضمين مراحل الإنتاج")

class QuoteExportRequest(BaseModel):
    """طلب تصدير عروض الأسعار"""
    format: str = Field("csv", description="تنسيق التصدير")
    status: Optional[QuoteStatus] = Field(None, description="حالة العرض")
    date_from: Optional[datetime] = Field(None, description="تاريخ البداية")
    date_to: Optional[datetime] = Field(None, description="تاريخ النهاية")
    manufacturer_id: Optional[int] = Field(None, description="معرف المصنّع")
    include_production_breakdown: bool = Field(False, description="تضمين تفصيل الإنتاج")

# ========== مخططات المحاكاة والتقدير ==========

class PricingSimulationRequest(BaseModel):
    """طلب محاكاة التسعير"""
    specifications: List[SpecificationCreate] = Field(..., description="المواصفات")
    quantity: int = Field(..., gt=0, description="الكمية")
    urgency_level: ProductionPriority = Field(ProductionPriority.STANDARD, description="مستوى الاستعجال")
    material_preferences: Optional[List[MaterialType]] = Field(None, description="تفضيلات المواد")
    manufacturer_id: Optional[int] = Field(None, description="معرف المصنّع المفضل")

class PricingSimulationResponse(BaseModel):
    """استجابة محاكاة التسعير"""
    estimated_unit_price: float = Field(..., description="السعر المقدر للوحدة")
    total_cost: float = Field(..., description="إجمالي التكلفة")
    breakdown: Dict[str, float] = Field(..., description="تفصيل التكاليف")
    production_time_estimate: int = Field(..., description="تقدير وقت الإنتاج بالأيام")
    material_costs: Dict[str, float] = Field(..., description="تكاليف المواد")
    labor_costs: Dict[str, float] = Field(..., description="تكاليف العمالة")
    overhead_costs: Dict[str, float] = Field(..., description="التكاليف العامة")
    profit_margin: float = Field(..., description="هامش الربح")
    rush_order_multiplier: float = Field(1.0, description="مضاعف الطلب العاجل")
    confidence_level: float = Field(..., description="مستوى الثقة")
    recommendations: List[str] = Field(..., description="التوصيات")

class ProductionTimeEstimateRequest(BaseModel):
    """طلب تقدير وقت الإنتاج"""
    specifications: List[Dict[str, Any]] = Field(..., description="المواصفات")
    complexity_level: str = Field(..., description="مستوى التعقيد")
    manufacturer_id: Optional[int] = Field(None, description="معرف المصنّع")
    quantity: int = Field(..., gt=0, description="الكمية")
    quality_requirements: str = Field("standard", description="متطلبات الجودة")

class ProductionTimeEstimateResponse(BaseModel):
    """استجابة تقدير وقت الإنتاج"""
    total_days: int = Field(..., description="إجمالي الأيام")
    breakdown: List[Dict[str, Any]] = Field(..., description="تفصيل المراحل")
    bottlenecks: List[str] = Field(..., description="عنق الزجاجة")
    recommendations: List[str] = Field(..., description="التوصيات")
    confidence_level: float = Field(..., description="مستوى الثقة")

# ========== مخططات الإشعارات ==========

class NotificationCreate(BaseModel):
    """إنشاء إشعار"""
    type: str = Field(..., description="نوع الإشعار")
    recipient_id: int = Field(..., description="معرف المستقبل")
    title: str = Field(..., description="عنوان الإشعار")
    message: str = Field(..., description="رسالة الإشعار")
    data: Optional[Dict[str, Any]] = Field(None, description="بيانات إضافية")
    priority: str = Field("normal", description="أولوية الإشعار")
    action_url: Optional[str] = Field(None, description="رابط العمل")
    expires_at: Optional[datetime] = Field(None, description="تاريخ انتهاء الصلاحية")

class Notification(BaseModel):
    """نموذج الإشعار"""
    id: int
    type: str
    recipient_id: int
    title: str
    message: str
    data: Optional[Dict[str, Any]] = None
    priority: str
    action_url: Optional[str] = None
    is_read: bool
    expires_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True

# ========== مخططات المخزون والمتاح ==========

class MaterialAvailability(BaseModel):
    """متاح المواد"""
    material_id: int
    material_name: str
    material_type: MaterialType
    available_quantity: int
    unit: str = "meter"
    cost_per_unit: float
    supplier: str
    lead_time_days: int
    minimum_order: int
    quality_grade: str
    last_updated: datetime

class ManufacturerCapacity(BaseModel):
    """قدرة المصنّع"""
    manufacturer_id: int
    manufacturer_name: str
    available_capacity: int
    busy_until: Optional[datetime] = None
    specialization: str
    quality_score: float
    on_time_delivery_rate: float
    base_rate: float
    rush_multiplier: float
    minimum_order: float

class CustomProductStatusSummary(BaseModel):
    """ملخص حالات المنتجات المخصصة"""
    total_count: int
    by_status: Dict[CustomProductStatus, int]
    average_production_time: Optional[float] = None
    on_time_delivery_rate: Optional[float] = None
    urgent_orders_count: int = 0

class QuoteSummary(BaseModel):
    """ملخص عروض الأسعار"""
    total_count: int
    accepted_count: int
    rejected_count: int
    pending_count: int
    expired_count: int
    average_amount: Optional[float] = None
    response_time_avg: Optional[float] = None  # بالأيام