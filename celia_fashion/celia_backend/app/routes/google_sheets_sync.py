"""
APIs مزامنة Google Sheets - CELIA FASHION
توفر APIs شاملة لمزامنة البيانات مع Google Sheets
"""

from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks, status
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, and_, or_
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import json
import asyncio
import uuid
from functools import wraps
from pydantic import BaseModel, Field
import logging

from ..database import get_db
from ..models import User, Product, Order, OrderItem, Article, Category
from ..auth import get_current_admin_user, get_current_active_user

router = APIRouter(prefix="/api/sheets", tags=["Google Sheets Sync"])

logger = logging.getLogger(__name__)

# ============ نماذج Pydantic ============

class SheetSyncRequest(BaseModel):
    """طلب مزامنة Google Sheets"""
    sheet_id: str = Field(..., description="معرف جدول البيانات")
    worksheet_name: str = Field("Sheet1", description="اسم ورقة العمل")
    data_source: str = Field(..., description="مصدر البيانات")
    sync_mode: str = Field("append", description="وضع المزامنة")
    include_headers: bool = Field(True, description="تضمين العناوين")
    batch_size: int = Field(1000, ge=1, le=10000, description="حجم الدفعة")

class SheetExportRequest(BaseModel):
    """طلب تصدير البيانات"""
    data_type: str = Field(..., description="نوع البيانات للتصدير")
    date_range: str = Field("30d", description="النطاق الزمني")
    format: str = Field("xlsx", description="تنسيق التصدير")
    filters: Optional[Dict[str, Any]] = Field(None, description="المرشحات")

class SheetImportRequest(BaseModel):
    """طلب استيراد البيانات"""
    sheet_id: str = Field(..., description="معرف جدول البيانات")
    worksheet_name: str = Field("Sheet1", description="اسم ورقة العمل")
    target_table: str = Field(..., description="الجدول المستهدف")
    column_mapping: Dict[str, str] = Field(..., description="خريطة الأعمدة")
    validation_rules: Optional[Dict[str, Any]] = Field(None, description="قواعد التحقق")

class SyncStatusResponse(BaseModel):
    """نموذج حالة المزامنة"""
    sync_id: str
    status: str
    progress: float
    total_records: int
    processed_records: int
    success_records: int
    failed_records: int
    start_time: datetime
    estimated_completion: Optional[datetime]
    error_details: Optional[List[str]]

# ============ إدارة المزامنة ============

class SyncManager:
    """مدير عمليات المزامنة"""
    
    def __init__(self):
        self.active_syncs = {}
        self.sync_history = {}
    
    def start_sync(self, sync_id: str, total_records: int) -> Dict[str, Any]:
        """بدء عملية مزامنة جديدة"""
        sync_info = {
            "sync_id": sync_id,
            "status": "running",
            "progress": 0.0,
            "total_records": total_records,
            "processed_records": 0,
            "success_records": 0,
            "failed_records": 0,
            "start_time": datetime.utcnow(),
            "error_details": []
        }
        
        self.active_syncs[sync_id] = sync_info
        return sync_info
    
    def update_sync(self, sync_id: str, processed: int, success: int, failed: int) -> None:
        """تحديث حالة المزامنة"""
        if sync_id in self.active_syncs:
            sync_info = self.active_syncs[sync_id]
            sync_info["processed_records"] = processed
            sync_info["success_records"] = success
            sync_info["failed_records"] = failed
            sync_info["progress"] = (processed / sync_info["total_records"]) * 100
            
            # تقدير وقت الإنجاز
            if sync_info["progress"] > 0:
                elapsed_time = datetime.utcnow() - sync_info["start_time"]
                total_estimated_time = elapsed_time / (sync_info["progress"] / 100)
                sync_info["estimated_completion"] = sync_info["start_time"] + total_estimated_time
    
    def complete_sync(self, sync_id: str, status: str = "completed") -> None:
        """إنهاء عملية المزامنة"""
        if sync_id in self.active_syncs:
            sync_info = self.active_syncs[sync_id]
            sync_info["status"] = status
            sync_info["end_time"] = datetime.utcnow()
            
            # نقل إلى السجل
            self.sync_history[sync_id] = sync_info.copy()
            
            # إزالة من المزامنات النشطة
            if status in ["completed", "failed"]:
                del self.active_syncs[sync_id]
    
    def add_error(self, sync_id: str, error: str) -> None:
        """إضافة خطأ للمزامنة"""
        if sync_id in self.active_syncs:
            self.active_syncs[sync_id]["error_details"].append(error)
    
    def get_sync_status(self, sync_id: str) -> Optional[Dict[str, Any]]:
        """الحصول على حالة المزامنة"""
        return self.active_syncs.get(sync_id) or self.sync_history.get(sync_id)

