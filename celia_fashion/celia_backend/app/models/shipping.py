"""
نماذج نظام الشحن والتتبع لـ CELIA FASHION
تتضمن: شركات الشحن، المناطق، الشحنات، التتبع
"""

from sqlalchemy import Column, Integer, String, Text, Float, DateTime, Boolean, ForeignKey, Enum, JSON, DECIMAL
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base
import enum
from datetime import datetime

class ShippingCarrier(Base):
    """نموذج شركات الشحن"""
    __tablename__ = "shipping_carriers"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, index=True)
    code = Column(String(50), unique=True, nullable=False)  # رمز الشركة
    description = Column(Text, nullable=True)
    
    # معلومات API
    api_endpoint = Column(String(500), nullable=True)
    tracking_api_url = Column(String(500), nullable=True)
    api_key = Column(String(255), nullable=True)
    api_secret = Column(String(255), nullable=True)
    webhook_url = Column(String(500), nullable=True)
    
    # معلومات الشحن
    logo_url = Column(String(500), nullable=True)
    website_url = Column(String(500), nullable=True)
    support_phone = Column(String(50), nullable=True)
    support_email = Column(String(255), nullable=True)
    
    # الإعدادات
    is_active = Column(Boolean, default=True)
    is_default = Column(Boolean, default=False)
    supports_tracking = Column(Boolean, default=True)
    supports_webhooks = Column(Boolean, default=False)
    
    # معلومات الخدمة
    service_types = Column(JSON, nullable=True)  # أنواع الخدمة المتاحة
    allowed_countries = Column(JSON, nullable=True)  # الدول المسموحة
    max_weight = Column(Float, nullable=True)  # الحد الأقصى للوزن بالكيلوجرام
    max_dimensions = Column(JSON, nullable=True)  # الأبعاد القصوى
    
    # الأسعار
    base_price = Column(Float, default=0)
    price_per_kg = Column(Float, default=0)
    currency = Column(String(3), default="USD")
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    zones = relationship("ShippingZone", back_populates="carrier", cascade="all, delete-orphan")
    shipments = relationship("Shipment", back_populates="carrier")

class ShippingZone(Base):
    """نموذج مناطق الشحن"""
    __tablename__ = "shipping_zones"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, index=True)
    carrier_id = Column(Integer, ForeignKey("shipping_carriers.id"), nullable=False)
    
    # معلومات المنطقة
    countries = Column(JSON, nullable=False)  # قائمة الدول
    states = Column(JSON, nullable=True)      # قائمة الولايات/المحافظات
    cities = Column(JSON, nullable=True)      # قائمة المدن
    postal_codes = Column(JSON, nullable=True) # أكواد بريدية
    
    # الإعدادات
    is_active = Column(Boolean, default=True)
    is_default = Column(Boolean, default=False)
    
    # أسعار الشحن
    base_price = Column(Float, default=0)
    price_per_kg = Column(Float, default=0)
    free_shipping_threshold = Column(Float, nullable=True)  # حد الشحن المجاني
    
    # التوقيتات
    estimated_days_min = Column(Integer, default=1)
    estimated_days_max = Column(Integer, default=7)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    carrier = relationship("ShippingCarrier", back_populates="zones")
    shipments = relationship("Shipment", back_populates="zone")

class ShipmentStatus(enum.Enum):
    """حالات الشحن"""
    CREATED = "created"                    # تم الإنشاء
    PICKED_UP = "picked_up"               # تم الاستلام
    IN_TRANSIT = "in_transit"             # في النقل
    OUT_FOR_DELIVERY = "out_for_delivery" # في طريق التوصيل
    DELIVERED = "delivered"               # تم التوصيل
    FAILED = "failed"                     # فشل التوصيل
    RETURNED = "returned"                 # تم الإرجاع
    CANCELLED = "cancelled"               # ملغي

