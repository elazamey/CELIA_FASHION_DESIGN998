# دليل إدارة الوسائط - CELIA FASHION

## نظرة عامة

نظام إدارة الوسائط المتقدمة في متجر CELIA FASHION هو نظام شامل لإدارة ورفع وتحسين وتنظيم الصور والفيديوهات والملفات الصوتية بكفاءة عالية. يوفر النظام واجهات سهلة الاستخدام للمديرين والمستخدمين مع دعم متقدم للتخزين السحابي وتحسين الأداء.

## المميزات الأساسية

### 🎯 مميزات النظام
- **رفع متقدم**: دعم السحب والإفلات مع معاينة فورية
- **معالجة ذكية**: ضغط تلقائي وتحويل صيغ وتحسين جودة
- **تنظيم متطور**: نظام مجلدات مع ترقيم وتصنيف متقدم
- **بحث قوي**: بحث ذكي مع فلاتر متقدمة
- **عمليات مجمعة**: حذف وتحريك وتحسين متعدد الملفات
- **CDN سريع**: توزيع محتوى عالمي للسرعة القصوى
- **إحصائيات مفصلة**: تقارير شاملة عن استخدام الوسائط

### 📁 أنواع الملفات المدعومة
- **الصور**: JPG, PNG, GIF, WebP, SVG, BMP, TIFF
- **الفيديو**: MP4, AVI, MOV, WebM, MKV, FLV
- **الصوت**: MP3, WAV, FLAC, AAC, OGG, M4A
- **الوثائق**: PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX

## الهيكل التقني

### Backend (Python/FastAPI)
```
celia_backend/app/
├── routes/
│   └── media.py              # مسارات API الوسائط
├── utils/
│   └── media_handler.py      # معالج الوسائط الأساسي
├── schemas.py                # نماذج البيانات
└── models.py                 # نماذج قاعدة البيانات
```

### Frontend (React/TypeScript)
```
celia_frontend/
├── components/
│   └── Admin/Media/          # مكونات إدارة الوسائط
│       ├── MediaUploader.tsx  # رفع الملفات
│       ├── MediaGrid.tsx     # عرض الشبكة
│       ├── MediaViewer.tsx   # عارض الوسائط
│       ├── MediaFilters.tsx  # فلاتر البحث
│       └── BulkActions.tsx   # العمليات المجمعة
├── pages/admin/
│   └── media.tsx             # صفحة الإدارة الرئيسية
├── hooks/
│   └── useMedia.ts           # Hook مخصص للوسائط
└── lib/
    ├── store/
    │   └── media.ts          # Zustand Store
    └── services/
        └── cdn.ts            # خدمة CDN
```

## دليل الاستخدام

### 1. رفع الملفات

#### الواجهة الأساسية
1. **الدخول إلى لوحة الإدارة**
   - انتقل إلى `/admin/media`
   - انقر على تبويب "رفع ملفات"

2. **رفع الملفات**
   ```
   ✓ اسحب الملفات إلى منطقة الرفع
   ✓ أو انقر لاختيار الملفات
   ✓ اختر إعدادات التحسين
   ✓ انتظر اكتمال الرفع
   ```

#### الإعدادات المتاحة
- **التحسين التلقائي**: تفعيل ضغط الصور تلقائياً
- **إنشاء المصغرات**: إنشاء صور مصغرة للحالات المصغرة
- **المجلد الهدف**: اختيار مجلد التخزين
- **العلامات**: إضافة كلمات مفتاحية للملفات

### 2. إدارة مكتبة الوسائط

#### عرض الملفات
- **عرض شبكي**: عرض الملفات في شبكة سريعة
- **عرض قائمة**: عرض مفصل مع تفاصيل أكثر
- **معاينة سريعة**: hover للعرض السريع

#### البحث والفلترة
```
المعاملات المدعومة:
• نوع الملف: صورة، فيديو، صوت، وثيقة
• الصيغة: JPG، PNG، MP4، إلخ
• الحجم: صغير، متوسط، كبير
• المجلد: فلترة حسب المجلد
• العلامات: فلترة حسب العلامات
• التاريخ: فلترة زمنية
```

#### العمليات المتاحة
- **تحرير المعلومات**: تعديل الاسم والوصف
- **نقل الملفات**: نقل بين المجلدات
- **إنشاء نسخ**: عمل نسخ احتياطية
- **تحميل**: تحميل فردي أو مجمع

