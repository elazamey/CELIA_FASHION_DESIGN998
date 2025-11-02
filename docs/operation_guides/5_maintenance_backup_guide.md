# دليل الصيانة والنسخ الاحتياطية - متجر CELIA

## 📋 نظرة عامة

دليل شامل لصيانة وإدارة النسخ الاحتياطية لنظام متجر CELIA، يغطي الجدولة الزمنية للصيانة الدورية، إدارة النسخ الاحتياطية، مراقبة الأداء، واستعادة البيانات في حالات الطوارئ.

---

## 🎯 الأهداف الرئيسية

- ضمان استمرارية العمل على مدار الساعة
- حماية البيانات من الفقدان أو التلف
- تحسين أداء النظام بانتظام
- تقليل وقت التوقف إلى الحد الأدنى
- ضمان الاسترداد السريع في حالات الطوارئ

---

## ⏰ جدولة الصيانة

### 📅 الصيانة اليومية

**الفحص اليومي (2:00 ص):**
```bash
#!/bin/bash
# daily_maintenance.sh

echo "بدء الصيانة اليومية - $(date)"

# 1. فحص حالة الخدمات
echo "فحص حالة الخدمات..."
systemctl status celia-api
systemctl status celia-frontend
systemctl status postgresql
systemctl status redis
systemctl status nginx

# 2. فحص مساحة القرص
echo "فحص مساحة القرص..."
df -h
du -sh /var/log/celia/*

# 3. فحص سجلات الأخطاء
echo "فحص سجلات الأخطاء..."
grep -i "error" /var/log/celia/*.log | tail -50

# 4. تشغيل النسخ الاحتياطي
echo "تشغيل النسخة الاحتياطية اليومية..."
/opt/celia/scripts/backup_daily.sh

# 5. تنظيف الملفات المؤقتة
echo "تنظيف الملفات المؤقتة..."
find /tmp/celia_* -mtime +7 -delete
find /var/cache/celia/* -mtime +1 -delete

# 6. تحديث المؤشرات
echo "تحديث مؤشرات قاعدة البيانات..."
psql -d celia_db -c "ANALYZE;"

echo "انتهاء الصيانة اليومية - $(date)"
```

### 🗓️ الصيانة الأسبوعية

**الأحد 1:00 ص:**
```bash
#!/bin/bash
# weekly_maintenance.sh

echo "بدء الصيانة الأسبوعية - $(date)"

# 1. فحص شامل للنظام
echo "فحص شامل للنظام..."
/opt/celia/scripts/system_health_check.sh

# 2. تحديث البرمجيات
echo "تحديث البرمجيات..."
apt update
apt list --upgradable
/opt/celia/scripts/apply_security_updates.sh

# 3. نسخ احتياطي شامل
echo "تشغيل النسخة الاحتياطية الأسبوعية..."
/opt/celia/scripts/backup_weekly.sh

# 4. فحص أمان النظام
echo "فحص أمان النظام..."
/opt/celia/scripts/security_scan.sh
/opt/celia/scripts/firewall_check.sh

# 5. تنظيف قاعدة البيانات
echo "تنظيف قاعدة البيانات..."
psql -d celia_db -c "VACUUM ANALYZE;"
psql -d celia_db -c "REINDEX DATABASE celia_db;"

# 6. فحص تكامل البيانات
echo "فحص تكامل البيانات..."
/opt/celia/scripts/data_integrity_check.sh

# 7. إعدادات النسخ الاحتياطي
echo "مراجعة إعدادات النسخ الاحتياطية..."
/opt/celia/scripts/verify_backup_configs.sh

echo "انتهاء الصيانة الأسبوعية - $(date)"
```

### 📆 الصيانة الشهرية

**أول سبت 12:00 ص:**
```bash
#!/bin/bash
# monthly_maintenance.sh

echo "بدء الصيانة الشهرية - $(date)"

# 1. تحديث نظام التشغيل الكامل
echo "تحديث نظام التشغيل..."
apt update && apt full-upgrade -y

# 2. تحديث متغيرات البيئة
echo "تحديث متغيرات البيئة..."
source /opt/celia/env/production.env
export $(cat /opt/celia/env/production.env | grep -v ^# | xargs)

# 3. تحليل الأداء
echo "تحليل أداء النظام..."
/opt/celia/scripts/performance_analysis.sh
/opt/celia/scripts/database_performance_check.sh

# 4. تدقيق أمني شامل
echo "تدقيق أمني شامل..."
/opt/celia/scripts/comprehensive_security_audit.sh
/opt/celia/scripts/password_strength_check.sh
/opt/celia/scripts/certificate_renewal_check.sh

# 5. اختبار النسخ الاحتياطية
echo "اختبار النسخ الاحتياطية..."
/opt/celia/scripts/test_recovery_procedures.sh

# 6. تنظيف شامل
echo "تنظيف شامل للنظام..."
/opt/celia/scripts/deep_cleanup.sh

# 7. تحديث الوثائق
echo "تحديث الوثائق..."
/opt/celia/scripts/update_documentation.sh

echo "انتهاء الصيانة الشهرية - $(date)"
```

