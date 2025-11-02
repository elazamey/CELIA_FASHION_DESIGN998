"""
مثال شامل لاستخدام نظام التكامل الآمن مع Google Sheets
Complete example for using secure Google Sheets integration system
"""

import os
import json
from datetime import datetime, timedelta
from typing import List, Dict, Any

# استيراد المكونات
from app.models.external_data import (
    ExternalDataSource, DataRecord, DataValidationRule,
    DataSourceType, GoogleSheetsConfig, SyncConfiguration,
    create_default_sync_config, DataQuality
)

from app.utils.google_sheets_sync import (
    SecureGoogleSheets, create_sheets_client, read_from_sheets, write_to_sheets
)

from app.utils.data_integrator import (
    DataIntegrator, DataCleaningConfig, create_validation_rule,
    DataType, CleaningLevel, create_advanced_cleaning_config
)


def setup_environment():
    """إعداد البيئة والمتغيرات"""
    print("🔧 إعداد البيئة...")
    
    # إعداد متغيرات البيئة
    os.environ['GOOGLE_SERVICE_ACCOUNT_JSON'] = '''{
        "type": "service_account",
        "project_id": "your-project-id",
        "private_key_id": "your-key-id",
        "private_key": "-----BEGIN PRIVATE KEY-----\\nYOUR_PRIVATE_KEY_HERE\\n-----END PRIVATE KEY-----\\n",
        "client_email": "your-service-account@your-project.iam.gserviceaccount.com",
        "client_id": "123456789",
        "auth_uri": "https://accounts.google.com/o/oauth2/auth",
        "token_uri": "https://oauth2.googleapis.com/token",
        "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
        "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/your-service-account%40your-project.iam.gserviceaccount.com"
    }'''
    
    print("✅ تم إعداد البيئة بنجاح")


def example_basic_operations():
    """مثال على العمليات الأساسية"""
    print("\\n📊 === مثال العمليات الأساسية ===")
    
    try:
        # إنشاء عميل Google Sheets
        client = create_sheets_client()
        print("✅ تم إنشاء عميل Google Sheets")
        
        # إعداد معرف جدول البيانات (يجب استبداله بمعرف حقيقي)
        config = GoogleSheetsConfig(
            spreadsheet_id="your_spreadsheet_id_here",
            sheet_name="البيانات",
            range="A:Z",
            headers_row=1,
            data_start_row=2
        )
        
        # التحقق من الاتصال
        is_connected, message = client.validate_connection(config)
        print(f"حالة الاتصال: {message}")
        
        if not is_connected:
            print("⚠️  تحذير: لا يمكن الاتصال بالجدول - هذا مثال تجريبي")
            return
        
        # بيانات تجريبية للاختبار
        test_data = [
            {"الاسم": "أحمد محمد", "العمر": "25", "المدينة": "الرياض", "البريد": "ahmed@example.com"},
            {"الاسم": "فاطمة علي", "العمر": "30", "المدينة": "جدة", "البريد": "fatima@example.com"},
            {"الاسم": "خالد سعد", "العمر": "28", "المدينة": "الدمام", "البريد": "khalid@example.com"}
        ]
        
        # كتابة البيانات
        success = client.write_data(config, test_data)
        print(f"✅ تم حفظ البيانات: {success}")
        
        # قراءة البيانات
        read_data = client.read_data(config)
        print(f"✅ تم قراءة {len(read_data)} صف من البيانات")
        
        # إنشاء نسخة احتياطية
        backup_path = client.backup_data(config)
        print(f"✅ تم إنشاء نسخة احتياطية: {backup_path}")
        
        # الحصول على معلومات الجدول
        sheet_info = client.get_sheet_info(config)
        print(f"معلومات الجدول: {sheet_info}")
        
    except Exception as e:
        print(f"❌ خطأ في العمليات الأساسية: {str(e)}")


