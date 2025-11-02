"""
نظام التكامل الآمن مع Google Sheets
Celia Backend - Secure Google Sheets Integration System
"""

__version__ = "1.0.0"
__author__ = "Celia Development Team"
__description__ = "نظام تكامل آمن مع Google Sheets ودمج البيانات"

# استيراد المكونات الأساسية
try:
    from .app.models.external_data import *
    from .app.utils.google_sheets_sync import *
    from .app.utils.data_integrator import *
except ImportError as e:
    # في حالة عدم وجود المتطلبات
    print(f"تحذير: خطأ في استيراد المكونات - {e}")
    print("تأكد من تثبيت جميع المتطلبات باستخدام: pip install -r requirements.txt")

# معلومات النظام
SYSTEM_INFO = {
    "name": "Celia Backend",
    "version": __version__,
    "description": __description__,
    "features": [
        "تكامل آمن مع Google Sheets",
        "دمج وتنظيف البيانات",
        "مزامنة تلقائية",
        "معالجة الأخطاء المتقدمة",
        "نظام التخزين المؤقت",
        "التحقق من جودة البيانات"
    ],
    "supported_formats": ["JSON", "CSV", "Excel", "Google Sheets"],
    "security_features": [
        "مفاتيح آمنة من المتغيرات البيئية",
        "التحقق من المدخلات",
        "حماية من XSS و SQL Injection",
        "معالجة آمنة للأخطاء"
    ]
}

def get_system_info():
    """الحصول على معلومات النظام"""
    return SYSTEM_INFO.copy()

def check_system_health():
    """فحص صحة النظام"""
    health_status = {
        "status": "healthy",
        "checks": {},
        "errors": []
    }
    
    try:
        # فحص Google Sheets API
        from .app.utils.google_sheets_sync import create_sheets_client
        client = create_sheets_client()
        health_status["checks"]["google_sheets_api"] = "OK"
    except Exception as e:
        health_status["checks"]["google_sheets_api"] = "FAILED"
        health_status["errors"].append(f"خطأ في Google Sheets API: {str(e)}")
    
    try:
        # فحص نماذج البيانات
        from .app.models.external_data import ExternalDataSource
        test_source = ExternalDataSource(
            name="Test",
            source_type="google_sheets"
        )
        health_status["checks"]["data_models"] = "OK"
    except Exception as e:
        health_status["checks"]["data_models"] = "FAILED"
        health_status["errors"].append(f"خطأ في نماذج البيانات: {str(e)}")
    
    try:
        # فحص نظام دمج البيانات
        from .app.utils.data_integrator import DataIntegrator
        integrator = DataIntegrator()
        health_status["checks"]["data_integrator"] = "OK"
    except Exception as e:
        health_status["checks"]["data_integrator"] = "FAILED"
        health_status["errors"].append(f"خطأ في نظام دمج البيانات: {str(e)}")
    
    # تحديد الحالة العامة
    if health_status["errors"]:
        health_status["status"] = "unhealthy"
    
    return health_status

def quick_setup():
    """إعداد سريع للنظام"""
    import os
    import sys
    
    print("🚀 إعداد سريع لنظام Celia Backend...")
    
    # فحص Python version
    if sys.version_info < (3, 8):
        print("❌ Python 3.8 أو أحدث مطلوب")
        return False
    
    # فحص المتغيرات البيئية
    required_env_vars = ['GOOGLE_SERVICE_ACCOUNT_JSON']
    missing_vars = []
    
    for var in required_env_vars:
        if not os.getenv(var):
            missing_vars.append(var)
    
    if missing_vars:
        print(f"⚠️  المتغيرات البيئية التالية مطلوبة:")
        for var in missing_vars:
            print(f"   - {var}")
        print("\\n📝 لإعداد المتغيرات البيئية:")
        print("   export GOOGLE_SERVICE_ACCOUNT_JSON='{\"type\": \"service_account\", ...}'")
        return False
    
    # فحص صحة النظام
    health = check_system_health()
    if health["status"] == "healthy":
        print("✅ النظام جاهز للاستخدام!")
        return True
    else:
        print("❌ توجد مشاكل في النظام:")
        for error in health["errors"]:
            print(f"   - {error}")
        return False

# دوال مساعدة للاستخدام السريع
def quick_read(spreadsheet_id: str, sheet_name: str = "Sheet1"):
    """قراءة سريعة من Google Sheets"""
    from .app.utils.google_sheets_sync import read_from_sheets
    return read_from_sheets(spreadsheet_id, sheet_name)

def quick_write(spreadsheet_id: str, sheet_name: str, data: list):
    """كتابة سريعة إلى Google Sheets"""
    from .app.utils.google_sheets_sync import write_to_sheets
    return write_to_sheets(spreadsheet_id, sheet_name, data)

def quick_integrate(data_sources: dict, cleaning_level: str = "standard"):
    """دمج سريع للبيانات"""
    from .app.utils.data_integrator import DataIntegrator, create_basic_cleaning_config
    
    integrator = DataIntegrator()
    
    for source_id, records in data_sources.items():
        if cleaning_level == "basic":
            config = create_basic_cleaning_config()
        else:
            from .app.utils.data_integrator import create_advanced_cleaning_config
            config = create_advanced_cleaning_config()
        
        integrator.add_source(source_id, records, config)
    
    return integrator.generate_integrated_dataset(list(data_sources.keys()))

# تصدير العناصر الرئيسية
__all__ = [
    # معلومات النظام
    'get_system_info',
    'check_system_health',
    'quick_setup',
    
    # دوال سريعة
    'quick_read',
    'quick_write', 
    'quick_integrate',
    
    # المكونات الأساسية
    'SecureGoogleSheets',
    'DataIntegrator',
    'ExternalDataSource',
    'DataRecord',
    'GoogleSheetsConfig'
]