### 🗄️ صيانة قاعدة البيانات

**عمليات PostgreSQL:**
```sql
-- maintenance_tasks.sql

-- 1. تحليل إحصائيات الجداول
ANALYZE;

-- 2. إعادة بناء الفهارس المعطوبة
REINDEX DATABASE celia_db;

-- 3. تنظيف المساحة المهدرة
VACUUM FULL;

-- 4. فحص سلامة الجداول
SELECT schemaname, tablename, n_dead_tup 
FROM pg_stat_user_tables 
WHERE n_dead_tup > 1000;

-- 5. مراقبة المؤشرات
SELECT 
    schemaname,
    tablename,
    n_tup_ins as inserts,
    n_tup_upd as updates,
    n_tup_del as deletes,
    n_live_tup as live_tuples,
    n_dead_tup as dead_tuples
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC;

-- 6. إحصائيات أداء الاستعلامات
SELECT 
    query,
    calls,
    total_time,
    mean_time,
    rows
FROM pg_stat_statements
ORDER BY total_time DESC
LIMIT 10;

-- 7. مراقبة الاتصالات النشطة
SELECT 
    datname,
    numbackends as active_connections,
    xact_commit,
    xact_rollback,
    blks_read,
    blks_hit,
    tup_returned,
    tup_fetched
FROM pg_stat_database
WHERE datname = 'celia_db';
```

---

## 💾 إدارة النسخ الاحتياطية

### 🔄 استراتيجية النسخ الاحتياطية

**نموذج 3-2-1:**
```
3 نسخ من البيانات:
├── نسخة أساسية في الإنتاج
├── نسخة في التخزين المحلي
└── نسخة في التخزين السحابي

2 أنواع وسائط تخزين:
├── القرص الصلب المحلي
└── التخزين السحابي (AWS S3/Google Cloud)

1 نسخة خارج الموقع:
└── في موقع جغرافي منفصل
```

**جدولة النسخ الاحتياطية:**
```yaml
backup_schedule:
  continuous:
    # Transaction Log Shipping
    wal_archiving: 
      frequency: "continuous"
      retention: "7 days"
    
    # Real-time replication
    streaming_replication:
      primary: "production-db"
      replica: "backup-db"
      lag_threshold: "1 second"
  
  daily:
    # Full database backup
    full_backup:
      time: "02:00"
      retention: "30 days"
      compression: "gzip"
      encryption: "AES-256"
    
    # File system backup
    files_backup:
      time: "03:00"
      include:
        - "/var/www/celia"
        - "/etc/celia"
        - "/opt/celia/uploads"
      retention: "30 days"
  
  weekly:
    # Full system backup
    system_backup:
      time: "Sunday 01:00"
      method: "rsync"
      compression: "xz"
      retention: "12 weeks"
  
  monthly:
    # Archive backup
    archive_backup:
      time: "First Saturday 00:00"
      destination: "offsite-storage"
      encryption: "AES-256-GCM"
      retention: "12 months"
```

### 🛠️ أدوات النسخ الاحتياطية