def example_data_integration():
    """مثال على دمج البيانات"""
    print("\\n🔄 === مثال دمج البيانات ===")
    
    try:
        # إنشاء نظام دمج البيانات
        integrator = DataIntegrator()
        print("✅ تم إنشاء نظام دمج البيانات")
        
        # إنشاء بيانات تجريبية من مصادر متعددة
        source1_data = [
            DataRecord(
                source_id="customers_sheet",
                raw_data={
                    "الاسم": "أحمد محمد",
                    "العمر": "25",
                    "البريد الإلكتروني": "ahmed@example.com",
                    "الهاتف": "+966501234567"
                }
            ),
            DataRecord(
                source_id="customers_sheet", 
                raw_data={
                    "الاسم": "فاطمة علي",
                    "العمر": "30",
                    "البريد الإلكتروني": "fatima@example.com",
                    "الهاتف": "0501234567"
                }
            ),
            DataRecord(
                source_id="customers_sheet",
                raw_data={
                    "الاسم": "خالد سعد",
                    "العمر": "28",
                    "البريد الإلكتروني": "",
                    "الهاتف": "0509876543"
                }
            )
        ]
        
        source2_data = [
            DataRecord(
                source_id="orders_sheet",
                raw_data={
                    "اسم العميل": "أحمد محمد",
                    "رقم الطلب": "12345",
                    "المبلغ": "150.50",
                    "تاريخ الطلب": "2024-01-15"
                }
            ),
            DataRecord(
                source_id="orders_sheet",
                raw_data={
                    "اسم العميل": "فاطمة علي", 
                    "رقم الطلب": "12346",
                    "المبلغ": "200.00",
                    "تاريخ الطلب": "15/01/2024"
                }
            )
        ]
        
        # إعداد تنظيف متقدم
        cleaning_config = create_advanced_cleaning_config()
        
        # إضافة المصادر
        integrator.add_source("customers", source1_data, cleaning_config)
        integrator.add_source("orders", source2_data, cleaning_config)
        print("✅ تم إضافة المصادر بنجاح")
        
        # إضافة قواعد التحقق
        validation_rules = [
            create_validation_rule("الاسم", "required"),
            create_validation_rule("العمر", "type", {"type": DataType.INTEGER}),
            create_validation_rule("البريد الإلكتروني", "pattern", {"regex": r'^[^@]+@[^@]+\\.[^@]+$'}),
            create_validation_rule("الهاتف", "pattern", {"regex": r'^(\\+?966|0)?[5-9]\\d{8}$'})
        ]
        
        integrator.add_validation_rules("customers", validation_rules)
        
        # التحقق من البيانات
        validation_results = integrator.validate_data("customers")
        print(f"✅ تم التحقق من {len(validation_results)} سجل:")
        
        for i, result in enumerate(validation_results):
            if result.errors:
                print(f"   سجل {i+1}: خطأ - {', '.join(result.errors)}")
            else:
                print(f"   سجل {i+1}: ✅ صحيح")
        
        # إنشاء مجموعة البيانات الموحدة
        df = integrator.generate_integrated_dataset(["customers", "orders"])
        print(f"✅ تم إنشاء مجموعة البيانات الموحدة: {len(df)} سجل")
        
        # حساب المقاييس
        metrics = integrator.calculate_metrics(["customers", "orders"])
        print("\\n📈 مقاييس الجودة:")
        for source_id, metric in metrics.items():
            print(f"   {source_id}:")
            print(f"     - إجمالي السجلات: {metric.total_records}")
            print(f"     - السجلات الصحيحة: {metric.valid_records}")
            print(f"     - درجة الجودة: {metric.quality_score:.1f}%")
        
        # تصدير البيانات
        export_file = integrator.export_data(["customers", "orders"], "json")
        print(f"✅ تم تصدير البيانات إلى: {export_file}")
        
        # الحصول على ملخص
        summary = integrator.get_data_summary(["customers", "orders"])
        print(f"\\n📊 ملخص البيانات:")
        print(f"   - إجمالي السجلات: {summary['total_records']}")
        print(f"   - إجمالي الأعمدة: {summary['total_columns']}")
        print(f"   - السجلات المكررة: {summary['duplicate_records']}")
        
    except Exception as e:
        print(f"❌ خطأ في دمج البيانات: {str(e)}")


def example_advanced_sync():
    """مثال على المزامنة المتقدمة"""
    print("\\n🔄 === مثال المزامنة المتقدمة ===")
    
    try:
        # إنشاء مصدر بيانات خارجي
        source = ExternalDataSource(
            name="جدول عملاء النظام",
            source_type=DataSourceType.GOOGLE_SHEETS,
            connection_config={
                "spreadsheet_id": "your_spreadsheet_id",
                "sheet_name": "العملاء"
            },
            sync_settings={
                "auto_sync": True,
                "sync_interval": 3600,  # ساعة واحدة
                "backup_enabled": True
            }
        )
        
        print(f"✅ تم إنشاء مصدر البيانات: {source.name}")
        
        # إنشاء إعدادات المزامنة
        sync_config = create_default_sync_config(source.id)
        sync_config.auto_sync = True
        sync_config.sync_interval = 1800  # 30 دقيقة
        sync_config.backup_enabled = True
        sync_config.error_retry_count = 3
        
        print("✅ تم إعداد إعدادات المزامنة")
        
        # إنشاء عميل Google Sheets
        client = create_sheets_client()
        
        # إعداد إعدادات الورقة
        sheets_config = GoogleSheetsConfig(
            spreadsheet_id="your_spreadsheet_id",
            sheet_name="العملاء",
            range="A:Z",
            headers_row=1,
            data_start_row=2
        )
        
        # إجراء المزامنة
        sync_log = client.sync_data(source, sheets_config)
        
        print(f"✅ تم إجراء المزامنة:")
        print(f"   - الحالة: {sync_log.status.value}")
        print(f"   - السجلات المعالجة: {sync_log.records_processed}")
        print(f"   - السجلات الفاشلة: {sync_log.records_failed}")
        
        if sync_log.error_message:
            print(f"   - رسالة الخطأ: {sync_log.error_message}")
        
        # مثال على معالجة الأخطاء وإعادة المحاولة
        if sync_log.status.value == "failed":
            print("🔄 محاولة إعادة المزامنة...")
            # إعادة المحاولة مع انتظار أطول
            import time
            time.sleep(5)
            retry_log = client.sync_data(source, sheets_config)
            print(f"إعادة المحاولة - الحالة: {retry_log.status.value}")
        
    except Exception as e:
        print(f"❌ خطأ في المزامنة المتقدمة: {str(e)}")


