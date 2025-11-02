"""
خدمة التقارير المتقدمة - Advanced Report Service
نظام متكامل لتوليد تقارير مبيعات شاملة حسب المنطقة واللغة والمعاملات
"""

import os
import json
import pandas as pd
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func, desc, text
from dataclasses import dataclass
import logging
from jinja2 import Template
import io
import base64

from ..models import (
    Order, OrderItem, User, WholesaleCustomer, 
    Currency, Product, Category, ShippingCompany
)
from ..utils.multilang_processor import language_processor
from ..utils.invoice_generator import invoice_generator

logger = logging.getLogger(__name__)

@dataclass
class ReportConfig:
    """إعدادات التقرير"""
    report_type: str  # sales, orders, customers, products, regions
    language: str = 'ar'
    date_from: Optional[datetime] = None
    date_to: Optional[datetime] = None
    region_filter: Optional[str] = None
    currency_filter: Optional[str] = None
    order_type_filter: Optional[str] = None
    include_details: bool = True
    format_type: str = 'pdf'  # pdf, excel, csv, json

@dataclass
class ReportData:
    """بيانات التقرير"""
    title: str
    subtitle: str
    generated_at: datetime
    period: str
    data: Dict[str, Any]
    summary: Dict[str, Any]
    charts: List[Dict[str, Any]] = None
    tables: List[Dict[str, Any]] = None

