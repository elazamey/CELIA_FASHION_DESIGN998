# دليل استكشاف الأخطاء - متجر CELIA

## 📋 نظرة عامة

دليل شامل لاستكشاف وإصلاح الأخطاء في نظام متجر CELIA، يغطي المشاكل الشائعة وحلولها، أدوات التشخيص، واستراتيجيات حل المشاكل بأسرع وقت ممكن.

---

## 🎯 الأهداف الرئيسية

- تشخيص المشاكل بسرعة ودقة
- حل المشاكل بأقل تأثير على الخدمة
- تقليل وقت التوقف إلى الحد الأدنى
- منع تكرار نفس المشاكل
- توثيق المشاكل والحلول للمراجعة المستقبلية

---

## 🔧 أدوات التشخيص الأساسية

### 🔍 أدوات سطر الأوامر

**أدوات النظام الأساسية:**
```bash
#!/bin/bash
# basic_diagnostics.sh

echo "=== أدوات التشخيص الأساسية CELIA ==="
echo "التاريخ: $(date)"
echo "المضيف: $(hostname)"
echo "المستخدم: $(whoami)"
echo ""

# معلومات النظام
echo "=== معلومات النظام ==="
uname -a
cat /etc/os-release

# استخدام الموارد
echo -e "\n=== استخدام الموارد ==="
echo "CPU:"
top -bn1 | grep "Cpu(s)"
echo -e "\nالذاكرة:"
free -h
echo -e "\nمساحة القرص:"
df -h

# حالة الخدمات
echo -e "\n=== حالة الخدمات ==="
systemctl status celia-api --no-pager -l
systemctl status celia-frontend --no-pager -l
systemctl status postgresql --no-pager -l
systemctl status redis --no-pager -l
systemctl status nginx --no-pager -l

# الاتصالات النشطة
echo -e "\n=== الاتصالات النشطة ==="
netstat -tlnp | grep -E ":(80|443|8000|5432|6379)"

# آخر الأخطاء في السجلات
echo -e "\n=== آخر الأخطاء في السجلات ==="
tail -n 50 /var/log/celia/*.log | grep -i error
```

**أداة فحص قاعدة البيانات:**
```bash
#!/bin/bash
# database_diagnostics.sh

echo "=== تشخيص قاعدة البيانات ==="

# فحص الاتصال
echo "فحص الاتصال..."
psql -h localhost -U celia_user -d celia_db -c "SELECT version();"

# فحص الاتصالات النشطة
echo -e "\nالاتصالات النشطة:"
psql -h localhost -U celia_user -d celia_db -c "
SELECT pid, usename, application_name, client_addr, state, query_start 
FROM pg_stat_activity 
WHERE datname = 'celia_db' 
ORDER BY query_start DESC 
LIMIT 10;
"

# فحص الجداول الأكبر
echo -e "\nأكبر الجداول:"
psql -h localhost -U celia_user -d celia_db -c "
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC 
LIMIT 10;
"

# فحص الفهارس
echo -e "\nالفهارس غير المستخدمة:"
psql -h localhost -U celia_user -d celia_db -c "
SELECT 
    schemaname,
    tablename,
    indexname,
    idx_scan,
    idx_tup_read,
    idx_tup_fetch
FROM pg_stat_user_indexes 
WHERE idx_scan = 0
LIMIT 10;
"

# فحص الاستعلامات البطيئة
echo -e "\nالإحصائيات المفعلة؟"
psql -h localhost -U celia_user -d celia_db -c "
SELECT count(*) FROM pg_stat_statements;
" 2>/dev/null || echo "pg_stat_statements غير مفعل"
```

### 🐍 أدوات Python التشخيصية

