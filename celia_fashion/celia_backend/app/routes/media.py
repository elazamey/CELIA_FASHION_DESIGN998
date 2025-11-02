"""
مسارات إدارة الوسائط - CELIA FASHION
عرض، رفع، وإدارة الصور والفيديوهات مع تحسين تلقائي
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_, desc
from typing import List, Optional, Dict, Any, Union
from math import ceil
from datetime import datetime, timedelta
import os
import shutil
from pathlib import Path

from ..database import get_db
from ..auth import get_current_admin_user, get_current_active_user
from ..schemas import (
    MediaFile, MediaFileCreate, MediaFileUpdate, MediaFileListResponse,
    MediaOptimizationRequest, BulkMediaOperation, MediaSearchRequest,
    ErrorResponse, ValidationErrorResponse
)
from ..utils.media_handler import (
    MediaHandler, ImageProcessor, VideoProcessor, CDNManager,
    validate_media_file, optimize_image, create_thumbnails,
    get_media_metadata, bulk_process_images
)

router = APIRouter(prefix="/api/admin/media", tags=["إدارة الوسائط"])

# ==================== رفع الوسائط ====================

@router.post("/upload", response_model=MediaFile)
async def upload_media_files(
    files: List[UploadFile] = File(..., description="الملفات المراد رفعها"),
    folder: Optional[str] = Query(None, description="مجلد التخزين"),
    auto_optimize: bool = Query(True, description="تحسين تلقائي"),
    create_thumbnails: bool = Query(True, description="إنشاء صور مصغرة"),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """رفع ملفات متعددة مع تحسين تلقائي"""
    
    media_handler = MediaHandler(db)
    uploaded_files = []
    errors = []
    
    for file in files:
        try:
            # التحقق من صحة الملف
            validation_result = await validate_media_file(file)
            if not validation_result['is_valid']:
                errors.append({
                    'file': file.filename,
                    'error': validation_result['error']
                })
                continue
            
            # رفع الملف
            media_file = await media_handler.upload_file(
                file=file,
                folder=folder,
                user_id=current_user.id,
                auto_optimize=auto_optimize,
                create_thumbnails=create_thumbnails
            )
            
            uploaded_files.append(media_file)
            
        except Exception as e:
            errors.append({
                'file': file.filename,
                'error': str(e)
            })
    
    return {
        'uploaded_files': uploaded_files,
        'errors': errors,
        'total_uploaded': len(uploaded_files),
        'total_errors': len(errors)
    }

@router.post("/upload/single", response_model=MediaFile)
async def upload_single_media_file(
    file: UploadFile = File(..., description="الملف المراد رفعه"),
    folder: Optional[str] = Query(None, description="مجلد التخزين"),
    alt_text: Optional[str] = Query(None, description="النص البديل"),
    tags: Optional[List[str]] = Query(None, description="العلامات"),
    auto_optimize: bool = Query(True, description="تحسين تلقائي"),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """رفع ملف واحد مع بيانات إضافية"""
    
    media_handler = MediaHandler(db)
    
    return await media_handler.upload_file(
        file=file,
        folder=folder,
        user_id=current_user.id,
        alt_text=alt_text,
        tags=tags,
        auto_optimize=auto_optimize
    )

# ==================== إدارة الملفات ====================

@router.get("/files", response_model=MediaFileListResponse)
async def get_media_files(
    db: Session = Depends(get_db),
    skip: int = Query(0, ge=0, description="عدد الملفات المراد تجاوزها"),
    limit: int = Query(20, ge=1, le=100, description="عدد الملفات في الصفحة"),
    media_type: Optional[str] = Query(None, description="نوع الملف (image/video/audio)"),
    folder: Optional[str] = Query(None, description="مجلد محدد"),
    format: Optional[str] = Query(None, description="صيغة الملف"),
    size_range: Optional[str] = Query(None, description="نطاق الحجم (small/medium/large)"),
    search: Optional[str] = Query(None, description="البحث في أسماء الملفات"),
    tags: Optional[List[str]] = Query(None, description="العلامات"),
    sort_by: str = Query("created_at", regex="^(created_at|file_size|name|file_type)$", description="ترتيب حسب"),
    sort_order: str = Query("desc", regex="^(asc|desc)$", description="ترتيب تصاعدي أو تنازلي"),
    current_user = Depends(get_current_admin_user)
):
    """الحصول على قائمة الملفات مع الفلاتر"""
    
    media_handler = MediaHandler(db)
    
    return await media_handler.get_files(
        skip=skip,
        limit=limit,
        media_type=media_type,
        folder=folder,
        format=format,
        size_range=size_range,
        search=search,
        tags=tags,
        sort_by=sort_by,
        sort_order=sort_order
    )

@router.get("/files/{file_id}", response_model=MediaFile)
async def get_media_file(
    file_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """الحصول على ملف محدد"""
    
    media_handler = MediaHandler(db)
    file = await media_handler.get_file(file_id)
    
    if not file:
        raise HTTPException(status_code=404, detail="الملف غير موجود")
    
    return file

@router.put("/files/{file_id}", response_model=MediaFile)
async def update_media_file(
    file_id: int,
    file_data: MediaFileUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """تعديل بيانات الملف"""
    
    media_handler = MediaHandler(db)
    updated_file = await media_handler.update_file(file_id, file_data)
    
    if not updated_file:
        raise HTTPException(status_code=404, detail="الملف غير موجود")
    
    return updated_file

@router.delete("/files/{file_id}")
async def delete_media_file(
    file_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """حذف ملف"""
    
    media_handler = MediaHandler(db)
    success = await media_handler.delete_file(file_id)
    
    if not success:
        raise HTTPException(status_code=404, detail="الملف غير موجود")
    
    return {"message": "تم حذف الملف بنجاح"}

@router.delete("/files")
async def delete_multiple_files(
    file_ids: List[int],
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """حذف ملفات متعددة"""
    
    media_handler = MediaHandler(db)
    deleted_count = await media_handler.delete_multiple_files(file_ids)
    
    return {
        "message": f"تم حذف {deleted_count} ملف بنجاح",
        "deleted_count": deleted_count
    }

# ==================== البحث والفلترة ====================

@router.post("/search")
async def search_media_files(
    search_request: MediaSearchRequest,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """بحث متقدم في الوسائط"""
    
    media_handler = MediaHandler(db)
    
    return await media_handler.search_files(
        query=search_request.query,
        media_type=search_request.media_type,
        folder=search_request.folder,
        tags=search_request.tags,
        date_range=search_request.date_range,
        size_range=search_request.size_range,
        limit=search_request.limit
    )

@router.get("/tags")
async def get_media_tags(
    folder: Optional[str] = Query(None, description="مجلد محدد"),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """الحصول على قائمة العلامات"""
    
    media_handler = MediaHandler(db)
    tags = await media_handler.get_tags(folder=folder)
    
    return {"tags": tags}

@router.get("/folders")
async def get_media_folders(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """الحصول على قائمة المجلدات"""
    
    media_handler = MediaHandler(db)
    folders = await media_handler.get_folders()
    
    return {"folders": folders}

# ==================== تحسين الوسائط ====================

@router.post("/optimize")
async def optimize_media_files(
    optimization_request: MediaOptimizationRequest,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """تحسين الصور والفيديوهات"""
    
    media_handler = MediaHandler(db)
    image_processor = ImageProcessor()
    
    results = []
    
    for file_id in optimization_request.file_ids:
        try:
            if optimization_request.optimization_type == "image_compression":
                result = await image_processor.compress_image(file_id, optimization_request.quality)
            elif optimization_request.optimization_type == "image_resize":
                result = await image_processor.resize_image(
                    file_id, 
                    optimization_request.width, 
                    optimization_request.height
                )
            elif optimization_request.optimization_type == "format_conversion":
                result = await image_processor.convert_format(
                    file_id, 
                    optimization_request.target_format
                )
            else:
                result = await media_handler.optimize_file(file_id, optimization_request)
            
            results.append({
                "file_id": file_id,
                "success": True,
                "result": result
            })
            
        except Exception as e:
            results.append({
                "file_id": file_id,
                "success": False,
                "error": str(e)
            })
    
    return {
        "optimization_results": results,
        "total_processed": len(optimization_request.file_ids),
        "successful": len([r for r in results if r["success"]])
    }

@router.post("/bulk-optimize")
async def bulk_optimize_images(
    operation: BulkMediaOperation,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """تحسين مجمع للصور"""
    
    image_processor = ImageProcessor()
    
    if operation.operation_type == "compress":
        results = await bulk_process_images(
            file_ids=operation.file_ids,
            operation="compress",
            quality=operation.parameters.get("quality", 80),
            max_width=operation.parameters.get("max_width", 1920),
            max_height=operation.parameters.get("max_height", 1080)
        )
    elif operation.operation_type == "resize":
        results = await bulk_process_images(
            file_ids=operation.file_ids,
            operation="resize",
            width=operation.parameters.get("width", 800),
            height=operation.parameters.get("height", 600)
        )
    elif operation.operation_type == "watermark":
        results = await bulk_process_images(
            file_ids=operation.file_ids,
            operation="watermark",
            watermark_text=operation.parameters.get("watermark_text", ""),
            position=operation.parameters.get("position", "bottom-right")
        )
    else:
        raise HTTPException(status_code=400, detail="نوع العملية غير مدعوم")
    
    return results

@router.get("/optimization/suggestions/{file_id}")
async def get_optimization_suggestions(
    file_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """الحصول على اقتراحات التحسين"""
    
    media_handler = MediaHandler(db)
    suggestions = await media_handler.get_optimization_suggestions(file_id)
    
    return suggestions

# ==================== إدارة المجلدات ====================

@router.post("/folders")
async def create_media_folder(
    folder_name: str,
    parent_folder: Optional[str] = Query(None, description="المجلد الأب"),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """إنشاء مجلد جديد"""
    
    media_handler = MediaHandler(db)
    folder = await media_handler.create_folder(folder_name, parent_folder)
    
    return folder

@router.put("/folders/{folder_path}")
async def rename_media_folder(
    folder_path: str,
    new_name: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """إعادة تسمية مجلد"""
    
    media_handler = MediaHandler(db)
    folder = await media_handler.rename_folder(folder_path, new_name)
    
    return folder

@router.delete("/folders/{folder_path}")
async def delete_media_folder(
    folder_path: str,
    force: bool = Query(False, description="حذف قسري حتى لو كان غير فارغ"),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """حذف مجلد"""
    
    media_handler = MediaHandler(db)
    result = await media_handler.delete_folder(folder_path, force)
    
    return result

# ==================== الإحصائيات والتقارير ====================

@router.get("/stats")
async def get_media_stats(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """إحصائيات الوسائط"""
    
    media_handler = MediaHandler(db)
    stats = await media_handler.get_stats()
    
    return stats

@router.get("/usage")
async def get_media_usage(
    time_range: str = Query("30d", description="النطاق الزمني"),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """استخدام الوسائط"""
    
    media_handler = MediaHandler(db)
    usage = await media_handler.get_usage_stats(time_range)
    
    return usage

# ==================== CDN وإدارة التخزين ====================

@router.get("/cdn/urls/{file_id}")
async def get_cdn_urls(
    file_id: int,
    transformations: Optional[str] = Query(None, description="التحويلات المطلوبة"),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """الحصول على روابط CDN للملف"""
    
    cdn_manager = CDNManager()
    urls = await cdn_manager.generate_urls(file_id, transformations)
    
    return urls

@router.post("/cdn/refresh")
async def refresh_cdn_cache(
    file_ids: List[int],
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """تحديث ذاكرة التخزين المؤقت"""
    
    cdn_manager = CDNManager()
    refreshed_count = await cdn_manager.refresh_cache(file_ids)
    
    return {
        "message": f"تم تحديث {refreshed_count} رابط",
        "refreshed_count": refreshed_count
    }

# ==================== المعاينة والتحميل ====================

@router.get("/preview/{file_id}")
async def get_media_preview(
    file_id: int,
    preview_type: str = Query("thumbnail", description="نوع المعاينة"),
    size: Optional[str] = Query("medium", description="حجم المعاينة"),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """معاينة الملف"""
    
    media_handler = MediaHandler(db)
    preview_url = await media_handler.get_preview_url(file_id, preview_type, size)
    
    return {"preview_url": preview_url}

@router.get("/download/{file_id}")
async def download_media_file(
    file_id: int,
    original: bool = Query(False, description="تحميل الملف الأصلي"),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """تحميل ملف"""
    
    media_handler = MediaHandler(db)
    download_info = await media_handler.get_download_info(file_id, original)
    
    return download_info

@router.post("/batch-download")
async def batch_download_files(
    file_ids: List[int],
    format: str = Query("zip", description="تنسيق التحميل"),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """تحميل مجمع للملفات"""
    
    media_handler = MediaHandler(db)
    download_info = await media_handler.create_batch_download(file_ids, format)
    
    return download_info

# ==================== التحكم في الوصول ====================

@router.put("/files/{file_id}/permissions")
async def update_file_permissions(
    file_id: int,
    is_public: bool,
    allowed_users: Optional[List[int]] = Query(None, description="المستخدمون المسموحون"),
    allowed_roles: Optional[List[str]] = Query(None, description="الأدوار المسموح بها"),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    """تحديث صلاحيات الملف"""
    
    media_handler = MediaHandler(db)
    result = await media_handler.update_permissions(
        file_id, is_public, allowed_users, allowed_roles
    )
    
    return result

@router.get("/public")
async def get_public_media_files(
    limit: int = Query(20, description="عدد الملفات"),
    media_type: Optional[str] = Query(None, description="نوع الملف"),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    """الملفات العامة المتاحة"""
    
    media_handler = MediaHandler(db)
    files = await media_handler.get_public_files(limit=limit, media_type=media_type)
    
    return {"files": files}