### 3. تحسين الصور

#### أنواع التحسين
1. **ضغط الصور**
   ```python
   # جودة 80% (مقترحة)
   # تقليل الحجم بنسبة 60-80%
   # الحفاظ على جودة جيدة
   ```

2. **تغيير الأبعاد**
   ```python
   # قص تلقائي
   # تحديد أبعاد مخصصة
   # حفظ النسب
   ```

3. **تحويل الصيغة**
   ```python
   # تحويل إلى WebP للأداء
   # تحويل للصور المتحركة
   # ضغط متقدم
   ```

#### التحسين المجمع
- **تحديد متعدد**: اختيار عدة صور
- **إعدادات موحدة**: تطبيق نفس الإعدادات
- **معالجة متتالية**: معالجة آمنة وموثوقة
- **تقارير مفصلة**: نتائج كل عملية

### 4. إدارة المجلدات

#### إنشاء مجلد جديد
1. **النقر على "إنشاء مجلد"**
2. **إدخال اسم المجلد**
3. **اختيار المجلد الأب** (اختياري)
4. **حفظ المجلد**

#### تنظيم الملفات
- **سحب وإفلات**: نقل الملفات بين المجلدات
- **تصنيف ذكي**: اقتراحات التصنيف
- **أرشفة**: أرشفة الملفات القديمة

### 5. الإحصائيات والتقارير

#### البيانات المتاحة
```
📊 إحصائيات عامة:
• إجمالي عدد الملفات
• المساحة المستخدمة
• توزيع حسب النوع
• أكثر الملفات استخداماً

📈 إحصائيات الأداء:
• سرعة التحميل
• معدل الوصول
• الأخطاء والتحذيرات

📅 إحصائيات زمنية:
• الملفات المرفوعة يومياً
• استخدام التخزين شهرياً
• نشاط البحث
```

## APIs التوثيق

### مسارات الوسائط الأساسية

#### 1. رفع الملفات
```http
POST /api/admin/media/upload
Content-Type: multipart/form-data

Parameters:
- files: List[UploadFile] (required)
- folder: string (optional)
- auto_optimize: boolean (default: true)
- create_thumbnails: boolean (default: true)

Response:
{
  "uploaded_files": [...],
  "errors": [...],
  "total_uploaded": 5,
  "total_errors": 0
}
```

#### 2. عرض الملفات
```http
GET /api/admin/media/files?limit=20&offset=0&media_type=image

Parameters:
- limit: int (default: 20, max: 100)
- media_type: string (optional)
- folder: string (optional)
- search: string (optional)
- tags: List[string] (optional)

Response:
{
  "files": [...],
  "total_count": 150,
  "has_next": true,
  "has_prev": false,
  "current_page": 1
}
```

#### 3. تحديث الملف
```http
PUT /api/admin/media/files/{file_id}
Content-Type: application/json

{
  "name": "new_filename.jpg",
  "alt_text": "وصف الصورة",
  "tags": ["أزياء", "مجموعة جديدة"],
  "folder": "products/2024"
}

Response:
{
  "id": 123,
  "filename": "new_filename.jpg",
  "updated_at": "2024-01-15T10:30:00Z"
}
```

#### 4. حذف الملفات
```http
DELETE /api/admin/media/files
Content-Type: application/json

{
  "file_ids": [123, 124, 125]
}

Response:
{
  "message": "تم حذف 3 ملفات بنجاح",
  "deleted_count": 3
}
```

#### 5. بحث متقدم
```http
POST /api/admin/media/search
Content-Type: application/json

{
  "query": "فستان أزرق",
  "media_type": "image",
  "folder": "products",
  "tags": ["أزياء", "فساتين"],
  "size_range": "medium",
  "limit": 50
}

Response:
{
  "files": [...],
  "total_found": 25,
  "search_time": 0.045,
  "suggestions": [...]
}
```

#### 6. تحسين الوسائط
```http
POST /api/admin/media/optimize
Content-Type: application/json

{
  "file_ids": [123, 124],
  "optimization_type": "image_compression",
  "quality": 80,
  "max_width": 1920,
  "max_height": 1080
}

Response:
{
  "optimization_results": [
    {
      "file_id": 123,
      "success": true,
      "result": {
        "new_size": 245760,
        "compression_ratio": 0.65,
        "processing_time": 1.2
      }
    }
  ],
  "total_processed": 2,
  "successful": 2
}
```