**أداة فحص API:**
```python
#!/usr/bin/env python3
# api_diagnostics.py

import requests
import time
import json
from datetime import datetime
import subprocess
import psutil

class APIDiagnostics:
    def __init__(self, base_url="http://localhost:8000"):
        self.base_url = base_url
        self.health_endpoint = f"{base_url}/health"
        self.api_endpoints = [
            "/api/products",
            "/api/orders", 
            "/api/users",
            "/api/custom-products"
        ]
    
    def check_service_status(self):
        """فحص حالة الخدمة"""
        print("=== فحص حالة الخدمة ===")
        
        try:
            response = requests.get(self.health_endpoint, timeout=5)
            if response.status_code == 200:
                print("✅ API يعمل بشكل طبيعي")
                print(f"استجابة: {response.json()}")
                return True
            else:
                print(f"❌ API يعطي رمز خطأ: {response.status_code}")
                return False
        except requests.exceptions.ConnectionError:
            print("❌ لا يمكن الاتصال بالـ API")
            return False
        except requests.exceptions.Timeout:
            print("❌ انتهت مهلة الاتصال")
            return False
        except Exception as e:
            print(f"❌ خطأ غير متوقع: {e}")
            return False
    
    def check_endpoints(self):
        """فحص نقاط النهاية المختلفة"""
        print("\n=== فحص نقاط النهاية ===")
        
        for endpoint in self.api_endpoints:
            try:
                url = f"{self.base_url}{endpoint}"
                response = requests.get(url, timeout=10)
                
                if response.status_code == 200:
                    print(f"✅ {endpoint}: يعمل")
                elif response.status_code == 401:
                    print(f"⚠️ {endpoint}: يحتاج مصادقة")
                else:
                    print(f"❌ {endpoint}: خطأ {response.status_code}")
                    
            except Exception as e:
                print(f"❌ {endpoint}: خطأ في الاتصال - {e}")
    
    def test_performance(self, duration=10):
        """اختبار الأداء"""
        print(f"\n=== اختبار الأداء ({duration} ثانية) ===")
        
        start_time = time.time()
        request_count = 0
        error_count = 0
        
        while time.time() - start_time < duration:
            try:
                response = requests.get(self.health_endpoint, timeout=5)
                if response.status_code == 200:
                    request_count += 1
                else:
                    error_count += 1
            except:
                error_count += 1
            
            time.sleep(0.1)  # 10 طلبات في الثانية
        
        duration_actual = time.time() - start_time
        requests_per_second = request_count / duration_actual
        error_rate = (error_count / (request_count + error_count)) * 100 if (request_count + error_count) > 0 else 0
        
        print(f"مدة الاختبار: {duration_actual:.2f} ثانية")
        print(f"عدد الطلبات الناجحة: {request_count}")
        print(f"عدد الأخطاء: {error_count}")
        print(f"معدل الطلبات/ثانية: {requests_per_second:.2f}")
        print(f"معدل الخطأ: {error_rate:.2f}%")
        
        return {
            'duration': duration_actual,
            'successful_requests': request_count,
            'errors': error_count,
            'requests_per_second': requests_per_second,
            'error_rate': error_rate
        }
    
    def check_system_resources(self):
        """فحص موارد النظام"""
        print("\n=== موارد النظام ===")
        
        # CPU
        cpu_percent = psutil.cpu_percent(interval=1)
        print(f"استخدام CPU: {cpu_percent}%")
        
        # الذاكرة
        memory = psutil.virtual_memory()
        print(f"استخدام الذاكرة: {memory.percent}% ({memory.used // 1024 // 1024} MB من {memory.total // 1024 // 1024} MB)")
        
        # القرص
        disk = psutil.disk_usage('/')
        print(f"استخدام القرص: {disk.percent}% ({disk.used // 1024 // 1024 // 1024} GB من {disk.total // 1024 // 1024 // 1024} GB)")
        
        # العمليات
        process_count = len(psutil.pids())
        print(f"عدد العمليات: {process_count}")
        
        return {
            'cpu_percent': cpu_percent,
            'memory_percent': memory.percent,
            'disk_percent': disk.percent,
            'process_count': process_count
        }

def main():
    """التشخيص الشامل"""
    diagnostics = APIDiagnostics()
    
    print("🚀 بدء التشخيص الشامل لـ CELIA API")
    print("=" * 50)
    
    # فحص حالة الخدمة
    service_ok = diagnostics.check_service_status()
    
    # فحص نقاط النهاية
    diagnostics.check_endpoints()
    
    # فحص الأداء
    performance = diagnostics.test_performance()
    
    # فحص موارد النظام
    resources = diagnostics.check_system_resources()
    
    print("\n" + "=" * 50)
    print("📊 ملخص التشخيص")
    print("=" * 50)
    
    if service_ok:
        print("✅ حالة الخدمة: طبيعية")
    else:
        print("❌ حالة الخدمة: تحتاج تدخل")
    
    if resources['cpu_percent'] > 80:
        print("⚠️ CPU: تحميل عالي")
    if resources['memory_percent'] > 85:
        print("⚠️ الذاكرة: استخدام عالي")
    if resources['disk_percent'] > 90:
        print("⚠️ القرص: مساحة منخفضة")
    
    if performance['error_rate'] > 5:
        print("⚠️ الأداء: معدل خطأ عالي")
    
    print("\n💡 التوصيات:")
    if not service_ok:
        print("- تحقق من تشغيل خدمة API")
        print("- تحقق من ملف السجلات للأخطاء")
    if resources['cpu_percent'] > 80:
        print("- فكر في ترقية الخادم أو تحسين الكود")
    if performance['requests_per_second'] < 10:
        print("- تحقق من الأداء والاستعلامات البطيئة")

if __name__ == "__main__":
    main()
```

### 🗄️ أدوات قاعدة البيانات

