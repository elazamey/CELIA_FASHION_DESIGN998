"""
خدمة توليد وإدارة عروض الأسعار للمنتجات المخصصة
تتضمن حساب التسعير وإرسال العروض وإدارتها
"""

from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc, asc
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime, timedelta
import json
import math

from ..models.custom_products import (
    CustomProduct, Quote, Manufacturer, ProductionStep,
    CustomProductStatus, QuoteStatus, ProductionPriority
)
from ..schemas.custom_products import QuoteCreate
from ..utils.pricing_engine import PricingEngine
from ..utils.production_tracker import ProductionTracker
from ..services.notification_service import NotificationService

class QuoteService:
    """خدمة إدارة عروض الأسعار"""
    
    def __init__(self, db: Session):
        self.db = db
        self.pricing_engine = PricingEngine(db)
        self.production_tracker = ProductionTracker(db)
    
    async def find_suitable_manufacturers(
        self, 
        custom_product: CustomProduct
    ) -> List[Manufacturer]:
        """العثور على المصنّعين المناسبين لمنتج مخصص"""
        try:
            query = self.db.query(Manufacturer).filter(
                Manufacturer.status == "active",
                Manufacturer.verification_status == "verified"
            )
            
            # فلترة حسب القدرة الإنتاجية
            query = query.filter(
                or_(
                    Manufacturer.maximum_capacity >= custom_product.requested_quantity,
                    Manufacturer.maximum_capacity.is_(None)
                )
            )
            
            # فلترة حسب الحد الأدنى لقيمة الطلب
            query = query.filter(
                or_(
                    Manufacturer.minimum_order_value <= custom_product.budget_range_max,
                    Manufacturer.minimum_order_value.is_(None)
                )
            )
            
            # فلترة حسب التخصص
            if custom_product.complexity_level:
                complexity_mapping = {
                    "simple": ["clothing", "textiles", "garments"],
                    "medium": ["clothing", "textiles", "garments", "apparel"],
                    "complex": ["clothing", "textiles", "garments", "apparel", "custom"],
                    "advanced": ["clothing", "textiles", "garments", "apparel", "custom", "luxury"]
                }
                
                relevant_categories = complexity_mapping.get(
                    custom_product.complexity_level, 
                    ["clothing", "textiles"]
                )
                
                # البحث في فئات المنتجات
                manufacturer_categories = []
                for manufacturer in query.all():
                    if manufacturer.product_categories:
                        for category in manufacturer.product_categories:
                            if any(rel_cat in category.lower() for rel_cat in relevant_categories):
                                manufacturer_categories.append(manufacturer.id)
                                break
                
                if manufacturer_categories:
                    query = query.filter(Manufacturer.id.in_(manufacturer_categories))
            
            # ترتيب حسب التقييم والقدرة
            manufacturers = query.order_by(
                desc(Manufacturer.overall_rating),
                desc(Manufacturer.on_time_delivery_rate),
                asc(Manufacturer.base_hourly_rate)
            ).limit(10).all()  # الحد الأقصى 10 المصنّعين
            
            return manufacturers
            
        except Exception as e:
            raise Exception(f"خطأ في العثور على المصنّعين المناسبين: {str(e)}")
    
    def find_suitable_manufacturers_by_specs(
        self,
        specifications: List[Dict[str, Any]],
        material_preferences: Optional[List[str]] = None
    ) -> List[Manufacturer]:
        """العثور على المصنّعين المناسبين بناءً على المواصفات والمواد"""
        try:
            query = self.db.query(Manufacturer).filter(
                Manufacturer.status == "active",
                Manufacturer.verification_status == "verified"
            )
            
            # إضافة مواصفات المواد في البحث
            if material_preferences:
                material_manufacturers = []
                for manufacturer in query.all():
                    if manufacturer.manufacturing_capabilities:
                        capabilities = [cap.lower() for cap in manufacturer.manufacturing_capabilities]
                        if any(pref.lower() in cap for pref in material_preferences for cap in capabilities):
                            material_manufacturers.append(manufacturer.id)
                
                if material_manufacturers:
                    query = query.filter(Manufacturer.id.in_(material_manufacturers))
            
            # ترتيب حسب التقييم
            manufacturers = query.order_by(
                desc(Manufacturer.overall_rating),
                desc(Manufacturer.reliability_score)
            ).all()
            
            return manufacturers
            
        except Exception as e:
            raise Exception(f"خطأ في العثور على المصنّعين بالمواصفات: {str(e)}")
    
    async def create_initial_quote_request(
        self,
        custom_product: CustomProduct,
        manufacturer: Manufacturer
    ) -> Quote:
        """إنشاء طلب عرض سعر أولي لمصنّع"""
        try:
            # إنشاء رقم فريد للعرض
            year = datetime.now().year
            count = self.db.query(Quote).filter(
                Quote.custom_product_id == custom_product.id
            ).count() + 1
            
            quote_number = f"Q-{year}-{custom_product.custom_product_code}-{count:03d}"
            
            # حساب التقدير الأولي باستخدام محرك التسعير
            initial_estimate = await self.pricing_engine.calculate_initial_quote(
                custom_product=custom_product,
                manufacturer=manufacturer
            )
            
            # إنشاء عرض سعر أولي
            quote = Quote(
                quote_number=quote_number,
                custom_product_id=custom_product.id,
                manufacturer_id=manufacturer.id,
                quote_title=f"عرض سعر - {custom_product.product_name}",
                unit_price=initial_estimate['unit_price'],
                total_quantity=custom_product.requested_quantity,
                material_cost=initial_estimate['material_cost'],
                labor_cost=initial_estimate['labor_cost'],
                machinery_cost=initial_estimate['machinery_cost'],
                overhead_cost=initial_estimate['overhead_cost'],
                profit_margin=initial_estimate['profit_margin'],
                shipping_cost=initial_estimate.get('shipping_cost', 0),
                estimated_production_days=initial_estimate['production_days'],
                estimated_delivery_date=datetime.now() + timedelta(days=initial_estimate['production_days']),
                valid_until=datetime.now() + timedelta(days=30),  # صالح لمدة 30 يوم
                status=QuoteStatus.DRAFT,
                currency="USD"
            )
            
            # حساب المبالغ النهائية
            subtotal = quote.unit_price * quote.total_quantity
            total_amount = subtotal - quote.discount_amount + quote.tax_amount + quote.shipping_cost
            
            quote.subtotal = subtotal
            quote.total_amount = total_amount
            
            self.db.add(quote)
            self.db.commit()
            self.db.refresh(quote)
            
            # إرسال إشعار للمصنّع
            await NotificationService.send_to_manufacturer(
                manufacturer.id,
                "quote_request",
                f"طلب عرض سعر جديد: {custom_product.product_name}",
                {
                    "custom_product_id": custom_product.id,
                    "quote_id": quote.id,
                    "urgency": custom_product.priority.value
                }
            )
            
            return quote
            
        except Exception as e:
            self.db.rollback()
            raise Exception(f"خطأ في إنشاء طلب العرض الأولي: {str(e)}")
    
    async def generate_quote_from_specs(
        self,
        custom_product: CustomProduct,
        manufacturer: Manufacturer,
        specifications: List[Dict[str, Any]],
        additional_requirements: Optional[Dict[str, Any]] = None
    ) -> Quote:
        """توليد عرض سعر شامل من المواصفات"""
        try:
            # حساب التسعير المفصل
            pricing_breakdown = await self.pricing_engine.calculate_detailed_pricing(
                custom_product=custom_product,
                manufacturer=manufacturer,
                specifications=specifications,
                additional_requirements=additional_requirements
            )
            
            # تقدير وقت الإنتاج
            time_estimate = await self.production_tracker.estimate_production_time(
                specifications=specifications,
                complexity_level=custom_product.complexity_level,
                manufacturer=manufacturer,
                quantity=custom_product.requested_quantity
            )
            
            # إنشاء رقم العرض
            year = datetime.now().year
            count = self.db.query(Quote).filter(
                Quote.custom_product_id == custom_product.id
            ).count() + 1
            
            quote_number = f"Q-{year}-{custom_product.custom_product_code}-{count:03d}"
            
            # إنشاء العرض
            quote = Quote(
                quote_number=quote_number,
                custom_product_id=custom_product.id,
                manufacturer_id=manufacturer.id,
                quote_title=f"عرض سعر مفصل - {custom_product.product_name}",
                
                # الأسعار الأساسية
                unit_price=pricing_breakdown['unit_price'],
                total_quantity=custom_product.requested_quantity,
                
                # تفصيل التكاليف
                material_cost=pricing_breakdown['material_cost'],
                labor_cost=pricing_breakdown['labor_cost'],
                machinery_cost=pricing_breakdown['machinery_cost'],
                overhead_cost=pricing_breakdown['overhead_cost'],
                profit_margin=pricing_breakdown['profit_margin'],
                
                # الخصومات والضرائب
                discount_percentage=additional_requirements.get('discount_percentage', 0) if additional_requirements else 0,
                tax_percentage=additional_requirements.get('tax_percentage', 15) if additional_requirements else 15,
                
                # شروط التسليم
                estimated_production_days=time_estimate['total_days'],
                estimated_delivery_date=datetime.now() + timedelta(days=time_estimate['total_days']),
                shipping_cost=pricing_breakdown.get('shipping_cost', 0),
                
                # شروط الدفع
                payment_terms=additional_requirements.get('payment_terms', "50% عربون، 50% عند التسليم") if additional_requirements else "50% عربون، 50% عند التسليم",
                deposit_percentage=50,
                
                # الصلاحية والمرفقات
                valid_until=datetime.now() + timedelta(days=30),
                is_sample_included=custom_product.rush_order,  # عينات للطلبات العاجلة
                sample_cost=pricing_breakdown.get('sample_cost', 0),
                status=QuoteStatus.SENT,
                currency="USD"
            )
            
            # حساب المبالغ النهائية
            subtotal = quote.unit_price * quote.total_quantity
            discount_amount = subtotal * (quote.discount_percentage / 100)
            taxable_amount = subtotal - discount_amount
            tax_amount = taxable_amount * (quote.tax_percentage / 100)
            
            quote.subtotal = subtotal
            quote.discount_amount = discount_amount
            quote.tax_amount = tax_amount
            quote.deposit_amount = (subtotal - discount_amount + tax_amount) * 0.5
            quote.total_amount = subtotal - discount_amount + tax_amount + quote.shipping_cost
            
            self.db.add(quote)
            self.db.commit()
            self.db.refresh(quote)
            
            # إنشاء مراحل الإنتاج
            await self._create_production_steps(quote, time_estimate['breakdown'])
            
            return quote
            
        except Exception as e:
            self.db.rollback()
            raise Exception(f"خطأ في توليد العرض المفصل: {str(e)}")
    
    async def _create_production_steps(self, quote: Quote, time_breakdown: List[Dict[str, Any]]):
        """إنشاء مراحل الإنتاج بناءً على التقدير الزمني"""
        try:
            for i, step in enumerate(time_breakdown, 1):
                production_step = ProductionStep(
                    custom_product_id=quote.custom_product_id,
                    quote_id=quote.id,
                    step_name=step['name'],
                    step_number=i,
                    step_description=step.get('description', ''),
                    estimated_duration=step.get('duration_hours', 24),
                    estimated_cost=step.get('cost', 0.0),
                    required_resources=step.get('resources', []),
                    required_machinery=step.get('machinery', []),
                    required_skills=step.get('skills', []),
                    quality_check_required=step.get('quality_check', True)
                )
                
                self.db.add(production_step)
            
            self.db.commit()
            
        except Exception as e:
            self.db.rollback()
            raise Exception(f"خطأ في إنشاء مراحل الإنتاج: {str(e)}")
    
    async def update_quote_status(
        self,
        quote_id: int,
        new_status: QuoteStatus,
        notes: Optional[str] = None
    ) -> Quote:
        """تحديث حالة عرض السعر"""
        try:
            quote = self.db.query(Quote).filter(Quote.id == quote_id).first()
            
            if not quote:
                raise ValueError("عرض السعر غير موجود")
            
            old_status = quote.status
            quote.status = new_status
            
            # إضافة الطوابع الزمنية حسب الحالة
            now = datetime.utcnow()
            if new_status == QuoteStatus.SENT:
                quote.sent_at = now
            elif new_status == QuoteStatus.ACCEPTED:
                quote.customer_accepted_at = now
                await self._handle_quote_acceptance(quote)
            elif new_status == QuoteStatus.REJECTED:
                quote.customer_rejected_at = now
            elif new_status == QuoteStatus.EXPIRED:
                # التحقق من انتهاء الصلاحية
                if quote.valid_until and quote.valid_until < now:
                    pass  # الحالة صحيحة
                else:
                    quote.valid_until = now - timedelta(days=1)
            
            # إضافة الملاحظات
            if notes:
                if new_status == QuoteStatus.REJECTED:
                    quote.customer_notes = notes
                else:
                    quote.internal_notes = notes
            
            self.db.commit()
            self.db.refresh(quote)
            
            # إرسال إشعار بالتغيير
            await NotificationService.notify_quote_status_change(quote, old_status, new_status)
            
            return quote
            
        except Exception as e:
            self.db.rollback()
            raise Exception(f"خطأ في تحديث حالة العرض: {str(e)}")
    
    async def _handle_quote_acceptance(self, quote: Quote):
        """التعامل مع قبول عرض السعر"""
        try:
            # تحديث حالة المنتج المخصص
            custom_product = quote.custom_product
            custom_product.status = CustomProductStatus.QUOTE_ACCEPTED
            custom_product.manufacturer_id = quote.manufacturer_id
            custom_product.estimated_production_time = quote.estimated_production_days
            
            # إلغاء العروض الأخرى
            other_quotes = self.db.query(Quote).filter(
                Quote.custom_product_id == custom_product.id,
                Quote.id != quote.id,
                Quote.status == QuoteStatus.SENT
            ).all()
            
            for other_quote in other_quotes:
                other_quote.status = QuoteStatus.CANCELLED
                other_quote.customer_rejected_at = datetime.utcnow()
                other_quote.customer_notes = "تم رفضه تلقائياً بسبب قبول عرض آخر"
            
            # بدء مراحل الإنتاج
            await self._start_production_workflow(custom_product)
            
            self.db.commit()
            
        except Exception as e:
            self.db.rollback()
            raise Exception(f"خطأ في التعامل مع قبول العرض: {str(e)}")
    
    async def _start_production_workflow(self, custom_product: CustomProduct):
        """بدء سير عمل الإنتاج"""
        try:
            # تحديث حالة المنتج
            custom_product.status = CustomProductStatus.PRODUCTION
            
            # إرسال إشعارات
            await NotificationService.send_to_manufacturer(
                custom_product.manufacturer_id,
                "production_started",
                f"بدء إنتاج المنتج: {custom_product.product_name}",
                {"custom_product_id": custom_product.id}
            )
            
            await NotificationService.send_to_user(
                custom_product.user_id,
                "production_started",
                f"تم بدء إنتاج منتجك المخصص: {custom_product.product_name}",
                {"custom_product_id": custom_product.id}
            )
            
        except Exception as e:
            raise Exception(f"خطأ في بدء سير عمل الإنتاج: {str(e)}")
    
    async def compare_quotes(
        self,
        custom_product_id: int,
        user_id: Optional[int] = None
    ) -> Dict[str, Any]:
        """مقارنة عروض الأسعار لمنتج مخصص"""
        try:
            # جلب العروض المقبولة والصالحة
            query = self.db.query(Quote).filter(
                Quote.custom_product_id == custom_product_id,
                Quote.status == QuoteStatus.SENT
            )
            
            # تصفية حسب المستخدم (إذا لم يكن أدمن)
            if user_id:
                custom_product = self.db.query(CustomProduct).filter(
                    CustomProduct.id == custom_product_id
                ).first()
                if custom_product and custom_product.user_id != user_id:
                    raise PermissionError("غير مصرح بالوصول لعروض الأسعار هذا المنتج")
            
            quotes = query.all()
            
            if not quotes:
                return {
                    "message": "لا توجد عروض أسعار للمقارنة",
                    "quotes": [],
                    "comparison": {}
                }
            
            # تحليل المقارنة
            comparison_data = {
                'quotes': [],
                'best_price': None,
                'fastest_delivery': None,
                'best_value': None,
                'price_range': {'min': float('inf'), 'max': 0},
                'delivery_range': {'min': float('inf'), 'max': 0}
            }
            
            for quote in quotes:
                # معلومات المصنّع
                manufacturer = self.db.query(Manufacturer).filter(
                    Manufacturer.id == quote.manufacturer_id
                ).first()
                
                quote_info = {
                    'id': quote.id,
                    'quote_number': quote.quote_number,
                    'manufacturer': {
                        'id': manufacturer.id,
                        'name': manufacturer.company_name,
                        'rating': manufacturer.overall_rating,
                        'location': f"{manufacturer.city}, {manufacturer.country}"
                    },
                    'pricing': {
                        'unit_price': quote.unit_price,
                        'total_amount': quote.total_amount,
                        'discount': quote.discount_amount,
                        'shipping': quote.shipping_cost
                    },
                    'delivery': {
                        'production_days': quote.estimated_production_days,
                        'delivery_date': quote.estimated_delivery_date.isoformat(),
                        'valid_until': quote.valid_until.isoformat()
                    },
                    'terms': {
                        'payment': quote.payment_terms,
                        'deposit_percentage': quote.deposit_percentage,
                        'sample_included': quote.is_sample_included
                    },
                    'breakdown': {
                        'material': quote.material_cost,
                        'labor': quote.labor_cost,
                        'machinery': quote.machinery_cost,
                        'overhead': quote.overhead_cost,
                        'profit': quote.profit_margin
                    }
                }
                
                comparison_data['quotes'].append(quote_info)
                
                # تحديث النطاقات
                comparison_data['price_range']['min'] = min(
                    comparison_data['price_range']['min'], 
                    quote.total_amount
                )
                comparison_data['price_range']['max'] = max(
                    comparison_data['price_range']['max'], 
                    quote.total_amount
                )
                comparison_data['delivery_range']['min'] = min(
                    comparison_data['delivery_range']['min'], 
                    quote.estimated_production_days
                )
                comparison_data['delivery_range']['max'] = max(
                    comparison_data['delivery_range']['max'], 
                    quote.estimated_production_days
                )
            
            # تحديد الأفضل في كل فئة
            if comparison_data['quotes']:
                # أرخص سعر
                comparison_data['best_price'] = min(
                    comparison_data['quotes'], 
                    key=lambda q: q['pricing']['total_amount']
                )['id']
                
                # أسرع تسليم
                comparison_data['fastest_delivery'] = min(
                    comparison_data['quotes'], 
                    key=lambda q: q['delivery']['production_days']
                )['id']
                
                # أفضل قيمة (تكلفة/جودة)
                def calculate_value_score(quote):
                    price_score = 1 / (quote['pricing']['total_amount'] + 1)
                    rating_score = quote['manufacturer']['rating'] / 5
                    delivery_score = 1 / (quote['delivery']['production_days'] + 1)
                    return price_score * 0.4 + rating_score * 0.3 + delivery_score * 0.3
                
                comparison_data['best_value'] = max(
                    comparison_data['quotes'], 
                    key=calculate_value_score
                )['id']
            
            return comparison_data
            
        except Exception as e:
            raise Exception(f"خطأ في مقارنة العروض: {str(e)}")
    
    async def get_quote_analytics(
        self,
        manufacturer_id: Optional[int] = None,
        date_from: Optional[datetime] = None,
        date_to: Optional[datetime] = None
    ) -> Dict[str, Any]:
        """تحليلات عروض الأسعار"""
        try:
            query = self.db.query(Quote)
            
            # تطبيق الفلاتر
            if manufacturer_id:
                query = query.filter(Quote.manufacturer_id == manufacturer_id)
            
            if date_from:
                query = query.filter(Quote.created_at >= date_from)
            
            if date_to:
                query = query.filter(Quote.created_at <= date_to)
            
            quotes = query.all()
            
            # حساب الإحصائيات
            total_quotes = len(quotes)
            accepted_quotes = [q for q in quotes if q.status == QuoteStatus.ACCEPTED]
            rejected_quotes = [q for q in quotes if q.status == QuoteStatus.REJECTED]
            pending_quotes = [q for q in quotes if q.status == QuoteStatus.SENT]
            expired_quotes = [q for q in quotes if q.valid_until and q.valid_until < datetime.utcnow()]
            
            # معدلات التحويل
            acceptance_rate = len(accepted_quotes) / total_quotes * 100 if total_quotes > 0 else 0
            rejection_rate = len(rejected_quotes) / total_quotes * 100 if total_quotes > 0 else 0
            
            # متوسط قيم العروض
            avg_quote_value = sum(q.total_amount for q in quotes) / total_quotes if total_quotes > 0 else 0
            avg_accepted_value = sum(q.total_amount for q in accepted_quotes) / len(accepted_quotes) if accepted_quotes else 0
            
            # متوسط وقت الاستجابة
            response_times = []
            for quote in accepted_quotes:
                if quote.sent_at and quote.customer_accepted_at:
                    response_time = (quote.customer_accepted_at - quote.sent_at).days
                    response_times.append(response_time)
            
            avg_response_time = sum(response_times) / len(response_times) if response_times else 0
            
            # أفضل المصنّعين
            manufacturer_stats = {}
            for quote in quotes:
                manufacturer_id = quote.manufacturer_id
                if manufacturer_id not in manufacturer_stats:
                    manufacturer_stats[manufacturer_id] = {
                        'total_quotes': 0,
                        'accepted': 0,
                        'total_value': 0,
                        'avg_response_time': 0,
                        'response_times': []
                    }
                
                manufacturer_stats[manufacturer_id]['total_quotes'] += 1
                manufacturer_stats[manufacturer_id]['total_value'] += quote.total_amount
                
                if quote.status == QuoteStatus.ACCEPTED:
                    manufacturer_stats[manufacturer_id]['accepted'] += 1
                    
                    if quote.sent_at and quote.customer_accepted_at:
                        response_time = (quote.customer_accepted_at - quote.sent_at).days
                        manufacturer_stats[manufacturer_id]['response_times'].append(response_time)
            
            # حساب متوسط أوقات الاستجابة
            for stats in manufacturer_stats.values():
                if stats['response_times']:
                    stats['avg_response_time'] = sum(stats['response_times']) / len(stats['response_times'])
                stats['acceptance_rate'] = stats['accepted'] / stats['total_quotes'] * 100 if stats['total_quotes'] > 0 else 0
            
            return {
                'total_quotes': total_quotes,
                'status_breakdown': {
                    'accepted': len(accepted_quotes),
                    'rejected': len(rejected_quotes),
                    'pending': len(pending_quotes),
                    'expired': len(expired_quotes)
                },
                'conversion_rates': {
                    'acceptance': acceptance_rate,
                    'rejection': rejection_rate
                },
                'value_metrics': {
                    'average_quote_value': avg_quote_value,
                    'average_accepted_value': avg_accepted_value
                },
                'response_time': {
                    'average_days': avg_response_time
                },
                'manufacturer_performance': manufacturer_stats
            }
            
        except Exception as e:
            raise Exception(f"خطأ في تحليل عروض الأسعار: {str(e)}")
    
    async def generate_quote_report(
        self,
        custom_product_id: int,
        include_breakdown: bool = True
    ) -> Dict[str, Any]:
        """توليد تقرير شامل لعرض سعر"""
        try:
            # جلب المنتج والعروض
            custom_product = self.db.query(CustomProduct).filter(
                CustomProduct.id == custom_product_id
            ).first()
            
            if not custom_product:
                raise ValueError("المنتج المخصص غير موجود")
            
            quotes = self.db.query(Quote).filter(
                Quote.custom_product_id == custom_product_id
            ).order_by(desc(Quote.created_at)).all()
            
            # تقرير المنتج
            product_report = {
                'product_info': {
                    'id': custom_product.id,
                    'name': custom_product.product_name,
                    'code': custom_product.custom_product_code,
                    'quantity': custom_product.requested_quantity,
                    'complexity': custom_product.complexity_level,
                    'priority': custom_product.priority.value,
                    'status': custom_product.status.value,
                    'created_at': custom_product.created_at.isoformat()
                },
                'customer_info': {
                    'name': custom_product.customer_name,
                    'email': custom_product.guest_email or (custom_product.user.email if custom_product.user else None),
                    'phone': custom_product.customer_phone
                },
                'specifications': []
            }
            
            # إضافة المواصفات
            for spec in custom_product.specifications:
                product_report['specifications'].append({
                    'type': spec.specification_type,
                    'name': spec.specification_name,
                    'value': spec.value,
                    'unit': spec.unit,
                    'required': spec.is_required,
                    'price_impact': spec.price_impact
                })
            
            # تقارير العروض
            quotes_report = []
            for quote in quotes:
                manufacturer = self.db.query(Manufacturer).filter(
                    Manufacturer.id == quote.manufacturer_id
                ).first()
                
                quote_report = {
                    'quote_info': {
                        'id': quote.id,
                        'number': quote.quote_number,
                        'status': quote.status.value,
                        'created_at': quote.created_at.isoformat(),
                        'sent_at': quote.sent_at.isoformat() if quote.sent_at else None,
                        'accepted_at': quote.customer_accepted_at.isoformat() if quote.customer_accepted_at else None,
                        'valid_until': quote.valid_until.isoformat() if quote.valid_until else None
                    },
                    'manufacturer_info': {
                        'id': manufacturer.id,
                        'name': manufacturer.company_name,
                        'location': f"{manufacturer.city}, {manufacturer.country}",
                        'rating': manufacturer.overall_rating,
                        'specialization': manufacturer.specialization
                    },
                    'pricing': {
                        'unit_price': quote.unit_price,
                        'total_quantity': quote.total_quantity,
                        'subtotal': quote.subtotal,
                        'discount_amount': quote.discount_amount,
                        'discount_percentage': quote.discount_percentage,
                        'tax_amount': quote.tax_amount,
                        'tax_percentage': quote.tax_percentage,
                        'shipping_cost': quote.shipping_cost,
                        'total_amount': quote.total_amount,
                        'currency': quote.currency
                    },
                    'delivery': {
                        'production_days': quote.estimated_production_days,
                        'delivery_date': quote.estimated_delivery_date.isoformat() if quote.estimated_delivery_date else None,
                        'deposit_percentage': quote.deposit_percentage,
                        'deposit_amount': quote.deposit_amount
                    },
                    'terms': {
                        'payment_terms': quote.payment_terms,
                        'delivery_terms': quote.delivery_terms,
                        'sample_included': quote.is_sample_included,
                        'sample_cost': quote.sample_cost
                    }
                }
                
                # إضافة التفصيل إذا طُلب
                if include_breakdown:
                    quote_report['cost_breakdown'] = {
                        'material_cost': quote.material_cost,
                        'labor_cost': quote.labor_cost,
                        'machinery_cost': quote.machinery_cost,
                        'overhead_cost': quote.overhead_cost,
                        'profit_margin': quote.profit_margin
                    }
                    
                    # مراحل الإنتاج
                    production_steps = self.db.query(ProductionStep).filter(
                        ProductionStep.quote_id == quote.id
                    ).order_by(ProductionStep.step_number).all()
                    
                    quote_report['production_steps'] = [
                        {
                            'step_number': step.step_number,
                            'name': step.step_name,
                            'description': step.step_description,
                            'estimated_duration': step.estimated_duration,
                            'status': step.status
                        }
                        for step in production_steps
                    ]
                
                quotes_report.append(quote_report)
            
            return {
                'report_generated_at': datetime.utcnow().isoformat(),
                'product': product_report,
                'quotes': quotes_report,
                'summary': {
                    'total_quotes': len(quotes),
                    'accepted_quotes': len([q for q in quotes if q.status == QuoteStatus.ACCEPTED]),
                    'pending_quotes': len([q for q in quotes if q.status == QuoteStatus.SENT]),
                    'best_quote': min(quotes, key=lambda q: q.total_amount).quote_number if quotes else None,
                    'fastest_quote': min(quotes, key=lambda q: q.estimated_production_days or float('inf')).quote_number if quotes else None
                }
            }
            
        except Exception as e:
            raise Exception(f"خطأ في توليد تقرير العرض: {str(e)}")