### نماذج البيانات

#### MediaFile Schema
```typescript
interface MediaFile {
  id: number;
  filename: string;
  original_filename: string;
  file_path: string;
  file_type: 'image' | 'video' | 'audio' | 'other';
  mime_type: string;
  file_size: number;
  file_hash?: string;
  width?: number;
  height?: number;
  duration?: number;
  folder?: string;
  tags?: string[];
  alt_text?: string;
  metadata?: Record<string, any>;
  is_optimized: boolean;
  has_thumbnails: boolean;
  is_public: boolean;
  processed_path?: string;
  thumbnail_path?: string;
  cdn_url?: string;
  uploaded_by?: number;
  created_at: string;
  updated_at: string;
}
```

#### MediaFolder Schema
```typescript
interface MediaFolder {
  id: number;
  name: string;
  path: string;
  parent_path?: string;
  file_count: number;
  total_size: number;
  created_at: string;
  updated_at: string;
}
```

## الإعدادات والتكوين

### متغيرات البيئة المطلوبة

#### إعدادات التخزين
```env
# التخزين المحلي
MEDIA_STORAGE_PATH=./media
MAX_FILE_SIZE=104857600  # 100MB
MAX_FILES_PER_REQUEST=20

# إعدادات S3 (اختياري)
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-1
S3_BUCKET_NAME=celia-media
S3_PUBLIC_URL=https://your-bucket.s3.amazonaws.com

# إعدادات Cloudinary (اختياري)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

#### إعدادات CDN
```env
# CloudFlare CDN
CDN_BASE_URL=https://cdn.celia-fashion.com
CDN_API_TOKEN=your_cdn_token
CDN_ZONE_ID=your_zone_id

# أو Cloudinary CDN
CLOUDINARY_CDN_URL=https://res.cloudinary.com/your_cloud
```

#### إعدادات المعالجة
```env
# إعدادات الصور
IMAGE_QUALITY_DEFAULT=85
IMAGE_MAX_WIDTH=1920
IMAGE_MAX_HEIGHT=1080
IMAGE_FORMAT_DEFAULT=webp

# إعدادات الفيديو
VIDEO_QUALITY_DEFAULT=80
VIDEO_MAX_WIDTH=1920
VIDEO_MAX_HEIGHT=1080
VIDEO_BITRATE=2000000  # 2Mbps

# إعدادات المصغرات
THUMBNAIL_SIZES=150x150,300x300,600x600
THUMBNAIL_FORMAT=webp
THUMBNAIL_QUALITY=80
```

### تكوين التطبيق

#### 1. Backend Configuration
```python
# settings.py
from pydantic_settings import BaseSettings

class MediaSettings(BaseSettings):
    # التخزين
    media_storage_path: str = "./media"
    max_file_size: int = 104857600  # 100MB
    max_files_per_request: int = 20
    
    # المعالجة
    image_quality_default: int = 85
    image_max_width: int = 1920
    image_max_height: int = 1080
    
    # CDN
    cdn_base_url: str = ""
    cdn_api_token: str = ""
    
    class Config:
        env_file = ".env"
