"""
نظام إنتاج التقارير المتقدم
يدعم التقارير المجدولة والتصدير بصيغ متعددة
"""

import os
import json
import csv
import logging
from io import BytesIO, StringIO
from datetime import datetime, timedelta, date
from typing import Dict, Any, List, Optional, Union
from decimal import Decimal
import asyncio
from dataclasses import dataclass
from enum import Enum
import uuid

from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_, desc, text
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas
from reportlab.lib.enums import TA_RIGHT, TA_CENTER
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.chart import LineChart, BarChart, PieChart, Reference
from openpyxl.chart.axis import DateAxis

from ..models import User, Product, Order, OrderItem, Article, Review, Category
from .admin_analytics import (
    get_dashboard_stats, get_revenue_by_period, get_top_selling_products
)

logger = logging.getLogger(__name__)

class ReportType(Enum):
    """أنواع التقارير"""
    SALES = "sales"
    PRODUCTS = "products"
    USERS = "users"
    ORDERS = "orders"
    ARTICLES = "articles"
    REVENUE = "revenue"
    PERFORMANCE = "performance"
    COMPREHENSIVE = "comprehensive"

class ReportFormat(Enum):
    """تنسيقات التقارير"""
    PDF = "pdf"
    EXCEL = "excel"
    CSV = "csv"
    JSON = "json"

class ScheduleFrequency(Enum):
    """تكرار الجدولة"""
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"
    QUARTERLY = "quarterly"
    YEARLY = "yearly"

@dataclass
class ReportTemplate:
    """قالب التقرير"""
    name: str
    type: ReportType
    description: str
    sections: List[str]
    required_permissions: List[str]
    default_format: ReportFormat
    data_source: str

@dataclass
class ReportRequest:
    """طلب تقرير"""
    id: str
    template: ReportTemplate
    format: ReportFormat
    date_range: Dict[str, Any]
    filters: Dict[str, Any]
    custom_sections: List[str]
    created_by: int
    scheduled: Optional[ScheduleFrequency] = None
    email_recipients: List[str] = None

@dataclass
class GeneratedReport:
    """تقرير تم إنتاجه"""
    id: str
    request_id: str
    file_path: str
    format: ReportFormat
    file_size: int
    generated_at: datetime
    status: str
    download_count: int = 0
    expires_at: Optional[datetime] = None

