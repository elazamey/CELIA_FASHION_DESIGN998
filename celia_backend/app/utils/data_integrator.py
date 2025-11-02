"""
نظام دمج وتنظيف البيانات من مصادر متعددة
Multi-source Data Integration and Cleaning System
"""

import re
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Union, Tuple, Set
from collections import defaultdict, Counter
import hashlib
import pandas as pd
import numpy as np
from dataclasses import dataclass
from enum import Enum
import json
import uuid

# النماذج المحلية
from ..models.external_data import (
    DataRecord, DataQuality, DataValidationRule, DataMetrics
)

# إعداد السجل
logger = logging.getLogger(__name__)


class DataType(str, Enum):
    """أنواع البيانات"""
    STRING = "string"
    INTEGER = "integer"
    FLOAT = "float"
    BOOLEAN = "boolean"
    DATE = "date"
    EMAIL = "email"
    PHONE = "phone"
    URL = "url"
    CURRENCY = "currency"
    CUSTOM = "custom"


class CleaningLevel(str, Enum):
    """مستويات التنظيف"""
    BASIC = "basic"      # تنظيف أساسي
    STANDARD = "standard"  # تنظيف معياري
    ADVANCED = "advanced"  # تنظيف متقدم
    CUSTOM = "custom"     # تنظيف مخصص


@dataclass
class DataValidationResult:
    """نتيجة التحقق من صحة البيانات"""
    is_valid: bool
    errors: List[str]
    warnings: List[str]
    quality_score: float
    suggestions: List[str]


@dataclass
class DataCleaningConfig:
    """إعدادات تنظيف البيانات"""
    cleaning_level: CleaningLevel = CleaningLevel.STANDARD
    remove_duplicates: bool = True
    handle_missing_values: str = "fill_na"  # drop, fill_na, keep
    fill_method: str = "forward_fill"  # forward_fill, backward_fill, mean, median, mode, custom
    text_case: str = "none"  # none, lower, upper, title
    trim_whitespace: bool = True
    remove_special_chars: bool = False
    validate_types: bool = True
    normalize_dates: bool = True
    custom_rules: Dict[str, Any] = None
    
    def __post_init__(self):
        if self.custom_rules is None:
            self.custom_rules = {}