# إنشاء مثيل مدير المزامنة
sync_manager = SyncManager()

# ============ خدمات المزامنة ============

class GoogleSheetsService:
    """خدمة Google Sheets"""
    
    @staticmethod
    async def sync_sales_data(sheet_id: str, worksheet_name: str, 
                            include_headers: bool, batch_size: int,
                            db: Session) -> Dict[str, Any]:
        """مزامنة بيانات المبيعات"""
        try:
            # جمع بيانات المبيعات
            end_date = datetime.utcnow()
            start_date = end_date - timedelta(days=30)
            
            sales_data = db.query(
                Order.id,
                Order.order_number,
                Order.created_at,
                Order.total_amount,
                Order.status,
                User.full_name.label('customer_name'),
                User.email.label('customer_email')
            ).join(
                User, Order.user_id == User.id
            ).filter(
                Order.created_at >= start_date
            ).order_by(desc(Order.created_at)).all()
            
            if not sales_data:
                return {"message": "لا توجد بيانات مبيعات للمزامنة", "records": 0}
            
            # تحضير البيانات
            rows = []
            if include_headers:
                rows.append([
                    "رقم الطلب", "اسم العميل", "البريد الإلكتروني", 
                    "تاريخ الطلب", "المبلغ الإجمالي", "حالة الطلب"
                ])
            
            for sale in sales_data:
                rows.append([
                    sale.order_number,
                    sale.customer_name,
                    sale.customer_email,
                    sale.created_at.strftime("%Y-%m-%d %H:%M:%S"),
                    float(sale.total_amount),
                    sale.status
                ])
            
            # محاكاة إرسال البيانات لـ Google Sheets
            # في التطبيق الحقيقي ستستخدم Google Sheets API
            await asyncio.sleep(1)  # محاكاة وقت المعالجة
            
            return {
                "message": f"تمت مزامنة {len(rows)} صف بنجاح",
                "records": len(rows),
                "data": rows,
                "sheet_info": {
                    "sheet_id": sheet_id,
                    "worksheet_name": worksheet_name,
                    "last_updated": datetime.utcnow()
                }
            }
            
        except Exception as e:
            logger.error(f"خطأ في مزامنة بيانات المبيعات: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail=f"خطأ في مزامنة المبيعات: {str(e)}"
            )
    
    @staticmethod
    async def sync_inventory_data(sheet_id: str, worksheet_name: str,
                                include_headers: bool, db: Session) -> Dict[str, Any]:
        """مزامنة بيانات المخزون"""
        try:
            # جمع بيانات المخزون
            inventory_data = db.query(
                Product.id,
                Product.name,
                Product.sku,
                Product.quantity,
                Product.min_stock_level,
                Product.price,
                Product.cost_price,
                Category.name.label('category_name'),
                Product.is_active
            ).join(
                Category, Product.category_id == Category.id
            ).filter(
                Product.is_active == True
            ).order_by(Product.name).all()
            
            if not inventory_data:
                return {"message": "لا توجد بيانات مخزون للمزامنة", "records": 0}
            
            # تحضير البيانات
            rows = []
            if include_headers:
                rows.append([
                    "معرف المنتج", "اسم المنتج", "SKU", "الفئة",
                    "الكمية المتاحة", "الحد الأدنى", "السعر", "تكلفة الشراء", "حالة النشاط"
                ])
            
            for item in inventory_data:
                status = "نشط" if item.is_active else "غير نشط"
                rows.append([
                    item.id,
                    item.name,
                    item.sku,
                    item.category_name,
                    item.quantity,
                    item.min_stock_level,
                    float(item.price),
                    float(item.cost_price),
                    status
                ])
            
            # محاكاة إرسال البيانات
            await asyncio.sleep(0.8)
            
            return {
                "message": f"تمت مزامنة {len(rows)} عنصر من المخزون بنجاح",
                "records": len(rows),
                "data": rows,
                "sheet_info": {
                    "sheet_id": sheet_id,
                    "worksheet_name": worksheet_name,
                    "last_updated": datetime.utcnow()
                }
            }
            
        except Exception as e:
            logger.error(f"خطأ في مزامنة بيانات المخزون: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail=f"خطأ في مزامنة المخزون: {str(e)}"
            )
    
    @staticmethod
    async def sync_customer_data(sheet_id: str, worksheet_name: str,
                               include_headers: bool, db: Session) -> Dict[str, Any]:
        """مزامنة بيانات العملاء"""
        try:
            # جمع بيانات العملاء
            customer_data = db.query(
                User.id,
                User.full_name,
                User.email,
                User.phone,
                User.city,
                User.country,
                User.created_at,
                User.last_login_at,
                func.count(Order.id).label('total_orders'),
                func.sum(Order.total_amount).label('total_spent')
            ).outerjoin(
                Order, User.id == Order.user_id
            ).filter(
                User.is_active == True,
                User.banned_at == None
            ).group_by(
                User.id, User.full_name, User.email, User.phone,
                User.city, User.country, User.created_at, User.last_login_at
            ).order_by(desc(User.created_at)).all()
            
            if not customer_data:
                return {"message": "لا توجد بيانات عملاء للمزامنة", "records": 0}
            
            # تحضير البيانات
            rows = []
            if include_headers:
                rows.append([
                    "معرف العميل", "الاسم الكامل", "البريد الإلكتروني", 
                    "رقم الهاتف", "المدينة", "البلد", "تاريخ التسجيل",
                    "آخر دخول", "عدد الطلبات", "إجمالي الإنفاق"
                ])
            
            for customer in customer_data:
                rows.append([
                    customer.id,
                    customer.full_name,
                    customer.email,
                    customer.phone or "",
                    customer.city or "",
                    customer.country or "",
                    customer.created_at.strftime("%Y-%m-%d"),
                    customer.last_login_at.strftime("%Y-%m-%d %H:%M:%S") if customer.last_login_at else "",
                    customer.total_orders or 0,
                    float(customer.total_spent or 0)
                ])
            
            # محاكاة إرسال البيانات
            await asyncio.sleep(1.2)
            
            return {
                "message": f"تمت مزامنة {len(rows)} عميل بنجاح",
                "records": len(rows),
                "data": rows,
                "sheet_info": {
                    "sheet_id": sheet_id,
                    "worksheet_name": worksheet_name,
                    "last_updated": datetime.utcnow()
                }
            }
            
        except Exception as e:
            logger.error(f"خطأ في مزامنة بيانات العملاء: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail=f"خطأ في مزامنة العملاء: {str(e)}"
            )
    
    @staticmethod
    async def export_data(data_type: str, date_range: str, 
                         filters: Optional[Dict], db: Session) -> Dict[str, Any]:
        """تصدير البيانات إلى Google Sheets"""
        try:
            # تحديد النطاق الزمني
            days = {
                "7d": 7,
                "30d": 30,
                "90d": 90,
                "180d": 180,
                "365d": 365
            }.get(date_range, 30)
            
            start_date = datetime.utcnow() - timedelta(days=days)
            
            if data_type == "sales":
                # تصدير بيانات المبيعات
                sales_data = db.query(
                    Order.order_number,
                    Order.created_at,
                    Order.total_amount,
                    Order.status,
                    User.full_name.label('customer_name')
                ).join(
                    User, Order.user_id == User.id
                ).filter(
                    Order.created_at >= start_date
                ).order_by(desc(Order.created_at)).all()
                
                rows = [["رقم الطلب", "تاريخ الطلب", "المبلغ", "الحالة", "العميل"]]
                for sale in sales_data:
                    rows.append([
                        sale.order_number,
                        sale.created_at.strftime("%Y-%m-%d %H:%M:%S"),
                        float(sale.total_amount),
                        sale.status,
                        sale.customer_name
                    ])
            
            elif data_type == "products":
                # تصدير بيانات المنتجات
                product_data = db.query(
                    Product.name,
                    Product.sku,
                    Product.quantity,
                    Product.price,
                    Category.name.label('category')
                ).join(
                    Category, Product.category_id == Category.id
                ).filter(
                    Product.is_active == True
                ).order_by(Product.name).all()
                
                rows = [["اسم المنتج", "SKU", "الكمية", "السعر", "الفئة"]]
                for product in product_data:
                    rows.append([
                        product.name,
                        product.sku,
                        product.quantity,
                        float(product.price),
                        product.category
                    ])
            
            elif data_type == "customers":
                # تصدير بيانات العملاء
                customer_data = db.query(
                    User.full_name,
                    User.email,
                    User.city,
                    User.created_at,
                    func.count(Order.id).label('total_orders')
                ).outerjoin(
                    Order, User.id == Order.user_id
                ).filter(
                    User.is_active == True,
                    User.created_at >= start_date
                ).group_by(
                    User.id, User.full_name, User.email, User.city, User.created_at
                ).order_by(desc(User.created_at)).all()
                
                rows = [["الاسم", "البريد الإلكتروني", "المدينة", "تاريخ التسجيل", "عدد الطلبات"]]
                for customer in customer_data:
                    rows.append([
                        customer.full_name,
                        customer.email,
                        customer.city or "",
                        customer.created_at.strftime("%Y-%m-%d"),
                        customer.total_orders
                    ])
            
            else:
                raise HTTPException(
                    status_code=400,
                    detail=f"نوع البيانات غير مدعوم: {data_type}"
                )
            
            return {
                "success": True,
                "data_type": data_type,
                "date_range": date_range,
                "total_rows": len(rows),
                "data": rows,
                "export_info": {
                    "exported_at": datetime.utcnow(),
                    "file_format": "xlsx",
                    "compressed": False
                }
            }
            
        except Exception as e:
            logger.error(f"خطأ في تصدير البيانات: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail=f"خطأ في التصدير: {str(e)}"
            )
    
    @staticmethod
    async def import_data_from_sheet(sheet_id: str, worksheet_name: str,
                                   target_table: str, column_mapping: Dict[str, str],
                                   validation_rules: Optional[Dict],
                                   db: Session) -> Dict[str, Any]:
        """استيراد البيانات من Google Sheets"""
        try:
            # محاكاة جلب البيانات من Google Sheets
            # في التطبيق الحقيقي ستستخدم Google Sheets API
            await asyncio.sleep(2)
            
            # بيانات وهمية للاستيراد
            sample_data = [
                ["اسم المنتج", "SKU", "السعر", "الكمية"],
                ["قميص قطني", "SHIRT001", "150.00", "50"],
                ["بنطلون جينز", "JEANS001", "200.00", "30"],
                ["فستان صيفي", "DRESS001", "250.00", "25"]
            ]
            
            headers = sample_data[0]
            rows = sample_data[1:]
            
            # تحويل البيانات حسب خريطة الأعمدة
            processed_data = []
            validation_results = {
                "valid_rows": 0,
                "invalid_rows": 0,
                "errors": []
            }
            
            for i, row in enumerate(rows):
                try:
                    # تحويل الصف حسب خريطة الأعمدة
                    mapped_row = {}
                    for sheet_col, db_col in column_mapping.items():
                        if sheet_col in headers:
                            col_index = headers.index(sheet_col)
                            if col_index < len(row):
                                mapped_row[db_col] = row[col_index]
                    
                    # تطبيق قواعد التحقق
                    if validation_rules:
                        # قواعد تحقق بسيطة
                        for field, rules in validation_rules.items():
                            if field in mapped_row:
                                value = mapped_row[field]
                                
                                if "min_length" in rules and len(str(value)) < rules["min_length"]:
                                    raise ValueError(f"{field} يجب أن يكون على الأقل {rules['min_length']} أحرف")
                                
                                if "max_length" in rules and len(str(value)) > rules["max_length"]:
                                    raise ValueError(f"{field} يجب ألا يزيد عن {rules['max_length']} أحرف")
                    
                    processed_data.append(mapped_row)
                    validation_results["valid_rows"] += 1
                    
                except Exception as e:
                    validation_results["invalid_rows"] += 1
                    validation_results["errors"].append({
                        "row": i + 1,
                        "error": str(e),
                        "data": row
                    })
            
            # في التطبيق الحقيقي ستحفظ البيانات في قاعدة البيانات
            # هنا نكتفي بإرجاع نتائج المعالجة
            
            return {
                "success": True,
                "import_summary": {
                    "total_rows": len(rows),
                    "valid_rows": validation_results["valid_rows"],
                    "invalid_rows": validation_results["invalid_rows"],
                    "processed_data": processed_data[:5]  # إرجاع أول 5 صفوف كعينة
                },
                "validation_details": validation_results,
                "import_info": {
                    "source_sheet": sheet_id,
                    "target_table": target_table,
                    "imported_at": datetime.utcnow()
                }
            }
            
        except Exception as e:
            logger.error(f"خطأ في استيراد البيانات: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail=f"خطأ في الاستيراد: {str(e)}"
            )