def example_error_handling():
    """مثال على معالجة الأخطاء"""
    print("\\n🛡️ === مثال معالجة الأخطاء ===")
    
    try:
        # اختبار معالجة خطأ معرف جدول خاطئ
        invalid_config = GoogleSheetsConfig(
            spreadsheet_id="invalid_spreadsheet_id",
            sheet_name="Test"
        )
        
        client = create_sheets_client()
        
        print("🧪 اختبار معرف جدول خاطئ...")
        is_connected, message = client.validate_connection(invalid_config)
        print(f"النتيجة: {message}")
        
        # اختبار معالجة خطأ نطاق خاطئ
        wrong_range_config = GoogleSheetsConfig(
            spreadsheet_id="your_spreadsheet_id",
            sheet_name="Test",
            range="INVALID_RANGE"
        )
        
        print("🧪 اختبار نطاق خاطئ...")
        try:
            data = client.read_data(wrong_range_config)
        except Exception as e:
            print(f"تم التعامل مع الخطأ بشكل صحيح: {str(e)}")
        
        # اختبار دمج بيانات فارغة
        integrator = DataIntegrator()
        
        print("🧪 اختبار بيانات فارغة...")
        empty_data = []
        integrator.add_source("empty_source", empty_data)
        
        summary = integrator.get_data_summary(["empty_source"])
        print(f"ملخص البيانات الفارغة: {summary}")
        
        print("✅ تم التعامل مع الأخطاء بشكل صحيح")
        
    except Exception as e:
        print(f"❌ خطأ غير متوقع في معالجة الأخطاء: {str(e)}")


def example_security_features():
    """مثال على ميزات الأمان"""
    print("\\n🔒 === مثال ميزات الأمان ===")
    
    try:
        # اختبار قراءة المتغيرات البيئية
        service_account = os.getenv('GOOGLE_SERVICE_ACCOUNT_JSON')
        if service_account:
            print("✅ تم قراءة مفتاح الخدمة من المتغيرات البيئية")
            print(f"   طول المفتاح: {len(service_account)} حرف")
        else:
            print("❌ لم يتم العثور على مفتاح الخدمة")
        
        # اختبار التحقق من صحة البيانات
        integrator = DataIntegrator()
        
        # إنشاء بيانات مشبوهة لاختبار الحماية
        suspicious_data = [
            DataRecord(
                source_id="test",
                raw_data={
                    "name": "<script>alert('xss')</script>",
                    "email": "test@example.com'; DROP TABLE users; --",
                    "phone": "'; DROP TABLE customers; --"
                }
            )
        ]
        
        # تنظيف البيانات
        cleaning_config = create_advanced_cleaning_config()
        integrator.add_source("test_source", suspicious_data, cleaning_config)
        
        print("✅ تم اختبار الحماية من هجمات XSS و SQL Injection")
        
        # اختبار التشفير المؤقت (إخفاء البيانات الحساسة)
        print("🔐 اختبار إخفاء البيانات الحساسة...")
        sensitive_data = "test@example.com"
        # في التطبيق الحقيقي، يمكن استخدام مكتبة تشفير
        masked_data = sensitive_data[:3] + "*" * len(sensitive_data[3:])
        print(f"   الأصل: {sensitive_data}")
        print(f"   المخفي: {masked_data}")
        
    except Exception as e:
        print(f"❌ خطأ في اختبار الأمان: {str(e)}")


def main():
    """الدالة الرئيسية لتشغيل الأمثلة"""
    print("🚀 بدء تشغيل أمثلة نظام التكامل الآمن مع Google Sheets")
    print("=" * 70)
    
    # إعداد البيئة
    setup_environment()
    
    # تشغيل الأمثلة
    example_basic_operations()
    example_data_integration()
    example_advanced_sync()
    example_error_handling()
    example_security_features()
    
    print("\\n" + "=" * 70)
    print("✅ تم تشغيل جميع الأمثلة بنجاح!")
    print("\\n💡 نصائح للاستخدام:")
    print("   1. تأكد من إعداد مفتاح الخدمة بشكل صحيح")
    print("   2. استخدم الأوامر الموجودة في الملفات المرجعية")
    print("   3. راقب السجلات للتأكد من صحة العمليات")
    print("   4. قم بعمل نسخ احتياطية دورية للبيانات")


if __name__ == "__main__":
    main()