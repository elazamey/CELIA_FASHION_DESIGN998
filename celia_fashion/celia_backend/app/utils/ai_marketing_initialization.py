"""
تهيئة نظام التسويق الذكي
AI Marketing System Initialization - CELIA FASHION
"""

import os
import sys
import json
import asyncio
from datetime import datetime
from sqlalchemy.orm import Session
from typing import Dict, Any

# إضافة مسار نظام التسويق الذكي
marketing_ai_path = "/workspace/celia_fashion/marketing_ai"
if marketing_ai_path not in sys.path:
    sys.path.append(marketing_ai_path)

from ..database import SessionLocal
from ..utils.ai_marketing_integration import AIMarketingIntegrationService


def initialize_ai_marketing_system(db: Session = None) -> Dict[str, Any]:
    """تهيئة نظام التسويق الذكي عند بدء تشغيل الباك إند"""
    try:
        if not db:
            db = SessionLocal()
        
        print("🤖 بدء تهيئة نظام التسويق الذكي...")
        
        # إنشاء خدمة التكامل
        ai_service = AIMarketingIntegrationService(db)
        
        # تهيئة ملفات النظام
        _initialize_system_files()
        
        # مزامنة النظام مع قاعدة البيانات
        sync_result = ai_service.sync_ai_system_with_database()
        
        # تحديث حالة النظام
        _update_system_status(sync_result)
        
        print("✅ تم تهيئة نظام التسويق الذكي بنجاح!")
        
        return {
            'success': True,
            'initialized_at': datetime.now().isoformat(),
            'sync_result': sync_result,
            'message': 'تم تهيئة نظام التسويق الذكي بنجاح'
        }
        
    except Exception as e:
        print(f"❌ خطأ في تهيئة نظام التسويق الذكي: {e}")
        return {
            'success': False,
            'error': str(e),
            'message': 'فشل في تهيئة نظام التسويق الذكي'
        }
    finally:
        if db:
            db.close()