**أداة تشخيص PostgreSQL:**
```python
#!/usr/bin/env python3
# postgres_diagnostics.py

import psycopg2
import psutil
from datetime import datetime, timedelta
import json

class PostgreSQLDiagnostics:
    def __init__(self, connection_params):
        self.conn_params = connection_params
    
    def get_connection_stats(self):
        """إحصائيات الاتصالات"""
        try:
            with psycopg2.connect(**self.conn_params) as conn:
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
                    """, (self.conn_params['database'],))
                    
                    stats = cur.fetchone()
                    
                    if stats:
                        return {
                            'database': stats[0],
                            'active_connections': stats[1],
                            'transactions_committed': stats[2],
                            'transactions_rolled_back': stats[3],
                            'disk_blocks_read': stats[4],
                            'buffer_blocks_hit': stats[5],
                            'cache_hit_ratio': (stats[5] / (stats[4] + stats[5]) * 100) if (stats[4] + stats[5]) > 0 else 0,
                            'rows_returned': stats[6],
                            'rows_fetched': stats[7],
                            'rows_inserted': stats[8],
                            'rows_updated': stats[9],
                            'rows_deleted': stats[10]
                        }
        except Exception as e:
            print(f"خطأ في جلب إحصائيات الاتصالات: {e}")
            return None
    
    def get_slow_queries(self, min_duration=1.0):
        """الاستعلامات البطيئة"""
        try:
            with psycopg2.connect(**self.conn_params) as conn:
                with conn.cursor() as cur:
                    # تفعيل pg_stat_statements إذا لم يكن مفعل
                    cur.execute("CREATE EXTENSION IF NOT EXISTS pg_stat_statements;")
                    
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
        except Exception as e:
            print(f"خطأ في جلب الاستعلامات البطيئة: {e}")
            return []
    
    def get_lock_information(self):
        """معلومات الأقفال"""
        try:
            with psycopg2.connect(**self.conn_params) as conn:
                with conn.cursor() as cur:
                    cur.execute("""
                        SELECT 
                            l.locktype,
                            l.mode,
                            l.granted,
                            a.usename,
                            a.query,
                            l.pid
                        FROM pg_locks l
                        LEFT JOIN pg_stat_activity a ON l.pid = a.pid
                        WHERE NOT l.granted
                        LIMIT 10
                    """)
                    
                    waiting_locks = []
                    for row in cur.fetchall():
                        waiting_locks.append({
                            'locktype': row[0],
                            'mode': row[1],
                            'granted': row[2],
                            'username': row[3],
                            'query': row[4][:100] + '...' if row[4] and len(row[4]) > 100 else row[4],
                            'pid': row[5]
                        })
                    
                    return waiting_locks
        except Exception as e:
            print(f"خطأ في جلب معلومات الأقفال: {e}")
            return []
    
    def check_database_size(self):
        """فحص حجم قاعدة البيانات"""
        try:
            with psycopg2.connect(**self.conn_params) as conn:
                with conn.cursor() as cur:
                    cur.execute("""
                        SELECT pg_size_pretty(pg_database_size(%s)) as size
                    """, (self.conn_params['database'],))
                    
                    result = cur.fetchone()
                    return result[0] if result else "غير معروف"
        except Exception as e:
            print(f"خطأ في فحص حجم قاعدة البيانات: {e}")
            return "خطأ"
    
    def analyze_table_sizes(self):
        """تحليل أحجام الجداول"""
        try:
            with psycopg2.connect(**self.conn_params) as conn:
                with conn.cursor() as cur:
                    cur.execute("""
                        SELECT 
                            schemaname,
                            tablename,
                            pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size,
                            pg_total_relation_size(schemaname||'.'||tablename) as size_bytes,
                            n_live_tup,
                            n_dead_tup
                        FROM pg_tables 
                        WHERE schemaname = 'public'
                        ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC
                        LIMIT 10
                    """)
                    
                    table_sizes = []
                    for row in cur.fetchall():
                        table_sizes.append({
                            'schema': row[0],
                            'table': row[1],
                            'size': row[2],
                            'size_bytes': row[3],
                            'live_rows': row[4],
                            'dead_rows': row[5]
                        })
                    
                    return table_sizes
        except Exception as e:
            print(f"خطأ في تحليل أحجام الجداول: {e}")
            return []
    
    def run_diagnostics(self):
        """تشخيص شامل لقاعدة البيانات"""
        print("=== تشخيص قاعدة البيانات PostgreSQL ===")
        print(f"التاريخ: {datetime.now()}")
        print()
        
        # إحصائيات الاتصالات
        conn_stats = self.get_connection_stats()
        if conn_stats:
            print("📊 إحصائيات الاتصالات:")
            print(f"  الاتصالات النشطة: {conn_stats['active_connections']}")
            print(f"  معاملات مكتملة: {conn_stats['transactions_committed']}")
            print(f"  معاملات ملغاة: {conn_stats['transactions_rolled_back']}")
            print(f"  معدل命中率 التخزين المؤقت: {conn_stats['cache_hit_ratio']:.2f}%")
            print()
        
        # حجم قاعدة البيانات
        db_size = self.check_database_size()
        print(f"💾 حجم قاعدة البيانات: {db_size}")
        print()
        
        # أحجام الجداول
        table_sizes = self.analyze_table_sizes()
        print("📋 أكبر الجداول:")
        for table in table_sizes[:5]:
            print(f"  {table['table']}: {table['size']} ({table['live_rows']} صف حي، {table['dead_rows']} صف ميت)")
        print()
        
        # الاستعلامات البطيئة
        slow_queries = self.get_slow_queries()
        if slow_queries:
            print("🐌 الاستعلامات البطيئة:")
            for query in slow_queries[:3]:
                print(f"  متوسط الوقت: {query['mean_time']}ms")
                print(f"  عدد الاستدعاءات: {query['calls']}")
                print(f"  الاستعلام: {query['query']}")
                print()
        else:
            print("✅ لا توجد استعلامات بطيئة")
        
        # معلومات الأقفال
        waiting_locks = self.get_lock_information()
        if waiting_locks:
            print("🔒 أقفال منتظرة:")
            for lock in waiting_locks:
                print(f"  النوع: {lock['locktype']}")
                print(f"  الوضع: {lock['mode']}")
                print(f"  المستخدم: {lock['username']}")
                print(f"  العملية: {lock['pid']}")
                print()
        else:
            print("✅ لا توجد أقفال منتظرة")

def main():
    connection_params = {
        'host': 'localhost',
        'database': 'celia_db',
        'user': 'celia_user',
        'password': 'your_password'
    }
    
    diagnostics = PostgreSQLDiagnostics(connection_params)
    diagnostics.run_diagnostics()

if __name__ == "__main__":
    main()
```

---

## 🐛 المشاكل الشائعة والحلول

### 🌐 مشاكل API

**خطأ 500 - خطأ داخلي في الخادم:**
```bash
# تشخيص المشكلة
tail -n 100 /var/log/celia/api.log | grep -i error

# فحص سجلات Python
tail -n 50 /var/log/celia/python.log

# فحص موارد النظام
df -h
free -h
top -bn1 | head -20

# إعادة تشغيل الخدمة
sudo systemctl restart celia-api

# فحص حالة الخدمة
sudo systemctl status celia-api
```

**خطأ 502 - Gateway Error:**
```bash
# فحص حالة Nginx
sudo systemctl status nginx

# فحص حالة API
curl http://localhost:8000/health

# فحص إعدادات Nginx
sudo nginx -t

# إعادة تحميل إعدادات Nginx
sudo systemctl reload nginx

# فحص سجلات Nginx
sudo tail -f /var/log/nginx/error.log
```

