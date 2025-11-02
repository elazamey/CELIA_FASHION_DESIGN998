"""
أنماط البيانات (Schemas) لإدارة المخزون
تحدد شكل البيانات المُدخلة والمُخرجة من API
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum

# === حركات المخزون ===

class StockMovementBase(BaseModel):
    """نموذج أساسي لحركة المخزون"""
    product_id: int
    quantity_change: float
    reason: Optional[str] = None
    notes: Optional[str] = None
    batch_number: Optional[str] = None
    location: Optional[str] = None
    movement_date: Optional[datetime] = None

class StockMovementCreate(StockMovementBase):
    """إنشاء حركة مخزون جديدة"""
    reference_type: Optional[str] = None
    reference_id: Optional[int] = None
    reference_number: Optional[str] = None

class StockMovementUpdate(BaseModel):
    """تحديث حركة مخزون"""
    reason: Optional[str] = None
    notes: Optional[str] = None
    location: Optional[str] = None

class StockMovementResponse(StockMovementBase):
    """استجابة حركة المخزون"""
    id: int
    quantity_before: float
    quantity_after: float
    movement_type: str
    reference_type: Optional[str] = None
    reference_id: Optional[int] = None
    reference_number: Optional[str] = None
    user_id: Optional[int] = None
    movement_date: Optional[datetime] = None
    created_at: datetime
    
    # معلومات إضافية
    product_name: Optional[str] = None
    user_name: Optional[str] = None
    product_sku: Optional[str] = None
    
    class Config:
        from_attributes = True

class StockMovementHistory(BaseModel):
    """تاريخ حركة المخزون"""
    product_id: int
    movements: List[StockMovementResponse]
    total_count: int
    page: int
    per_page: int

# === تنبيهات المخزون ===

class StockAlertBase(BaseModel):
    """نموذج أساسي لتنبيه المخزون"""
    product_id: int
    alert_type: str
    title: str
    message: str
    current_stock: Optional[float] = None
    threshold_value: Optional[float] = None
    priority: int = Field(default=1, ge=1, le=4)
    auto_resolve: bool = False
    expires_at: Optional[datetime] = None

class StockAlertCreate(StockAlertBase):
    """إنشاء تنبيه مخزون جديد"""

class StockAlertUpdate(BaseModel):
    """تحديث تنبيه مخزون"""
    status: Optional[str] = None
    notes: Optional[str] = None

class StockAlertResponse(StockAlertBase):
    """استجابة تنبيه المخزون"""
    id: int
    status: str
    email_sent: bool
    notification_sent: bool
    created_by: Optional[int] = None
    acknowledged_by: Optional[int] = None
    created_at: datetime
    acknowledged_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None
    
    # معلومات إضافية
    product_name: Optional[str] = None
    product_sku: Optional[str] = None
    creator_name: Optional[str] = None
    acknowledger_name: Optional[str] = None
    days_since_created: Optional[int] = None
    
    class Config:
        from_attributes = True

class StockAlertList(BaseModel):
    """قائمة التنبيهات"""
    alerts: List[StockAlertResponse]
    total_count: int
    unread_count: int
    critical_count: int

# === جرد المخزون ===

class InventoryCountItemBase(BaseModel):
    """عنصر جرد مخزون أساسي"""
    product_id: int
    expected_quantity: float
    counted_quantity: Optional[float] = None

class InventoryCountItemCreate(InventoryCountItemBase):
    """إنشاء عنصر جرد"""
    notes: Optional[str] = None

class InventoryCountItemUpdate(BaseModel):
    """تحديث عنصر جرد"""
    counted_quantity: Optional[float] = None
    notes: Optional[str] = None

class InventoryCountItemResponse(InventoryCountItemBase):
    """استجابة عنصر جرد"""
    id: int
    system_quantity: Optional[float]
    discrepancy: Optional[float]
    needs_adjustment: bool
    counted_at: Optional[datetime]
    counted_by: Optional[int]
    verified_at: Optional[datetime]
    verified_by: Optional[int]
    notes: Optional[str]
    
    # معلومات إضافية
    product_name: Optional[str] = None
    product_sku: Optional[str] = None
    counter_name: Optional[str] = None
    verifier_name: Optional[str] = None
    status: Optional[str] = None
    
    class Config:
        from_attributes = True

class InventoryCountBase(BaseModel):
    """جرد مخزون أساسي"""
    title: str
    description: Optional[str] = None
    count_type: str = "full"
    location: Optional[str] = None
    planned_date: Optional[datetime] = None

class InventoryCountCreate(InventoryCountBase):
    """إنشاء جرد مخزون جديد"""
    items: List[InventoryCountItemCreate]

class InventoryCountUpdate(BaseModel):
    """تحديث جرد مخزون"""
    title: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None

class InventoryCountResponse(InventoryCountBase):
    """استجابة جرد مخزون"""
    id: int
    count_number: str
    status: str
    started_at: Optional[datetime]
    completed_at: Optional[datetime]
    created_at: datetime
    created_by: int
    supervisor_id: Optional[int]
    total_products: int
    counted_products: int
    products_with_discrepancies: int
    notes: Optional[str]
    
    # معلومات إضافية
    creator_name: Optional[str] = None
    supervisor_name: Optional[str] = None
    progress_percentage: Optional[float] = None
    items: List[InventoryCountItemResponse] = []
    
    class Config:
        from_attributes = True

class InventoryCountList(BaseModel):
    """قائمة جرد المخزون"""
    counts: List[InventoryCountResponse]
    total_count: int

# === مستويات المخزون ===

class StockLevelBase(BaseModel):
    """مستوى مخزون أساسي"""
    min_level: float = 0
    max_level: float = 0
    reorder_point: float = 0
    target_level: float = 0
    enable_low_stock_alert: bool = True
    enable_out_of_stock_alert: bool = True
    enable_overstock_alert: bool = False
    storage_duration_days: Optional[int] = None
    expiry_date: Optional[datetime] = None
    supplier_name: Optional[str] = None
    supplier_sku: Optional[str] = None
    lead_time_days: Optional[int] = None
    auto_reorder_enabled: bool = False
    auto_reorder_quantity: Optional[float] = None

class StockLevelCreate(StockLevelBase):
    """إنشاء مستوى مخزون"""
    product_id: int

class StockLevelUpdate(BaseModel):
    """تحديث مستوى مخزون"""
    min_level: Optional[float] = None
    max_level: Optional[float] = None
    reorder_point: Optional[float] = None
    target_level: Optional[float] = None
    enable_low_stock_alert: Optional[bool] = None
    enable_out_of_stock_alert: Optional[bool] = None
    enable_overstock_alert: Optional[bool] = None
    storage_duration_days: Optional[int] = None
    expiry_date: Optional[datetime] = None
    supplier_name: Optional[str] = None
    supplier_sku: Optional[str] = None
    lead_time_days: Optional[int] = None
    auto_reorder_enabled: Optional[bool] = None
    auto_reorder_quantity: Optional[float] = None

class StockLevelResponse(StockLevelBase):
    """استجابة مستوى مخزون"""
    id: int
    product_id: int
    created_at: datetime
    updated_at: datetime
    
    # معلومات إضافية
    product_name: Optional[str] = None
    product_sku: Optional[str] = None
    current_stock: Optional[float] = None
    stock_status: Optional[str] = None
    days_until_reorder: Optional[int] = None
    
    class Config:
        from_attributes = True

# === توقعات المخزون ===

class InventoryForecastBase(BaseModel):
    """توقع مخزون أساسي"""
    forecast_period: str
    period_start: datetime
    period_end: datetime
    predicted_demand: float
    recommended_stock: float
    confidence_level: float = Field(ge=0, le=100)
    trend_factor: float = 1.0
    seasonal_factor: float = 1.0
    safety_stock: float = 0

class InventoryForecastCreate(InventoryForecastBase):
    """إنشاء توقع مخزون"""
    product_id: int

class InventoryForecastUpdate(BaseModel):
    """تحديث توقع مخزون"""
    predicted_demand: Optional[float] = None
    recommended_stock: Optional[float] = None
    confidence_level: Optional[float] = None
    trend_factor: Optional[float] = None
    seasonal_factor: Optional[float] = None
    safety_stock: Optional[float] = None

class InventoryForecastResponse(InventoryForecastBase):
    """استجابة توقع مخزون"""
    id: int
    product_id: int
    created_at: datetime
    updated_at: datetime
    model_version: Optional[str]
    
    # معلومات إضافية
    product_name: Optional[str] = None
    product_sku: Optional[str] = None
    
    class Config:
        from_attributes = True

class InventoryForecastList(BaseModel):
    """قائمة توقعات المخزون"""
    forecasts: List[InventoryForecastResponse]
    total_count: int

# === المعاملات المالية ===

class StockTransactionBase(BaseModel):
    """معاملة مخزون أساسية"""
    transaction_type: str
    product_id: int
    quantity: float
    unit_cost: Optional[float] = None
    total_cost: Optional[float] = None
    revenue: Optional[float] = None
    reference_type: Optional[str] = None
    reference_id: Optional[int] = None
    transaction_date: datetime
    notes: Optional[str] = None

class StockTransactionCreate(StockTransactionBase):
    """إنشاء معاملة مخزون"""

class StockTransactionResponse(StockTransactionBase):
    """استجابة معاملة مخزون"""
    id: int
    transaction_id: str
    user_id: Optional[int]
    created_at: datetime
    
    # معلومات إضافية
    product_name: Optional[str] = None
    product_sku: Optional[str] = None
    user_name: Optional[str] = None
    
    class Config:
        from_attributes = True

# === إحصائيات المخزون ===

class InventoryStats(BaseModel):
    """إحصائيات المخزون"""
    total_products: int
    low_stock_products: int
    out_of_stock_products: int
    overstock_products: int
    total_value: float
    low_stock_value: float
    total_movements_today: int
    total_movements_week: int
    total_movements_month: int
    pending_counts: int
    active_alerts: int

class InventoryDashboard(BaseModel):
    """لوحة تحكم المخزون"""
    stats: InventoryStats
    recent_movements: List[StockMovementResponse]
    active_alerts: List[StockAlertResponse]
    low_stock_products: List[StockLevelResponse]
    recent_counts: List[InventoryCountResponse]

class InventoryReport(BaseModel):
    """تقرير مخزون"""
    period_start: datetime
    period_end: datetime
    total_movements: int
    total_products_affected: int
    movement_summary: Dict[str, int]  # ملخص الحركات حسب النوع
    value_summary: Dict[str, float]   # ملخص القيم
    alerts_summary: Dict[str, int]    # ملخص التنبيهات

# === عمليات مجمعة ===

class BulkStockUpdate(BaseModel):
    """تحديث مجمع للمخزون"""
    products: List[Dict[str, Any]]  # قائمة المنتجات والتحديثات

class BulkInventoryCount(BaseModel):
    """جرد مجمع"""
    title: str
    location: Optional[str] = None
    products: List[Dict[str, float]]  # product_id: expected_quantity

# === فلاتر وبحث ===

class InventoryFilter(BaseModel):
    """فلاتر المخزون"""
    search: Optional[str] = None
    category_id: Optional[int] = None
    stock_status: Optional[str] = None  # low, out, normal, over
    supplier: Optional[str] = None
    date_from: Optional[datetime] = None
    date_to: Optional[datetime] = None
    has_alerts: Optional[bool] = None
    page: int = 1
    per_page: int = 20
    sort_by: str = "name"
    sort_order: str = "asc"

class InventorySearchResult(BaseModel):
    """نتائج بحث المخزون"""
    products: List[StockLevelResponse]
    total_count: int
    filters_applied: Dict[str, Any]