def _initialize_system_files():
    """تهيئة ملفات النظام الأساسية"""
    base_path = "/workspace/celia_fashion/marketing_ai"
    
    # إنشاء ملف حالة النظام إذا لم يكن موجوداً
    system_state_file = os.path.join(base_path, "system_state.json")
    if not os.path.exists(system_state_file):
        initial_state = {
            'system_active': True,
            'initialized_at': datetime.now().isoformat(),
            'content_generator': {'status': 'active', 'last_run': None},
            'social_automation': {'status': 'active', 'last_run': None},
            'email_marketing': {'status': 'active', 'last_run': None},
            'seo_optimizer': {'status': 'active', 'last_run': None},
            'loyalty_program': {'status': 'active', 'last_run': None},
            'analytics_dashboard': {'status': 'active', 'last_run': None},
            'promotion_generator': {'status': 'active', 'last_run': None},
            'daily_tasks_completed': 0,
            'campaigns_running': 0,
            'last_update': datetime.now().strftime('%Y-%m-%d %H:%M')
        }
        
        with open(system_state_file, 'w', encoding='utf-8') as f:
            json.dump(initial_state, f, ensure_ascii=False, indent=2)
    
    # إنشاء ملف تقسيم العملاء إذا لم يكن موجوداً
    segments_file = os.path.join(base_path, "customer_segments.json")
    if not os.path.exists(segments_file):
        initial_segments = {
            'new_customers': {
                'name': 'عملاء جدد',
                'description': 'عملاء مسجلون خلال آخر 30 يوم',
                'criteria': {'registration_days': 30},
                'count': 0
            },
            'loyal_customers': {
                'name': 'عملاء مخلصون',
                'description': 'عملاء أكملوا 3 طلبات أو أكثر',
                'criteria': {'orders_count': 3},
                'count': 0
            },
            'high_value': {
                'name': 'عملاء عالي القيمة',
                'description': 'عملاء بإجمالي مشتريات أكثر من 1000 ريال',
                'criteria': {'total_purchases': 1000},
                'count': 0
            }
        }
        
        with open(segments_file, 'w', encoding='utf-8') as f:
            json.dump(initial_segments, f, ensure_ascii=False, indent=2)
    
    # إنشاء ملف قوالب البريد الإلكتروني إذا لم يكن موجوداً
    templates_file = os.path.join(base_path, "email_templates.json")
    if not os.path.exists(templates_file):
        initial_templates = {
            'welcome_email': {
                'subject': 'مرحباً بك في CELIA FASHION! 👗',
                'content': '''
                <div style="font-family: 'Arial', sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #ff6b9d, #c44569);">
                    <div style="padding: 40px; text-align: center; color: white;">
                        <h1 style="font-size: 28px; margin-bottom: 20px;">مرحباً بك في عالم CELIA FASHION!</h1>
                        <p style="font-size: 18px; margin-bottom: 30px;">نحن سعداء لانضمامك إلى عائلتنا الفاشيونية</p>
                        <div style="background: white; padding: 30px; border-radius: 15px; color: #333; margin: 20px 0;">
                            <h2 style="color: #ff6b9d;">🎁 عرض ترحيبي خاص</h2>
                            <p style="font-size: 16px;">احصل على خصم 15% على أول طلب لك</p>
                            <div style="background: #ff6b9d; color: white; padding: 15px; border-radius: 10px; font-size: 20px; font-weight: bold; margin: 20px 0;">
                                WELCOME15
                            </div>
                            <a href="#" style="background: linear-gradient(135deg, #ff6b9d, #c44569); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; display: inline-block; margin-top: 20px;">تسوق الآن</a>
                        </div>
                    </div>
                </div>
                ''',
                'variables': ['customer_name', 'discount_code']
            },
            'abandoned_cart': {
                'subject': 'لا تنس عناصرك المفضلة! 🛍️',
                'content': '''
                <div style="font-family: 'Arial', sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #ff6b9d, #c44569); padding: 30px; text-align: center; color: white;">
                        <h1>عناصرك تنتظرك! 💝</h1>
                        <p>لقد تركت بعض القطع الرائعة في سلة التسوق</p>
                    </div>
                    <div style="padding: 30px; background: white;">
                        <h2 style="color: #ff6b9d;">استكمل طلبك واحصل على خصم إضافي 10%</h2>
                        <p>استخدم الكود: <strong>COMPLETE10</strong></p>
                        <a href="#" style="background: #ff6b9d; color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; display: inline-block; margin-top: 20px;">استكمال الشراء</a>
                    </div>
                </div>
                ''',
                'variables': ['customer_name', 'cart_items', 'discount_code']
            },
            'order_confirmation': {
                'subject': 'تأكيد طلبك - CELIA FASHION ✨',
                'content': '''
                <div style="font-family: 'Arial', sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #ff6b9d, #c44569); padding: 30px; text-align: center; color: white;">
                        <h1>شكراً لك! 🙏</h1>
                        <p>تم تأكيد طلبك بنجاح</p>
                    </div>
                    <div style="padding: 30px; background: white;">
                        <h2 style="color: #ff6b9d;">تفاصيل الطلب</h2>
                        <p><strong>رقم الطلب:</strong> {{order_number}}</p>
                        <p><strong>تاريخ الطلب:</strong> {{order_date}}</p>
                        <p><strong>المبلغ الإجمالي:</strong> {{total_amount}} ريال</p>
                        <a href="#" style="background: #ff6b9d; color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; display: inline-block; margin-top: 20px;">تتبع الطلب</a>
                    </div>
                </div>
                ''',
                'variables': ['customer_name', 'order_number', 'order_date', 'total_amount', 'order_items']
            }
        }
        
        with open(templates_file, 'w', encoding='utf-8') as f:
            json.dump(initial_templates, f, ensure_ascii=False, indent=2)
    
    print("📁 تم تهيئة ملفات النظام الأساسية")


