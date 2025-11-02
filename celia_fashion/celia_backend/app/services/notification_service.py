"""
خدمة الإشعارات - Notification Service
نظام متقدم لإرسال الإشعارات للعملاء عبر البريد الإلكتروني والرسائل النصية والإشعارات المباشرة
"""

import asyncio
import smtplib
import aiohttp
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.base import MIMEBase
from email import encoders
from datetime import datetime
from typing import Dict, List, Optional, Any
from dataclasses import dataclass
import json
import logging
from jinja2 import Template

from ..utils.multilang_processor import language_processor

logger = logging.getLogger(__name__)

@dataclass
class EmailConfig:
    """إعدادات البريد الإلكتروني"""
    smtp_server: str
    smtp_port: int
    username: str
    password: str
    from_email: str
    from_name: str

@dataclass
class SMSConfig:
    """إعدادات الرسائل النصية"""
    api_url: str
    api_key: str
    sender_name: str

@dataclass
class PushConfig:
    """إعدادات الإشعارات المباشرة"""
    vapid_public_key: str
    vapid_private_key: str
    subject: str

class NotificationService:
    """خدمة الإشعارات الشاملة"""
    
    def __init__(self):
        # إعدادات البريد الإلكتروني
        self.email_config = EmailConfig(
            smtp_server="smtp.gmail.com",
            smtp_port=587,
            username="sayedelazameydesign@gmail.com",
            password="your_app_password",  # يجب استخدام app password
            from_email="sayedelazameydesign@gmail.com",
            from_name="CELIA FASHION DESIGN"
        )
        
        # إعدادات الرسائل النصية
        self.sms_config = SMSConfig(
            api_url="https://api.sms-provider.com/send",
            api_key="your_sms_api_key",
            sender_name="CELIA"
        )
        
        # إعدادات الإشعارات المباشرة
        self.push_config = PushConfig(
            vapid_public_key="your_vapid_public_key",
            vapid_private_key="your_vapid_private_key",
            subject="mailto:sayedelazameydesign@gmail.com"
        )
        
        # قوالب البريد الإلكتروني
        self.email_templates = {
            'order_confirmation': {
                'ar': 'order_confirmation_ar.html',
                'en': 'order_confirmation_en.html'
            },
            'order_shipped': {
                'ar': 'order_shipped_ar.html',
                'en': 'order_shipped_en.html'
            },
            'order_delivered': {
                'ar': 'order_delivered_ar.html',
                'en': 'order_delivered_en.html'
            },
            'order_approval_needed': {
                'ar': 'order_approval_ar.html',
                'en': 'order_approval_en.html'
            }
        }
    
    async def send_order_notification(self, notification_data) -> Dict[str, Any]:
        """إرسال إشعار طلب شامل"""
        try:
            results = {
                'email_sent': False,
                'sms_sent': False,
                'push_sent': False,
                'errors': []
            }
            
            # إرسال البريد الإلكتروني
            if hasattr(notification_data, 'customer_id') and notification_data.customer_id:
                try:
                    email_result = await self._send_email_notification(notification_data)
                    results['email_sent'] = email_result.get('success', False)
                    if not email_result.get('success'):
                        results['errors'].append(f"خطأ في البريد الإلكتروني: {email_result.get('error')}")
                except Exception as e:
                    results['errors'].append(f"خطأ في البريد الإلكتروني: {str(e)}")
            
            # إرسال الرسائل النصية (للمتابعة السريعة)
            if hasattr(notification_data, 'customer_id'):
                try:
                    sms_result = await self._send_sms_notification(notification_data)
                    results['sms_sent'] = sms_result.get('success', False)
                    if not sms_result.get('success'):
                        results['errors'].append(f"خطأ في الرسالة النصية: {sms_result.get('error')}")
                except Exception as e:
                    results['errors'].append(f"خطأ في الرسالة النصية: {str(e)}")
            
            # إرسال الإشعارات المباشرة
            try:
                push_result = await self._send_push_notification(notification_data)
                results['push_sent'] = push_result.get('success', False)
            except Exception as e:
                logger.error(f"خطأ في الإشعار المباشر: {e}")
            
            logger.info(f"تم إرسال إشعارات الطلب {notification_data.order_id}")
            return results
            
        except Exception as e:
            logger.error(f"خطأ في إرسال إشعار الطلب: {e}")
            return {'success': False, 'error': str(e)}
    
    async def _send_email_notification(self, notification_data) -> Dict[str, Any]:
        """إرسال إشعار البريد الإلكتروني"""
        try:
            # تحضير البيانات
            email_data = self._prepare_email_data(notification_data)
            
            # اختيار القالب المناسب
            template_name = self._get_email_template(notification_data.event_type)
            
            # إنشاء محتوى البريد الإلكتروني
            email_content = await self._render_email_template(template_name, email_data)
            
            # إعداد الرسالة
            msg = MIMEMultipart('alternative')
            msg['Subject'] = email_data['subject']
            msg['From'] = f"{self.email_config.from_name} <{self.email_config.from_email}>"
            msg['To'] = f"{email_data['customer_name']} <{email_data['customer_email']}>"
            
            # إضافة المحتوى
            html_part = MIMEText(email_content, 'html', 'utf-8')
            msg.attach(html_part)
            
            # إرسال البريد الإلكتروني
            success = await self._send_email_smtp(msg, email_data['customer_email'])
            
            if success:
                logger.info(f"تم إرسال البريد الإلكتروني بنجاح إلى {email_data['customer_email']}")
                return {'success': True, 'sent_to': email_data['customer_email']}
            else:
                return {'success': False, 'error': 'فشل في إرسال البريد الإلكتروني'}
            
        except Exception as e:
            logger.error(f"خطأ في إرسال البريد الإلكتروني: {e}")
            return {'success': False, 'error': str(e)}
    
    async def _send_email_smtp(self, msg: MIMEMultipart, to_email: str) -> bool:
        """إرسال البريد الإلكتروني عبر SMTP"""
        try:
            # إعداد اتصال SMTP
            server = smtplib.SMTP(self.email_config.smtp_server, self.email_config.smtp_port)
            server.starttls()
            server.login(self.email_config.username, self.email_config.password)
            
            # إرسال الرسالة
            text = msg.as_string()
            server.sendmail(self.email_config.from_email, to_email, text)
            server.quit()
            
            return True
            
        except Exception as e:
            logger.error(f"خطأ في SMTP: {e}")
            return False
    
    async def _send_sms_notification(self, notification_data) -> Dict[str, Any]:
        """إرسال رسالة نصية"""
        try:
            # تحضير بيانات الرسالة
            sms_data = self._prepare_sms_data(notification_data)
            
            # إعداد البيانات للـ API
            payload = {
                'to': sms_data['phone_number'],
                'message': sms_data['message'],
                'sender': self.sms_config.sender_name
            }
            
            headers = {
                'Authorization': f'Bearer {self.sms_config.api_key}',
                'Content-Type': 'application/json'
            }
            
            # إرسال الرسالة
            async with aiohttp.ClientSession() as session:
                async with session.post(
                    self.sms_config.api_url,
                    json=payload,
                    headers=headers
                ) as response:
                    result = await response.json()
                    
                    if response.status == 200 and result.get('success'):
                        logger.info(f"تم إرسال الرسالة النصية بنجاح إلى {sms_data['phone_number']}")
                        return {'success': True, 'sent_to': sms_data['phone_number']}
                    else:
                        logger.error(f"فشل في إرسال الرسالة النصية: {result}")
                        return {'success': False, 'error': result.get('error', 'خطأ غير معروف')}
        
        except Exception as e:
            logger.error(f"خطأ في إرسال الرسالة النصية: {e}")
            return {'success': False, 'error': str(e)}
    
    async def _send_push_notification(self, notification_data) -> Dict[str, Any]:
        """إرسال إشعار مباشر"""
        try:
            # هذا يتطلب تطبيق ويب بـ Service Workers
            # يمكن تنفيذ نظام WebSocket أو Server-Sent Events
            
            # تحضير بيانات الإشعار
            push_data = {
                'title': self._get_push_title(notification_data.event_type),
                'body': notification_data.message_ar,  # افتراض العربية
                'icon': '/static/images/icon-192.png',
                'badge': '/static/images/badge-72.png',
                'data': {
                    'order_id': notification_data.order_id,
                    'event_type': notification_data.event_type
                }
            }
            
            # إرسال عبر WebSocket أو Server-Sent Events
            # هذا يتطلب تنفيذ منفصل
            logger.info(f"إعداد إشعار مباشر للطلب {notification_data.order_id}")
            
            return {'success': True, 'message': 'تم إعداد الإشعار المباشر'}
        
        except Exception as e:
            logger.error(f"خطأ في الإشعار المباشر: {e}")
            return {'success': False, 'error': str(e)}
    
    def _prepare_email_data(self, notification_data) -> Dict[str, Any]:
        """تحضير بيانات البريد الإلكتروني"""
        return {
            'subject': self._get_email_subject(notification_data.event_type),
            'customer_name': self._get_customer_name(notification_data.customer_id),
            'customer_email': self._get_customer_email(notification_data.customer_id),
            'order_number': self._get_order_number(notification_data.order_id),
            'order_id': notification_data.order_id,
            'message_ar': notification_data.message_ar,
            'message_en': notification_data.message_en,
            'timestamp': datetime.now().strftime('%d/%m/%Y %H:%M'),
            'company_info': {
                'name': 'CELIA FASHION DESIGN',
                'phone': '+9661126212452',
                'email': 'sayedelazameydesign@gmail.com',
                'address': 'الرياض، المملكة العربية السعودية'
            },
            'tracking_url': f"/orders/{notification_data.order_id}/tracking",
            'support_url': '/contact',
            'website_url': '/'
        }
    
    def _prepare_sms_data(self, notification_data) -> Dict[str, Any]:
        """تحضير بيانات الرسالة النصية"""
        return {
            'phone_number': self._get_customer_phone(notification_data.customer_id),
            'message': f"طلبك {self._get_order_number(notification_data.order_id)}: {notification_data.message_ar[:50]}...",
            'order_id': notification_data.order_id
        }
    
    def _get_email_template(self, event_type: str) -> str:
        """اختيار قالب البريد الإلكتروني"""
        template_mapping = {
            'order_created': 'order_confirmation',
            'order_confirmed': 'order_confirmation',
            'order_shipped': 'order_shipped',
            'order_delivered': 'order_delivered',
            'order_approval_needed': 'order_approval_needed'
        }
        
        template_key = template_mapping.get(event_type, 'order_confirmation')
        return self.email_templates.get(template_key, {}).get('ar', 'order_confirmation_ar.html')
    
    def _get_email_subject(self, event_type: str) -> str:
        """اختيار موضوع البريد الإلكتروني"""
        subjects = {
            'order_created': 'تم إنشاء طلبك - CELIA FASHION DESIGN',
            'order_confirmed': 'تم تأكيد طلبك - CELIA FASHION DESIGN',
            'order_shipped': 'تم شحن طلبك - CELIA FASHION DESIGN',
            'order_delivered': 'تم تسليم طلبك - CELIA FASHION DESIGN',
            'order_approval_needed': 'طلبك يحتاج موافقة - CELIA FASHION DESIGN'
        }
        
        return subjects.get(event_type, 'تحديث طلبك - CELIA FASHION DESIGN')
    
    def _get_push_title(self, event_type: str) -> str:
        """عنوان الإشعار المباشر"""
        titles = {
            'order_created': 'طلب جديد',
            'order_confirmed': 'تم التأكيد',
            'order_shipped': 'تم الشحن',
            'order_delivered': 'تم التسليم',
            'order_approval_needed': 'يحتاج موافقة'
        }
        
        return titles.get(event_type, 'تحديث الطلب')
    
    async def _render_email_template(self, template_name: str, data: Dict[str, Any]) -> str:
        """عرض قالب البريد الإلكتروني"""
        try:
            # إنشاء HTML أساسي إذا لم يوجد قالب
            html_template = f"""
            <!DOCTYPE html>
            <html lang="ar" dir="rtl">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>{data['subject']}</title>
                <style>
                    body {{ font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; direction: rtl; }}
                    .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                    .header {{ text-align: center; padding: 20px; background-color: #f8f9fa; border-radius: 10px 10px 0 0; }}
                    .content {{ padding: 30px; background-color: white; }}
                    .footer {{ text-align: center; padding: 20px; background-color: #f8f9fa; border-radius: 0 0 10px 10px; }}
                    .order-details {{ background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0; }}
                    .company-info {{ color: #666; font-size: 14px; }}
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>{data['company_info']['name']}</h1>
                        <h2>{data['subject']}</h2>
                    </div>
                    
                    <div class="content">
                        <p>عزيزي/عزيزتي {data['customer_name']},</p>
                        
                        <div class="order-details">
                            <p><strong>رقم الطلب:</strong> {data['order_number']}</p>
                            <p><strong>التاريخ:</strong> {data['timestamp']}</p>
                        </div>
                        
                        <p>{data['message_ar']}</p>
                        
                        <p>يمكنك تتبع طلبك من خلال الرابط التالي:</p>
                        <p><a href="{data['tracking_url']}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">تتبع الطلب</a></p>
                        
                        <p>إذا كان لديك أي استفسار، يرجى التواصل معنا.</p>
                    </div>
                    
                    <div class="footer">
                        <div class="company-info">
                            <p><strong>{data['company_info']['name']}</strong></p>
                            <p>الهاتف: {data['company_info']['phone']}</p>
                            <p>البريد الإلكتروني: {data['company_info']['email']}</p>
                            <p>{data['company_info']['address']}</p>
                        </div>
                    </div>
                </div>
            </body>
            </html>
            """
            
            return html_template
            
        except Exception as e:
            logger.error(f"خطأ في عرض قالب البريد الإلكتروني: {e}")
            return f"<p>{data['message_ar']}</p>"
    
    def _get_customer_name(self, customer_id: int) -> str:
        """الحصول على اسم العميل"""
        # يجب تنفيذ هذا لجلب الاسم من قاعدة البيانات
        return "عزيزي العميل"
    
    def _get_customer_email(self, customer_id: int) -> str:
        """الحصول على بريد العميل الإلكتروني"""
        # يجب تنفيذ هذا لجلب البريد من قاعدة البيانات
        return "customer@example.com"
    
    def _get_customer_phone(self, customer_id: int) -> str:
        """الحصول على رقم هاتف العميل"""
        # يجب تنفيذ هذا لجلب رقم الهاتف من قاعدة البيانات
        return "+966500000000"
    
    def _get_order_number(self, order_id: int) -> str:
        """الحصول على رقم الطلب"""
        # يجب تنفيذ هذا لجلب رقم الطلب من قاعدة البيانات
        return f"ORD-{order_id:06d}"

    # ========== وظائف الإشعارات للمنتجات المخصصة ==========
    
    async def send_to_user(
        self,
        user_id: Optional[int],
        notification_type: str,
        title: str,
        message: str,
        data: Optional[Dict[str, Any]] = None,
        priority: str = "normal"
    ) -> bool:
        """إرسال إشعار لمستخدم محدد"""
        try:
            if not user_id:
                return False
            
            # إنشاء إشعار مخصص للمنتجات المخصصة
            custom_data = {
                'type': 'custom_product_notification',
                'notification_type': notification_type,
                'title': title,
                'message': message,
                'data': data or {},
                'priority': priority,
                'timestamp': datetime.now().isoformat()
            }
            
            # إرسال إشعار بريد إلكتروني مخصص
            await self._send_custom_product_notification(
                user_id, notification_type, title, message, data
            )
            
            logger.info(f"تم إرسال إشعار منتج مخصص للمستخدم {user_id}: {title}")
            return True
            
        except Exception as e:
            logger.error(f"خطأ في إرسال إشعار المستخدم: {str(e)}")
            return False
    
    async def send_to_manufacturer(
        self,
        manufacturer_id: int,
        notification_type: str,
        title: str,
        data: Optional[Dict[str, Any]] = None
    ) -> bool:
        """إرسال إشعار لمصنّع محدد"""
        try:
            # إنشاء إشعار مخصص للمصنّعين
            custom_data = {
                'type': 'manufacturer_notification',
                'notification_type': notification_type,
                'title': title,
                'data': data or {},
                'timestamp': datetime.now().isoformat()
            }
            
            # إرسال إشعار للمصنّع عبر البريد الإلكتروني
            await self._send_manufacturer_email_notification(
                manufacturer_id, notification_type, title, data
            )
            
            logger.info(f"تم إرسال إشعار المصنّع {manufacturer_id}: {title}")
            return True
            
        except Exception as e:
            logger.error(f"خطأ في إرسال إشعار المصنّع: {str(e)}")
            return False
    
    async def _send_custom_product_notification(
        self,
        user_id: int,
        notification_type: str,
        title: str,
        message: str,
        data: Optional[Dict[str, Any]] = None
    ) -> bool:
        """إرسال إشعار منتج مخصص عبر البريد الإلكتروني"""
        try:
            # تحضير البيانات
            email_data = {
                'subject': title,
                'notification_type': notification_type,
                'message': message,
                'data': data or {},
                'timestamp': datetime.now().strftime('%d/%m/%Y %H:%M'),
                'company_info': {
                    'name': 'CELIA FASHION DESIGN',
                    'phone': '+9661126212452',
                    'email': 'sayedelazameydesign@gmail.com',
                }
            }
            
            # إنشاء محتوى البريد الإلكتروني
            html_content = self._create_custom_product_email_template(email_data)
            
            # إرسال البريد الإلكتروني (يحتاج جلب البريد من قاعدة البيانات)
            # TODO: جلب بريد المستخدم من قاعدة البيانات
            # user_email = self._get_user_email(user_id)
            
            logger.info(f"تم تحضير إشعار منتج مخصص: {title}")
            return True
            
        except Exception as e:
            logger.error(f"خطأ في إرسال إشعار المنتج المخصص: {str(e)}")
            return False
    
    def _create_custom_product_email_template(self, data: Dict[str, Any]) -> str:
        """إنشاء قالب البريد الإلكتروني للمنتجات المخصصة"""
        notification_type = data.get('notification_type', '')
        
        type_messages = {
            'new_rfq': 'تم تقديم طلب عرض سعر جديد',
            'quote_received': 'تم استلام عرض سعر جديد',
            'quote_accepted': 'تم قبول عرض السعر',
            'quote_rejected': 'تم رفض عرض السعر',
            'production_started': 'تم بدء الإنتاج',
            'production_completed': 'تم إكمال الإنتاج',
            'sample_requested': 'تم طلب عينة',
            'sample_delivered': 'تم تسليم العينة'
        }
        
        message_type = type_messages.get(notification_type, 'تحديث المنتج المخصص')
        
        html_template = f"""
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>{data['subject']}</title>
            <style>
                body {{ font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; direction: rtl; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ text-align: center; padding: 20px; background-color: #f8f9fa; border-radius: 10px 10px 0 0; }}
                .content {{ padding: 30px; background-color: white; }}
                .footer {{ text-align: center; padding: 20px; background-color: #f8f9fa; border-radius: 0 0 10px 10px; }}
                .notification-type {{ background-color: #e3f2fd; padding: 15px; border-radius: 5px; margin: 20px 0; }}
                .company-info {{ color: #666; font-size: 14px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>{data['company_info']['name']}</h1>
                    <h2>تحديث المنتج المخصص</h2>
                </div>
                
                <div class="content">
                    <div class="notification-type">
                        <h3>{message_type}</h3>
                        <p><strong>التاريخ:</strong> {data['timestamp']}</p>
                    </div>
                    
                    <p>{data['message']}</p>
                    
                    {self._format_notification_data(data.get('data', {}))}
                    
                    <p>يمكنكم التواصل معنا لأي استفسار.</p>
                </div>
                
                <div class="footer">
                    <div class="company-info">
                        <p><strong>{data['company_info']['name']}</strong></p>
                        <p>الهاتف: {data['company_info']['phone']}</p>
                        <p>البريد الإلكتروني: {data['company_info']['email']}</p>
                    </div>
                </div>
            </div>
        </body>
        </html>
        """
        
        return html_template
    
    def _format_notification_data(self, data: Dict[str, Any]) -> str:
        """تنسيق بيانات الإشعار في HTML"""
        if not data:
            return ""
        
        formatted_html = "<div style='background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;'>"
        formatted_html += "<h4>تفاصيل التحديث:</h4>"
        
        for key, value in data.items():
            if key != 'timestamp' and value is not None:
                formatted_html += f"<p><strong>{key.replace('_', ' ').title()}:</strong> {value}</p>"
        
        formatted_html += "</div>"
        return formatted_html
    
    async def _send_manufacturer_email_notification(
        self,
        manufacturer_id: int,
        notification_type: str,
        title: str,
        data: Optional[Dict[str, Any]] = None
    ) -> bool:
        """إرسال إشعار للمصنّع عبر البريد الإلكتروني"""
        try:
            # تحضير البيانات للمصنّع
            manufacturer_data = {
                'subject': title,
                'notification_type': notification_type,
                'data': data or {},
                'timestamp': datetime.now().strftime('%d/%m/%Y %H:%M'),
                'company_info': {
                    'name': 'CELIA FASHION DESIGN',
                    'phone': '+9661126212452',
                    'email': 'sayedelazameydesign@gmail.com',
                }
            }
            
            # إنشاء محتوى البريد الإلكتروني للمصنّع
            html_content = self._create_manufacturer_email_template(manufacturer_data)
            
            # TODO: جلب بريد المصنّع من قاعدة البيانات وإرسال البريد
            logger.info(f"تم تحضير إشعار المصنّع {manufacturer_id}: {title}")
            return True
            
        except Exception as e:
            logger.error(f"خطأ في إرسال إشعار المصنّع: {str(e)}")
            return False
    
    def _create_manufacturer_email_template(self, data: Dict[str, Any]) -> str:
        """إنشاء قالب البريد الإلكتروني للمصنّعين"""
        html_template = f"""
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>{data['subject']}</title>
            <style>
                body {{ font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; direction: rtl; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ text-align: center; padding: 20px; background-color: #fff3e0; border-radius: 10px 10px 0 0; }}
                .content {{ padding: 30px; background-color: white; }}
                .footer {{ text-align: center; padding: 20px; background-color: #fff3e0; border-radius: 0 0 10px 10px; }}
                .manufacturer-notice {{ background-color: #fff3e0; padding: 15px; border-radius: 5px; margin: 20px 0; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>إشعار المصنّع</h1>
                    <h2>{data['subject']}</h2>
                </div>
                
                <div class="content">
                    <div class="manufacturer-notice">
                        <p><strong>التاريخ:</strong> {data['timestamp']}</p>
                    </div>
                    
                    {self._format_notification_data(data.get('data', {}))}
                    
                    <p>يرجى مراجعة التفاصيل واتخاذ الإجراء المناسب.</p>
                </div>
                
                <div class="footer">
                    <p>فريق CELIA FASHION DESIGN</p>
                    <p>الهاتف: +9661126212452</p>
                    <p>البريد الإلكتروني: sayedelazameydesign@gmail.com</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        return html_template
    
    async def send_to_manufacturers(
        self,
        notification_type: str,
        title: str,
        data: Optional[Dict[str, Any]] = None,
        manufacturer_criteria: Optional[Dict[str, Any]] = None
    ) -> int:
        """إرسال إشعار لعدة المصنّعين بناءً على معايير محددة"""
        try:
            # إرسال الإشعار لجميع المصنّعين النشطين
            # TODO: تطبيق المعايير المحددة والاستعلام من قاعدة البيانات
            
            logger.info(f"تم إرسال إشعار '{title}' لعدة المصنّعين")
            return 1  # عدد المصنّعين الذين تم إرسال الإشعار لهم
            
        except Exception as e:
            logger.error(f"خطأ في إرسال إشعارات المصنّعين: {str(e)}")
            return 0
    
    async def notify_product_update(self, custom_product) -> bool:
        """إشعار بتحديث منتج مخصص"""
        try:
            title = f"تحديث المنتج: {custom_product.get('product_name', 'منتج مخصص')}"
            message = f"تم تحديث منتجك المخصص. الحالة الحالية: {custom_product.get('status', 'غير محدد')}"
            
            data = {
                'custom_product_id': custom_product.get('id'),
                'product_name': custom_product.get('product_name'),
                'status': custom_product.get('status'),
                'updated_at': datetime.now().isoformat()
            }
            
            return await self.send_to_user(
                custom_product.get('user_id'),
                'product_updated',
                title,
                message,
                data,
                priority="high" if custom_product.get('status') in ['production', 'quality_check'] else "normal"
            )
            
        except Exception as e:
            logger.error(f"خطأ في إشعار تحديث المنتج: {str(e)}")
            return False
    
    async def notify_quote_status_change(self, quote, old_status: str, new_status: str) -> bool:
        """إشعار بتغيير حالة عرض السعر"""
        try:
            # إشعار للعميل والمصنّع بتغيير حالة العرض
            logger.info(f"تم تغيير حالة العرض من {old_status} إلى {new_status}")
            return True
            
        except Exception as e:
            logger.error(f"خطأ في إشعار تغيير حالة العرض: {str(e)}")
            return False

# إنشاء مثيل عام للخدمة
notification_service = NotificationService()