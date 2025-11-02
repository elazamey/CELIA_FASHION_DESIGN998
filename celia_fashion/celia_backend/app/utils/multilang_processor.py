"""
معالج اللغات المتعددة - Multi-language Processor for CELIA FASHION
نظام متقدم لترجمة النصوص وإدارة المحتوى متعدد اللغات
"""

import json
import os
from typing import Dict, List, Optional, Any
from datetime import datetime
import logging
from dataclasses import dataclass

logger = logging.getLogger(__name__)

@dataclass
class TranslationContext:
    """سياق الترجمة"""
    language: str
    region: str = ""
    currency: str = "SAR"
    date_format: str = "DD/MM/YYYY"
    number_format: str = "ar-SA"

class LanguageProcessor:
    """معالج اللغات المتعددة"""
    
    def __init__(self):
        # قاموس النصوص المتعددة
        self.translations = {
            'ar': {
                # نصوص الطلبات
                'order': {
                    'id': 'رقم الطلب',
                    'number': 'رقم الطلب',
                    'type': 'نوع الطلب',
                    'status': 'الحالة',
                    'total_amount': 'المبلغ الإجمالي',
                    'created_at': 'تاريخ الإنشاء',
                    'customer': 'العميل',
                    'items': 'العناصر',
                    'shipping': 'الشحن',
                    'billing': 'الفوترة'
                },
                'order_types': {
                    'retail': 'قطاعي',
                    'wholesale': 'جملة'
                },
                'order_status': {
                    'pending': 'في الانتظار',
                    'confirmed': 'مؤكد',
                    'processing': 'قيد المعالجة',
                    'shipped': 'تم الشحن',
                    'delivered': 'تم التسليم',
                    'cancelled': 'ملغي',
                    'refunded': 'مُسترد'
                },
                'currencies': {
                    'USD': 'دولار أمريكي',
                    'EUR': 'يورو',
                    'SAR': 'ريال سعودي',
                    'AED': 'درهم إماراتي',
                    'KWD': 'دينار كويتي',
                    'QAR': 'ريال قطري',
                    'BHD': 'دينار بحريني',
                    'OMR': 'ريال عماني',
                    'JOD': 'دينار أردني',
                    'EGP': 'جنيه مصري'
                },
                'invoice': {
                    'title': 'فاتورة',
                    'order_number': 'رقم الطلب',
                    'date': 'التاريخ',
                    'customer_info': 'معلومات العميل',
                    'billing_address': 'عنوان الفوترة',
                    'shipping_address': 'عنوان الشحن',
                    'items': 'العناصر',
                    'subtotal': 'المجموع الفرعي',
                    'shipping_cost': 'تكلفة الشحن',
                    'tax_amount': 'الضريبة',
                    'total': 'المجموع الكلي',
                    'payment_method': 'طريقة الدفع',
                    'notes': 'ملاحظات'
                },
                'tracking': {
                    'title': 'تتبع الطلب',
                    'timeline': 'الخط الزمني',
                    'estimated_delivery': 'موعد التسليم المتوقع',
                    'tracking_number': 'رقم التتبع',
                    'carrier': 'الشركة الناقلة',
                    'current_location': 'الموقع الحالي',
                    'events': 'الأحداث'
                },
                'actions': {
                    'view': 'عرض',
                    'edit': 'تعديل',
                    'approve': 'موافقة',
                    'reject': 'رفض',
                    'cancel': 'إلغاء',
                    'track': 'تتبع',
                    'invoice': 'فاتورة',
                    'print': 'طباعة',
                    'export': 'تصدير',
                    'search': 'بحث',
                    'filter': 'تصفية'
                },
                'validation': {
                    'required_field': 'هذا الحقل مطلوب',
                    'invalid_email': 'بريد إلكتروني غير صحيح',
                    'invalid_phone': 'رقم هاتف غير صحيح',
                    'amount_minimum': 'الحد الأدنى للمبلغ هو',
                    'amount_maximum': 'الحد الأقصى للمبلغ هو',
                    'invalid_date': 'تاريخ غير صحيح'
                },
                'messages': {
                    'order_created': 'تم إنشاء الطلب بنجاح',
                    'order_updated': 'تم تحديث الطلب بنجاح',
                    'order_approved': 'تمت الموافقة على الطلب',
                    'order_rejected': 'تم رفض الطلب',
                    'order_cancelled': 'تم إلغاء الطلب',
                    'error_occurred': 'حدث خطأ',
                    'success_operation': 'تمت العملية بنجاح',
                    'loading': 'جاري التحميل...',
                    'no_data': 'لا توجد بيانات'
                }
            },
            'en': {
                'order': {
                    'id': 'Order ID',
                    'number': 'Order Number',
                    'type': 'Order Type',
                    'status': 'Status',
                    'total_amount': 'Total Amount',
                    'created_at': 'Created At',
                    'customer': 'Customer',
                    'items': 'Items',
                    'shipping': 'Shipping',
                    'billing': 'Billing'
                },
                'order_types': {
                    'retail': 'Retail',
                    'wholesale': 'Wholesale'
                },
                'order_status': {
                    'pending': 'Pending',
                    'confirmed': 'Confirmed',
                    'processing': 'Processing',
                    'shipped': 'Shipped',
                    'delivered': 'Delivered',
                    'cancelled': 'Cancelled',
                    'refunded': 'Refunded'
                },
                'currencies': {
                    'USD': 'US Dollar',
                    'EUR': 'Euro',
                    'SAR': 'Saudi Riyal',
                    'AED': 'UAE Dirham',
                    'KWD': 'Kuwaiti Dinar',
                    'QAR': 'Qatari Riyal',
                    'BHD': 'Bahraini Dinar',
                    'OMR': 'Omani Rial',
                    'JOD': 'Jordanian Dinar',
                    'EGP': 'Egyptian Pound'
                },
                'invoice': {
                    'title': 'Invoice',
                    'order_number': 'Order Number',
                    'date': 'Date',
                    'customer_info': 'Customer Information',
                    'billing_address': 'Billing Address',
                    'shipping_address': 'Shipping Address',
                    'items': 'Items',
                    'subtotal': 'Subtotal',
                    'shipping_cost': 'Shipping Cost',
                    'tax_amount': 'Tax',
                    'total': 'Total',
                    'payment_method': 'Payment Method',
                    'notes': 'Notes'
                },
                'tracking': {
                    'title': 'Order Tracking',
                    'timeline': 'Timeline',
                    'estimated_delivery': 'Estimated Delivery',
                    'tracking_number': 'Tracking Number',
                    'carrier': 'Carrier',
                    'current_location': 'Current Location',
                    'events': 'Events'
                },
                'actions': {
                    'view': 'View',
                    'edit': 'Edit',
                    'approve': 'Approve',
                    'reject': 'Reject',
                    'cancel': 'Cancel',
                    'track': 'Track',
                    'invoice': 'Invoice',
                    'print': 'Print',
                    'export': 'Export',
                    'search': 'Search',
                    'filter': 'Filter'
                },
                'validation': {
                    'required_field': 'This field is required',
                    'invalid_email': 'Invalid email address',
                    'invalid_phone': 'Invalid phone number',
                    'amount_minimum': 'Minimum amount is',
                    'amount_maximum': 'Maximum amount is',
                    'invalid_date': 'Invalid date'
                },
                'messages': {
                    'order_created': 'Order created successfully',
                    'order_updated': 'Order updated successfully',
                    'order_approved': 'Order approved',
                    'order_rejected': 'Order rejected',
                    'order_cancelled': 'Order cancelled',
                    'error_occurred': 'An error occurred',
                    'success_operation': 'Operation completed successfully',
                    'loading': 'Loading...',
                    'no_data': 'No data available'
                }
            }
        }
        
        # صيغ التاريخ والأرقام للغات المختلفة
        self.formats = {
            'ar': {
                'date': '%d/%m/%Y',
                'datetime': '%d/%m/%Y %H:%M',
                'currency': {
                    'USD': '$',
                    'EUR': '€',
                    'SAR': 'ر.س',
                    'AED': 'د.إ',
                    'KWD': 'د.ك',
                    'QAR': 'ر.ق'
                },
                'number': {
                    'decimal': '.',
                    'thousands': ',',
                    'direction': 'rtl'
                }
            },
            'en': {
                'date': '%m/%d/%Y',
                'datetime': '%m/%d/%Y %H:%M',
                'currency': {
                    'USD': '$',
                    'EUR': '€',
                    'SAR': 'SAR',
                    'AED': 'AED',
                    'KWD': 'KD',
                    'QAR': 'QR'
                },
                'number': {
                    'decimal': '.',
                    'thousands': ',',
                    'direction': 'ltr'
                }
            }
        }
    
    def get_translation(self, key: str, language: str = 'ar', default: str = None) -> str:
        """الحصول على ترجمة لنص معين"""
        try:
            keys = key.split('.')
            result = self.translations.get(language, {})
            
            for k in keys:
                if isinstance(result, dict) and k in result:
                    result = result[k]
                else:
                    return default or key
            
            return result if isinstance(result, str) else default or key
            
        except Exception as e:
            logger.error(f"خطأ في الترجمة: {e}")
            return default or key
    
    def translate_order_status(self, status: str, language: str = 'ar') -> str:
        """ترجمة حالة الطلب"""
        status_mapping = {
            'pending': 'pending',
            'confirmed': 'confirmed',
            'processing': 'processing',
            'shipped': 'shipped',
            'delivered': 'delivered',
            'cancelled': 'cancelled',
            'refunded': 'refunded'
        }
        
        key = f"order_status.{status_mapping.get(status, status)}"
        return self.get_translation(key, language, status)
    
    def translate_order_type(self, order_type: str, language: str = 'ar') -> str:
        """ترجمة نوع الطلب"""
        key = f"order_types.{order_type}"
        return self.get_translation(key, language, order_type)
    
    def translate_currency(self, currency_code: str, language: str = 'ar') -> str:
        """ترجمة اسم العملة"""
        key = f"currencies.{currency_code}"
        return self.get_translation(key, language, currency_code)
    
    def format_currency(self, amount: float, currency: str, language: str = 'ar') -> str:
        """تنسيق العملة حسب اللغة"""
        currency_symbols = self.formats.get(language, {}).get('currency', {})
        symbol = currency_symbols.get(currency, currency)
        
        # تنسيق الرقم
        if language == 'ar':
            # ترتيب عربي: الرقم ثم الرمز
            formatted = f"{amount:,.2f} {symbol}"
        else:
            # ترتيب غربي: الرمز ثم الرقم
            formatted = f"{symbol}{amount:,.2f}"
        
        return formatted
    
    def format_date(self, date_obj: datetime, language: str = 'ar', include_time: bool = False) -> str:
        """تنسيق التاريخ حسب اللغة"""
        date_format = self.formats.get(language, {}).get('datetime' if include_time else 'date', '%Y-%m-%d')
        
        try:
            return date_obj.strftime(date_format)
        except Exception as e:
            logger.error(f"خطأ في تنسيق التاريخ: {e}")
            return date_obj.strftime('%Y-%m-%d')
    
    def format_number(self, number: float, language: str = 'ar', decimals: int = 2) -> str:
        """تنسيق الأرقام حسب اللغة"""
        number_format = self.formats.get(language, {}).get('number', {})
        
        decimal_sep = number_format.get('decimal', '.')
        thousands_sep = number_format.get('thousands', ',')
        
        try:
            # استخدام تنسيق الأرقام المناسب
            formatted = f"{number:,.{decimals}f}"
            
            # استبدال الفواصل حسب اللغة
            if language == 'ar':
                # في العربية نستخدم الفواصل الغربية للتنسيق
                # لكن يمكن تخصيصها حسب الحاجة
                pass
            
            return formatted
            
        except Exception as e:
            logger.error(f"خطأ في تنسيق الرقم: {e}")
            return str(number)
    
    def get_direction(self, language: str) -> str:
        """الحصول على اتجاه الكتابة للغة"""
        number_format = self.formats.get(language, {}).get('number', {})
        return number_format.get('direction', 'ltr')
    
    def format_order_response(self, order_data: Dict[str, Any], language: str = 'ar') -> Dict[str, Any]:
        """تنسيق استجابة الطلب مع الترجمة"""
        try:
            formatted_order = order_data.copy()
            
            # ترجمة حالة الطلب
            if 'status' in formatted_order:
                formatted_order['status_display'] = self.translate_order_status(
                    formatted_order['status'], language
                )
            
            # ترجمة نوع الطلب
            if 'order_type' in formatted_order:
                formatted_order['order_type_display'] = self.translate_order_type(
                    formatted_order['order_type'], language
                )
            
            # تنسيق العملة
            if 'currency' in formatted_order:
                formatted_order['currency_display'] = self.translate_currency(
                    formatted_order['currency'], language
                )
            
            # تنسيق التاريخ
            if 'created_at' in formatted_order and isinstance(formatted_order['created_at'], str):
                try:
                    created_date = datetime.fromisoformat(formatted_order['created_at'].replace('Z', '+00:00'))
                    formatted_order['created_at_display'] = self.format_date(
                        created_date, language
                    )
                except:
                    pass
            
            # إضافة اتجاه اللغة
            formatted_order['language_direction'] = self.get_direction(language)
            
            return formatted_order
            
        except Exception as e:
            logger.error(f"خطأ في تنسيق الطلب: {e}")
            return order_data
    
    def translate_invoice_data(self, invoice_data: Dict[str, Any], language: str = 'ar') -> Dict[str, Any]:
        """ترجمة بيانات الفاتورة"""
        try:
            translated_data = invoice_data.copy()
            
            # ترجمة العناوين
            for key in ['title', 'order_number', 'customer_info', 'billing_address', 
                       'shipping_address', 'items', 'subtotal', 'shipping_cost', 
                       'tax_amount', 'total', 'payment_method', 'notes']:
                if key in invoice_data:
                    translated_key = f"invoice.{key}"
                    translated_data[f"{key}_display"] = self.get_translation(
                        translated_key, language, key
                    )
            
            # ترجمة العناوين في العناصر
            if 'items' in translated_data and isinstance(translated_data['items'], list):
                for item in translated_data['items']:
                    if 'name' in item:
                        # يمكن إضافة ترجمة أسماء المنتجات هنا
                        pass
            
            return translated_data
            
        except Exception as e:
            logger.error(f"خطأ في ترجمة الفاتورة: {e}")
            return invoice_data
    
    def get_supported_languages(self) -> List[Dict[str, str]]:
        """الحصول على اللغات المدعومة"""
        return [
            {'code': 'ar', 'name': 'العربية', 'native_name': 'العربية', 'direction': 'rtl'},
            {'code': 'en', 'name': 'English', 'native_name': 'English', 'direction': 'ltr'}
        ]
    
    def detect_language_from_request(self, headers: Dict[str, str]) -> str:
        """كشف اللغة من طلب HTTP"""
        # محاولة الحصول على اللغة من Header
        accept_language = headers.get('Accept-Language', '')
        
        if 'ar' in accept_language.lower():
            return 'ar'
        elif 'en' in accept_language.lower():
            return 'en'
        
        # اللغة الافتراضية
        return 'ar'
    
    def create_multilingual_context(self, language: str = 'ar', region: str = '') -> TranslationContext:
        """إنشاء سياق متعدد اللغات"""
        return TranslationContext(
            language=language,
            region=region,
            currency=self.get_default_currency_for_language(language),
            date_format=self.formats.get(language, {}).get('date', '%Y-%m-%d'),
            number_format=language
        )
    
    def get_default_currency_for_language(self, language: str) -> str:
        """الحصول على العملة الافتراضية للغة"""
        currency_mapping = {
            'ar': 'SAR',  # الريال السعودي للعربية
            'en': 'USD'   # الدولار الأمريكي للإنجليزية
        }
        return currency_mapping.get(language, 'USD')

# إنشاء مثيل عام للمعالج
language_processor = LanguageProcessor()