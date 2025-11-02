"""
مسارات API للمنتجات المخصصة
تحدد نقاط النهاية لإنشاء وإدارة المنتجات المخصصة وعروض الأسعار
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query, UploadFile, File
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import json
import os
import uuid
from pathlib import Path

from ..database import get_db
from ..models.custom_products import (
    CustomProduct, CustomSpecification, Quote, ProductionStep, 
    Manufacturer, SampleRequest, MaterialLibrary,
    CustomProductStatus, ProductionPriority, QuoteStatus, SampleStatus
)
from ..schemas.custom_products import (
    CustomProductCreate, CustomProductUpdate, CustomProduct,
    SpecificationCreate, SpecificationUpdate, Specification,
    QuoteCreate, QuoteUpdate, Quote,
    ProductionStepCreate, ProductionStepUpdate, ProductionStep,
    ManufacturerCreate, ManufacturerUpdate, Manufacturer,
    SampleRequestCreate, SampleRequestUpdate, SampleRequest,
    CustomProductSearchRequest, QuoteSearchRequest,
    PricingSimulationRequest, PricingSimulationResponse,
    ProductionTimeEstimateRequest, ProductionTimeEstimateResponse,
    Notification
)
from ..middleware.admin_auth import get_current_admin_user
from ..middleware.security import get_current_user
from ..utils.pricing_engine import PricingEngine
from ..utils.production_tracker import ProductionTracker
from ..utils.file_handler import FileHandler
from ..services.quote_service import QuoteService
from ..services.notification_service import NotificationService

router = APIRouter(prefix="/custom-products", tags=["منتجات مخصصة"])

# ========== إدارة المنتجات المخصصة ==========

@router.post("/", response_model=CustomProduct)
async def create_custom_product(
    product_data: CustomProductCreate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """إنشاء منتج مخصص جديد"""
    try:
        # إنشاء كود فريد للمنتج
        year = datetime.now().year
        count = db.query(CustomProduct).count() + 1
        custom_product_code = f"CP-{year}-{count:04d}"
        
        # إنشاء المنتج
        db_product = CustomProduct(
            **product_data.dict(exclude={"initial_specifications"}),
            custom_product_code=custom_product_code,
            user_id=current_user.get("user_id") if current_user else None,
            status=CustomProductStatus.DRAFT
        )
        
        db.add(db_product)
        db.commit()
        db.refresh(db_product)
        
        # إضافة المواصفات الأولية
        if product_data.initial_specifications:
            for spec_data in product_data.initial_specifications:
                db_spec = CustomSpecification(
                    **spec_data.dict(),
                    custom_product_id=db_product.id
                )
                db.add(db_spec)
            db.commit()
        
        # إرسال إشعار للصناع المحتملين
        await NotificationService.send_to_manufacturers(
            "new_rfq",
            f"طلب عرض سعر جديد: {product_data.product_name}",
            {"custom_product_id": db_product.id}
        )
        
        return db_product
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في إنشاء المنتج المخصص: {str(e)}"
        )

@router.get("/", response_model=List[CustomProduct])
async def list_custom_products(
    search_params: CustomProductSearchRequest = Depends(),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """قائمة المنتجات المخصصة مع البحث والتصفية"""
    try:
        query = db.query(CustomProduct)
        
        # تصفية حسب المستخدم الحالي (غير الأدمن)
        if not current_user.get("is_admin"):
            query = query.filter(CustomProduct.user_id == current_user.get("user_id"))
        
        # تطبيق فلاتر البحث
        if search_params.query:
            query = query.filter(
                CustomProduct.product_name.contains(search_params.query) |
                CustomProduct.product_description.contains(search_params.query) |
                CustomProduct.customer_name.contains(search_params.query)
            )
        
        if search_params.status:
            query = query.filter(CustomProduct.status == search_params.status)
        
        if search_params.manufacturer_id:
            query = query.filter(CustomProduct.manufacturer_id == search_params.manufacturer_id)
        
        if search_params.priority:
            query = query.filter(CustomProduct.priority == search_params.priority)
        
        if search_params.date_from:
            query = query.filter(CustomProduct.created_at >= search_params.date_from)
        
        if search_params.date_to:
            query = query.filter(CustomProduct.created_at <= search_params.date_to)
        
        if search_params.min_quantity:
            query = query.filter(CustomProduct.requested_quantity >= search_params.min_quantity)
        
        if search_params.max_quantity:
            query = query.filter(CustomProduct.requested_quantity <= search_params.max_quantity)
        
        if search_params.has_approved_quote is not None:
            # التصفية حسب وجود عرض مقبول
            if search_params.has_approved_quote:
                query = query.join(Quote).filter(
                    Quote.status == QuoteStatus.ACCEPTED
                )
            else:
                # استبعاد المنتجات التي لديها عروض مقبولة
                subquery = db.query(CustomProduct.id).join(Quote).filter(
                    Quote.status == QuoteStatus.ACCEPTED
                ).subquery()
                query = query.filter(~CustomProduct.id.in_(subquery))
        
        if search_params.is_rush_order is not None:
            query = query.filter(CustomProduct.rush_order == search_params.is_rush_order)
        
        if search_params.complexity_level:
            query = query.filter(CustomProduct.complexity_level == search_params.complexity_level)
        
        # الترتيب
        sort_field = getattr(CustomProduct, search_params.sort_by, CustomProduct.created_at)
        if search_params.sort_order == "desc":
            sort_field = sort_field.desc()
        query = query.order_by(sort_field)
        
        # التصفح
        offset = (search_params.page - 1) * search_params.per_page
        products = query.offset(offset).limit(search_params.per_page).all()
        
        return products
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في جلب المنتجات المخصصة: {str(e)}"
        )

@router.get("/{product_id}", response_model=CustomProduct)
async def get_custom_product(
    product_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """جلب منتج مخصص واحد بالتفاصيل الكاملة"""
    try:
        product = db.query(CustomProduct).filter(CustomProduct.id == product_id).first()
        
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="المنتج المخصص غير موجود"
            )
        
        # التحقق من الصلاحية
        if not current_user.get("is_admin") and product.user_id != current_user.get("user_id"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="غير مصرح بالوصول لهذا المنتج"
            )
        
        return product
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في جلب المنتج المخصص: {str(e)}"
        )

@router.put("/{product_id}", response_model=CustomProduct)
async def update_custom_product(
    product_id: int,
    update_data: CustomProductUpdate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """تحديث منتج مخصص"""
    try:
        product = db.query(CustomProduct).filter(CustomProduct.id == product_id).first()
        
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="المنتج المخصص غير موجود"
            )
        
        # التحقق من الصلاحية
        if not current_user.get("is_admin") and product.user_id != current_user.get("user_id"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="غير مصرح بتحديث هذا المنتج"
            )
        
        # تحديث البيانات
        update_dict = update_data.dict(exclude_unset=True)
        for field, value in update_dict.items():
            setattr(product, field, value)
        
        product.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(product)
        
        # إرسال إشعار بالتحديث
        await NotificationService.notify_product_update(product)
        
        return product
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في تحديث المنتج المخصص: {str(e)}"
        )

@router.delete("/{product_id}")
async def delete_custom_product(
    product_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """حذف منتج مخصص"""
    try:
        product = db.query(CustomProduct).filter(CustomProduct.id == product_id).first()
        
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="المنتج المخصص غير موجود"
            )
        
        # التحقق من الصلاحية
        if not current_user.get("is_admin") and product.user_id != current_user.get("user_id"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="غير مصرح بحذف هذا المنتج"
            )
        
        # التحقق من الحالة (لا يمكن حذف المنتجات قيد الإنتاج)
        if product.status in [CustomProductStatus.PRODUCTION, CustomProductStatus.QUALITY_CHECK]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="لا يمكن حذف منتج قيد الإنتاج"
            )
        
        db.delete(product)
        db.commit()
        
        return {"message": "تم حذف المنتج المخصص بنجاح"}
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في حذف المنتج المخصص: {str(e)}"
        )

@router.post("/{product_id}/submit-rfq", response_model=CustomProduct)
async def submit_rfq(
    product_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """تقديم طلب عرض السعر"""
    try:
        product = db.query(CustomProduct).filter(CustomProduct.id == product_id).first()
        
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="المنتج المخصص غير موجود"
            )
        
        # التحقق من الصلاحية
        if not current_user.get("is_admin") and product.user_id != current_user.get("user_id"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="غير مصرح بتقديم طلب عرض السعر لهذا المنتج"
            )
        
        # التحقق من الحالة
        if product.status != CustomProductStatus.DRAFT:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"لا يمكن تقديم طلب عرض سعر لمنتج بحالة {product.status}"
            )
        
        # التحقق من اكتمال المواصفات المطلوبة
        required_specs = [spec for spec in product.specifications if spec.is_required]
        if len(required_specs) < 3:  # يجب أن يكون هناك 3 مواصفات مطلوبة كحد أدنى
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="يجب تحديد 3 مواصفات مطلوبة على الأقل قبل تقديم طلب عرض السعر"
            )
        
        # تحديث الحالة
        product.status = CustomProductStatus.RFQ_SUBMITTED
        product.submitted_at = datetime.utcnow()
        db.commit()
        
        # إرسال طلبات عرض سعر للصناع المناسبين
        suitable_manufacturers = QuoteService.find_suitable_manufacturers(product)
        
        for manufacturer in suitable_manufacturers:
            await QuoteService.create_initial_quote_request(product, manufacturer)
        
        # إرسال إشعار للعميل
        await NotificationService.send_to_user(
            product.user_id,
            "rfq_submitted",
            f"تم تقديم طلب عرض السعر للمنتج: {product.product_name}",
            {"custom_product_id": product.id, "manufacturer_count": len(suitable_manufacturers)}
        )
        
        return product
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في تقديم طلب عرض السعر: {str(e)}"
        )

# ========== إدارة المواصفات ==========

@router.post("/{product_id}/specifications", response_model=Specification)
async def create_specification(
    product_id: int,
    spec_data: SpecificationCreate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """إضافة مواصفة جديدة لمنتج مخصص"""
    try:
        product = db.query(CustomProduct).filter(CustomProduct.id == product_id).first()
        
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="المنتج المخصص غير موجود"
            )
        
        # التحقق من الصلاحية
        if not current_user.get("is_admin") and product.user_id != current_user.get("user_id"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="غير مصرح بإضافة مواصفات لهذا المنتج"
            )
        
        # التحقق من إمكانية التعديل
        if product.status not in [CustomProductStatus.DRAFT]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="لا يمكن تعديل المواصفات في هذه المرحلة"
            )
        
        # إنشاء المواصفة
        db_spec = CustomSpecification(
            **spec_data.dict(),
            custom_product_id=product_id
        )
        
        db.add(db_spec)
        db.commit()
        db.refresh(db_spec)
        
        return db_spec
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في إضافة المواصفة: {str(e)}"
        )

@router.put("/{product_id}/specifications/{spec_id}", response_model=Specification)
async def update_specification(
    product_id: int,
    spec_id: int,
    update_data: SpecificationUpdate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """تحديث مواصفة منتج مخصص"""
    try:
        spec = db.query(CustomSpecification).filter(
            CustomSpecification.id == spec_id,
            CustomSpecification.custom_product_id == product_id
        ).first()
        
        if not spec:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="المواصفة غير موجودة"
            )
        
        # التحقق من الصلاحية
        product = db.query(CustomProduct).filter(CustomProduct.id == product_id).first()
        if not current_user.get("is_admin") and product.user_id != current_user.get("user_id"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="غير مصرح بتحديث هذه المواصفة"
            )
        
        # تحديث البيانات
        update_dict = update_data.dict(exclude_unset=True)
        for field, value in update_dict.items():
            setattr(spec, field, value)
        
        spec.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(spec)
        
        return spec
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في تحديث المواصفة: {str(e)}"
        )

@router.delete("/{product_id}/specifications/{spec_id}")
async def delete_specification(
    product_id: int,
    spec_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """حذف مواصفة من منتج مخصص"""
    try:
        spec = db.query(CustomSpecification).filter(
            CustomSpecification.id == spec_id,
            CustomSpecification.custom_product_id == product_id
        ).first()
        
        if not spec:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="المواصفة غير موجودة"
            )
        
        # التحقق من الصلاحية
        product = db.query(CustomProduct).filter(CustomProduct.id == product_id).first()
        if not current_user.get("is_admin") and product.user_id != current_user.get("user_id"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="غير مصرح بحذف هذه المواصفة"
            )
        
        # التحقق من إمكانية التعديل
        if product.status not in [CustomProductStatus.DRAFT]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="لا يمكن تعديل المواصفات في هذه المرحلة"
            )
        
        db.delete(spec)
        db.commit()
        
        return {"message": "تم حذف المواصفة بنجاح"}
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في حذف المواصفة: {str(e)}"
        )

# ========== إدارة عروض الأسعار ==========

@router.get("/{product_id}/quotes", response_model=List[Quote])
async def list_quotes(
    product_id: int,
    search_params: QuoteSearchRequest = Depends(),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """قائمة عروض الأسعار لمنتج مخصص"""
    try:
        # التحقق من وجود المنتج والصلاحية
        product = db.query(CustomProduct).filter(CustomProduct.id == product_id).first()
        
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="المنتج المخصص غير موجود"
            )
        
        if not current_user.get("is_admin") and product.user_id != current_user.get("user_id"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="غير مصرح بالوصول لعروض الأسعار لهذا المنتج"
            )
        
        # جلب العروض
        query = db.query(Quote).filter(Quote.custom_product_id == product_id)
        
        # تطبيق الفلاتر
        if search_params.query:
            query = query.filter(
                Quote.quote_title.contains(search_params.query) |
                Quote.quote_number.contains(search_params.query)
            )
        
        if search_params.status:
            query = query.filter(Quote.status == search_params.status)
        
        if search_params.manufacturer_id:
            query = query.filter(Quote.manufacturer_id == search_params.manufacturer_id)
        
        if search_params.date_from:
            query = query.filter(Quote.created_at >= search_params.date_from)
        
        if search_params.date_to:
            query = query.filter(Quote.created_at <= search_params.date_to)
        
        if search_params.min_amount:
            query = query.filter(Quote.total_amount >= search_params.min_amount)
        
        if search_params.max_amount:
            query = query.filter(Quote.total_amount <= search_params.max_amount)
        
        if search_params.is_expired is not None:
            now = datetime.utcnow()
            if search_params.is_expired:
                query = query.filter(Quote.valid_until < now)
            else:
                query = query.filter(Quote.valid_until >= now)
        
        if search_params.has_samples is not None:
            if search_params.has_samples:
                query = query.filter(Quote.is_sample_included == True)
            else:
                query = query.filter(Quote.is_sample_included == False)
        
        # الترتيب
        sort_field = getattr(Quote, search_params.sort_by, Quote.created_at)
        if search_params.sort_order == "desc":
            sort_field = sort_field.desc()
        query = query.order_by(sort_field)
        
        # التصفح
        offset = (search_params.page - 1) * search_params.per_page
        quotes = query.offset(offset).limit(search_params.per_page).all()
        
        return quotes
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في جلب عروض الأسعار: {str(e)}"
        )

@router.post("/{product_id}/quotes", response_model=Quote)
async def create_quote(
    product_id: int,
    quote_data: QuoteCreate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """إنشاء عرض سعر جديد (للمصنّعين فقط)"""
    try:
        # التحقق من الصلاحية (يجب أن يكون مصنّع)
        if not current_user.get("is_admin"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="فقط المصنّعين يمكنهم إنشاء عروض أسعار"
            )
        
        # التحقق من وجود المنتج
        product = db.query(CustomProduct).filter(CustomProduct.id == product_id).first()
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="المنتج المخصص غير موجود"
            )
        
        # إنشاء رقم فريد للعرض
        year = datetime.now().year
        count = db.query(Quote).filter(
            Quote.custom_product_id == product_id
        ).count() + 1
        
        quote_number = f"Q-{year}-{product.custom_product_code}-{count:03d}"
        
        # حساب المبالغ
        subtotal = quote_data.unit_price * quote_data.total_quantity
        total_amount = subtotal - quote_data.discount_amount + quote_data.tax_amount + quote_data.shipping_cost
        
        # إنشاء العرض
        db_quote = Quote(
            **quote_data.dict(),
            quote_number=quote_number,
            custom_product_id=product_id,
            manufacturer_id=current_user.get("manufacturer_id"),
            subtotal=subtotal,
            total_amount=total_amount
        )
        
        db.add(db_quote)
        db.commit()
        db.refresh(db_quote)
        
        # إرسال إشعار للعميل
        await NotificationService.send_to_user(
            product.user_id,
            "new_quote",
            f"تم استلام عرض سعر جديد لمنتج: {product.product_name}",
            {"custom_product_id": product.id, "quote_id": db_quote.id}
        )
        
        return db_quote
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في إنشاء عرض السعر: {str(e)}"
        )

@router.put("/{product_id}/quotes/{quote_id}/accept", response_model=Quote)
async def accept_quote(
    product_id: int,
    quote_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """قبول عرض سعر (للعملاء فقط)"""
    try:
        # التحقق من وجود العرض والمنتج
        quote = db.query(Quote).filter(
            Quote.id == quote_id,
            Quote.custom_product_id == product_id
        ).first()
        
        if not quote:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="عرض السعر غير موجود"
            )
        
        # التحقق من الصلاحية
        product = db.query(CustomProduct).filter(CustomProduct.id == product_id).first()
        if not current_user.get("is_admin") and product.user_id != current_user.get("user_id"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="غير مصرح بقبول هذا العرض"
            )
        
        # التحقق من صلاحية العرض
        if quote.status != QuoteStatus.SENT:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"لا يمكن قبول عرض بحالة {quote.status}"
            )
        
        if quote.valid_until and quote.valid_until < datetime.utcnow():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="انتهت صلاحية العرض"
            )
        
        # قبول العرض
        quote.status = QuoteStatus.ACCEPTED
        quote.customer_accepted_at = datetime.utcnow()
        
        # رفض العروض الأخرى للمنتج نفسه
        other_quotes = db.query(Quote).filter(
            Quote.custom_product_id == product_id,
            Quote.id != quote_id,
            Quote.status == QuoteStatus.SENT
        ).all()
        
        for other_quote in other_quotes:
            other_quote.status = QuoteStatus.CANCELLED
            other_quote.customer_rejected_at = datetime.utcnow()
            other_quote.customer_notes = "تم رفضه تلقائياً بسبب قبول عرض آخر"
        
        # تحديث حالة المنتج
        product.status = CustomProductStatus.QUOTE_ACCEPTED
        product.manufacturer_id = quote.manufacturer_id
        product.estimated_production_time = quote.estimated_production_days
        
        db.commit()
        db.refresh(quote)
        
        # إرسال إشعار للمصنّع
        await NotificationService.send_to_manufacturer(
            quote.manufacturer_id,
            "quote_accepted",
            f"تم قبول عرض السعر رقم: {quote.quote_number}",
            {"custom_product_id": product.id, "quote_id": quote.id}
        )
        
        return quote
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في قبول العرض: {str(e)}"
        )

@router.put("/{product_id}/quotes/{quote_id}/reject", response_model=Quote)
async def reject_quote(
    product_id: int,
    quote_id: int,
    rejection_reason: str = Query(..., description="سبب الرفض"),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """رفض عرض سعر"""
    try:
        # التحقق من وجود العرض والمنتج
        quote = db.query(Quote).filter(
            Quote.id == quote_id,
            Quote.custom_product_id == product_id
        ).first()
        
        if not quote:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="عرض السعر غير موجود"
            )
        
        # التحقق من الصلاحية
        product = db.query(CustomProduct).filter(CustomProduct.id == product_id).first()
        if not current_user.get("is_admin") and product.user_id != current_user.get("user_id"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="غير مصرح برفض هذا العرض"
            )
        
        # التحقق من صلاحية الرفض
        if quote.status not in [QuoteStatus.SENT, QuoteStatus.DRAFT]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"لا يمكن رفض عرض بحالة {quote.status}"
            )
        
        # رفض العرض
        quote.status = QuoteStatus.REJECTED
        quote.customer_rejected_at = datetime.utcnow()
        quote.customer_notes = rejection_reason
        
        db.commit()
        db.refresh(quote)
        
        # إرسال إشعار للمصنّع
        await NotificationService.send_to_manufacturer(
            quote.manufacturer_id,
            "quote_rejected",
            f"تم رفض عرض السعر رقم: {quote.quote_number}",
            {"custom_product_id": product.id, "quote_id": quote.id, "reason": rejection_reason}
        )
        
        return quote
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في رفض العرض: {str(e)}"
        )

# ========== رفع الملفات ==========

@router.post("/{product_id}/upload-design")
async def upload_design_file(
    product_id: int,
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """رفع ملف تصميم لمنتج مخصص"""
    try:
        # التحقق من وجود المنتج والصلاحية
        product = db.query(CustomProduct).filter(CustomProduct.id == product_id).first()
        
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="المنتج المخصص غير موجود"
            )
        
        if not current_user.get("is_admin") and product.user_id != current_user.get("user_id"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="غير مصرح برفع ملفات لهذا المنتج"
            )
        
        # التحقق من نوع الملف
        allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
        if file.content_type not in allowed_types:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="نوع الملف غير مدعوم. الأنواع المسموحة: JPG, PNG, GIF, PDF, DOCX"
            )
        
        # رفع الملف
        file_handler = FileHandler()
        uploaded_file = await file_handler.upload_file(
            file=file,
            folder=f"custom-products/{product_id}/designs",
            allowed_types=allowed_types,
            max_size=10 * 1024 * 1024  # 10MB
        )
        
        # تحديث المنتج بملف التصميم
        current_files = product.design_files or []
        current_files.append(uploaded_file)
        product.design_files = current_files
        product.updated_at = datetime.utcnow()
        
        db.commit()
        
        return {
            "message": "تم رفع ملف التصميم بنجاح",
            "file_info": uploaded_file
        }
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في رفع ملف التصميم: {str(e)}"
        )

@router.delete("/{product_id}/design-files/{file_id}")
async def delete_design_file(
    product_id: int,
    file_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """حذف ملف تصميم من منتج مخصص"""
    try:
        # التحقق من وجود المنتج والصلاحية
        product = db.query(CustomProduct).filter(CustomProduct.id == product_id).first()
        
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="المنتج المخصص غير موجود"
            )
        
        if not current_user.get("is_admin") and product.user_id != current_user.get("user_id"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="غير مصرح بحذف ملفات هذا المنتج"
            )
        
        # البحث عن الملف وحذفه
        file_handler = FileHandler()
        current_files = product.design_files or []
        
        file_to_remove = None
        for file_info in current_files:
            if file_info.get('id') == file_id:
                file_to_remove = file_info
                break
        
        if not file_to_remove:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="الملف غير موجود"
            )
        
        # حذف الملف من التخزين
        await file_handler.delete_file(file_to_remove.get('path'))
        
        # إزالة الملف من قائمة المنتج
        current_files = [f for f in current_files if f.get('id') != file_id]
        product.design_files = current_files
        product.updated_at = datetime.utcnow()
        
        db.commit()
        
        return {"message": "تم حذف ملف التصميم بنجاح"}
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في حذف ملف التصميم: {str(e)}"
        )

# ========== محاكاة التسعير ==========

@router.post("/pricing/simulate", response_model=PricingSimulationResponse)
async def simulate_pricing(
    simulation_data: PricingSimulationRequest,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """محاكاة تسعير المنتج المخصص"""
    try:
        pricing_engine = PricingEngine(db)
        
        # العثور على المصنّعين المناسبين
        suitable_manufacturers = QuoteService.find_suitable_manufacturers_by_specs(
            simulation_data.specifications,
            simulation_data.material_preferences
        )
        
        # اختيار المصنّع المفضل أو أول مصنّع مناسب
        manufacturer_id = simulation_data.manufacturer_id or (
            suitable_manufacturers[0].id if suitable_manufacturers else None
        )
        
        if not manufacturer_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="لا يوجد مصنّعين مناسبين لهذه المواصفات"
            )
        
        # حساب التقدير
        estimation = await pricing_engine.calculate_price_estimate(
            specifications=simulation_data.specifications,
            quantity=simulation_data.quantity,
            urgency_level=simulation_data.urgency_level,
            manufacturer_id=manufacturer_id
        )
        
        return pricing_engine.format_simulation_response(estimation)
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في محاكاة التسعير: {str(e)}"
        )

@router.post("/production-time/estimate", response_model=ProductionTimeEstimateResponse)
async def estimate_production_time(
    estimate_data: ProductionTimeEstimateRequest,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """تقدير وقت الإنتاج"""
    try:
        production_tracker = ProductionTracker(db)
        
        # العثور على المصنّع المناسب
        manufacturer = None
        if estimate_data.manufacturer_id:
            manufacturer = db.query(Manufacturer).filter(
                Manufacturer.id == estimate_data.manufacturer_id
            ).first()
        
        if not manufacturer:
            # العثور على أفضل مصنّع متاح
            suitable_manufacturers = db.query(Manufacturer).filter(
                Manufacturer.status == "active",
                Manufacturer.verification_status == "verified"
            ).order_by(Manufacturer.overall_rating.desc()).all()
            
            if suitable_manufacturers:
                manufacturer = suitable_manufacturers[0]
        
        if not manufacturer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="لا يوجد مصنّعين متاحين"
            )
        
        # حساب التقدير
        estimation = await production_tracker.estimate_production_time(
            specifications=estimate_data.specifications,
            complexity_level=estimate_data.complexity_level,
            manufacturer=manufacturer,
            quantity=estimate_data.quantity,
            quality_requirements=estimate_data.quality_requirements
        )
        
        return production_tracker.format_time_estimate_response(estimation)
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في تقدير وقت الإنتاج: {str(e)}"
        )

# ========== إحصائيات ولوحات التحكم ==========

@router.get("/analytics/summary")
async def get_custom_products_summary(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """إحصائيات المنتجات المخصصة"""
    try:
        # تصفية حسب المستخدم (غير الأدمن)
        base_query = db.query(CustomProduct)
        if not current_user.get("is_admin"):
            base_query = base_query.filter(CustomProduct.user_id == current_user.get("user_id"))
        
        # الإحصائيات العامة
        total_count = base_query.count()
        
        # الإحصائيات حسب الحالة
        status_stats = {}
        for status in CustomProductStatus:
            count = base_query.filter(CustomProduct.status == status).count()
            status_stats[status] = count
        
        # معدل التسليم في الوقت المحدد
        delivered_products = base_query.filter(CustomProduct.status == CustomProductStatus.DELIVERED).all()
        on_time_count = 0
        total_delivery_time = 0
        
        for product in delivered_products:
            if product.estimated_production_time and product.delivered_at and product.submitted_at:
                actual_time = (product.delivered_at - product.submitted_at).days
                if actual_time <= product.estimated_production_time:
                    on_time_count += 1
                total_delivery_time += actual_time
        
        on_time_delivery_rate = (on_time_count / len(delivered_products) * 100) if delivered_products else 0
        avg_production_time = (total_delivery_time / len(delivered_products)) if delivered_products else None
        
        # إحصائيات إضافية
        urgent_orders_count = base_query.filter(CustomProduct.rush_order == True).count()
        
        # إحصائيات العروض
        base_quote_query = db.query(Quote).join(CustomProduct)
        if not current_user.get("is_admin"):
            base_quote_query = base_quote_query.filter(CustomProduct.user_id == current_user.get("user_id"))
        
        quote_stats = {
            'total_count': base_quote_query.count(),
            'accepted_count': base_quote_query.filter(Quote.status == QuoteStatus.ACCEPTED).count(),
            'rejected_count': base_quote_query.filter(Quote.status == QuoteStatus.REJECTED).count(),
            'pending_count': base_quote_query.filter(Quote.status == QuoteStatus.SENT).count(),
            'expired_count': base_quote_query.filter(Quote.valid_until < datetime.utcnow()).count()
        }
        
        # متوسط قيم العروض المقبولة
        accepted_quotes = base_quote_query.filter(Quote.status == QuoteStatus.ACCEPTED).all()
        avg_amount = sum(q.total_amount for q in accepted_quotes) / len(accepted_quotes) if accepted_quotes else None
        
        # متوسط وقت الاستجابة
        response_times = []
        for quote in accepted_quotes:
            if quote.sent_at and quote.customer_accepted_at:
                response_time = (quote.customer_accepted_at - quote.sent_at).days
                response_times.append(response_time)
        
        avg_response_time = sum(response_times) / len(response_times) if response_times else None
        
        return {
            'total_products': total_count,
            'status_breakdown': status_stats,
            'urgent_orders': urgent_orders_count,
            'on_time_delivery_rate': on_time_delivery_rate,
            'average_production_time': avg_production_time,
            'quote_stats': {
                **quote_stats,
                'average_amount': avg_amount,
                'response_time_avg': avg_response_time
            }
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في جلب الإحصائيات: {str(e)}"
        )

@router.get("/analytics/performance-metrics")
async def get_performance_metrics(
    date_from: Optional[datetime] = Query(None, description="تاريخ البداية"),
    date_to: Optional[datetime] = Query(None, description="تاريخ النهاية"),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """مقاييس الأداء للمنتجات المخصصة"""
    try:
        # تصفية حسب التاريخ
        base_query = db.query(CustomProduct)
        if date_from:
            base_query = base_query.filter(CustomProduct.created_at >= date_from)
        if date_to:
            base_query = base_query.filter(CustomProduct.created_at <= date_to)
        
        if not current_user.get("is_admin"):
            base_query = base_query.filter(CustomProduct.user_id == current_user.get("user_id"))
        
        # إحصائيات شهرية
        monthly_stats = {}
        products = base_query.all()
        
        for product in products:
            month_key = product.created_at.strftime("%Y-%m")
            if month_key not in monthly_stats:
                monthly_stats[month_key] = {
                    'total': 0,
                    'completed': 0,
                    'in_progress': 0,
                    'cancelled': 0
                }
            
            monthly_stats[month_key]['total'] += 1
            
            if product.status == CustomProductStatus.DELIVERED:
                monthly_stats[month_key]['completed'] += 1
            elif product.status in [CustomProductStatus.PRODUCTION, CustomProductStatus.QUALITY_CHECK]:
                monthly_stats[month_key]['in_progress'] += 1
            elif product.status in [CustomProductStatus.CANCELLED, CustomProductStatus.REJECTED]:
                monthly_stats[month_key]['cancelled'] += 1
        
        # معدلات التحويل
        total_rfqs = base_query.filter(CustomProduct.status != CustomProductStatus.DRAFT).count()
        total_quotes = db.query(Quote).join(CustomProduct)
        if date_from:
            total_quotes = total_quotes.filter(CustomProduct.created_at >= date_from)
        if date_to:
            total_quotes = total_quotes.filter(CustomProduct.created_at <= date_to)
        if not current_user.get("is_admin"):
            total_quotes = total_quotes.filter(CustomProduct.user_id == current_user.get("user_id"))
        
        total_quotes_count = total_quotes.count()
        accepted_quotes = total_quotes.filter(Quote.status == QuoteStatus.ACCEPTED).count()
        
        conversion_rates = {
            'rfq_to_quote': (total_quotes_count / total_rfqs * 100) if total_rfqs > 0 else 0,
            'quote_to_acceptance': (accepted_quotes / total_quotes_count * 100) if total_quotes_count > 0 else 0
        }
        
        return {
            'monthly_performance': monthly_stats,
            'conversion_rates': conversion_rates,
            'period': {
                'from': date_from.isoformat() if date_from else None,
                'to': date_to.isoformat() if date_to else None
            }
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"خطأ في جلب مقاييس الأداء: {str(e)}"
        )

# تسجيل المسارات في التطبيق الرئيسي
def include_custom_products_routes(app):
    """تسجيل مسارات المنتجات المخصصة في تطبيق FastAPI"""
    app.include_router(router, prefix="/api")