def _update_system_status(sync_result: Dict[str, Any]):
    """تحديث حالة النظام بعد المزامنة"""
    try:
        status_file = "/workspace/celia_fashion/marketing_ai/system_state.json"
        
        with open(status_file, 'r', encoding='utf-8') as f:
            status = json.load(f)
        
        # تحديث حالة المزامنة
        status.update({
            'last_sync': datetime.now().isoformat(),
            'sync_successful': sync_result.get('success', False),
            'campaigns_synced': sync_result.get('campaigns_synced', 0),
            'templates_synced': sync_result.get('templates_synced', 0),
            'offers_synced': sync_result.get('offers_synced', 0),
            'last_update': datetime.now().strftime('%Y-%m-%d %H:%M')
        })
        
        with open(status_file, 'w', encoding='utf-8') as f:
            json.dump(status, f, ensure_ascii=False, indent=2)
        
        print("📊 تم تحديث حالة النظام")
        
    except Exception as e:
        print(f"⚠️ خطأ في تحديث حالة النظام: {e}")


async def run_initial_ai_tasks():
    """تشغيل المهام الأولية لنظام التسويق الذكي"""
    try:
        print("🚀 بدء تشغيل المهام الأولية...")
        
        # استيراد نظام التسويق الذكي
        try:
            from main_system import CeliaFashionMarketingAI as MarketingAISystem
            
            ai_system = MarketingAISystem()
            
            # تشغيل المهام الأولية
            await asyncio.to_thread(ai_system.initialize_all_systems)
            
            # تشغيل تحليل أولي
            await asyncio.to_thread(ai_system.daily_automation)
            
            print("✅ تم تشغيل المهام الأولية بنجاح")
            
        except ImportError:
            print("⚠️ لا يمكن استيراد نظام التسويق الذكي")
        
    except Exception as e:
        print(f"❌ خطأ في تشغيل المهام الأولية: {e}")


def health_check_ai_marketing() -> Dict[str, Any]:
    """فحص صحة نظام التسويق الذكي"""
    try:
        base_path = "/workspace/celia_fashion/marketing_ai"
        
        # فحص وجود الملفات الأساسية
        required_files = [
            "main_system.py",
            "content_generator.py", 
            "social_automation.py",
            "email_marketing.py",
            "seo_optimizer.py",
            "loyalty_program.py",
            "analytics_dashboard.py",
            "promotion_generator.py"
        ]
        
        missing_files = []
        for file in required_files:
            if not os.path.exists(os.path.join(base_path, file)):
                missing_files.append(file)
        
        # فحص حالة النظام
        status_file = os.path.join(base_path, "system_state.json")
        system_status = None
        if os.path.exists(status_file):
            with open(status_file, 'r', encoding='utf-8') as f:
                system_status = json.load(f)
        
        return {
            'healthy': len(missing_files) == 0,
            'missing_files': missing_files,
            'system_status': system_status,
            'checked_at': datetime.now().isoformat()
        }
        
    except Exception as e:
        return {
            'healthy': False,
            'error': str(e),
            'checked_at': datetime.now().isoformat()
        }


def get_ai_system_info() -> Dict[str, Any]:
    """الحصول على معلومات نظام التسويق الذكي"""
    try:
        base_path = "/workspace/celia_fashion/marketing_ai"
        
        # قراءة حالة النظام
        status_file = os.path.join(base_path, "system_state.json")
        system_status = {}
        if os.path.exists(status_file):
            with open(status_file, 'r', encoding='utf-8') as f:
                system_status = json.load(f)
        
        # قراءة تقسيمات العملاء
        segments_file = os.path.join(base_path, "customer_segments.json")
        customer_segments = {}
        if os.path.exists(segments_file):
            with open(segments_file, 'r', encoding='utf-8') as f:
                customer_segments = json.load(f)
        
        # عدد الملفات
        files_count = len([f for f in os.listdir(base_path) if f.endswith('.py')])
        
        return {
            'system_active': system_status.get('system_active', False),
            'subsystems_count': len([k for k, v in system_status.items() if isinstance(v, dict) and v.get('status') == 'active']),
            'customer_segments_count': len(customer_segments),
            'files_count': files_count,
            'last_update': system_status.get('last_update', 'غير معروف'),
            'initialization_status': 'مفعل' if system_status else 'غير مفعل'
        }
        
    except Exception as e:
        return {
            'error': str(e),
            'initialization_status': 'خطأ'
        }