**خطأ 503 - Service Unavailable:**
```bash
# فحص حالة جميع الخدمات
systemctl status celia-api celia-frontend postgresql redis nginx

# فحص استخدام الموارد
iotop
netstat -tlnp

# فحص السجلات للأخطاء المتكررة
grep -r "Connection refused" /var/log/celia/

# إعادة تشغيل الخدمات بالترتيب
sudo systemctl restart postgresql
sudo systemctl restart redis
sudo systemctl restart celia-api
sudo systemctl restart nginx
```

### 🗄️ مشاكل قاعدة البيانات

**خطأ "Connection refused":**
```python
# check_database_connection.py

import psycopg2
import socket

def check_postgres():
    try:
        # فحص المنفذ
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        result = sock.connect_ex(('localhost', 5432))
        if result == 0:
            print("✅ منفذ PostgreSQL مفتوح")
        else:
            print("❌ منفذ PostgreSQL مغلق")
        sock.close()
    except Exception as e:
        print(f"خطأ في فحص المنفذ: {e}")
    
    try:
        # محاولة الاتصال
        conn = psycopg2.connect(
            host="localhost",
            database="celia_db",
            user="celia_user",
            password="your_password"
        )
        print("✅ اتصال قاعدة البيانات ناجح")
        conn.close()
    except psycopg2.OperationalError as e:
        print(f"❌ فشل اتصال قاعدة البيانات: {e}")
        print("\nالحلول المقترحة:")
        print("1. تحقق من تشغيل خدمة PostgreSQL: sudo systemctl status postgresql")
        print("2. تحقق من ملف التكوين: /etc/postgresql/postgresql.conf")
        print("3. تحقق من أذونات المستخدم: /var/lib/postgresql/data/pg_hba.conf")
        print("4. إعادة تشغيل الخدمة: sudo systemctl restart postgresql")

if __name__ == "__main__":
    check_postgres()
```

**خطأ "Database is being accessed by other users":**
```sql
-- إنهاء الاتصالات النشطة
SELECT pg_terminate_backend(pid) 
FROM pg_stat_activity 
WHERE datname = 'celia_db' 
AND pid <> pg_backend_pid();

-- أو قطع اتصالات مستخدم معين
SELECT pg_terminate_backend(pid) 
FROM pg_stat_activity 
WHERE usename = 'celia_user';
```

**بطء الاستعلامات:**
```sql
-- تفعيل إحصائيات الأداء
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

-- عرض الاستعلامات الأبطأ
SELECT query, calls, total_time, mean_time, rows
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;

-- تحسين الفهارس
SELECT schemaname, tablename, attname, n_distinct, correlation
FROM pg_stats
WHERE schemaname = 'public'
ORDER BY n_distinct DESC;

-- إحصائيات الجداول
SELECT schemaname, tablename, n_tup_ins, n_tup_upd, n_tup_del, n_live_tup, n_dead_tup
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC;
```

### 🔐 مشاكل المصادقة

**خطأ "Authentication failed":**
```python
# auth_debug.py

import jwt
import bcrypt
from datetime import datetime, timedelta

def debug_auth_issue(token):
    """تشخيص مشاكل المصادقة"""
    
    try:
        # فك التشفير
        decoded = jwt.decode(token, "secret_key", algorithms=["HS256"])
        print("✅ التوكن صالح")
        print(f"المستخدم: {decoded.get('user_id')}")
        print(f"ينتهي في: {datetime.fromtimestamp(decoded['exp'])}")
        
        # فحص انتهاء الصلاحية
        if decoded['exp'] < datetime.now().timestamp():
            print("⚠️ التوكن منتهي الصلاحية")
            return False
        
        return True
        
    except jwt.ExpiredSignatureError:
        print("❌ التوكن منتهي الصلاحية")
        return False
    except jwt.InvalidTokenError:
        print("❌ توكن غير صالح")
        return False
    except Exception as e:
        print(f"❌ خطأ في فك التشفير: {e}")
        return False

def check_password_hash(password, hashed):
    """فحص كلمة المرور المشفرة"""
    try:
        if bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8')):
            print("✅ كلمة المرور صحيحة")
            return True
        else:
            print("❌ كلمة المرور خاطئة")
            return False
    except Exception as e:
        print(f"❌ خطأ في فحص كلمة المرور: {e}")
        return False

# اختبار التوكن
test_token = "your_jwt_token_here"
debug_auth_issue(test_token)
```

### 💾 مشاكل الذاكرة

**استخدام ذاكرة عالي:**
```bash
#!/bin/bash
# memory_debug.sh

echo "=== تشخيص استخدام الذاكرة ==="

# عرض استخدام الذاكرة
free -h

# العمليات التي تستخدم أكثر ذاكرة
echo -e "\nأعلى 10 عمليات استهلاكاً للذاكرة:"
ps aux --sort=-%mem | head -11

# مفاتيح Redis
echo -e "\nمعلومات Redis:"
redis-cli info memory

# اتصال قاعدة البيانات
echo -e "\nاتصالات قاعدة البيانات:"
psql -h localhost -U celia_user -d celia_db -c "
SELECT count(*) as active_connections 
FROM pg_stat_activity 
WHERE state = 'active';
"

# تنظيف ذاكرة Redis
echo -e "\nتنظيف ذاكرة Redis..."
redis-cli FLUSHALL

# تحسين إعدادات PostgreSQL
echo -e "\nإعادة تشغيل خدمات الذاكرة..."
sudo systemctl restart redis
sudo systemctl restart postgresql
```

---

## 🔍 استراتيجيات التشخيص المتقدم

### 📊 تحليل سجلات الأخطاء