class DataIntegrator:
    """نظام دمج البيانات من مصادر متعددة"""
    
    def __init__(self):
        """تهيئة نظام دمج البيانات"""
        self.validation_rules: Dict[str, List[DataValidationRule]] = {}
        self.cleaning_configs: Dict[str, DataCleaningConfig] = {}
        self.integrated_data: Dict[str, List[DataRecord]] = {}
        
        # تعبيرات منتظمة للتحقق
        self.regex_patterns = {
            DataType.EMAIL: re.compile(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'),
            DataType.PHONE: re.compile(r'^(\+?966|0)?[5-9]\d{8}$'),
            DataType.URL: re.compile(r'^https?://[^\s/$.?#].[^\s]*$'),
        }
    
    def add_source(self, source_id: str, records: List[DataRecord], 
                   cleaning_config: Optional[DataCleaningConfig] = None):
        """إضافة مصدر بيانات جديد"""
        try:
            if cleaning_config is None:
                cleaning_config = DataCleaningConfig()
            
            self.cleaning_configs[source_id] = cleaning_config
            
            # تنظيف البيانات
            cleaned_records = self._clean_data(records, cleaning_config)
            self.integrated_data[source_id] = cleaned_records
            
            logger.info(f"تم إضافة مصدر البيانات {source_id}: {len(cleaned_records)} سجل")
            
        except Exception as e:
            logger.error(f"خطأ في إضافة مصدر البيانات {source_id}: {str(e)}")
            raise
    
    def add_validation_rules(self, source_id: str, rules: List[DataValidationRule]):
        """إضافة قواعد التحقق من صحة البيانات"""
        if source_id not in self.validation_rules:
            self.validation_rules[source_id] = []
        
        self.validation_rules[source_id].extend(rules)
        logger.info(f"تم إضافة {len(rules)} قاعدة تحقق لمصدر {source_id}")
    
    def _clean_data(self, records: List[DataRecord], 
                   config: DataCleaningConfig) -> List[DataRecord]:
        """تنظيف البيانات حسب الإعدادات"""
        cleaned_records = []
        
        for record in records:
            try:
                cleaned_record = self._clean_single_record(record, config)
                cleaned_records.append(cleaned_record)
                
            except Exception as e:
                logger.warning(f"خطأ في تنظيف السجل {record.id}: {str(e)}")
                # إضافة سجل خطأ مع الاحتفاظ بالبيانات الأصلية
                record.data_quality = DataQuality.POOR
                record.validation_errors.append(f"خطأ في التنظيف: {str(e)}")
                cleaned_records.append(record)
        
        # إزالة المكرر حسب الإعداد
        if config.remove_duplicates:
            cleaned_records = self._remove_duplicates(cleaned_records)
        
        return cleaned_records
    
    def _clean_single_record(self, record: DataRecord, 
                           config: DataCleaningConfig) -> DataRecord:
        """تنظيف سجل واحد"""
        cleaned_data = record.raw_data.copy()
        validation_errors = []
        
        try:
            for field_name, field_value in cleaned_data.items():
                if field_value is None:
                    continue
                
                # تحويل النص
                if isinstance(field_value, str):
                    if config.trim_whitespace:
                        field_value = field_value.strip()
                    
                    if config.text_case == "lower":
                        field_value = field_value.lower()
                    elif config.text_case == "upper":
                        field_value = field_value.upper()
                    elif config.text_case == "title":
                        field_value = field_value.title()
                    
                    if config.remove_special_chars:
                        field_value = re.sub(r'[^\w\s]', '', field_value)
                
                # التحقق من الأنواع
                if config.validate_types:
                    field_value = self._validate_and_convert_type(field_name, field_value, validation_errors)
                
                # معالجة القيم المفقودة
                if field_value is None or (isinstance(field_value, str) and field_value == ""):
                    field_value = self._handle_missing_value(field_value, field_name, config)
                
                cleaned_data[field_name] = field_value
            
            # تحديث السجل
            record.processed_data = cleaned_data
            record.is_processed = True
            record.updated_at = datetime.utcnow()
            
            # تحديد جودة البيانات
            record.data_quality = self._assess_data_quality(record, validation_errors)
            record.validation_errors = validation_errors
            
        except Exception as e:
            logger.error(f"خطأ في تنظيف السجل {record.id}: {str(e)}")
            record.validation_errors.append(f"خطأ في التنظيف: {str(e)}")
            record.data_quality = DataQuality.POOR
        
        return record
    
    def _validate_and_convert_type(self, field_name: str, value: Any, 
                                 errors: List[str]) -> Any:
        """التحقق من النوع وتحويله"""
        try:
            # محاولة كشف النوع تلقائياً
            detected_type = self._detect_data_type(value)
            
            if detected_type == DataType.INTEGER:
                return int(value)
            elif detected_type == DataType.FLOAT:
                return float(value)
            elif detected_type == DataType.BOOLEAN:
                return bool(value)
            elif detected_type == DataType.DATE:
                return self._parse_date(value)
            elif detected_type == DataType.STRING:
                return str(value)
            else:
                return value
                
        except (ValueError, TypeError) as e:
            errors.append(f"خطأ في تحويل نوع البيانات للحقل {field_name}: {str(e)}")
            return value
    
    def _detect_data_type(self, value: Any) -> DataType:
        """كشف نوع البيانات تلقائياً"""
        if value is None:
            return DataType.STRING
        
        value_str = str(value).strip()
        
        # التحقق من البريد الإلكتروني
        if self.regex_patterns[DataType.EMAIL].match(value_str):
            return DataType.EMAIL
        
        # التحقق من رقم الهاتف
        if self.regex_patterns[DataType.PHONE].match(value_str.replace('-', '').replace(' ', '')):
            return DataType.PHONE
        
        # التحقق من الرابط
        if self.regex_patterns[DataType.URL].match(value_str):
            return DataType.URL
        
        # التحقق من الأرقام
        try:
            float(value_str)
            if '.' in value_str:
                return DataType.FLOAT
            else:
                return DataType.INTEGER
        except ValueError:
            pass
        
        # التحقق من التواريخ
        try:
            self._parse_date(value_str)
            return DataType.DATE
        except ValueError:
            pass
        
        # التحقق من القيم المنطقية
        if value_str.lower() in ['true', 'false', '1', '0', 'yes', 'no']:
            return DataType.BOOLEAN
        
        return DataType.STRING
    
    def _parse_date(self, value: Any) -> datetime:
        """تحليل التاريخ"""
        if isinstance(value, datetime):
            return value
        
        value_str = str(value).strip()
        
        # تنسيقات التاريخ المختلفة
        date_formats = [
            '%Y-%m-%d',
            '%d/%m/%Y',
            '%m/%d/%Y',
            '%Y-%m-%d %H:%M:%S',
            '%d/%m/%Y %H:%M:%S',
            '%m/%d/%Y %H:%M:%S',
        ]
        
        for fmt in date_formats:
            try:
                return datetime.strptime(value_str, fmt)
            except ValueError:
                continue
        
        raise ValueError(f"لا يمكن تحليل التاريخ: {value_str}")
    
    def _handle_missing_value(self, value: Any, field_name: str, 
                            config: DataCleaningConfig) -> Any:
        """معالجة القيم المفقودة"""
        if config.handle_missing_values == "drop":
            return None
        elif config.handle_missing_values == "fill_na":
            if config.fill_method == "custom" and field_name in config.custom_rules:
                return config.custom_rules[field_name]
            # يمكن إضافة منطق أكثر تفصيلاً هنا
            return ""
        else:
            return value
    
    def _remove_duplicates(self, records: List[DataRecord]) -> List[DataRecord]:
        """إزالة السجلات المكررة"""
        seen_hashes = set()
        unique_records = []
        
        for record in records:
            # إنشاء hash للبيانات
            data_hash = hashlib.md5(
                json.dumps(record.processed_data or record.raw_data, sort_keys=True).encode()
            ).hexdigest()
            
            if data_hash not in seen_hashes:
                seen_hashes.add(data_hash)
                unique_records.append(record)
            else:
                logger.debug(f"تم حذف سجل مكرر: {record.id}")
        
        removed_count = len(records) - len(unique_records)
        if removed_count > 0:
            logger.info(f"تم حذف {removed_count} سجل مكرر")
        
        return unique_records
    
    def _assess_data_quality(self, record: DataRecord, errors: List[str]) -> DataQuality:
        """تقييم جودة السجل"""
        if len(errors) == 0:
            return DataQuality.EXCELLENT
        elif len(errors) <= 2:
            return DataQuality.GOOD
        elif len(errors) <= 5:
            return DataQuality.FAIR
        else:
            return DataQuality.POOR
    
    def validate_data(self, source_id: str) -> List[DataValidationResult]:
        """التحقق من صحة البيانات"""
        if source_id not in self.integrated_data:
            raise ValueError(f"مصدر البيانات {source_id} غير موجود")
        
        records = self.integrated_data[source_id]
        rules = self.validation_rules.get(source_id, [])
        
        results = []
        
        for record in records:
            result = self._validate_single_record(record, rules)
            results.append(result)
        
        logger.info(f"تم التحقق من {len(results)} سجل لمصدر {source_id}")
        return results
    
    def _validate_single_record(self, record: DataRecord, 
                               rules: List[DataValidationRule]) -> DataValidationResult:
        """التحقق من سجل واحد"""
        errors = []
        warnings = []
        suggestions = []
        
        data = record.processed_data or record.raw_data
        
        for rule in rules:
            if not rule.is_active:
                continue
            
            field_value = data.get(rule.field_name)
            
            if rule.rule_type == "required":
                if not field_value or str(field_value).strip() == "":
                    errors.append(f"الحقل {rule.rule_name} مطلوب")
            
            elif rule.rule_type == "type":
                expected_type = rule.rule_config.get("type")
                if expected_type:
                    detected_type = self._detect_data_type(field_value)
                    if detected_type != expected_type:
                        errors.append(f"نوع الحقل {rule.field_name} يجب أن يكون {expected_type}")
            
            elif rule.rule_type == "range":
                min_val = rule.rule_config.get("min")
                max_val = rule.rule_config.get("max")
                try:
                    num_val = float(field_value)
                    if min_val is not None and num_val < min_val:
                        errors.append(f"قيمة {rule.field_name} يجب أن تكون أكبر من {min_val}")
                    if max_val is not None and num_val > max_val:
                        errors.append(f"قيمة {rule.field_name} يجب أن تكون أقل من {max_val}")
                except (ValueError, TypeError):
                    errors.append(f"قيمة {rule.field_name} يجب أن تكون رقماً")
            
            elif rule.rule_type == "pattern":
                pattern = rule.rule_config.get("regex")
                if pattern:
                    try:
                        if not re.match(pattern, str(field_value)):
                            errors.append(f"تنسيق الحقل {rule.field_name} غير صحيح")
                    except re.error:
                        warnings.append(f"تعبير منتظم غير صحيح في قاعدة {rule.rule_name}")
        
        # حساب درجة الجودة
        total_fields = len(data)
        error_count = len(errors)
        quality_score = max(0, (total_fields - error_count) / max(total_fields, 1) * 100)
        
        return DataValidationResult(
            is_valid=len(errors) == 0,
            errors=errors,
            warnings=warnings,
            quality_score=quality_score,
            suggestions=suggestions
        )
    
    def merge_sources(self, source_ids: List[str], merge_strategy: str = "append") -> List[DataRecord]:
        """دمج عدة مصادر من البيانات"""
        all_records = []
        
        for source_id in source_ids:
            if source_id in self.integrated_data:
                all_records.extend(self.integrated_data[source_id])
            else:
                logger.warning(f"مصدر البيانات {source_id} غير موجود")
        
        if merge_strategy == "append":
            return all_records
        elif merge_strategy == "deduplicate":
            return self._remove_duplicates(all_records)
        elif merge_strategy == "update":
            # استراتيجية التحديث - الحفاظ على آخر تعديل
            return self._merge_with_update(all_records)
        else:
            raise ValueError(f"استراتيجية الدمج غير مدعومة: {merge_strategy}")
    
    def _merge_with_update(self, records: List[DataRecord]) -> List[DataRecord]:
        """دمج مع التحديث (الحفاظ على آخر تعديل)"""
        # تجميع السجلات حسب مفتاح التحديد
        grouped_records = defaultdict(list)
        
        for record in records:
            # إنشاء مفتاح فريد (يمكن تخصيصه حسب الحاجة)
            key = hashlib.md5(
                json.dumps(record.processed_data or record.raw_data, sort_keys=True).encode()
            ).hexdigest()
            grouped_records[key].append(record)
        
        merged_records = []
        
        for key, record_group in grouped_records.items():
            if len(record_group) == 1:
                merged_records.append(record_group[0])
            else:
                # اختيار السجل الأحدث
                latest_record = max(record_group, key=lambda r: r.updated_at)
                merged_records.append(latest_record)
        
        return merged_records
    
    def generate_integrated_dataset(self, source_ids: List[str]) -> pd.DataFrame:
        """إنشاء مجموعة بيانات موحدة"""
        merged_records = self.merge_sources(source_ids)
        
        if not merged_records:
            return pd.DataFrame()
        
        # تحويل إلى قاموس
        data_dicts = []
        for record in merged_records:
            data = record.processed_data or record.raw_data
            data_dict = data.copy()
            data_dict['record_id'] = record.id
            data_dict['source_id'] = record.source_id
            data_dict['data_quality'] = record.data_quality.value
            data_dict['created_at'] = record.created_at.isoformat()
            data_dict['updated_at'] = record.updated_at.isoformat()
            data_dicts.append(data_dict)
        
        df = pd.DataFrame(data_dicts)
        logger.info(f"تم إنشاء مجموعة بيانات موحدة: {len(df)} سجل، {len(df.columns)} عمود")
        
        return df
    
    def calculate_metrics(self, source_ids: List[str]) -> Dict[str, DataMetrics]:
        """حساب مقاييس الجودة لجميع المصادر"""
        metrics = {}
        
        for source_id in source_ids:
            if source_id not in self.integrated_data:
                continue
            
            records = self.integrated_data[source_id]
            total_records = len(records)
            
            quality_counts = Counter(record.data_quality for record in records)
            
            # حساب المقاييس
            valid_records = quality_counts[DataQuality.EXCELLENT] + quality_counts[DataQuality.GOOD]
            invalid_records = quality_counts[DataQuality.POOR] + quality_counts[DataQuality.INVALID]
            duplicate_records = total_records - len(self._remove_duplicates(records))
            
            # حساب درجة الجودة الإجمالية
            quality_score = 0
            if total_records > 0:
                weights = {
                    DataQuality.EXCELLENT: 100,
                    DataQuality.GOOD: 80,
                    DataQuality.FAIR: 60,
                    DataQuality.POOR: 30,
                    DataQuality.INVALID: 0
                }
                total_weight = sum(weights[quality] * count for quality, count in quality_counts.items())
                quality_score = total_weight / total_records
            
            metrics[source_id] = DataMetrics(
                source_id=source_id,
                total_records=total_records,
                valid_records=valid_records,
                invalid_records=invalid_records,
                duplicate_records=duplicate_records,
                missing_fields=0,  # حساب مبسط
                quality_score=quality_score,
                metrics_details={
                    'quality_distribution': dict(quality_counts),
                    'validation_errors': sum(len(r.validation_errors) for r in records),
                    'processed_records': sum(1 for r in records if r.is_processed)
                }
            )
        
        return metrics
    
    def export_data(self, source_ids: List[str], format: str = "json", 
                   output_path: str = None) -> str:
        """تصدير البيانات"""
        df = self.generate_integrated_dataset(source_ids)
        
        if not output_path:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            output_path = f"integrated_data_{timestamp}.{format}"
        
        if format.lower() == "json":
            df.to_json(output_path, orient='records', force_ascii=False, indent=2)
        elif format.lower() == "csv":
            df.to_csv(output_path, index=False, encoding='utf-8')
        elif format.lower() == "excel":
            df.to_excel(output_path, index=False)
        else:
            raise ValueError(f"تنسيق غير مدعوم: {format}")
        
        logger.info(f"تم تصدير البيانات إلى {output_path}")
        return output_path
    
    def get_data_summary(self, source_ids: List[str]) -> Dict[str, Any]:
        """الحصول على ملخص البيانات"""
        df = self.generate_integrated_dataset(source_ids)
        
        if df.empty:
            return {"message": "لا توجد بيانات"}
        
        summary = {
            "total_records": len(df),
            "total_columns": len(df.columns),
            "columns": list(df.columns),
            "data_types": df.dtypes.to_dict(),
            "missing_values": df.isnull().sum().to_dict(),
            "duplicate_records": df.duplicated().sum(),
            "sample_data": df.head(5).to_dict('records') if len(df) > 0 else []
        }
        
        return summary


# دوال مساعدة
def create_basic_cleaning_config() -> DataCleaningConfig:
    """إنشاء إعدادات تنظيف أساسية"""
    return DataCleaningConfig(
        cleaning_level=CleaningLevel.BASIC,
        remove_duplicates=True,
        trim_whitespace=True,
        handle_missing_values="keep"
    )


def create_advanced_cleaning_config() -> DataCleaningConfig:
    """إنشاء إعدادات تنظيف متقدمة"""
    return DataCleaningConfig(
        cleaning_level=CleaningLevel.ADVANCED,
        remove_duplicates=True,
        handle_missing_values="fill_na",
        fill_method="forward_fill",
        text_case="none",
        trim_whitespace=True,
        remove_special_chars=True,
        validate_types=True,
        normalize_dates=True
    )


def create_validation_rule(field_name: str, rule_type: str, 
                          config: Dict[str, Any] = None) -> DataValidationRule:
    """إنشاء قاعدة تحقق مخصصة"""
    return DataValidationRule(
        source_id="",  # سيتم تحديده لاحقاً
        field_name=field_name,
        rule_type=rule_type,
        rule_config=config or {}
    )


# مثال على الاستخدام
if __name__ == "__main__":
    try:
        # إنشاء نظام دمج البيانات
        integrator = DataIntegrator()
        
        # إنشاء بيانات تجريبية
        sample_records = [
            DataRecord(
                source_id="source1",
                raw_data={
                    "name": "أحمد محمد",
                    "age": "25",
                    "email": "ahmed@example.com",
                    "phone": "+966501234567"
                }
            ),
            DataRecord(
                source_id="source1",
                raw_data={
                    "name": "فاطمة علي",
                    "age": "30",
                    "email": "fatima@example.com",
                    "phone": "0501234567"
                }
            )
        ]
        
        # إضافة المصدر
        cleaning_config = create_advanced_cleaning_config()
        integrator.add_source("source1", sample_records, cleaning_config)
        
        # إضافة قواعد التحقق
        validation_rules = [
            create_validation_rule("name", "required"),
            create_validation_rule("age", "type", {"type": DataType.INTEGER}),
            create_validation_rule("email", "required"),
            create_validation_rule("phone", "pattern", {"regex": r'^(\+?966|0)?[5-9]\d{8}$'})
        ]
        
        integrator.add_validation_rules("source1", validation_rules)
        
        # التحقق من البيانات
        validation_results = integrator.validate_data("source1")
        print(f"نتائج التحقق: {len(validation_results)} سجل")
        
        # إنشاء مجموعة البيانات الموحدة
        df = integrator.generate_integrated_dataset(["source1"])
        print(f"تم إنشاء مجموعة البيانات: {len(df)} سجل")
        
        # حساب المقاييس
        metrics = integrator.calculate_metrics(["source1"])
        for source_id, metric in metrics.items():
            print(f"مقياس {source_id}: {metric.quality_score}% جودة")
        
        # تصدير البيانات
        output_file = integrator.export_data(["source1"], format="json")
        print(f"تم تصدير البيانات إلى: {output_file}")
        
    except Exception as e:
        print(f"خطأ: {str(e)}")