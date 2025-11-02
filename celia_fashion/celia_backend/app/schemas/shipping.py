"""
مخططات البيانات (Schemas) لنظام الشحن والتتبع
تتضمن: شحنات، تتبع، شركات شحن، مناطق شحن
"""

from pydantic import BaseModel, Field, validator
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum

# ==================== مخططات شركات الشحن ====================

class ShippingCarrierBase(BaseModel):
    """مخطط أساسي لشركة شحن"""
    name: str = Field(..., max_length=100)
    code: str = Field(..., max_length=50)
    description: Optional[str] = None
    
    # معلومات API
    api_endpoint: Optional[str] = Field(None, max_length=500)
    tracking_api_url: Optional[str] = Field(None, max_length=500)
    api_key: Optional[str] = Field(None, max_length=255)
    api_secret: Optional[str] = Field(None, max_length=255)
    webhook_url: Optional[str] = Field(None, max_length=500)
    
    # معلومات الشركة
    logo_url: Optional[str] = Field(None, max_length=500)
    website_url: Optional[str] = Field(None, max_length=500)
    support_phone: Optional[str] = Field(None, max_length=50)
    support_email: Optional[str] = Field(None, max_length=255)
    
    # الإعدادات
    is_active: bool = True
    is_default: bool = False
    supports_tracking: bool = True
    supports_webhooks: bool = False
    
    # معلومات الخدمة
    service_types: Optional[List[str]] = []
    allowed_countries: Optional[List[str]] = []
    max_weight: Optional[float] = None
    max_dimensions: Optional[Dict[str, float]] = None
    
    # الأسعار
    base_price: float = 0
    price_per_kg: float = 0
    currency: str = "USD"

class ShippingCarrierCreate(ShippingCarrierBase):
    """إنشاء شركة شحن جديدة"""
    pass

class ShippingCarrierUpdate(BaseModel):
    """تحديث شركة شحن"""
    name: Optional[str] = Field(None, max_length=100)
    code: Optional[str] = Field(None, max_length=50)
    description: Optional[str] = None
    
    # معلومات API
    api_endpoint: Optional[str] = Field(None, max_length=500)
    tracking_api_url: Optional[str] = Field(None, max_length=500)
    api_key: Optional[str] = Field(None, max_length=255)
    api_secret: Optional[str] = Field(None, max_length=255)
    webhook_url: Optional[str] = Field(None, max_length=500)
    
    # معلومات الشركة
    logo_url: Optional[str] = Field(None, max_length=500)
    website_url: Optional[str] = Field(None, max_length=500)
    support_phone: Optional[str] = Field(None, max_length=50)
    support_email: Optional[str] = Field(None, max_length=255)
    
    # الإعدادات
    is_active: Optional[bool] = None
    is_default: Optional[bool] = None
    supports_tracking: Optional[bool] = None
    supports_webhooks: Optional[bool] = None
    
    # معلومات الخدمة
    service_types: Optional[List[str]] = None
    allowed_countries: Optional[List[str]] = None
    max_weight: Optional[float] = None
    max_dimensions: Optional[Dict[str, float]] = None
    
    # الأسعار
    base_price: Optional[float] = None
    price_per_kg: Optional[float] = None
    currency: Optional[str] = None