**أداة تحليل السجلات:**
```python
#!/usr/bin/env python3
# log_analyzer.py

import re
import json
from datetime import datetime, timedelta
from collections import Counter, defaultdict
import matplotlib.pyplot as plt

class LogAnalyzer:
    def __init__(self, log_file):
        self.log_file = log_file
        self.error_patterns = [
            r'ERROR',
            r'CRITICAL',
            r'Exception',
            r'Traceback',
            r'Connection refused',
            r'Timeout',
            r'Out of memory',
            r'Database error'
        ]
    
    def analyze_errors(self, hours=24):
        """تحليل الأخطاء في آخر فترة زمنية"""
        
        cutoff_time = datetime.now() - timedelta(hours=hours)
        error_counts = Counter()
        error_timeline = defaultdict(int)
        
        with open(self.log_file, 'r') as f:
            for line in f:
                # استخراج الوقت
                time_match = re.search(r'(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})', line)
                if not time_match:
                    continue
                
                log_time = datetime.strptime(time_match.group(1), '%Y-%m-%d %H:%M:%S')
                
                if log_time < cutoff_time:
                    continue
                
                # البحث عن أنماط الأخطاء
                for pattern in self.error_patterns:
                    if re.search(pattern, line, re.IGNORECASE):
                        error_type = pattern
                        error_counts[error_type] += 1
                        
                        # إضافة للتسلسل الزمني
                        hour_key = log_time.strftime('%Y-%m-%d %H:00')
                        error_timeline[hour_key] += 1
                        break
        
        return {
            'error_counts': dict(error_counts),
            'timeline': dict(error_timeline),
            'total_errors': sum(error_counts.values())
        }
    
    def find_recurring_errors(self):
        """البحث عن الأخطاء المتكررة"""
        
        error_patterns = defaultdict(list)
        
        with open(self.log_file, 'r') as f:
            for line_num, line in enumerate(f, 1):
                for pattern in self.error_patterns:
                    if re.search(pattern, line, re.IGNORECASE):
                        error_patterns[pattern].append({
                            'line': line_num,
                            'message': line.strip(),
                            'timestamp': self.extract_timestamp(line)
                        })
        
        # تحديد الأخطاء المتكررة
        recurring_errors = {}
        for pattern, occurrences in error_patterns.items():
            if len(occurrences) > 3:  # أكثر من 3 مرات
                recurring_errors[pattern] = occurrences
        
        return recurring_errors
    
    def extract_timestamp(self, line):
        """استخراج الطابع الزمني من السطر"""
        time_match = re.search(r'(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})', line)
        return time_match.group(1) if time_match else None
    
    def generate_error_report(self, hours=24):
        """إنشاء تقرير الأخطاء"""
        
        analysis = self.analyze_errors(hours)
        recurring = self.find_recurring_errors()
        
        report = {
            'analysis_period_hours': hours,
            'total_errors': analysis['total_errors'],
            'error_breakdown': analysis['error_counts'],
            'error_timeline': analysis['timeline'],
            'recurring_errors': recurring,
            'recommendations': self.generate_recommendations(analysis, recurring)
        }
        
        return report
    
    def generate_recommendations(self, analysis, recurring):
        """توليد توصيات بناءً على التحليل"""
        
        recommendations = []
        
        # توصيات بناءً على عدد الأخطاء
        if analysis['total_errors'] > 100:
            recommendations.append("عدد كبير من الأخطاء - يتطلب فحص شامل للنظام")
        
        # توصيات بناءً على الأخطاء المتكررة
        for pattern, occurrences in recurring.items():
            if len(occurrences) > 10:
                recommendations.append(f"خطأ متكرر جداً في {pattern} - يتطلب تدخل فوري")
        
        # توصيات بناءً على التسلسل الزمني
        timeline = analysis['timeline']
        recent_errors = sum(list(timeline.values())[-3:])  # آخر 3 ساعات
        if recent_errors > 50:
            recommendations.append("ارتفاع مفاجئ في الأخطاء - فحص الخدمات الأساسية")
        
        return recommendations

def main():
    analyzer = LogAnalyzer('/var/log/celia/api.log')
    report = analyzer.generate_error_report(hours=24)
    
    print("=== تقرير تحليل الأخطاء ===")
    print(f"عدد الأخطاء في آخر 24 ساعة: {report['total_errors']}")
    print()
    
    print("تصنيف الأخطاء:")
    for error_type, count in report['error_breakdown'].items():
        print(f"  {error_type}: {count}")
    print()
    
    if report['recurring_errors']:
        print("الأخطاء المتكررة:")
        for pattern, occurrences in report['recurring_errors'].items():
            print(f"  {pattern}: {len(occurrences)} مرة")
    print()
    
    if report['recommendations']:
        print("التوصيات:")
        for rec in report['recommendations']:
            print(f"  • {rec}")

if __name__ == "__main__":
    main()
```

### 🚀 تحليل الأداء