class ReportGenerator:
    """مولد التقارير الرئيسي"""
    
    def __init__(self, db_session: Session):
        self.db = db_session
        self.reports_dir = "/tmp/celia_reports"
        self.ensure_reports_directory()
        
        # قوالب التقارير المتاحة
        self.templates = self._initialize_templates()
    
    def ensure_reports_directory(self):
        """إنشاء مجلد التقارير"""
        if not os.path.exists(self.reports_dir):
            os.makedirs(self.reports_dir, exist_ok=True)
    
    def _initialize_templates(self) -> Dict[str, ReportTemplate]:
        """تهيئة قوالب التقارير"""
        return {
            "daily_sales": ReportTemplate(
                name="تقرير المبيعات اليومي",
                type=ReportType.SALES,
                description="تقرير شامل للمبيعات اليومية مع التوزيع حسب المنتج والحالة",
                sections=["summary", "daily_breakdown", "top_products", "status_distribution"],
                required_permissions=["admin"],
                default_format=ReportFormat.PDF,
                data_source="orders"
            ),
            "product_performance": ReportTemplate(
                name="تقرير أداء المنتجات",
                type=ReportType.PRODUCTS,
                description="تحليل شامل لأداء المنتجات والمخزون",
                sections=["overview", "top_sellers", "inventory_status", "category_analysis"],
                required_permissions=["admin"],
                default_format=ReportFormat.EXCEL,
                data_source="products"
            ),
            "user_analytics": ReportTemplate(
                name="تقرير تحليلات المستخدمين",
                type=ReportType.USERS,
                description="تحليل مفصل لقاعدة المستخدمين والسلوك",
                sections=["user_demographics", "acquisition", "retention", "segmentation"],
                required_permissions=["admin"],
                default_format=ReportFormat.PDF,
                data_source="users"
            ),
            "monthly_revenue": ReportTemplate(
                name="تقرير الإيرادات الشهرية",
                type=ReportType.REVENUE,
                description="تحليل الإيرادات والنمو المالي",
                sections=["revenue_summary", "growth_trends", "forecasting", "profitability"],
                required_permissions=["admin"],
                default_format=ReportFormat.EXCEL,
                data_source="orders"
            ),
            "comprehensive": ReportTemplate(
                name="التقرير الشامل",
                type=ReportType.COMPREHENSIVE,
                description="تقرير شامل يغطي جميع جوانب العمل",
                sections=["executive_summary", "sales_analysis", "user_insights", "product_performance", "recommendations"],
                required_permissions=["admin"],
                default_format=ReportFormat.PDF,
                data_source="all"
            )
        }
    
    async def generate_report(self, request: ReportRequest) -> GeneratedReport:
        """إنتاج تقرير جديد"""
        try:
            logger.info(f"بدء إنتاج التقرير: {request.template.name}")
            
            # جلب البيانات
            data = await self._collect_data(request)
            
            # إنشاء التقرير
            file_path = await self._generate_report_file(request, data)
            
            # حفظ معلومات التقرير
            report = GeneratedReport(
                id=str(uuid.uuid4()),
                request_id=request.id,
                file_path=file_path,
                format=request.format,
                file_size=os.path.getsize(file_path),
                generated_at=datetime.utcnow(),
                status="completed",
                expires_at=datetime.utcnow() + timedelta(days=30)
            )
            
            logger.info(f"تم إنتاج التقرير بنجاح: {report.id}")
            return report
            
        except Exception as e:
            logger.error(f"خطأ في إنتاج التقرير: {str(e)}")
            raise
    
    async def _collect_data(self, request: ReportRequest) -> Dict[str, Any]:
        """جمع البيانات للتقرير"""
        try:
            template = request.template
            date_range = self._parse_date_range(request.date_range)
            
            if template.type == ReportType.SALES:
                return await self._collect_sales_data(date_range, request.filters)
            elif template.type == ReportType.PRODUCTS:
                return await self._collect_product_data(date_range, request.filters)
            elif template.type == ReportType.USERS:
                return await self._collect_user_data(date_range, request.filters)
            elif template.type == ReportType.REVENUE:
                return await self._collect_revenue_data(date_range, request.filters)
            elif template.type == ReportType.COMPREHENSIVE:
                return await self._collect_comprehensive_data(date_range, request.filters)
            else:
                return await self._collect_default_data(date_range, request.filters)
                
        except Exception as e:
            logger.error(f"خطأ في جمع البيانات: {str(e)}")
            return {}
    
    def _parse_date_range(self, date_range: Dict[str, Any]) -> Dict[str, datetime]:
        """تحويل النطاق الزمني إلى تواريخ"""
        try:
            if "start" in date_range and "end" in date_range:
                return {
                    "start": datetime.fromisoformat(date_range["start"]),
                    "end": datetime.fromisoformat(date_range["end"])
                }
            else:
                # استخدام نطاقات افتراضية
                default_days = date_range.get("days", 30)
                end_date = datetime.utcnow()
                start_date = end_date - timedelta(days=default_days)
                
                return {
                    "start": start_date,
                    "end": end_date
                }
        except Exception as e:
            logger.error(f"خطأ في تحليل النطاق الزمني: {str(e)}")
            # نطاقات افتراضية
            end_date = datetime.utcnow()
            start_date = end_date - timedelta(days=30)
            return {"start": start_date, "end": end_date}
    
    async def _collect_sales_data(self, date_range: Dict[str, datetime], filters: Dict[str, Any]) -> Dict[str, Any]:
        """جمع بيانات المبيعات"""
        try:
            start_date = date_range["start"]
            end_date = date_range["end"]
            
            # ملخص المبيعات
            total_revenue = self.db.query(func.sum(Order.total_amount)).filter(
                Order.created_at >= start_date,
                Order.created_at <= end_date,
                Order.status != 'cancelled'
            ).scalar() or 0.0
            
            total_orders = self.db.query(func.count(Order.id)).filter(
                Order.created_at >= start_date,
                Order.created_at <= end_date
            ).scalar() or 0
            
            # التوزيع حسب الحالة
            status_distribution = self.db.query(
                Order.status,
                func.count(Order.id).label('count'),
                func.sum(Order.total_amount).label('total')
            ).filter(
                Order.created_at >= start_date,
                Order.created_at <= end_date
            ).group_by(Order.status).all()
            
            # أفضل المنتجات مبيعاً
            top_products = self.db.query(
                Product.name,
                func.sum(OrderItem.quantity).label('total_sold'),
                func.sum(OrderItem.total_price).label('total_revenue')
            ).join(
                OrderItem, Product.id == OrderItem.product_id
            ).join(
                Order, OrderItem.order_id == Order.id
            ).filter(
                Order.created_at >= start_date,
                Order.created_at <= end_date,
                Order.status != 'cancelled'
            ).group_by(
                Product.id, Product.name
            ).order_by(desc('total_sold')).limit(20).all()
            
            # الاتجاهات اليومية
            daily_trends = self.db.query(
                func.date(Order.created_at).label('date'),
                func.sum(Order.total_amount).label('revenue'),
                func.count(Order.id).label('orders')
            ).filter(
                Order.created_at >= start_date,
                Order.created_at <= end_date,
                Order.status != 'cancelled'
            ).group_by(
                func.date(Order.created_at)
            ).order_by('date').all()
            
            return {
                "summary": {
                    "total_revenue": float(total_revenue),
                    "total_orders": total_orders,
                    "average_order_value": float(total_revenue / total_orders if total_orders > 0 else 0)
                },
                "status_distribution": [
                    {
                        "status": status.status,
                        "count": status.count,
                        "total": float(status.total)
                    }
                    for status in status_distribution
                ],
                "top_products": [
                    {
                        "name": product.name,
                        "total_sold": product.total_sold,
                        "total_revenue": float(product.total_revenue)
                    }
                    for product in top_products
                ],
                "daily_trends": [
                    {
                        "date": str(trend.date),
                        "revenue": float(trend.revenue),
                        "orders": trend.orders
                    }
                    for trend in daily_trends
                ],
                "date_range": {
                    "start": start_date.isoformat(),
                    "end": end_date.isoformat()
                }
            }
            
        except Exception as e:
            logger.error(f"خطأ في جمع بيانات المبيعات: {str(e)}")
            return {}
    
    async def _collect_product_data(self, date_range: Dict[str, datetime], filters: Dict[str, Any]) -> Dict[str, Any]:
        """جمع بيانات المنتجات"""
        try:
            # إحصائيات عامة
            total_products = self.db.query(func.count(Product.id)).scalar() or 0
            active_products = self.db.query(func.count(Product.id)).filter(
                Product.is_active == True
            ).scalar() or 0
            
            # المخزون
            low_stock = self.db.query(func.count(Product.id)).filter(
                Product.quantity <= Product.min_stock_level,
                Product.quantity > 0,
                Product.is_active == True
            ).scalar() or 0
            
            out_of_stock = self.db.query(func.count(Product.id)).filter(
                Product.quantity == 0,
                Product.is_active == True
            ).scalar() or 0
            
            # أداء المنتجات
            product_performance = []
            
            return {
                "overview": {
                    "total_products": total_products,
                    "active_products": active_products,
                    "inactive_products": total_products - active_products,
                    "low_stock": low_stock,
                    "out_of_stock": out_of_stock
                },
                "category_distribution": [],
                "top_sellers": [],
                "inventory_alerts": {
                    "low_stock_products": low_stock,
                    "out_of_stock_products": out_of_stock
                }
            }
            
        except Exception as e:
            logger.error(f"خطأ في جمع بيانات المنتجات: {str(e)}")
            return {}
    
    async def _collect_user_data(self, date_range: Dict[str, datetime], filters: Dict[str, Any]) -> Dict[str, Any]:
        """جمع بيانات المستخدمين"""
        try:
            total_users = self.db.query(func.count(User.id)).scalar() or 0
            new_users = self.db.query(func.count(User.id)).filter(
                User.created_at >= date_range["start"],
                User.created_at <= date_range["end"]
            ).scalar() or 0
            
            active_users = self.db.query(func.count(User.id)).filter(
                User.is_active == True,
                User.banned_at == None
            ).scalar() or 0
            
            return {
                "overview": {
                    "total_users": total_users,
                    "new_users": new_users,
                    "active_users": active_users,
                    "inactive_users": total_users - active_users
                },
                "growth_metrics": {
                    "new_user_rate": (new_users / total_users * 100) if total_users > 0 else 0,
                    "user_retention_rate": 0.0  # يمكن حسابه
                },
                "demographics": {
                    "by_registration_date": [],
                    "by_activity": []
                }
            }
            
        except Exception as e:
            logger.error(f"خطأ في جمع بيانات المستخدمين: {str(e)}")
            return {}
    
    async def _collect_revenue_data(self, date_range: Dict[str, datetime], filters: Dict[str, Any]) -> Dict[str, Any]:
        """جمع بيانات الإيرادات"""
        try:
            start_date = date_range["start"]
            end_date = date_range["end"]
            
            total_revenue = self.db.query(func.sum(Order.total_amount)).filter(
                Order.created_at >= start_date,
                Order.created_at <= end_date,
                Order.status != 'cancelled'
            ).scalar() or 0.0
            
            # الاتجاهات الشهرية
            monthly_revenue = self.db.query(
                func.strftime('%Y-%m', Order.created_at).label('month'),
                func.sum(Order.total_amount).label('revenue'),
                func.count(Order.id).label('orders')
            ).filter(
                Order.created_at >= start_date - timedelta(days=365),
                Order.created_at <= end_date,
                Order.status != 'cancelled'
            ).group_by('month').order_by('month').all()
            
            return {
                "summary": {
                    "total_revenue": float(total_revenue),
                    "average_monthly": float(total_revenue / 12 if total_revenue > 0 else 0)
                },
                "monthly_trends": [
                    {
                        "month": trend.month,
                        "revenue": float(trend.revenue),
                        "orders": trend.orders
                    }
                    for trend in monthly_revenue
                ],
                "growth_analysis": {
                    "period": "شهر",
                    "growth_rate": 0.0,
                    "trend": "مستقر"
                }
            }
            
        except Exception as e:
            logger.error(f"خطأ في جمع بيانات الإيرادات: {str(e)}")
            return {}
    
    async def _collect_comprehensive_data(self, date_range: Dict[str, datetime], filters: Dict[str, Any]) -> Dict[str, Any]:
        """جمع البيانات الشاملة"""
        try:
            sales_data = await self._collect_sales_data(date_range, filters)
            product_data = await self._collect_product_data(date_range, filters)
            user_data = await self._collect_user_data(date_range, filters)
            revenue_data = await self._collect_revenue_data(date_range, filters)
            
            return {
                "executive_summary": {
                    "total_revenue": sales_data.get("summary", {}).get("total_revenue", 0),
                    "total_orders": sales_data.get("summary", {}).get("total_orders", 0),
                    "active_users": user_data.get("overview", {}).get("active_users", 0),
                    "product_performance_score": 85.0
                },
                "sales_analysis": sales_data,
                "user_insights": user_data,
                "product_performance": product_data,
                "financial_overview": revenue_data,
                "recommendations": [
                    "زيادة الاستثمار في التسويق الرقمي",
                    "تحسين تجربة المستخدم",
                    "تنويع المنتجات الأكثر مبيعاً"
                ]
            }
            
        except Exception as e:
            logger.error(f"خطأ في جمع البيانات الشاملة: {str(e)}")
            return {}
    
    async def _collect_default_data(self, date_range: Dict[str, datetime], filters: Dict[str, Any]) -> Dict[str, Any]:
        """بيانات افتراضية"""
        return {
            "summary": "تقرير افتراضي",
            "date_range": {
                "start": date_range["start"].isoformat(),
                "end": date_range["end"].isoformat()
            }
        }
    
    async def _generate_report_file(self, request: ReportTemplate, data: Dict[str, Any]) -> str:
        """إنتاج ملف التقرير"""
        try:
            file_id = str(uuid.uuid4())
            
            if request.format == ReportFormat.PDF:
                return await self._generate_pdf_report(request, data, file_id)
            elif request.format == ReportFormat.EXCEL:
                return await self._generate_excel_report(request, data, file_id)
            elif request.format == ReportFormat.CSV:
                return await self._generate_csv_report(request, data, file_id)
            elif request.format == ReportFormat.JSON:
                return await self._generate_json_report(request, data, file_id)
            else:
                raise ValueError(f"تنسيق غير مدعوم: {request.format}")
                
        except Exception as e:
            logger.error(f"خطأ في إنتاج ملف التقرير: {str(e)}")
            raise
    
    async def _generate_pdf_report(self, template: ReportTemplate, data: Dict[str, Any], file_id: str) -> str:
        """إنتاج تقرير PDF"""
        try:
            file_path = os.path.join(self.reports_dir, f"{file_id}.pdf")
            
            doc = SimpleDocTemplate(file_path, pagesize=A4)
            styles = getSampleStyleSheet()
            
            # تخصيص الأنماط
            title_style = ParagraphStyle(
                'CustomTitle',
                parent=styles['Heading1'],
                fontSize=18,
                spaceAfter=30,
                alignment=TA_CENTER,
                textColor=colors.darkblue
            )
            
            content = []
            
            # العنوان
            content.append(Paragraph(template.name, title_style))
            content.append(Spacer(1, 12))
            
            # معلومات التقرير
            content.append(Paragraph(f"تاريخ الإنتاج: {datetime.now().strftime('%Y-%m-%d %H:%M')}", styles['Normal']))
            content.append(Paragraph(f"النوع: {template.type.value}", styles['Normal']))
            content.append(Spacer(1, 20))
            
            # المحتوى حسب النوع
            if "summary" in data:
                summary = data["summary"]
                content.append(Paragraph("الملخص التنفيذي", styles['Heading2']))
                
                for key, value in summary.items():
                    content.append(Paragraph(f"{key}: {value}", styles['Normal']))
                
                content.append(Spacer(1, 12))
            
            # جداول البيانات
            if "daily_trends" in data:
                content.append(Paragraph("الاتجاهات اليومية", styles['Heading2']))
                
                # إنشاء جدول
                table_data = [["التاريخ", "الإيرادات", "الطلبات"]]
                for trend in data["daily_trends"][:10]:  # أول 10 صفوف
                    table_data.append([
                        trend["date"],
                        f"{trend['revenue']:.2f}",
                        str(trend["orders"])
                    ])
                
                table = Table(table_data)
                table.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
                    ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                    ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                    ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                    ('FONTSIZE', (0, 0), (-1, 0), 14),
                    ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                    ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
                    ('GRID', (0, 0), (-1, -1), 1, colors.black)
                ]))
                
                content.append(table)
                content.append(Spacer(1, 20))
            
            # بناء PDF
            doc.build(content)
            
            logger.info(f"تم إنتاج تقرير PDF: {file_path}")
            return file_path
            
        except Exception as e:
            logger.error(f"خطأ في إنتاج PDF: {str(e)}")
            raise
    
    async def _generate_excel_report(self, template: ReportTemplate, data: Dict[str, Any], file_id: str) -> str:
        """إنتاج تقرير Excel"""
        try:
            file_path = os.path.join(self.reports_dir, f"{file_id}.xlsx")
            
            wb = openpyxl.Workbook()
            ws = wb.active
            ws.title = template.name
            
            # ترويسة التقرير
            ws['A1'] = template.name
            ws['A2'] = f"تاريخ الإنتاج: {datetime.now().strftime('%Y-%m-%d %H:%M')}"
            ws['A3'] = f"النوع: {template.type.value}"
            
            # تنسيق الترويسة
            for row in ws['A1:A3']:
                for cell in row:
                    cell.font = Font(bold=True, size=14)
                    cell.alignment = Alignment(horizontal='center')
            
            current_row = 5
            
            # إضافة البيانات
            for key, value in data.items():
                if isinstance(value, dict):
                    ws[f'A{current_row}'] = key
                    ws[f'A{current_row}'].font = Font(bold=True)
                    current_row += 1
                    
                    for subkey, subvalue in value.items():
                        ws[f'A{current_row}'] = f"  {subkey}"
                        ws[f'B{current_row}'] = str(subvalue)
                        current_row += 1
                else:
                    ws[f'A{current_row}'] = key
                    ws[f'B{current_row}'] = str(value)
                    current_row += 1
                
                current_row += 1  # سطر فارغ
            
            # حفظ الملف
            wb.save(file_path)
            
            logger.info(f"تم إنتاج تقرير Excel: {file_path}")
            return file_path
            
        except Exception as e:
            logger.error(f"خطأ في إنتاج Excel: {str(e)}")
            raise
    
    async def _generate_csv_report(self, template: ReportTemplate, data: Dict[str, Any], file_id: str) -> str:
        """إنتاج تقرير CSV"""
        try:
            file_path = os.path.join(self.reports_dir, f"{file_id}.csv")
            
            with open(file_path, 'w', newline='', encoding='utf-8-sig') as csvfile:
                writer = csv.writer(csvfile)
                
                # كتابة البيانات
                for key, value in data.items():
                    if isinstance(value, dict):
                        for subkey, subvalue in value.items():
                            writer.writerow([f"{key}.{subkey}", subvalue])
                    else:
                        writer.writerow([key, value])
            
            logger.info(f"تم إنتاج تقرير CSV: {file_path}")
            return file_path
            
        except Exception as e:
            logger.error(f"خطأ في إنتاج CSV: {str(e)}")
            raise
    
    async def _generate_json_report(self, template: ReportTemplate, data: Dict[str, Any], file_id: str) -> str:
        """إنتاج تقرير JSON"""
        try:
            file_path = os.path.join(self.reports_dir, f"{file_id}.json")
            
            report_data = {
                "template": template.name,
                "type": template.type.value,
                "generated_at": datetime.utcnow().isoformat(),
                "data": data
            }
            
            with open(file_path, 'w', encoding='utf-8') as jsonfile:
                json.dump(report_data, jsonfile, ensure_ascii=False, indent=2)
            
            logger.info(f"تم إنتاج تقرير JSON: {file_path}")
            return file_path
            
        except Exception as e:
            logger.error(f"خطأ في إنتاج JSON: {str(e)}")
            raise

