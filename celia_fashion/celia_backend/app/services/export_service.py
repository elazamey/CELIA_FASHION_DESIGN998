"""
خدمة التصدير المتقدمة
تدعم تصدير التقارير والإحصائيات بصيغ متعددة
"""

import os
import json
import csv
import logging
from io import BytesIO, StringIO
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional, Union
import zipfile
import tempfile
from pathlib import Path

from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_, desc
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas
from reportlab.lib.enums import TA_RIGHT, TA_CENTER
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.chart import LineChart, BarChart, PieChart, Reference, ScatterChart, Series
from openpyxl.drawing.image import Image as ExcelImage
import matplotlib.pyplot as plt
import seaborn as sns
import pandas as pd
import base64
import qrcode
from PIL import Image

from ..models import User, Product, Order, OrderItem, Article, Review, Category
from ..utils.admin_analytics import get_dashboard_stats, get_revenue_by_period

logger = logging.getLogger(__name__)

class ExportService:
    """خدمة التصدير المتقدمة"""
    
    def __init__(self):
        self.export_dir = "/tmp/celia_exports"
        self.ensure_export_directory()
        
        # إعدادات التصدير
        self.config = {
            "pdf": {
                "page_size": A4,
                "margin": 0.5 * inch,
                "title_font_size": 18,
                "header_font_size": 14,
                "body_font_size": 10
            },
            "excel": {
                "default_worksheet": "Sheet1",
                "chart_colors": ["#8B5CF6", "#3B82F6", "#10B981", "#F59E0B", "#EF4444"]
            },
            "csv": {
                "encoding": "utf-8-sig",
                "delimiter": ","
            }
        }
    
    def ensure_export_directory(self):
        """إنشاء مجلد التصدير"""
        if not os.path.exists(self.export_dir):
            os.makedirs(self.export_dir, exist_ok=True)
    
    async def export_analytics_dashboard(
        self,
        data: Dict[str, Any],
        format: str = "pdf",
        include_charts: bool = True,
        custom_template: Optional[str] = None
    ) -> str:
        """
        تصدير لوحة التحكم التحليلية
        
        Args:
            data: بيانات التحليلات
            format: تنسيق التصدير
            include_charts: تضمين الرسوم البيانية
            custom_template: قالب مخصص
            
        Returns:
            str: مسار الملف المُصدر
        """
        try:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            
            if format.lower() == "pdf":
                return await self._export_dashboard_pdf(data, timestamp, include_charts, custom_template)
            elif format.lower() == "excel":
                return await self._export_dashboard_excel(data, timestamp, include_charts, custom_template)
            elif format.lower() == "csv":
                return await self._export_dashboard_csv(data, timestamp)
            elif format.lower() == "json":
                return await self._export_dashboard_json(data, timestamp)
            else:
                raise ValueError(f"تنسيق غير مدعوم: {format}")
                
        except Exception as e:
            logger.error(f"خطأ في تصدير لوحة التحكم: {str(e)}")
            raise
    
    async def _export_dashboard_pdf(
        self,
        data: Dict[str, Any],
        timestamp: str,
        include_charts: bool,
        custom_template: Optional[str]
    ) -> str:
        """تصدير PDF للوحة التحكم"""
        try:
            file_path = os.path.join(self.export_dir, f"analytics_dashboard_{timestamp}.pdf")
            
            doc = SimpleDocTemplate(
                file_path,
                pagesize=self.config["pdf"]["page_size"],
                rightMargin=self.config["pdf"]["margin"],
                leftMargin=self.config["pdf"]["margin"],
                topMargin=self.config["pdf"]["margin"],
                bottomMargin=self.config["pdf"]["margin"]
            )
            
            styles = getSampleStyleSheet()
            
            # أنماط مخصصة
            title_style = ParagraphStyle(
                'CustomTitle',
                parent=styles['Heading1'],
                fontSize=self.config["pdf"]["title_font_size"],
                spaceAfter=30,
                alignment=TA_CENTER,
                textColor=colors.darkblue
            )
            
            header_style = ParagraphStyle(
                'CustomHeader',
                parent=styles['Heading2'],
                fontSize=self.config["pdf"]["header_font_size"],
                spaceAfter=12,
                textColor=colors.darkgreen
            )
            
            content = []
            
            # العنوان الرئيسي
            content.append(Paragraph("لوحة التحكم التحليلية - CELIA FASHION", title_style))
            content.append(Spacer(1, 20))
            
            # معلومات التقرير
            content.append(Paragraph(f"تاريخ الإنتاج: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", styles['Normal']))
            
            if "date_range" in data:
                content.append(Paragraph(f"النطاق الزمني: {data['date_range']}", styles['Normal']))
            
            content.append(Spacer(1, 30))
            
            # الملخص التنفيذي
            if "summary" in data:
                content.append(Paragraph("الملخص التنفيذي", header_style))
                summary_data = data["summary"]
                
                summary_table = [
                    ["المؤشر", "القيمة"],
                    ["إجمالي الإيرادات", f"{summary_data.get('total_revenue', 0):.2f} ر.س"],
                    ["إجمالي الطلبات", str(summary_data.get('total_orders', 0))],
                    ["معدل التحويل", f"{summary_data.get('conversion_rate', 0):.2f}%"],
                    ["معدل النمو", f"{summary_data.get('growth_rate', 0):.2f}%"]
                ]
                
                summary_table_obj = Table(summary_table, colWidths=[3*inch, 2*inch])
                summary_table_obj.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
                    ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                    ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                    ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                    ('FONTSIZE', (0, 0), (-1, 0), 12),
                    ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                    ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
                    ('GRID', (0, 0), (-1, -1), 1, colors.black)
                ]))
                
                content.append(summary_table_obj)
                content.append(Spacer(1, 20))
            
            # تفاصيل المبيعات
            if "sales" in data:
                content.append(Paragraph("تحليلات المبيعات", header_style))
                sales_data = data["sales"]
                
                if "daily_sales" in sales_data:
                    content.append(Paragraph("المبيعات اليومية:", styles['Normal']))
                    
                    daily_table = [["التاريخ", "الإيرادات", "الطلبات"]]
                    for day in sales_data["daily_sales"][-7:]:  # آخر 7 أيام
                        daily_table.append([
                            day["date"],
                            f"{day['revenue']:.2f} ر.س",
                            str(day["orders"])
                        ])
                    
                    daily_table_obj = Table(daily_table, colWidths=[2*inch, 1.5*inch, 1.5*inch])
                    daily_table_obj.setStyle(TableStyle([
                        ('BACKGROUND', (0, 0), (-1, 0), colors.lightblue),
                        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
                        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                        ('FONTSIZE', (0, 0), (-1, 0), 10),
                        ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
                        ('BACKGROUND', (0, 1), (-1, -1), colors.lightgrey),
                        ('GRID', (0, 0), (-1, -1), 1, colors.black)
                    ]))
                    
                    content.append(daily_table_obj)
                
                content.append(Spacer(1, 15))
            
            # تفاصيل المستخدمين
            if "users" in data:
                content.append(Paragraph("تحليلات المستخدمين", header_style))
                user_data = data["users"]
                
                user_stats_table = [
                    ["المؤشر", "القيمة"],
                    ["إجمالي المستخدمين", str(user_data.get('total_users', 0))],
                    ["مستخدمون جدد", str(user_data.get('new_users', 0))],
                    ["مستخدمون نشطون", str(user_data.get('active_users', 0))]
                ]
                
                user_stats_table_obj = Table(user_stats_table, colWidths=[2.5*inch, 2.5*inch])
                user_stats_table_obj.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, 0), colors.lightgreen),
                    ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
                    ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                    ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                    ('FONTSIZE', (0, 0), (-1, 0), 10),
                    ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
                    ('BACKGROUND', (0, 1), (-1, -1), colors.lightgrey),
                    ('GRID', (0, 0), (-1, -1), 1, colors.black)
                ]))
                
                content.append(user_stats_table_obj)
                content.append(Spacer(1, 20))
            
            # توصيات
            content.append(Paragraph("التوصيات", header_style))
            recommendations = [
                "• تحسين معدل التحويل من خلال تحسين تجربة المستخدم",
                "• زيادة الاستثمار في المنتجات الأكثر مبيعاً",
                "• تطوير استراتيجيات جديدة لجذب عملاء جدد",
                "• مراقبة المخزون وتجنب نفاد المنتجات المهمة"
            ]
            
            for recommendation in recommendations:
                content.append(Paragraph(recommendation, styles['Normal']))
                content.append(Spacer(1, 8))
            
            # بناء PDF
            doc.build(content)
            
            logger.info(f"تم تصدير لوحة التحكم إلى PDF: {file_path}")
            return file_path
            
        except Exception as e:
            logger.error(f"خطأ في تصدير PDF: {str(e)}")
            raise
    
    async def _export_dashboard_excel(
        self,
        data: Dict[str, Any],
        timestamp: str,
        include_charts: bool,
        custom_template: Optional[str]
    ) -> str:
        """تصدير Excel للوحة التحكم"""
        try:
            file_path = os.path.join(self.export_dir, f"analytics_dashboard_{timestamp}.xlsx")
            
            wb = openpyxl.Workbook()
            
            # ورقة العمل الرئيسية - الملخص
            ws_summary = wb.active
            ws_summary.title = "الملخص"
            
            # ترويسة الملخص
            ws_summary['A1'] = "لوحة التحكم التحليلية - CELIA FASHION"
            ws_summary['A2'] = f"تاريخ الإنتاج: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"
            
            # تنسيق الترويسة
            for row in range(1, 3):
                ws_summary[f'A{row}'].font = Font(bold=True, size=14)
                ws_summary[f'A{row}'].alignment = Alignment(horizontal='center')
                ws_summary.merge_cells(f'A{row}:F{row}')
            
            current_row = 4
            
            # بيانات الملخص
            if "summary" in data:
                summary_data = data["summary"]
                
                headers = ["المؤشر", "القيمة", "الهدف", "الأداء", "الحالة"]
                ws_summary.append(headers)
                
                # تنسيق العناوين
                for col in range(1, 6):
                    cell = ws_summary.cell(row=current_row, column=col)
                    cell.font = Font(bold=True)
                    cell.fill = PatternFill(start_color="366092", end_color="366092", fill_type="solid")
                    cell.font = Font(color="FFFFFF", bold=True)
                
                current_row += 1
                
                summary_items = [
                    ("إجمالي الإيرادات", summary_data.get('total_revenue', 0)),
                    ("إجمالي الطلبات", summary_data.get('total_orders', 0)),
                    ("معدل التحويل", f"{summary_data.get('conversion_rate', 0):.2f}%"),
                    ("معدل النمو", f"{summary_data.get('growth_rate', 0):.2f}%"),
                    ("مستخدمون نشطون", summary_data.get('active_users', 0))
                ]
                
                for indicator, value in summary_items:
                    ws_summary.append([indicator, value, "", "", ""])
                    current_row += 1
            
            # ورقة العمل للمبيعات
            ws_sales = wb.create_sheet("تحليلات المبيعات")
            
            if "sales" in data:
                sales_data = data["sales"]
                
                # عناوين المبيعات
                ws_sales['A1'] = "تحليلات المبيعات"
                ws_sales['A1'].font = Font(bold=True, size=14)
                
                if "daily_sales" in sales_data:
                    ws_sales['A3'] = "المبيعات اليومية"
                    ws_sales['A3'].font = Font(bold=True)
                    
                    # عناوين الجدول
                    headers = ["التاريخ", "الإيرادات", "الطلبات", "متوسط الطلب"]
                    ws_sales.append(headers)
                    
                    # تنسيق العناوين
                    for col in range(1, 5):
                        cell = ws_sales.cell(row=4, column=col)
                        cell.font = Font(bold=True)
                        cell.fill = PatternFill(start_color="D6EAF8", end_color="D6EAF8", fill_type="solid")
                    
                    # البيانات
                    for day in sales_data["daily_sales"]:
                        avg_order = day['revenue'] / day['orders'] if day['orders'] > 0 else 0
                        ws_sales.append([
                            day["date"],
                            day["revenue"],
                            day["orders"],
                            avg_order
                        ])
                    
                    # إضافة مخطط
                    if include_charts and len(sales_data["daily_sales"]) > 1:
                        chart = LineChart()
                        chart.title = "اتجاه المبيعات اليومية"
                        chart.style = 13
                        chart.y_axis.title = "الإيرادات"
                        chart.x_axis.title = "التاريخ"
                        
                        data_range = Reference(ws_sales, min_col=2, min_row=4, max_row=len(sales_data["daily_sales"]) + 4)
                        cats_range = Reference(ws_sales, min_col=1, min_row=5, max_row=len(sales_data["daily_sales"]) + 4)
                        
                        chart.add_data(data_range, titles_from_data=True)
                        chart.set_categories(cats_range)
                        
                        ws_sales.add_chart(chart, f"G4")
            
            # ورقة العمل للمستخدمين
            ws_users = wb.create_sheet("تحليلات المستخدمين")
            
            if "users" in data:
                user_data = data["users"]
                
                ws_users['A1'] = "تحليلات المستخدمين"
                ws_users['A1'].font = Font(bold=True, size=14)
                
                user_metrics = [
                    ("إجمالي المستخدمين", user_data.get('total_users', 0)),
                    ("مستخدمون جدد", user_data.get('new_users', 0)),
                    ("مستخدمون نشطون", user_data.get('active_users', 0)),
                    ("مستخدمون متكررون", user_data.get('repeat_customers', 0))
                ]
                
                ws_users.append(["المؤشر", "القيمة"])
                for metric, value in user_metrics:
                    ws_users.append([metric, value])
            
            # تنسيق جميع الأوراق
            for ws in wb.worksheets:
                # تصفير الأعمدة
                for column in ws.columns:
                    max_length = 0
                    column_letter = column[0].column_letter
                    
                    for cell in column:
                        try:
                            if len(str(cell.value)) > max_length:
                                max_length = len(str(cell.value))
                        except:
                            pass
                    
                    adjusted_width = min(max_length + 2, 50)
                    ws.column_dimensions[column_letter].width = adjusted_width
            
            # حفظ الملف
            wb.save(file_path)
            
            logger.info(f"تم تصدير لوحة التحكم إلى Excel: {file_path}")
            return file_path
            
        except Exception as e:
            logger.error(f"خطأ في تصدير Excel: {str(e)}")
            raise
    
    async def _export_dashboard_csv(self, data: Dict[str, Any], timestamp: str) -> str:
        """تصدير CSV للوحة التحكم"""
        try:
            file_path = os.path.join(self.export_dir, f"analytics_dashboard_{timestamp}.csv")
            
            with open(file_path, 'w', newline='', encoding=self.config["csv"]["encoding"]) as csvfile:
                writer = csv.writer(csvfile, delimiter=self.config["csv"]["delimiter"])
                
                # كتابة الملخص
                writer.writerow(["تقرير لوحة التحكم التحليلية"])
                writer.writerow([f"تاريخ الإنتاج: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"])
                writer.writerow([])
                
                if "summary" in data:
                    writer.writerow(["الملخص التنفيذي"])
                    writer.writerow(["المؤشر", "القيمة"])
                    
                    summary_data = data["summary"]
                    for key, value in summary_data.items():
                        writer.writerow([key, value])
                    
                    writer.writerow([])
                
                # كتابة تفاصيل المبيعات
                if "sales" in data:
                    writer.writerow(["تحليلات المبيعات"])
                    if "daily_sales" in data["sales"]:
                        writer.writerow(["التاريخ", "الإيرادات", "الطلبات"])
                        
                        for day in data["sales"]["daily_sales"]:
                            writer.writerow([day["date"], day["revenue"], day["orders"]])
                        
                        writer.writerow([])
            
            logger.info(f"تم تصدير لوحة التحكم إلى CSV: {file_path}")
            return file_path
            
        except Exception as e:
            logger.error(f"خطأ في تصدير CSV: {str(e)}")
            raise
    
    async def _export_dashboard_json(self, data: Dict[str, Any], timestamp: str) -> str:
        """تصدير JSON للوحة التحكم"""
        try:
            file_path = os.path.join(self.export_dir, f"analytics_dashboard_{timestamp}.json")
            
            export_data = {
                "report_info": {
                    "title": "لوحة التحكم التحليلية - CELIA FASHION",
                    "generated_at": datetime.utcnow().isoformat(),
                    "timestamp": timestamp
                },
                "data": data
            }
            
            with open(file_path, 'w', encoding='utf-8') as jsonfile:
                json.dump(export_data, jsonfile, ensure_ascii=False, indent=2)
            
            logger.info(f"تم تصدير لوحة التحكم إلى JSON: {file_path}")
            return file_path
            
        except Exception as e:
            logger.error(f"خطأ في تصدير JSON: {str(e)}")
            raise
    
    async def export_comprehensive_report(
        self,
        data: Dict[str, Any],
        format: str = "pdf",
        include_visualizations: bool = True,
        custom_branding: Optional[Dict[str, str]] = None
    ) -> str:
        """
        تصدير تقرير شامل متقدم
        
        Args:
            data: البيانات
            format: التنسيق
            include_visualizations: تضمين التصورات
            custom_branding: العلامة التجارية المخصصة
            
        Returns:
            str: مسار الملف المُصدر
        """
        try:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            
            if format.lower() == "pdf":
                return await self._export_comprehensive_pdf(data, timestamp, include_visualizations, custom_branding)
            elif format.lower() == "excel":
                return await self._export_comprehensive_excel(data, timestamp, include_visualizations, custom_branding)
            else:
                raise ValueError(f"تنسيق غير مدعوم للتقرير الشامل: {format}")
                
        except Exception as e:
            logger.error(f"خطأ في تصدير التقرير الشامل: {str(e)}")
            raise
    
    async def _export_comprehensive_pdf(
        self,
        data: Dict[str, Any],
        timestamp: str,
        include_visualizations: bool,
        custom_branding: Optional[Dict[str, str]]
    ) -> str:
        """تصدير PDF شامل متقدم"""
        try:
            file_path = os.path.join(self.export_dir, f"comprehensive_report_{timestamp}.pdf")
            
            doc = SimpleDocTemplate(
                file_path,
                pagesize=A4,
                rightMargin=0.5*inch,
                leftMargin=0.5*inch,
                topMargin=0.5*inch,
                bottomMargin=0.5*inch
            )
            
            content = []
            
            # صفحة الغلاف
            content.append(Spacer(1, 2*inch))
            content.append(Paragraph("التقرير الشامل", ParagraphStyle('Title', fontSize=24, alignment=TA_CENTER)))
            content.append(Paragraph("CELIA FASHION DESIGN", ParagraphStyle('Subtitle', fontSize=18, alignment=TA_CENTER)))
            content.append(Spacer(1, 0.5*inch))
            content.append(Paragraph(f"تاريخ الإنتاج: {datetime.now().strftime('%Y-%m-%d')}", ParagraphStyle('Date', fontSize=12, alignment=TA_CENTER)))
            content.append(PageBreak())
            
            # الفهرس (مثال مبسط)
            content.append(Paragraph("الفهرس", ParagraphStyle('Heading', fontSize=18)))
            content.append(Spacer(1, 12))
            
            sections = [
                "1. الملخص التنفيذي",
                "2. تحليلات المبيعات",
                "3. تحليلات المستخدمين",
                "4. أداء المنتجات",
                "5. الاتجاهات والتوقعات",
                "6. التوصيات"
            ]
            
            for section in sections:
                content.append(Paragraph(section, ParagraphStyle('Normal', fontSize=12)))
                content.append(Spacer(1, 6))
            
            content.append(PageBreak())
            
            # الملخص التنفيذي
            content.append(Paragraph("1. الملخص التنفيذي", ParagraphStyle('Heading', fontSize=18)))
            content.append(Spacer(1, 12))
            
            if "summary" in data:
                summary_text = f"""
                <b>نظرة عامة:</b><br/>
                خلال الفترة المحددة، حقق المتجر إيرادات إجمالية قدرها {data['summary'].get('total_revenue', 0):.2f} ر.س
                من خلال {data['summary'].get('total_orders', 0)} طلب. 
                معدل التحويل بلغ {data['summary'].get('conversion_rate', 0):.2f}% 
                مع معدل نمو {data['summary'].get('growth_rate', 0):.2f}%.<br/><br/>
                
                <b>النقاط الرئيسية:</b><br/>
                • قاعدة عملاء نشطة تضم {data['summary'].get('active_users', 0)} مستخدم<br/>
                • أداء قوي للمنتجات المميزة<br/>
                • نمو مستمر في المبيعات الشهرية<br/>
                • معدل رضا العملاء مرتفع
                """
                
                content.append(Paragraph(summary_text, ParagraphStyle('Normal', fontSize=11)))
                content.append(Spacer(1, 20))
            
            # صفحة جديدة لكل قسم رئيسي
            content.append(PageBreak())
            
            # باقي الأقسام...
            content.append(Paragraph("2. تحليلات المبيعات", ParagraphStyle('Heading', fontSize=18)))
            content.append(Spacer(1, 12))
            
            # ملاحظة: هنا يمكن إضافة المزيد من التفاصيل
            
            # بناء PDF
            doc.build(content)
            
            logger.info(f"تم تصدير التقرير الشامل إلى PDF: {file_path}")
            return file_path
            
        except Exception as e:
            logger.error(f"خطأ في تصدير PDF الشامل: {str(e)}")
            raise
    
    async def _export_comprehensive_excel(
        self,
        data: Dict[str, Any],
        timestamp: str,
        include_visualizations: bool,
        custom_branding: Optional[Dict[str, str]]
    ) -> str:
        """تصدير Excel شامل متقدم"""
        try:
            file_path = os.path.join(self.export_dir, f"comprehensive_report_{timestamp}.xlsx")
            
            wb = openpyxl.Workbook()
            
            # حذف الورقة الافتراضية
            wb.remove(wb.active)
            
            # ورقة التقرير التفاعلي
            ws_dashboard = wb.create_sheet("لوحة التحكم التفاعلية")
            ws_sales = wb.create_sheet("تحليلات المبيعات")
            ws_users = wb.create_sheet("تحليلات المستخدمين")
            ws_products = wb.create_sheet("أداء المنتجات")
            ws_trends = wb.create_sheet("الاتجاهات")
            
            # ورقة التصدير
            # هنا يمكن إضافة المزيد من الورقات التخصصية
            
            # حفظ الملف
            wb.save(file_path)
            
            logger.info(f"تم تصدير التقرير الشامل إلى Excel: {file_path}")
            return file_path
            
        except Exception as e:
            logger.error(f"خطأ في تصدير Excel الشامل: {str(e)}")
            raise
    
    async def create_data_package(
        self,
        data: Dict[str, Any],
        formats: List[str] = None,
        include_charts: bool = True
    ) -> str:
        """
        إنشاء حزمة بيانات شاملة
        
        Args:
            data: البيانات
            formats: قائمة التنسيقات
            include_charts: تضمين الرسوم البيانية
            
        Returns:
            str: مسار ملف ZIP
        """
        try:
            if formats is None:
                formats = ["pdf", "excel", "csv", "json"]
            
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            zip_file_path = os.path.join(self.export_dir, f"analytics_package_{timestamp}.zip")
            
            with zipfile.ZipFile(zip_file_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
                for format_type in formats:
                    try:
                        file_path = await self.export_analytics_dashboard(data, format_type, include_charts)
                        
                        # إضافة الملف إلى ZIP
                        arcname = f"analytics_dashboard_{timestamp}.{format_type}"
                        zipf.write(file_path, arcname)
                        
                        # حذف الملف المؤقت
                        os.remove(file_path)
                        
                    except Exception as e:
                        logger.warning(f"فشل في إنتاج ملف {format_type}: {str(e)}")
                        continue
            
            logger.info(f"تم إنشاء حزمة البيانات: {zip_file_path}")
            return zip_file_path
            
        except Exception as e:
            logger.error(f"خطأ في إنشاء حزمة البيانات: {str(e)}")
            raise
    
    async def generate_qr_code(self, data: str, file_name: str = None) -> str:
        """
        إنشاء رمز QR للبيانات
        
        Args:
            data: البيانات
            file_name: اسم الملف
            
        Returns:
            str: مسار الملف
        """
        try:
            if not file_name:
                timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
                file_name = f"qr_code_{timestamp}.png"
            
            file_path = os.path.join(self.export_dir, file_name)
            
            # إنشاء رمز QR
            qr = qrcode.QRCode(
                version=1,
                error_correction=qrcode.constants.ERROR_CORRECT_L,
                box_size=10,
                border=4,
            )
            
            qr.add_data(data)
            qr.make(fit=True)
            
            # إنشاء الصورة
            img = qr.make_image(fill_color="black", back_color="white")
            img.save(file_path)
            
            logger.info(f"تم إنشاء رمز QR: {file_path}")
            return file_path
            
        except Exception as e:
            logger.error(f"خطأ في إنشاء رمز QR: {str(e)}")
            raise
    
    def cleanup_old_exports(self, days_old: int = 7):
        """
        تنظيف الملفات القديمة
        
        Args:
            days_old: عدد الأيام
        """
        try:
            cutoff_date = datetime.now() - timedelta(days=days_old)
            
            for file_path in Path(self.export_dir).glob("*"):
                if file_path.is_file():
                    file_time = datetime.fromtimestamp(file_path.stat().st_mtime)
                    
                    if file_time < cutoff_date:
                        os.remove(file_path)
                        logger.info(f"تم حذف الملف القديم: {file_path}")
                        
        except Exception as e:
            logger.error(f"خطأ في تنظيف الملفات: {str(e)}")

# ================== Helper Functions ==================

async def export_analytics_to_format(
    db: Session,
    format_type: str,
    date_range: str = "30d",
    data: Optional[Dict[str, Any]] = None
) -> str:
    """تصدير سريع للتحليلات"""
    try:
        export_service = ExportService()
        
        if data is None:
            # جلب البيانات
            data = await get_dashboard_stats(db)
            data["date_range"] = date_range
        
        return await export_service.export_analytics_dashboard(data, format_type)
        
    except Exception as e:
        logger.error(f"خطأ في التصدير السريع: {str(e)}")
        raise

async def create_analytics_zip_package(db: Session, formats: List[str] = None) -> str:
    """إنشاء حزمة ZIP للتحليلات"""
    try:
        export_service = ExportService()
        
        # جلب البيانات
        data = await get_dashboard_stats(db)
        
        return await export_service.create_data_package(data, formats)
        
    except Exception as e:
        logger.error(f"خطأ في إنشاء حزمة ZIP: {str(e)}")
        raise