**مراقب الأداء المتقدم:**
```python
#!/usr/bin/env python3
# performance_monitor.py

import time
import psutil
import requests
import json
from datetime import datetime, timedelta
import threading

class PerformanceMonitor:
    def __init__(self, api_base_url="http://localhost:8000"):
        self.api_base_url = api_base_url
        self.monitoring = False
        self.metrics_history = []
    
    def monitor_system_resources(self, duration=60, interval=5):
        """مراقبة موارد النظام"""
        
        start_time = time.time()
        end_time = start_time + duration
        
        while time.time() < end_time and self.monitoring:
            timestamp = datetime.now()
            
            # CPU
            cpu_percent = psutil.cpu_percent(interval=1)
            
            # الذاكرة
            memory = psutil.virtual_memory()
            memory_percent = memory.percent
            
            # القرص
            disk = psutil.disk_usage('/')
            disk_percent = disk.percent
            
            # الشبكة
            network = psutil.net_io_counters()
            
            # العمليات
            process_count = len(psutil.pids())
            
            # تخزين البيانات
            metric = {
                'timestamp': timestamp.isoformat(),
                'cpu_percent': cpu_percent,
                'memory_percent': memory_percent,
                'disk_percent': disk_percent,
                'network_bytes_sent': network.bytes_sent,
                'network_bytes_recv': network.bytes_recv,
                'process_count': process_count
            }
            
            self.metrics_history.append(metric)
            
            # تنبيهات فورية
            if cpu_percent > 80:
                self.send_alert(f"استخدام CPU عالي: {cpu_percent}%")
            if memory_percent > 85:
                self.send_alert(f"استخدام الذاكرة عالي: {memory_percent}%")
            if disk_percent > 90:
                self.send_alert(f"مساحة القرص منخفضة: {disk_percent}%")
            
            time.sleep(interval)
    
    def test_api_performance(self, endpoint="/health", requests_count=100):
        """اختبار أداء API"""
        
        response_times = []
        error_count = 0
        
        print(f"اختبار أداء API: {self.api_base_url}{endpoint}")
        print(f"عدد الطلبات: {requests_count}")
        
        for i in range(requests_count):
            try:
                start_time = time.time()
                response = requests.get(f"{self.api_base_url}{endpoint}", timeout=10)
                end_time = time.time()
                
                response_time = (end_time - start_time) * 1000  # بالميلي ثانية
                response_times.append(response_time)
                
                if response.status_code != 200:
                    error_count += 1
                
                if i % 10 == 0:
                    print(f"تم إكمال {i+1}/{requests_count} طلب")
                    
            except Exception as e:
                error_count += 1
                print(f"خطأ في الطلب {i+1}: {e}")
        
        # حساب الإحصائيات
        if response_times:
            avg_response_time = sum(response_times) / len(response_times)
            min_response_time = min(response_times)
            max_response_time = max(response_times)
            
            # حساب_percentile 95
            sorted_times = sorted(response_times)
            p95_index = int(len(sorted_times) * 0.95)
            percentile_95 = sorted_times[p95_index]
            
            error_rate = (error_count / requests_count) * 100
            
            performance_metrics = {
                'endpoint': endpoint,
                'total_requests': requests_count,
                'successful_requests': requests_count - error_count,
                'error_count': error_count,
                'error_rate_percent': error_rate,
                'avg_response_time_ms': round(avg_response_time, 2),
                'min_response_time_ms': round(min_response_time, 2),
                'max_response_time_ms': round(max_response_time, 2),
                'percentile_95_ms': round(percentile_95, 2)
            }
            
            print("\n=== نتائج اختبار الأداء ===")
            print(f"متوسط وقت الاستجابة: {avg_response_time:.2f}ms")
            print(f"أدنى وقت استجابة: {min_response_time:.2f}ms")
            print(f"أعلى وقت استجابة: {max_response_time:.2f}ms")
            print(f"معدل_percentile 95: {percentile_95:.2f}ms")
            print(f"معدل الخطأ: {error_rate:.2f}%")
            
            return performance_metrics
        
        return None
    
    def send_alert(self, message):
        """إرسال تنبيه"""
        print(f"🚨 تنبيه: {message}")
        # يمكن إضافة إرسال إشعار هنا (email, slack, etc.)
    
    def analyze_bottlenecks(self):
        """تحليل الاختناقات"""
        
        if not self.metrics_history:
            print("لا توجد بيانات لمراقبتها")
            return
        
        # تحليل استخدام الموارد
        cpu_values = [m['cpu_percent'] for m in self.metrics_history]
        memory_values = [m['memory_percent'] for m in self.metrics_history]
        disk_values = [m['disk_percent'] for m in self.metrics_history]
        
        cpu_avg = sum(cpu_values) / len(cpu_values)
        memory_avg = sum(memory_values) / len(memory_values)
        disk_avg = sum(disk_values) / len(disk_values)
        
        print("=== تحليل الاختناقات ===")
        print(f"متوسط استخدام CPU: {cpu_avg:.1f}%")
        print(f"متوسط استخدام الذاكرة: {memory_avg:.1f}%")
        print(f"متوسط استخدام القرص: {disk_avg:.1f}%")
        
        # تحديد الاختناقات
        bottlenecks = []
        
        if cpu_avg > 70:
            bottlenecks.append("CPU - تحميل عالي")
        if memory_avg > 80:
            bottlenecks.append("الذاكرة - استهلاك عالي")
        if disk_avg > 85:
            bottlenecks.append("القرص - مساحة منخفضة")
        
        if bottlenecks:
            print("الاختناقات المكتشفة:")
            for bottleneck in bottlenecks:
                print(f"  • {bottleneck}")
        else:
            print("✅ لا توجد اختناقات كبيرة")
        
        return bottlenecks
    
    def start_monitoring(self, duration=300):
        """بدء المراقبة"""
        self.monitoring = True
        self.metrics_history = []
        
        # بدء مراقبة النظام في خيط منفصل
        monitor_thread = threading.Thread(
            target=self.monitor_system_resources,
            args=(duration, 5)
        )
        monitor_thread.start()
        
        return monitor_thread
    
    def stop_monitoring(self):
        """إيقاف المراقبة"""
        self.monitoring = False

def main():
    monitor = PerformanceMonitor()
    
    print("🚀 بدء مراقبة الأداء المتقدمة")
    print("=" * 50)
    
    # بدء مراقبة النظام
    monitor_thread = monitor.start_monitoring(duration=120)
    
    # اختبار أداء API
    time.sleep(10)  # انتظار قصير لبدء المراقبة
    api_performance = monitor.test_api_performance(requests_count=50)
    
    # انتظار انتهاء المراقبة
    monitor_thread.join()
    
    # تحليل النتائج
    bottlenecks = monitor.analyze_bottlenecks()
    
    print("\n" + "=" * 50)
    print("📊 ملخص مراقبة الأداء")
    print("=" * 50)
    
    if api_performance:
        print(f"أداء API:")
        print(f"  وقت الاستجابة المتوسط: {api_performance['avg_response_time_ms']}ms")
        print(f"  معدل الخطأ: {api_performance['error_rate_percent']}%")
    
    if bottlenecks:
        print(f"الاختناقات المكتشفة: {len(bottlenecks)}")
    else:
        print("✅ النظام يعمل بشكل طبيعي")

if __name__ == "__main__":
    main()
```