class ReportScheduler:
    """مجدول التقارير"""
    
    def __init__(self, db_session: Session, report_generator: ReportGenerator):
        self.db = db_session
        self.generator = report_generator
        self.scheduled_reports = {}
    
    async def schedule_report(self, template_name: str, frequency: ScheduleFrequency, 
                            format: ReportFormat, recipients: List[str]) -> str:
        """جدولة تقرير دوري"""
        try:
            template = self.generator.templates.get(template_name)
            if not template:
                raise ValueError(f"قالب غير موجود: {template_name}")
            
            schedule_id = str(uuid.uuid4())
            
            scheduled_report = {
                "id": schedule_id,
                "template": template,
                "frequency": frequency,
                "format": format,
                "recipients": recipients,
                "last_run": None,
                "next_run": self._calculate_next_run(frequency),
                "is_active": True
            }
            
            self.scheduled_reports[schedule_id] = scheduled_report
            
            logger.info(f"تم جدولة التقرير: {schedule_id}")
            return schedule_id
            
        except Exception as e:
            logger.error(f"خطأ في جدولة التقرير: {str(e)}")
            raise
    
    def _calculate_next_run(self, frequency: ScheduleFrequency) -> datetime:
        """حساب موعد التشغيل التالي"""
        now = datetime.utcnow()
        
        if frequency == ScheduleFrequency.DAILY:
            return now + timedelta(days=1)
        elif frequency == ScheduleFrequency.WEEKLY:
            return now + timedelta(weeks=1)
        elif frequency == ScheduleFrequency.MONTHLY:
            return now + timedelta(days=30)
        elif frequency == ScheduleFrequency.QUARTERLY:
            return now + timedelta(days=90)
        elif frequency == ScheduleFrequency.YEARLY:
            return now + timedelta(days=365)
        
        return now + timedelta(days=1)
    
    async def process_scheduled_reports(self):
        """معالجة التقارير المجدولة"""
        try:
            now = datetime.utcnow()
            
            for schedule_id, schedule in self.scheduled_reports.items():
                if schedule["is_active"] and now >= schedule["next_run"]:
                    await self._run_scheduled_report(schedule_id)
                    
                    # تحديث موعد التشغيل التالي
                    schedule["last_run"] = now
                    schedule["next_run"] = self._calculate_next_run(schedule["frequency"])
                    
        except Exception as e:
            logger.error(f"خطأ في معالجة التقارير المجدولة: {str(e)}")
    
    async def _run_scheduled_report(self, schedule_id: str):
        """تشغيل تقرير مجدول"""
        try:
            schedule = self.scheduled_reports[schedule_id]
            
            # إنشاء طلب التقرير
            request = ReportRequest(
                id=str(uuid.uuid4()),
                template=schedule["template"],
                format=schedule["format"],
                date_range={"days": 7},  # آخر 7 أيام
                filters={},
                custom_sections=[],
                created_by=1,  # نظام التشغيل
                email_recipients=schedule["recipients"]
            )
            
            # إنتاج التقرير
            report = await self.generator.generate_report(request)
            
            # إرسال التقرير (في التطبيق الحقيقي)
            logger.info(f"تم إنتاج التقرير المجدول: {report.id}")
            
        except Exception as e:
            logger.error(f"خطأ في تشغيل التقرير المجدول {schedule_id}: {str(e)}")

