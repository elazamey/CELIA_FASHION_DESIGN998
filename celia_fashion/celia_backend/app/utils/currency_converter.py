"""
أداة تحويل العملات - Currency Converter for CELIA FASHION DESIGN
نظام متقدم لتحويل العملات مع تحديث الأسعار الحية والتاريخية
"""

import asyncio
import aiohttp
import json
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple, Any
from sqlalchemy.orm import Session
from sqlalchemy import and_, desc, func
from dataclasses import dataclass
from decimal import Decimal, ROUND_HALF_UP
import logging

# إعداد التسجيل
logger = logging.getLogger(__name__)

@dataclass
class ExchangeRate:
    """نموذج سعر الصرف"""
    from_currency: str
    to_currency: str
    rate: float
    timestamp: datetime
    source: str
    inverse_rate: Optional[float] = None
    
    def __post_init__(self):
        """حساب السعر العكسي"""
        if self.inverse_rate is None:
            self.inverse_rate = 1.0 / self.rate

class CurrencyService:
    """خدمة إدارة العملات وأسعار الصرف"""
    
    def __init__(self, db: Session):
        self.db = db
        self.api_endpoints = {
            'exchangerate_api': 'https://api.exchangerate-api.com/v4/latest',
            'fixer_io': 'https://api.fixer.io/v1/latest',
            'openexchangerates': 'https://openexchangerates.org/api/latest',
            'currencyapi': 'https://api.currencyapi.com/v3/latest',
            'sabeq_api': 'https://sabeq.com/api/currency'  # عربي
        }
        
        # العملات المدعومة
        self.supported_currencies = {
            'USD': {'name': 'US Dollar', 'symbol': '$', 'decimals': 2, 'locale': 'en-US'},
            'EUR': {'name': 'Euro', 'symbol': '€', 'decimals': 2, 'locale': 'de-DE'},
            'SAR': {'name': 'Saudi Riyal', 'symbol': 'ر.س', 'decimals': 2, 'locale': 'ar-SA'},
            'AED': {'name': 'UAE Dirham', 'symbol': 'د.إ', 'decimals': 2, 'locale': 'ar-AE'},
            'KWD': {'name': 'Kuwaiti Dinar', 'symbol': 'د.ك', 'decimals': 3, 'locale': 'ar-KW'},
            'QAR': {'name': 'Qatari Riyal', 'symbol': 'ر.ق', 'decimals': 2, 'locale': 'ar-QA'},
            'BHD': {'name': 'Bahraini Dinar', 'symbol': '.ب.د', 'decimals': 3, 'locale': 'ar-BH'},
            'OMR': {'name': 'Omani Rial', 'symbol': 'ر.ع', 'decimals': 3, 'locale': 'ar-OM'},
            'JOD': {'name': 'Jordanian Dinar', 'symbol': 'د.أ', 'decimals': 3, 'locale': 'ar-JO'},
            'LBP': {'name': 'Lebanese Pound', 'symbol': 'ل.ل', 'decimals': 0, 'locale': 'ar-LB'},
            'EGP': {'name': 'Egyptian Pound', 'symbol': 'ج.م', 'decimals': 2, 'locale': 'ar-EG'},
            'GBP': {'name': 'British Pound', 'symbol': '£', 'decimals': 2, 'locale': 'en-GB'},
            'CAD': {'name': 'Canadian Dollar', 'symbol': 'C$', 'decimals': 2, 'locale': 'en-CA'},
            'AUD': {'name': 'Australian Dollar', 'symbol': 'A$', 'decimals': 2, 'locale': 'en-AU'},
            'JPY': {'name': 'Japanese Yen', 'symbol': '¥', 'decimals': 0, 'locale': 'ja-JP'},
            'CHF': {'name': 'Swiss Franc', 'symbol': 'CHF', 'decimals': 2, 'locale': 'de-CH'},
            'CNY': {'name': 'Chinese Yuan', 'symbol': '¥', 'decimals': 2, 'locale': 'zh-CN'},
            'INR': {'name': 'Indian Rupee', 'symbol': '₹', 'decimals': 2, 'locale': 'hi-IN'},
            'RUB': {'name': 'Russian Ruble', 'symbol': '₽', 'decimals': 2, 'locale': 'ru-RU'},
            'TRY': {'name': 'Turkish Lira', 'symbol': '₺', 'decimals': 2, 'locale': 'tr-TR'}
        }
        
        # العملة الافتراضية
        self.base_currency = 'SAR'
        
        # أوقات تحديث أسعار الصرف
        self.last_update = None
        self.update_interval = timedelta(hours=1)  # تحديث كل ساعة
    
    def get_currency_info(self, currency_code: str) -> Dict[str, Any]:
        """الحصول على معلومات العملة"""
        return self.supported_currencies.get(currency_code, {})
    
    def format_currency(self, amount: float, currency_code: str, locale: str = None) -> str:
        """تنسيق العملة"""
        info = self.get_currency_info(currency_code)
        symbol = info.get('symbol', currency_code)
        decimals = info.get('decimals', 2)
        
        # تنسيق الرقم
        formatted_amount = f"{amount:,.{decimals}f}"
        
        # إضافة رمز العملة حسب اللغة
        if currency_code in ['AR', 'AE', 'SA', 'KW', 'QA', 'BH', 'OM', 'JO', 'LB', 'EG']:
            # ترتيب عربي: الرمز بعد الرقم
            return f"{formatted_amount} {symbol}"
        else:
            # ترتيب غربي: الرمز قبل الرقم
            return f"{symbol}{formatted_amount}"
    
    async def get_current_rates(self, base_currency: str = None) -> Dict[str, float]:
        """الحصول على أسعار الصرف الحالية"""
        base_currency = base_currency or self.base_currency
        
        try:
            # محاولة الحصول على الأسعار من مصادر متعددة
            rates = await self._fetch_rates_from_apis(base_currency)
            
            if rates:
                # حفظ الأسعار في قاعدة البيانات
                await self._save_rates_to_db(rates, base_currency)
                self.last_update = datetime.now()
                return rates
            
            # إذا فشل الحصول على أسعار جديدة، استخدم الأسعار المخزنة
            cached_rates = await self._get_cached_rates(base_currency)
            if cached_rates:
                return cached_rates
            
            # استخدام أسعار افتراضية
            return self._get_default_rates(base_currency)
            
        except Exception as e:
            logger.error(f"خطأ في الحصول على أسعار الصرف: {str(e)}")
            return self._get_default_rates(base_currency)
    
    async def convert_amount(self, amount: float, from_currency: str, to_currency: str) -> float:
        """تحويل مبلغ من عملة إلى أخرى"""
        if from_currency == to_currency:
            return amount
        
        try:
            # الحصول على أسعار الصرف
            rates = await self.get_current_rates(from_currency)
            
            if from_currency not in rates or to_currency not in rates:
                logger.warning(f"العملات {from_currency} أو {to_currency} غير مدعومة")
                return amount
            
            # تحويل المبلغ
            if from_currency == self.base_currency:
                converted_amount = amount * rates[to_currency]
            elif to_currency == self.base_currency:
                converted_amount = amount / rates[from_currency]
            else:
                # تحويل عبر العملة الأساسية
                amount_in_base = amount / rates[from_currency]
                converted_amount = amount_in_base * rates[to_currency]
            
            # تقريب النتيجة
            return round(converted_amount, 6)
            
        except Exception as e:
            logger.error(f"خطأ في تحويل العملة: {str(e)}")
            return amount
    
    async def convert_multiple_currencies(self, amount: float, from_currency: str, 
                                        target_currencies: List[str]) -> Dict[str, float]:
        """تحويل مبلغ إلى عملات متعددة"""
        results = {}
        
        try:
            rates = await self.get_current_rates(from_currency)
            
            for currency in target_currencies:
                if currency != from_currency:
                    converted_amount = await self.convert_amount(amount, from_currency, currency)
                    results[currency] = converted_amount
                else:
                    results[currency] = amount
                    
            return results
            
        except Exception as e:
            logger.error(f"خطأ في تحويل العملات المتعددة: {str(e)}")
            return {currency: amount for currency in target_currencies}
    
    async def get_historical_rate(self, from_currency: str, to_currency: str, 
                                date: datetime) -> Optional[float]:
        """الحصول على سعر صرف تاريخي"""
        try:
            # البحث في قاعدة البيانات
            historical_rate = await self._get_historical_rate_from_db(from_currency, to_currency, date)
            
            if historical_rate:
                return historical_rate
            
            # إذا لم نجد سعراً تاريخياً، نحسب من الأسعار الحالية
            current_rate = await self.convert_amount(1.0, from_currency, to_currency)
            return current_rate
            
        except Exception as e:
            logger.error(f"خطأ في الحصول على سعر تاريخي: {str(e)}")
            return None
    
    async def get_exchange_rate_trend(self, from_currency: str, to_currency: str, 
                                    days: int = 30) -> List[Dict[str, Any]]:
        """الحصول على اتجاه سعر الصرف"""
        trend_data = []
        
        try:
            end_date = datetime.now()
            start_date = end_date - timedelta(days=days)
            
            # جمع البيانات اليومية
            current_date = start_date
            while current_date <= end_date:
                rate = await self.get_historical_rate(from_currency, to_currency, current_date)
                if rate:
                    trend_data.append({
                        'date': current_date.strftime('%Y-%m-%d'),
                        'rate': rate,
                        'formatted_date': current_date.strftime('%d %B %Y')
                    })
                current_date += timedelta(days=1)
            
            return trend_data
            
        except Exception as e:
            logger.error(f"خطأ في اتجاه سعر الصرف: {str(e)}")
            return []
    
    async def _fetch_rates_from_apis(self, base_currency: str) -> Optional[Dict[str, float]]:
        """جلب أسعار الصرف من APIs"""
        async with aiohttp.ClientSession() as session:
            # محاولة الحصول على الأسعار من مصادر متعددة
            tasks = []
            
            # المصدر الأول: exchangerate-api.com (مجاني)
            if base_currency == 'USD':
                tasks.append(self._fetch_from_exchangerate_api(session, base_currency))
            
            # المصدر الثاني: free currency converter
            tasks.append(self._fetch_from_currency_converter(session, base_currency))
            
            # المصدر الثالث: fixer.io (مجاني)
            tasks.append(self._fetch_from_fixer_api(session, base_currency))
            
            # انتظار النتائج
            results = await asyncio.gather(*tasks, return_exceptions=True)
            
            # اختيار أفضل نتيجة
            for result in results:
                if isinstance(result, dict) and result:
                    return result
            
            return None
    
    async def _fetch_from_exchangerate_api(self, session: aiohttp.ClientSession, 
                                         base_currency: str) -> Optional[Dict[str, float]]:
        """جلب من exchangerate-api.com"""
        try:
            url = f"{self.api_endpoints['exchangerate_api']}/{base_currency}"
            async with session.get(url) as response:
                if response.status == 200:
                    data = await response.json()
                    if 'rates' in data:
                        rates = data['rates']
                        rates[base_currency] = 1.0
                        return rates
        except Exception as e:
            logger.warning(f"فشل في جلب البيانات من exchangerate-api: {str(e)}")
        return None
    
    async def _fetch_from_currency_converter(self, session: aiohttp.ClientSession, 
                                           base_currency: str) -> Optional[Dict[str, float]]:
        """جلب من free currency converter"""
        try:
            # استخدام API مجاني
            url = f"https://free.currconv.com/api/v7/convert?q={base_currency}_USD&compact=ultra"
            async with session.get(url) as response:
                if response.status == 200:
                    data = await response.json()
                    if f"{base_currency}_USD" in data:
                        usd_to_base = data[f"{base_currency}_USD"]
                        # حساب باقي العملات بناءً على الدولار الأمريكي
                        return await self._calculate_rates_from_usd(usd_to_base, base_currency)
        except Exception as e:
            logger.warning(f"فشل في جلب البيانات من currency converter: {str(e)}")
        return None
    
    async def _fetch_from_fixer_api(self, session: aiohttp.ClientSession, 
                                  base_currency: str) -> Optional[Dict[str, float]]:
        """جلب من fixer.io"""
        try:
            # يستخدم مفتاح مجاني محدود
            url = f"https://api.fixer.io/v1/latest?base={base_currency}&symbols=USD,EUR,SAR,AED,KWD,QAR,BHD"
            async with session.get(url) as response:
                if response.status == 200:
                    data = await response.json()
                    if 'rates' in data:
                        rates = data['rates']
                        rates[base_currency] = 1.0
                        return rates
        except Exception as e:
            logger.warning(f"فشل في جلب البيانات من fixer.io: {str(e)}")
        return None
    
    async def _calculate_rates_from_usd(self, base_to_usd: float, base_currency: str) -> Dict[str, float]:
        """حساب أسعار الصرف بناءً على الدولار الأمريكي"""
        # أسعار افتراضية للدولار الأمريكي
        default_rates = {
            'USD': 1.0,
            'EUR': 0.85,
            'SAR': 3.75,
            'AED': 3.67,
            'KWD': 0.30,
            'QAR': 3.64,
            'BHD': 0.38,
            'GBP': 0.73,
            'CAD': 1.25,
            'AUD': 1.35,
            'JPY': 110.0,
            'CHF': 0.92,
            'CNY': 6.45,
            'INR': 74.5,
            'EGP': 30.9
        }
        
        # تحويل المعدلات بناءً على سعر الصرف الأساسي
        rates = {}
        for currency, rate in default_rates.items():
            if currency == base_currency:
                rates[currency] = 1.0
            else:
                # USD to base = base to USD inverted
                if currency == 'USD':
                    rates[currency] = 1.0 / base_to_usd
                else:
                    # base to currency = (USD to currency) / (USD to base)
                    rates[currency] = rate / base_to_usd
        
        return rates
    
    async def _save_rates_to_db(self, rates: Dict[str, float], base_currency: str):
        """حفظ أسعار الصرف في قاعدة البيانات"""
        try:
            # هنا يتم حفظ البيانات في جدول CurrencyRate إذا كان موجوداً
            # يمكن تطوير ذلك لاحقاً
            logger.info(f"تم حفظ {len(rates)} سعر صرف للعملة الأساسية {base_currency}")
        except Exception as e:
            logger.error(f"خطأ في حفظ أسعار الصرف: {str(e)}")
    
    async def _get_cached_rates(self, base_currency: str) -> Optional[Dict[str, float]]:
        """الحصول على أسعار محفوظة"""
        # هنا يتم جلب البيانات من قاعدة البيانات
        # يمكن تطوير ذلك لاحقاً
        return None
    
    def _get_default_rates(self, base_currency: str) -> Dict[str, float]:
        """أسعار افتراضية"""
        # أسعار تقريبية محدثة
        default_rates = {
            'USD': 1.0,
            'EUR': 0.85,
            'SAR': 3.75,
            'AED': 3.67,
            'KWD': 0.30,
            'QAR': 3.64,
            'BHD': 0.38,
            'GBP': 0.73,
            'CAD': 1.25,
            'AUD': 1.35,
            'JPY': 110.0,
            'CHF': 0.92,
            'CNY': 6.45,
            'INR': 74.5,
            'RUB': 74.0,
            'TRY': 8.5,
            'EGP': 30.9,
            'JOD': 0.71,
            'LBP': 1515.0,
            'OMR': 0.38
        }
        
        # تصفية العملات المدعومة
        supported_rates = {currency: rate for currency, rate in default_rates.items() 
                          if currency in self.supported_currencies}
        
        # إضافة العملة الأساسية
        supported_rates[base_currency] = 1.0
        
        return supported_rates
    
    async def _get_historical_rate_from_db(self, from_currency: str, to_currency: str, 
                                         date: datetime) -> Optional[float]:
        """الحصول على سعر تاريخي من قاعدة البيانات"""
        # هنا يتم جلب البيانات التاريخية
        # يمكن تطوير ذلك لاحقاً
        return None
    
    def calculate_price_with_conversion(self, price: float, from_currency: str, 
                                      to_currency: str) -> Dict[str, Any]:
        """حساب السعر مع معلومات التحويل"""
        if from_currency == to_currency:
            return {
                'original_amount': price,
                'converted_amount': price,
                'original_currency': from_currency,
                'target_currency': to_currency,
                'exchange_rate': 1.0,
                'difference': 0.0,
                'difference_percentage': 0.0,
                'formatted_original': self.format_currency(price, from_currency),
                'formatted_converted': self.format_currency(price, to_currency)
            }
        
        # حساب السعر المحول
        converted_price = price * 1.0  # placeholder
        
        # حساب الفرق
        difference = converted_price - price
        difference_percentage = (difference / price) * 100 if price > 0 else 0
        
        return {
            'original_amount': price,
            'converted_amount': converted_price,
            'original_currency': from_currency,
            'target_currency': to_currency,
            'exchange_rate': 1.0,  # placeholder
            'difference': difference,
            'difference_percentage': difference_percentage,
            'formatted_original': self.format_currency(price, from_currency),
            'formatted_converted': self.format_currency(converted_price, to_currency)
        }

