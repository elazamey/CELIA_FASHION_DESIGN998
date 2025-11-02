"""
معالج الوسائط المتقدم - CELIA FASHION
معالجة الصور والفيديوهات مع تحسين تلقائي وCDN
"""

import os
import shutil
import mimetypes
from pathlib import Path
from typing import List, Optional, Dict, Any, Tuple, Union
from datetime import datetime, timedelta
import uuid
import hashlib
from io import BytesIO
from PIL import Image, ImageOps, ImageFilter
import cv2
import numpy as np
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc, asc, func
import aiofiles
import aiohttp
from app.models import MediaFile, User
# from app.schemas import MediaFileCreate, MediaFileUpdate, MediaFileListResponse  # معطل مؤقتاً

class MediaFileCreate:
    pass

class MediaFileUpdate:
    pass

class MediaFileListResponse:
    pass
import logging

# إعداد التسجيل
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ==================== مكونات النظام ====================

class MediaHandler:
    """معالج الوسائط الرئيسي"""
    
    def __init__(self, db: Session):
        self.db = db
        self.upload_dir = Path("media/uploads")
        self.thumbnail_dir = Path("media/thumbnails")
        self.cdn_base_url = os.getenv("CDN_BASE_URL", "https://cdn.celiafashion.com")
        self.max_file_size = 50 * 1024 * 1024  # 50MB
        self.allowed_image_types = {"image/jpeg", "image/png", "image/webp", "image/gif"}
        self.allowed_video_types = {"video/mp4", "video/webm", "video/quicktime", "video/x-msvideo"}
        self.allowed_audio_types = {"audio/mpeg", "audio/wav", "audio/mp3", "audio/aac"}
        
        # إنشاء المجلدات
        self.upload_dir.mkdir(parents=True, exist_ok=True)
        self.thumbnail_dir.mkdir(parents=True, exist_ok=True)
    
    async def upload_file(
        self,
        file,
        folder: Optional[str] = None,
        user_id: Optional[int] = None,
        alt_text: Optional[str] = None,
        tags: Optional[List[str]] = None,
        auto_optimize: bool = True,
        create_thumbnails: bool = True
    ) -> MediaFile:
        """رفع ملف مع تحسين تلقائي"""
        
        # التحقق من صحة الملف
        validation_result = await validate_media_file(file)
        if not validation_result['is_valid']:
            raise ValueError(validation_result['error'])
        
        # تحديد نوع الملف
        file_type = self._determine_file_type(file.content_type)
        file_extension = Path(file.filename).suffix.lower()
        
        # إنشاء اسم فريد للملف
        file_uuid = str(uuid.uuid4())
        safe_filename = f"{file_uuid}{file_extension}"
        
        # مجلد التخزين
        storage_folder = folder or "general"
        file_path = self.upload_dir / storage_folder / safe_filename
        
        # إنشاء مجلد التخزين
        file_path.parent.mkdir(parents=True, exist_ok=True)
        
        # حفظ الملف
        async with aiofiles.open(file_path, 'wb') as f:
            content = await file.read()
            await f.write(content)
        
        # حساب حجم الملف
        file_size = len(content)
        
        # إنشاء hash للملف
        file_hash = hashlib.md5(content).hexdigest()
        
        # معالجة الصورة/الفيديو
        processed_path = None
        thumbnail_path = None
        
        if file_type == "image" and auto_optimize:
            processed_path = await self._optimize_image(file_path, file_uuid)
            
        elif file_type == "video":
            thumbnail_path = await self._create_video_thumbnail(file_path, file_uuid)
        
        # إنشاء Thumbnails
        if file_type == "image" and create_thumbnails:
            thumbnail_path = await create_thumbnails(file_path, file_uuid)
        
        # إنشاء سجل قاعدة البيانات
        media_file = MediaFile(
            filename=safe_filename,
            original_filename=file.filename,
            file_path=str(file_path),
            file_type=file_type,
            mime_type=file.content_type,
            file_size=file_size,
            file_hash=file_hash,
            folder=storage_folder,
            alt_text=alt_text,
            tags=tags or [],
            processed_path=str(processed_path) if processed_path else None,
            thumbnail_path=str(thumbnail_path) if thumbnail_path else None,
            uploaded_by=user_id,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
            is_optimized=auto_optimize,
            has_thumbnails=create_thumbnails
        )
        
        self.db.add(media_file)
        self.db.commit()
        self.db.refresh(media_file)
        
        # رفع إلى CDN
        await self._upload_to_cdn(media_file)
        
        logger.info(f"تم رفع الملف بنجاح: {file.filename}")
        return media_file
    
    async def get_files(
        self,
        skip: int = 0,
        limit: int = 20,
        media_type: Optional[str] = None,
        folder: Optional[str] = None,
        format: Optional[str] = None,
        size_range: Optional[str] = None,
        search: Optional[str] = None,
        tags: Optional[List[str]] = None,
        sort_by: str = "created_at",
        sort_order: str = "desc"
    ) -> Dict[str, Any]:
        """الحصول على قائمة الملفات مع الفلاتر"""
        
        query = self.db.query(MediaFile)
        
        # تطبيق الفلاتر
        if media_type:
            query = query.filter(MediaFile.file_type == media_type)
        
        if folder:
            query = query.filter(MediaFile.folder == folder)
        
        if format:
            query = query.filter(MediaFile.mime_type.like(f"%{format}%"))
        
        if size_range:
            if size_range == "small":
                query = query.filter(MediaFile.file_size < 1024 * 1024)  # < 1MB
            elif size_range == "medium":
                query = query.filter(
                    and_(
                        MediaFile.file_size >= 1024 * 1024,
                        MediaFile.file_size < 10 * 1024 * 1024
                    )
                )
            elif size_range == "large":
                query = query.filter(MediaFile.file_size >= 10 * 1024 * 1024)
        
        if search:
            query = query.filter(
                or_(
                    MediaFile.filename.contains(search),
                    MediaFile.original_filename.contains(search),
                    MediaFile.alt_text.contains(search)
                )
            )
        
        if tags:
            query = query.filter(MediaFile.tags.op('&&')(tags))
        
        # الترتيب
        order_column = getattr(MediaFile, sort_by, MediaFile.created_at)
        if sort_order == "desc":
            query = query.order_by(desc(order_column))
        else:
            query = query.order_by(asc(order_column))
        
        # عدد الإجمالي
        total = query.count()
        
        # الحصول على النتائج
        files = query.offset(skip).limit(limit).all()
        
        # حساب معلومات الصفحات
        total_pages = (total + limit - 1) // limit
        current_page = (skip // limit) + 1
        
        return {
            "files": files,
            "total": total,
            "page": current_page,
            "per_page": limit,
            "pages": total_pages,
            "has_next": current_page < total_pages,
            "has_prev": current_page > 1
        }
    
    async def get_file(self, file_id: int) -> Optional[MediaFile]:
        """الحصول على ملف محدد"""
        return self.db.query(MediaFile).filter(MediaFile.id == file_id).first()
    
    async def update_file(self, file_id: int, file_data: MediaFileUpdate) -> Optional[MediaFile]:
        """تحديث بيانات الملف"""
        file = await self.get_file(file_id)
        if not file:
            return None
        
        # تحديث الحقول
        update_data = file_data.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(file, field, value)
        
        file.updated_at = datetime.utcnow()
        self.db.commit()
        self.db.refresh(file)
        
        return file
    
    async def delete_file(self, file_id: int) -> bool:
        """حذف ملف"""
        file = await self.get_file(file_id)
        if not file:
            return False
        
        try:
            # حذف الملفات من التخزين
            file_paths = [file.file_path]
            if file.processed_path:
                file_paths.append(file.processed_path)
            if file.thumbnail_path:
                file_paths.append(file.thumbnail_path)
            
            for path in file_paths:
                if os.path.exists(path):
                    os.remove(path)
            
            # حذف من قاعدة البيانات
            self.db.delete(file)
            self.db.commit()
            
            # حذف من CDN
            await self._delete_from_cdn(file_id)
            
            return True
            
        except Exception as e:
            logger.error(f"خطأ في حذف الملف: {e}")
            return False
    
    async def delete_multiple_files(self, file_ids: List[int]) -> int:
        """حذف ملفات متعددة"""
        deleted_count = 0
        
        for file_id in file_ids:
            if await self.delete_file(file_id):
                deleted_count += 1
        
        return deleted_count
    
    async def search_files(
        self,
        query: str,
        media_type: Optional[str] = None,
        folder: Optional[str] = None,
        tags: Optional[List[str]] = None,
        date_range: Optional[Dict[str, str]] = None,
        size_range: Optional[str] = None,
        limit: int = 50
    ) -> List[MediaFile]:
        """بحث متقدم في الملفات"""
        
        search_query = self.db.query(MediaFile)
        
        # البحث النصي
        search_query = search_query.filter(
            or_(
                MediaFile.filename.contains(query),
                MediaFile.original_filename.contains(query),
                MediaFile.alt_text.contains(query),
                MediaFile.tags.contains([query])
            )
        )
        
        # تطبيق الفلاتر
        if media_type:
            search_query = search_query.filter(MediaFile.file_type == media_type)
        
        if folder:
            search_query = search_query.filter(MediaFile.folder == folder)
        
        if tags:
            search_query = search_query.filter(MediaFile.tags.op('&&')(tags))
        
        if date_range:
            if 'start' in date_range:
                search_query = search_query.filter(
                    MediaFile.created_at >= datetime.fromisoformat(date_range['start'])
                )
            if 'end' in date_range:
                search_query = search_query.filter(
                    MediaFile.created_at <= datetime.fromisoformat(date_range['end'])
                )
        
        if size_range:
            if size_range == "small":
                search_query = search_query.filter(MediaFile.file_size < 1024 * 1024)
            elif size_range == "medium":
                search_query = search_query.filter(
                    and_(
                        MediaFile.file_type >= 1024 * 1024,
                        MediaFile.file_size < 10 * 1024 * 1024
                    )
                )
            elif size_range == "large":
                search_query = search_query.filter(MediaFile.file_size >= 10 * 1024 * 1024)
        
        return search_query.limit(limit).all()
    
    async def get_tags(self, folder: Optional[str] = None) -> List[str]:
        """الحصول على قائمة العلامات"""
        query = self.db.query(MediaFile.tags).distinct()
        
        if folder:
            query = query.filter(MediaFile.folder == folder)
        
        results = query.all()
        all_tags = []
        for result in results:
            all_tags.extend(result[0])
        
        return list(set(all_tags))  # إزالة التكرار
    
    async def get_folders(self) -> List[str]:
        """الحصول على قائمة المجلدات"""
        results = self.db.query(MediaFile.folder).distinct().all()
        return [result[0] for result in results if result[0]]
    
    async def get_stats(self) -> Dict[str, Any]:
        """إحصائيات الوسائط"""
        
        total_files = self.db.query(MediaFile).count()
        total_size = self.db.query(func.sum(MediaFile.file_size)).scalar() or 0
        
        # إحصائيات حسب النوع
        type_stats = {}
        for file_type in ['image', 'video', 'audio']:
            count = self.db.query(MediaFile).filter(MediaFile.file_type == file_type).count()
            type_stats[file_type] = count
        
        # إحصائيات حسب الحجم
        size_stats = {
            'small': self.db.query(MediaFile).filter(MediaFile.file_size < 1024 * 1024).count(),
            'medium': self.db.query(MediaFile).filter(
                and_(
                    MediaFile.file_size >= 1024 * 1024,
                    MediaFile.file_size < 10 * 1024 * 1024
                )
            ).count(),
            'large': self.db.query(MediaFile).filter(MediaFile.file_size >= 10 * 1024 * 1024).count()
        }
        
        # الملفات الحديثة
        recent_files = self.db.query(MediaFile).filter(
            MediaFile.created_at >= datetime.utcnow() - timedelta(days=30)
        ).count()
        
        return {
            'total_files': total_files,
            'total_size_mb': round(total_size / (1024 * 1024), 2),
            'type_stats': type_stats,
            'size_stats': size_stats,
            'recent_files_30_days': recent_files
        }
    
    async def _determine_file_type(self, mime_type: str) -> str:
        """تحديد نوع الملف"""
        if mime_type in self.allowed_image_types:
            return "image"
        elif mime_type in self.allowed_video_types:
            return "video"
        elif mime_type in self.allowed_audio_types:
            return "audio"
        else:
            return "other"
    
    async def _optimize_image(self, file_path: Path, file_uuid: str) -> Optional[Path]:
        """تحسين الصورة"""
        try:
            image_processor = ImageProcessor()
            optimized_path = await image_processor.compress_image(
                str(file_path),
                quality=85,
                max_width=1920,
                max_height=1080
            )
            return Path(optimized_path)
        except Exception as e:
            logger.error(f"خطأ في تحسين الصورة: {e}")
            return None
    
    async def _create_video_thumbnail(self, file_path: Path, file_uuid: str) -> Optional[Path]:
        """إنشاء صورة مصغرة للفيديو"""
        try:
            video_processor = VideoProcessor()
            thumbnail_path = await video_processor.extract_thumbnail(
                str(file_path),
                output_dir=str(self.thumbnail_dir)
            )
            return Path(thumbnail_path)
        except Exception as e:
            logger.error(f"خطأ في إنشاء صورة مصغرة للفيديو: {e}")
            return None
    
    async def _upload_to_cdn(self, media_file: MediaFile):
        """رفع الملف إلى CDN"""
        try:
            cdn_manager = CDNManager()
            await cdn_manager.upload_file(media_file)
        except Exception as e:
            logger.error(f"خطأ في رفع الملف إلى CDN: {e}")
    
    async def _delete_from_cdn(self, file_id: int):
        """حذف الملف من CDN"""
        try:
            cdn_manager = CDNManager()
            await cdn_manager.delete_file(file_id)
        except Exception as e:
            logger.error(f"خطأ في حذف الملف من CDN: {e}")


class ImageProcessor:
    """معالج الصور المتقدم"""
    
    def __init__(self):
        self.supported_formats = {'JPEG', 'PNG', 'WEBP', 'GIF'}
        self.default_quality = 85
    
    async def compress_image(
        self,
        image_path: str,
        quality: int = 85,
        max_width: int = 1920,
        max_height: int = 1080,
        target_format: str = None
    ) -> str:
        """ضغط الصورة"""
        
        with Image.open(image_path) as img:
            # تحويل إلى RGB إذا لزم الأمر
            if img.mode in ('RGBA', 'LA', 'P'):
                img = img.convert('RGB')
            
            # تغيير الحجم إذا كانت كبيرة جداً
            if img.width > max_width or img.height > max_height:
                img.thumbnail((max_width, max_height), Image.Resampling.LANCZOS)
            
            # تحسين الصورة
            img = ImageOps.exif_transpose(img)
            img = img.filter(ImageFilter.UnsharpMask(radius=1, percent=150, threshold=3))
            
            # حفظ الصورة
            output_path = image_path.replace('.', f'_compressed.')
            
            save_kwargs = {'format': target_format or 'JPEG', 'quality': quality}
            if target_format == 'WEBP':
                save_kwargs['method'] = 6
            
            img.save(output_path, **save_kwargs)
            
            return output_path
    
    async def resize_image(
        self,
        image_path: str,
        width: int,
        height: int,
        maintain_aspect: bool = True
    ) -> str:
        """تغيير حجم الصورة"""
        
        with Image.open(image_path) as img:
            if maintain_aspect:
                img.thumbnail((width, height), Image.Resampling.LANCZOS)
            else:
                img = img.resize((width, height), Image.Resampling.LANCZOS)
            
            output_path = image_path.replace('.', f'_resized_{width}x{height}.')
            img.save(output_path, quality=90)
            
            return output_path
    
    async def convert_format(
        self,
        image_path: str,
        target_format: str,
        quality: int = 85
    ) -> str:
        """تحويل صيغة الصورة"""
        
        target_format = target_format.upper()
        if target_format not in self.supported_formats:
            raise ValueError(f"صيغة غير مدعومة: {target_format}")
        
        with Image.open(image_path) as img:
            # تحويل إلى RGB إذا لزم الأمر
            if img.mode in ('RGBA', 'LA', 'P') and target_format == 'JPEG':
                img = img.convert('RGB')
            
            # حفظ بالصيغة الجديدة
            output_path = image_path.replace(
                Path(image_path).suffix, 
                f'.{target_format.lower()}'
            )
            
            save_kwargs = {'quality': quality}
            if target_format == 'WEBP':
                save_kwargs['method'] = 6
            
            img.save(output_path, **save_kwargs)
            
            return output_path
    
    async def add_watermark(
        self,
        image_path: str,
        watermark_text: str,
        position: str = 'bottom-right',
        opacity: int = 128,
        font_size: int = 24
    ) -> str:
        """إضافة علامة مائية"""
        
        from PIL import ImageDraw, ImageFont
        
        with Image.open(image_path) as img:
            # إنشاء صورة للعلامة المائية
            watermark = Image.new('RGBA', img.size, (255, 255, 255, 0))
            draw = ImageDraw.Draw(watermark)
            
            try:
                font = ImageFont.truetype("arial.ttf", font_size)
            except:
                font = ImageFont.load_default()
            
            # حساب موقع النص
            bbox = draw.textbbox((0, 0), watermark_text, font=font)
            text_width = bbox[2] - bbox[0]
            text_height = bbox[3] - bbox[1]
            
            if position == 'bottom-right':
                x = img.width - text_width - 20
                y = img.height - text_height - 20
            elif position == 'bottom-left':
                x = 20
                y = img.height - text_height - 20
            elif position == 'top-right':
                x = img.width - text_width - 20
                y = 20
            elif position == 'top-left':
                x = 20
                y = 20
            else:  # center
                x = (img.width - text_width) // 2
                y = (img.height - text_height) // 2
            
            # رسم النص
            draw.text((x, y), watermark_text, font=font, fill=(255, 255, 255, opacity))
            
            # دمج العلامة المائية مع الصورة
            img = img.convert('RGBA')
            img = Image.alpha_composite(img, watermark)
            
            output_path = image_path.replace('.', f'_watermarked.')
            img.save(output_path)
            
            return output_path


class VideoProcessor:
    """معالج الفيديوهات"""
    
    def __init__(self):
        self.supported_formats = {'.mp4', '.webm', '.avi', '.mov', '.mkv'}
    
    async def extract_thumbnail(self, video_path: str, output_dir: str = None, timestamp: float = 1.0) -> str:
        """استخراج صورة مصغرة من الفيديو"""
        
        cap = cv2.VideoCapture(video_path)
        
        # الانتقال إلى الثانية المطلوبة
        cap.set(cv2.CAP_PROP_POS_MSEC, timestamp * 1000)
        
        ret, frame = cap.read()
        if not ret:
            cap.release()
            raise ValueError("لا يمكن استخراج إطار من الفيديو")
        
        # حفظ الصورة
        output_filename = f"thumb_{Path(video_path).stem}.jpg"
        output_path = os.path.join(output_dir or "thumbnails", output_filename)
        
        cv2.imwrite(output_path, frame)
        cap.release()
        
        return output_path
    
    async def get_video_info(self, video_path: str) -> Dict[str, Any]:
        """الحصول على معلومات الفيديو"""
        
        cap = cv2.VideoCapture(video_path)
        
        info = {
            'width': int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)),
            'height': int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)),
            'fps': cap.get(cv2.CAP_PROP_FPS),
            'frame_count': int(cap.get(cv2.CAP_PROP_FRAME_COUNT)),
            'duration': int(cap.get(cv2.CAP_PROP_FRAME_COUNT) / cap.get(cv2.CAP_PROP_FPS)),
            'codec': int(cap.get(cv2.CAP_PROP_FOURCC))
        }
        
        cap.release()
        return info


