"""
مولد الفواتير متعددة اللغات - Multi-language Invoice Generator
نظام متقدم لإنشاء وطباعة الفواتير للغات والعملات المختلفة
"""

import os
import json
from datetime import datetime
from typing import Dict, List, Any, Optional
import logging
from decimal import Decimal
from jinja2 import Template, Environment, FileSystemLoader
from weasyprint import HTML, CSS
from io import BytesIO
import base64

from .multilang_processor import language_processor

logger = logging.getLogger(__name__)

class InvoiceGenerator:
    """مولد الفواتير متعددة اللغات"""
    
    def __init__(self):
        self.templates_dir = os.path.join(os.path.dirname(__file__), 'templates')
        self.output_dir = os.path.join(os.path.dirname(__file__), '..', '..', 'static', 'invoices')
        
        # إنشاء مجلد الإخراج إذا لم يكن موجوداً
        os.makedirs(self.output_dir, exist_ok=True)
        
        # إعداد محرك القوالب
        self.env = Environment(
            loader=FileSystemLoader(self.templates_dir),
            autoescape=True
        )
        
        # نماذج الفواتير للغات المختلفة
        self.invoice_templates = {
            'ar': {
                'base': 'invoice_ar.html',
                'header': 'invoice_header_ar.html',
                'items': 'invoice_items_ar.html',
                'footer': 'invoice_footer_ar.html'
            },
            'en': {
                'base': 'invoice_en.html',
                'header': 'invoice_header_en.html', 
                'items': 'invoice_items_en.html',
                'footer': 'invoice_footer_en.html'
            }
        }
    
    def generate_invoice(self, invoice_data: Dict[str, Any], language: str = 'ar', 
                        format_type: str = 'pdf') -> str:
        """إنشاء فاتورة جديدة"""
        try:
            # تحضير البيانات
            prepared_data = self._prepare_invoice_data(invoice_data, language)
            
            # إنشاء المحتوى
            if format_type == 'pdf':
                return self._generate_pdf_invoice(prepared_data, language)
            else:
                return self._generate_html_invoice(prepared_data, language)
                
        except Exception as e:
            logger.error(f"خطأ في إنشاء الفاتورة: {e}")
            raise
    
    def _prepare_invoice_data(self, data: Dict[str, Any], language: str) -> Dict[str, Any]:
        """تحضير بيانات الفاتورة"""
        try:
            # إنشاء سياق الترجمة
            context = language_processor.create_multilingual_context(language)
            
            # تحضير البيانات الأساسية
            prepared_data = {
                'language': language,
                'direction': language_processor.get_direction(language),
                'generated_at': datetime.now(),
                'company_info': {
                    'name_ar': 'شركة سيليا للأزياء والتصميم',
                    'name_en': 'CELIA FASHION DESIGN',
                    'name': data.get('company_name', 'CELIA FASHION DESIGN'),
                    'logo': data.get('company_logo', '/static/images/logo.png'),
                    'address_ar': 'الرياض، المملكة العربية السعودية',
                    'address_en': 'Riyadh, Saudi Arabia',
                    'phone': '+9661126212452',
                    'email': 'sayedelazameydesign@gmail.com',
                    'tax_number': '123456789012345',
                    'vat_number': '300123456700003'
                }
            }
            
            # دمج بيانات الفاتورة
            prepared_data.update(data)
            
            # ترجمة النصوص
            translated_labels = self._get_translated_labels(language)
            prepared_data['labels'] = translated_labels
            
            # تنسيق الأرقام والتواريخ
            prepared_data = self._format_data_for_language(prepared_data, language)
            
            # حساب الملخصات
            prepared_data = self._calculate_summaries(prepared_data, language)
            
            return prepared_data
            
        except Exception as e:
            logger.error(f"خطأ في تحضير بيانات الفاتورة: {e}")
            return data
    
    def _get_translated_labels(self, language: str) -> Dict[str, str]:
        """الحصول على التسميات المترجمة"""
        return {
            'invoice_title': language_processor.get_translation('invoice.title', language),
            'order_number': language_processor.get_translation('invoice.order_number', language),
            'invoice_date': language_processor.get_translation('invoice.date', language),
            'customer_info': language_processor.get_translation('invoice.customer_info', language),
            'billing_address': language_processor.get_translation('invoice.billing_address', language),
            'shipping_address': language_processor.get_translation('invoice.shipping_address', language),
            'items': language_processor.get_translation('invoice.items', language),
            'description': 'الوصف' if language == 'ar' else 'Description',
            'quantity': 'الكمية' if language == 'ar' else 'Quantity',
            'unit_price': 'السعر للوحدة' if language == 'ar' else 'Unit Price',
            'total': 'الإجمالي' if language == 'ar' else 'Total',
            'subtotal': language_processor.get_translation('invoice.subtotal', language),
            'shipping_cost': language_processor.get_translation('invoice.shipping_cost', language),
            'tax_amount': language_processor.get_translation('invoice.tax_amount', language),
            'grand_total': language_processor.get_translation('invoice.total', language),
            'payment_method': language_processor.get_translation('invoice.payment_method', language),
            'notes': language_processor.get_translation('invoice.notes', language),
            'thank_you': 'شكراً لتعاملكم معنا' if language == 'ar' else 'Thank you for your business',
            'terms_ar': 'هذه الفاتورة قابلة للسداد خلال 30 يوم من تاريخ الإصدار',
            'terms_en': 'This invoice is payable within 30 days of issue date'
        }
    
    def _format_data_for_language(self, data: Dict[str, Any], language: str) -> Dict[str, Any]:
        """تنسيق البيانات حسب اللغة"""
        try:
            formatted_data = data.copy()
            
            # تنسيق التاريخ
            if 'order_date' in data and isinstance(data['order_date'], datetime):
                formatted_data['order_date_display'] = language_processor.format_date(
                    data['order_date'], language
                )
            
            if 'generated_at' in data:
                formatted_data['generated_at_display'] = language_processor.format_date(
                    data['generated_at'], language, include_time=True
                )
            
            # تنسيق المبالغ
            if 'currency' in data:
                currency = data['currency']
                
                # تنسيق المجموع الفرعي
                if 'subtotal' in data:
                    formatted_data['subtotal_display'] = language_processor.format_currency(
                        data['subtotal'], currency, language
                    )
                
                # تنسيق تكلفة الشحن
                if 'shipping_cost' in data:
                    formatted_data['shipping_cost_display'] = language_processor.format_currency(
                        data['shipping_cost'], currency, language
                    )
                
                # تنسيق الضريبة
                if 'tax_amount' in data:
                    formatted_data['tax_amount_display'] = language_processor.format_currency(
                        data['tax_amount'], currency, language
                    )
                
                # تنسيق الإجمالي
                if 'total_amount' in data:
                    formatted_data['total_amount_display'] = language_processor.format_currency(
                        data['total_amount'], currency, language
                    )
                
                # تنسيق عناصر الفاتورة
                if 'items' in data and isinstance(data['items'], list):
                    formatted_items = []
                    for item in data['items']:
                        formatted_item = item.copy()
                        
                        # تنسيق أسعار العناصر
                        if 'unit_price' in item:
                            formatted_item['unit_price_display'] = language_processor.format_currency(
                                item['unit_price'], currency, language
                            )
                        
                        if 'total_price' in item:
                            formatted_item['total_price_display'] = language_processor.format_currency(
                                item['total_price'], currency, language
                            )
                        
                        formatted_items.append(formatted_item)
                    
                    formatted_data['items'] = formatted_items
            
            return formatted_data
            
        except Exception as e:
            logger.error(f"خطأ في تنسيق البيانات: {e}")
            return data
    
    def _calculate_summaries(self, data: Dict[str, Any], language: str) -> Dict[str, Any]:
        """حساب الملخصات"""
        try:
            calculated_data = data.copy()
            
            if 'items' in data and isinstance(data['items'], list):
                # حساب المجموع الفرعي
                subtotal = sum(item.get('total_price', 0) for item in data['items'])
                calculated_data['calculated_subtotal'] = subtotal
                
                # إضافة الضرائب والشحن
                shipping_cost = data.get('shipping_cost', 0)
                tax_rate = data.get('tax_rate', 0.15)  # افتراض 15%
                tax_amount = subtotal * tax_rate
                
                calculated_data['calculated_tax_amount'] = tax_amount
                calculated_data['total_amount'] = subtotal + shipping_cost + tax_amount
            
            return calculated_data
            
        except Exception as e:
            logger.error(f"خطأ في حساب الملخصات: {e}")
            return data
    
    def _generate_html_invoice(self, data: Dict[str, Any], language: str) -> str:
        """إنشاء فاتورة HTML"""
        try:
            # استخدام قالب HTML
            template_name = self.invoice_templates.get(language, {}).get('base', 'invoice_en.html')
            
            try:
                template = self.env.get_template(template_name)
                html_content = template.render(**data)
            except:
                # استخدام قالب افتراضي إذا لم يوجد القالب المحدد
                html_content = self._generate_simple_html_invoice(data, language)
            
            # حفظ الملف
            filename = f"invoice_{data.get('order_number', 'unknown')}_{language}.html"
            filepath = os.path.join(self.output_dir, filename)
            
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(html_content)
            
            logger.info(f"تم إنشاء فاتورة HTML: {filename}")
            return filepath
            
        except Exception as e:
            logger.error(f"خطأ في إنشاء فاتورة HTML: {e}")
            raise
    
    def _generate_simple_html_invoice(self, data: Dict[str, Any], language: str) -> str:
        """إنشاء فاتورة HTML بسيطة"""
        try:
            # تحديد اتجاه الصفحة
            direction = language_processor.get_direction(language)
            text_align = 'right' if direction == 'rtl' else 'left'
            
            # إنشاء HTML بسيط
            html = f"""
            <!DOCTYPE html>
            <html lang="{language}" dir="{direction}">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>{data.get('labels', {}).get('invoice_title', 'Invoice')}</title>
                <style>
                    body {{
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        margin: 0;
                        padding: 20px;
                        background-color: #f5f5f5;
                        direction: {direction};
                        text-align: {text_align};
                    }}
                    .invoice-container {{
                        max-width: 800px;
                        margin: 0 auto;
                        background: white;
                        padding: 40px;
                        border-radius: 10px;
                        box-shadow: 0 0 20px rgba(0,0,0,0.1);
                    }}
                    .header {{
                        text-align: center;
                        border-bottom: 2px solid #333;
                        padding-bottom: 20px;
                        margin-bottom: 30px;
                    }}
                    .company-name {{
                        font-size: 28px;
                        font-weight: bold;
                        color: #333;
                        margin-bottom: 10px;
                    }}
                    .invoice-details {{
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 30px;
                        margin-bottom: 30px;
                    }}
                    .section {{
                        background: #f9f9f9;
                        padding: 15px;
                        border-radius: 5px;
                    }}
                    .section-title {{
                        font-weight: bold;
                        margin-bottom: 10px;
                        color: #333;
                    }}
                    .items-table {{
                        width: 100%;
                        border-collapse: collapse;
                        margin: 20px 0;
                    }}
                    .items-table th, .items-table td {{
                        border: 1px solid #ddd;
                        padding: 12px;
                        text-align: {text_align};
                    }}
                    .items-table th {{
                        background-color: #f2f2f2;
                        font-weight: bold;
                    }}
                    .summary {{
                        float: {('left' if direction == 'rtl' else 'right')};
                        margin-top: 20px;
                    }}
                    .summary table {{
                        border-collapse: collapse;
                    }}
                    .summary td {{
                        padding: 8px 15px;
                        border-bottom: 1px solid #ddd;
                    }}
                    .total-row {{
                        font-weight: bold;
                        font-size: 18px;
                        background-color: #f2f2f2;
                    }}
                    .footer {{
                        margin-top: 40px;
                        text-align: center;
                        padding-top: 20px;
                        border-top: 1px solid #ddd;
                        color: #666;
                    }}
                </style>
            </head>
            <body>
                <div class="invoice-container">
                    <div class="header">
                        <div class="company-name">{data.get('company_info', {}).get('name', 'CELIA FASHION')}</div>
                        <div>{data.get('labels', {}).get('invoice_title', 'INVOICE')}</div>
                    </div>
                    
                    <div class="invoice-details">
                        <div class="section">
                            <div class="section-title">{data.get('labels', {}).get('order_number', 'Order Number')}</div>
                            <div>{data.get('order_number', '')}</div>
                        </div>
                        <div class="section">
                            <div class="section-title">{data.get('labels', {}).get('invoice_date', 'Date')}</div>
                            <div>{data.get('generated_at_display', '')}</div>
                        </div>
                    </div>
                    
                    <div class="section">
                        <div class="section-title">{data.get('labels', {}).get('customer_info', 'Customer Information')}</div>
                        <div>{data.get('customer', {}).get('name', '')}</div>
                        <div>{data.get('customer', {}).get('email', '')}</div>
                        <div>{data.get('customer', {}).get('phone', '')}</div>
                    </div>
                    
                    <table class="items-table">
                        <thead>
                            <tr>
                                <th>{data.get('labels', {}).get('description', 'Description')}</th>
                                <th>{data.get('labels', {}).get('quantity', 'Quantity')}</th>
                                <th>{data.get('labels', {}).get('unit_price', 'Unit Price')}</th>
                                <th>{data.get('labels', {}).get('total', 'Total')}</th>
                            </tr>
                        </thead>
                        <tbody>
            """
            
            # إضافة العناصر
            if 'items' in data:
                for item in data['items']:
                    html += f"""
                            <tr>
                                <td>{item.get('name', '')}</td>
                                <td>{item.get('quantity', 0)}</td>
                                <td>{item.get('unit_price_display', item.get('unit_price', 0))}</td>
                                <td>{item.get('total_price_display', item.get('total_price', 0))}</td>
                            </tr>
                    """
            
            # إضافة الملخص
            html += f"""
                        </tbody>
                    </table>
                    
                    <div class="summary">
                        <table>
                            <tr>
                                <td>{data.get('labels', {}).get('subtotal', 'Subtotal')}:</td>
                                <td>{data.get('subtotal_display', data.get('subtotal', 0))}</td>
                            </tr>
                            <tr>
                                <td>{data.get('labels', {}).get('shipping_cost', 'Shipping')}:</td>
                                <td>{data.get('shipping_cost_display', data.get('shipping_cost', 0))}</td>
                            </tr>
                            <tr>
                                <td>{data.get('labels', {}).get('tax_amount', 'Tax')}:</td>
                                <td>{data.get('tax_amount_display', data.get('tax_amount', 0))}</td>
                            </tr>
                            <tr class="total-row">
                                <td>{data.get('labels', {}).get('grand_total', 'Total')}:</td>
                                <td>{data.get('total_amount_display', data.get('total_amount', 0))}</td>
                            </tr>
                        </table>
                    </div>
                    
                    <div class="footer">
                        <p>{data.get('labels', {}).get('thank_you', 'Thank you for your business')}</p>
                        <p>{data.get('company_info', {}).get('email', '')} | {data.get('company_info', {}).get('phone', '')}</p>
                    </div>
                </div>
            </body>
            </html>
            """
            
            return html
            
        except Exception as e:
            logger.error(f"خطأ في إنشاء HTML بسيط: {e}")
            raise
    
    def _generate_pdf_invoice(self, data: Dict[str, Any], language: str) -> str:
        """إنشاء فاتورة PDF"""
        try:
            # أولاً إنشاء HTML
            html_file_path = self._generate_html_invoice(data, language)
            
            # قراءة محتوى HTML
            with open(html_file_path, 'r', encoding='utf-8') as f:
                html_content = f.read()
            
            # إنشاء PDF
            pdf_filename = f"invoice_{data.get('order_number', 'unknown')}_{language}.pdf"
            pdf_filepath = os.path.join(self.output_dir, pdf_filename)
            
            # إنشاء HTML object
            html_doc = HTML(string=html_content, base_url='.')
            
            # إنشاء PDF
            html_doc.write_pdf(pdf_filepath)
            
            logger.info(f"تم إنشاء فاتورة PDF: {pdf_filename}")
            return pdf_filepath
            
        except Exception as e:
            logger.error(f"خطأ في إنشاء فاتورة PDF: {e}")
            raise
    
    def generate_bulk_invoices(self, orders_data: List[Dict[str, Any]], 
                              language: str = 'ar') -> List[str]:
        """إنشاء فواتير متعددة"""
        generated_files = []
        
        try:
            for order_data in orders_data:
                file_path = self.generate_invoice(order_data, language)
                generated_files.append(file_path)
            
            logger.info(f"تم إنشاء {len(generated_files)} فاتورة")
            return generated_files
            
        except Exception as e:
            logger.error(f"خطأ في إنشاء الفواتير المتعددة: {e}")
            return generated_files
    
    def create_invoice_archive(self, orders_data: List[Dict[str, Any]], 
                              language: str = 'ar', format_type: str = 'pdf') -> str:
        """إنشاء أرشيف الفواتير"""
        try:
            import zipfile
            import tempfile
            
            # إنشاء ملف مؤقت للأرشيف
            temp_dir = tempfile.mkdtemp()
            archive_path = os.path.join(temp_dir, f"invoices_archive_{datetime.now().strftime('%Y%m%d_%H%M%S')}.zip")
            
            with zipfile.ZipFile(archive_path, 'w') as zipf:
                for i, order_data in enumerate(orders_data):
                    try:
                        file_path = self.generate_invoice(order_data, language, format_type)
                        archive_name = f"invoice_{order_data.get('order_number', f'order_{i+1}')}_{language}.{format_type}"
                        zipf.write(file_path, archive_name)
                    except Exception as e:
                        logger.error(f"خطأ في إضافة فاتورة للأرشيف: {e}")
                        continue
            
            logger.info(f"تم إنشاء أرشيف الفواتير: {archive_path}")
            return archive_path
            
        except Exception as e:
            logger.error(f"خطأ في إنشاء أرشيف الفواتير: {e}")
            raise
    
    def get_invoice_url(self, file_path: str) -> str:
        """الحصول على رابط التحميل للفاتورة"""
        # تحويل المسار إلى رابط HTTP
        relative_path = os.path.relpath(file_path, os.path.join(os.path.dirname(__file__), '..', '..'))
        return f"/static/{relative_path.replace(os.sep, '/')}"

# إنشاء مثيل عام للمولد
invoice_generator = InvoiceGenerator()