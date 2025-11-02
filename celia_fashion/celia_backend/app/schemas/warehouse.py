"""
أنماط البيانات (Schemas) لإدارة المستودعات والمناطق
تحدد شكل البيانات المُدخلة والمُخرجة من API
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum

# === المناطق ===

class RegionType(str, Enum):
    """أنواع المناطق"""
    ARABIC = "arabic"
    EUROPEAN = "european"
    AMERICAN = "american"
    ASIAN = "asian"
    AFRICAN = "african"

class RegionBase(BaseModel):
    """نموذج منطقة أساسي"""
    name: str
    name_ar: str
    code: str
    region_type: RegionType
    country: str
    city: str
    timezone: Optional[str] = None
    currency: Optional[str] = None
    language: Optional[str] = "ar"
    date_format: Optional[str] = "DD/MM/YYYY"
    tax_rate: Optional[float] = 0.0
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    business_hours: Optional[Dict[str, str]] = None
    working_days: Optional[str] = "saturday,sunday,monday,tuesday,wednesday,thursday"

class RegionCreate(RegionBase):
    """إنشاء منطقة جديدة"""

class RegionUpdate(BaseModel):
    """تحديث منطقة"""
    name: Optional[str] = None
    name_ar: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    timezone: Optional[str] = None
    currency: Optional[str] = None
    tax_rate: Optional[float] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    business_hours: Optional[Dict[str, str]] = None
    working_days: Optional[str] = None
    is_active: Optional[bool] = None

class RegionResponse(RegionBase):
    """استجابة المنطقة"""
    id: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    warehouses_count: Optional[int] = 0
    
    class Config:
        from_attributes = True

# === المستودعات ===

class WarehouseType(str, Enum):
    """أنواع المستودعات"""
    MAIN = "main"
    BRANCH = "branch"
    DISTRIBUTION = "distribution"
    RETAIL = "retail"
    RETURN = "return"
    SEASONAL = "seasonal"

class WarehouseStatus(str, Enum):
    """حالات المستودع"""
    ACTIVE = "active"
    INACTIVE = "inactive"
    MAINTENANCE = "maintenance"
    CLOSED = "closed"

class WarehouseBase(BaseModel):
    """نموذج مستودع أساسي"""
    name: str
    code: str
    warehouse_type: WarehouseType
    region_id: int
    address: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    location_description: Optional[str] = None
    manager_name: Optional[str] = None
    manager_phone: Optional[str] = None
    manager_email: Optional[str] = None
    total_area: Optional[float] = None
    storage_capacity: Optional[float] = None
    operating_hours: Optional[Dict[str, str]] = None
    shift_schedule: Optional[Dict[str, str]] = None
    special_instructions: Optional[str] = None
    temperature_controlled: Optional[bool] = False
    humidity_controlled: Optional[bool] = False
    security_level: Optional[str] = "standard"
    supports_local_delivery: Optional[bool] = True
    supports_pickup: Optional[bool] = True
    delivery_radius: Optional[float] = None
    opened_date: Optional[datetime] = None

class WarehouseCreate(WarehouseBase):
    """إنشاء مستودع جديد"""

class WarehouseUpdate(BaseModel):
    """تحديث مستودع"""
    name: Optional[str] = None
    status: Optional[WarehouseStatus] = None
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    location_description: Optional[str] = None
    manager_name: Optional[str] = None
    manager_phone: Optional[str] = None
    manager_email: Optional[str] = None
    total_area: Optional[float] = None
    storage_capacity: Optional[float] = None
    current_utilization: Optional[float] = None
    operating_hours: Optional[Dict[str, str]] = None
    shift_schedule: Optional[Dict[str, str]] = None
    special_instructions: Optional[str] = None
    temperature_controlled: Optional[bool] = None
    humidity_controlled: Optional[bool] = None
    security_level: Optional[str] = None
    supports_local_delivery: Optional[bool] = None
    supports_pickup: Optional[bool] = None
    delivery_radius: Optional[float] = None
    is_active: Optional[bool] = None
    opened_date: Optional[datetime] = None

class WarehouseResponse(WarehouseBase):
    """استجابة المستودع"""
    id: int
    status: WarehouseStatus
    current_utilization: float
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    # معلومات إضافية
    region: Optional[Dict[str, Any]] = None
    total_products: Optional[int] = 0
    total_quantity: Optional[float] = 0
    utilization_percentage: Optional[float] = None
    
    class Config:
        from_attributes = True

class WarehouseList(BaseModel):
    """قائمة المستودعات"""
    warehouses: List[WarehouseResponse]
    total_count: int
    regions_count: int

# === مخزون المستودع ===

class WarehouseStockBase(BaseModel):
    """مخزون مستودع أساسي"""
    warehouse_id: int
    product_id: int
    quantity: float
    reserved_quantity: Optional[float] = 0
    available_quantity: Optional[float] = None
    batch_number: Optional[str] = None
    expiry_date: Optional[datetime] = None
    cost_price: Optional[float] = None

class WarehouseStockCreate(WarehouseStockBase):
    """إنشاء مخزون مستودع"""

class WarehouseStockUpdate(BaseModel):
    """تحديث مخزون مستودع"""
    quantity: Optional[float] = None
    reserved_quantity: Optional[float] = None
    batch_number: Optional[str] = None
    expiry_date: Optional[datetime] = None
    cost_price: Optional[float] = None
    is_active: Optional[bool] = None

class WarehouseStockResponse(WarehouseStockBase):
    """استجابة مخزون المستودع"""
    id: int
    available_quantity: float
    last_updated: datetime
    is_active: bool
    
    # معلومات إضافية
    warehouse: Optional[Dict[str, Any]] = None
    product: Optional[Dict[str, Any]] = None
    stock_status: Optional[str] = None
    
    class Config:
        from_attributes = True

class WarehouseStockList(BaseModel):
    """قائمة مخزون المستودع"""
    warehouse: Optional[Dict[str, Any]] = None
    items: List[WarehouseStockResponse]
    total: int
    page: int
    per_page: int
    total_pages: int

# === نقل المخزون ===

class StockTransferStatus(str, Enum):
    """حالات نقل المخزون"""
    PENDING = "pending"
    APPROVED = "approved"
    IN_TRANSIT = "in_transit"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"
    RETURNED = "returned"

class StockTransferItemBase(BaseModel):
    """عنصر نقل مخزون أساسي"""
    product_id: int
    quantity: float
    batch_number: Optional[str] = None
    notes: Optional[str] = None

class StockTransferItemCreate(StockTransferItemBase):
    """إنشاء عنصر نقل مخزون"""
    pass

class StockTransferBase(BaseModel):
    """نقل مخزون أساسي"""
    source_warehouse_id: int
    destination_warehouse_id: int
    items: List[StockTransferItemCreate]
    expected_delivery_date: Optional[datetime] = None
    reason: Optional[str] = None
    notes: Optional[str] = None
    transfer_cost: Optional[float] = 0.0
    insurance_value: Optional[float] = 0.0

class StockTransferCreate(StockTransferBase):
    """إنشاء نقل مخزون"""

class StockTransferResponse(StockTransferBase):
    """استجابة نقل مخزون"""
    id: int
    transfer_number: str
    status: StockTransferStatus
    total_items: int
    total_quantity: float
    total_value: float
    requested_date: datetime
    expected_delivery_date: Optional[datetime] = None
    actual_delivery_date: Optional[datetime] = None
    approved_at: Optional[datetime] = None
    shipped_at: Optional[datetime] = None
    received_at: Optional[datetime] = None
    created_at: datetime
    
    # معلومات إضافية
    source_warehouse: Optional[Dict[str, Any]] = None
    destination_warehouse: Optional[Dict[str, Any]] = None
    requested_by: Optional[Dict[str, Any]] = None
    approved_by: Optional[Dict[str, Any]] = None
    
    class Config:
        from_attributes = True

class StockTransferList(BaseModel):
    """قائمة نقل المخزون"""
    transfers: List[StockTransferResponse]
    total: int
    page: int
    per_page: int
    total_pages: int

# === تنبيهات المستودع ===

class WarehouseAlertBase(BaseModel):
    """تنبيه مستودع أساسي"""
    warehouse_id: int
    product_id: int
    alert_type: str
    title: str
    message: str
    current_quantity: Optional[float] = None
    threshold_quantity: Optional[float] = None
    priority: int = Field(default=1, ge=1, le=4)

class WarehouseAlertCreate(WarehouseAlertBase):
    """إنشاء تنبيه مستودع"""

class WarehouseAlertResponse(WarehouseAlertBase):
    """استجابة تنبيه مستودع"""
    id: int
    status: str
    is_read: bool
    created_at: datetime
    acknowledged_at: Optional[datetime] = None
    
    # معلومات إضافية
    warehouse: Optional[Dict[str, Any]] = None
    product: Optional[Dict[str, Any]] = None
    creator: Optional[Dict[str, Any]] = None
    acknowledger: Optional[Dict[str, Any]] = None
    
    class Config:
        from_attributes = True

class WarehouseAlertList(BaseModel):
    """قائمة تنبيهات المستودع"""
    alerts: List[WarehouseAlertResponse]
    total: int
    page: int
    per_page: int
    total_pages: int

# === إحصائيات وتقارير ===

class WarehouseStats(BaseModel):
    """إحصائيات المستودع"""
    warehouse_id: int
    warehouse_name: str
    total_products: int
    total_quantity: float
    low_stock_products: int
    out_of_stock_products: int
    overstock_products: int
    utilization_percentage: float
    active_alerts: int

class RegionStats(BaseModel):
    """إحصائيات المنطقة"""
    region_id: int
    region_name: str
    region_type: str
    warehouses_count: int
    total_products: int
    total_quantity: float
    active_transfers: int
    active_alerts: int

class InventoryDashboard(BaseModel):
    """لوحة تحكم المخزون المتقدم"""
    summary: Dict[str, int]
    stock_stats: Dict[str, Any]
    regions_stats: List[RegionStats]
    warehouses_stats: List[WarehouseStats]

class StockDistributionRequest(BaseModel):
    """طلب تحسين توزيع المخزون"""
    product_id: int
    target_warehouses: List[int]
    total_quantity: float
    optimization_method: Optional[str] = "demand_based"  # demand_based, equal_distribution

class StockDistributionResponse(BaseModel):
    """استجابة توزيع المخزون"""
    product_id: int
    product_name: str
    total_quantity: float
    distribution: Dict[int, float]
    calculation_method: str

# === فلاتر وبحث ===

class WarehouseFilter(BaseModel):
    """فلاتر المستودع"""
    region_id: Optional[int] = None
    warehouse_type: Optional[WarehouseType] = None
    status: Optional[WarehouseStatus] = None
    country: Optional[str] = None
    city: Optional[str] = None
    search: Optional[str] = None
    has_stock: Optional[bool] = None
    page: int = 1
    per_page: int = 20
    sort_by: str = "name"
    sort_order: str = "asc"

class TransferFilter(BaseModel):
    """فلاتر النقل"""
    status: Optional[StockTransferStatus] = None
    source_warehouse_id: Optional[int] = None
    destination_warehouse_id: Optional[int] = None
    date_from: Optional[datetime] = None
    date_to: Optional[datetime] = None
    requested_by: Optional[int] = None
    page: int = 1
    per_page: int = 20
    sort_by: str = "created_at"
    sort_order: str = "desc"

class AlertFilter(BaseModel):
    """فلاتر التنبيهات"""
    priority: Optional[int] = None
    alert_type: Optional[str] = None
    warehouse_id: Optional[int] = None
    region_id: Optional[int] = None
    status: Optional[str] = None
    is_read: Optional[bool] = None
    page: int = 1
    per_page: int = 20
    sort_by: str = "priority"
    sort_order: str = "desc"

# === تقارير متقدمة ===

class InventoryMovementReport(BaseModel):
    """تقرير حركة المخزون"""
    warehouse_id: Optional[int] = None
    region_id: Optional[int] = None
    product_id: Optional[int] = None
    movement_type: Optional[str] = None
    date_from: datetime
    date_to: datetime
    group_by: str = "day"  # day, week, month, product, warehouse

class InventoryMovementReportResponse(BaseModel):
    """استجابة تقرير حركة المخزون"""
    period_start: datetime
    period_end: datetime
    total_movements: int
    total_quantity_changed: float
    movements_by_type: Dict[str, int]
    movements_by_warehouse: Dict[str, int]
    movements_by_product: Dict[str, int]
    daily_movements: List[Dict[str, Any]]

class StockForecastReport(BaseModel):
    """تقرير توقعات المخزون"""
    warehouse_id: Optional[int] = None
    region_id: Optional[int] = None
    forecast_days: int = 30
    include_forecasts: bool = True

class StockForecastReportResponse(BaseModel):
    """استجابة تقرير توقعات المخزون"""
    forecast_period: int
    generated_at: datetime
    forecasts: List[Dict[str, Any]]
    summary: Dict[str, Any]