class CDNManager:
    """مدير CDN"""
    
    def __init__(self):
        self.cdn_base_url = os.getenv("CDN_BASE_URL", "https://cdn.celiafashion.com")
        self.cloudflare_api_token = os.getenv("CLOUDFLARE_API_TOKEN")
        self.aws_s3_bucket = os.getenv("AWS_S3_BUCKET")
    
    async def upload_file(self, media_file: MediaFile):
        """رفع الملف إلى CDN"""
        # تنفيذ رفع إلى CDN (AWS S3، Cloudflare، إلخ)
        pass
    
    async def delete_file(self, file_id: int):
        """حذف الملف من CDN"""
        # تنفيذ حذف من CDN
        pass
    
    async def generate_urls(self, file_id: int, transformations: str = None) -> Dict[str, str]:
        """توليد روابط CDN"""
        # تنفيذ توليد روابط CDN
        return {
            'original': f"{self.cdn_base_url}/media/{file_id}",
            'optimized': f"{self.cdn_base_url}/media/{file_id}?quality=85",
            'thumbnail': f"{self.cdn_base_url}/thumbnails/{file_id}"
        }
    
    async def refresh_cache(self, file_ids: List[int]) -> int:
        """تحديث ذاكرة التخزين المؤقت"""
        # تنفيذ تحديث ذاكرة التخزين المؤقت
        return len(file_ids)