---

## 🚨 إدارة الأزمات

### 🔴 بروتوكولات الطوارئ

**سجل发生的 الأخطاء:**
```python
#!/usr/bin/env python3
# incident_manager.py

import json
import smtplib
from datetime import datetime
from email.mime.text import MimeText
from email.mime.multipart import MimeMultipart

class IncidentManager:
    def __init__(self, config):
        self.config = config
        self.active_incidents = {}
        self.incident_history = []
    
    def create_incident(self, incident_type, severity, description, affected_services):
        """إنشاء حادث جديد"""
        
        incident_id = f"INC-{datetime.now().strftime('%Y%m%d')}-{len(self.active_incidents)+1:04d}"
        
        incident = {
            'incident_id': incident_id,
            'type': incident_type,
            'severity': severity,  # critical, high, medium, low
            'description': description,
            'affected_services': affected_services,
            'status': 'active',
            'created_at': datetime.now(),
            'created_by': 'system',  # يمكن تعديله
            'timeline': [
                {
                    'timestamp': datetime.now(),
                    'event': 'incident_created',
                    'description': 'تم إنشاء الحادث'
                }
            ],
            'actions_taken': [],
            'resolved_at': None
        }
        
        self.active_incidents[incident_id] = incident
        
        # إرسال إشعار فوري
        self.notify_incident_team(incident)
        
        return incident_id
    
    def update_incident(self, incident_id, status, notes=None):
        """تحديث حالة الحادث"""
        
        if incident_id not in self.active_incidents:
            print(f"الحادث {incident_id} غير موجود")
            return False
        
        incident = self.active_incidents[incident_id]
        incident['status'] = status
        
        # إضافة حدث للجدول الزمني
        timeline_entry = {
            'timestamp': datetime.now(),
            'event': 'status_update',
            'description': f'تم تحديث الحالة إلى {status}'
        }
        
        if notes:
            timeline_entry['notes'] = notes
        
        incident['timeline'].append(timeline_entry)
        
        # إشعار الفريق
        self.notify_incident_update(incident)
        
        # إذا تم الحل
        if status == 'resolved':
            incident['resolved_at'] = datetime.now()
            self.move_to_history(incident_id)
        
        return True
    
    def add_action(self, incident_id, action, performed_by):
        """إضافة إجراء تم اتخاذه"""
        
        if incident_id not in self.active_incidents:
            return False
        
        action_entry = {
            'timestamp': datetime.now(),
            'action': action,
            'performed_by': performed_by
        }
        
        self.active_incidents[incident_id]['actions_taken'].append(action_entry)
        
        return True
    
    def notify_incident_team(self, incident):
        """إشعار فريق الحادث"""
        
        # تحديد الفريق حسب خطورة الحادث
        if incident['severity'] == 'critical':
            recipients = self.config['critical_team']
        elif incident['severity'] == 'high':
            recipients = self.config['high_severity_team']
        else:
            recipients = self.config['standard_team']
        
        # إعداد الرسالة
        subject = f"🚨 حادث {incident['severity'].upper()}: {incident['incident_id']}"
        
        body = f"""
        حادث جديد في نظام CELIA Fashion:
        
        معرف الحادث: {incident['incident_id']}
        النوع: {incident['type']}
        الخطورة: {incident['severity']}
        الوصف: {incident['description']}
        الخدمات المتأثرة: {', '.join(incident['affected_services'])}
        الوقت: {incident['created_at'].strftime('%Y-%m-%d %H:%M:%S')}
        
        يرجى التدخل فوراً.
        
        رابط غرفة الطوارئ: https://emergency.celia-fashion.com
        """
        
        # إرسال البريد الإلكتروني
        self.send_email(recipients, subject, body)
        
        # إرسال إشعار Slack
        self.send_slack_notification(recipients, incident)
    
    def send_email(self, recipients, subject, body):
        """إرسال بريد إلكتروني"""
        
        try:
            msg = MimeMultipart()
            msg['From'] = self.config['email_from']
            msg['To'] = ', '.join(recipients)
            msg['Subject'] = subject
            
            msg.attach(MimeText(body, 'plain', 'utf-8'))
            
            server = smtplib.SMTP(self.config['smtp_server'], self.config['smtp_port'])
            server.starttls()
            server.login(self.config['email_user'], self.config['email_password'])
            
            text = msg.as_string()
            server.sendmail(self.config['email_from'], recipients, text)
            server.quit()
            
            print(f"تم إرسال الإشعار إلى {len(recipients)} مستخدم")
            
        except Exception as e:
            print(f"فشل إرسال البريد الإلكتروني: {e}")
    
    def move_to_history(self, incident_id):
        """نقل الحادث إلى السجل التاريخي"""
        
        if incident_id in self.active_incidents:
            incident = self.active_incidents[incident_id]
            self.incident_history.append(incident)
            del self.active_incidents[incident_id]
    
    def get_incident_report(self, days=30):
        """إنشاء تقرير الحوادث"""
        
        cutoff_date = datetime.now() - timedelta(days=days)
        
        recent_incidents = [
            incident for incident in self.incident_history
            if incident['created_at'] >= cutoff_date
        ]
        
        # تحليل البيانات
        incident_types = {}
        severity_counts = {'critical': 0, 'high': 0, 'medium': 0, 'low': 0}
        resolution_times = []
        
        for incident in recent_incidents:
            # نوع الحادث
            incident_types[incident['type']] = incident_types.get(incident['type'], 0) + 1
            
            # خطورة الحادث
            severity_counts[incident['severity']] += 1
            
            # وقت الحل
            if incident['resolved_at']:
                resolution_time = incident['resolved_at'] - incident['created_at']
                resolution_times.append(resolution_time.total_seconds() / 3600)  # بالساعات
        
        # حساب المتوسط
        avg_resolution_time = sum(resolution_times) / len(resolution_times) if resolution_times else 0
        
        report = {
            'period_days': days,
            'total_incidents': len(recent_incidents),
            'incident_types': incident_types,
            'severity_breakdown': severity_counts,
            'avg_resolution_hours': round(avg_resolution_time, 2),
            'incidents_by_day': self.group_incidents_by_day(recent_incidents)
        }
        
        return report
    
    def group_incidents_by_day(self, incidents):
        """تجميع الحوادث حسب اليوم"""
        
        incidents_by_day = {}
        
        for incident in incidents:
            day = incident['created_at'].strftime('%Y-%m-%d')
            incidents_by_day[day] = incidents_by_day.get(day, 0) + 1
        
        return incidents_by_day

def main():
    config = {
        'email_from': 'incidents@celia-fashion.com',
        'critical_team': ['admin@celia.com', 'dev@celia.com'],
        'high_severity_team': ['admin@celia.com', 'ops@celia.com'],
        'standard_team': ['ops@celia.com'],
        'smtp_server': 'smtp.gmail.com',
        'smtp_port': 587,
        'email_user': 'incidents@celia-fashion.com',
        'email_password': 'app_password'
    }
    
    incident_manager = IncidentManager(config)
    
    # إنشاء حادث تجريبي
    incident_id = incident_manager.create_incident(
        incident_type="service_down",
        severity="critical",
        description="خدمة API لا تستجيب",
        affected_services=["api", "frontend"]
    )
    
    print(f"تم إنشاء الحادث: {incident_id}")
    
    # إضافة إجراء
    incident_manager.add_action(
        incident_id,
        "إعادة تشغيل خدمة API",
        "system_admin"
    )
    
    # حل الحادث
    incident_manager.update_incident(
        incident_id,
        "resolved",
        "تم حل المشكلة بإعادة تشغيل الخدمة"
    )
    
    # إنشاء تقرير
    report = incident_manager.get_incident_report(days=30)
    print("\nتقرير الحوادث:")
    print(json.dumps(report, indent=2, default=str))

if __name__ == "__main__":
    main()
```

