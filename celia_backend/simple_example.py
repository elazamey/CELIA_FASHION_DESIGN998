"""
مثال بسيط ومنفصل لاستخدام نظام Google Sheets
Simple standalone example for using Google Sheets system
"""

import os
import sys

# إضافة مسار المجلد الحالي
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def main():
    print("🚀 مثال بسيط - نظام Google Sheets")
    print("=" * 50)
    
    # تحضير المتغيرات البيئية (مثال توضيحي)
    os.environ['GOOGLE_SERVICE_ACCOUNT_JSON'] = '''{
        "type": "service_account",
        "project_id": "your-project-id",
        "private_key_id": "your-key-id",
        "private_key": "-----BEGIN PRIVATE KEY-----\\nYOUR_PRIVATE_KEY\\n-----END PRIVATE KEY-----\\n",
        "client_email": "your-service@your-project.iam.gserviceaccount.com",
        "client_id": "123456789",
        "auth_uri": "https://accounts.google.com/o/oauth2/auth",
        "token_uri": "https://oauth2.googleapis.com/token",
        "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
        "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/your-service%40your-project.iam.gserviceaccount.com"
    }'''
    
    try:
        # استيراد النظام
        from app.utils.google_sheets_sync import create_sheets_client
        from app.models.external_data import GoogleSheetsConfig
        
        print("✅ تم تحميل النظام بنجاح")
        
        # إنشاء عميل Google Sheets
        client = create_sheets_client()
        print("✅ تم إنشاء عميل Google Sheets")
        
        # إعداد إعدادات الجدول
        config = GoogleSheetsConfig(
            spreadsheet_id="your_spreadsheet_id_here",
            sheet_name="Test Sheet",
            range="A:Z"
        )
        print("✅ تم إعداد إعدادات الجدول")
        
        # بيانات تجريبية
        sample_data = [
            {"الاسم": "أحمد", "العمر": "25", "المدينة": "الرياض"},
            {"الاسم": "فاطمة", "العمر": "30", "المدينة": "جدة"},
            {"الاسم": "محمد", "العمر": "28", "المدينة": "الدمام"}
        ]
        
        # كتابة البيانات (يجب وجود جدول حقيقي)
        print("📝 كتابة البيانات...")
        try:
            success = client.write_data(config, sample_data)
            if success:
                print("✅ تم حفظ البيانات بنجاح")
            else:
                print("❌ فشل في حفظ البيانات")
        except Exception as e:
            print(f"⚠️  خطأ في الكتابة (متوقع للجدول التجريبي): {str(e)}")
        
        # قراءة البيانات
        print("📖 قراءة البيانات...")
        try:
            data = client.read_data(config)
            print(f"✅ تم قراءة {len(data)} صف من البيانات")
            
            # عرض البيانات
            for i, row in enumerate(data[:3], 1):  # أول 3 صفوف فقط
                print(f"   الصف {i}: {row}")
        except Exception as e:
            print(f"⚠️  خطأ في القراءة (متوقع للجدول التجريبي): {str(e)}")
        
        # إنشاء نسخة احتياطية
        print("💾 إنشاء نسخة احتياطية...")
        try:
            backup_path = client.backup_data(config)
            print(f"✅ تم إنشاء النسخة الاحتياطية: {backup_path}")
        except Exception as e:
            print(f"❌ خطأ في إنشاء النسخة الاحتياطية: {str(e)}")
        
        print("\\n" + "=" * 50)
        print("🎉 تم تشغيل المثال بنجاح!")
        print("\\n💡 ملاحظات:")
        print("   - يجب استبدال your_spreadsheet_id بمعرف جدول حقيقي")
        print("   - يجب إعداد مفتاح خدمة Google صحيح")
        print("   - يمكن استخدام هذه الأوامر في تطبيقات حقيقية")
        
    except ImportError as e:
        print(f"❌ خطأ في استيراد النظام: {str(e)}")
        print("\\n🔧 لحل هذه المشكلة:")
        print("   1. تأكد من تثبيت التبعيات: pip install -r requirements.txt")
        print("   2. تأكد من أن جميع الملفات في المكان الصحيح")
        
    except Exception as e:
        print(f"❌ خطأ غير متوقع: {str(e)}")


if __name__ == "__main__":
    main()