# ==================== دوال مساعدة ====================

async def validate_media_file(file) -> Dict[str, Any]:
    """التحقق من صحة الملف"""
    
    if not file.filename:
        return {"is_valid": False, "error": "اسم الملف مطلوب"}
    
    # التحقق من نوع المحتوى
    if not file.content_type:
        return {"is_valid": False, "error": "نوع المحتوى مطلوب"}
    
    allowed_types = {
        'image/jpeg', 'image/png', 'image/webp', 'image/gif',
        'video/mp4', 'video/webm', 'video/quicktime',
        'audio/mpeg', 'audio/wav', 'audio/mp3', 'audio/aac'
    }
    
    if file.content_type not in allowed_types:
        return {"is_valid": False, "error": f"نوع الملف غير مدعوم: {file.content_type}"}
    
    return {"is_valid": True, "error": None}

async def optimize_image(
    image_path: str,
    quality: int = 85,
    max_width: int = 1920,
    max_height: int = 1080
) -> str:
    """تحسين صورة واحدة"""
    processor = ImageProcessor()
    return await processor.compress_image(image_path, quality, max_width, max_height)

async def create_thumbnails(image_path: str, file_uuid: str) -> Dict[str, str]:
    """إنشاء صور مصغرة متعددة"""
    
    thumbnail_sizes = {
        'small': (150, 150),
        'medium': (300, 300),
        'large': (600, 600)
    }
    
    thumbnails = {}
    
    with Image.open(image_path) as img:
        for size_name, (width, height) in thumbnail_sizes.items():
            # تغيير الحجم مع الحفاظ على نسبة العرض إلى الارتفاع
            img_copy = img.copy()
            img_copy.thumbnail((width, height), Image.Resampling.LANCZOS)
            
            # حفظ الصورة المصغرة
            thumbnail_path = f"thumbnails/{file_uuid}_{size_name}.jpg"
            img_copy.save(thumbnail_path, "JPEG", quality=80)
            
            thumbnails[size_name] = thumbnail_path
    
    return thumbnails

