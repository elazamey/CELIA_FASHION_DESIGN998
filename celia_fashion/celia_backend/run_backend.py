#!/usr/bin/env python3
"""
CELIA FASHION - Backend Launcher
ملف التحكم لتشغيل النظام الخلفي
"""

import uvicorn
import sys
import os
from pathlib import Path

def check_requirements():
    """فحص المتطلبات الأساسية"""
    print("🔍 فحص المتطلبات...")
    
    try:
        import fastapi
        import sqlalchemy
        import openai
        import loguru
        print("✅ جميع المتطلبات مثبتة")
        return True
    except ImportError as e:
        print(f"❌ خطأ في المتطلبات: {e}")
        print("💡 قم بتشغيل: pip install -r requirements.txt")
        return False

def setup_environment():
    """إعداد متغيرات البيئة"""
    print("⚙️  إعداد البيئة...")
    
    # إنشاء مجلد البيانات إذا لم يكن موجود
    data_dir = Path("data")
    data_dir.mkdir(exist_ok=True)
    
    # إنشاء ملف .env افتراضي إذا لم يكن موجود
    env_file = Path(".env")
    if not env_file.exists():
        default_env = """# CELIA FASHION Backend Environment Variables
DATABASE_URL=sqlite:///./data/celia_fashion.db
SECRET_KEY=your-secret-key-change-this-in-production
OPENAI_API_KEY=your-openai-api-key-here
ENVIRONMENT=development
DEBUG=True
"""
        with open(env_file, 'w', encoding='utf-8') as f:
            f.write(default_env)
        print("✅ تم إنشاء ملف .env افتراضي")
    
    return True

def run_migrations():
    """تشغيل migrations قاعدة البيانات"""
    print("🗄️  إعداد قاعدة البيانات...")
    
    try:
        from app.database import create_tables
        create_tables()
        print("✅ تم إعداد قاعدة البيانات بنجاح")
        return True
    except Exception as e:
        print(f"⚠️  تحذير في إعداد قاعدة البيانات: {e}")
        return False  # لا نوقف النظام لهذا

def start_server(host="0.0.0.0", port=8000, reload=True):
    """تشغيل خادم FastAPI"""
    print(f"🚀 بدء تشغيل خادم CELIA FASHION Backend...")
    print(f"🌐 الرابط: http://{host}:{port}")
    print(f"📚 وثائق API: http://{host}:{port}/api/docs")
    print(f"📖 وثائق ReDoc: http://{host}:{port}/api/redoc")
    print("="*60)
    
    try:
        uvicorn.run(
            "app.main:app",
            host=host,
            port=port,
            reload=reload,
            log_level="info",
            access_log=True
        )
    except KeyboardInterrupt:
        print("\n🛑 تم إيقاف الخادم بواسطة المستخدم")
    except Exception as e:
        print(f"💥 خطأ في تشغيل الخادم: {e}")
        return False
    
    return True

def run_tests():
    """تشغيل اختبارات النظام"""
    print("🧪 تشغيل اختبارات النظام...")
    
    try:
        os.system("python test_backend_integration.py")
        return True
    except Exception as e:
        print(f"❌ خطأ في تشغيل الاختبارات: {e}")
        return False

def main():
    """الدالة الرئيسية"""
    print("="*60)
    print("🛍️  CELIA FASHION - نظام Backend")
    print("🎯 متجر الأزياء الفاخر")
    print("="*60)
    
    # فحص الخيارات
    if len(sys.argv) > 1:
        command = sys.argv[1].lower()
        
        if command == "test":
            if run_tests():
                print("\n✅ اكتملت الاختبارات بنجاح")
            else:
                print("\n❌ فشلت بعض الاختبارات")
            return
        
        elif command == "setup":
            print("🔧 إعداد النظام...")
            check_requirements()
            setup_environment()
            run_migrations()
            print("\n✅ اكتمل الإعداد")
            return
        
        elif command == "dev":
            print("🔧 تشغيل وضع التطوير...")
            if not check_requirements():
                return
            setup_environment()
            run_migrations()
            start_server(reload=True)
            return
        
        elif command == "prod":
            print("🏭 تشغيل وضع الإنتاج...")
            if not check_requirements():
                return
            setup_environment()
            run_migrations()
            start_server(reload=False)
            return
        
        else:
            print(f"❌ أمر غير معروف: {command}")
            print("💡 الخيارات المتاحة:")
            print("   python run_backend.py setup    - إعداد النظام")
            print("   python run_backend.py dev      - تشغيل وضع التطوير")
            print("   python run_backend.py prod     - تشغيل وضع الإنتاج")
            print("   python run_backend.py test     - تشغيل الاختبارات")
            return
    
    # التشغيل الافتراضي (وضع التطوير)
    print("🔧 تشغيل النظام (وضع التطوير)...")
    
    # فحص المتطلبات
    if not check_requirements():
        print("\n💡 لتثبيت المتطلبات:")
        print("   pip install -r requirements.txt")
        return
    
    # إعداد البيئة
    setup_environment()
    
    # إعداد قاعدة البيانات
    run_migrations()
    
    # تشغيل الخادم
    print("\n" + "="*60)
    print("🎉 النظام جاهز!")
    print("="*60)
    
    start_server(reload=True)

if __name__ == "__main__":
    main()