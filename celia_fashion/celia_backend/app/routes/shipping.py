"""
مسارات إدارة الشحن والجمارك - متطلبات شركة CELIA FASHION
تتضمن: APIs للشحن، حساب التكلفة، إدارة التتبع، الجمارك والرسوم
"""

from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, Query, Path
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from datetime import datetime

from ..database import get_db
from ..services.shipping_service import ShippingService
from ..schemas.shipping import (
    # شركات الشحن
    ShippingCarrierCreate, ShippingCarrierUpdate, ShippingCarrier,
    ShippingZoneCreate, ShippingZoneUpdate, ShippingZone,
    
    # الشحنات
    ShipmentCreate, ShipmentUpdate, Shipment, ShipmentStatusUpdate,
    ShipmentItemCreate,
    
    # التتبع
    TrackingEventCreate, TrackingInfo, BulkTrackingRequest, BulkTrackingResponse,
    
    # أسعار الشحن
    ShippingCalculationRequest, ShippingRateResponse,
    
    # الجمارك
    CustomsCalculationRequest, CustomsCalculationResponse,
    TariffInfoRequest, TariffInfoResponse,
    ImportValidationRequest, ImportValidationResponse,
    ClearanceEstimateRequest, ClearanceEstimateResponse,
    HSCodeCreate, HSCodeUpdate, HSCode,
    CustomsDocumentCreate, CustomsDocumentUpdate, CustomsDocument,
    ShippingIntegrationCreate, ShippingIntegrationUpdate, ShippingIntegration,
    
    # المخططات الأساسية
    AddressInfo
)

from ..middleware.admin_auth import get_current_admin_user
from ..middleware.security import check_permissions

router = APIRouter(prefix="/shipping", tags=["Shipping & Customs"])

def get_shipping_service(db: Session = Depends(get_db)) -> ShippingService:
    """إنشاء خدمة الشحن"""
    return ShippingService(db)

# ==================== APIs شركات الشحن ====================