```

#### 2. Database Migration
```sql
-- إنشاء جداول الوسائط
CREATE TABLE media_files (
    id SERIAL PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    file_path VARCHAR(1000) NOT NULL,
    file_type VARCHAR(20) NOT NULL CHECK (file_type IN ('image', 'video', 'audio', 'other')),
    mime_type VARCHAR(100) NOT NULL,
    file_size INTEGER NOT NULL,
    file_hash VARCHAR(64),
    width INTEGER,
    height INTEGER,
    duration FLOAT,
    folder VARCHAR(100),
    tags TEXT,
    alt_text VARCHAR(500),
    metadata TEXT,
    is_optimized BOOLEAN DEFAULT FALSE,
    has_thumbnails BOOLEAN DEFAULT FALSE,
    is_public BOOLEAN DEFAULT FALSE,
    processed_path VARCHAR(1000),
    thumbnail_path VARCHAR(1000),
    cdn_url VARCHAR(1000),
    uploaded_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE media_folders (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    path VARCHAR(500) NOT NULL UNIQUE,
    parent_path VARCHAR(500),
    file_count INTEGER DEFAULT 0,
    total_size INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- إنشاء الفهارس
CREATE INDEX idx_media_files_type ON media_files(file_type);
CREATE INDEX idx_media_files_folder ON media_files(folder);
CREATE INDEX idx_media_files_tags ON media_files USING GIN(tags);
CREATE INDEX idx_media_files_created ON media_files(created_at);
CREATE INDEX idx_media_files_size ON media_files(file_size);
```

## أفضل الممارسات

### 1. إدارة الملفات

#### تنظيم الملفات
```
📁 مقترح تنظيم المجلدات:
media/
├── uploads/           # الملفات الأصلية
├── processed/         # الملفات المحسنة
├── thumbnails/        # الصور المصغرة
├── temp/             # ملفات مؤقتة
├── products/         # صور المنتجات
│   ├── 2024/
│   └── collections/
├── articles/         # صور المقالات
├── users/            # صور المستخدمين
└── marketing/        # مواد تسويقية
```

#### تسمية الملفات
```
✅ أمثلة تسمية صحيحة:
• product-123-main.jpg
• article-45-featured.png
• banner-summer-2024.webp
• user-789-avatar.jpg

❌ تجنب:
• Spaces في الأسماء
• أحرف خاصة
• أسماء معقدة
```

### 2. تحسين الأداء

#### ضغط الصور
```python
# إعدادات موصى بها
IMAGE_QUALITY_SETTINGS = {
    'hero_images': 85,      # صور رئيسية
    'product_images': 80,   # صور المنتجات
    'thumbnails': 75,       # مصغرات
    'backgrounds': 70       # خلفيات
}
```

#### التخزين المؤقت
```python
# إعدادات التخزين المؤقت
CACHE_SETTINGS = {
    'image_cache_ttl': 86400,      # 24 ساعة
    'thumbnail_cache_ttl': 604800, # أسبوع
    'metadata_cache_ttl': 3600     # ساعة
}
```

### 3. الأمان

#### التحقق من الملفات
```python
# التحقق من الأنواع المسموحة
ALLOWED_EXTENSIONS = {
    'image': ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'],
    'video': ['mp4', 'webm', 'ogg'],
    'audio': ['mp3', 'wav', 'ogg']
}

# فحص حجم الملف
MAX_SIZES = {
    'image': 50 * 1024 * 1024,  # 50MB
    'video': 500 * 1024 * 1024, # 500MB
    'audio': 100 * 1024 * 1024  # 100MB
}
```

#### حماية المحتوى
```python
# فحص المحتوى
CONTENT_VALIDATION = {
    'check_file_signature': True,  # فحص توقيع الملف
    'scan_for_malware': True,     # فحص البرمجيات الخبيثة
    'validate_image_metadata': True, # فحص البيانات الوصفية
    'remove_exif_data': True      # إزالة بيانات EXIF
}
```

## استكشاف الأخطاء

### المشاكل الشائعة وحلولها

#### 1. فشل في رفع الملفات
```
❌ المشكلة: خطأ 413 - الملف كبير جداً
✅ الحل: 
• تقليل حجم الملف
• زيادة MAX_FILE_SIZE في الإعدادات
• ضغط الصورة قبل الرفع

❌ المشكلة: خطأ 415 - نوع ملف غير مدعوم
✅ الحل:
• التحقق من امتداد الملف
• إضافة النوع إلى ALLOWED_EXTENSIONS
• التحقق من MIME type
```

#### 2. مشاكل في المعالجة
```
❌ المشكلة: فشل في ضغط الصورة
✅ الحل:
• التحقق من مساحة التخزين
• فحص صحة الملف الأصلي
• التحقق من مكتبات المعالجة

❌ المشكلة: بطء في المعالجة
✅ الحل:
• تقليل جودة الضغط
• استخدام معالجة متتالية
• زيادة موارد الخادم
```

#### 3. مشاكل في CDN
```
❌ المشكلة: روابط CDN لا تعمل
✅ الحل:
• التحقق من إعدادات CDN
• فحص صحة API keys
• تحديث ذاكرة التخزين المؤقت

❌ المشكلة: بطء في التحميل
✅ الحل:
• فحص إعدادات التخزين المؤقت
• تحسين ضغط الملفات
• استخدام CDN nearer للمستخدم
```

### ملفات السجل
```bash
# عرض سجلات الوسائط
tail -f logs/media.log

# البحث عن الأخطاء
grep -i error logs/media.log

# إحصائيات الاستخدام
grep "upload" logs/media.log | wc -l
```

## التطوير والاختبار

### البيئة التطويرية
```bash
# تثبيت المتطلبات
pip install -r requirements.txt

# تشغيل الخادم
python run_backend.py

# تشغيل الاختبارات
python -m pytest tests/test_media.py -v

# التحقق من التغطية
python -m pytest tests/test_media.py --cov=app.utils.media_handler
```

### اختبارات API
```python
# test_media_api.py
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_upload_media():
    """اختبار رفع ملف"""
    with open("test_image.jpg", "rb") as f:
        response = client.post(
            "/api/admin/media/upload",
            files={"files": ("test_image.jpg", f, "image/jpeg")},
            data={"auto_optimize": True}
        )
    assert response.status_code == 200
    assert "uploaded_files" in response.json()

def test_search_media():
    """اختبار البحث"""
    response = client.get(
        "/api/admin/media/search",
        params={"query": "فستان", "media_type": "image"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "files" in data
```

### اختبارات Frontend
```typescript
// MediaUpload.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { MediaUploader } from '../MediaUploader';

describe('MediaUploader', () => {
  test('renders dropzone', () => {
    render(<MediaUploader />);
    expect(screen.getByText('اسحب الملفات هنا')).toBeInTheDocument();
  });

  test('handles file upload', async () => {
    const mockUpload = jest.fn();
    render(<MediaUploader onUploadComplete={mockUpload} />);
    
    const fileInput = screen.getByLabelText(/upload/i);
    const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
    
    fireEvent.change(fileInput, { target: { files: [file] } });
    
    expect(mockUpload).toHaveBeenCalled();
  });
});
```

## المراقبة والمتابعة

### مراقبة الأداء
```python
# إعداد مراقبة الأداء
import time
import logging
from functools import wraps

def monitor_media_operation(operation_name):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            start_time = time.time()
            try:
                result = func(*args, **kwargs)
                duration = time.time() - start_time
                logging.info(f"{operation_name} completed in {duration:.2f}s")
                return result
            except Exception as e:
                logging.error(f"{operation_name} failed: {str(e)}")
                raise
        return wrapper
    return decorator

# استخدام المراقبة
@monitor_media_operation("image_compression")
def compress_image(image_path):
    # معالجة الصورة
    pass
```

### التقارير التلقائية
```python
# تقرير يومي للوسائط
def generate_daily_media_report():
    stats = {
        'files_uploaded': count_today_files(),
        'total_size': get_today_total_size(),
        'most_used_type': get_most_used_type(),
        'errors': get_today_errors()
    }
    
    send_report_email(stats)
    return stats
```

## الأمان والخصوصية

### حماية البيانات
```python
# إزالة البيانات الحساسة
def sanitize_metadata(file_path):
    """إزالة البيانات الوصفية الحساسة"""
    # إزالة EXIF data من الصور
    # إزالة معلومات المستخدم
    # تنظيف النصوص
    pass

# تشفير الملفات الحساسة
def encrypt_sensitive_file(file_path):
    """تشفير الملفات الحساسة"""
    # استخدام AES-256 للتشفير
    # حفظ المفتاح بأمان
    pass
```

### التحكم في الوصول
```python
# التحقق من الصلاحيات
def check_media_access(user_id: int, file_id: int) -> bool:
    """فحص وصول المستخدم للملف"""
    user = get_user(user_id)
    file = get_media_file(file_id)
    
    # فحص الصلاحيات العامة
    if file.is_public:
        return True
    
    # فحص صلاحية المستخدم
    if user.is_admin:
        return True
    
    # فحص الملكية
    if file.uploaded_by == user_id:
        return True
    
    return False
```

## الدعم والتواصل

### معلومات الاتصال
- **الفريق التقني**: tech@celia-fashion.com
- **الدعم الفني**: support@celia-fashion.com
- **التوثيق**: docs.celia-fashion.com/media

### المصادر المفيدة
- [دليل FastAPI](https://fastapi.tiangolo.com/)
- [دليل React](https://reactjs.org/docs)
- [دليل Pillow](https://pillow.readthedocs.io/)
- [دليل Cloudinary](https://cloudinary.com/documentation)

---

*هذا الدليل محدث بانتظام لضمان دقة المعلومات. آخر تحديث: 2024-10-31*