class Shipment(Base):
    """نموذج الشحنات"""
    __tablename__ = "shipments"
    
    id = Column(Integer, primary_key=True, index=True)
    tracking_number = Column(String(100), unique=True, index=True, nullable=False)
    
    # ربط بالطلب
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    order_number = Column(String(50), nullable=False)
    
    # معلومات شركة الشحن
    carrier_id = Column(Integer, ForeignKey("shipping_carriers.id"), nullable=False)
    zone_id = Column(Integer, ForeignKey("shipping_zones.id"), nullable=True)
    
    # معلومات المرسل
    sender_name = Column(String(100), nullable=False)
    sender_company = Column(String(100), nullable=True)
    sender_address = Column(Text, nullable=False)
    sender_city = Column(String(100), nullable=False)
    sender_state = Column(String(100), nullable=False)
    sender_postal_code = Column(String(20), nullable=False)
    sender_country = Column(String(100), nullable=False)
    sender_phone = Column(String(20), nullable=True)
    sender_email = Column(String(255), nullable=True)
    
    # معلومات المستلم
    recipient_name = Column(String(100), nullable=False)
    recipient_company = Column(String(100), nullable=True)
    recipient_address = Column(Text, nullable=False)
    recipient_city = Column(String(100), nullable=False)
    recipient_state = Column(String(100), nullable=False)
    recipient_postal_code = Column(String(20), nullable=False)
    recipient_country = Column(String(100), nullable=False)
    recipient_phone = Column(String(20), nullable=True)
    recipient_email = Column(String(255), nullable=True)
    
    # تفاصيل الشحنة
    total_weight = Column(Float, nullable=False)  # الوزن الإجمالي
    total_dimensions = Column(JSON, nullable=True)  # الأبعاد: {"length": 10, "width": 5, "height": 3}
    package_count = Column(Integer, default=1)  # عدد الطرود
    
    # التكلفة
    shipping_cost = Column(Float, nullable=False)
    currency = Column(String(3), default="USD")
    
    # حالة الشحنة
    status = Column(Enum(ShipmentStatus), default=ShipmentStatus.CREATED)
    
    # معلومات التتبع
    estimated_delivery = Column(DateTime(timezone=True), nullable=True)
    actual_delivery = Column(DateTime(timezone=True), nullable=True)
    signature_required = Column(Boolean, default=False)
    delivery_instructions = Column(Text, nullable=True)
    
    # معلومات إضافية
    notes = Column(Text, nullable=True)
    customs_info = Column(JSON, nullable=True)  # معلومات الجمارك
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    shipped_at = Column(DateTime(timezone=True), nullable=True)
    
    # العلاقات
    order = relationship("Order")
    carrier = relationship("ShippingCarrier", back_populates="shipments")
    zone = relationship("ShippingZone", back_populates="shipments")
    tracking_events = relationship("TrackingEvent", back_populates="shipment", cascade="all, delete-orphan")
    package_items = relationship("ShipmentItem", back_populates="shipment", cascade="all, delete-orphan")