**أداة النسخ الاحتياطية الرئيسية:**
```python
#!/usr/bin/env python3
# backup_manager.py

import os
import subprocess
import gzip
import shutil
from datetime import datetime, timedelta
import boto3
import psycopg2
from cryptography.fernet import Fernet
import logging

class BackupManager:
    def __init__(self, config):
        self.config = config
        self.logger = logging.getLogger(__name__)
        self.setup_logging()
        
    def setup_logging(self):
        """إعداد نظام السجلات"""
        logging.basicConfig(
            level=logging.INFO,
            format='%(asctime)s - %(levelname)s - %(message)s',
            handlers=[
                logging.FileHandler('/var/log/celia/backup.log'),
                logging.StreamHandler()
            ]
        )
    
    def create_database_backup(self, backup_type='full'):
        """إنشاء نسخة احتياطية لقاعدة البيانات"""
        
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        backup_filename = f"celia_db_{backup_type}_{timestamp}.sql"
        backup_path = f"/backup/database/{backup_filename}"
        
        try:
            # إنشاء اتصال بقاعدة البيانات
            conn = psycopg2.connect(
                host=self.config['db_host'],
                database=self.config['db_name'],
                user=self.config['db_user'],
                password=self.config['db_password']
            )
            
            if backup_type == 'full':
                # نسخة كاملة
                with open(backup_path, 'w') as f:
                    subprocess.Popen([
                        'pg_dump', '-h', self.config['db_host'],
                        '-U', self.config['db_user'],
                        '-d', self.config['db_name'],
                        '--verbose', '--clean', '--no-owner'
                    ], stdout=f)
            
            elif backup_type == 'schema':
                # نسخة من البنية فقط
                subprocess.run([
                    'pg_dump', '-h', self.config['db_host'],
                    '-U', self.config['db_user'],
                    '-d', self.config['db_name'],
                    '--schema-only', '--verbose'
                ], stdout=open(backup_path, 'w'))
            
            # ضغط النسخة الاحتياطية
            compressed_path = f"{backup_path}.gz"
            with open(backup_path, 'rb') as f_in:
                with gzip.open(compressed_path, 'wb') as f_out:
                    shutil.copyfileobj(f_in, f_out)
            
            # حذف النسخة غير المضغوطة
            os.remove(backup_path)
            
            # تشفير النسخة الاحتياطية
            encrypted_path = self.encrypt_backup(compressed_path)
            
            # رفع إلى التخزين السحابي
            cloud_upload_success = self.upload_to_cloud(encrypted_path)
            
            # تنظيف النسخ القديمة
            self.cleanup_old_backups()
            
            self.logger.info(f"تم إنشاء النسخة الاحتياطية: {encrypted_path}")
            return {
                'status': 'success',
                'backup_file': encrypted_path,
                'size_mb': os.path.getsize(encrypted_path) / (1024*1024),
                'cloud_uploaded': cloud_upload_success
            }
            
        except Exception as e:
            self.logger.error(f"خطأ في إنشاء النسخة الاحتياطية: {e}")
            return {'status': 'error', 'error': str(e)}
    
    def encrypt_backup(self, backup_path):
        """تشفير النسخة الاحتياطية"""
        
        # تحميل مفتاح التشفير
        encryption_key = os.environ.get('BACKUP_ENCRYPTION_KEY')
        if not encryption_key:
            # إنشاء مفتاح جديد
            encryption_key = Fernet.generate_key().decode()
            # حفظ المفتاح في مكان آمن
            self.store_encryption_key(encryption_key)
        
        fernet = Fernet(encryption_key.encode())
        
        # قراءة وتشفير الملف
        with open(backup_path, 'rb') as file:
            encrypted_data = fernet.encrypt(file.read())
        
        # حفظ الملف المشفر
        encrypted_path = f"{backup_path}.enc"
        with open(encrypted_path, 'wb') as file:
            file.write(encrypted_data)
        
        # حذف النسخة الأصلية
        os.remove(backup_path)
        
        return encrypted_path
    
    def upload_to_cloud(self, backup_path):
        """رفع النسخة الاحتياطية للتخزين السحابي"""
        
        try:
            s3_client = boto3.client('s3')
            
            # تحديد مسار التخزين
            timestamp = datetime.now().strftime('%Y/%m/%d')
            s3_key = f"backups/celia/{timestamp}/{os.path.basename(backup_path)}"
            
            # رفع الملف
            s3_client.upload_file(
                backup_path,
                self.config['s3_bucket'],
                s3_key,
                ExtraArgs={
                    'ServerSideEncryption': 'AES256',
                    'StorageClass': 'STANDARD_IA'  # تخزين غير ساخن
                }
            )
            
            # التحقق من الرفع
            response = s3_client.head_object(
                Bucket=self.config['s3_bucket'],
                Key=s3_key
            )
            
            self.logger.info(f"تم رفع النسخة الاحتياطية إلى S3: {s3_key}")
            return True
            
        except Exception as e:
            self.logger.error(f"خطأ في رفع النسخة الاحتياطية: {e}")
            return False
    
    def restore_database(self, backup_path, target_db):
        """استعادة قاعدة البيانات من نسخة احتياطية"""
        
        try:
            # فك التشفير
            decrypted_path = self.decrypt_backup(backup_path)
            
            # فك الضغط
            uncompressed_path = self.decompress_backup(decrypted_path)
            
            # استعادة قاعدة البيانات
            with open(uncompressed_path, 'r') as f:
                subprocess.run([
                    'psql', '-h', self.config['db_host'],
                    '-U', self.config['db_user'],
                    '-d', target_db
                ], stdin=f)
            
            # تنظيف الملفات المؤقتة
            os.remove(decrypted_path)
            os.remove(uncompressed_path)
            
            self.logger.info(f"تم استعادة قاعدة البيانات من: {backup_path}")
            return {'status': 'success'}
            
        except Exception as e:
            self.logger.error(f"خطأ في استعادة قاعدة البيانات: {e}")
            return {'status': 'error', 'error': str(e)}
    
    def cleanup_old_backups(self):
        """تنظيف النسخ الاحتياطية القديمة"""
        
        # تحديد مدة الاحتفاظ
        retention_days = self.config['backup_retention_days']
        cutoff_date = datetime.now() - timedelta(days=retention_days)
        
        # تنظيف النسخ المحلية القديمة
        backup_dir = "/backup/database"
        for filename in os.listdir(backup_dir):
            file_path = os.path.join(backup_dir, filename)
            file_time = datetime.fromtimestamp(os.path.getmtime(file_path))
            
            if file_time < cutoff_date:
                os.remove(file_path)
                self.logger.info(f"تم حذف النسخة القديمة: {filename}")
```

### 📦 نسخ احتياطية متقدمة