class ShippingCarrier(ShippingCarrierBase):
    """مخطط شركة شحن كامل"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

# ==================== مخططات مناطق الشحن ====================

class ShippingZoneBase(BaseModel):
    """مخطط أساسي لمنطقة شحن"""
    name: str = Field(..., max_length=100)
    carrier_id: int
    
    # معلومات المنطقة
    countries: List[str]
    states: Optional[List[str]] = []
    cities: Optional[List[str]] = []
    postal_codes: Optional[List[str]] = []
    
    # الإعدادات
    is_active: bool = True
    is_default: bool = False
    
    # أسعار الشحن
    base_price: float = 0
    price_per_kg: float = 0
    free_shipping_threshold: Optional[float] = None
    
    # التوقيتات
    estimated_days_min: int = 1
    estimated_days_max: int = 7

class ShippingZoneCreate(ShippingZoneBase):
    """إنشاء منطقة شحن جديدة"""
    pass

class ShippingZoneUpdate(BaseModel):
    """تحديث منطقة شحن"""
    name: Optional[str] = Field(None, max_length=100)
    carrier_id: Optional[int] = None
    
    # معلومات المنطقة
    countries: Optional[List[str]] = None
    states: Optional[List[str]] = None
    cities: Optional[List[str]] = None
    postal_codes: Optional[List[str]] = None
    
    # الإعدادات
    is_active: Optional[bool] = None
    is_default: Optional[bool] = None
    
    # أسعار الشحن
    base_price: Optional[float] = None
    price_per_kg: Optional[float] = None
    free_shipping_threshold: Optional[float] = None
    
    # التوقيتات
    estimated_days_min: Optional[int] = None
    estimated_days_max: Optional[int] = None

class ShippingZone(ShippingZoneBase):
    """مخطط منطقة شحن كامل"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

# ==================== مخططات الشحنات ====================

class ShipmentStatusEnum(str, Enum):
    """حالات الشحن"""
    CREATED = "created"
    PICKED_UP = "picked_up"
    IN_TRANSIT = "in_transit"
    OUT_FOR_DELIVERY = "out_for_delivery"
    DELIVERED = "delivered"
    FAILED = "failed"
    RETURNED = "returned"
    CANCELLED = "cancelled"