@router.post("/carriers", response_model=ShippingCarrier, summary="إنشاء شركة شحن جديدة")
async def create_carrier(
    carrier_data: ShippingCarrierCreate,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """
    إنشاء شركة شحن جديدة مع:
    - معلومات الشركة وAPI
    - أنواع الخدمات المتاحة  
    - الإعدادات والأسعار
    """
    try:
        check_permissions(current_user, ["shipping_manage"])
        return shipping_service.create_carrier(carrier_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/carriers", response_model=List[ShippingCarrier], summary="الحصول على قائمة شركات الشحن")
async def get_carriers(
    active_only: bool = Query(True, description="عرض الشركات النشطة فقط"),
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """الحصول على قائمة شركات الشحن مع إعداداتها"""
    check_permissions(current_user, ["shipping_view"])
    return shipping_service.get_carriers(active_only=active_only)

@router.get("/carriers/{carrier_id}", response_model=ShippingCarrier, summary="الحصول على شركة شحن")
async def get_carrier(
    carrier_id: int = Path(..., description="معرف شركة الشحن"),
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """الحصول على تفاصيل شركة شحن معينة"""
    check_permissions(current_user, ["shipping_view"])
    carrier = shipping_service.get_carrier(carrier_id)
    if not carrier:
        raise HTTPException(status_code=404, detail="شركة الشحن غير موجودة")
    return carrier

@router.put("/carriers/{carrier_id}", response_model=ShippingCarrier, summary="تحديث شركة شحن")
async def update_carrier(
    carrier_id: int,
    carrier_data: ShippingCarrierUpdate,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """تحديث بيانات شركة شحن"""
    try:
        check_permissions(current_user, ["shipping_manage"])
        return shipping_service.update_carrier(carrier_id, carrier_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/carriers/{carrier_id}", summary="حذف شركة شحن")
async def delete_carrier(
    carrier_id: int,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """حذف شركة شحن (لا يمكن حذفها إذا كانت مرتبطة بشحنات)"""
    try:
        check_permissions(current_user, ["shipping_manage"])
        success = shipping_service.delete_carrier(carrier_id)
        if success:
            return {"message": "تم حذف شركة الشحن بنجاح"}
        raise HTTPException(status_code=400, detail="فشل في حذف شركة الشحن")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ==================== APIs مناطق الشحن ====================

@router.post("/zones", response_model=ShippingZone, summary="إنشاء منطقة شحن جديدة")
async def create_zone(
    zone_data: ShippingZoneCreate,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """إنشاء منطقة شحن جديدة مع الدول والأسعار"""
    try:
        check_permissions(current_user, ["shipping_manage"])
        return shipping_service.create_zone(zone_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/zones", response_model=List[ShippingZone], summary="الحصول على مناطق الشحن")
async def get_zones(
    carrier_id: Optional[int] = Query(None, description="تصفية حسب شركة الشحن"),
    active_only: bool = Query(True, description="عرض المناطق النشطة فقط"),
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """الحصول على مناطق الشحن مع التصفية"""
    check_permissions(current_user, ["shipping_view"])
    return shipping_service.get_zones(carrier_id=carrier_id, active_only=active_only)

# ==================== APIs حساب أسعار الشحن ====================

@router.post("/calculate-rates", response_model=List[ShippingRateResponse], summary="حساب أسعار الشحن")
async def calculate_shipping_rates(
    calculation_request: ShippingCalculationRequest,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """
    حساب أسعار الشحن من وإلى مواقع مختلفة مع:
    - مقارنة أسعار الشركات المختلفة
    - حساب الوزن والأبعاد
    - تقدير أوقات التوصيل
    """
    check_permissions(current_user, ["shipping_manage"])
    try:
        return shipping_service.calculate_shipping_rates(calculation_request)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ==================== APIs إدارة الشحنات ====================

@router.post("/shipments", response_model=Shipment, summary="إنشاء شحنة جديدة")
async def create_shipment(
    order_id: int,
    carrier_id: int,
    sender_info: AddressInfo,
    recipient_info: AddressInfo,
    items: List[ShipmentItemCreate],
    notes: Optional[str] = None,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """إنشاء شحنة جديدة من طلب موجود"""
    try:
        check_permissions(current_user, ["shipping_manage"])
        return shipping_service.create_shipment(
            order_id, carrier_id, sender_info, recipient_info, items, notes
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/shipments", response_model=List[Shipment], summary="الحصول على قائمة الشحنات")
async def get_shipments(
    order_id: Optional[int] = Query(None, description="تصفية حسب الطلب"),
    status: Optional[str] = Query(None, description="تصفية حسب الحالة"),
    carrier_id: Optional[int] = Query(None, description="تصفية حسب شركة الشحن"),
    limit: int = Query(100, description="عدد النتائج الأقصى"),
    offset: int = Query(0, description="البداية"),
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """الحصول على قائمة الشحنات مع التصفية والترقيم"""
    check_permissions(current_user, ["shipping_view"])
    return shipping_service.get_shipments(
        order_id=order_id,
        status=status,
        carrier_id=carrier_id,
        limit=limit,
        offset=offset
    )

@router.get("/shipments/{shipment_id}", response_model=Shipment, summary="الحصول على شحنة")
async def get_shipment(
    shipment_id: int,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """الحصول على تفاصيل شحنة معينة"""
    check_permissions(current_user, ["shipping_view"])
    shipment = shipping_service.get_shipment(shipment_id)
    if not shipment:
        raise HTTPException(status_code=404, detail="الشحنة غير موجودة")
    return shipment

@router.put("/shipments/{shipment_id}/status", response_model=Shipment, summary="تحديث حالة الشحنة")
async def update_shipment_status(
    shipment_id: int,
    status_update: ShipmentStatusUpdate,
    background_tasks: BackgroundTasks,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """تحديث حالة الشحنة مع إنشاء حدث تتبع"""
    try:
        check_permissions(current_user, ["shipping_manage"])
        shipment = shipping_service.update_shipment_status(shipment_id, status_update)
        
        # إضافة مهمة خلفية لإرسال إشعارات إذا لزم الأمر
        background_tasks.add_task(
            send_shipment_notification,
            shipment, status_update.status.value
        )
        
        return shipment
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/shipments/track/{tracking_number}", response_model=TrackingInfo, summary="تتبع شحنة")
async def track_shipment(
    tracking_number: str,
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """تتبع شحنة برقم التتبع (متاح للعميل)"""
    tracking_info = shipping_service.get_tracking_info_for_customer(tracking_number)
    if not tracking_info:
        raise HTTPException(status_code=404, detail="لم يتم العثور على الشحنة")
    return tracking_info

@router.post("/shipments/bulk-track", response_model=BulkTrackingResponse, summary="تتبع متعدد الشحنات")
async def bulk_track_shipments(
    request: BulkTrackingRequest,
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """تتبع عدة شحنات برقم التتبع"""
    return shipping_service.bulk_tracking_lookup(request)

# ==================== APIs الجمارك ====================

@router.post("/customs/calculate", response_model=CustomsCalculationResponse, summary="حساب الرسوم الجمركية")
async def calculate_customs_taxes(
    request: CustomsCalculationRequest,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """
    حساب الرسوم الجمركية والضرائب مع:
    - حساب الرسوم حسب أكواد HS
    - حساب ضريبة القيمة المضافة
    - رسوم الخدمات والمناولة
    """
    check_permissions(current_user, ["shipping_manage"])
    try:
        return shipping_service.calculate_customs_taxes(request)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/customs/tariff-info", response_model=Optional[TariffInfoResponse], summary="معلومات التعريفة الجمركية")
async def get_tariff_info(
    request: TariffInfoRequest,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """الحصول على معلومات التعريفة الجمركية لرمز HS"""
    check_permissions(current_user, ["shipping_view"])
    return shipping_service.get_tariff_info(request)

@router.post("/customs/validate-import", response_model=ImportValidationResponse, summary="التحقق من متطلبات الاستيراد")
async def validate_import_requirements(
    request: ImportValidationRequest,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """التحقق من متطلبات الاستيراد والقيود"""
    check_permissions(current_user, ["shipping_view"])
    return shipping_service.validate_import_requirements(request)

@router.post("/customs/clearance-estimate", response_model=ClearanceEstimateResponse, summary="تقدير وقت التخليص")
async def estimate_clearance_time(
    request: ClearanceEstimateRequest,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """تقدير وقت التخليص الجمركي"""
    check_permissions(current_user, ["shipping_view"])
    return shipping_service.estimate_clearance_time(request)

# ==================== APIs أكواد HS ====================

@router.post("/customs/hs-codes", response_model=HSCode, summary="إنشاء رمز HS جديد")
async def create_hs_code(
    hs_data: HSCodeCreate,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """إنشاء رمز تصنيف جمركي جديد"""
    try:
        check_permissions(current_user, ["shipping_manage"])
        return shipping_service.create_hs_code(hs_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/customs/hs-codes", response_model=List[HSCode], summary="البحث في أكواد HS")
async def search_hs_codes(
    search_term: Optional[str] = Query(None, description="مصطلح البحث"),
    category: Optional[str] = Query(None, description="تصفية حسب الفئة"),
    limit: int = Query(50, description="عدد النتائج الأقصى"),
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """البحث في أكواد HS مع التصفية"""
    check_permissions(current_user, ["shipping_view"])
    return shipping_service.search_hs_codes(
        search_term=search_term,
        category=category,
        limit=limit
    )

# ==================== APIs الوثائق الجمركية ====================

@router.post("/customs/documents", response_model=CustomsDocument, summary="إنشاء وثيقة جمركية")
async def create_customs_document(
    shipment_id: int,
    doc_data: CustomsDocumentCreate,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """إنشاء وثيقة جمركية جديدة (فاتورة، شهادة منشأ، إلخ)"""
    try:
        check_permissions(current_user, ["shipping_manage"])
        return shipping_service.create_customs_document(shipment_id, doc_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/customs/documents/{shipment_id}", response_model=List[CustomsDocument], summary="وثائق الشحنة")
async def get_customs_documents(
    shipment_id: int,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """الحصول على وثائق شحن معينة"""
    check_permissions(current_user, ["shipping_view"])
    return shipping_service.get_customs_documents(shipment_id)

@router.put("/customs/documents/{doc_id}", response_model=CustomsDocument, summary="تحديث وثيقة جمركية")
async def update_customs_document(
    doc_id: int,
    doc_data: CustomsDocumentUpdate,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """تحديث وثيقة جمركية"""
    try:
        check_permissions(current_user, ["shipping_manage"])
        return shipping_service.update_customs_document(doc_id, doc_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ==================== APIs تكاملات شركات الشحن ====================

@router.post("/integrations", response_model=ShippingIntegration, summary="إنشاء تكامل مع شركة شحن")
async def create_shipping_integration(
    carrier_id: int,
    integration_data: ShippingIntegrationCreate,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """إنشاء تكامل مع API شركة شحن خارجية"""
    try:
        check_permissions(current_user, ["shipping_manage"])
        return shipping_service.create_shipping_integration(carrier_id, integration_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/integrations/{carrier_id}", response_model=List[ShippingIntegration], summary="تكاملات شركة شحن")
async def get_carrier_integrations(
    carrier_id: int,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """الحصول على تكاملات شركة شحن معينة"""
    check_permissions(current_user, ["shipping_view"])
    return shipping_service.get_carrier_integrations(carrier_id)

@router.post("/integrations/{carrier_id}/sync-tracking", summary="مزامنة التتبع مع شركة شحن")
async def sync_carrier_tracking(
    carrier_id: int,
    tracking_number: str,
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """مزامنة التتبع مع شركة شحن خارجية"""
    check_permissions(current_user, ["shipping_manage"])
    result = shipping_service.sync_carrier_tracking_external(carrier_id, tracking_number)
    return result

# ==================== APIs إحصائيات ====================

@router.get("/analytics/summary", summary="إحصائيات الشحن")
async def get_shipping_analytics(
    days: int = Query(30, description="عدد الأيام للبحث"),
    current_user: dict = Depends(get_current_admin_user),
    shipping_service: ShippingService = Depends(get_shipping_service)
):
    """الحصول على إحصائيات شاملة للشحن"""
    check_permissions(current_user, ["shipping_view"])
    return shipping_service.get_shipment_analytics(days=days)

# ==================== دوال مساعدة ====================

async def send_shipment_notification(shipment: Shipment, status: str):
    """إرسال إشعارات تحديث حالة الشحنة"""
    # هذه الدالة تحتاج تنفيذ فعلي لإرسال إيميل/SMS/push
    # يمكن إضافة تكامل مع خدمات الإشعارات هنا
    pass

# ==================== Webhook endpoints ====================

@router.post("/webhooks/{carrier_code}", summary="استقبال Webhooks من شركات الشحن")
async def carrier_webhook(
    carrier_code: str,
    payload: Dict[str, Any],
    background_tasks: BackgroundTasks
):
    """
    استقبال تحديثات التتبع من شركات الشحن عبر Webhooks
    """
    try:
        # معالجة webhook من شركة الشحن
        logger.info(f"استقبال webhook من {carrier_code}: {payload}")
        
        # إضافة مهمة معالجة البيانات
        background_tasks.add_task(process_carrier_webhook, carrier_code, payload)
        
        return {"status": "received", "carrier": carrier_code}
        
    except Exception as e:
        logger.error(f"خطأ في معالجة webhook: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

async def process_carrier_webhook(carrier_code: str, payload: Dict[str, Any]):
    """معالجة بيانات webhook من شركة شحن"""
    # هذه الدالة تحتاج تنفيذ لمعالجة البيانات وتحديث قاعدة البيانات
    pass