**التكرار المستمر (Continuous Replication):**
```python
# setup_streaming_replication.py

import subprocess
import os

class StreamingReplication:
    def __init__(self, primary_config, replica_config):
        self.primary = primary_config
        self.replica = replica_config
    
    def setup_primary(self):
        """إعداد الخادم الأساسي للتكرار"""
        
        # إعداد pg_hba.conf
        pg_hba_config = f"""
# إضافة تكرار
host replication replica_user 0.0.0.0/0 md5
"""
        
        with open('/etc/postgresql/pg_hba.conf', 'a') as f:
            f.write(pg_hba_config)
        
        # إعداد postgresql.conf
        postgresql_config = """
# إعدادات التكرار
wal_level = replica
max_wal_senders = 3
max_replication_slots = 3
wal_keep_segments = 32
hot_standby = on
"""
        
        with open('/etc/postgresql/postgresql.conf', 'a') as f:
            f.write(postgresql_config)
        
        # إعادة تشغيل PostgreSQL
        subprocess.run(['systemctl', 'restart', 'postgresql'])
        
        # إنشاء مستخدم التكرار
        subprocess.run([
            'psql', '-U', 'postgres', '-c',
            "CREATE USER replica_user REPLICATION LOGIN ENCRYPTED PASSWORD 'replica_password';"
        ])
    
    def setup_replica(self):
        """إعداد الخادم الاحتياطي"""
        
        # إيقاف PostgreSQL
        subprocess.run(['systemctl', 'stop', 'postgresql'])
        
        # نسخ البيانات الأساسية
        subprocess.run([
            'pg_basebackup', '-h', self.primary['host'],
            '-U', 'replica_user', '-D', '/var/lib/postgresql/data',
            '-Fp', '-Xs', '-P'
        ])
        
        # إعداد recovery.conf
        recovery_config = f"""
standby_mode = 'on'
primary_conninfo = 'host={self.primary['host']} user=replica_user password=replica_password'
recovery_target_timeline = 'latest'
"""
        
        with open('/var/lib/postgresql/data/recovery.conf', 'w') as f:
            f.write(recovery_config)
        
        # بدء PostgreSQL
        subprocess.run(['systemctl', 'start', 'postgresql'])
```

**تشفير النسخ الاحتياطية:**
```python
# backup_encryption.py

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
import os
import base64

class BackupEncryption:
    def __init__(self, password):
        self.password = password.encode()
        self.salt = os.urandom(16)
    
    def derive_key(self):
        """اشتقاق مفتاح التشفير من كلمة المرور"""
        kdf = PBKDF2HMAC(
            algorithm=hashes.SHA256(),
            length=32,
            salt=self.salt,
            iterations=100000,
        )
        return kdf.derive(self.password)
    
    def encrypt_file(self, input_path, output_path):
        """تشفير ملف النسخة الاحتياطية"""
        
        key = self.derive_key()
        iv = os.urandom(16)
        
        cipher = Cipher(algorithms.AES(key), modes.CBC(iv))
        encryptor = cipher.encryptor()
        
        with open(input_path, 'rb') as f_in:
            with open(output_path, 'wb') as f_out:
                # كتابة الملح والـ IV
                f_out.write(self.salt)
                f_out.write(iv)
                
                # قراءة البيانات وتشفيرها
                while True:
                    chunk = f_in.read(1024 * 1024)  # 1MB chunks
                    if not chunk:
                        break
                    
                    # تطبيق padding
                    if len(chunk) % 16 != 0:
                        chunk += b' ' * (16 - len(chunk) % 16)
                    
                    encrypted_chunk = encryptor.update(chunk)
                    f_out.write(encrypted_chunk)
                
                # إنهاء التشفير
                f_out.write(encryptor.finalize())
```

---

## 🔍 مراقبة الأداء

### 📊 مراقبة النظام