class AdvancedReportService:
    """خدمة التقارير المتقدمة"""
    
    def __init__(self, db: Session):
        self.db = db
        self.output_dir = os.path.join(os.path.dirname(__file__), '..', '..', 'static', 'reports')
        os.makedirs(self.output_dir, exist_ok=True)
    
    async def generate_comprehensive_report(self, config: ReportConfig) -> str:
        """إنشاء تقرير شامل"""
        try:
            logger.info(f"بدء إنشاء تقرير {config.report_type}")
            
            # إنشاء بيانات التقرير
            report_data = await self._build_report_data(config)
            
            # إنشاء محتوى التقرير
            if config.format_type == 'pdf':
                return await self._generate_pdf_report(report_data, config)
            elif config.format_type == 'excel':
                return await self._generate_excel_report(report_data, config)
            elif config.format_type == 'csv':
                return await self._generate_csv_report(report_data, config)
            else:
                return await self._generate_json_report(report_data, config)
                
        except Exception as e:
            logger.error(f"خطأ في إنشاء التقرير: {e}")
            raise
    
    async def _build_report_data(self, config: ReportConfig) -> ReportData:
        """بناء بيانات التقرير"""
        try:
            # تحديد الفترة الزمنية
            date_from = config.date_from or (datetime.utcnow() - timedelta(days=30))
            date_to = config.date_to or datetime.utcnow()
            
            # بناء العنوان والوصف
            report_info = self._get_report_info(config.report_type, config.language)
            
            # جمع البيانات الأساسية
            if config.report_type == 'sales':
                data = await self._build_sales_report_data(config, date_from, date_to)
            elif config.report_type == 'orders':
                data = await self._build_orders_report_data(config, date_from, date_to)
            elif config.report_type == 'customers':
                data = await self._build_customers_report_data(config, date_from, date_to)
            elif config.report_type == 'products':
                data = await self._build_products_report_data(config, date_from, date_to)
            elif config.report_type == 'regions':
                data = await self._build_regions_report_data(config, date_from, date_to)
            else:
                raise ValueError(f"نوع تقرير غير مدعوم: {config.report_type}")
            
            # إنشاء الملخص
            summary = self._create_summary(data, config)
            
            # إنشاء الرسوم البيانية
            charts = self._create_charts(data, config)
            
            # إنشاء الجداول
            tables = self._create_tables(data, config)
            
            return ReportData(
                title=report_info['title'],
                subtitle=report_info['subtitle'],
                generated_at=datetime.utcnow(),
                period=f"{date_from.strftime('%Y-%m-%d')} إلى {date_to.strftime('%Y-%m-%d')}",
                data=data,
                summary=summary,
                charts=charts,
                tables=tables
            )
            
        except Exception as e:
            logger.error(f"خطأ في بناء بيانات التقرير: {e}")
            raise
    
    async def _build_sales_report_data(self, config: ReportConfig, date_from: datetime, date_to: datetime) -> Dict[str, Any]:
        """بناء بيانات تقرير المبيعات"""
        try:
            # استعلام المبيعات الأساسية
            base_query = self.db.query(Order).filter(
                and_(
                    Order.created_at >= date_from,
                    Order.created_at <= date_to,
                    Order.status != 'cancelled'
                )
            )
            
            # تطبيق الفلاتر
            if config.region_filter:
                base_query = base_query.filter(Order.billing_country == config.region_filter)
            
            if config.currency_filter:
                base_query = base_query.filter(Order.currency == config.currency_filter)
            
            if config.order_type_filter:
                base_query = base_query.filter(Order.order_type == config.order_type_filter)
            
            orders = base_query.all()
            
            # تحليل البيانات
            sales_analysis = {
                'total_orders': len(orders),
                'total_revenue': sum(order.total_amount for order in orders),
                'average_order_value': sum(order.total_amount for order in orders) / len(orders) if orders else 0,
                'currency_breakdown': {},
                'region_breakdown': {},
                'order_type_breakdown': {},
                'daily_sales': [],
                'top_products': [],
                'customer_analysis': {}
            }
            
            # تحليل العملة
            currency_stats = {}
            for order in orders:
                currency = order.currency
                if currency not in currency_stats:
                    currency_stats[currency] = {'count': 0, 'amount': 0}
                currency_stats[currency]['count'] += 1
                currency_stats[currency]['amount'] += order.total_amount
            
            sales_analysis['currency_breakdown'] = currency_stats
            
            # تحليل المنطقة
            region_stats = {}
            for order in orders:
                region = order.billing_country or 'غير محدد'
                if region not in region_stats:
                    region_stats[region] = {'count': 0, 'amount': 0}
                region_stats[region]['count'] += 1
                region_stats[region]['amount'] += order.total_amount
            
            sales_analysis['region_breakdown'] = region_stats
            
            # تحليل نوع الطلب
            order_type_stats = {}
            for order in orders:
                order_type = order.order_type
                if order_type not in order_type_stats:
                    order_type_stats[order_type] = {'count': 0, 'amount': 0}
                order_type_stats[order_type]['count'] += 1
                order_type_stats[order_type]['amount'] += order.total_amount
            
            sales_analysis['order_type_breakdown'] = order_type_stats
            
            # المبيعات اليومية (آخر 30 يوم)
            daily_sales = []
            for i in range(30):
                day = (datetime.utcnow() - timedelta(days=29-i)).date()
                day_start = datetime.combine(day, datetime.min.time())
                day_end = datetime.combine(day, datetime.max.time())
                
                day_orders = base_query.filter(
                    and_(
                        Order.created_at >= day_start,
                        Order.created_at <= day_end
                    )
                ).all()
                
                day_revenue = sum(order.total_amount for order in day_orders)
                daily_sales.append({
                    'date': day.isoformat(),
                    'orders': len(day_orders),
                    'revenue': day_revenue,
                    'formatted_date': day.strftime('%d/%m/%Y')
                })
            
            sales_analysis['daily_sales'] = daily_sales
            
            # أكثر المنتجات مبيعاً
            product_stats = {}
            for order in orders:
                for item in order.items:
                    product_name = item.product_name
                    if product_name not in product_stats:
                        product_stats[product_name] = {
                            'quantity': 0,
                            'revenue': 0,
                            'orders': set()
                        }
                    product_stats[product_name]['quantity'] += item.quantity
                    product_stats[product_name]['revenue'] += item.total_price
                    product_stats[product_name]['orders'].add(order.id)
            
            # تحويل إلى قائمة وترتيب
            top_products = [
                {
                    'name': name,
                    'quantity': stats['quantity'],
                    'revenue': stats['revenue'],
                    'orders_count': len(stats['orders'])
                }
                for name, stats in product_stats.items()
            ]
            top_products.sort(key=lambda x: x['revenue'], reverse=True)
            sales_analysis['top_products'] = top_products[:10]  # أفضل 10 منتجات
            
            return sales_analysis
            
        except Exception as e:
            logger.error(f"خطأ في بناء بيانات المبيعات: {e}")
            raise
    
    async def _build_orders_report_data(self, config: ReportConfig, date_from: datetime, date_to: datetime) -> Dict[str, Any]:
        """بناء بيانات تقرير الطلبات"""
        # منطق مشابه لتقرير المبيعات مع التركيز على الطلبات
        base_query = self.db.query(Order).filter(
            and_(
                Order.created_at >= date_from,
                Order.created_at <= date_to
            )
        )
        
        # تطبيق الفلاتر
        if config.region_filter:
            base_query = base_query.filter(Order.billing_country == config.region_filter)
        if config.currency_filter:
            base_query = base_query.filter(Order.currency == config.currency_filter)
        if config.order_type_filter:
            base_query = base_query.filter(Order.order_type == config.order_type_filter)
        
        orders = base_query.all()
        
        orders_analysis = {
            'total_orders': len(orders),
            'status_breakdown': {},
            'order_type_breakdown': {},
            'region_breakdown': {},
            'daily_orders': [],
            'cancellation_analysis': {}
        }
        
        # تحليل الحالة
        status_stats = {}
        for order in orders:
            status = order.status
            if status not in status_stats:
                status_stats[status] = 0
            status_stats[status] += 1
        
        orders_analysis['status_breakdown'] = status_stats
        
        # منطق إضافي مشابه لـ _build_sales_report_data
        
        return orders_analysis
    
    async def _build_customers_report_data(self, config: ReportConfig, date_from: datetime, date_to: datetime) -> Dict[str, Any]:
        """بناء بيانات تقرير العملاء"""
        # تحليل العملاء والقيمة مدى الحياة
        customers_analysis = {
            'total_customers': 0,
            'new_customers': 0,
            'returning_customers': 0,
            'customer_value_analysis': {},
            'wholesale_customers': {},
            'top_customers': []
        }
        
        # منطق تحليل العملاء
        
        return customers_analysis
    
    async def _build_products_report_data(self, config: ReportConfig, date_from: datetime, date_to: datetime) -> Dict[str, Any]:
        """بناء بيانات تقرير المنتجات"""
        # تحليل المنتجات والمخزون
        products_analysis = {
            'total_products': 0,
            'top_selling': [],
            'category_performance': {},
            'inventory_analysis': {}
        }
        
        # منطق تحليل المنتجات
        
        return products_analysis
    
    async def _build_regions_report_data(self, config: ReportConfig, date_from: datetime, date_to: datetime) -> Dict[str, Any]:
        """بناء بيانات تقرير المناطق"""
        # تحليل الأداء حسب المنطقة
        regions_analysis = {
            'region_performance': {},
            'currency_by_region': {},
            'shipping_analysis': {}
        }
        
        # منطق تحليل المناطق
        
        return regions_analysis
    
    def _get_report_info(self, report_type: str, language: str) -> Dict[str, str]:
        """الحصول على معلومات التقرير"""
        info_mapping = {
            'sales': {
                'ar': {'title': 'تقرير المبيعات الشامل', 'subtitle': 'تحليل مفصل للمبيعات والإيرادات'},
                'en': {'title': 'Comprehensive Sales Report', 'subtitle': 'Detailed sales and revenue analysis'}
            },
            'orders': {
                'ar': {'title': 'تقرير الطلبات', 'subtitle': 'تحليل شامل للطلبات وحالاتها'},
                'en': {'title': 'Orders Report', 'subtitle': 'Comprehensive orders and status analysis'}
            },
            'customers': {
                'ar': {'title': 'تقرير العملاء', 'subtitle': 'تحليل العملاء وقيمتهم'},
                'en': {'title': 'Customers Report', 'subtitle': 'Customer analysis and value assessment'}
            },
            'products': {
                'ar': {'title': 'تقرير المنتجات', 'subtitle': 'تحليل أداء المنتجات والمخزون'},
                'en': {'title': 'Products Report', 'subtitle': 'Product performance and inventory analysis'}
            },
            'regions': {
                'ar': {'title': 'تقرير المناطق', 'subtitle': 'تحليل الأداء حسب المنطقة الجغرافية'},
                'en': {'title': 'Regions Report', 'subtitle': 'Regional performance analysis'}
            }
        }
        
        return info_mapping.get(report_type, {}).get(language, {
            'title': 'تقرير CELIA FASHION',
            'subtitle': 'تقرير شامل للمتجر'
        })
    
    def _create_summary(self, data: Dict[str, Any], config: ReportConfig) -> Dict[str, Any]:
        """إنشاء ملخص التقرير"""
        summary = {
            'key_metrics': [],
            'trends': [],
            'recommendations': []
        }
        
        try:
            if config.report_type == 'sales':
                summary['key_metrics'] = [
                    {
                        'label': 'إجمالي الإيرادات' if config.language == 'ar' else 'Total Revenue',
                        'value': data.get('total_revenue', 0),
                        'format': 'currency'
                    },
                    {
                        'label': 'عدد الطلبات' if config.language == 'ar' else 'Total Orders',
                        'value': data.get('total_orders', 0),
                        'format': 'number'
                    },
                    {
                        'label': 'متوسط قيمة الطلب' if config.language == 'ar' else 'Average Order Value',
                        'value': data.get('average_order_value', 0),
                        'format': 'currency'
                    }
                ]
            
            # إضافة توصيات
            summary['recommendations'] = [
                'يرجى مراجعة المنتجات الأكثر مبيعاً لزيادة المخزون' if config.language == 'ar' else 'Review top-selling products to increase inventory',
                'فحص العملاء الذين لم يطلبوا مؤخراً لإعادة التفاعل' if config.language == 'ar' else 'Review inactive customers for re-engagement'
            ]
            
        except Exception as e:
            logger.error(f"خطأ في إنشاء الملخص: {e}")
        
        return summary
    
    def _create_charts(self, data: Dict[str, Any], config: ReportConfig) -> List[Dict[str, Any]]:
        """إنشاء الرسوم البيانية"""
        charts = []
        
        try:
            if config.report_type == 'sales':
                # رسم بياني للمبيعات اليومية
                if 'daily_sales' in data:
                    charts.append({
                        'type': 'line',
                        'title': 'المبيعات اليومية' if config.language == 'ar' else 'Daily Sales',
                        'data': {
                            'labels': [day['formatted_date'] for day in data['daily_sales']],
                            'datasets': [
                                {
                                    'label': 'الإيرادات' if config.language == 'ar' else 'Revenue',
                                    'data': [day['revenue'] for day in data['daily_sales']],
                                    'borderColor': 'rgb(59, 130, 246)',
                                    'backgroundColor': 'rgba(59, 130, 246, 0.1)'
                                }
                            ]
                        }
                    })
                
                # رسم دائري للمناطق
                if 'region_breakdown' in data:
                    regions = list(data['region_breakdown'].keys())
                    amounts = [data['region_breakdown'][region]['amount'] for region in regions]
                    
                    charts.append({
                        'type': 'doughnut',
                        'title': 'المبيعات حسب المنطقة' if config.language == 'ar' else 'Sales by Region',
                        'data': {
                            'labels': regions,
                            'datasets': [
                                {
                                    'data': amounts,
                                    'backgroundColor': [
                                        'rgb(239, 68, 68)',
                                        'rgb(245, 158, 11)',
                                        'rgb(34, 197, 94)',
                                        'rgb(59, 130, 246)',
                                        'rgb(168, 85, 247)'
                                    ]
                                }
                            ]
                        }
                    })
            
        except Exception as e:
            logger.error(f"خطأ في إنشاء الرسوم البيانية: {e}")
        
        return charts
    
    def _create_tables(self, data: Dict[str, Any], config: ReportConfig) -> List[Dict[str, Any]]:
        """إنشاء جداول التقرير"""
        tables = []
        
        try:
            if config.report_type == 'sales':
                # جدول أكثر المنتجات مبيعاً
                if 'top_products' in data:
                    tables.append({
                        'title': 'أكثر المنتجات مبيعاً' if config.language == 'ar' else 'Top Selling Products',
                        'columns': [
                            'المنتج' if config.language == 'ar' else 'Product',
                            'الكمية' if config.language == 'ar' else 'Quantity',
                            'الإيرادات' if config.language == 'ar' else 'Revenue',
                            'عدد الطلبات' if config.language == 'ar' else 'Orders'
                        ],
                        'rows': [
                            [
                                product['name'],
                                str(product['quantity']),
                                str(product['revenue']),
                                str(product['orders_count'])
                            ]
                            for product in data['top_products']
                        ]
                    })
            
        except Exception as e:
            logger.error(f"خطأ في إنشاء الجداول: {e}")
        
        return tables
    
    async def _generate_pdf_report(self, report_data: ReportData, config: ReportConfig) -> str:
        """إنشاء تقرير PDF"""
        try:
            # إنشاء HTML التقرير
            html_content = self._generate_report_html(report_data, config)
            
            # إنشاء ملف PDF
            filename = f"{config.report_type}_report_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.pdf"
            filepath = os.path.join(self.output_dir, filename)
            
            # استخدام مكتبة لتحويل HTML إلى PDF
            # يمكن استخدام weasyprint أو pdfkit
            from weasyprint import HTML
            
            html_doc = HTML(string=html_content, base_url='.')
            html_doc.write_pdf(filepath)
            
            logger.info(f"تم إنشاء تقرير PDF: {filename}")
            return filepath
            
        except Exception as e:
            logger.error(f"خطأ في إنشاء تقرير PDF: {e}")
            raise
    
    def _generate_report_html(self, report_data: ReportData, config: ReportConfig) -> str:
        """إنشاء محتوى HTML للتقرير"""
        # تحديد اتجاه الصفحة
        direction = language_processor.get_direction(config.language)
        text_align = 'right' if direction == 'rtl' else 'left'
        
        html = f"""
        <!DOCTYPE html>
        <html lang="{config.language}" dir="{direction}">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>{report_data.title}</title>
            <style>
                body {{
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    margin: 0;
                    padding: 20px;
                    direction: {direction};
                    text-align: {text_align};
                    line-height: 1.6;
                }}
                .header {{
                    text-align: center;
                    border-bottom: 3px solid #333;
                    padding-bottom: 20px;
                    margin-bottom: 30px;
                }}
                .company-name {{
                    font-size: 32px;
                    font-weight: bold;
                    color: #333;
                    margin-bottom: 10px;
                }}
                .report-title {{
                    font-size: 24px;
                    font-weight: 600;
                    color: #666;
                    margin-bottom: 10px;
                }}
                .report-period {{
                    font-size: 16px;
                    color: #888;
                }}
                .summary {{
                    background-color: #f8f9fa;
                    padding: 20px;
                    border-radius: 8px;
                    margin-bottom: 30px;
                }}
                .metrics-grid {{
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: 20px;
                    margin-bottom: 30px;
                }}
                .metric-card {{
                    background: white;
                    padding: 20px;
                    border-radius: 8px;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                    text-align: center;
                }}
                .metric-value {{
                    font-size: 28px;
                    font-weight: bold;
                    color: #2563eb;
                    margin-bottom: 5px;
                }}
                .metric-label {{
                    font-size: 14px;
                    color: #666;
                }}
                .chart-container {{
                    margin: 30px 0;
                    page-break-inside: avoid;
                }}
                .table-container {{
                    margin: 30px 0;
                    page-break-inside: avoid;
                }}
                table {{
                    width: 100%;
                    border-collapse: collapse;
                    margin: 20px 0;
                    background: white;
                }}
                th, td {{
                    border: 1px solid #ddd;
                    padding: 12px;
                    text-align: {text_align};
                }}
                th {{
                    background-color: #f2f2f2;
                    font-weight: bold;
                }}
                .footer {{
                    margin-top: 50px;
                    text-align: center;
                    color: #666;
                    font-size: 12px;
                    border-top: 1px solid #ddd;
                    padding-top: 20px;
                }}
                @media print {{
                    body {{ margin: 0; }}
                    .page-break {{ page-break-before: always; }}
                }}
            </style>
        </head>
        <body>
            <div class="header">
                <div class="company-name">CELIA FASHION DESIGN</div>
                <div class="report-title">{report_data.title}</div>
                <div class="report-subtitle">{report_data.subtitle}</div>
                <div class="report-period">{report_data.period}</div>
                <div>تاريخ الإنشاء: {report_data.generated_at.strftime('%d/%m/%Y %H:%M')}</div>
            </div>
        """
        
        # إضافة الملخص
        if report_data.summary.get('key_metrics'):
            html += """
            <div class="summary">
                <h2>الملخص التنفيذي</h2>
                <div class="metrics-grid">
            """
            
            for metric in report_data.summary['key_metrics']:
                formatted_value = self._format_metric_value(metric['value'], metric['format'], config.language)
                html += f"""
                    <div class="metric-card">
                        <div class="metric-value">{formatted_value}</div>
                        <div class="metric-label">{metric['label']}</div>
                    </div>
                """
            
            html += """
                </div>
            </div>
            """
        
        # إضافة الجداول
        for table in report_data.tables or []:
            html += f"""
            <div class="table-container">
                <h2>{table['title']}</h2>
                <table>
                    <thead>
                        <tr>
            """
            
            for column in table['columns']:
                html += f"<th>{column}</th>"
            
            html += """
                        </tr>
                    </thead>
                    <tbody>
            """
            
            for row in table['rows']:
                html += "<tr>"
                for cell in row:
                    html += f"<td>{cell}</td>"
                html += "</tr>"
            
            html += """
                    </tbody>
                </table>
            </div>
            """
        
        # إضافة التوصيات
        if report_data.summary.get('recommendations'):
            html += """
            <div class="recommendations">
                <h2>التوصيات</h2>
                <ul>
            """
            
            for recommendation in report_data.summary['recommendations']:
                html += f"<li>{recommendation}</li>"
            
            html += """
                </ul>
            </div>
            """
        
        # إضافة التذييل
        html += f"""
            <div class="footer">
                <p>تم إنشاء هذا التقرير بواسطة نظام إدارة CELIA FASHION DESIGN</p>
                <p>للاستفسارات: sayedelazameydesign@gmail.com | +9661126212452</p>
                <p>© 2025 CELIA FASHION DESIGN. جميع الحقوق محفوظة.</p>
            </div>
        </body>
        </html>
        """
        
        return html
    
    def _format_metric_value(self, value: Any, format_type: str, language: str) -> str:
        """تنسيق قيمة المقياس"""
        if format_type == 'currency':
            if language == 'ar':
                return f"{value:,.2f} ر.س"
            else:
                return f"${value:,.2f}"
        elif format_type == 'number':
            return f"{value:,.0f}"
        else:
            return str(value)
    
    async def _generate_excel_report(self, report_data: ReportData, config: ReportConfig) -> str:
        """إنشاء تقرير Excel"""
        try:
            # إنشاء ملف Excel
            filename = f"{config.report_type}_report_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.xlsx"
            filepath = os.path.join(self.output_dir, filename)
            
            with pd.ExcelWriter(filepath, engine='openpyxl') as writer:
                # ورقة الملخص
                summary_data = []
                for metric in report_data.summary.get('key_metrics', []):
                    summary_data.append({
                        'المقياس': metric['label'],
                        'القيمة': metric['value']
                    })
                
                summary_df = pd.DataFrame(summary_data)
                summary_df.to_excel(writer, sheet_name='الملخص', index=False)
                
                # أوراق إضافية حسب البيانات المتاحة
                if 'top_products' in report_data.data:
                    products_df = pd.DataFrame(report_data.data['top_products'])
                    products_df.to_excel(writer, sheet_name='أفضل المنتجات', index=False)
            
            logger.info(f"تم إنشاء تقرير Excel: {filename}")
            return filepath
            
        except Exception as e:
            logger.error(f"خطأ في إنشاء تقرير Excel: {e}")
            raise
    
    async def _generate_csv_report(self, report_data: ReportData, config: ReportConfig) -> str:
        """إنشاء تقرير CSV"""
        try:
            filename = f"{config.report_type}_report_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.csv"
            filepath = os.path.join(self.output_dir, filename)
            
            # تحويل البيانات إلى DataFrame
            data_for_export = []
            
            if 'top_products' in report_data.data:
                data_for_export = report_data.data['top_products']
            
            if data_for_export:
                df = pd.DataFrame(data_for_export)
                df.to_csv(filepath, index=False, encoding='utf-8-sig')
            
            logger.info(f"تم إنشاء تقرير CSV: {filename}")
            return filepath
            
        except Exception as e:
            logger.error(f"خطأ في إنشاء تقرير CSV: {e}")
            raise
    
    async def _generate_json_report(self, report_data: ReportData, config: ReportConfig) -> str:
        """إنشاء تقرير JSON"""
        try:
            filename = f"{config.report_type}_report_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.json"
            filepath = os.path.join(self.output_dir, filename)
            
            # تحويل البيانات إلى قابل للتسلسل
            report_dict = {
                'title': report_data.title,
                'subtitle': report_data.subtitle,
                'generated_at': report_data.generated_at.isoformat(),
                'period': report_data.period,
                'summary': report_data.summary,
                'data': report_data.data
            }
            
            with open(filepath, 'w', encoding='utf-8') as f:
                json.dump(report_dict, f, ensure_ascii=False, indent=2, default=str)
            
            logger.info(f"تم إنشاء تقرير JSON: {filename}")
            return filepath
            
        except Exception as e:
            logger.error(f"خطأ في إنشاء تقرير JSON: {e}")
            raise
    
    def get_report_url(self, file_path: str) -> str:
        """الحصول على رابط التحميل"""
        relative_path = os.path.relpath(file_path, os.path.join(os.path.dirname(__file__), '..', '..'))
        return f"/static/{relative_path.replace(os.sep, '/')}"

# إنشاء مثيل عام للخدمة
report_service = None

def get_report_service(db: Session) -> AdvancedReportService:
    """إنشاء مثيل خدمة التقارير"""
    global report_service
    if not report_service:
        report_service = AdvancedReportService(db)
    return report_service