# ================== Helper Functions ==================

async def generate_quick_report(db: Session, report_type: str, date_range: str = "30d") -> str:
    """إنتاج تقرير سريع"""
    try:
        generator = ReportGenerator(db)
        
        # تحديد القالب حسب النوع
        template_map = {
            "sales": "daily_sales",
            "products": "product_performance",
            "users": "user_analytics",
            "revenue": "monthly_revenue"
        }
        
        template_name = template_map.get(report_type, "comprehensive")
        template = generator.templates[template_name]
        
        # إنشاء الطلب
        request = ReportRequest(
            id=str(uuid.uuid4()),
            template=template,
            format=template.default_format,
            date_range={"days": int(date_range.replace("d", ""))},
            filters={},
            custom_sections=[],
            created_by=1
        )
        
        # إنتاج التقرير
        report = await generator.generate_report(request)
        
        return report.file_path
        
    except Exception as e:
        logger.error(f"خطأ في إنتاج التقرير السريع: {str(e)}")
        raise

async def schedule_daily_reports(db: Session):
    """جدولة التقارير اليومية"""
    try:
        generator = ReportGenerator(db)
        scheduler = ReportScheduler(db, generator)
        
        # جدولة تقارير يومية
        daily_sales_id = await scheduler.schedule_report(
            "daily_sales",
            ScheduleFrequency.DAILY,
            ReportFormat.PDF,
            ["admin@celia-fashion.com"]
        )
        
        weekly_report_id = await scheduler.schedule_report(
            "monthly_revenue",
            ScheduleFrequency.WEEKLY,
            ReportFormat.EXCEL,
            ["admin@celia-fashion.com", "finance@celia-fashion.com"]
        )
        
        logger.info(f"تم جدولة التقارير: {daily_sales_id}, {weekly_report_id}")
        
        return [daily_sales_id, weekly_report_id]
        
    except Exception as e:
        logger.error(f"خطأ في جدولة التقارير اليومية: {str(e)}")
        raise