**سكريبت المراقبة الشامل:**
```bash
#!/bin/bash
# system_monitor.sh

# إعداد المتغيرات
LOG_FILE="/var/log/celia/monitor.log"
ALERT_EMAIL="admin@celia-fashion.com"
ALERT_THRESHOLD_CPU=80
ALERT_THRESHOLD_MEMORY=85
ALERT_THRESHOLD_DISK=90

log_message() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

# فحص استخدام CPU
check_cpu_usage() {
    CPU_USAGE=$(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | awk -F'%' '{print $1}')
    CPU_USAGE_INT=${CPU_USAGE%.*}
    
    if [ $CPU_USAGE_INT -gt $ALERT_THRESHOLD_CPU ]; then
        log_message "WARNING: CPU usage is ${CPU_USAGE}%, above threshold of ${ALERT_THRESHOLD_CPU}%"
        echo "CPU usage critical: ${CPU_USAGE}%" | mail -s "CELIA System Alert" "$ALERT_EMAIL"
    else
        log_message "CPU usage: ${CPU_USAGE}% (OK)"
    fi
}

# فحص استخدام الذاكرة
check_memory_usage() {
    MEMORY_INFO=$(free | grep Mem)
    TOTAL_MEMORY=$(echo $MEMORY_INFO | awk '{print $2}')
    USED_MEMORY=$(echo $MEMORY_INFO | awk '{print $3}')
    MEMORY_PERCENTAGE=$((USED_MEMORY * 100 / TOTAL_MEMORY))
    
    if [ $MEMORY_PERCENTAGE -gt $ALERT_THRESHOLD_MEMORY ]; then
        log_message "WARNING: Memory usage is ${MEMORY_PERCENTAGE}%, above threshold of ${ALERT_THRESHOLD_MEMORY}%"
        echo "Memory usage critical: ${MEMORY_PERCENTAGE}%" | mail -s "CELIA System Alert" "$ALERT_EMAIL"
    else
        log_message "Memory usage: ${MEMORY_PERCENTAGE}% (OK)"
    fi
}

# فحص مساحة القرص
check_disk_usage() {
    DISK_USAGE=$(df -h / | tail -1 | awk '{print $5}' | sed 's/%//')
    
    if [ $DISK_USAGE -gt $ALERT_THRESHOLD_DISK ]; then
        log_message "WARNING: Disk usage is ${DISK_USAGE}%, above threshold of ${ALERT_THRESHOLD_DISK}%"
        echo "Disk usage critical: ${DISK_USAGE}%" | mail -s "CELIA System Alert" "$ALERT_EMAIL"
    else
        log_message "Disk usage: ${DISK_USAGE}% (OK)"
    fi
}

# فحص حالة الخدمات
check_services() {
    SERVICES=("celia-api" "celia-frontend" "postgresql" "redis" "nginx")
    
    for service in "${SERVICES[@]}"; do
        if systemctl is-active --quiet $service; then
            log_message "Service $service: RUNNING"
        else
            log_message "CRITICAL: Service $service is NOT RUNNING"
            echo "Service $service is down!" | mail -s "CELIA Service Alert" "$ALERT_EMAIL"
        fi
    done
}

# فحص قاعدة البيانات
check_database() {
    if psql -d celia_db -c "SELECT 1;" > /dev/null 2>&1; then
        log_message "Database: CONNECTED"
        
        # فحص حجم قاعدة البيانات
        DB_SIZE=$(psql -d celia_db -t -c "SELECT pg_size_pretty(pg_database_size('celia_db'));")
        log_message "Database size: $DB_SIZE"
        
        # فحص الاتصالات النشطة
        ACTIVE_CONNECTIONS=$(psql -d celia_db -t -c "SELECT count(*) FROM pg_stat_activity;")
        log_message "Active database connections: $ACTIVE_CONNECTIONS"
    else
        log_message "CRITICAL: Database connection failed!"
        echo "Database connection failed!" | mail -s "CELIA Database Alert" "$ALERT_EMAIL"
    fi
}

# فحص سجلات الأخطاء
check_error_logs() {
    ERROR_COUNT=$(grep -i "error" /var/log/celia/*.log | wc -l)
    
    if [ $ERROR_COUNT -gt 10 ]; then
        log_message "WARNING: $ERROR_COUNT errors found in logs"
        echo "High error count: $ERROR_COUNT errors" | mail -s "CELIA Log Alert" "$ALERT_EMAIL"
    else
        log_message "Error log check: $ERROR_COUNT errors found (OK)"
    fi
}

# تنفيذ جميع الفحوصات
main() {
    log_message "Starting system monitoring check..."
    
    check_cpu_usage
    check_memory_usage
    check_disk_usage
    check_services
    check_database
    check_error_logs
    
    log_message "System monitoring check completed"
}

main "$@"
```

**مراقبة أداء قاعدة البيانات:**
```python
# database_monitor.py

import psycopg2
import time
import json
from datetime import datetime

class DatabaseMonitor:
    def __init__(self, connection_config):
        self.conn_config = connection_config
    
    def get_connection_stats(self):
        """إحصائيات الاتصالات"""
        
        with psycopg2.connect(**self.conn_config) as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT 
                        datname,
                        numbackends,
                        xact_commit,
                        xact_rollback,
                        blks_read,
                        blks_hit,
                        tup_returned,
                        tup_fetched,
                        tup_inserted,
                        tup_updated,
                        tup_deleted
                    FROM pg_stat_database
                    WHERE datname = %s
                """, (self.conn_config['database'],))
                
                stats = cur.fetchone()
                
                return {
                    'database': stats[0],
                    'active_connections': stats[1],
                    'transactions_committed': stats[2],
                    'transactions_rolled_back': stats[3],
                    'disk_blocks_read': stats[4],
                    'buffer_blocks_hit': stats[5],
                    'rows_returned': stats[6],
                    'rows_fetched': stats[7],
                    'rows_inserted': stats[8],
                    'rows_updated': stats[9],
                    'rows_deleted': stats[10],
                    'cache_hit_ratio': (stats[5] / (stats[4] + stats[5]) * 100) if (stats[4] + stats[5]) > 0 else 0,
                    'timestamp': datetime.now().isoformat()
                }
    
    def get_slow_queries(self, min_duration=1.0):
        """الاستعلامات البطيئة"""
        
        with psycopg2.connect(**self.conn_config) as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT 
                        query,
                        calls,
                        total_time,
                        mean_time,
                        rows,
                        100.0 * shared_blks_hit / nullif(shared_blks_hit + shared_blks_read, 0) AS hit_percent
                    FROM pg_stat_statements
                    WHERE mean_time > %s
                    ORDER BY mean_time DESC
                    LIMIT 10
                """, (min_duration,))
                
                slow_queries = []
                for row in cur.fetchall():
                    slow_queries.append({
                        'query': row[0][:100] + '...' if len(row[0]) > 100 else row[0],
                        'calls': row[1],
                        'total_time': round(row[2], 2),
                        'mean_time': round(row[3], 2),
                        'rows': row[4],
                        'hit_percent': round(row[5], 2)
                    })
                
                return slow_queries
    
    def get_table_stats(self):
        """إحصائيات الجداول"""
        
        with psycopg2.connect(**self.conn_config) as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT 
                        schemaname,
                        tablename,
                        n_tup_ins,
                        n_tup_upd,
                        n_tup_del,
                        n_live_tup,
                        n_dead_tup,
                        last_vacuum,
                        last_autovacuum,
                        last_analyze,
                        last_autoanalyze
                    FROM pg_stat_user_tables
                    ORDER BY n_live_tup DESC
                    LIMIT 20
                """)
                
                table_stats = []
                for row in cur.fetchall():
                    table_stats.append({
                        'schema': row[0],
                        'table': row[1],
                        'inserts': row[2],
                        'updates': row[3],
                        'deletes': row[4],
                        'live_rows': row[5],
                        'dead_rows': row[6],
                        'last_vacuum': row[7],
                        'last_autovacuum': row[8],
                        'last_analyze': row[9],
                        'last_autoanalyze': row[10]
                    })
                
                return table_stats
```

