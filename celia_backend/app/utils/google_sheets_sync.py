"""
نظام التكامل الآمن مع Google Sheets
Secure Google Sheets Integration System
"""

import os
import json
import time
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Union, Tuple
from collections import OrderedDict
import hashlib
from cachetools import TTLCache
import asyncio
from concurrent.futures import ThreadPoolExecutor

# Google Sheets API
from googleapiclient.discovery import build
from google.oauth2.service_account import Credentials
from googleapiclient.errors import HttpError
import gspread

# النماذج المحلية
from ..models.external_data import (
    ExternalDataSource, DataRecord, SyncLog, DataQuality,
    GoogleSheetsConfig, SyncStatus, DataMetrics
)

# إعداد السجل
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class SecureGoogleSheets:
    """فئة التكامل الآمن مع Google Sheets"""
    
    def __init__(self, service_account_key: Optional[str] = None):
        """
        تهيئة النظام الآمن
        
        Args:
            service_account_key: مسار ملف مفتاح الخدمة
        """
        self.service_account_key = service_account_key or os.getenv('GOOGLE_SERVICE_ACCOUNT_KEY')
        self.credentials = None
        self.service = None
        self.gspread_client = None
        
        # نظام التخزين المؤقت
        self._cache = TTLCache(maxsize=100, ttl=300)  # 5 دقائق
        
        # إعدادات الأمان
        self._max_retries = 3
        self._retry_delay = 1
        self._request_timeout = 30
        
        self._initialize_credentials()
    
    def _initialize_credentials(self):
        """تهيئة بيانات الاعتماد بشكل آمن"""
        try:
            if not self.service_account_key:
                raise ValueError("مفتاح خدمة Google غير محدد")
            
            # قراءة المفتاح من المتغيرات البيئية أو الملف
            key_data = os.getenv('GOOGLE_SERVICE_ACCOUNT_JSON')
            if key_data:
                key_dict = json.loads(key_data)
            else:
                with open(self.service_account_key, 'r') as f:
                    key_dict = json.load(f)
            
            # تحديد النطاقات المطلوبة
            scopes = [
                'https://www.googleapis.com/auth/spreadsheets',
                'https://www.googleapis.com/auth/drive.readonly'
            ]
            
            # إنشاء بيانات الاعتماد
            self.credentials = Credentials.from_service_account_info(
                key_dict, scopes=scopes
            )
            
            # بناء الخدمة
            self.service = build('sheets', 'v4', credentials=self.credentials)
            self.gspread_client = gspread.authorize(self.credentials)
            
            logger.info("تم تهيئة Google Sheets API بنجاح")
            
        except Exception as e:
            logger.error(f"فشل في تهيئة بيانات الاعتماد: {str(e)}")
            raise
    
    def _validate_sheet_config(self, config: GoogleSheetsConfig) -> bool:
        """التحقق من صحة إعدادات الورقة"""
        try:
            # التحقق من معرف الجدول
            if not config.spreadsheet_id or len(config.spreadsheet_id) < 20:
                raise ValueError("معرف جدول البيانات غير صحيح")
            
            # التحقق من النطاق
            if ':' not in config.range:
                raise ValueError("نطاق البيانات غير صحيح")
            
            # التحقق من أرقام الصفوف
            if config.headers_row < 1 or config.data_start_row < 2:
                raise ValueError("أرقام الصفوف غير صحيحة")
            
            return True
            
        except Exception as e:
            logger.error(f"خطأ في التحقق من الإعدادات: {str(e)}")
            return False
    
    def _make_api_request(self, func, *args, **kwargs):
        """تنفيذ طلب API مع إعادة المحاولة"""
        for attempt in range(self._max_retries):
            try:
                result = func(*args, **kwargs)
                return result
                
            except HttpError as e:
                if e.resp.status == 429:  # Rate limit
                    wait_time = self._retry_delay * (2 ** attempt)
                    logger.warning(f"تم الوصول لحد الطلبات، انتظار {wait_time} ثانية")
                    time.sleep(wait_time)
                    continue
                    
                elif e.resp.status >= 500:  # Server errors
                    wait_time = self._retry_delay * (2 ** attempt)
                    logger.warning(f"خطأ في الخادم، محاولة {attempt + 1}/{self._max_retries}")
                    time.sleep(wait_time)
                    continue
                    
                else:
                    logger.error(f"خطأ HTTP: {e.resp.status} - {str(e)}")
                    raise
                    
            except Exception as e:
                logger.error(f"خطأ غير متوقع: {str(e)}")
                if attempt == self._max_retries - 1:
                    raise
                time.sleep(self._retry_delay)
        
        raise Exception("فشل في تنفيذ الطلب بعد المحاولات المتعددة")
    
    def _generate_cache_key(self, config: GoogleSheetsConfig, operation: str) -> str:
        """توليد مفتاح التخزين المؤقت"""
        cache_data = f"{config.spreadsheet_id}_{config.sheet_name}_{operation}"
        return hashlib.md5(cache_data.encode()).hexdigest()
    
    def read_data(self, config: GoogleSheetsConfig) -> List[Dict[str, Any]]:
        """
        قراءة البيانات من Google Sheets بشكل آمن
        
        Args:
            config: إعدادات الورقة
            
        Returns:
            قائمة البيانات المقروءة
        """
        try:
            # التحقق من صحة الإعدادات
            if not self._validate_sheet_config(config):
                raise ValueError("إعدادات الورقة غير صحيحة")
            
            # التحقق من التخزين المؤقت
            cache_key = self._generate_cache_key(config, "read")
            if cache_key in self._cache:
                logger.info("استخدام البيانات من التخزين المؤقت")
                return self._cache[cache_key]
            
            # قراءة البيانات
            range_name = f"{config.sheet_name}!{config.range}"
            
            result = self._make_api_request(
                self.service.spreadsheets().values().get(
                    spreadsheetId=config.spreadsheet_id,
                    range=range_name
                ).execute
            )
            
            values = result.get('values', [])
            
            if not values:
                logger.warning("لا توجد بيانات في النطاق المحدد")
                return []
            
            # معالجة البيانات
            headers = values[config.headers_row - 1] if config.headers_row <= len(values) else []
            data_rows = values[config.data_start_row - 1:] if config.data_start_row <= len(values) else []
            
            processed_data = []
            for row in data_rows:
                if len(row) > 0 and any(cell.strip() for cell in row if cell):  # تخطي الصفوف الفارغة
                    row_data = {}
                    for i, header in enumerate(headers):
                        if i < len(row):
                            # تنظيف البيانات
                            cell_value = str(row[i]).strip() if row[i] else ""
                            row_data[header] = cell_value
                        else:
                            row_data[header] = ""
                    processed_data.append(row_data)
            
            # حفظ في التخزين المؤقت
            self._cache[cache_key] = processed_data
            
            logger.info(f"تم قراءة {len(processed_data)} صف من البيانات")
            return processed_data
            
        except Exception as e:
            logger.error(f"خطأ في قراءة البيانات: {str(e)}")
            raise
    
    def write_data(self, config: GoogleSheetsConfig, data: List[Dict[str, Any]]) -> bool:
        """
        كتابة البيانات إلى Google Sheets بشكل آمن
        
        Args:
            config: إعدادات الورقة
            data: البيانات المراد كتابتها
            
        Returns:
            True إذا نجحت العملية
        """
        try:
            # التحقق من البيانات
            if not data:
                logger.warning("لا توجد بيانات للكتابة")
                return False
            
            # التحقق من صحة الإعدادات
            if not self._validate_sheet_config(config):
                raise ValueError("إعدادات الورقة غير صحيحة")
            
            # تحويل البيانات إلى تنسيق Google Sheets
            headers = list(data[0].keys())
            values = [headers]  # الصف الأول: العناوين
            
            for row in data:
                row_values = []
                for header in headers:
                    value = str(row.get(header, ""))
                    row_values.append(value)
                values.append(row_values)
            
            # كتابة البيانات
            range_name = f"{config.sheet_name}!{config.range}"
            
            body = {
                'values': values
            }
            
            result = self._make_api_request(
                self.service.spreadsheets().values().update(
                    spreadsheetId=config.spreadsheet_id,
                    range=range_name,
                    valueInputOption='RAW',
                    body=body
                ).execute
            )
            
            # مسح التخزين المؤقت
            cache_key = self._generate_cache_key(config, "read")
            if cache_key in self._cache:
                del self._cache[cache_key]
            
            logger.info(f"تم كتابة {len(data)} صف بنجاح")
            return True
            
        except Exception as e:
            logger.error(f"خطأ في كتابة البيانات: {str(e)}")
            raise
    
    def append_data(self, config: GoogleSheetsConfig, data: List[Dict[str, Any]]) -> bool:
        """
        إضافة البيانات إلى نهاية الجدول
        
        Args:
            config: إعدادات الورقة
            data: البيانات المراد إضافتها
            
        Returns:
            True إذا نجحت العملية
        """
        try:
            if not data:
                return False
            
            # الحصول على آخر صف
            range_name = f"{config.sheet_name}!A:A"
            result = self._make_api_request(
                self.service.spreadsheets().values().get(
                    spreadsheetId=config.spreadsheet_id,
                    range=range_name
                ).execute
            )
            
            values = result.get('values', [])
            last_row = len(values) + 1
            
            # تحويل البيانات
            headers = list(data[0].keys())
            append_range = f"{config.sheet_name}!A{last_row}:{chr(65 + len(headers) - 1)}"
            
            # إضافة العناوين إذا كانت الصفحة فارغة
            if last_row == 1:
                headers_body = {'values': [headers]}
                self._make_api_request(
                    self.service.spreadsheets().values().update(
                        spreadsheetId=config.spreadsheet_id,
                        range=f"{config.sheet_name}!A1",
                        valueInputOption='RAW',
                        body=headers_body
                    ).execute
                )
                last_row = 2
                append_range = f"{config.sheet_name}!A{last_row}:{chr(65 + len(headers) - 1)}"
            
            # إضافة البيانات
            values_to_append = []
            for row in data:
                row_values = []
                for header in headers:
                    value = str(row.get(header, ""))
                    row_values.append(value)
                values_to_append.append(row_values)
            
            body = {'values': values_to_append}
            
            self._make_api_request(
                self.service.spreadsheets().values().append(
                    spreadsheetId=config.spreadsheet_id,
                    range=append_range,
                    valueInputOption='RAW',
                    body=body
                ).execute
            )
            
            # مسح التخزين المؤقت
            cache_key = self._generate_cache_key(config, "read")
            if cache_key in self._cache:
                del self._cache[cache_key]
            
            logger.info(f"تم إضافة {len(data)} صف بنجاح")
            return True
            
        except Exception as e:
            logger.error(f"خطأ في إضافة البيانات: {str(e)}")
            raise
    
    def clear_range(self, config: GoogleSheetsConfig) -> bool:
        """مسح نطاق معين في الجدول"""
        try:
            range_name = f"{config.sheet_name}!{config.range}"
            
            self._make_api_request(
                self.service.spreadsheets().values().clear(
                    spreadsheetId=config.spreadsheet_id,
                    range=range_name
                ).execute
            )
            
            # مسح التخزين المؤقت
            cache_key = self._generate_cache_key(config, "read")
            if cache_key in self._cache:
                del self._cache[cache_key]
            
            logger.info(f"تم مسح النطاق {range_name} بنجاح")
            return True
            
        except Exception as e:
            logger.error(f"خطأ في مسح النطاق: {str(e)}")
            raise
    
    def get_sheet_info(self, config: GoogleSheetsConfig) -> Dict[str, Any]:
        """الحصول على معلومات الجدول"""
        try:
            spreadsheet = self._make_api_request(
                self.service.spreadsheets().get(
                    spreadsheetId=config.spreadsheet_id
                ).execute
            )
            
            # العثور على الورقة المطلوبة
            sheet_info = None
            for sheet in spreadsheet.get('sheets', []):
                if sheet['properties']['title'] == config.sheet_name:
                    sheet_info = sheet['properties']
                    break
            
            if not sheet_info:
                raise ValueError(f"الورقة '{config.sheet_name}' غير موجودة")
            
            # الحصول على عدد الصفوف والأعمدة
            grid_props = sheet_info.get('gridProperties', {})
            
            info = {
                'title': sheet_info['title'],
                'sheet_id': sheet_info['sheetId'],
                'row_count': grid_props.get('rowCount', 0),
                'column_count': grid_props.get('columnCount', 0),
                'frozen_row_count': grid_props.get('frozenRowCount', 0),
                'frozen_column_count': grid_props.get('frozenColumnCount', 0)
            }
            
            return info
            
        except Exception as e:
            logger.error(f"خطأ في الحصول على معلومات الجدول: {str(e)}")
            raise
    
    def sync_data(self, source: ExternalDataSource, config: GoogleSheetsConfig) -> SyncLog:
        """مزامنة البيانات من المصدر"""
        sync_log = SyncLog(source_id=source.id, status=SyncStatus.SYNCING)
        
        try:
            logger.info(f"بدء مزامنة البيانات من {source.name}")
            
            # قراءة البيانات
            data = self.read_data(config)
            
            # تحويل إلى نماذج البيانات
            records = []
            for i, row_data in enumerate(data):
                record = DataRecord(
                    source_id=source.id,
                    raw_data=row_data,
                    metadata={'row_index': i, 'sync_timestamp': datetime.utcnow().isoformat()}
                )
                records.append(record)
            
            # حساب المقاييس
            metrics = self._calculate_data_metrics(records)
            sync_log.records_processed = len(records)
            sync_log.records_failed = metrics.invalid_records
            sync_log.status = SyncStatus.COMPLETED
            sync_log.completed_at = datetime.utcnow()
            
            # تحديث آخر مزامنة
            source.last_sync = datetime.utcnow()
            
            logger.info(f"تمت المزامنة بنجاح: {len(records)} سجل")
            return sync_log
            
        except Exception as e:
            sync_log.status = SyncStatus.FAILED
            sync_log.error_message = str(e)
            sync_log.completed_at = datetime.utcnow()
            
            logger.error(f"فشل في مزامنة البيانات: {str(e)}")
            return sync_log
    
    def _calculate_data_metrics(self, records: List[DataRecord]) -> DataMetrics:
        """حساب مقاييس جودة البيانات"""
        total_records = len(records)
        valid_records = sum(1 for r in records if r.data_quality != DataQuality.INVALID)
        invalid_records = total_records - valid_records
        
        # حساب الدرجات الأخرى (تبسيط في هذا المثال)
        duplicate_records = 0
        missing_fields = 0
        quality_score = (valid_records / max(total_records, 1)) * 100
        
        return DataMetrics(
            source_id=records[0].source_id if records else "",
            total_records=total_records,
            valid_records=valid_records,
            invalid_records=invalid_records,
            duplicate_records=duplicate_records,
            missing_fields=missing_fields,
            quality_score=quality_score
        )
    
    def backup_data(self, config: GoogleSheetsConfig) -> str:
        """إنشاء نسخة احتياطية من البيانات"""
        try:
            # قراءة البيانات
            data = self.read_data(config)
            
            # إنشاء اسم الملف مع التاريخ
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            backup_filename = f"backup_{config.spreadsheet_id}_{config.sheet_name}_{timestamp}.json"
            
            # حفظ البيانات
            backup_path = f"/tmp/{backup_filename}"
            with open(backup_path, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            
            logger.info(f"تم إنشاء نسخة احتياطية: {backup_path}")
            return backup_path
            
        except Exception as e:
            logger.error(f"خطأ في إنشاء النسخة الاحتياطية: {str(e)}")
            raise
    
    def validate_connection(self, config: GoogleSheetsConfig) -> Tuple[bool, str]:
        """التحقق من صحة الاتصال بالجدول"""
        try:
            # محاولة الوصول للجدول
            info = self.get_sheet_info(config)
            
            if info and info.get('title'):
                return True, "الاتصال ناجح"
            else:
                return False, "فشل في الوصول للجدول"
                
        except Exception as e:
            return False, f"خطأ في الاتصال: {str(e)}"


# دوال مساعدة للاستخدام السهل
def create_sheets_client() -> SecureGoogleSheets:
    """إنشاء عميل Google Sheets آمن"""
    return SecureGoogleSheets()


def read_from_sheets(spreadsheet_id: str, sheet_name: str = "Sheet1") -> List[Dict[str, Any]]:
    """قراءة بسيطة من Google Sheets"""
    client = create_sheets_client()
    config = GoogleSheetsConfig(
        spreadsheet_id=spreadsheet_id,
        sheet_name=sheet_name
    )
    return client.read_data(config)


def write_to_sheets(spreadsheet_id: str, sheet_name: str, data: List[Dict[str, Any]]) -> bool:
    """كتابة بسيطة إلى Google Sheets"""
    client = create_sheets_client()
    config = GoogleSheetsConfig(
        spreadsheet_id=spreadsheet_id,
        sheet_name=sheet_name
    )
    return client.write_data(config, data)


# مثال على الاستخدام
if __name__ == "__main__":
    # إعداد المتغيرات البيئية
    os.environ['GOOGLE_SERVICE_ACCOUNT_JSON'] = '''{
        "type": "service_account",
        "project_id": "your-project-id",
        "private_key_id": "your-key-id",
        "private_key": "-----BEGIN PRIVATE KEY-----\\nYOUR_KEY\\n-----END PRIVATE KEY-----\\n",
        "client_email": "your-service-account@your-project.iam.gserviceaccount.com",
        "client_id": "your-client-id",
        "auth_uri": "https://accounts.google.com/o/oauth2/auth",
        "token_uri": "https://oauth2.googleapis.com/token",
        "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
        "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/your-service-account%40your-project.iam.gserviceaccount.com"
    }'''
    
    try:
        # إنشاء العميل
        client = create_sheets_client()
        
        # إعداد البيانات
        config = GoogleSheetsConfig(
            spreadsheet_id="your-spreadsheet-id",
            sheet_name="Test Sheet"
        )
        
        # اختبار الاتصال
        is_connected, message = client.validate_connection(config)
        print(f"حالة الاتصال: {message}")
        
        # بيانات تجريبية
        test_data = [
            {"الاسم": "أحمد", "العمر": "25", "المدينة": "الرياض"},
            {"الاسم": "فاطمة", "العمر": "30", "المدينة": "جدة"}
        ]
        
        # كتابة البيانات
        success = client.write_data(config, test_data)
        print(f"تم حفظ البيانات: {success}")
        
        # قراءة البيانات
        data = client.read_data(config)
        print(f"البيانات المقروءة: {len(data)} صف")
        
    except Exception as e:
        print(f"خطأ: {str(e)}")