"""
نماذج البيانات الخارجية وتتبع مصادر البيانات
External Data Models and Source Tracking
"""

from datetime import datetime
from typing import Optional, List, Dict, Any, Union
from enum import Enum
from pydantic import BaseModel, Field, validator
import uuid


class DataSourceType(str, Enum):
    """أنواع مصادر البيانات"""
    GOOGLE_SHEETS = "google_sheets"
    EXCEL_FILE = "excel_file"
    CSV_FILE = "csv_file"
    API_ENDPOINT = "api_endpoint"
    DATABASE = "database"


class SyncStatus(str, Enum):
    """حالات المزامنة"""
    PENDING = "pending"
    SYNCING = "syncing"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


class DataQuality(str, Enum):
    """مستويات جودة البيانات"""
    EXCELLENT = "excellent"
    GOOD = "good"
    FAIR = "fair"
    POOR = "poor"
    INVALID = "invalid"


class ExternalDataSource(BaseModel):
    """نموذج مصدر البيانات الخارجي"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str = Field(..., min_length=1, max_length=255)
    source_type: DataSourceType
    connection_config: Dict[str, Any] = Field(default_factory=dict)
    sync_settings: Dict[str, Any] = Field(default_factory=dict)
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    last_sync: Optional[datetime] = None
    sync_frequency: int = Field(default=3600, description="تكرار المزامنة بالثواني")
    
    @validator('connection_config')
    def validate_connection_config(cls, v):
        """التحقق من صحة إعدادات الاتصال"""
        # يمكن إضافة منطق التحقق حسب نوع المصدر
        return v or {}
    
    class Config:
        use_enum_values = True
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }


class SyncLog(BaseModel):
    """نموذج سجل المزامنة"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    source_id: str
    status: SyncStatus
    started_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None
    records_processed: int = 0
    records_failed: int = 0
    error_message: Optional[str] = None
    sync_details: Dict[str, Any] = Field(default_factory=dict)
    
    class Config:
        use_enum_values = True
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }


class DataRecord(BaseModel):
    """نموذج سجل البيانات"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    source_id: str
    raw_data: Dict[str, Any]
    processed_data: Optional[Dict[str, Any]] = None
    data_quality: DataQuality = DataQuality.GOOD
    validation_errors: List[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_processed: bool = False
    metadata: Dict[str, Any] = Field(default_factory=dict)
    
    class Config:
        use_enum_values = True
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }


class DataValidationRule(BaseModel):
    """نموذج قواعد التحقق من صحة البيانات"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    source_id: str
    field_name: str
    rule_type: str  # required, type, range, pattern, custom
    rule_config: Dict[str, Any]
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }


class SyncConfiguration(BaseModel):
    """إعدادات المزامنة"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    source_id: str
    auto_sync: bool = True
    sync_interval: int = Field(default=3600, ge=60)  # الحد الأدنى دقيقة واحدة
    conflict_resolution: str = Field(default="latest")  # latest, manual, skip
    backup_enabled: bool = True
    notification_enabled: bool = False
    error_retry_count: int = Field(default=3, ge=0, le=10)
    batch_size: int = Field(default=1000, ge=1, le=10000)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }


class DataMetrics(BaseModel):
    """مقاييس جودة البيانات"""
    source_id: str
    total_records: int = 0
    valid_records: int = 0
    invalid_records: int = 0
    duplicate_records: int = 0
    missing_fields: int = 0
    quality_score: float = Field(default=0.0, ge=0.0, le=100.0)
    last_updated: datetime = Field(default_factory=datetime.utcnow)
    metrics_details: Dict[str, Any] = Field(default_factory=dict)
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }


class GoogleSheetsConfig(BaseModel):
    """إعدادات Google Sheets"""
    spreadsheet_id: str = Field(..., description="معرف جدول البيانات")
    sheet_name: str = Field(default="Sheet1", description="اسم الورقة")
    range: str = Field(default="A:Z", description="نطاق البيانات")
    headers_row: int = Field(default=1, ge=1, description="صف العناوين")
    data_start_row: int = Field(default=2, ge=2, description="بداية البيانات")
    column_mapping: Dict[str, str] = Field(default_factory=dict, description="تطابق الأعمدة")
    
    @validator('range')
    def validate_range(cls, v):
        """التحقق من صحة النطاق"""
        if not v or ':' not in v:
            raise ValueError("يجب أن يكون النطاق بص format 'A:Z' أو 'A1:Z100'")
        return v.upper()
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }


# نماذج الاستجابة والطلبات
class CreateDataSourceRequest(BaseModel):
    """طلب إنشاء مصدر بيانات جديد"""
    name: str
    source_type: DataSourceType
    connection_config: Dict[str, Any]
    sync_settings: Dict[str, Any] = {}


class SyncRequest(BaseModel):
    """طلب مزامنة البيانات"""
    source_id: str
    force_sync: bool = False
    sync_type: str = Field(default="full")  # full, incremental, manual


class DataSourceResponse(BaseModel):
    """استجابة معلومات مصدر البيانات"""
    source: ExternalDataSource
    sync_config: Optional[SyncConfiguration] = None
    metrics: Optional[DataMetrics] = None
    last_sync_log: Optional[SyncLog] = None


# دوال مساعدة
def create_default_sync_config(source_id: str) -> SyncConfiguration:
    """إنشاء إعدادات مزامنة افتراضية"""
    return SyncConfiguration(source_id=source_id)


def calculate_quality_score(metrics: DataMetrics) -> float:
    """حساب درجة جودة البيانات"""
    if metrics.total_records == 0:
        return 0.0
    
    validity_ratio = metrics.valid_records / metrics.total_records
    completeness_ratio = 1 - (metrics.missing_fields / max(metrics.total_records, 1))
    uniqueness_ratio = 1 - (metrics.duplicate_records / max(metrics.total_records, 1))
    
    # المتوسط المرجح للجودة
    quality_score = (validity_ratio * 0.4 + completeness_ratio * 0.3 + uniqueness_ratio * 0.3) * 100
    return round(quality_score, 2)