async def get_media_metadata(file_path: str) -> Dict[str, Any]:
    """الحصول على بيانات تعريفية للملف"""
    
    mime_type, _ = mimetypes.guess_type(file_path)
    
    metadata = {
        'filename': os.path.basename(file_path),
        'mime_type': mime_type,
        'file_size': os.path.getsize(file_path),
        'created_at': datetime.fromtimestamp(os.path.getctime(file_path)),
        'modified_at': datetime.fromtimestamp(os.path.getmtime(file_path))
    }
    
    # بيانات خاصة بالصور
    if mime_type and mime_type.startswith('image/'):
        try:
            with Image.open(file_path) as img:
                metadata.update({
                    'width': img.width,
                    'height': img.height,
                    'mode': img.mode,
                    'format': img.format
                })
        except Exception:
            pass
    
    return metadata

async def bulk_process_images(
    file_ids: List[int],
    operation: str,
    db: Session,
    **kwargs
) -> Dict[str, Any]:
    """معالجة مجمعة للصور"""
    
    processor = ImageProcessor()
    results = []
    
    for file_id in file_ids:
        media_file = db.query(MediaFile).filter(MediaFile.id == file_id).first()
        
        if not media_file or media_file.file_type != 'image':
            results.append({
                'file_id': file_id,
                'success': False,
                'error': 'الملف غير موجود أو ليس صورة'
            })
            continue
        
        try:
            if operation == 'compress':
                result_path = await processor.compress_image(
                    media_file.file_path,
                    **kwargs
                )
            elif operation == 'resize':
                result_path = await processor.resize_image(
                    media_file.file_path,
                    **kwargs
                )
            elif operation == 'watermark':
                result_path = await processor.add_watermark(
                    media_file.file_path,
                    **kwargs
                )
            else:
                raise ValueError(f"عملية غير مدعومة: {operation}")
            
            results.append({
                'file_id': file_id,
                'success': True,
                'result_path': result_path
            })
            
        except Exception as e:
            results.append({
                'file_id': file_id,
                'success': False,
                'error': str(e)
            })
    
    return {
        'results': results,
        'total_processed': len(file_ids),
        'successful': len([r for r in results if r['success']])
    }