class AddressInfo(BaseModel):
    """معلومات العنوان"""
    name: str = Field(..., max_length=100)
    company: Optional[str] = Field(None, max_length=100)
    address: str = Field(..., max_length=500)
    city: str = Field(..., max_length=100)
    state: str = Field(..., max_length=100)
    postal_code: str = Field(..., max_length=20)
    country: str = Field(..., max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
    email: Optional[str] = Field(None, max_length=255)

class ShipmentItemBase(BaseModel):
    """عنصر الشحنة"""
    product_id: int
    order_item_id: int
    product_name: str = Field(..., max_length=200)
    sku: str = Field(..., max_length=100)
    quantity: int
    weight: Optional[float] = None
    value: Optional[float] = None
    color: Optional[str] = Field(None, max_length=50)
    size: Optional[str] = Field(None, max_length=20)

class ShipmentItemCreate(ShipmentItemBase):
    """إنشاء عنصر شحنة"""
    pass

class ShipmentItem(ShipmentItemBase):
    """عنصر شحنة كامل"""
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class ShipmentBase(BaseModel):
    """مخطط أساسي للشحنة"""
    order_id: int
    
    # معلومات المرسل
    sender_name: str = Field(..., max_length=100)
    sender_company: Optional[str] = Field(None, max_length=100)
    sender_address: str = Field(..., max_length=500)
    sender_city: str = Field(..., max_length=100)
    sender_state: str = Field(..., max_length=100)
    sender_postal_code: str = Field(..., max_length=20)
    sender_country: str = Field(..., max_length=100)
    sender_phone: Optional[str] = Field(None, max_length=20)
    sender_email: Optional[str] = Field(None, max_length=255)
    
    # معلومات المستلم
    recipient_name: str = Field(..., max_length=100)
    recipient_company: Optional[str] = Field(None, max_length=100)
    recipient_address: str = Field(..., max_length=500)
    recipient_city: str = Field(..., max_length=100)
    recipient_state: str = Field(..., max_length=100)
    recipient_postal_code: str = Field(..., max_length=20)
    recipient_country: str = Field(..., max_length=100)
    recipient_phone: Optional[str] = Field(None, max_length=20)
    recipient_email: Optional[str] = Field(None, max_length=255)
    
    # تفاصيل الشحنة
    total_weight: float
    total_dimensions: Optional[Dict[str, float]] = None
    package_count: int = 1
    
    # التكلفة
    shipping_cost: float
    currency: str = "USD"
    
    # معلومات التتبع
    estimated_delivery: Optional[datetime] = None
    signature_required: bool = False
    delivery_instructions: Optional[str] = None
    
    # معلومات إضافية
    notes: Optional[str] = None
    customs_info: Optional[Dict[str, Any]] = None
    
    # العناصر
    items: Optional[List[ShipmentItemCreate]] = []

class ShipmentCreate(ShipmentBase):
    """إنشاء شحنة جديدة"""
    carrier_id: int
    zone_id: Optional[int] = None
    
    @validator('total_weight')
    def validate_weight(cls, v):
        if v <= 0:
            raise ValueError('Weight must be greater than 0')
        return v

class ShipmentUpdate(BaseModel):
    """تحديث شحنة"""
    # معلومات المرسل
    sender_name: Optional[str] = Field(None, max_length=100)
    sender_company: Optional[str] = Field(None, max_length=100)
    sender_address: Optional[str] = Field(None, max_length=500)
    sender_city: Optional[str] = Field(None, max_length=100)
    sender_state: Optional[str] = Field(None, max_length=100)
    sender_postal_code: Optional[str] = Field(None, max_length=20)
    sender_country: Optional[str] = Field(None, max_length=100)
    sender_phone: Optional[str] = Field(None, max_length=20)
    sender_email: Optional[str] = Field(None, max_length=255)
    
    # معلومات المستلم
    recipient_name: Optional[str] = Field(None, max_length=100)
    recipient_company: Optional[str] = Field(None, max_length=100)
    recipient_address: Optional[str] = Field(None, max_length=500)
    recipient_city: Optional[str] = Field(None, max_length=100)
    recipient_state: Optional[str] = Field(None, max_length=100)
    recipient_postal_code: Optional[str] = Field(None, max_length=20)
    recipient_country: Optional[str] = Field(None, max_length=100)
    recipient_phone: Optional[str] = Field(None, max_length=20)
    recipient_email: Optional[str] = Field(None, max_length=255)
    
    # تفاصيل الشحنة
    total_weight: Optional[float] = None
    total_dimensions: Optional[Dict[str, float]] = None
    package_count: Optional[int] = None
    
    # التكلفة
    shipping_cost: Optional[float] = None
    currency: Optional[str] = None
    
    # معلومات التتبع
    estimated_delivery: Optional[datetime] = None
    signature_required: Optional[bool] = None
    delivery_instructions: Optional[str] = None
    
    # معلومات إضافية
    notes: Optional[str] = None
    customs_info: Optional[Dict[str, Any]] = None

class ShipmentStatusUpdate(BaseModel):
    """تحديث حالة الشحنة"""
    status: ShipmentStatusEnum
    notes: Optional[str] = None

class Shipment(ShipmentBase):
    """مخطط شحنة كامل"""
    id: int
    tracking_number: str
    order_number: str
    carrier_id: int
    zone_id: Optional[int] = None
    status: ShipmentStatusEnum
    actual_delivery: Optional[datetime] = None
    shipped_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    
    # العلاقات
    carrier: Optional[ShippingCarrier] = None
    zone: Optional[ShippingZone] = None
    items: List[ShipmentItem] = []
    tracking_events: List['TrackingEvent'] = []
    
    class Config:
        from_attributes = True

# ==================== مخططات التتبع ====================

class TrackingEventBase(BaseModel):
    """مخطط أساسي لحدث تتبع"""
    shipment_id: int
    status: ShipmentStatusEnum
    status_message: Optional[str] = Field(None, max_length=255)
    description: Optional[str] = None
    
    # معلومات الموقع
    location_name: Optional[str] = Field(None, max_length=200)
    city: Optional[str] = Field(None, max_length=100)
    state: Optional[str] = Field(None, max_length=100)
    country: Optional[str] = Field(None, max_length=100)
    
    # الإحداثيات
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    
    # معلومات الوقت
    event_datetime: datetime
    
    # مصدر التحديث
    source: str = "system"
    carrier_event_id: Optional[str] = Field(None, max_length=255)
    raw_data: Optional[Dict[str, Any]] = None
    
    # إعدادات العرض
    is_public: bool = True
    notification_sent: bool = False

class TrackingEventCreate(TrackingEventBase):
    """إنشاء حدث تتبع"""
    pass

class TrackingEvent(TrackingEventBase):
    """حدث تتبع كامل"""
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# ==================== مخططات أخرى ====================

class ShippingRate(BaseModel):
    """سعر الشحن"""
    id: int
    carrier_id: int
    service_type: str
    from_location: Dict[str, Any]
    to_location: Dict[str, Any]
    weight_min: float
    weight_max: Optional[float]
    dimensions_max: Optional[Dict[str, float]]
    base_price: float
    price_per_kg: float
    currency: str
    estimated_days_min: int
    estimated_days_max: int
    is_active: bool
    priority: int
    expires_at: Optional[datetime]
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class ShippingCalculationRequest(BaseModel):
    """طلب حساب تكلفة الشحن"""
    from_location: AddressInfo
    to_location: AddressInfo
    weight: float
    dimensions: Optional[Dict[str, float]] = None
    package_count: int = 1
    carrier_id: Optional[int] = None
    service_type: Optional[str] = None

class ShippingRateResponse(BaseModel):
    """استجابة حساب أسعار الشحن"""
    carrier_id: int
    carrier_name: str
    carrier_code: str
    service_type: str
    service_name: str
    base_price: float
    price_per_kg: float
    total_price: float
    currency: str
    estimated_days_min: int
    estimated_days_max: int
    tracking_available: bool

class TrackingInfo(BaseModel):
    """معلومات التتبع للعملاء"""
    tracking_number: str
    status: ShipmentStatusEnum
    status_message: str
    estimated_delivery: Optional[datetime]
    actual_delivery: Optional[datetime]
    carrier: ShippingCarrier
    events: List[TrackingEvent]

class BulkTrackingRequest(BaseModel):
    """طلب تتبع متعدد"""
    tracking_numbers: List[str]

class BulkTrackingResponse(BaseModel):
    """استجابة تتبع متعدد"""
    results: List[TrackingInfo]
    not_found: List[str]

# ==================== مخططات الجمارك ====================

class HSCodeBase(BaseModel):
    """مخطط أساسي لرمز HS"""
    hs_code: str = Field(..., max_length=10)
    name_ar: str = Field(..., max_length=255)
    name_en: str = Field(..., max_length=255)
    category: Optional[str] = Field(None, max_length=100)
    subcategory: Optional[str] = Field(None, max_length=100)
    material_type: Optional[str] = Field(None, max_length=100)
    duty_rate: float = 0
    vat_rate: float = 15
    import_restrictions: Optional[str] = None
    documentation_required: Optional[List[str]] = []
    origin_country: Optional[str] = Field(None, max_length=100)
    description: Optional[str] = None
    keywords: Optional[List[str]] = []
    is_active: bool = True
    is_restricted: bool = False

class HSCodeCreate(HSCodeBase):
    """إنشاء رمز HS جديد"""
    pass

class HSCodeUpdate(BaseModel):
    """تحديث رمز HS"""
    name_ar: Optional[str] = Field(None, max_length=255)
    name_en: Optional[str] = Field(None, max_length=255)
    category: Optional[str] = Field(None, max_length=100)
    subcategory: Optional[str] = Field(None, max_length=100)
    material_type: Optional[str] = Field(None, max_length=100)
    duty_rate: Optional[float] = None
    vat_rate: Optional[float] = None
    import_restrictions: Optional[str] = None
    documentation_required: Optional[List[str]] = None
    origin_country: Optional[str] = Field(None, max_length=100)
    description: Optional[str] = None
    keywords: Optional[List[str]] = None
    is_active: Optional[bool] = None
    is_restricted: Optional[bool] = None

class HSCode(HSCodeBase):
    """رمز HS كامل"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class CustomsCalculationBase(BaseModel):
    """مخطط أساسي للحساب الجمركي"""
    hs_code_id: int
    product_value: float
    quantity: int
    currency: str = "USD"
    exchange_rate: float = 1.0
    product_value_local: float
    customs_duty: float = 0
    vat_amount: float = 0
    service_fees: float = 0
    total_taxes: float
    calculation_method: str = "standard"
    notes: Optional[str] = None
    status: str = "pending"

class CustomsCalculationCreate(CustomsCalculationBase):
    """إنشاء حساب جمركي جديد"""
    pass

class CustomsCalculationUpdate(BaseModel):
    """تحديث حساب جمركي"""
    customs_duty: Optional[float] = None
    vat_amount: Optional[float] = None
    service_fees: Optional[float] = None
    total_taxes: Optional[float] = None
    calculation_method: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[str] = None

class CustomsCalculation(CustomsCalculationBase):
    """حساب جمركي كامل"""
    id: int
    processed_at: Optional[datetime]
    created_at: datetime
    updated_at: datetime
    
    # العلاقات
    hs_code: Optional[HSCode] = None
    
    class Config:
        from_attributes = True

class CustomsDocumentBase(BaseModel):
    """مخطط أساسي لوثيقة جمركية"""
    document_type: str = Field(..., max_length=50)
    document_name: str = Field(..., max_length=255)
    file_path: Optional[str] = Field(None, max_length=500)
    file_url: Optional[str] = Field(None, max_length=500)
    status: str = "pending"
    upload_date: Optional[datetime] = None
    approval_date: Optional[datetime] = None
    issue_country: Optional[str] = Field(None, max_length=100)
    issue_date: Optional[datetime] = None
    expiry_date: Optional[datetime] = None
    document_number: Optional[str] = Field(None, max_length=100)
    issuing_authority: Optional[str] = Field(None, max_length=200)
    document_data: Optional[Dict[str, Any]] = None
    reviewer_notes: Optional[str] = None
    rejection_reason: Optional[str] = None

class CustomsDocumentCreate(CustomsDocumentBase):
    """إنشاء وثيقة جمركية جديدة"""
    pass

class CustomsDocumentUpdate(BaseModel):
    """تحديث وثيقة جمركية"""
    document_name: Optional[str] = Field(None, max_length=255)
    file_path: Optional[str] = Field(None, max_length=500)
    file_url: Optional[str] = Field(None, max_length=500)
    status: Optional[str] = None
    approval_date: Optional[datetime] = None
    issue_country: Optional[str] = Field(None, max_length=100)
    issue_date: Optional[datetime] = None
    expiry_date: Optional[datetime] = None
    document_number: Optional[str] = Field(None, max_length=100)
    issuing_authority: Optional[str] = Field(None, max_length=200)
    document_data: Optional[Dict[str, Any]] = None
    reviewer_notes: Optional[str] = None
    rejection_reason: Optional[str] = None

class CustomsDocument(CustomsDocumentBase):
    """وثيقة جمركية كاملة"""
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

# ==================== مخططات التكامل مع شركات الشحن ====================

class ShippingIntegrationBase(BaseModel):
    """مخطط أساسي للتكامل"""
    carrier_id: int
    integration_type: str = Field(..., max_length=50)
    api_version: Optional[str] = Field(None, max_length=20)
    base_url: Optional[str] = Field(None, max_length=500)
    api_key: Optional[str] = Field(None, max_length=255)
    api_secret: Optional[str] = Field(None, max_length=255)
    client_id: Optional[str] = Field(None, max_length=255)
    account_number: Optional[str] = Field(None, max_length=100)
    enable_webhooks: bool = False
    webhook_url: Optional[str] = Field(None, max_length=500)
    webhook_secret: Optional[str] = Field(None, max_length=255)
    tracking_endpoint: Optional[str] = Field(None, max_length=500)
    shipping_endpoint: Optional[str] = Field(None, max_length=500)
    auto_sync_tracking: bool = False
    sync_interval_minutes: int = 30
    max_retries: int = 3
    is_active: bool = True

class ShippingIntegrationCreate(ShippingIntegrationBase):
    """إنشاء تكامل جديد"""
    pass

class ShippingIntegrationUpdate(BaseModel):
    """تحديث تكامل"""
    integration_type: Optional[str] = Field(None, max_length=50)
    api_version: Optional[str] = Field(None, max_length=20)
    base_url: Optional[str] = Field(None, max_length=500)
    api_key: Optional[str] = Field(None, max_length=255)
    api_secret: Optional[str] = Field(None, max_length=255)
    client_id: Optional[str] = Field(None, max_length=255)
    account_number: Optional[str] = Field(None, max_length=100)
    enable_webhooks: Optional[bool] = None
    webhook_url: Optional[str] = Field(None, max_length=500)
    webhook_secret: Optional[str] = Field(None, max_length=255)
    tracking_endpoint: Optional[str] = Field(None, max_length=500)
    shipping_endpoint: Optional[str] = Field(None, max_length=500)
    auto_sync_tracking: Optional[bool] = None
    sync_interval_minutes: Optional[int] = None
    max_retries: Optional[int] = None
    is_active: Optional[bool] = None

class ShippingIntegration(ShippingIntegrationBase):
    """تكامل كامل"""
    id: int
    last_sync: Optional[datetime]
    sync_status: str
    total_requests: int
    successful_requests: int
    failed_requests: int
    created_at: datetime
    updated_at: datetime
    
    # العلاقات
    carrier: Optional[ShippingCarrier] = None
    
    class Config:
        from_attributes = True

class ShippingAPIRequest(BaseModel):
    """طلب API"""
    id: int
    endpoint: str
    method: str
    request_time: datetime
    response_time: Optional[datetime]
    duration_ms: Optional[int]
    status_code: Optional[int]
    is_successful: bool
    retry_count: int
    
    class Config:
        from_attributes = True

# ==================== مخططات حسابات الجمارك ====================

class CustomsItem(BaseModel):
    """عنصر للحساب الجمركي"""
    product_name: str
    category: Optional[str] = None
    value: float
    quantity: int
    weight: Optional[float] = None
    keywords: Optional[List[str]] = []

class CustomsCalculationRequest(BaseModel):
    """طلب حساب الرسوم الجمركية"""
    destination_country: str
    items: List[CustomsItem]
    weight: Optional[float] = None

class CustomsCalculationResponse(BaseModel):
    """استجابة حساب الرسوم الجمركية"""
    summary: Dict[str, Any]
    item_calculations: List[Dict[str, Any]]
    service_breakdown: Dict[str, Any]
    vat_rate: float
    calculated_at: str

class TariffInfoRequest(BaseModel):
    """طلب معلومات التعريفة"""
    hs_code: str

class TariffInfoResponse(BaseModel):
    """استجابة معلومات التعريفة"""
    hs_code: str
    name_ar: str
    name_en: str
    category: Optional[str]
    duty_rate: float
    vat_rate: float
    import_restrictions: Optional[str]
    documentation_required: Optional[List[str]]
    origin_country: Optional[str]
    is_restricted: bool

class ImportValidationRequest(BaseModel):
    """طلب التحقق من متطلبات الاستيراد"""
    destination_country: str
    items: List[CustomsItem]

class ImportValidationResponse(BaseModel):
    """استجابة التحقق من متطلبات الاستيراد"""
    is_valid: bool
    violations: List[str]
    warnings: List[str]
    required_documents: List[str]
    can_import: bool

class ClearanceEstimateRequest(BaseModel):
    """طلب تقدير وقت التخليص"""
    country: str
    total_value: float
    items_count: int

class ClearanceEstimateResponse(BaseModel):
    """استجابة تقدير وقت التخليص"""
    estimated_days_min: int
    estimated_days_max: int
    rush_processing_days: int

# ==================== تحديث العلاقات للحلقات المرجعية ====================
Shipment.model_rebuild()
TrackingEvent.model_rebuild()
CustomsCalculation.model_rebuild()
ShippingIntegration.model_rebuild()