### 🚨 نظام التنبيهات

**إعداد التنبيهات:**
```python
# alert_system.py

import smtplib
import requests
from email.mime.text import MimeText
from email.mime.multipart import MimeMultipart
import json

class AlertSystem:
    def __init__(self, config):
        self.config = config
        self.smtp_server = config.get('smtp_server', 'smtp.gmail.com')
        self.smtp_port = config.get('smtp_port', 587)
        self.email_user = config.get('email_user')
        self.email_password = config.get('email_password')
    
    def send_email_alert(self, subject, message, recipient_list):
        """إرسال تنبيه عبر البريد الإلكتروني"""
        
        try:
            msg = MimeMultipart()
            msg['From'] = self.email_user
            msg['To'] = ', '.join(recipient_list)
            msg['Subject'] = f"[CELIA Alert] {subject}"
            
            msg.attach(MimeText(message, 'plain', 'utf-8'))
            
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.starttls()
            server.login(self.email_user, self.email_password)
            
            text = msg.as_string()
            server.sendmail(self.email_user, recipient_list, text)
            server.quit()
            
            return True
            
        except Exception as e:
            print(f"Failed to send email alert: {e}")
            return False
    
    def send_slack_alert(self, message, channel="#alerts"):
        """إرسال تنبيه إلى Slack"""
        
        webhook_url = self.config.get('slack_webhook_url')
        if not webhook_url:
            return False
        
        try:
            payload = {
                'channel': channel,
                'username': 'CELIA Monitor',
                'text': message,
                'icon_emoji': ':warning:'
            }
            
            response = requests.post(webhook_url, json=payload)
            return response.status_code == 200
            
        except Exception as e:
            print(f"Failed to send Slack alert: {e}")
            return False
    
    def check_system_health(self):
        """فحص صحة النظام وإرسال التنبيهات"""
        
        # فحص استخدام الموارد
        cpu_usage = self.get_cpu_usage()
        memory_usage = self.get_memory_usage()
        disk_usage = self.get_disk_usage()
        
        alerts = []
        
        if cpu_usage > 80:
            alerts.append(f"High CPU usage: {cpu_usage}%")
        
        if memory_usage > 85:
            alerts.append(f"High memory usage: {memory_usage}%")
        
        if disk_usage > 90:
            alerts.append(f"High disk usage: {disk_usage}%")
        
        # فحص حالة الخدمات
        service_status = self.check_critical_services()
        for service, status in service_status.items():
            if status != 'running':
                alerts.append(f"Service {service} is {status}")
        
        # إرسال التنبيهات
        if alerts:
            alert_message = "\n".join(alerts)
            
            # إرسال عبر البريد الإلكتروني
            self.send_email_alert(
                "System Health Alert",
                alert_message,
                self.config.get('alert_recipients', [])
            )
            
            # إرسال إلى Slack
            self.send_slack_alert(f"🚨 System Alert:\n{alert_message}")
        
        return alerts
```

---

## 🚨 خطة الطوارئ

### 🔴 سيناريوهات الطوارئ

