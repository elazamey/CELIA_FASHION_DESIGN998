"""
خدمة التسعير المتقدمة للطلبات المزدوجة (جملة + قطاعي)
تتعامل مع تسعير الجملة، التسعير المتدرج، والعملات المتعددة
"""

from typing import Dict, List, Optional, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from decimal import Decimal, ROUND_HALF_UP
import json
from datetime import datetime

from ..models import (
    Product, User, WholesaleCustomer, PricingTier, Currency, 
    BulkDiscount, OrderItem
)

class WholesalePricingService:
    """خدمة التسعير المتقدمة للطلبات المزدوجة"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_product_price(
        self, 
        product_id: int, 
        quantity: int = 1,
        customer_type: str = 'retail',
        customer_id: Optional[int] = None,
        target_currency: str = 'USD'
    ) -> Dict:
        """
        الحصول على سعر المنتج حسب نوع العميل والكمية
        
        Args:
            product_id: معرف المنتج
            quantity: الكمية المطلوبة
            customer_type: نوع العميل (retail, wholesale, vip)
            customer_id: معرف العميل (للجملة)
            target_currency: العملة المطلوبة
            
        Returns:
            Dict: تفاصيل السعر مع الخصومات المطبقة
        """
        product = self.db.query(Product).filter(Product.id == product_id).first()
        if not product:
            raise ValueError("المنتج غير موجود")
        
        # السعر الأساسي
        base_price = product.price
        
        # الحصول على سعر الصرف
        exchange_rate = self._get_exchange_rate(product.currency, target_currency)
        
        # تطبيق نوع التسعير حسب نوع العميل
        if customer_type == 'wholesale':
            pricing_result = self._calculate_wholesale_price(
                product_id, quantity, customer_id, target_currency
            )
        else:
            pricing_result = self._calculate_retail_price(
                product_id, quantity, customer_type, target_currency
            )
        
        return {
            'product_id': product_id,
            'product_name': product.name,
            'sku': product.sku,
            'base_price': base_price,
            'currency': target_currency,
            'exchange_rate': exchange_rate,
            'quantity': quantity,
            'unit_price': pricing_result['unit_price'],
            'total_price': pricing_result['total_price'],
            'discount_applied': pricing_result.get('discount_applied', 0),
            'pricing_tier': pricing_result.get('pricing_tier'),
            'original_price': pricing_result.get('original_price'),
            'savings': pricing_result.get('savings', 0)
        }
    
    def _calculate_wholesale_price(
        self, 
        product_id: int, 
        quantity: int, 
        customer_id: Optional[int],
        target_currency: str
    ) -> Dict:
        """حساب سعر الجملة"""
        product = self.db.query(Product).filter(Product.id == product_id).first()
        
        # الحصول على العميل
        customer = None
        if customer_id:
            customer = self.db.query(WholesaleCustomer).filter(
                WholesaleCustomer.id == customer_id
            ).first()
        
        # البحث عن أفضل مستوى تسعير
        pricing_tier = self._get_best_pricing_tier(product_id, quantity, 'wholesale')
        
        unit_price = product.price
        discount_applied = 0
        
        if pricing_tier:
            discount_applied = pricing_tier.discount_percentage
            unit_price = unit_price * (1 - discount_applied / 100)
        
        # تطبيق خصومات الكمية الإضافية
        bulk_discount = self._get_best_bulk_discount(product_id, quantity)
        if bulk_discount:
            if bulk_discount.discount_type == 'percentage':
                unit_price = unit_price * (1 - bulk_discount.discount_value / 100)
                discount_applied += bulk_discount.discount_value
            else:  # fixed amount
                unit_price = max(0, unit_price - bulk_discount.discount_value)
                savings = bulk_discount.discount_value * quantity
        else:
            savings = 0
        
        # تحويل العملة
        unit_price = self._convert_currency(unit_price, product.currency, target_currency)
        original_price = self._convert_currency(product.price, product.currency, target_currency)
        
        return {
            'unit_price': round(unit_price, 2),
            'total_price': round(unit_price * quantity, 2),
            'discount_applied': round(discount_applied, 2),
            'pricing_tier': pricing_tier.name if pricing_tier else None,
            'original_price': round(original_price, 2),
            'savings': round(savings * quantity if 'savings' in locals() else 0, 2)
        }
    
    def _calculate_retail_price(
        self, 
        product_id: int, 
        quantity: int, 
        customer_type: str,
        target_currency: str
    ) -> Dict:
        """حساب سعر التجزئة"""
        product = self.db.query(Product).filter(Product.id == product_id).first()
        
        unit_price = product.price
        discount_applied = 0
        
        # البحث عن مستوى تسعير للتجزئة
        pricing_tier = self._get_best_pricing_tier(product_id, quantity, customer_type)
        
        if pricing_tier:
            discount_applied = pricing_tier.discount_percentage
            unit_price = unit_price * (1 - discount_applied / 100)
        
        # تحويل العملة
        unit_price = self._convert_currency(unit_price, product.currency, target_currency)
        original_price = self._convert_currency(product.price, product.currency, target_currency)
        
        return {
            'unit_price': round(unit_price, 2),
            'total_price': round(unit_price * quantity, 2),
            'discount_applied': round(discount_applied, 2),
            'pricing_tier': pricing_tier.name if pricing_tier else None,
            'original_price': round(original_price, 2),
            'savings': 0
        }
    
    def _get_best_pricing_tier(
        self, 
        product_id: int, 
        quantity: int, 
        customer_type: str
    ) -> Optional[PricingTier]:
        """الحصول على أفضل مستوى تسعير"""
        # البحث عن مستويات التسعير المناسبة
        pricing_tiers = self.db.query(PricingTier).filter(
            and_(
                PricingTier.is_active == True,
                PricingTier.customer_type.in_(['all', customer_type]),
                PricingTier.min_quantity <= quantity,
                or_(
                    PricingTier.max_quantity.is_(None),
                    PricingTier.max_quantity >= quantity
                )
            )
        ).order_by(PricingTier.discount_percentage.desc()).all()
        
        return pricing_tiers[0] if pricing_tiers else None
    
    def _get_best_bulk_discount(self, product_id: int, quantity: int) -> Optional[BulkDiscount]:
        """الحصول على أفضل خصم كمي"""
        bulk_discounts = self.db.query(BulkDiscount).filter(
            and_(
                BulkDiscount.is_active == True,
                or_(
                    BulkDiscount.product_id == product_id,
                    BulkDiscount.product_id.is_(None)
                ),
                BulkDiscount.min_quantity <= quantity,
                or_(
                    BulkDiscount.max_quantity.is_(None),
                    BulkDiscount.max_quantity >= quantity
                ),
                or_(
                    BulkDiscount.valid_from.is_(None),
                    BulkDiscount.valid_from <= datetime.utcnow()
                ),
                or_(
                    BulkDiscount.valid_to.is_(None),
                    BulkDiscount.valid_to >= datetime.utcnow()
                )
            )
        ).order_by(BulkDiscount.discount_value.desc()).all()
        
        return bulk_discounts[0] if bulk_discounts else None
    
    def _get_exchange_rate(self, from_currency: str, to_currency: str) -> float:
        """الحصول على سعر الصرف"""
        if from_currency == to_currency:
            return 1.0
        
        # البحث في جدول العملات
        from_rate = self.db.query(Currency.exchange_rate).filter(
            Currency.code == from_currency
        ).first()
        
        to_rate = self.db.query(Currency.exchange_rate).filter(
            Currency.code == to_currency
        ).first()
        
        if not from_rate or not to_rate:
            return 1.0
        
        return from_rate.exchange_rate / to_rate.exchange_rate
    
    def _convert_currency(self, amount: float, from_currency: str, to_currency: str) -> float:
        """تحويل المبلغ من عملة إلى أخرى"""
        if from_currency == to_currency:
            return amount
        
        exchange_rate = self._get_exchange_rate(from_currency, to_currency)
        return amount * exchange_rate
    
    def calculate_order_total(
        self, 
        order_items: List[Dict], 
        customer_type: str = 'retail',
        customer_id: Optional[int] = None,
        target_currency: str = 'USD'
    ) -> Dict:
        """
        حساب إجمالي الطلب
        
        Args:
            order_items: قائمة عناصر الطلب [{product_id, quantity}]
            customer_type: نوع العميل
            customer_id: معرف العميل
            target_currency: العملة المطلوبة
            
        Returns:
            Dict: تفاصيل إجمالي الطلب
        """
        subtotal = 0
        total_discount = 0
        items_summary = []
        
        for item in order_items:
            pricing = self.get_product_price(
                product_id=item['product_id'],
                quantity=item['quantity'],
                customer_type=customer_type,
                customer_id=customer_id,
                target_currency=target_currency
            )
            
            subtotal += pricing['total_price']
            total_discount += pricing['savings']
            
            items_summary.append({
                'product_id': item['product_id'],
                'quantity': item['quantity'],
                'unit_price': pricing['unit_price'],
                'total_price': pricing['total_price'],
                'discount_applied': pricing['discount_applied'],
                'savings': pricing['savings'],
                'pricing_tier': pricing['pricing_tier']
            })
        
        # حساب التكلفة الإضافية (الشحن، الضريبة)
        shipping_cost = self._calculate_shipping_cost(subtotal, customer_type)
        tax_amount = self._calculate_tax(subtotal, customer_type)
        
        total_amount = subtotal + shipping_cost + tax_amount
        
        return {
            'subtotal': round(subtotal, 2),
            'total_discount': round(total_discount, 2),
            'shipping_cost': round(shipping_cost, 2),
            'tax_amount': round(tax_amount, 2),
            'total_amount': round(total_amount, 2),
            'currency': target_currency,
            'items': items_summary
        }
    
    def _calculate_shipping_cost(self, subtotal: float, customer_type: str) -> float:
        """حساب تكلفة الشحن"""
        # قواعد الشحن للطلبات المزدوجة
        if customer_type == 'wholesale':
            # شحن مجاني للطلبات الكبيرة في الجملة
            if subtotal >= 1000:
                return 0
            else:
                return 50  # تكلفة شحن ثابتة للجملة الصغيرة
        else:
            # شحن مجاني للطلبات الكبيرة في التجزئة
            if subtotal >= 200:
                return 0
            else:
                return 15  # تكلفة شحن التجزئة
    
    def _calculate_tax(self, subtotal: float, customer_type: str) -> float:
        """حساب الضريبة"""
        # معدل ضريبة عام (يمكن تحسينه حسب المنطقة)
        if customer_type == 'wholesale':
            return subtotal * 0.05  # 5% للجملة
        else:
            return subtotal * 0.15  # 15% للتجزئة
    
    def validate_credit_limit(
        self, 
        customer_id: int, 
        order_amount: float
    ) -> Dict:
        """التحقق من حد الائتمان للعميل الجملة"""
        customer = self.db.query(WholesaleCustomer).filter(
            WholesaleCustomer.id == customer_id
        ).first()
        
        if not customer:
            return {'valid': False, 'message': 'عميل الجملة غير موجود'}
        
        # التحقق من حد الائتمان
        if order_amount > customer.credit_limit:
            return {
                'valid': False, 
                'message': f'المبلغ يتجاوز حد الائتمان ({customer.credit_limit:,.2f})',
                'credit_limit': customer.credit_limit,
                'current_balance': customer.credit_balance
            }
        
        # التحقق من الرصيد المتاح
        available_credit = customer.credit_limit - customer.credit_balance
        if order_amount > available_credit:
            return {
                'valid': False,
                'message': f'الرصيد المتاح ({available_credit:,.2f}) غير كافي',
                'available_credit': available_credit,
                'credit_limit': customer.credit_limit
            }
        
        return {
            'valid': True,
            'message': 'حد الائتمان متاح',
            'available_credit': available_credit,
            'credit_limit': customer.credit_limit
        }
    
    def get_currency_rates(self) -> Dict:
        """الحصول على جميع أسعار الصرف"""
        currencies = self.db.query(Currency).filter(Currency.is_active == True).all()
        
        return {
            currency.code: {
                'name': currency.name,
                'symbol': currency.symbol,
                'exchange_rate': currency.exchange_rate,
                'decimal_places': currency.decimal_places,
                'is_default': currency.is_default
            }
            for currency in currencies
        }
    
    def update_exchange_rate(self, currency_code: str, new_rate: float) -> bool:
        """تحديث سعر الصرف"""
        currency = self.db.query(Currency).filter(Currency.code == currency_code).first()
        if not currency:
            return False
        
        currency.exchange_rate = new_rate
        currency.last_updated = datetime.utcnow()
        self.db.commit()
        
        return True
    
    def create_pricing_tier(
        self, 
        name: str, 
        min_quantity: int, 
        max_quantity: Optional[int],
        discount_percentage: float,
        customer_type: str = 'all',
        currency: str = 'USD'
    ) -> PricingTier:
        """إنشاء مستوى تسعير جديد"""
        pricing_tier = PricingTier(
            name=name,
            min_quantity=min_quantity,
            max_quantity=max_quantity,
            discount_percentage=discount_percentage,
            customer_type=customer_type,
            currency=currency
        )
        
        self.db.add(pricing_tier)
        self.db.commit()
        self.db.refresh(pricing_tier)
        
        return pricing_tier
    
    def create_bulk_discount(
        self, 
        name: str, 
        min_quantity: int, 
        discount_type: str,
        discount_value: float,
        product_id: Optional[int] = None,
        category_id: Optional[int] = None
    ) -> BulkDiscount:
        """إنشاء خصم كمي جديد"""
        bulk_discount = BulkDiscount(
            name=name,
            min_quantity=min_quantity,
            discount_type=discount_type,
            discount_value=discount_value,
            product_id=product_id,
            category_id=category_id
        )
        
        self.db.add(bulk_discount)
        self.db.commit()
        self.db.refresh(bulk_discount)
        
        return bulk_discount
    
    def get_wholesale_customer_credit_status(self, customer_id: int) -> Dict:
        """الحصول على حالة الائتمان لعميل الجملة"""
        customer = self.db.query(WholesaleCustomer).filter(
            WholesaleCustomer.id == customer_id
        ).first()
        
        if not customer:
            return {'error': 'عميل الجملة غير موجود'}
        
        available_credit = customer.credit_limit - customer.credit_balance
        credit_utilization = (customer.credit_balance / customer.credit_limit * 100) if customer.credit_limit > 0 else 0
        
        return {
            'customer_id': customer_id,
            'company_name': customer.company_name,
            'credit_limit': customer.credit_limit,
            'current_balance': customer.credit_balance,
            'available_credit': available_credit,
            'credit_utilization_percentage': round(credit_utilization, 2),
            'credit_rating': customer.credit_rating,
            'payment_terms': customer.payment_terms
        }