---

## 📚 المراجع والملاحق

### 📖 المراجع الإضافية
- [دليل إدارة النظام](1_system_management_guide.md)
- [دليل إدارة المخزون](2_inventory_management_guide.md)
- [دليل معالجة الطلبات الدولية](3_international_orders_guide.md)
- [دليل نظام المنتجات المخصصة](4_custom_products_guide.md)
- [دليل الصيانة والBackups](5_maintenance_backup_guide.md)

### 🔧 الأدوات والملفات

**أوامر سريعة مفيدة:**
```bash
# فحص سريع للنظام
./scripts/quick_check.sh

# فحص سجلات الأخطاء
tail -f /var/log/celia/*.log

# فحص حالة الخدمات
systemctl status celia-api celia-frontend postgresql redis nginx

# إعادة تشغيل الخدمات
sudo systemctl restart postgresql redis celia-api nginx

# فحص مساحة القرص
df -h && du -sh /var/log/celia/*

# فحص استخدام الذاكرة
free -h && ps aux --sort=-%mem | head -10

# فحص الاتصالات النشطة
netstat -tlnp | grep -E ":(80|443|8000|5432|6379)"
```

**ملفات السجلات:**
```
/var/log/celia/api.log          # سجل API
/var/log/celia/frontend.log     # سجل الواجهة الأمامية
/var/log/celia/db.log           # سجل قاعدة البيانات
/var/log/celia/auth.log         # سجل المصادقة
/var/log/celia/security.log     # سجل الأمان
/var/log/celia/performance.log  # سجل الأداء
```

**قوائم التحقق:**
```markdown
# قائمة التحقق اليومية
- [ ] فحص حالة جميع الخدمات
- [ ] مراجعة الأخطاء في السجلات
- [ ] فحص استخدام الموارد
- [ ] اختبار الاتصال بقاعدة البيانات
- [ ] اختبار أداء API الأساسي
- [ ] مراجعة النسخ الاحتياطية

# قائمة التحقق الأسبوعية  
- [ ] فحص السجلات التاريخية
- [ ] تحليل اتجاهات الأخطاء
- [ ] تحديث قوائم الأخطاء الشائعة
- [ ] مراجعة إجراءات الطوارئ
- [ ] اختبار خطة الاستعادة

# قائمة التحقق الشهرية
- [ ] مراجعة شاملة للأداء
- [ ] تحديث أدوات التشخيص
- [ ] مراجعة وتوثيق المشاكل الجديدة
- [ ] تحديث التدريب للفريق
```

### 📞 معلومات الاتصال الطارئ

**فريق الدعم التقني:**
```
مدير النظام: +20-XXX-XXX-001
مطور النظام: +20-XXX-XXX-002  
مسؤول البنية التحتية: +20-XXX-XXX-003
مراقب الأداء: +20-XXX-XXX-004
```

**قنوات الطوارئ:**
```
البريد الإلكتروني: emergency@celia-fashion.com
WhatsApp: +20-XXX-XXX-XXX
غرفة الطوارئ: https://emergency.celia-fashion.com
```

---

*آخر تحديث: 31 أكتوبر 2025*  
*الإصدار: v2.1.0*  
*إعداد: فريق الدعم التقني CELIA*