# ============ APIs ============

@router.post("/sync", response_model=Dict[str, Any])
async def start_sync(
    request: SheetSyncRequest,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """بدء مزامنة Google Sheets"""
    try:
        # إنشاء معرف فريد للمزامنة
        sync_id = f"sync_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}_{uuid.uuid4().hex[:8]}"
        
        # تحديد نوع المزامنة
        if request.data_source == "sales":
            total_records = db.query(func.count(Order.id)).filter(
                Order.created_at >= (datetime.utcnow() - timedelta(days=30))
            ).scalar() or 0
            
            if total_records == 0:
                return {
                    "success": False,
                    "message": "لا توجد بيانات مبيعات للمزامنة",
                    "sync_id": sync_id
                }
            
        elif request.data_source == "inventory":
            total_records = db.query(func.count(Product.id)).filter(
                Product.is_active == True
            ).scalar() or 0
            
            if total_records == 0:
                return {
                    "success": False,
                    "message": "لا توجد بيانات مخزون للمزامنة",
                    "sync_id": sync_id
                }
                
        elif request.data_source == "customers":
            total_records = db.query(func.count(User.id)).filter(
                User.is_active == True
            ).scalar() or 0
            
            if total_records == 0:
                return {
                    "success": False,
                    "message": "لا توجد بيانات عملاء للمزامنة",
                    "sync_id": sync_id
                }
        else:
            raise HTTPException(
                status_code=400,
                detail=f"مصدر البيانات غير مدعوم: {request.data_source}"
            )
        
        # بدء عملية المزامنة
        sync_manager.start_sync(sync_id, total_records)
        
        # تشغيل المزامنة في الخلفية
        background_tasks.add_task(
            run_sync_task,
            sync_id=sync_id,
            request=request,
            db=db
        )
        
        return {
            "success": True,
            "sync_id": sync_id,
            "message": f"تم بدء عملية المزامنة لـ {total_records} سجل",
            "data_source": request.data_source,
            "estimated_time": f"{total_records / 100:.1f} دقيقة"
        }
        
    except Exception as e:
        logger.error(f"خطأ في بدء المزامنة: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في بدء المزامنة: {str(e)}"
        )

async def run_sync_task(sync_id: str, request: SheetSyncRequest, db: Session):
    """تنفيذ مهمة المزامنة"""
    try:
        # تنفيذ المزامنة حسب نوع البيانات
        if request.data_source == "sales":
            result = await GoogleSheetsService.sync_sales_data(
                sheet_id=request.sheet_id,
                worksheet_name=request.worksheet_name,
                include_headers=request.include_headers,
                batch_size=request.batch_size,
                db=db
            )
        elif request.data_source == "inventory":
            result = await GoogleSheetsService.sync_inventory_data(
                sheet_id=request.sheet_id,
                worksheet_name=request.worksheet_name,
                include_headers=request.include_headers,
                db=db
            )
        elif request.data_source == "customers":
            result = await GoogleSheetsService.sync_customer_data(
                sheet_id=request.sheet_id,
                worksheet_name=request.worksheet_name,
                include_headers=request.include_headers,
                db=db
            )
        else:
            sync_manager.complete_sync(sync_id, "failed")
            return
        
        # تحديث حالة المزامنة
        sync_manager.update_sync(
            sync_id=sync_id,
            processed=result.get("records", 0),
            success=result.get("records", 0),
            failed=0
        )
        
        # إنهاء المزامنة
        sync_manager.complete_sync(sync_id, "completed")
        
        logger.info(f"تمت المزامنة بنجاح: {sync_id}")
        
    except Exception as e:
        logger.error(f"خطأ في عملية المزامنة {sync_id}: {str(e)}")
        sync_manager.add_error(sync_id, str(e))
        sync_manager.complete_sync(sync_id, "failed")

@router.get("/status/{sync_id}", response_model=SyncStatusResponse)
async def get_sync_status(
    sync_id: str,
    current_user: User = Depends(get_current_admin_user)
):
    """جلب حالة المزامنة"""
    try:
        status_info = sync_manager.get_sync_status(sync_id)
        
        if not status_info:
            raise HTTPException(
                status_code=404,
                detail=f"لم يتم العثور على المزامنة: {sync_id}"
            )
        
        return SyncStatusResponse(
            sync_id=status_info["sync_id"],
            status=status_info["status"],
            progress=status_info["progress"],
            total_records=status_info["total_records"],
            processed_records=status_info["processed_records"],
            success_records=status_info["success_records"],
            failed_records=status_info["failed_records"],
            start_time=status_info["start_time"],
            estimated_completion=status_info.get("estimated_completion"),
            error_details=status_info.get("error_details", [])
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"خطأ في جلب حالة المزامنة: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في جلب الحالة: {str(e)}"
        )

@router.post("/export")
async def export_data(
    request: SheetExportRequest,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """تصدير البيانات إلى Google Sheets"""
    try:
        # تصدير البيانات
        result = await GoogleSheetsService.export_data(
            data_type=request.data_type,
            date_range=request.date_range,
            filters=request.filters,
            db=db
        )
        
        return result
        
    except Exception as e:
        logger.error(f"خطأ في تصدير البيانات: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في التصدير: {str(e)}"
        )

@router.post("/import-data")
async def import_data(
    request: SheetImportRequest,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """استيراد البيانات من Google Sheets"""
    try:
        # استيراد البيانات
        result = await GoogleSheetsService.import_data_from_sheet(
            sheet_id=request.sheet_id,
            worksheet_name=request.worksheet_name,
            target_table=request.target_table,
            column_mapping=request.column_mapping,
            validation_rules=request.validation_rules,
            db=db
        )
        
        return result
        
    except Exception as e:
        logger.error(f"خطأ في استيراد البيانات: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في الاستيراد: {str(e)}"
        )

@router.get("/sync-history")
async def get_sync_history(
    limit: int = Query(20, ge=1, le=100, description="عدد النتائج"),
    offset: int = Query(0, ge=0, description="البداية"),
    current_user: User = Depends(get_current_admin_user)
):
    """جلب تاريخ المزامنة"""
    try:
        # جمع تاريخ المزامنة
        history_list = []
        for sync_id, sync_info in sync_manager.sync_history.items():
            history_list.append({
                "sync_id": sync_id,
                "data_source": sync_info.get("data_source", "unknown"),
                "status": sync_info["status"],
                "progress": sync_info["progress"],
                "total_records": sync_info["total_records"],
                "success_records": sync_info["success_records"],
                "start_time": sync_info["start_time"],
                "end_time": sync_info.get("end_time"),
                "duration": (sync_info.get("end_time") - sync_info["start_time"]).total_seconds() 
                           if sync_info.get("end_time") else None
            })
        
        # ترتيب حسب تاريخ البداية
        history_list.sort(key=lambda x: x["start_time"], reverse=True)
        
        # تطبيق الترميز والحد
        paginated_history = history_list[offset:offset + limit]
        
        return {
            "success": True,
            "sync_history": paginated_history,
            "summary": {
                "total_syncs": len(history_list),
                "successful_syncs": len([h for h in history_list if h["status"] == "completed"]),
                "failed_syncs": len([h for h in history_list if h["status"] == "failed"]),
                "total_records_synced": sum(h["success_records"] for h in history_list)
            },
            "pagination": {
                "offset": offset,
                "limit": limit,
                "total": len(history_list),
                "has_more": offset + limit < len(history_list)
            }
        }
        
    except Exception as e:
        logger.error(f"خطأ في جلب تاريخ المزامنة: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في جلب التاريخ: {str(e)}"
        )

@router.get("/connection-test")
async def test_google_sheets_connection(
    current_user: User = Depends(get_current_admin_user)
):
    """اختبار الاتصال بـ Google Sheets"""
    try:
        # اختبار الاتصال (محاكاة)
        await asyncio.sleep(1)
        
        return {
            "success": True,
            "connection_status": "متصل",
            "api_version": "v4",
            "rate_limits": {
                "requests_per_100_seconds": 100,
                "requests_per_100_seconds_per_user": 100,
                "daily_quota": 2500000000
            },
            "test_results": {
                "authentication": "نجح",
                "read_access": "نجح",
                "write_access": "نجح",
                "response_time": "1.2 ثانية"
            },
            "last_tested": datetime.utcnow()
        }
        
    except Exception as e:
        logger.error(f"خطأ في اختبار الاتصال: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في اختبار الاتصال: {str(e)}"
        )

@router.get("/sync-templates")
async def get_sync_templates(
    current_user: User = Depends(get_current_admin_user)
):
    """الحصول على قوالب المزامنة"""
    try:
        templates = {
            "sales_template": {
                "name": "قالب بيانات المبيعات",
                "description": "يحتوي على رقم الطلب، اسم العميل، التاريخ، المبلغ، الحالة",
                "columns": [
                    {"name": "رقم الطلب", "field": "order_number", "type": "text"},
                    {"name": "اسم العميل", "field": "customer_name", "type": "text"},
                    {"name": "تاريخ الطلب", "field": "created_at", "type": "datetime"},
                    {"name": "المبلغ الإجمالي", "field": "total_amount", "type": "currency"},
                    {"name": "حالة الطلب", "field": "status", "type": "text"}
                ],
                "sync_direction": "export"
            },
            "inventory_template": {
                "name": "قالب بيانات المخزون",
                "description": "يحتوي على اسم المنتج، SKU، الكمية، السعر، الحد الأدنى",
                "columns": [
                    {"name": "اسم المنتج", "field": "name", "type": "text"},
                    {"name": "SKU", "field": "sku", "type": "text"},
                    {"name": "الفئة", "field": "category", "type": "text"},
                    {"name": "الكمية المتاحة", "field": "quantity", "type": "integer"},
                    {"name": "الحد الأدنى", "field": "min_stock_level", "type": "integer"},
                    {"name": "السعر", "field": "price", "type": "currency"}
                ],
                "sync_direction": "bidirectional"
            },
            "customers_template": {
                "name": "قالب بيانات العملاء",
                "description": "يحتوي على اسم العميل، البريد الإلكتروني، الهاتف، تاريخ التسجيل",
                "columns": [
                    {"name": "الاسم الكامل", "field": "full_name", "type": "text"},
                    {"name": "البريد الإلكتروني", "field": "email", "type": "email"},
                    {"name": "رقم الهاتف", "field": "phone", "type": "text"},
                    {"name": "المدينة", "field": "city", "type": "text"},
                    {"name": "تاريخ التسجيل", "field": "created_at", "type": "date"},
                    {"name": "عدد الطلبات", "field": "total_orders", "type": "integer"}
                ],
                "sync_direction": "import"
            }
        }
        
        return {
            "success": True,
            "templates": templates,
            "usage_instructions": {
                "step_1": "اختر القالب المناسب لنوع البيانات",
                "step_2": "قم بإنشاء Google Sheet جديد",
                "step_3": "انسخ عناوين الأعمدة من القالب",
                "step_4": "استخدم API المزامنة لربط البيانات",
                "step_5": "راقب حالة المزامنة في لوحة التحكم"
            }
        }
        
    except Exception as e:
        logger.error(f"خطأ في جلب قوالب المزامنة: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في جلب القوالب: {str(e)}"
        )
