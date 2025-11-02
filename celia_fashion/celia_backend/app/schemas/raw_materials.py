"""
أنماط البيانات (Schemas) لإدارة الخامات
تحدد شكل البيانات المُدخلة والمُخرجة من API للخامات والإنتاج المخصص
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum

# === الخامات الأساسية ===

class MaterialCategory(str, Enum):
    """فئات الخامات"""
    FABRICS = "fabrics"
    TRIMS = "trims"
    THREADS = "threads"
    ACCESSORIES = "accessories"
    PACKAGING = "packaging"
    CHEMICALS = "chemicals"
    HARDWARE = "hardware"
    DESIGN_MATERIALS = "design_materials"
    PACKING_MATERIALS = "packing_materials"
    YARNS = "yarns"

class MaterialUnit(str, Enum):
    """وحدات القياس للخامات"""
    METERS = "meters"
    YARDS = "yards"
    SQUARE_METERS = "sq_meters"
    SQUARE_YARDS = "sq_yards"
    KILOGRAMS = "kilograms"
    GRAMS = "grams"
    POUNDS = "pounds"
    OUNCES = "ounces"
    PIECES = "pieces"
    ROLLS = "rolls"
    BOXES = "boxes"
    BAGS = "bags"

class StorageCondition(str, Enum):
    """شروط التخزين"""
    ROOM_TEMP = "room_temp"
    COOL_DRY = "cool_dry"
    REFRIGERATED = "refrigerated"
    FROZEN = "frozen"
    HUMIDITY_CONTROLED = "humidity_controlled"
    VENTILATED = "ventilated"
    DARK = "dark"
    SPECIALIZED = "specialized"

class RawMaterialBase(BaseModel):
    """نموذج أساسي للخامات"""
    name: str
    name_ar: str
    code: str
    category: MaterialCategory
    subcategory: Optional[str] = None
    
    # الواصفات التقنية
    composition: Optional[str] = None
    weight: Optional[float] = None
    thickness: Optional[float] = None
    width: Optional[float] = None
    length: Optional[float] = None
    
    # الوحدات والقيم
    standard_unit: MaterialUnit
    conversion_factor: float = 1.0
    
    # معلومات الجودة
    quality_grade: Optional[str] = None
    color: Optional[str] = None
    pattern: Optional[str] = None
    finish: Optional[str] = None
    
    # معلومات المزود
    primary_supplier: Optional[str] = None
    supplier_code: Optional[str] = None
    last_purchase_price: Optional[float] = None
    average_lead_time_days: Optional[int] = None
    
    # شروط التخزين
    storage_condition: Optional[StorageCondition] = None
    min_temp: Optional[float] = None
    max_temp: Optional[float] = None
    min_humidity: Optional[float] = None
    max_humidity: Optional[float] = None
    
    # معلومات انتهاء الصلاحية
    has_expiry_date: bool = False
    shelf_life_days: Optional[int] = None
    expiration_tracking: bool = True
    
    # معلومات السلامة
    safety_notes: Optional[str] = None
    handling_instructions: Optional[str] = None
    flammable: bool = False
    toxic: bool = False
    
    # صور ومرفقات
    images: Optional[List[str]] = None
    specifications: Optional[Dict[str, Any]] = None

class RawMaterialCreate(RawMaterialBase):
    """إنشاء خامة جديدة"""
    pass

class RawMaterialUpdate(BaseModel):
    """تحديث خامة"""
    name: Optional[str] = None
    name_ar: Optional[str] = None
    category: Optional[MaterialCategory] = None
    subcategory: Optional[str] = None
    
    # الواصفات التقنية
    composition: Optional[str] = None
    weight: Optional[float] = None
    thickness: Optional[float] = None
    width: Optional[float] = None
    length: Optional[float] = None
    
    # معلومات الجودة
    quality_grade: Optional[str] = None
    color: Optional[str] = None
    pattern: Optional[str] = None
    finish: Optional[str] = None
    
    # معلومات المزود
    primary_supplier: Optional[str] = None
    supplier_code: Optional[str] = None
    last_purchase_price: Optional[float] = None
    average_lead_time_days: Optional[int] = None
    
    # شروط التخزين
    storage_condition: Optional[StorageCondition] = None
    min_temp: Optional[float] = None
    max_temp: Optional[float] = None
    min_humidity: Optional[float] = None
    max_humidity: Optional[float] = None
    
    # معلومات انتهاء الصلاحية
    has_expiry_date: Optional[bool] = None
    shelf_life_days: Optional[int] = None
    expiration_tracking: Optional[bool] = None
    
    # معلومات السلامة
    safety_notes: Optional[str] = None
    handling_instructions: Optional[str] = None
    flammable: Optional[bool] = None
    toxic: Optional[bool] = None
    
    # صور ومرفقات
    images: Optional[List[str]] = None
    specifications: Optional[Dict[str, Any]] = None
    
    # حالة المادة
    is_active: Optional[bool] = None
    is_discontinued: Optional[bool] = None
    replacement_material_id: Optional[int] = None

class RawMaterialResponse(RawMaterialBase):
    """استجابة الخامات"""
    id: int
    is_active: bool
    is_discontinued: bool
    replacement_material_id: Optional[int] = None
    created_at: datetime
    updated_at: datetime
    
    # معلومات إضافية
    current_stock: Optional[float] = None
    warehouse_count: Optional[int] = None
    
    class Config:
        from_attributes = True

# === مخزون الخامات ===

class RawMaterialStockBase(BaseModel):
    """نموذج أساسي لمخزون الخامات"""
    warehouse_id: int
    material_id: int
    quantity: float
    reserved_quantity: float = 0.0
    available_quantity: float = 0.0
    
    # معلومات الجودة والشراء
    batch_number: Optional[str] = None
    purchase_order_number: Optional[str] = None
    supplier_batch: Optional[str] = None
    
    # التكاليف
    cost_per_unit: Optional[float] = None
    total_value: Optional[float] = None
    
    # تواريخ
    received_date: datetime
    expiry_date: Optional[datetime] = None
    last_used_date: Optional[datetime] = None
    
    # معلومات الجودة
    quality_check_passed: bool = True
    quality_inspection_date: Optional[datetime] = None
    quality_notes: Optional[str] = None

class RawMaterialStockCreate(RawMaterialStockBase):
    """إنشاء مخزون خامة"""
    pass

class RawMaterialStockUpdate(BaseModel):
    """تحديث مخزون خامة"""
    quantity: Optional[float] = None
    reserved_quantity: Optional[float] = None
    available_quantity: Optional[float] = None
    
    # معلومات الجودة
    quality_check_passed: Optional[bool] = None
    quality_inspection_date: Optional[datetime] = None
    quality_notes: Optional[str] = None
    
    # ملاحظات
    notes: Optional[str] = None
    
    # حالة
    is_active: Optional[bool] = None

class RawMaterialStockResponse(RawMaterialStockBase):
    """استجابة مخزون الخامات"""
    id: int
    last_updated: datetime
    is_active: bool
    
    # معلومات إضافية
    warehouse: Optional[Dict[str, Any]] = None
    material: Optional[Dict[str, Any]] = None
    inspector: Optional[Dict[str, Any]] = None
    days_until_expiry: Optional[int] = None
    stock_status: str = "normal"  # normal, low, expired, expiring_soon
    
    class Config:
        from_attributes = True

# === حركة الخامات ===

class RawMaterialMovementBase(BaseModel):
    """نموذج أساسي لحركة الخامات"""
    material_id: int
    movement_type: str
    quantity_change: float
    quantity_before: float
    quantity_after: float
    
    # معلومات الإنتاج
    production_order_id: Optional[int] = None
    operation_step_id: Optional[int] = None
    
    # معلومات المرجع
    reference_type: Optional[str] = None
    reference_id: Optional[int] = None
    reference_number: Optional[str] = None
    
    # تفاصيل إضافية
    batch_number: Optional[str] = None
    reason: Optional[str] = None
    notes: Optional[str] = None
    unit_used: Optional[MaterialUnit] = None
    movement_date: Optional[datetime] = None

class RawMaterialMovementCreate(RawMaterialMovementBase):
    """إنشاء حركة خامة"""
    warehouse_id: Optional[int] = None

class RawMaterialMovementResponse(RawMaterialMovementBase):
    """استجابة حركة الخامات"""
    id: int
    warehouse_id: Optional[int] = None
    user_id: Optional[int] = None
    created_at: datetime
    
    # معلومات إضافية
    warehouse: Optional[Dict[str, Any]] = None
    material: Optional[Dict[str, Any]] = None
    user: Optional[Dict[str, Any]] = None
    production_order: Optional[Dict[str, Any]] = None
    
    class Config:
        from_attributes = True

# === أوامر الإنتاج المخصص ===

class ProductionOrderBase(BaseModel):
    """نموذج أساسي لأوامر الإنتاج"""
    customer_name: str
    customer_phone: str
    customer_email: Optional[str] = None
    
    # تفاصيل المنتج
    product_name: str
    product_description: Optional[str] = None
    product_category: Optional[str] = None
    
    # التصميم والمواصفات
    design_file_url: Optional[str] = None
    color_preference: Optional[str] = None
    size_specifications: Optional[Dict[str, Any]] = None
    special_instructions: Optional[str] = None
    
    # الكمية والتسليم
    quantity: int = 1
    unit_price: float
    total_price: float
    currency: str = "SAR"
    
    # معلومات إضافية
    admin_notes: Optional[str] = None
    customer_notes: Optional[str] = None

class ProductionOrderCreate(ProductionOrderBase):
    """إنشاء أمر إنتاج جديد"""
    pass

class ProductionOrderUpdate(BaseModel):
    """تحديث أمر إنتاج"""
    customer_name: Optional[str] = None
    customer_phone: Optional[str] = None
    customer_email: Optional[str] = None
    
    # تفاصيل المنتج
    product_name: Optional[str] = None
    product_description: Optional[str] = None
    product_category: Optional[str] = None
    
    # التصميم والمواصفات
    design_file_url: Optional[str] = None
    color_preference: Optional[str] = None
    size_specifications: Optional[Dict[str, Any]] = None
    special_instructions: Optional[str] = None
    
    # الكمية والتسليم
    quantity: Optional[int] = None
    unit_price: Optional[float] = None
    total_price: Optional[float] = None
    currency: Optional[str] = None
    
    # حالة الإنتاج
    status: Optional[str] = None
    
    # التواريخ
    start_date: Optional[datetime] = None
    estimated_completion_date: Optional[datetime] = None
    actual_completion_date: Optional[datetime] = None
    delivery_date: Optional[datetime] = None
    
    # معلومات المستخدم
    assigned_to: Optional[int] = None
    
    # ملاحظات
    admin_notes: Optional[str] = None
    customer_notes: Optional[str] = None

class ProductionOrderResponse(ProductionOrderBase):
    """استجابة أوامر الإنتاج"""
    id: int
    order_number: str
    status: str
    
    # التواريخ
    order_date: datetime
    start_date: Optional[datetime] = None
    estimated_completion_date: Optional[datetime] = None
    actual_completion_date: Optional[datetime] = None
    delivery_date: Optional[datetime] = None
    
    # معلومات المستخدم
    created_by: int
    assigned_to: Optional[int] = None
    created_at: datetime
    updated_at: datetime
    
    # معلومات إضافية
    creator: Optional[Dict[str, Any]] = None
    assignee: Optional[Dict[str, Any]] = None
    materials: Optional[List[Dict[str, Any]]] = None
    total_materials_cost: Optional[float] = None
    profit_margin: Optional[float] = None
    
    class Config:
        from_attributes = True

# === مواد أوامر الإنتاج ===

class ProductionOrderMaterialBase(BaseModel):
    """نموذج أساسي لمواد أوامر الإنتاج"""
    material_id: int
    quantity_required: float
    quantity_used: Optional[float] = None
    quantity_wasted: float = 0.0
    
    # معلومات الجودة
    quality_grade: Optional[str] = None
    color_match: Optional[bool] = None
    texture_match: Optional[bool] = None
    
    # ملاحظات
    notes: Optional[str] = None
    quality_notes: Optional[str] = None

class ProductionOrderMaterialCreate(ProductionOrderMaterialBase):
    """إنشاء مادة أمر إنتاج"""
    pass

class ProductionOrderMaterialUpdate(BaseModel):
    """تحديث مادة أمر إنتاج"""
    quantity_required: Optional[float] = None
    quantity_used: Optional[float] = None
    quantity_wasted: Optional[float] = None
    
    # معلومات الجودة
    quality_grade: Optional[str] = None
    color_match: Optional[bool] = None
    texture_match: Optional[bool] = None
    
    # ملاحظات
    notes: Optional[str] = None
    quality_notes: Optional[str] = None

class ProductionOrderMaterialResponse(ProductionOrderMaterialBase):
    """استجابة مواد أوامر الإنتاج"""
    id: int
    order_id: int
    added_at: Optional[datetime] = None
    used_at: Optional[datetime] = None
    
    # معلومات إضافية
    material: Optional[Dict[str, Any]] = None
    usage_percentage: Optional[float] = None
    wastage_percentage: Optional[float] = None
    
    class Config:
        from_attributes = True

# === وصفات المواد ===

class MaterialRecipeBase(BaseModel):
    """نموذج أساسي لوصفات المواد"""
    name: str
    name_ar: str
    product_type: str
    category: Optional[str] = None
    
    # إعدادات الإنتاج
    production_scale: float = 1.0
    unit_size: Optional[str] = None
    
    # ملاحظات
    notes: Optional[str] = None

class MaterialRecipeCreate(MaterialRecipeBase):
    """إنشاء وصفة مواد جديدة"""
    pass

class MaterialRecipeUpdate(BaseModel):
    """تحديث وصفة مواد"""
    name: Optional[str] = None
    name_ar: Optional[str] = None
    product_type: Optional[str] = None
    category: Optional[str] = None
    
    # إعدادات الإنتاج
    production_scale: Optional[float] = None
    unit_size: Optional[str] = None
    
    # حالة الوصفة
    is_active: Optional[bool] = None
    is_verified: Optional[bool] = None
    
    # معلومات التحقق
    verified_by: Optional[int] = None
    
    # ملاحظات
    notes: Optional[str] = None

class MaterialRecipeResponse(MaterialRecipeBase):
    """استجابة وصفات المواد"""
    id: int
    is_active: bool
    is_verified: bool
    verified_by: Optional[int] = None
    verified_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    
    # معلومات إضافية
    verifier: Optional[Dict[str, Any]] = None
    materials: Optional[List[Dict[str, Any]]] = None
    total_estimated_cost: Optional[float] = None
    
    class Config:
        from_attributes = True

class RecipeMaterialBase(BaseModel):
    """نموذج أساسي لمواد الوصفة"""
    material_id: int
    quantity: float
    percentage: Optional[float] = None
    unit: MaterialUnit
    
    # معلومات الاستخدام
    usage_type: Optional[str] = None
    
    # الترتيب والأولوية
    step_order: Optional[int] = None
    priority: int = 1
    
    # ملاحظات
    notes: Optional[str] = None
    substitution_allowed: bool = False

class RecipeMaterialCreate(RecipeMaterialBase):
    """إنشاء مادة وصفة"""
    pass

class RecipeMaterialUpdate(BaseModel):
    """تحديث مادة وصفة"""
    material_id: Optional[int] = None
    quantity: Optional[float] = None
    percentage: Optional[float] = None
    unit: Optional[MaterialUnit] = None
    
    # معلومات الاستخدام
    usage_type: Optional[str] = None
    
    # الترتيب والأولوية
    step_order: Optional[int] = None
    priority: Optional[int] = None
    
    # ملاحظات
    notes: Optional[str] = None
    substitution_allowed: Optional[bool] = None

class RecipeMaterialResponse(RecipeMaterialBase):
    """استجابة مواد الوصفة"""
    id: int
    recipe_id: int
    added_at: Optional[datetime] = None
    used_at: Optional[datetime] = None
    
    # معلومات إضافية
    material: Optional[Dict[str, Any]] = None
    cost_per_unit: Optional[float] = None
    total_cost: Optional[float] = None
    
    class Config:
        from_attributes = True

# === فلاتر وبحث ===

class RawMaterialFilter(BaseModel):
    """فلاتر البحث في الخامات"""
    category: Optional[MaterialCategory] = None
    subcategory: Optional[str] = None
    quality_grade: Optional[str] = None
    color: Optional[str] = None
    primary_supplier: Optional[str] = None
    storage_condition: Optional[StorageCondition] = None
    has_expiry_date: Optional[bool] = None
    is_active: Optional[bool] = True
    is_discontinued: Optional[bool] = False
    price_min: Optional[float] = None
    price_max: Optional[float] = None

class ProductionOrderFilter(BaseModel):
    """فلاتر البحث في أوامر الإنتاج"""
    status: Optional[str] = None
    customer_name: Optional[str] = None
    product_category: Optional[str] = None
    created_by: Optional[int] = None
    assigned_to: Optional[int] = None
    date_from: Optional[datetime] = None
    date_to: Optional[datetime] = None
    min_total_price: Optional[float] = None
    max_total_price: Optional[float] = None

class RawMaterialStockFilter(BaseModel):
    """فلاتر البحث في مخزون الخامات"""
    warehouse_id: Optional[int] = None
    material_id: Optional[int] = None
    stock_status: Optional[str] = None  # normal, low, expired, expiring_soon
    quality_check_passed: Optional[bool] = None
    has_expiry_date: Optional[bool] = None
    expiry_from: Optional[datetime] = None
    expiry_to: Optional[datetime] = None

# === تحليلات وتقارير ===

class MaterialAnalytics(BaseModel):
    """تحليلات الخامات"""
    total_materials: int
    total_categories: int
    low_stock_materials: int
    expired_materials: int
    expiring_soon_materials: int
    total_stock_value: float
    average_lead_time: float
    top_suppliers: List[Dict[str, Any]]
    category_distribution: List[Dict[str, Any]]

class ProductionAnalytics(BaseModel):
    """تحليلات الإنتاج"""
    total_orders: int
    pending_orders: int
    in_production_orders: int
    completed_orders: int
    cancelled_orders: int
    total_revenue: float
    average_completion_time: float
    material_utilization: float
    common_products: List[Dict[str, Any]]
    monthly_trend: List[Dict[str, Any]]

class StockMovementAnalytics(BaseModel):
    """تحليلات حركة المخزون"""
    total_movements: int
    purchase_movements: int
    usage_movements: int
    transfer_movements: int
    adjustment_movements: int
    total_quantity_in: float
    total_quantity_out: float
    most_used_materials: List[Dict[str, Any]]
    daily_trend: List[Dict[str, Any]]