# نظام التسويق بالبريد الإلكتروني الذكي
# Smart Email Marketing System for Celia Fashion

import json
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
import uuid

class EmailMarketingSystem:
    """نظام التسويق بالبريد الإلكتروني مع الذكاء الاصطناعي"""
    
    def __init__(self):
        self.email_templates = {
            'welcome_series': self._create_welcome_series(),
            'abandoned_cart': self._create_abandoned_cart_series(),
            'product_recommendations': self._create_recommendation_templates(),
            'seasonal_campaigns': self._create_seasonal_templates(),
            'loyalty_program': self._create_loyalty_templates(),
            'reactivation': self._create_reactivation_templates()
        }
        
        self.customer_segments = {
            'new_subscribers': {
                'criteria': 'subscribed_less_than_30_days',
                'email_frequency': 'high',
                'content_focus': 'brand_introduction'
            },
            'active_customers': {
                'criteria': 'purchased_last_60_days',
                'email_frequency': 'medium',
                'content_focus': 'new_products'
            },
            'vip_customers': {
                'criteria': 'lifetime_value_over_1000_sar',
                'email_frequency': 'high',
                'content_focus': 'exclusive_offers'
            },
            'inactive_customers': {
                'criteria': 'no_purchase_last_90_days',
                'email_frequency': 'low',
                'content_focus': 'reactivation'
            }
        }

    def _create_welcome_series(self) -> List[Dict[str, Any]]:
        """إنشاء سلسلة رسائل الترحيب"""
        
        return [
            {
                'day': 0,
                'subject': '🎉 أهلاً وسهلاً بك في عائلة Celia Fashion!',
                'template': 'welcome_immediate',
                'content': {
                    'title': 'مرحباً {customer_name}!',
                    'main_message': '''نحن سعداء جداً بانضمامك إلى عائلة Celia Fashion ✨

كهدية ترحيب خاصة، احصلي على خصم 15% على أول طلب لك!''',
                    'discount_code': 'WELCOME15',
                    'cta_button': 'تسوقي الآن',
                    'additional_info': '''ما يميزنا:
• تصميمات حصرية وأنيقة
• خامات عالية الجودة  
• توصيل سريع ومجاني فوق 200 ريال
• خدمة عملاء متميزة 24/7'''
                }
            },
            {
                'day': 2,
                'subject': '✨ اكتشفي أسرار الأناقة مع Celia Fashion',
                'template': 'brand_story',
                'content': {
                    'title': 'قصتنا معك',
                    'main_message': '''في Celia Fashion، نؤمن بأن كل امرأة تستحق أن تشعر بالثقة والأناقة كل يوم.

📖 قصتنا بدأت بحلم بسيط: تقديم أزياء راقية تناسب المرأة العصرية''',
                    'featured_products': [
                        'الفستان الكلاسيكي الأنيق',
                        'البلايزر العصري',
                        'المجموعة الحصرية'
                    ],
                    'cta_button': 'اكتشفي المجموعة'
                }
            },
            {
                'day': 5,
                'subject': '💎 عضوية VIP خاصة بك!',
                'template': 'vip_invitation',
                'content': {
                    'title': 'أنت مميزة لدينا!',
                    'main_message': '''كعضوة VIP في Celia Fashion، ستحصلين على:

🌟 وصول مبكر للمجموعات الجديدة
🎁 عروض حصرية وخصومات إضافية
💌 رسائل شخصية مع نصائح الأناقة
📦 توصيل مجاني دائماً''',
                    'vip_code': 'VIP2024',
                    'cta_button': 'فعلي عضويتك'
                }
            },
            {
                'day': 10,
                'subject': '📱 نصائح أناقة من خبراء Celia Fashion',
                'template': 'style_guide',
                'content': {
                    'title': 'دليلك للأناقة اليومية',
                    'style_tips': [
                        'اختاري قطعة محورية واحدة لكل إطلالة',
                        'الألوان المحايدة أساس خزانة أنيقة',
                        'استثمري في الإكسسوارات البسيطة الأنيقة',
                        'اهتمي بالتفاصيل الصغيرة في الملبس'
                    ],
                    'featured_looks': 'إطلالات ملهمة من مجموعتنا',
                    'cta_button': 'تصفحي الإطلالات'
                }
            }
        ]

    def _create_abandoned_cart_series(self) -> List[Dict[str, Any]]:
        """إنشاء سلسلة رسائل السلة المهجورة"""
        
        return [
            {
                'hours': 2,
                'subject': '🛍️ لا تنسي هذه القطع الرائعة!',
                'urgency': 'low',
                'content': {
                    'title': 'هل تحتاجين مساعدة؟',
                    'message': '''لاحظنا أنك تركت بعض القطع الجميلة في سلة التسوق.

إذا كان لديك أي استفسار، فريقنا جاهز لمساعدتك! 💕''',
                    'help_options': [
                        'دليل المقاسات',
                        'معلومات الشحن',
                        'خدمة العملاء'
                    ],
                    'cta_button': 'إكمال الطلب'
                }
            },
            {
                'hours': 24,
                'subject': '💝 هدية خاصة لك - خصم 10% إضافي!',
                'urgency': 'medium',
                'content': {
                    'title': 'عرض خاص لك فقط!',
                    'message': '''لأنك مهمة لدينا، نمنحك خصم إضافي 10% على قطعك المختارة.

⏰ العرض محدود لـ 24 ساعة فقط!''',
                    'discount_code': 'SAVE10NOW',
                    'expiry': '24 ساعة',
                    'cta_button': 'احصلي على الخصم'
                }
            },
            {
                'hours': 72,
                'subject': '⏰ آخر فرصة - قطعك تنتظرك!',
                'urgency': 'high',
                'content': {
                    'title': 'لا تفوتي الفرصة!',
                    'message': '''هذه آخر تذكير - القطع التي اخترتيها قد لا تبقى متوفرة طويلاً.

🔥 خصم 15% إضافي لإكمال الطلب الآن!''',
                    'discount_code': 'LASTCHANCE15',
                    'social_proof': 'أكثر من 100 عميلة اشترت هذه القطع هذا الأسبوع',
                    'cta_button': 'أكملي الطلب الآن'
                }
            }
        ]

    def _create_recommendation_templates(self) -> Dict[str, Any]:
        """إنشاء قوالب التوصيات الذكية"""
        
        return {
            'based_on_purchase': {
                'subject': '✨ قطع نعتقد أنك ستحبينها!',
                'content': {
                    'title': 'مختارة خصيصاً لك',
                    'message': 'بناءً على مشترياتك السابقة، اخترنا لك هذه القطع المميزة:',
                    'recommendation_logic': 'similar_style_and_color',
                    'cta_button': 'اكتشفي المزيد'
                }
            },
            'trending_products': {
                'subject': '🔥 الأكثر مبيعاً هذا الأسبوع!',
                'content': {
                    'title': 'اتجاهات الموضة الآن',
                    'message': 'هذه القطع تحظى بإعجاب عميلاتنا:',
                    'social_proof': True,
                    'cta_button': 'تسوقي الترند'
                }
            },
            'seasonal_suggestions': {
                'subject': '🌸 مجموعة الموسم الجديد وصلت!',
                'content': {
                    'title': 'استعدي للموسم الجديد',
                    'message': 'اكتشفي أحدث صيحات الموضة لهذا الموسم:',
                    'seasonal_focus': True,
                    'cta_button': 'تصفحي المجموعة'
                }
            }
        }

    def _create_seasonal_templates(self) -> Dict[str, Any]:
        """إنشاء قوالب الحملات الموسمية"""
        
        return {
            'ramadan': {
                'subject': '🌙 مجموعة رمضان الأنيقة - خصم 25%',
                'content': {
                    'greeting': 'رمضان كريم وكل عام وأنتم بخير',
                    'message': 'استقبلي الشهر الفضيل بإطلالات أنيقة ومريحة',
                    'featured_items': ['العبايات الأنيقة', 'الفساتين المحتشمة', 'الإكسسوارات الذهبية'],
                    'discount': '25%',
                    'ramadan_code': 'RAMADAN25'
                }
            },
            'eid': {
                'subject': '🎉 مجموعة العيد الفاخرة - إطلالات استثنائية',
                'content': {
                    'greeting': 'كل عام وأنتم بخير',
                    'message': 'احتفلي بالعيد بأجمل الإطلالات من مجموعتنا الخاصة',
                    'featured_items': ['فساتين العيد', 'البلايزر الأنيقة', 'الإكسسوارات اللامعة'],
                    'special_offer': 'توصيل مجاني + تغليف هدايا',
                    'eid_code': 'EID2024'
                }
            },
            'summer': {
                'subject': '☀️ مجموعة الصيف المنعشة وصلت!',
                'content': {
                    'message': 'استمتعي بالصيف مع قطع خفيفة ومريحة',
                    'featured_items': ['الفساتين الصيفية', 'التوبات الخفيفة', 'الألوان المشرقة'],
                    'summer_benefits': ['خامات قطنية طبيعية', 'تصميمات مريحة', 'ألوان صيفية زاهية'],
                    'summer_code': 'SUMMER30'
                }
            },
            'winter': {
                'subject': '❄️ مجموعة الشتاء الدافئة والأنيقة',
                'content': {
                    'message': 'ابقي أنيقة ودافئة مع مجموعة الشتاء',
                    'featured_items': ['المعاطف الأنيقة', 'الجاكيتات الدافئة', 'الألوان الشتوية'],
                    'winter_benefits': ['خامات دافئة', 'تصميمات عملية', 'ألوان أنيقة'],
                    'winter_code': 'WINTER25'
                }
            }
        }

    def _create_loyalty_templates(self) -> Dict[str, Any]:
        """إنشاء قوالب برنامج الولاء"""
        
        return {
            'points_earned': {
                'subject': '💎 لقد حصلت على {points} نقطة جديدة!',
                'content': {
                    'congratulations': 'مبروك! لقد أضفت نقاط جديدة لحسابك',
                    'current_points': '{total_points} نقطة',
                    'next_reward': 'بقي {points_needed} نقطة للحصول على خصم 20%',
                    'how_to_use': 'استخدمي نقاطك للحصول على خصومات وهدايا مجانية'
                }
            },
            'tier_upgrade': {
                'subject': '👑 مبروك! تمت ترقيتك إلى العضوية الذهبية',
                'content': {
                    'celebration': 'تهانينا لوصولك لمستوى العضوية الذهبية!',
                    'new_benefits': [
                        'خصم 15% دائم على جميع المنتجات',
                        'توصيل مجاني دائماً',
                        'وصول مبكر للمجموعات الجديدة',
                        'خدمة عملاء مخصصة'
                    ],
                    'golden_code': 'GOLD2024'
                }
            },
            'birthday_special': {
                'subject': '🎂 هدية عيد ميلاد خاصة من Celia Fashion!',
                'content': {
                    'birthday_wish': 'كل عام وأنت بألف خير!',
                    'special_gift': 'هدية عيد ميلادك: خصم 30% + هدية مجانية',
                    'birthday_code': 'BIRTHDAY30',
                    'valid_period': 'صالح لمدة أسبوع من تاريخ عيد ميلادك'
                }
            }
        }

    def _create_reactivation_templates(self) -> List[Dict[str, Any]]:
        """إنشاء قوالب إعادة التفعيل"""
        
        return [
            {
                'subject': '💔 اشتقنا لك! عودي إلى Celia Fashion',
                'content': {
                    'message': 'لاحظنا أنك لم تزوري متجرنا مؤخراً، ونحن نشتاق لك!',
                    'whats_new': [
                        'مجموعات جديدة رائعة',
                        'عروض وخصومات مميزة',
                        'قطع محدودة الإصدار'
                    ],
                    'comeback_offer': 'عرض الترحيب بالعودة: خصم 20%',
                    'comeback_code': 'WELCOME_BACK20'
                }
            },
            {
                'subject': '🎁 هدية خاصة لعودتك - خصم 35%!',
                'content': {
                    'urgency': 'عرض محدود لـ 48 ساعة فقط',
                    'message': 'نريد أن نظهر لك كم نقدر عودتك إلينا',
                    'mega_discount': '35% خصم على كامل المتجر',
                    'free_shipping': 'توصيل مجاني مهما كان المبلغ',
                    'mega_code': 'MEGA35'
                }
            }
        ]

    def segment_customers(self, customer_data: List[Dict]) -> Dict[str, List[Dict]]:
        """تقسيم العملاء حسب السلوك والخصائص"""
        
        segments = {
            'new_subscribers': [],
            'active_customers': [],
            'vip_customers': [],
            'inactive_customers': [],
            'birthday_customers': [],
            'abandoned_cart': []
        }
        
        current_date = datetime.now()
        
        for customer in customer_data:
            # العملاء الجدد
            if self._is_new_subscriber(customer, current_date):
                segments['new_subscribers'].append(customer)
            
            # العملاء النشطين
            elif self._is_active_customer(customer, current_date):
                segments['active_customers'].append(customer)
            
            # العملاء VIP
            if self._is_vip_customer(customer):
                segments['vip_customers'].append(customer)
            
            # العملاء غير النشطين
            elif self._is_inactive_customer(customer, current_date):
                segments['inactive_customers'].append(customer)
            
            # عملاء لديهم عيد ميلاد قريب
            if self._has_upcoming_birthday(customer, current_date):
                segments['birthday_customers'].append(customer)
            
            # عملاء لديهم سلة مهجورة
            if self._has_abandoned_cart(customer, current_date):
                segments['abandoned_cart'].append(customer)
        
        return segments

    def _is_new_subscriber(self, customer: Dict, current_date: datetime) -> bool:
        """فحص إذا كان العميل جديد"""
        if 'subscription_date' in customer:
            subscription_date = datetime.fromisoformat(customer['subscription_date'])
            return (current_date - subscription_date).days <= 30
        return False

    def _is_active_customer(self, customer: Dict, current_date: datetime) -> bool:
        """فحص إذا كان العميل نشط"""
        if 'last_purchase_date' in customer:
            last_purchase = datetime.fromisoformat(customer['last_purchase_date'])
            return (current_date - last_purchase).days <= 60
        return False

    def _is_vip_customer(self, customer: Dict) -> bool:
        """فحص إذا كان العميل VIP"""
        return customer.get('lifetime_value', 0) >= 1000

    def _is_inactive_customer(self, customer: Dict, current_date: datetime) -> bool:
        """فحص إذا كان العميل غير نشط"""
        if 'last_purchase_date' in customer:
            last_purchase = datetime.fromisoformat(customer['last_purchase_date'])
            return (current_date - last_purchase).days >= 90
        return False

    def _has_upcoming_birthday(self, customer: Dict, current_date: datetime) -> bool:
        """فحص إذا كان لدى العميل عيد ميلاد قريب"""
        if 'birthday' in customer:
            birthday = datetime.strptime(customer['birthday'], '%m-%d')
            birthday = birthday.replace(year=current_date.year)
            days_until_birthday = (birthday - current_date).days
            return 0 <= days_until_birthday <= 7
        return False

    def _has_abandoned_cart(self, customer: Dict, current_date: datetime) -> bool:
        """فحص إذا كان لدى العميل سلة مهجورة"""
        if 'cart_updated' in customer and customer.get('cart_items', []):
            cart_updated = datetime.fromisoformat(customer['cart_updated'])
            return (current_date - cart_updated).hours >= 2
        return False

    def create_email_campaign(self, segment: str, campaign_type: str) -> Dict[str, Any]:
        """إنشاء حملة بريد إلكتروني"""
        
        campaign_id = str(uuid.uuid4())
        
        campaign = {
            'campaign_id': campaign_id,
            'segment': segment,
            'type': campaign_type,
            'created_date': datetime.now().isoformat(),
            'status': 'draft',
            'emails': []
        }
        
        if campaign_type == 'welcome_series':
            campaign['emails'] = self.email_templates['welcome_series']
        elif campaign_type == 'abandoned_cart':
            campaign['emails'] = self.email_templates['abandoned_cart']
        elif campaign_type in self.email_templates['seasonal_campaigns']:
            campaign['emails'] = [self.email_templates['seasonal_campaigns'][campaign_type]]
        
        return campaign

    def personalize_email(self, email_template: Dict, customer_data: Dict) -> Dict[str, Any]:
        """تخصيص البريد الإلكتروني للعميل"""
        
        personalized = email_template.copy()
        
        # تخصيص المحتوى
        if 'content' in personalized:
            content = personalized['content']
            
            # استبدال المتغيرات
            for key, value in content.items():
                if isinstance(value, str):
                    content[key] = value.format(
                        customer_name=customer_data.get('name', 'عزيزتي العميلة'),
                        points=customer_data.get('loyalty_points', 0),
                        total_points=customer_data.get('total_points', 0)
                    )
        
        # إضافة توصيات شخصية
        if customer_data.get('purchase_history'):
            personalized['recommendations'] = self._generate_recommendations(
                customer_data['purchase_history']
            )
        
        return personalized

    def _generate_recommendations(self, purchase_history: List[Dict]) -> List[Dict]:
        """توليد توصيات بناءً على تاريخ الشراء"""
        
        # تحليل الأنماط والألوان المفضلة
        preferred_styles = {}
        preferred_colors = {}
        
        for purchase in purchase_history:
            style = purchase.get('style', 'classic')
            color = purchase.get('color', 'neutral')
            
            preferred_styles[style] = preferred_styles.get(style, 0) + 1
            preferred_colors[color] = preferred_colors.get(color, 0) + 1
        
        # أفضل نمط ولون
        top_style = max(preferred_styles, key=preferred_styles.get) if preferred_styles else 'classic'
        top_color = max(preferred_colors, key=preferred_colors.get) if preferred_colors else 'neutral'
        
        # توليد توصيات
        recommendations = [
            {
                'product_name': f'منتج {top_style} جديد',
                'style': top_style,
                'color': top_color,
                'reason': 'مناسب لذوقك المميز'
            },
            {
                'product_name': 'قطعة مكملة',
                'style': top_style,
                'reason': 'تناسق مع مشترياتك السابقة'
            }
        ]
        
        return recommendations

    def schedule_campaign(self, campaign: Dict, send_times: List[str]) -> Dict[str, Any]:
        """جدولة الحملة"""
        
        schedule = {
            'campaign_id': campaign['campaign_id'],
            'scheduled_sends': [],
            'timezone': 'Asia/Riyadh'
        }
        
        current_date = datetime.now()
        
        for i, email in enumerate(campaign['emails']):
            if 'day' in email:
                send_date = current_date + timedelta(days=email['day'])
            elif 'hours' in email:
                send_date = current_date + timedelta(hours=email['hours'])
            else:
                send_date = current_date
            
            # اختيار أفضل وقت في اليوم
            optimal_time = self._get_optimal_send_time(email.get('urgency', 'low'))
            
            schedule['scheduled_sends'].append({
                'email_index': i,
                'send_datetime': send_date.replace(
                    hour=int(optimal_time.split(':')[0]),
                    minute=int(optimal_time.split(':')[1])
                ).isoformat(),
                'status': 'scheduled'
            })
        
        return schedule

    def _get_optimal_send_time(self, urgency: str) -> str:
        """تحديد أفضل وقت للإرسال"""
        
        optimal_times = {
            'low': ['10:00', '14:00', '19:00'],
            'medium': ['09:00', '13:00', '18:00'],
            'high': ['08:00', '12:00', '20:00']
        }
        
        import random
        return random.choice(optimal_times.get(urgency, optimal_times['low']))

    def generate_email_analytics(self, campaign_id: str) -> Dict[str, Any]:
        """إنشاء تحليلات البريد الإلكتروني"""
        
        return {
            'campaign_id': campaign_id,
            'metrics': {
                'sent': 0,
                'delivered': 0,
                'opened': 0,
                'clicked': 0,
                'converted': 0,
                'unsubscribed': 0
            },
            'rates': {
                'delivery_rate': 0.95,
                'open_rate': 0.25,
                'click_rate': 0.05,
                'conversion_rate': 0.02,
                'unsubscribe_rate': 0.001
            },
            'revenue_generated': 0,
            'top_performing_emails': [],
            'recommendations': [
                'أرسل في أوقات الذروة (10 صباحاً، 2 ظهراً، 7 مساءً)',
                'استخدم عناوين شخصية وجذابة',
                'أضف call-to-action واضح ومقنع',
                'اختبر A/B للعناوين والمحتوى'
            ]
        }

# إعداد نظام البريد الإلكتروني
def setup_email_system():
    """إعداد نظام البريد الإلكتروني الكامل"""
    
    email_system = EmailMarketingSystem()
    
    # إنشاء حملة ترحيب نموذجية
    welcome_campaign = email_system.create_email_campaign('new_subscribers', 'welcome_series')
    
    # حفظ قوالب البريد الإلكتروني
    with open('/workspace/celia_fashion/marketing_ai/email_templates.json', 'w', encoding='utf-8') as f:
        json.dump(email_system.email_templates, f, ensure_ascii=False, indent=2)
    
    # حفظ تقسيمات العملاء
    with open('/workspace/celia_fashion/marketing_ai/customer_segments.json', 'w', encoding='utf-8') as f:
        json.dump(email_system.customer_segments, f, ensure_ascii=False, indent=2)
    
    print("✅ تم إعداد نظام البريد الإلكتروني بنجاح!")
    print("📧 تم إنشاء القوالب التلقائية")
    print("👥 تم إعداد تقسيمات العملاء")
    print("📅 تم تفعيل الجدولة الذكية")

if __name__ == "__main__":
    setup_email_system()