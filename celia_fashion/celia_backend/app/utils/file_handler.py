"""
معالج الملفات والتصاميم للمنتجات المخصصة
يدير رفع وتحميل وحذف ملفات التصميم والصور المرجعية
"""

import os
import hashlib
import mimetypes
from typing import Dict, List, Any, Optional
from datetime import datetime
import uuid
import json
from pathlib import Path

import aiofiles
from fastapi import UploadFile, HTTPException
from PIL import Image

class FileHandler:
    """معالج الملفات للمنتجات المخصصة"""
    
    def __init__(self):
        # المجلدات الأساسية
        self.base_uploads_dir = "/workspace/celia_fashion/celia_backend/uploads"
        self.custom_products_dir = os.path.join(self.base_uploads_dir, "custom-products")
        self.designs_dir = os.path.join(self.custom_products_dir, "designs")
        self.references_dir = os.path.join(self.custom_products_dir, "references")
        self.samples_dir = os.path.join(self.custom_products_dir, "samples")
        
        # إنشاء المجلدات إذا لم تكن موجودة
        self._ensure_directories()
        
        # أنواع الملفات المسموحة
        self.allowed_image_types = {
            'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 
            'image/webp', 'image/svg+xml'
        }
        
        self.allowed_document_types = {
            'application/pdf',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',  # DOCX
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',        # XLSX
            'application/vnd.openxmlformats-officedocument.presentationml.presentation', # PPTX
            'application/msword',  # DOC
            'text/plain',
            'text/csv'
        }
        
        self.allowed_video_types = {
            'video/mp4', 'video/avi', 'video/mov', 'video/wmv'
        }
        
        self.all_allowed_types = (
            self.allowed_image_types | 
            self.allowed_document_types | 
            self.allowed_video_types
        )
        
        # أحجام الملفات المسموحة (بالبايت)
        self.max_file_sizes = {
            'image': 10 * 1024 * 1024,      # 10 MB للصور
            'document': 50 * 1024 * 1024,   # 50 MB للمستندات
            'video': 100 * 1024 * 1024      # 100 MB للفيديوهات
        }
    
    def _ensure_directories(self):
        """التأكد من إنشاء المجلدات المطلوبة"""
        directories = [
            self.base_uploads_dir,
            self.custom_products_dir,
            self.designs_dir,
            self.references_dir,
            self.samples_dir
        ]
        
        for directory in directories:
            os.makedirs(directory, exist_ok=True)
    
    async def upload_file(
        self,
        file: UploadFile,
        folder: str,
        allowed_types: Optional[set] = None,
        max_size: Optional[int] = None
    ) -> Dict[str, Any]:
        """رفع ملف واحد"""
        try:
            # التحقق من نوع الملف
            if file.content_type not in (allowed_types or self.all_allowed_types):
                raise HTTPException(
                    status_code=400,
                    detail=f"نوع الملف غير مدعوم: {file.content_type}"
                )
            
            # تحديد الحد الأقصى للحجم
            if not max_size:
                if file.content_type in self.allowed_image_types:
                    max_size = self.max_file_sizes['image']
                elif file.content_type in self.allowed_document_types:
                    max_size = self.max_file_sizes['document']
                elif file.content_type in self.allowed_video_types:
                    max_size = self.max_file_sizes['video']
                else:
                    max_size = 10 * 1024 * 1024  # افتراضي 10 MB
            
            # قراءة محتوى الملف
            content = await file.read()
            
            # التحقق من حجم الملف
            if len(content) > max_size:
                raise HTTPException(
                    status_code=400,
                    detail=f"حجم الملف كبير جداً. الحد الأقصى: {max_size // (1024*1024)} MB"
                )
            
            # التحقق من المحتوى (MIME type فحص إضافي)
            detected_mime = mimetypes.guess_type(file.filename)[0]
            if detected_mime and detected_mime != file.content_type:
                # تحذير فقط، لا يمنع الرفع
                pass
            
            # إنشاء اسم ملف فريد
            file_extension = os.path.splitext(file.filename)[1].lower()
            unique_filename = f"{uuid.uuid4().hex}{file_extension}"
            
            # تحديد المجلد النهائي
            folder_path = os.path.join(self.base_uploads_dir, folder)
            os.makedirs(folder_path, exist_ok=True)
            
            file_path = os.path.join(folder_path, unique_filename)
            
            # حفظ الملف
            async with aiofiles.open(file_path, 'wb') as f:
                await f.write(content)
            
            # إنشاء hash للتحقق من التكرار
            file_hash = hashlib.md5(content).hexdigest()
            
            # الحصول على معلومات إضافية للصور
            file_info = {
                'id': str(uuid.uuid4()),
                'filename': unique_filename,
                'original_filename': file.filename,
                'file_path': file_path,
                'relative_path': os.path.relpath(file_path, self.base_uploads_dir),
                'file_type': file.content_type,
                'file_size': len(content),
                'file_hash': file_hash,
                'uploaded_at': datetime.utcnow().isoformat(),
                'folder': folder
            }
            
            # إضافة معلومات الصور
            if file.content_type in self.allowed_image_types:
                image_info = await self._process_image(file_path, content)
                file_info.update(image_info)
            
            # إضافة معلومات الفيديوهات
            elif file.content_type in self.allowed_video_types:
                video_info = await self._process_video(file_path, content)
                file_info.update(video_info)
            
            return file_info
            
        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(
                status_code=500,
                detail=f"خطأ في رفع الملف: {str(e)}"
            )
    
    async def _process_image(self, file_path: str, content: bytes) -> Dict[str, Any]:
        """معالجة معلومات الصورة"""
        try:
            info = {}
            
            # فتح الصورة والحصول على الأبعاد
            async with aiofiles.open(file_path, 'rb') as f:
                image_data = await f.read()
            
            # استخدام PIL لمعالجة الصورة
            try:
                image = Image.open(file_path)
                info['width'] = image.width
                info['height'] = image.height
                info['has_transparency'] = image.mode in ('RGBA', 'LA')
                
                # تحديد صيغة الصورة
                info['format'] = image.format or 'UNKNOWN'
                
                # التحقق من جودة الصورة
                if image.format in ['JPEG', 'JPG']:
                    # فحص جودة JPEG
                    if hasattr(image, 'quantization'):
                        # جودة عالية إذا لم تكن الصورة مضغوطة بكثرة
                        info['quality'] = 'high'
                    else:
                        info['quality'] = 'standard'
                
                # إنشاء صورة مصغرة
                thumbnail_path = await self._create_thumbnail(file_path, image)
                if thumbnail_path:
                    info['thumbnail_path'] = thumbnail_path
                    info['thumbnail_relative'] = os.path.relpath(thumbnail_path, self.base_uploads_dir)
                
            except Exception as e:
                # في حالة فشل معالجة الصورة
                info['width'] = None
                info['height'] = None
                info['format'] = 'UNKNOWN'
            
            return info
            
        except Exception as e:
            # إرجاع معلومات أساسية في حالة الفشل
            return {
                'width': None,
                'height': None,
                'format': 'UNKNOWN'
            }
    
    async def _process_video(self, file_path: str, content: bytes) -> Dict[str, Any]:
        """معالجة معلومات الفيديو"""
        try:
            # معلومات أساسية للفيديو
            info = {
                'duration': None,  # يمكن حسابها لاحقاً باستخدام مكتبات متخصصة
                'codec': 'unknown'
            }
            
            # تحديد نوع الفيديو من الامتداد
            file_extension = os.path.splitext(file_path)[1].lower()
            if file_extension == '.mp4':
                info['codec'] = 'mp4'
            elif file_extension == '.avi':
                info['codec'] = 'avi'
            elif file_extension == '.mov':
                info['codec'] = 'mov'
            elif file_extension == '.wmv':
                info['codec'] = 'wmv'
            
            return info
            
        except Exception as e:
            return {'duration': None, 'codec': 'unknown'}
    
    async def _create_thumbnail(self, image_path: str, image: Image.Image) -> Optional[str]:
        """إنشاء صورة مصغرة"""
        try:
            # تحديد حجم الصورة المصغرة
            thumbnail_size = (200, 200)
            
            # إنشاء نسخة مصغرة مع الحفاظ على النسب
            image.thumbnail(thumbnail_size, Image.Resampling.LANCZOS)
            
            # إنشاء مسار الصورة المصغرة
            thumbnail_filename = f"thumb_{os.path.basename(image_path)}"
            thumbnail_path = os.path.join(
                os.path.dirname(image_path), 
                "thumbnails",
                thumbnail_filename
            )
            
            # إنشاء مجلد المصغرات إذا لم يكن موجوداً
            thumbnail_dir = os.path.dirname(thumbnail_path)
            os.makedirs(thumbnail_dir, exist_ok=True)
            
            # حفظ الصورة المصغرة
            image.save(thumbnail_path, image.format or 'PNG', quality=85)
            
            return thumbnail_path
            
        except Exception as e:
            # في حالة فشل إنشاء المصغرة، نتجاهل الخطأ
            return None
    
    async def upload_multiple_files(
        self,
        files: List[UploadFile],
        folder: str,
        allowed_types: Optional[set] = None,
        max_size: Optional[int] = None
    ) -> List[Dict[str, Any]]:
        """رفع عدة ملفات دفعة واحدة"""
        uploaded_files = []
        failed_uploads = []
        
        for file in files:
            try:
                file_info = await self.upload_file(
                    file=file,
                    folder=folder,
                    allowed_types=allowed_types,
                    max_size=max_size
                )
                uploaded_files.append(file_info)
                
            except Exception as e:
                failed_uploads.append({
                    'filename': file.filename,
                    'error': str(e)
                })
        
        return {
            'uploaded_files': uploaded_files,
            'failed_uploads': failed_uploads,
            'success_count': len(uploaded_files),
            'failure_count': len(failed_uploads)
        }
    
    async def delete_file(self, file_path: str) -> bool:
        """حذف ملف"""
        try:
            # التحقق من وجود الملف
            if not os.path.exists(file_path):
                return False
            
            # حذف الملف
            os.remove(file_path)
            
            # حذف الصورة المصغرة إذا وجدت
            thumbnail_path = os.path.join(
                os.path.dirname(file_path),
                "thumbnails",
                f"thumb_{os.path.basename(file_path)}"
            )
            
            if os.path.exists(thumbnail_path):
                os.remove(thumbnail_path)
            
            return True
            
        except Exception as e:
            raise Exception(f"خطأ في حذف الملف: {str(e)}")
    
    async def delete_file_by_info(self, file_info: Dict[str, Any]) -> bool:
        """حذف ملف بناءً على معلوماته"""
        try:
            file_path = file_info.get('file_path')
            if not file_path:
                return False
            
            return await self.delete_file(file_path)
            
        except Exception as e:
            raise Exception(f"خطأ في حذف الملف: {str(e)}")
    
    def generate_file_url(self, file_info: Dict[str, Any]) -> str:
        """إنشاء رابط تحميل الملف"""
        relative_path = file_info.get('relative_path')
        if not relative_path:
            return ""
        
        # إنشاء رابط نسبي (يمكن تخصيصه حسب إعدادات الخادم)
        return f"/api/files/{relative_path}"
    
    def generate_thumbnail_url(self, file_info: Dict[str, Any]) -> Optional[str]:
        """إنشاء رابط الصورة المصغرة"""
        thumbnail_relative = file_info.get('thumbnail_relative')
        if not thumbnail_relative:
            return None
        
        return f"/api/files/{thumbnail_relative}"
    
    async def validate_design_files(
        self,
        files: List[UploadFile],
        design_requirements: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """التحقق من صحة ملفات التصميم"""
        validation_results = {
            'valid_files': [],
            'invalid_files': [],
            'recommendations': []
        }
        
        for file in files:
            file_validation = {
                'filename': file.filename,
                'size': 0,
                'type': file.content_type,
                'is_valid': True,
                'errors': [],
                'warnings': []
            }
            
            try:
                # التحقق من النوع
                if file.content_type not in self.allowed_image_types:
                    file_validation['is_valid'] = False
                    file_validation['errors'].append(f"نوع الملف غير مدعوم: {file.content_type}")
                
                # التحقق من الحجم
                content = await file.read()
                file_validation['size'] = len(content)
                
                if len(content) > self.max_file_sizes['image']:
                    file_validation['warnings'].append("حجم الملف كبير، قد يؤثر على الأداء")
                
                # التحقق من جودة الصورة إذا كانت صورة
                if file.content_type in self.allowed_image_types:
                    image_validation = await self._validate_image_quality(content)
                    file_validation['warnings'].extend(image_validation.get('warnings', []))
                
                # التحقق من متطلبات التصميم المحددة
                if design_requirements:
                    req_validation = await self._validate_design_requirements(
                        content, file.content_type, design_requirements
                    )
                    file_validation['warnings'].extend(req_validation.get('warnings', []))
                
            except Exception as e:
                file_validation['is_valid'] = False
                file_validation['errors'].append(f"خطأ في التحقق من الملف: {str(e)}")
            
            # تصنيف الملف
            if file_validation['is_valid']:
                validation_results['valid_files'].append(file_validation)
            else:
                validation_results['invalid_files'].append(file_validation)
        
        # إضافة توصيات عامة
        if not validation_results['valid_files']:
            validation_results['recommendations'].append(
                "يرجى رفع ملفات تصميم صالحة بتنسيقات JPG أو PNG"
            )
        
        if validation_results['valid_files']:
            valid_count = len(validation_results['valid_files'])
            total_count = len(files)
            
            if valid_count < total_count:
                validation_results['recommendations'].append(
                    f"تم رفع {valid_count} من {total_count} ملف بنجاح"
                )
            
            validation_results['recommendations'].append(
                "يُنصح بتضمين صور متعددة لأفضل تمثيل للتصميم"
            )
        
        return validation_results
    
    async def _validate_image_quality(self, content: bytes) -> Dict[str, Any]:
        """التحقق من جودة الصورة"""
        warnings = []
        
        try:
            # حفظ مؤقت للصورة للتحقق
            temp_path = f"/tmp/temp_image_{uuid.uuid4().hex}.jpg"
            async with aiofiles.open(temp_path, 'wb') as f:
                await f.write(content)
            
            # فتح الصورة والتحقق من الأبعاد
            image = Image.open(temp_path)
            
            # التحقق من الدقة
            if image.width < 800 or image.height < 600:
                warnings.append("دقة الصورة منخفضة، يُفضل 800x600 كحد أدنى")
            elif image.width < 1200 or image.height < 900:
                warnings.append("دقة الصورة متوسطة، يُفضل 1200x900 للحصول على نتائج أفضل")
            
            # التحقق من نسبة العرض للارتفاع
            aspect_ratio = image.width / image.height
            if aspect_ratio < 0.5 or aspect_ratio > 2.0:
                warnings.append("نسبة العرض للارتفاع غير عادية، قد تؤثر على التمثيل")
            
            # حذف الملف المؤقت
            os.remove(temp_path)
            
        except Exception:
            warnings.append("تعذر التحقق من جودة الصورة")
        
        return {'warnings': warnings}
    
    async def _validate_design_requirements(
        self,
        content: bytes,
        mime_type: str,
        requirements: Dict[str, Any]
    ) -> Dict[str, Any]:
        """التحقق من متطلبات التصميم المحددة"""
        warnings = []
        
        # التحقق من الحد الأدنى للدقة
        min_resolution = requirements.get('min_resolution')
        if min_resolution and mime_type in self.allowed_image_types:
            try:
                temp_path = f"/tmp/temp_design_{uuid.uuid4().hex}.jpg"
                async with aiofiles.open(temp_path, 'wb') as f:
                    await f.write(content)
                
                image = Image.open(temp_path)
                min_width, min_height = min_resolution
                
                if image.width < min_width or image.height < min_height:
                    warnings.append(
                        f"دقة أقل من المطلوب. المطلوب: {min_width}x{min_height}, "
                        f"الحالي: {image.width}x{image.height}"
                    )
                
                os.remove(temp_path)
                
            except Exception:
                warnings.append("تعذر التحقق من دقة التصميم")
        
        # التحقق من أنواع الألوان
        color_requirements = requirements.get('color_requirements')
        if color_requirements == 'cmyk' and mime_type in self.allowed_image_types:
            warnings.append("يُفضل استخدام صيغة CMYK للطباعة، الحالي RGB")
        
        return {'warnings': warnings}
    
    async def create_design_package(
        self,
        design_files: List[Dict[str, Any]],
        product_info: Dict[str, Any],
        zip_filename: Optional[str] = None
    ) -> Dict[str, Any]:
        """إنشاء حزمة تصميم شاملة"""
        try:
            import zipfile
            
            if not zip_filename:
                product_name = product_info.get('name', 'product').replace(' ', '_')
                timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
                zip_filename = f"design_package_{product_name}_{timestamp}.zip"
            
            # إنشاء مسار الحزمة
            package_dir = os.path.join(self.custom_products_dir, "packages")
            os.makedirs(package_dir, exist_ok=True)
            
            zip_path = os.path.join(package_dir, zip_filename)
            
            # إنشاء ملف ZIP
            with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
                # إضافة ملفات التصميم
                for file_info in design_files:
                    file_path = file_info.get('file_path')
                    if os.path.exists(file_path):
                        zipf.write(file_path, file_info.get('original_filename', 'design.jpg'))
                
                # إضافة ملف معلومات المنتج
                info_content = json.dumps(product_info, indent=2, ensure_ascii=False)
                zipf.writestr('product_info.json', info_content)
                
                # إضافة ملف تعليمات
                instructions = self._generate_design_instructions(product_info)
                zipf.writestr('instructions.txt', instructions)
            
            # معلومات الحزمة
            package_info = {
                'package_id': str(uuid.uuid4()),
                'zip_filename': zip_filename,
                'zip_path': zip_path,
                'relative_path': os.path.relpath(zip_path, self.base_uploads_dir),
                'file_count': len(design_files),
                'created_at': datetime.utcnow().isoformat(),
                'download_url': f"/api/design-packages/{os.path.relpath(zip_path, self.base_uploads_dir)}"
            }
            
            return package_info
            
        except Exception as e:
            raise Exception(f"خطأ في إنشاء حزمة التصميم: {str(e)}")
    
    def _generate_design_instructions(self, product_info: Dict[str, Any]) -> str:
        """إنشاء تعليمات التصميم"""
        instructions = f"""
تعليمات التصميم للمنتج المخصص
=====================================

معلومات المنتج:
- الاسم: {product_info.get('name', 'غير محدد')}
- الكمية المطلوبة: {product_info.get('quantity', 'غير محدد')}
- مستوى التعقيد: {product_info.get('complexity_level', 'غير محدد')}

متطلبات التصميم:
1. يجب الالتزام بالمواصفات المرفقة
2. التأكد من جودة الصورة والدقة
3. استخدام الألوان المحددة في المواصفات
4. مراعاة أبعاد الإنتاج المطلوبة

ملاحظات مهمة:
- يرجى مراجعة جميع التفاصيل بعناية
- في حالة وجود استفسارات، يرجى التواصل معنا
- الوقت المقدر للإنتاج: {product_info.get('estimated_production_time', 'غير محدد')} يوم

تم إنشاء هذه الحزمة في: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
"""
        return instructions
    
    async def get_file_statistics(self, custom_product_id: int) -> Dict[str, Any]:
        """الحصول على إحصائيات الملفات لمنتج مخصص"""
        try:
            stats = {
                'design_files': {'count': 0, 'total_size': 0, 'types': []},
                'reference_images': {'count': 0, 'total_size': 0, 'types': []},
                'other_files': {'count': 0, 'total_size': 0, 'types': []}
            }
            
            # البحث في مجلدات المنتج
            product_dirs = [
                os.path.join(self.designs_dir, str(custom_product_id)),
                os.path.join(self.references_dir, str(custom_product_id))
            ]
            
            for product_dir in product_dirs:
                if os.path.exists(product_dir):
                    for root, dirs, files in os.walk(product_dir):
                        for file in files:
                            file_path = os.path.join(root, file)
                            file_size = os.path.getsize(file_path)
                            
                            # تحديد نوع الملف
                            file_extension = os.path.splitext(file)[1].lower()
                            
                            if 'design' in root:
                                stats['design_files']['count'] += 1
                                stats['design_files']['total_size'] += file_size
                                if file_extension not in stats['design_files']['types']:
                                    stats['design_files']['types'].append(file_extension)
                            elif 'reference' in root:
                                stats['reference_images']['count'] += 1
                                stats['reference_images']['total_size'] += file_size
                                if file_extension not in stats['reference_images']['types']:
                                    stats['reference_images']['types'].append(file_extension)
                            else:
                                stats['other_files']['count'] += 1
                                stats['other_files']['total_size'] += file_size
                                if file_extension not in stats['other_files']['types']:
                                    stats['other_files']['types'].append(file_extension)
            
            # تحويل الأحجام إلى MB
            for category in stats.values():
                category['total_size_mb'] = round(category['total_size'] / (1024 * 1024), 2)
                del category['total_size']
            
            return stats
            
        except Exception as e:
            raise Exception(f"خطأ في الحصول على إحصائيات الملفات: {str(e)}")
    
    async def cleanup_orphaned_files(self, custom_product_id: int) -> Dict[str, Any]:
        """تنظيف الملفات المتروكة لمنتج مخصص"""
        try:
            cleaned_files = []
            errors = []
            
            # البحث عن ملفات يتيمة
            product_dirs = [
                os.path.join(self.designs_dir, str(custom_product_id)),
                os.path.join(self.references_dir, str(custom_product_id))
            ]
            
            for product_dir in product_dirs:
                if os.path.exists(product_dir):
                    for root, dirs, files in os.walk(product_dir):
                        for file in files:
                            file_path = os.path.join(root, file)
                            try:
                                # التحقق من عمر الملف (أكثر من 30 يوم)
                                file_age = datetime.now() - datetime.fromtimestamp(os.path.getmtime(file_path))
                                if file_age.days > 30:
                                    await self.delete_file(file_path)
                                    cleaned_files.append(file_path)
                            except Exception as e:
                                errors.append(f"خطأ في حذف {file_path}: {str(e)}")
            
            return {
                'cleaned_files_count': len(cleaned_files),
                'cleaned_files': cleaned_files,
                'errors': errors
            }
            
        except Exception as e:
            raise Exception(f"خطأ في تنظيف الملفات: {str(e)}")