class TrackingEvent(Base):
    """نموذج أحداث التتبع"""
    __tablename__ = "tracking_events"
    
    id = Column(Integer, primary_key=True, index=True)
    shipment_id = Column(Integer, ForeignKey("shipments.id"), nullable=False)
    
    # تفاصيل الحدث
    status = Column(Enum(ShipmentStatus), nullable=False)
    status_message = Column(String(255), nullable=True)  # رسالة حالة المستخدم
    description = Column(Text, nullable=True)           # وصف مفصل
    
    # معلومات الموقع
    location_name = Column(String(200), nullable=True)  # اسم الموقع
    city = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    country = Column(String(100), nullable=True)
    
    # الإحداثيات (للموقع على الخريطة)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    
    # معلومات الوقت
    event_datetime = Column(DateTime(timezone=True), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # مصدر التحديث
    source = Column(String(50), default="system")  # system, carrier_api, webhook, manual
    carrier_event_id = Column(String(255), nullable=True)  # معرف الحدث من شركة الشحن
    raw_data = Column(JSON, nullable=True)  # البيانات الخام من API
    
    # إعدادات العرض
    is_public = Column(Boolean, default=True)  # هل يظهر للعميل
    notification_sent = Column(Boolean, default=False)  # هل تم إرسال إشعار
    
    # العلاقات
    shipment = relationship("Shipment", back_populates="tracking_events")

class ShipmentItem(Base):
    """عناصر الشحنة"""
    __tablename__ = "shipment_items"
    
    id = Column(Integer, primary_key=True, index=True)
    shipment_id = Column(Integer, ForeignKey("shipments.id"), nullable=False)
    
    # تفاصيل العنصر
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    order_item_id = Column(Integer, ForeignKey("order_items.id"), nullable=False)
    
    # معلومات العنصر وقت الشحن
    product_name = Column(String(200), nullable=False)
    sku = Column(String(100), nullable=False)
    quantity = Column(Integer, nullable=False)
    weight = Column(Float, nullable=True)  # وزن العنصر
    value = Column(Float, nullable=True)   # قيمة العنصر
    
    # خصائص المنتج
    color = Column(String(50), nullable=True)
    size = Column(String(20), nullable=True)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # العلاقات
    shipment = relationship("Shipment", back_populates="package_items")
    product = relationship("Product")
    order_item = relationship("OrderItem")

class ShippingRate(Base):
    """نموذج أسعار الشحن المحفوظة"""
    __tablename__ = "shipping_rates"
    
    id = Column(Integer, primary_key=True, index=True)
    carrier_id = Column(Integer, ForeignKey("shipping_carriers.id"), nullable=False)
    
    # تفاصيل السعر
    service_type = Column(String(50), nullable=False)  # نوع الخدمة
    from_location = Column(JSON, nullable=False)      # من: {"country": "US", "state": "CA"}
    to_location = Column(JSON, nullable=False)        # إلى: {"country": "US", "state": "NY"}
    
    # تفاصيل الوزن والحجم
    weight_min = Column(Float, default=0)     # وزن أدنى
    weight_max = Column(Float, nullable=True) # وزن أعلى
    dimensions_max = Column(JSON, nullable=True) # أبعاد قصوى
    
    # السعر
    base_price = Column(Float, nullable=False)
    price_per_kg = Column(Float, default=0)
    currency = Column(String(3), default="USD")
    
    # التوقيت
    estimated_days_min = Column(Integer, default=1)
    estimated_days_max = Column(Integer, default=7)
    
    # الإعدادات
    is_active = Column(Boolean, default=True)
    priority = Column(Integer, default=0)  # ترتيب الأولوية
    
    # تاريخ الانتهاء
    expires_at = Column(DateTime(timezone=True), nullable=True)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    carrier = relationship("ShippingCarrier")

class ShipmentNotification(Base):
    """نموذج إشعارات الشحن"""
    __tablename__ = "shipment_notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    shipment_id = Column(Integer, ForeignKey("shipments.id"), nullable=False)
    
    # نوع الإشعار
    notification_type = Column(String(50), nullable=False)  # status_update, delivery_attempt, delivery
    recipient_email = Column(String(255), nullable=True)
    recipient_phone = Column(String(20), nullable=True)
    recipient_name = Column(String(100), nullable=False)
    
    # محتوى الإشعار
    subject = Column(String(255), nullable=True)
    message = Column(Text, nullable=False)
    
    # طرق الإرسال
    email_sent = Column(Boolean, default=False)
    sms_sent = Column(Boolean, default=False)
    push_sent = Column(Boolean, default=False)
    
    # حالة الإرسال
    is_sent = Column(Boolean, default=False)
    sent_at = Column(DateTime(timezone=True), nullable=True)
    error_message = Column(Text, nullable=True)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    scheduled_for = Column(DateTime(timezone=True), nullable=True)

# ==================== نماذج الجمارك والرسوم ====================

class HSCodes(Base):
    """أكواد HS للتصنيف الجمركي"""
    __tablename__ = "hs_codes"
    
    id = Column(Integer, primary_key=True, index=True)
    hs_code = Column(String(10), unique=True, nullable=False, index=True)  # رمز HS
    name_ar = Column(String(255), nullable=False)  # الاسم بالعربية
    name_en = Column(String(255), nullable=False)  # الاسم بالإنجليزية
    
    # معلومات التصنيف
    category = Column(String(100), nullable=True)  # الفئة
    subcategory = Column(String(100), nullable=True)  # الفئة الفرعية
    material_type = Column(String(100), nullable=True)  # نوع المادة
    
    # معدلات الرسوم
    duty_rate = Column(DECIMAL(5,2), default=0)  # معدل الرسوم الجمركية (%)
    vat_rate = Column(DECIMAL(5,2), default=15)  # معدل ضريبة القيمة المضافة (%)
    import_restrictions = Column(Text, nullable=True)  # قيود الاستيراد
    documentation_required = Column(JSON, nullable=True)  # الوثائق المطلوبة
    
    # معلومات إضافية
    origin_country = Column(String(100), nullable=True)  # بلد المنشأ
    description = Column(Text, nullable=True)  # الوصف المفصل
    keywords = Column(JSON, nullable=True)  # كلمات مفتاحية للبحث
    
    # الإعدادات
    is_active = Column(Boolean, default=True)
    is_restricted = Column(Boolean, default=False)  # منتجات مقيدة
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class CustomsCalculation(Base):
    """حسابات الرسوم الجمركية"""
    __tablename__ = "customs_calculations"
    
    id = Column(Integer, primary_key=True, index=True)
    shipment_id = Column(Integer, ForeignKey("shipments.id"), nullable=False)
    
    # تفاصيل الحساب
    hs_code_id = Column(Integer, ForeignKey("hs_codes.id"), nullable=False)
    product_value = Column(DECIMAL(10,2), nullable=False)  # قيمة المنتج
    quantity = Column(Integer, nullable=False)  # الكمية
    currency = Column(String(3), default="USD")  # العملة
    
    # التحويل للعملة المحلية
    exchange_rate = Column(DECIMAL(10,4), default=1)  # سعر الصرف
    product_value_local = Column(DECIMAL(10,2), nullable=False)  # القيمة بالعملة المحلية
    
    # الرسوم المحسوبة
    customs_duty = Column(DECIMAL(10,2), default=0)  # الرسوم الجمركية
    vat_amount = Column(DECIMAL(10,2), default=0)  # ضريبة القيمة المضافة
    service_fees = Column(DECIMAL(10,2), default=0)  # رسوم الخدمات
    total_taxes = Column(DECIMAL(10,2), nullable=False)  # إجمالي الضرائب
    
    # معلومات إضافية
    calculation_method = Column(String(50), default="standard")  # طريقة الحساب
    notes = Column(Text, nullable=True)  # ملاحظات
    
    # حالة المعالجة
    status = Column(String(20), default="pending")  # pending, processed, disputed
    processed_at = Column(DateTime(timezone=True), nullable=True)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    shipment = relationship("Shipment", back_populates="customs_calculations")
    hs_code = relationship("HSCodes")

class CustomsDocument(Base):
    """وثائق الجمارك"""
    __tablename__ = "customs_documents"
    
    id = Column(Integer, primary_key=True, index=True)
    shipment_id = Column(Integer, ForeignKey("shipments.id"), nullable=False)
    
    # معلومات الوثيقة
    document_type = Column(String(50), nullable=False)  # فاتورة تجارية، شهادة منشأ، إلخ
    document_name = Column(String(255), nullable=False)  # اسم الوثيقة
    file_path = Column(String(500), nullable=True)  # مسار الملف
    file_url = Column(String(500), nullable=True)  # رابط الملف
    
    # حالة الوثيقة
    status = Column(String(20), default="pending")  # pending, approved, rejected, missing
    upload_date = Column(DateTime(timezone=True), nullable=True)
    approval_date = Column(DateTime(timezone=True), nullable=True)
    
    # معلومات إضافية
    issue_country = Column(String(100), nullable=True)  # بلد الإصدار
    issue_date = Column(DateTime(timezone=True), nullable=True)
    expiry_date = Column(DateTime(timezone=True), nullable=True)
    
    # معلومات خاصة بالوثيقة
    document_number = Column(String(100), nullable=True)  # رقم الوثيقة
    issuing_authority = Column(String(200), nullable=True)  # السلطة المصدرة
    document_data = Column(JSON, nullable=True)  # بيانات خاصة بالوثيقة
    
    # مراجعة
    reviewer_notes = Column(Text, nullable=True)  # ملاحظات المراجع
    rejection_reason = Column(Text, nullable=True)  # سبب الرفض
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    shipment = relationship("Shipment", back_populates="customs_documents")

class ShippingIntegration(Base):
    """تكامل شركات الشحن الخارجية"""
    __tablename__ = "shipping_integrations"
    
    id = Column(Integer, primary_key=True, index=True)
    carrier_id = Column(Integer, ForeignKey("shipping_carriers.id"), nullable=False)
    
    # نوع التكامل
    integration_type = Column(String(50), nullable=False)  # api, webhook, manual
    api_version = Column(String(20), nullable=True)  # إصدار API
    
    # إعدادات API
    base_url = Column(String(500), nullable=True)  # الرابط الأساسي
    api_key = Column(String(255), nullable=True)  # مفتاح API
    api_secret = Column(String(255), nullable=True)  # سر API
    client_id = Column(String(255), nullable=True)  # معرف العميل
    account_number = Column(String(100), nullable=True)  # رقم الحساب
    
    # إعدادات المتابعة
    enable_webhooks = Column(Boolean, default=False)  # تفعيل webhooks
    webhook_url = Column(String(500), nullable=True)  # رابط webhook
    webhook_secret = Column(String(255), nullable=True)  # سر webhook
    
    # إعدادات التتبع
    tracking_endpoint = Column(String(500), nullable=True)  # endpoint التتبع
    shipping_endpoint = Column(String(500), nullable=True)  # endpoint الشحن
    
    # إعدادات المعالجة
    auto_sync_tracking = Column(Boolean, default=False)  # مزامنة تلقائية للتتبع
    sync_interval_minutes = Column(Integer, default=30)  # فترة المزامنة بالدقائق
    max_retries = Column(Integer, default=3)  # عدد المحاولات القصوى
    
    # حالة التكامل
    is_active = Column(Boolean, default=True)
    last_sync = Column(DateTime(timezone=True), nullable=True)
    sync_status = Column(String(20), default="pending")  # pending, success, error
    
    # إحصائيات
    total_requests = Column(Integer, default=0)
    successful_requests = Column(Integer, default=0)
    failed_requests = Column(Integer, default=0)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    carrier = relationship("ShippingCarrier", back_populates="integrations")

class ShippingAPIRequest(Base):
    """سجل طلبات API لشركات الشحن"""
    __tablename__ = "shipping_api_requests"
    
    id = Column(Integer, primary_key=True, index=True)
    integration_id = Column(Integer, ForeignKey("shipping_integrations.id"), nullable=False)
    shipment_id = Column(Integer, ForeignKey("shipments.id"), nullable=True)
    
    # تفاصيل الطلب
    endpoint = Column(String(500), nullable=False)  # الرابط المطلوب
    method = Column(String(10), nullable=False)  # GET, POST, PUT, DELETE
    request_data = Column(JSON, nullable=True)  # بيانات الطلب
    
    # التوقيتات
    request_time = Column(DateTime(timezone=True), server_default=func.now())
    response_time = Column(DateTime(timezone=True), nullable=True)
    duration_ms = Column(Integer, nullable=True)  # المدة بالملي ثانية
    
    # الاستجابة
    status_code = Column(Integer, nullable=True)  # كود الاستجابة
    response_data = Column(JSON, nullable=True)  # بيانات الاستجابة
    error_message = Column(Text, nullable=True)  # رسالة الخطأ
    
    # حالة المعالجة
    is_successful = Column(Boolean, default=False)
    retry_count = Column(Integer, default=0)
    
    # معلومات إضافية
    request_headers = Column(JSON, nullable=True)  # headers الطلب
    response_headers = Column(JSON, nullable=True)  # headers الاستجابة
    user_agent = Column(String(255), nullable=True)  # معرف المستخدم
    
    # العلاقات
    integration = relationship("ShippingIntegration")
    shipment = relationship("Shipment")

# إضافة العلاقات للشحن
Shipment.customs_calculations = relationship("CustomsCalculation", back_populates="shipment")
Shipment.customs_documents = relationship("CustomsDocument", back_populates="shipment")
ShippingCarrier.integrations = relationship("ShippingIntegration", back_populates="carrier")