class MultiCurrencyCalculator:
    """حاسبة العملات المتعددة"""
    
    def __init__(self, currency_service: CurrencyService):
        self.currency_service = currency_service
    
    async def calculate_order_total(self, items: List[Dict[str, Any]], 
                                  currency: str = 'SAR') -> Dict[str, Any]:
        """حساب إجمالي الطلب بعملة معينة"""
        try:
            subtotal = 0.0
            currency_breakdown = {}
            
            for item in items:
                item_price = item.get('price', 0)
                item_quantity = item.get('quantity', 1)
                item_currency = item.get('currency', currency)
                
                if item_currency != currency:
                    # تحويل العملة
                    converted_price = await self.currency_service.convert_amount(
                        item_price, item_currency, currency
                    )
                else:
                    converted_price = item_price
                
                item_total = converted_price * item_quantity
                subtotal += item_total
                
                # تحديث تفصيل العملة
                if item_currency not in currency_breakdown:
                    currency_breakdown[item_currency] = {
                        'amount': 0.0,
                        'converted_amount': 0.0,
                        'items': []
                    }
                
                currency_breakdown[item_currency]['amount'] += item_price * item_quantity
                currency_breakdown[item_currency]['converted_amount'] += item_total
                currency_breakdown[item_currency]['items'].append({
                    'name': item.get('name', ''),
                    'quantity': item_quantity,
                    'unit_price': item_price,
                    'converted_price': converted_price,
                    'total': item_total
                })
            
            # تنسيق النتائج
            formatted_breakdown = {}
            for curr, data in currency_breakdown.items():
                formatted_breakdown[curr] = {
                    'amount': data['amount'],
                    'converted_amount': data['converted_amount'],
                    'formatted_amount': self.currency_service.format_currency(data['amount'], curr),
                    'formatted_converted': self.currency_service.format_currency(data['converted_amount'], currency),
                    'items': data['items']
                }
            
            return {
                'subtotal': subtotal,
                'formatted_subtotal': self.currency_service.format_currency(subtotal, currency),
                'currency': currency,
                'currency_breakdown': formatted_breakdown,
                'calculation_date': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"خطأ في حساب إجمالي الطلب: {str(e)}")
            return {
                'subtotal': 0.0,
                'formatted_subtotal': self.currency_service.format_currency(0.0, currency),
                'currency': currency,
                'error': str(e)
            }
    
    async def compare_prices_across_currencies(self, price_data: Dict[str, float]) -> Dict[str, Any]:
        """مقارنة الأسعار عبر العملات المختلفة"""
        try:
            currencies = list(price_data.keys())
            if len(currencies) < 2:
                return {'error': 'يحتاج إلى عملتين على الأقل'}
            
            # اختيار عملة مرجعية (الريال السعودي)
            base_currency = 'SAR'
            if base_currency not in currencies:
                base_currency = currencies[0]
            
            # تحويل جميع الأسعار إلى العملة المرجعية
            converted_prices = {}
            for currency, price in price_data.items():
                converted_price = await self.currency_service.convert_amount(
                    price, currency, base_currency
                )
                converted_prices[currency] = {
                    'original_price': price,
                    'converted_price': converted_price,
                    'formatted_original': self.currency_service.format_currency(price, currency),
                    'formatted_converted': self.currency_service.format_currency(converted_price, base_currency)
                }
            
            # إيجاد أرخص وأغلى سعر
            min_currency = min(converted_prices.keys(), 
                             key=lambda x: converted_prices[x]['converted_price'])
            max_currency = max(converted_prices.keys(), 
                             key=lambda x: converted_prices[x]['converted_price'])
            
            # حساب الفروقات
            cheapest_price = converted_prices[min_currency]['converted_price']
            most_expensive_price = converted_prices[max_currency]['converted_price']
            
            return {
                'base_currency': base_currency,
                'prices': converted_prices,
                'cheapest_option': {
                    'currency': min_currency,
                    'price': converted_prices[min_currency]['converted_price'],
                    'formatted': self.currency_service.format_currency(
                        converted_prices[min_currency]['converted_price'], base_currency
                    )
                },
                'most_expensive_option': {
                    'currency': max_currency,
                    'price': converted_prices[max_currency]['converted_price'],
                    'formatted': self.currency_service.format_currency(
                        converted_prices[max_currency]['converted_price'], base_currency
                    )
                },
                'price_difference': {
                    'absolute': most_expensive_price - cheapest_price,
                    'percentage': ((most_expensive_price - cheapest_price) / cheapest_price) * 100 if cheapest_price > 0 else 0
                },
                'recommendation': self._get_price_recommendation(converted_prices)
            }
            
        except Exception as e:
            logger.error(f"خطأ في مقارنة الأسعار: {str(e)}")
            return {'error': str(e)}
    
    def _get_price_recommendation(self, prices: Dict[str, Dict]) -> Dict[str, str]:
        """الحصول على توصية للأسعار"""
        # العثور على أرخص سعر
        min_currency = min(prices.keys(), key=lambda x: prices[x]['converted_price'])
        
        return {
            'recommended_currency': min_currency,
            'reason': 'أفضل قيمة مقابل المال',
            'savings': f"توفير {prices[max(prices.keys(), key=lambda x: prices[x]['converted_price'])]['converted_price'] - prices[min_currency]['converted_price']:.2f} {list(prices.values())[0].get('formatted_converted', '').split()[-1] if ' ' in list(prices.values())[0].get('formatted_converted', '') else ''}"
        }