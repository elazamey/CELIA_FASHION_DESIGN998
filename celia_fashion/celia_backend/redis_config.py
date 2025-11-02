# -*- coding: utf-8 -*-
"""
تكوين Redis لنظام Analytics
إعدادات Redis للإحصائيات والتخزين المؤقت
"""

import os
import json
from typing import Dict, Any, Optional
from datetime import timedelta


class RedisConfig:
    """إعدادات Redis لنظام Analytics"""
    
    def __init__(self):
        # إعدادات Redis الأساسية
        self.host = os.getenv('REDIS_HOST', 'localhost')
        self.port = int(os.getenv('REDIS_PORT', 6379))
        self.db = int(os.getenv('REDIS_DB', 0))
        self.password = os.getenv('REDIS_PASSWORD')
        
        # إعدادات عامة
        self.charset = 'utf-8'
        self.decode_responses = True
        
        # أوقات انتهاء الصلاحية (بالثواني)
        self.expire_times = {
            'dashboard_stats': 300,      # 5 دقائق
            'analytics_data': 600,       # 10 دقائق  
            'user_analytics': 900,       # 15 دقيقة
            'product_analytics': 600,    # 10 دقائق
            'revenue_analytics': 1800,   # 30 دقيقة
            'traffic_data': 600,         # 10 دقائق
            'kpi_metrics': 300,          # 5 دقائق
            'scheduled_reports': 3600,   # ساعة واحدة
            'user_tracking': 86400,      # 24 ساعة
            'page_analytics': 3600,      # ساعة واحدة
        }
        
        # مفاتيح Redis
        self.key_prefix = 'celia_analytics:'
        
    def get_connection_url(self) -> str:
        """إرجاع رابط الاتصال بـ Redis"""
        if self.password:
            return f"redis://:{self.password}@{self.host}:{self.port}/{self.db}"
        return f"redis://{self.host}:{self.port}/{self.db}"
    
    def get_key(self, key_type: str, identifier: str = "") -> str:
        """إنشاء مفتاح Redis"""
        if identifier:
            return f"{self.key_prefix}{key_type}:{identifier}"
        return f"{self.key_prefix}{key_type}"
    
    def get_expire_time(self, key_type: str) -> int:
        """إرجاع وقت انتهاء الصلاحية للمفتاح"""
        return self.expire_times.get(key_type, 3600)
    
    def get_cache_config(self) -> Dict[str, Any]:
        """إرجاع إعدادات التخزين المؤقت"""
        return {
            'host': self.host,
            'port': self.port,
            'db': self.db,
            'password': self.password,
            'charset': self.charset,
            'decode_responses': self.decode_responses,
            'expire_times': self.expire_times,
            'key_prefix': self.key_prefix
        }


# إعدادات Celery للـ Reports المجدولة
class CeleryConfig:
    """إعدادات Celery للتقارير المجدولة"""
    
    def __init__(self):
        # إعدادات Broker (Redis)
        self.broker_url = os.getenv('CELERY_BROKER_URL', 'redis://localhost:6379/1')
        self.result_backend = os.getenv('CELERY_RESULT_BACKEND', 'redis://localhost:6379/2')
        
        # إعدادات task
        self.task_serializer = 'json'
        self.result_serializer = 'json'
        self.accept_content = ['json']
        self.result_expires = 3600
        self.task_track_started = True
        self.task_time_limit = 30 * 60  # 30 دقيقة
        self.task_soft_time_limit = 25 * 60  # 25 دقيقة
        
        # إعدادات الـ worker
        self.worker_prefetch_multiplier = 1
        self.worker_max_tasks_per_child = 1000
        
        # التقارير المجدولة
        self.schedule_tasks = {
            'daily_reports': {
                'task': 'app.utils.reports.generate_daily_reports',
                'schedule': timedelta(hours=6),  # يومياً في الساعة 6 صباحاً
            },
            'weekly_reports': {
                'task': 'app.utils.reports.generate_weekly_reports', 
                'schedule': timedelta(hours=24 * 7),  # أسبوعياً
            },
            'monthly_reports': {
                'task': 'app.utils.reports.generate_monthly_reports',
                'schedule': timedelta(hours=24 * 30),  # شهرياً
            },
            'clean_old_data': {
                'task': 'app.utils.reports.clean_old_analytics_data',
                'schedule': timedelta(hours=24),  # يومياً
            }
        }
    
    def get_celery_config(self) -> Dict[str, Any]:
        """إرجاع إعدادات Celery"""
        return {
            'broker_url': self.broker_url,
            'result_backend': self.result_backend,
            'task_serializer': self.task_serializer,
            'result_serializer': self.result_serializer,
            'accept_content': self.accept_content,
            'result_expires': self.result_expires,
            'task_track_started': self.task_track_started,
            'task_time_limit': self.task_time_limit,
            'task_soft_time_limit': self.task_soft_time_limit,
            'worker_prefetch_multiplier': self.worker_prefetch_multiplier,
            'worker_max_tasks_per_child': self.worker_max_tasks_per_child,
            'beat_schedule': self.schedule_tasks,
            'timezone': 'UTC',
            'enable_utc': True,
        }


# إنشاء مثيلات الإعدادات
redis_config = RedisConfig()
celery_config = CeleryConfig()


def save_config_to_env():
    """حفظ الإعدادات في ملف .env"""
    env_content = f"""
# Redis Configuration
REDIS_HOST={redis_config.host}
REDIS_PORT={redis_config.port}
REDIS_DB={redis_config.db}
REDIS_PASSWORD={redis_config.password or ''}

# Celery Configuration
CELERY_BROKER_URL={celery_config.broker_url}
CELERY_RESULT_BACKEND={celery_config.result_backend}

# Analytics Settings
ANALYTICS_CACHE_PREFIX={redis_config.key_prefix}
ANALYTICS_EXPIRE_TIME={redis_config.expire_times['dashboard_stats']}
"""
    
    # حفظ في ملف .env.local إذا لم يكن موجوداً
    env_file = '/workspace/celia_fashion/celia_backend/.env.local'
    try:
        with open(env_file, 'w', encoding='utf-8') as f:
            f.write(env_content)
        print(f"✅ تم حفظ إعدادات Redis في {env_file}")
    except Exception as e:
        print(f"❌ خطأ في حفظ ملف الإعدادات: {e}")


if __name__ == "__main__":
    # اختبار الإعدادات
    print("🔧 إعدادات Redis:")
    print(f"  - Host: {redis_config.host}")
    print(f"  - Port: {redis_config.port}")
    print(f"  - DB: {redis_config.db}")
    print(f"  - Connection URL: {redis_config.get_connection_url()}")
    
    print("\n🔄 إعدادات Celery:")
    print(f"  - Broker URL: {celery_config.broker_url}")
    print(f"  - Result Backend: {celery_config.result_backend}")
    
    print("\n📊 أوقات انتهاء الصلاحية:")
    for key, value in redis_config.expire_times.items():
        print(f"  - {key}: {value} ثانية")
    
    print("\n⚙️ المهام المجدولة:")
    for task_name in celery_config.schedule_tasks.keys():
        print(f"  - {task_name}")
    
    # حفظ الإعدادات
    save_config_to_env()
