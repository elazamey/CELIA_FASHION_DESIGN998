# برنامج الولاء والإحالة الذكي
# Smart Loyalty and Referral Program for Celia Fashion

import json
import uuid
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
from enum import Enum

class TierLevel(Enum):
    BRONZE = "bronze"
    SILVER = "silver"
    GOLD = "gold"
    PLATINUM = "platinum"

class RewardType(Enum):
    POINTS = "points"
    DISCOUNT = "discount"
    FREE_SHIPPING = "free_shipping"
    FREE_PRODUCT = "free_product"
    EARLY_ACCESS = "early_access"

class LoyaltyProgram:
    """برنامج الولاء والإحالة المتقدم"""
    
    def __init__(self):
        self.tier_requirements = {
            TierLevel.BRONZE: {
                'min_spent': 0,
                'min_orders': 0,
                'benefits': {
                    'points_multiplier': 1.0,
                    'birthday_discount': 10,
                    'free_shipping_threshold': 200
                }
            },
            TierLevel.SILVER: {
                'min_spent': 500,
                'min_orders': 3,
                'benefits': {
                    'points_multiplier': 1.2,
                    'birthday_discount': 15,
                    'free_shipping_threshold': 150,
                    'monthly_discount': 5,
                    'early_access_hours': 24
                }
            },
            TierLevel.GOLD: {
                'min_spent': 1500,
                'min_orders': 8,
                'benefits': {
                    'points_multiplier': 1.5,
                    'birthday_discount': 20,
                    'free_shipping_threshold': 100,
                    'monthly_discount': 10,
                    'early_access_hours': 48,
                    'personal_stylist': True
                }
            },
            TierLevel.PLATINUM: {
                'min_spent': 3000,
                'min_orders': 15,
                'benefits': {
                    'points_multiplier': 2.0,
                    'birthday_discount': 30,
                    'free_shipping_threshold': 0,
                    'monthly_discount': 15,
                    'early_access_hours': 72,
                    'personal_stylist': True,
                    'vip_events': True,
                    'custom_designs': True
                }
            }
        }
        
        self.point_rules = {
            'purchase': 1,  # 1 نقطة لكل ريال
            'review': 50,
            'referral': 100,
            'social_share': 25,
            'birthday': 200,
            'first_purchase': 150,
            'newsletter_signup': 50
        }
        
        self.reward_catalog = {
            'discount_codes': [
                {'points': 100, 'discount': 10, 'type': 'percentage'},
                {'points': 200, 'discount': 20, 'type': 'percentage'},
                {'points': 300, 'discount': 50, 'type': 'fixed_amount'},
                {'points': 500, 'discount': 100, 'type': 'fixed_amount'}
            ],
            'free_products': [
                {'points': 400, 'product': 'إكسسوار مجاني', 'category': 'accessories'},
                {'points': 800, 'product': 'توب أنيق', 'category': 'tops'},
                {'points': 1200, 'product': 'فستان كلاسيكي', 'category': 'dresses'}
            ],
            'experiences': [
                {'points': 600, 'experience': 'جلسة استشارة أزياء', 'duration': 60},
                {'points': 1000, 'experience': 'ورشة تنسيق ألوان', 'duration': 120},
                {'points': 1500, 'experience': 'جلسة تصوير شخصية', 'duration': 180}
            ]
        }
        
        self.referral_program = {
            'referrer_rewards': {
                'first_purchase': {
                    'type': 'discount',
                    'value': 15,
                    'unit': 'percentage'
                },
                'points': 100
            },
            'referee_rewards': {
                'signup_bonus': {
                    'type': 'discount',
                    'value': 10,
                    'unit': 'percentage'
                },
                'points': 50
            },
            'milestone_bonuses': {
                5: {'type': 'fixed_discount', 'value': 100},
                10: {'type': 'free_product', 'value': 'إكسسوار مجاني'},
                20: {'type': 'tier_upgrade', 'value': 'silver'}
            }
        }

    def calculate_customer_tier(self, customer_data: Dict[str, Any]) -> TierLevel:
        """حساب مستوى العضوية للعميل"""
        
        total_spent = customer_data.get('total_spent', 0)
        total_orders = customer_data.get('total_orders', 0)
        
        # فحص المستويات من الأعلى للأسفل
        for tier in [TierLevel.PLATINUM, TierLevel.GOLD, TierLevel.SILVER, TierLevel.BRONZE]:
            requirements = self.tier_requirements[tier]
            if (total_spent >= requirements['min_spent'] and 
                total_orders >= requirements['min_orders']):
                return tier
        
        return TierLevel.BRONZE

    def award_points(self, customer_id: str, action: str, amount: float = 0, 
                    tier: TierLevel = TierLevel.BRONZE) -> Dict[str, Any]:
        """منح النقاط للعميل"""
        
        base_points = 0
        
        if action == 'purchase':
            base_points = int(amount * self.point_rules['purchase'])
        elif action in self.point_rules:
            base_points = self.point_rules[action]
        
        # تطبيق مضاعف المستوى
        multiplier = self.tier_requirements[tier]['benefits']['points_multiplier']
        final_points = int(base_points * multiplier)
        
        return {
            'customer_id': customer_id,
            'action': action,
            'base_points': base_points,
            'multiplier': multiplier,
            'final_points': final_points,
            'awarded_at': datetime.now().isoformat(),
            'tier': tier.value
        }

    def check_tier_upgrade(self, customer_data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """فحص إمكانية ترقية المستوى"""
        
        current_tier = TierLevel(customer_data.get('current_tier', 'bronze'))
        calculated_tier = self.calculate_customer_tier(customer_data)
        
        if calculated_tier != current_tier:
            upgrade_info = {
                'customer_id': customer_data.get('customer_id'),
                'previous_tier': current_tier.value,
                'new_tier': calculated_tier.value,
                'upgrade_date': datetime.now().isoformat(),
                'new_benefits': self.tier_requirements[calculated_tier]['benefits'],
                'upgrade_reward': self._get_tier_upgrade_reward(calculated_tier)
            }
            return upgrade_info
        
        return None

    def _get_tier_upgrade_reward(self, new_tier: TierLevel) -> Dict[str, Any]:
        """الحصول على مكافأة ترقية المستوى"""
        
        tier_rewards = {
            TierLevel.SILVER: {
                'points': 200,
                'discount_code': {'value': 20, 'type': 'percentage'},
                'message': 'مبروك وصولك للعضوية الفضية!'
            },
            TierLevel.GOLD: {
                'points': 500,
                'discount_code': {'value': 25, 'type': 'percentage'},
                'free_shipping_year': True,
                'message': 'مبروك وصولك للعضوية الذهبية!'
            },
            TierLevel.PLATINUM: {
                'points': 1000,
                'discount_code': {'value': 30, 'type': 'percentage'},
                'vip_access': True,
                'personal_shopper': True,
                'message': 'مبروك وصولك للعضوية البلاتينية!'
            }
        }
        
        return tier_rewards.get(new_tier, {})

    def create_referral_link(self, customer_id: str) -> Dict[str, Any]:
        """إنشاء رابط إحالة للعميل"""
        
        referral_code = f"CELIA{customer_id[:4].upper()}{str(uuid.uuid4())[:4].upper()}"
        
        return {
            'customer_id': customer_id,
            'referral_code': referral_code,
            'referral_link': f"https://celiafashion.com/ref/{referral_code}",
            'created_at': datetime.now().isoformat(),
            'total_referrals': 0,
            'successful_referrals': 0,
            'total_earned': 0
        }

    def process_referral(self, referral_code: str, new_customer_data: Dict[str, Any]) -> Dict[str, Any]:
        """معالجة الإحالة الجديدة"""
        
        # في التطبيق الحقيقي، ستجلب بيانات المحيل من قاعدة البيانات
        referrer_data = self._get_referrer_by_code(referral_code)
        
        if not referrer_data:
            return {'error': 'كود الإحالة غير صحيح'}
        
        referral_transaction = {
            'transaction_id': str(uuid.uuid4()),
            'referrer_id': referrer_data['customer_id'],
            'referee_id': new_customer_data['customer_id'],
            'referral_code': referral_code,
            'status': 'pending',
            'created_at': datetime.now().isoformat(),
            'referrer_rewards': self.referral_program['referrer_rewards'],
            'referee_rewards': self.referral_program['referee_rewards']
        }
        
        # إنشاء كوبونات الخصم
        referrer_coupon = self._create_discount_coupon(
            referrer_data['customer_id'], 
            self.referral_program['referrer_rewards']['first_purchase']
        )
        
        referee_coupon = self._create_discount_coupon(
            new_customer_data['customer_id'],
            self.referral_program['referee_rewards']['signup_bonus']
        )
        
        referral_transaction['referrer_coupon'] = referrer_coupon
        referral_transaction['referee_coupon'] = referee_coupon
        
        return referral_transaction

    def _get_referrer_by_code(self, referral_code: str) -> Optional[Dict[str, Any]]:
        """الحصول على بيانات المحيل من كود الإحالة"""
        
        # محاكاة استعلام قاعدة البيانات
        sample_referrer = {
            'customer_id': 'CUST123',
            'name': 'فاطمة أحمد',
            'tier': 'gold',
            'total_referrals': 5
        }
        
        return sample_referrer if referral_code.startswith('CELIA') else None

    def _create_discount_coupon(self, customer_id: str, reward_config: Dict[str, Any]) -> Dict[str, Any]:
        """إنشاء كوبون خصم"""
        
        coupon_code = f"REF{customer_id[:4].upper()}{str(uuid.uuid4())[:6].upper()}"
        
        return {
            'coupon_code': coupon_code,
            'customer_id': customer_id,
            'discount_type': reward_config['type'],
            'discount_value': reward_config['value'],
            'valid_from': datetime.now().isoformat(),
            'valid_until': (datetime.now() + timedelta(days=30)).isoformat(),
            'usage_limit': 1,
            'used_count': 0,
            'status': 'active'
        }

    def redeem_points(self, customer_id: str, reward_id: str, customer_points: int) -> Dict[str, Any]:
        """استبدال النقاط بالمكافآت"""
        
        # البحث عن المكافأة في الكتالوج
        reward = self._find_reward_by_id(reward_id)
        
        if not reward:
            return {'error': 'المكافأة غير موجودة'}
        
        if customer_points < reward['points']:
            return {'error': 'النقاط غير كافية'}
        
        redemption = {
            'redemption_id': str(uuid.uuid4()),
            'customer_id': customer_id,
            'reward': reward,
            'points_redeemed': reward['points'],
            'redemption_date': datetime.now().isoformat(),
            'status': 'completed'
        }
        
        # إنشاء كوبون أو منتج حسب نوع المكافأة
        if 'discount' in reward:
            redemption['coupon'] = self._create_redemption_coupon(customer_id, reward)
        elif 'product' in reward:
            redemption['product_voucher'] = self._create_product_voucher(customer_id, reward)
        elif 'experience' in reward:
            redemption['experience_booking'] = self._create_experience_booking(customer_id, reward)
        
        return redemption

    def _find_reward_by_id(self, reward_id: str) -> Optional[Dict[str, Any]]:
        """البحث عن المكافأة بالمعرف"""
        
        # البحث في جميع فئات المكافآت
        all_rewards = []
        
        for category in self.reward_catalog.values():
            all_rewards.extend(category)
        
        # إضافة معرف لكل مكافأة للبحث
        for i, reward in enumerate(all_rewards):
            reward['id'] = f"reward_{i}"
        
        return next((r for r in all_rewards if r.get('id') == reward_id), None)

    def _create_redemption_coupon(self, customer_id: str, reward: Dict[str, Any]) -> Dict[str, Any]:
        """إنشاء كوبون الاستبدال"""
        
        coupon_code = f"POINTS{customer_id[:4].upper()}{str(uuid.uuid4())[:6].upper()}"
        
        return {
            'coupon_code': coupon_code,
            'customer_id': customer_id,
            'discount_type': reward['type'],
            'discount_value': reward['discount'],
            'valid_from': datetime.now().isoformat(),
            'valid_until': (datetime.now() + timedelta(days=60)).isoformat(),
            'usage_limit': 1,
            'redeemed_from_points': True
        }

    def _create_product_voucher(self, customer_id: str, reward: Dict[str, Any]) -> Dict[str, Any]:
        """إنشاء قسيمة منتج مجاني"""
        
        voucher_code = f"FREE{customer_id[:4].upper()}{str(uuid.uuid4())[:6].upper()}"
        
        return {
            'voucher_code': voucher_code,
            'customer_id': customer_id,
            'product_name': reward['product'],
            'product_category': reward['category'],
            'valid_from': datetime.now().isoformat(),
            'valid_until': (datetime.now() + timedelta(days=90)).isoformat(),
            'redeemed_from_points': True
        }

    def _create_experience_booking(self, customer_id: str, reward: Dict[str, Any]) -> Dict[str, Any]:
        """إنشاء حجز تجربة"""
        
        booking_code = f"EXP{customer_id[:4].upper()}{str(uuid.uuid4())[:6].upper()}"
        
        return {
            'booking_code': booking_code,
            'customer_id': customer_id,
            'experience_name': reward['experience'],
            'duration': reward['duration'],
            'valid_from': datetime.now().isoformat(),
            'valid_until': (datetime.now() + timedelta(days=180)).isoformat(),
            'booking_status': 'voucher_issued',
            'redeemed_from_points': True
        }

    def generate_birthday_campaign(self, customers_data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """إنشاء حملة أعياد الميلاد"""
        
        birthday_campaigns = []
        current_date = datetime.now()
        
        for customer in customers_data:
            if 'birthday' not in customer:
                continue
            
            # حساب عيد الميلاد القادم
            birthday = datetime.strptime(customer['birthday'], '%m-%d')
            birthday = birthday.replace(year=current_date.year)
            
            # إذا مر عيد الميلاد هذا العام، حسب العام القادم
            if birthday < current_date:
                birthday = birthday.replace(year=current_date.year + 1)
            
            days_until_birthday = (birthday - current_date).days
            
            # إرسال التهنئة قبل أسبوع وفي يوم العيد
            if days_until_birthday in [7, 1, 0]:
                tier = TierLevel(customer.get('tier', 'bronze'))
                birthday_discount = self.tier_requirements[tier]['benefits']['birthday_discount']
                
                campaign = {
                    'customer_id': customer['customer_id'],
                    'customer_name': customer.get('name', 'عزيزتي العميلة'),
                    'birthday_date': birthday.strftime('%Y-%m-%d'),
                    'days_until': days_until_birthday,
                    'tier': tier.value,
                    'special_offer': {
                        'discount_percentage': birthday_discount,
                        'bonus_points': self.point_rules['birthday'],
                        'free_shipping': True,
                        'valid_days': 7
                    },
                    'coupon': self._create_birthday_coupon(customer['customer_id'], birthday_discount),
                    'campaign_type': 'birthday_reminder' if days_until_birthday > 0 else 'birthday_celebration'
                }
                
                birthday_campaigns.append(campaign)
        
        return birthday_campaigns

    def _create_birthday_coupon(self, customer_id: str, discount_percentage: int) -> Dict[str, Any]:
        """إنشاء كوبون عيد ميلاد"""
        
        coupon_code = f"BDAY{customer_id[:4].upper()}{str(uuid.uuid4())[:6].upper()}"
        
        return {
            'coupon_code': coupon_code,
            'customer_id': customer_id,
            'discount_type': 'percentage',
            'discount_value': discount_percentage,
            'valid_from': datetime.now().isoformat(),
            'valid_until': (datetime.now() + timedelta(days=7)).isoformat(),
            'usage_limit': 1,
            'birthday_special': True
        }

    def create_milestone_rewards(self, customer_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """إنشاء مكافآت الإنجازات"""
        
        milestones = []
        
        # إنجازات النقاط
        points = customer_data.get('total_points', 0)
        points_milestones = [500, 1000, 2000, 5000, 10000]
        
        for milestone in points_milestones:
            if points >= milestone and not customer_data.get(f'milestone_{milestone}_achieved', False):
                milestones.append({
                    'type': 'points_milestone',
                    'milestone': milestone,
                    'reward': {
                        'bonus_points': milestone // 10,
                        'special_discount': 15,
                        'message': f'مبروك وصولك لـ {milestone} نقطة!'
                    }
                })
        
        # إنجازات الطلبات
        orders = customer_data.get('total_orders', 0)
        order_milestones = [5, 10, 25, 50, 100]
        
        for milestone in order_milestones:
            if orders >= milestone and not customer_data.get(f'orders_milestone_{milestone}_achieved', False):
                milestones.append({
                    'type': 'orders_milestone',
                    'milestone': milestone,
                    'reward': {
                        'free_product': 'إكسسوار مجاني',
                        'vip_access': True if milestone >= 25 else False,
                        'message': f'مبروك إكمالك {milestone} طلب!'
                    }
                })
        
        # إنجازات الإحالة
        referrals = customer_data.get('successful_referrals', 0)
        for milestone, reward in self.referral_program['milestone_bonuses'].items():
            if referrals >= milestone and not customer_data.get(f'referral_milestone_{milestone}_achieved', False):
                milestones.append({
                    'type': 'referral_milestone',
                    'milestone': milestone,
                    'reward': reward
                })
        
        return milestones

    def generate_loyalty_analytics(self, customers_data: List[Dict[str, Any]]) -> Dict[str, Any]:
        """إنشاء تحليلات برنامج الولاء"""
        
        analytics = {
            'total_customers': len(customers_data),
            'tier_distribution': {tier.value: 0 for tier in TierLevel},
            'points_statistics': {
                'total_points_issued': 0,
                'total_points_redeemed': 0,
                'average_points_per_customer': 0
            },
            'referral_statistics': {
                'total_referrals': 0,
                'successful_referrals': 0,
                'conversion_rate': 0
            },
            'engagement_metrics': {
                'active_members': 0,
                'redemption_rate': 0,
                'retention_rate': 0
            }
        }
        
        total_points = 0
        total_redeemed = 0
        total_referrals = 0
        successful_referrals = 0
        active_members = 0
        
        for customer in customers_data:
            # توزيع المستويات
            tier = self.calculate_customer_tier(customer)
            analytics['tier_distribution'][tier.value] += 1
            
            # إحصائيات النقاط
            customer_points = customer.get('total_points_earned', 0)
            customer_redeemed = customer.get('total_points_redeemed', 0)
            total_points += customer_points
            total_redeemed += customer_redeemed
            
            # إحصائيات الإحالة
            customer_referrals = customer.get('total_referrals', 0)
            customer_successful = customer.get('successful_referrals', 0)
            total_referrals += customer_referrals
            successful_referrals += customer_successful
            
            # الأعضاء النشطين (آخر طلب خلال 60 يوم)
            if customer.get('last_order_date'):
                last_order = datetime.fromisoformat(customer['last_order_date'])
                if (datetime.now() - last_order).days <= 60:
                    active_members += 1
        
        # حساب المتوسطات والنسب
        analytics['points_statistics'].update({
            'total_points_issued': total_points,
            'total_points_redeemed': total_redeemed,
            'average_points_per_customer': total_points / len(customers_data) if customers_data else 0
        })
        
        analytics['referral_statistics'].update({
            'total_referrals': total_referrals,
            'successful_referrals': successful_referrals,
            'conversion_rate': (successful_referrals / total_referrals * 100) if total_referrals > 0 else 0
        })
        
        analytics['engagement_metrics'].update({
            'active_members': active_members,
            'redemption_rate': (total_redeemed / total_points * 100) if total_points > 0 else 0,
            'retention_rate': (active_members / len(customers_data) * 100) if customers_data else 0
        })
        
        return analytics

    def create_personalized_offers(self, customer_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """إنشاء عروض شخصية"""
        
        offers = []
        tier = self.calculate_customer_tier(customer_data)
        
        # عرض خاص للمستوى
        tier_benefits = self.tier_requirements[tier]['benefits']
        if tier != TierLevel.BRONZE:
            offers.append({
                'type': 'tier_exclusive',
                'title': f'عرض حصري للعضوية {tier.value.title()}',
                'discount': tier_benefits.get('monthly_discount', 5),
                'benefits': [
                    f"خصم {tier_benefits.get('monthly_discount', 5)}% شهري",
                    f"توصيل مجاني فوق {tier_benefits.get('free_shipping_threshold', 200)} ريال",
                    f"نقاط مضاعفة بمعدل {tier_benefits.get('points_multiplier', 1)}x"
                ]
            })
        
        # عرض النقاط
        customer_points = customer_data.get('current_points', 0)
        if customer_points >= 100:
            offers.append({
                'type': 'points_special',
                'title': 'استخدمي نقاطك الآن!',
                'message': f'لديك {customer_points} نقطة يمكن استبدالها',
                'available_rewards': self._get_available_rewards(customer_points)
            })
        
        # عرض الإحالة
        offers.append({
            'type': 'referral_boost',
            'title': 'ادعي صديقة واربحي معاً',
            'referrer_reward': '15% خصم + 100 نقطة',
            'referee_reward': '10% خصم للصديقة',
            'bonus': 'مكافأة إضافية عند 5 إحالات ناجحة'
        })
        
        return offers

    def _get_available_rewards(self, points: int) -> List[Dict[str, Any]]:
        """الحصول على المكافآت المتاحة للنقاط"""
        
        available = []
        
        # فحص خصومات متاحة
        for reward in self.reward_catalog['discount_codes']:
            if points >= reward['points']:
                available.append({
                    'type': 'discount',
                    'cost': reward['points'],
                    'value': f"{reward['discount']}{'%' if reward['type'] == 'percentage' else ' ريال'}"
                })
        
        # فحص منتجات مجانية
        for reward in self.reward_catalog['free_products']:
            if points >= reward['points']:
                available.append({
                    'type': 'product',
                    'cost': reward['points'],
                    'value': reward['product']
                })
        
        return available

def setup_loyalty_program():
    """إعداد برنامج الولاء الكامل"""
    
    loyalty = LoyaltyProgram()
    
    # حفظ قواعد البرنامج
    program_config = {
        'tier_requirements': {tier.value: config for tier, config in loyalty.tier_requirements.items()},
        'point_rules': loyalty.point_rules,
        'reward_catalog': loyalty.reward_catalog,
        'referral_program': loyalty.referral_program
    }
    
    with open('/workspace/celia_fashion/marketing_ai/loyalty_config.json', 'w', encoding='utf-8') as f:
        json.dump(program_config, f, ensure_ascii=False, indent=2)
    
    # إنشاء عينة من العملاء والتحليلات
    sample_customers = [
        {
            'customer_id': 'CUST001',
            'name': 'فاطمة أحمد',
            'tier': 'gold',
            'total_spent': 2000,
            'total_orders': 12,
            'total_points_earned': 2500,
            'total_points_redeemed': 500,
            'current_points': 2000,
            'successful_referrals': 3,
            'birthday': '03-15',
            'last_order_date': '2024-02-15T10:00:00'
        },
        {
            'customer_id': 'CUST002',
            'name': 'سارة محمد',
            'tier': 'silver',
            'total_spent': 800,
            'total_orders': 5,
            'total_points_earned': 1200,
            'total_points_redeemed': 200,
            'current_points': 1000,
            'successful_referrals': 1,
            'birthday': '07-22',
            'last_order_date': '2024-02-10T15:30:00'
        }
    ]
    
    analytics = loyalty.generate_loyalty_analytics(sample_customers)
    
    with open('/workspace/celia_fashion/marketing_ai/loyalty_analytics.json', 'w', encoding='utf-8') as f:
        json.dump(analytics, f, ensure_ascii=False, indent=2)
    
    print("✅ تم إعداد برنامج الولاء بنجاح!")
    print("👑 تم إنشاء نظام المستويات الأربعة")
    print("🎁 تم إعداد كتالوج المكافآت")
    print("🤝 تم تفعيل برنامج الإحالة")
    print("📊 تم إنشاء نظام التحليلات")

if __name__ == "__main__":
    setup_loyalty_program()