**فقدان البيانات:**
```bash
#!/bin/bash
# disaster_recovery.sh

echo "بدء عملية الاستعادة في حالات الطوارئ - $(date)"

# 1. تقييم الوضع
echo "تقييم الوضع..."
identify_data_loss_scope
assess_system_damage
evaluate_recovery_options

# 2. اتخاذ قرار الاستعادة
echo "اتخاذ قرار الاستعادة..."
if [ -f "/backup/latest/celia_db_full_latest.sql.gz.enc" ]; then
    echo "نسخة احتياطية متوفرة، بدء الاستعادة..."
    
    # استعادة قاعدة البيانات
    restore_database_from_backup
    
    # استعادة الملفات
    restore_files_from_backup
    
    # إعادة تشغيل الخدمات
    restart_all_services
    
    # التحقق من سلامة النظام
    verify_system_integrity
    
    echo "تم الانتهاء من الاستعادة - $(date)"
else
    echo "خطأ: لا توجد نسخة احتياطية متاحة!"
    initiate_emergency_protocols
fi

# 3. إشعار الفريق
notify_emergency_team "Data recovery completed"
```

**توقف الخدمة:**
```python
# service_recovery.py

import subprocess
import time

class ServiceRecovery:
    def __init__(self):
        self.critical_services = [
            'celia-api',
            'celia-frontend', 
            'postgresql',
            'redis',
            'nginx'
        ]
    
    def detect_service_failure(self):
        """اكتشاف فشل الخدمة"""
        failed_services = []
        
        for service in self.critical_services:
            try:
                result = subprocess.run(
                    ['systemctl', 'is-active', service],
                    capture_output=True,
                    text=True
                )
                
                if result.returncode != 0:
                    failed_services.append(service)
                    
            except Exception as e:
                print(f"Error checking service {service}: {e}")
                failed_services.append(service)
        
        return failed_services
    
    def auto_recovery(self, failed_services):
        """استعادة تلقائية للخدمات"""
        
        for service in failed_services:
            try:
                print(f"Attempting to restart {service}...")
                
                # محاولة إعادة التشغيل
                subprocess.run(['systemctl', 'restart', service])
                
                # انتظار قصير للتشغيل
                time.sleep(5)
                
                # التحقق من حالة الخدمة
                status = subprocess.run(
                    ['systemctl', 'is-active', service],
                    capture_output=True,
                    text=True
                )
                
                if status.returncode == 0:
                    print(f"Successfully restarted {service}")
                else:
                    print(f"Failed to restart {service}")
                    
            except Exception as e:
                print(f"Error restarting {service}: {e}")
    
    def escalate_failure(self, failed_services):
        """تصعيد الفشل للفريق التقني"""
        
        alert_message = f"""
        ⚠️ خدمة حرجة متوقفة:
        
        الخدمات المتوقفة: {', '.join(failed_services)}
        الوقت: {time.strftime('%Y-%m-%d %H:%M:%S')}
        
        يرجى التدخل فوراً.
        """
        
        # إرسال إشعار طارئ
        send_emergency_notification(alert_message)
        
        # تشغيل البروتوكول البديل
        activate_backup_systems()
```

### 📞 خطة الاتصال في الطوارئ

**قائمة جهات الاتصال:**
```yaml
emergency_contacts:
  primary:
    - name: "مدير النظام"
      phone: "+20-XXX-XXX-001"
      email: "system-admin@celia-fashion.com"
      role: "قائد فريق الطوارئ"
    
    - name: "مطور النظام"
      phone: "+20-XXX-XXX-002" 
      email: "developer@celia-fashion.com"
      role: "استعادة التطبيقات"
    
    - name: "مسؤول البنية التحتية"
      phone: "+20-XXX-XXX-003"
      email: "infrastructure@celia-fashion.com"
      role: "استعادة الخوادم"
  
  secondary:
    - name: "مدير العمليات"
      phone: "+20-XXX-XXX-004"
      email: "operations@celia-fashion.com"
    
    - name: "منسق الدعم"
      phone: "+20-XXX-XXX-005"
      email: "support@celia-fashion.com"
  
  external:
    - name: "مزود الاستضافة"
      phone: "+1-XXX-XXX-XXXX"
      email: "emergency@hosting-provider.com"
    
    - name: "مزود قاعدة البيانات"
      phone: "+1-XXX-XXX-XXXX"
      email: "support@database-provider.com"
```

**بروتوكول الاتصال:**
```python
# emergency_communication.py

class EmergencyCommunication:
    def __init__(self, contacts_file):
        self.contacts = self.load_contacts(contacts_file)
    
    def initiate_emergency_protocol(self, incident_type, severity, description):
        """بدء بروتوكول الطوارئ"""
        
        # تحديد فريق الاستجابة
        response_team = self.get_response_team(severity)
        
        # إرسال إشعارات فورية
        for contact in response_team:
            self.send_immediate_notification(contact, incident_type, description)
        
        # إنشاء قناة اتصال طارئة
        emergency_channel = self.create_emergency_channel()
        
        # جدولة المتابعة
        self.schedule_follow_up(incident_type)
        
        return emergency_channel
    
    def send_immediate_notification(self, contact, incident_type, description):
        """إرسال إشعار فوري"""
        
        message = f"""
        🚨 طوارئ CELIA Fashion
        
        نوع الحادث: {incident_type}
        الوصف: {description}
        الوقت: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
        
        يرجى التدخل فوراً.
        
        رابط غرفة الطوارئ: https://emergency.celia-fashion.com
        """
        
        # إرسال عبر SMS
        self.send_sms(contact['phone'], message)
        
        # إرسال عبر البريد الإلكتروني
        self.send_email(contact['email'], f"🚨 طوارئ CELIA - {incident_type}", message)
        
        # إرسال إلى تطبيق المراسلة
        self.send_push_notification(contact['user_id'], message)
```

