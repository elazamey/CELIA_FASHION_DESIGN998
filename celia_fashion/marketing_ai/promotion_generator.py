# مُنشئ العروض الترويجية الذكية
# Smart Promotion Generator for Celia Fashion

import json
import random
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
from enum import Enum
import uuid

class PromotionType(Enum):
    PERCENTAGE_DISCOUNT = "percentage_discount"
    FIXED_AMOUNT_DISCOUNT = "fixed_amount_discount"
    BOGO = "buy_one_get_one"
    FREE_SHIPPING = "free_shipping"
    BUNDLE_DEAL = "bundle_deal"
    LOYALTY_POINTS = "loyalty_points_multiplier"
    SEASONAL_SALE = "seasonal_sale"
    FLASH_SALE = "flash_sale"

class TargetAudience(Enum):
    ALL_CUSTOMERS = "all_customers"
    NEW_CUSTOMERS = "new_customers"
    VIP_CUSTOMERS = "vip_customers"
    INACTIVE_CUSTOMERS = "inactive_customers"
    BIRTHDAY_CUSTOMERS = "birthday_customers"
    CART_ABANDONERS = "cart_abandoners"

class PromotionGenerator:
    """مولد العروض الترويجية الذكية والشخصية"""
    
    def __init__(self):
        self.promotion_templates = {
            PromotionType.PERCENTAGE_DISCOUNT: {
                'name_templates': [
                    'خصم {discount}% على {category}',
                    'عرض {season} - {discount}% خصم',
                    'خصم خاص {discount}% لعضوات {tier}'
                ],
                'description_templates': [
                    'احصلي على خصم {discount}% على جميع منتجات {category}',
                    'عرض محدود! خصم {discount}% على مجموعة {collection}',
                    'خصم استثنائي {discount}% لفترة محدودة فقط'
                ]
            },
            PromotionType.BOGO: {
                'name_templates': [
                    'اشتري قطعة واحصلي على أخرى مجاناً',
                    'عرض 2×1 على {category}',
                    'اشتري {item1} واحصلي على {item2} مجاناً'
                ],
                'description_templates': [
                    'اشتري أي قطعة من {category} واحصلي على قطعة أخرى مجاناً',
                    'عرض خاص: قطعتان بسعر قطعة واحدة',
                    'فرصة ذهبية لتجديد خزانتك بنصف التكلفة'
                ]
            },
            PromotionType.FLASH_SALE: {
                'name_templates': [
                    'عرض خاطف - {hours} ساعات فقط!',
                    'تخفيضات البرق - {discount}% لـ {hours} ساعة',
                    'عرض اليوم الواحد - خصم {discount}%'
                ],
                'description_templates': [
                    'سارعي! عرض لمدة {hours} ساعة فقط',
                    'خصم {discount}% لفترة محدودة جداً',
                    'فرصة لن تتكرر - عرض خاطف حصري'
                ]
            }
        }
        
        self.seasonal_campaigns = {
            'ramadan': {
                'theme': 'رمضان كريم',
                'colors': ['#FFD700', '#4169E1', '#2E8B57'],
                'keywords': ['رمضان', 'الشهر الفضيل', 'إفطار', 'سحور'],
                'typical_discounts': [20, 25, 30],
                'duration_days': [7, 10, 14, 30]
            },
            'eid': {
                'theme': 'عيد سعيد',
                'colors': ['#FF69B4', '#FFD700', '#32CD32'],
                'keywords': ['عيد', 'فرحة', 'احتفال', 'عيدية'],
                'typical_discounts': [25, 30, 35, 40],
                'duration_days': [3, 5, 7]
            },
            'summer': {
                'theme': 'صيف منعش',
                'colors': ['#87CEEB', '#FFE4B5', '#98FB98'],
                'keywords': ['صيف', 'عطلة', 'شمس', 'بحر'],
                'typical_discounts': [15, 20, 25, 30],
                'duration_days': [14, 21, 30, 60]
            },
            'winter': {
                'theme': 'شتاء دافئ',
                'colors': ['#B0C4DE', '#F5F5DC', '#DDA0DD'],
                'keywords': ['شتاء', 'دفء', 'راحة', 'أناقة'],
                'typical_discounts': [20, 25, 30],
                'duration_days': [14, 21, 30]
            },
            'back_to_work': {
                'theme': 'العودة للعمل',
                'colors': ['#2F4F4F', '#D2691E', '#4682B4'],
                'keywords': ['عمل', 'مهنية', 'أناقة', 'ثقة'],
                'typical_discounts': [15, 20, 25],
                'duration_days': [10, 14, 21]
            }
        }
        
        self.audience_preferences = {
            TargetAudience.NEW_CUSTOMERS: {
                'preferred_discounts': [10, 15, 20],
                'promotion_types': [PromotionType.PERCENTAGE_DISCOUNT, PromotionType.FREE_SHIPPING],
                'messaging_tone': 'ترحيبي ومشجع',
                'urgency_level': 'متوسط'
            },
            TargetAudience.VIP_CUSTOMERS: {
                'preferred_discounts': [25, 30, 35],
                'promotion_types': [PromotionType.PERCENTAGE_DISCOUNT, PromotionType.BUNDLE_DEAL],
                'messaging_tone': 'حصري وفاخر',
                'urgency_level': 'منخفض'
            },
            TargetAudience.INACTIVE_CUSTOMERS: {
                'preferred_discounts': [20, 25, 30, 35],
                'promotion_types': [PromotionType.PERCENTAGE_DISCOUNT, PromotionType.FLASH_SALE],
                'messaging_tone': 'جذاب ومُلحّ',
                'urgency_level': 'عالي'
            },
            TargetAudience.CART_ABANDONERS: {
                'preferred_discounts': [10, 15, 20],
                'promotion_types': [PromotionType.PERCENTAGE_DISCOUNT, PromotionType.FREE_SHIPPING],
                'messaging_tone': 'مساعد ومحفز',
                'urgency_level': 'عالي'
            }
        }

    def create_smart_promotion(self, 
                             promotion_type: PromotionType,
                             target_audience: TargetAudience,
                             context: Dict[str, Any] = None) -> Dict[str, Any]:
        """إنشاء عرض ترويجي ذكي"""
        
        context = context or {}
        
        # تحديد معاملات العرض
        audience_prefs = self.audience_preferences.get(target_audience, {})
        discount_options = audience_prefs.get('preferred_discounts', [15, 20, 25])
        
        promotion = {
            'promotion_id': str(uuid.uuid4()),
            'type': promotion_type.value,
            'target_audience': target_audience.value,
            'created_at': datetime.now().isoformat(),
            'status': 'draft'
        }
        
        # إنشاء تفاصيل العرض حسب النوع
        if promotion_type == PromotionType.PERCENTAGE_DISCOUNT:
            promotion.update(self._create_percentage_discount(discount_options, context))
        elif promotion_type == PromotionType.BOGO:
            promotion.update(self._create_bogo_offer(context))
        elif promotion_type == PromotionType.FLASH_SALE:
            promotion.update(self._create_flash_sale(discount_options, context))
        elif promotion_type == PromotionType.BUNDLE_DEAL:
            promotion.update(self._create_bundle_deal(context))
        elif promotion_type == PromotionType.FREE_SHIPPING:
            promotion.update(self._create_free_shipping_offer(context))
        
        # إضافة معلومات الجمهور المستهدف
        promotion['audience_details'] = self._get_audience_details(target_audience)
        
        # إنشاء الرسائل التسويقية
        promotion['marketing_messages'] = self._generate_marketing_messages(promotion, audience_prefs)
        
        # تحديد الجدولة المثلى
        promotion['optimal_schedule'] = self._determine_optimal_schedule(promotion_type, target_audience)
        
        return promotion

    def _create_percentage_discount(self, discount_options: List[int], context: Dict[str, Any]) -> Dict[str, Any]:
        """إنشاء عرض خصم بالنسبة المئوية"""
        
        discount = random.choice(discount_options)
        category = context.get('category', 'جميع المنتجات')
        
        return {
            'discount_percentage': discount,
            'category': category,
            'min_purchase': context.get('min_purchase', 100),
            'max_discount': context.get('max_discount', 500),
            'name': f'خصم {discount}% على {category}',
            'description': f'احصلي على خصم {discount}% على جميع منتجات {category}',
            'terms_conditions': [
                f'خصم {discount}% على المنتجات المختارة',
                f'حد أدنى للشراء {context.get("min_purchase", 100)} ريال',
                'لا يُجمع مع عروض أخرى',
                'صالح للاستخدام مرة واحدة فقط'
            ]
        }

    def _create_bogo_offer(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """إنشاء عرض اشتري واحد واحصل على آخر مجاناً"""
        
        category = context.get('category', 'منتجات مختارة')
        
        return {
            'offer_type': 'buy_one_get_one',
            'category': category,
            'free_item_value': context.get('free_item_max_value', 'الأقل سعراً'),
            'name': f'اشتري قطعة واحصلي على أخرى مجاناً - {category}',
            'description': f'اشتري أي قطعة من {category} واحصلي على قطعة أخرى مجاناً',
            'terms_conditions': [
                'العرض يشمل قطعتين من نفس الفئة',
                'القطعة المجانية هي الأقل سعراً',
                'لا يُجمع مع عروض أخرى',
                'العرض ساري على المنتجات المحددة فقط'
            ]
        }

    def _create_flash_sale(self, discount_options: List[int], context: Dict[str, Any]) -> Dict[str, Any]:
        """إنشاء عرض خاطف"""
        
        discount = random.choice(discount_options)
        duration_hours = random.choice([6, 12, 24, 48])
        
        return {
            'discount_percentage': discount,
            'duration_hours': duration_hours,
            'name': f'عرض خاطف - {discount}% لمدة {duration_hours} ساعة فقط!',
            'description': f'سارعي! خصم {discount}% لمدة {duration_hours} ساعة فقط',
            'urgency_message': f'باقي {duration_hours} ساعة فقط!',
            'terms_conditions': [
                f'خصم {discount}% على منتجات مختارة',
                f'العرض ساري لمدة {duration_hours} ساعة فقط',
                'الكمية محدودة',
                'لا يُجمع مع عروض أخرى'
            ]
        }

    def _create_bundle_deal(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """إنشاء عرض حزمة"""
        
        bundle_discount = random.choice([15, 20, 25, 30])
        bundle_items = context.get('bundle_items', ['فستان', 'إكسسوار', 'حقيبة'])
        
        return {
            'bundle_discount': bundle_discount,
            'bundle_items': bundle_items,
            'bundle_price': context.get('bundle_price', 300),
            'individual_price': context.get('individual_price', 400),
            'savings': context.get('individual_price', 400) - context.get('bundle_price', 300),
            'name': f'حزمة الأناقة الكاملة - وفري {bundle_discount}%',
            'description': f'احصلي على {", ".join(bundle_items)} بخصم {bundle_discount}%',
            'terms_conditions': [
                'الحزمة تشمل جميع القطع المحددة',
                f'وفري {context.get("individual_price", 400) - context.get("bundle_price", 300)} ريال',
                'لا يمكن تغيير أو استبدال قطع الحزمة',
                'العرض ساري على الحزمة كاملة فقط'
            ]
        }

    def _create_free_shipping_offer(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """إنشاء عرض الشحن المجاني"""
        
        min_order = context.get('min_order', 150)
        
        return {
            'min_order_value': min_order,
            'shipping_value': context.get('shipping_value', 25),
            'name': f'شحن مجاني للطلبات فوق {min_order} ريال',
            'description': f'احصلي على شحن مجاني عند التسوق بقيمة {min_order} ريال أو أكثر',
            'terms_conditions': [
                f'حد أدنى للطلب {min_order} ريال',
                'الشحن مجاني لجميع مناطق المملكة',
                'التوصيل خلال 2-3 أيام عمل',
                'لا يشمل المنتجات كبيرة الحجم'
            ]
        }

    def _get_audience_details(self, target_audience: TargetAudience) -> Dict[str, Any]:
        """الحصول على تفاصيل الجمهور المستهدف"""
        
        audience_details = {
            TargetAudience.NEW_CUSTOMERS: {
                'description': 'العملاء الجدد (أول 30 يوم)',
                'estimated_size': random.randint(200, 800),
                'conversion_rate': f"{random.uniform(15, 25):.1f}%",
                'avg_order_value': random.randint(150, 300)
            },
            TargetAudience.VIP_CUSTOMERS: {
                'description': 'العملاء المميزون (أكثر من 2000 ريال)',
                'estimated_size': random.randint(50, 200),
                'conversion_rate': f"{random.uniform(35, 50):.1f}%",
                'avg_order_value': random.randint(400, 800)
            },
            TargetAudience.INACTIVE_CUSTOMERS: {
                'description': 'العملاء غير النشطين (آخر 90 يوم)',
                'estimated_size': random.randint(300, 1000),
                'conversion_rate': f"{random.uniform(5, 15):.1f}%",
                'avg_order_value': random.randint(100, 250)
            },
            TargetAudience.CART_ABANDONERS: {
                'description': 'عملاء السلة المهجورة (آخر 48 ساعة)',
                'estimated_size': random.randint(100, 400),
                'conversion_rate': f"{random.uniform(20, 35):.1f}%",
                'avg_order_value': random.randint(200, 400)
            }
        }
        
        return audience_details.get(target_audience, {})

    def _generate_marketing_messages(self, promotion: Dict[str, Any], audience_prefs: Dict[str, Any]) -> Dict[str, Any]:
        """إنشاء الرسائل التسويقية"""
        
        tone = audience_prefs.get('messaging_tone', 'ودود ومشجع')
        urgency = audience_prefs.get('urgency_level', 'متوسط')
        
        messages = {
            'email_subject': self._generate_email_subject(promotion, urgency),
            'email_preview': self._generate_email_preview(promotion),
            'social_media_caption': self._generate_social_caption(promotion),
            'website_banner': self._generate_website_banner(promotion),
            'sms_message': self._generate_sms_message(promotion),
            'push_notification': self._generate_push_notification(promotion)
        }
        
        return messages

    def _generate_email_subject(self, promotion: Dict[str, Any], urgency: str) -> str:
        """إنشاء عنوان البريد الإلكتروني"""
        
        if urgency == 'عالي':
            templates = [
                f"⏰ آخر فرصة! {promotion['name']}",
                f"🔥 عرض ينتهي قريباً - {promotion.get('discount_percentage', 20)}%",
                f"⚡ سارعي قبل انتهاء العرض!"
            ]
        elif urgency == 'متوسط':
            templates = [
                f"✨ {promotion['name']}",
                f"🎁 عرض خاص لك - خصم {promotion.get('discount_percentage', 15)}%",
                f"💖 لا تفوتي هذا العرض المميز"
            ]
        else:
            templates = [
                f"🌟 {promotion['name']}",
                f"💎 عرض حصري للعضوات المميزات",
                f"👑 دعوة خاصة لك"
            ]
        
        return random.choice(templates)

    def _generate_email_preview(self, promotion: Dict[str, Any]) -> str:
        """إنشاء نص المعاينة للبريد الإلكتروني"""
        
        previews = [
            f"احصلي على {promotion.get('discount_percentage', 20)}% خصم الآن",
            f"عرض محدود - وفري حتى {promotion.get('discount_percentage', 20)}%",
            f"فرصة ذهبية لتجديد خزانتك بأقل التكاليف"
        ]
        
        return random.choice(previews)

    def _generate_social_caption(self, promotion: Dict[str, Any]) -> str:
        """إنشاء منشور وسائل التواصل"""
        
        emojis = ['✨', '💖', '🌟', '💎', '👑', '🎁', '🔥', '⚡']
        selected_emojis = random.sample(emojis, 3)
        
        caption = f"""{selected_emojis[0]} {promotion['name']} {selected_emojis[1]}

{promotion['description']}

{selected_emojis[2]} تسوقي الآن من الرابط في البايو

#CeliaFashion #عروض_خاصة #أزياء_نسائية #تخفيضات"""
        
        return caption

    def _generate_website_banner(self, promotion: Dict[str, Any]) -> str:
        """إنشاء بانر الموقع"""
        
        return f"🎉 {promotion['name']} - تسوقي الآن!"

    def _generate_sms_message(self, promotion: Dict[str, Any]) -> str:
        """إنشاء رسالة SMS"""
        
        return f"Celia Fashion: {promotion['name']}! تسوقي الآن: celiafashion.com"

    def _generate_push_notification(self, promotion: Dict[str, Any]) -> str:
        """إنشاء إشعار الدفع"""
        
        return f"🛍️ {promotion['name']} - لا تفوتي الفرصة!"

    def _determine_optimal_schedule(self, promotion_type: PromotionType, target_audience: TargetAudience) -> Dict[str, Any]:
        """تحديد الجدولة المثلى للعرض"""
        
        # أوقات مثلى حسب نوع الجمهور
        audience_schedules = {
            TargetAudience.NEW_CUSTOMERS: {
                'best_days': ['الثلاثاء', 'الأربعاء', 'الخميس'],
                'best_times': ['10:00', '14:00', '19:00'],
                'duration_days': 7
            },
            TargetAudience.VIP_CUSTOMERS: {
                'best_days': ['الأحد', 'الاثنين', 'الثلاثاء'],
                'best_times': ['09:00', '13:00', '18:00'],
                'duration_days': 14
            },
            TargetAudience.INACTIVE_CUSTOMERS: {
                'best_days': ['الجمعة', 'السبت', 'الأحد'],
                'best_times': ['11:00', '15:00', '20:00'],
                'duration_days': 5
            },
            TargetAudience.CART_ABANDONERS: {
                'best_days': ['يومياً'],
                'best_times': ['12:00', '16:00', '21:00'],
                'duration_days': 3
            }
        }
        
        schedule = audience_schedules.get(target_audience, audience_schedules[TargetAudience.NEW_CUSTOMERS])
        
        # تعديل المدة حسب نوع العرض
        if promotion_type == PromotionType.FLASH_SALE:
            schedule['duration_days'] = 1
        elif promotion_type == PromotionType.SEASONAL_SALE:
            schedule['duration_days'] = 30
        
        return {
            'recommended_start_day': random.choice(schedule['best_days']),
            'recommended_time': random.choice(schedule['best_times']),
            'duration_days': schedule['duration_days'],
            'reminder_schedule': [
                {'type': 'launch', 'when': 'عند الإطلاق'},
                {'type': 'midway', 'when': f'بعد {schedule["duration_days"]//2} أيام'},
                {'type': 'final', 'when': 'آخر يوم'}
            ]
        }

    def create_seasonal_campaign(self, season: str, duration_days: int = None) -> Dict[str, Any]:
        """إنشاء حملة موسمية"""
        
        if season not in self.seasonal_campaigns:
            return {'error': f'الموسم {season} غير متوفر'}
        
        season_config = self.seasonal_campaigns[season]
        discount = random.choice(season_config['typical_discounts'])
        duration = duration_days or random.choice(season_config['duration_days'])
        
        campaign = {
            'campaign_id': str(uuid.uuid4()),
            'season': season,
            'theme': season_config['theme'],
            'duration_days': duration,
            'discount_percentage': discount,
            'created_at': datetime.now().isoformat(),
            'promotions': []
        }
        
        # إنشاء عروض متنوعة للحملة
        promotion_types = [
            PromotionType.PERCENTAGE_DISCOUNT,
            PromotionType.BUNDLE_DEAL,
            PromotionType.FREE_SHIPPING
        ]
        
        audiences = [
            TargetAudience.ALL_CUSTOMERS,
            TargetAudience.VIP_CUSTOMERS,
            TargetAudience.NEW_CUSTOMERS
        ]
        
        for i, (promo_type, audience) in enumerate(zip(promotion_types, audiences)):
            context = {
                'category': f'مجموعة {season_config["theme"]}',
                'season': season,
                'discount_range': season_config['typical_discounts']
            }
            
            promotion = self.create_smart_promotion(promo_type, audience, context)
            promotion['campaign_order'] = i + 1
            campaign['promotions'].append(promotion)
        
        # إضافة العناصر الإبداعية
        campaign['creative_elements'] = {
            'color_scheme': season_config['colors'],
            'keywords': season_config['keywords'],
            'visual_theme': season_config['theme'],
            'suggested_imagery': self._get_seasonal_imagery(season)
        }
        
        return campaign

    def _get_seasonal_imagery(self, season: str) -> List[str]:
        """الحصول على اقتراحات الصور الموسمية"""
        
        imagery = {
            'ramadan': [
                'فوانيس رمضان',
                'ألوان دافئة وذهبية',
                'نجوم وهلال',
                'خلفيات ليلية أنيقة'
            ],
            'eid': [
                'زخارف احتفالية',
                'ألوان زاهية وفرحة',
                'أجواء عائلية دافئة',
                'إطلالات العيد الأنيقة'
            ],
            'summer': [
                'ألوان صيفية منعشة',
                'أشعة الشمس المشرقة',
                'أجواء الإجازة والاسترخاء',
                'ملابس خفيفة ومريحة'
            ],
            'winter': [
                'ألوان دافئة ومريحة',
                'أجواء شتوية هادئة',
                'ملابس شتوية أنيقة',
                'طبيعة شتوية جميلة'
            ]
        }
        
        return imagery.get(season, ['صور أنيقة ومعاصرة'])

    def analyze_promotion_performance(self, promotion_data: Dict[str, Any]) -> Dict[str, Any]:
        """تحليل أداء العرض الترويجي"""
        
        # محاكاة بيانات الأداء
        performance = {
            'promotion_id': promotion_data['promotion_id'],
            'analysis_date': datetime.now().isoformat(),
            'metrics': {
                'total_revenue': random.randint(10000, 80000),
                'total_orders': random.randint(100, 800),
                'conversion_rate': f"{random.uniform(3, 12):.1f}%",
                'avg_order_value': random.randint(150, 400),
                'customer_acquisition': random.randint(50, 300)
            },
            'channel_performance': {
                'email': {
                    'clicks': random.randint(500, 2000),
                    'conversions': random.randint(25, 200),
                    'revenue': random.randint(3000, 25000)
                },
                'social_media': {
                    'reach': random.randint(5000, 25000),
                    'engagement': random.randint(200, 1500),
                    'clicks': random.randint(100, 800),
                    'conversions': random.randint(10, 100)
                },
                'website': {
                    'banner_clicks': random.randint(300, 1500),
                    'conversions': random.randint(15, 150),
                    'revenue': random.randint(2000, 15000)
                }
            },
            'audience_response': {
                'new_customers': f"{random.uniform(60, 80):.1f}% إيجابي",
                'vip_customers': f"{random.uniform(70, 90):.1f}% إيجابي",
                'returning_customers': f"{random.uniform(65, 85):.1f}% إيجابي"
            }
        }
        
        # إضافة التوصيات للتحسين
        performance['optimization_recommendations'] = [
            'زيادة الاستهداف للعملاء الجدد',
            'تحسين الرسائل التسويقية للجمهور المختار',
            'تعديل مدة العرض لتحقيق أفضل النتائج',
            'تجربة قنوات تسويقية إضافية'
        ]
        
        return performance

    def create_ab_test_promotions(self, base_promotion: Dict[str, Any]) -> List[Dict[str, Any]]:
        """إنشاء عروض للاختبار A/B"""
        
        test_variants = []
        
        # النسخة الأصلية (A)
        variant_a = base_promotion.copy()
        variant_a['test_variant'] = 'A'
        variant_a['test_description'] = 'النسخة الأصلية'
        test_variants.append(variant_a)
        
        # النسخة البديلة (B) - خصم أعلى
        variant_b = base_promotion.copy()
        variant_b['test_variant'] = 'B'
        variant_b['test_description'] = 'خصم أعلى'
        if 'discount_percentage' in variant_b:
            variant_b['discount_percentage'] += 5
            variant_b['name'] = variant_b['name'].replace(
                str(base_promotion.get('discount_percentage', 20)),
                str(variant_b['discount_percentage'])
            )
        test_variants.append(variant_b)
        
        # النسخة البديلة (C) - رسائل مختلفة
        variant_c = base_promotion.copy()
        variant_c['test_variant'] = 'C'
        variant_c['test_description'] = 'رسائل تسويقية مختلفة'
        variant_c['marketing_messages']['email_subject'] = f"🎉 عرض استثنائي لك فقط!"
        variant_c['marketing_messages']['social_media_caption'] = f"💎 فرصة ذهبية لا تتكرر!\n\n{variant_c['description']}\n\n✨ تسوقي الآن من الرابط في البايو"
        test_variants.append(variant_c)
        
        return test_variants

def setup_promotion_system():
    """إعداد نظام العروض الترويجية"""
    
    generator = PromotionGenerator()
    
    # إنشاء عروض نموذجية
    sample_promotions = []
    
    # عرض للعملاء الجدد
    new_customer_promo = generator.create_smart_promotion(
        PromotionType.PERCENTAGE_DISCOUNT,
        TargetAudience.NEW_CUSTOMERS,
        {'category': 'جميع المنتجات', 'min_purchase': 150}
    )
    sample_promotions.append(new_customer_promo)
    
    # عرض للعملاء المميزين
    vip_promo = generator.create_smart_promotion(
        PromotionType.BUNDLE_DEAL,
        TargetAudience.VIP_CUSTOMERS,
        {'bundle_items': ['فستان أنيق', 'إكسسوار ذهبي', 'حقيبة جلدية']}
    )
    sample_promotions.append(vip_promo)
    
    # عرض خاطف
    flash_sale = generator.create_smart_promotion(
        PromotionType.FLASH_SALE,
        TargetAudience.ALL_CUSTOMERS
    )
    sample_promotions.append(flash_sale)
    
    # إنشاء حملة موسمية
    summer_campaign = generator.create_seasonal_campaign('summer', 21)
    
    # حفظ النتائج
    with open('/workspace/celia_fashion/marketing_ai/sample_promotions.json', 'w', encoding='utf-8') as f:
        json.dump(sample_promotions, f, ensure_ascii=False, indent=2)
    
    with open('/workspace/celia_fashion/marketing_ai/summer_campaign.json', 'w', encoding='utf-8') as f:
        json.dump(summer_campaign, f, ensure_ascii=False, indent=2)
    
    # إنشاء قوالب العروض
    with open('/workspace/celia_fashion/marketing_ai/promotion_templates.json', 'w', encoding='utf-8') as f:
        templates = {
            'promotion_types': [ptype.value for ptype in PromotionType],
            'target_audiences': [aud.value for aud in TargetAudience],
            'seasonal_campaigns': generator.seasonal_campaigns,
            'audience_preferences': {aud.value: prefs for aud, prefs in generator.audience_preferences.items()}
        }
        json.dump(templates, f, ensure_ascii=False, indent=2)
    
    print("✅ تم إعداد نظام العروض الترويجية بنجاح!")
    print("🎯 تم إنشاء عروض نموذجية للجماهير المختلفة")
    print("🌟 تم إنشاء حملة صيفية شاملة")
    print("📋 تم إنشاء قوالب العروض القابلة للتخصيص")
    print("🧪 تم تفعيل نظام اختبار A/B للعروض")

if __name__ == "__main__":
    setup_promotion_system()