---

## 📊 تقارير الصيانة

### 📈 تقرير الصيانة اليومي

**قالب التقرير:**
```markdown
# تقرير الصيانة اليومي
التاريخ: 2025-10-31

## ملخص الأنشطة:
- ✅ تم فحص جميع الخدمات (5/5 تعمل)
- ✅ تم إنشاء نسخة احتياطية بنجاح
- ✅ تم تنظيف الملفات المؤقتة
- ✅ تم تحديث مؤشرات قاعدة البيانات

## حالة النظام:
- استخدام CPU: 23% (طبيعي)
- استخدام الذاكرة: 67% (طبيعي)
- مساحة القرص: 45% متاح
- الاتصالات النشطة: 127

## النسخ الاحتياطية:
- النسخة اليومية: مكتملة ✅
- الحجم: 2.3 GB
- الرفع للسحابة: مكتمل ✅
- التشفير: مكتمل ✅

## التنبيهات:
- لا توجد تنبيهات
- جميع المؤشرات ضمن الحدود الطبيعية

## المهام المعلقة:
- لا توجد مهام معلقة

## التوصيات:
- النظام يعمل بشكل طبيعي
```

### 📊 تقرير الأداء الشهري

**تحليل الأداء:**
```python
def generate_performance_report(month, year):
    """إنشاء تقرير الأداء الشهري"""
    
    # جمع البيانات
    performance_data = collect_performance_metrics(year, month)
    
    # تحليل الاتجاهات
    trends = analyze_performance_trends(performance_data)
    
    # إنشاء التقرير
    report = {
        'period': {'year': year, 'month': month},
        'summary': {
            'uptime_percentage': calculate_uptime(performance_data),
            'avg_response_time': calculate_avg_response_time(performance_data),
            'error_rate': calculate_error_rate(performance_data),
            'throughput': calculate_throughput(performance_data)
        },
        'trends': trends,
        'recommendations': generate_recommendations(trends),
        'action_items': identify_action_items(performance_data)
    }
    
    # حفظ التقرير
    save_report(report)
    
    return report
```

---

## 📞 معلومات الدعم

### 👥 فريق الصيانة

**أعضاء فريق الصيانة:**
- **مدير الصيانة**: علي أحمد - +20-XXX-XXX-041
- **مسؤول النسخ الاحتياطية**: مريم علي - +20-XXX-XXX-042
- **مراقب الأداء**: حسام محمد - +20-XXX-XXX-043
- **مختص الطوارئ**: ليلى حسن - +20-XXX-XXX-044

### 📞 قنوات الاتصال

**الطوارئ:**
```
الطوارئ التقنية: +20-XXX-XXX-045
الطوارئ الأمنية: +20-XXX-XXX-046
الدعم الفني 24/7: +20-2-XXXXXXX
```

**الدعم الروتيني:**
```
بريد الصيانة: maintenance@celia-fashion.com
بوابة الدعم: https://support.celia-fashion.com
دردشة الدعم: https://chat.celia-fashion.com/maintenance
```

### 🔗 الروابط المهمة

**أنظمة المراقبة:**
- مراقبة النظام: https://monitor.celia-fashion.com
- إدارة النسخ الاحتياطية: https://backup.celia-fashion.com
- سجلات النظام: https://logs.celia-fashion.com
- لوحة الطوارئ: https://emergency.celia-fashion.com

---

## 📚 المراجع والملاحق

### 📖 المراجع الإضافية
- [دليل إدارة النظام](1_system_management_guide.md)
- [دليل إدارة المخزون](2_inventory_management_guide.md)
- [دليل معالجة الطلبات الدولية](3_international_orders_guide.md)
- [دليل نظام المنتجات المخصصة](4_custom_products_guide.md)
- [دليل استكشاف الأخطاء](6_troubleshooting_guide.md)

### 🔧 الأدوات والملفات

**الملفات المهمة:**
```
/etc/celia/maintenance.conf    # إعدادات الصيانة
/etc/celia/backup.conf         # إعدادات النسخ الاحتياطية
/opt/celia/scripts/           # سكريبتات الصيانة
/var/log/celia/              # سجلات النظام
/backup/                     # مجلد النسخ الاحتياطية
```

**الأوامر السريعة:**
```bash
# فحص سريع للنظام
./scripts/quick_health_check.sh

# إنشاء نسخة احتياطية فورية
./scripts/backup_now.sh

# استعادة من نسخة احتياطية
./scripts/restore_from_backup.sh date=2025-10-31

# فحص حالة النسخ الاحتياطية
./scripts/check_backup_status.sh

# تشغيل المراقبة
./scripts/start_monitoring.sh
```

---

*آخر تحديث: 31 أكتوبر 2025*  
*الإصدار: v2.1.0*  
*إعداد: فريق الصيانة CELIA*