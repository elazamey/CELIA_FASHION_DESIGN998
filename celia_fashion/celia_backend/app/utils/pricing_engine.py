"""
محرك التسعير للمنتجات المخصصة
يحسب التكاليف والأسعار بناءً على المواصفات والكمية والمصنّع
"""

from sqlalchemy.orm import Session
from typing import Dict, List, Any, Optional, Tuple
from datetime import datetime, timedelta
import json
import math

from ..models.custom_products import (
    CustomProduct, Manufacturer, MaterialLibrary, CustomSpecification,
    ProductionPriority, MaterialType
)
from ..schemas.custom_products import SpecificationCreate

class PricingEngine:
    """محرك التسعير للمنتجات المخصصة"""
    
    def __init__(self, db: Session):
        self.db = db
        
        # معدلات التسعير الأساسية
        self.base_rates = {
            'simple': {'multiplier': 1.0, 'complexity_factor': 0.1},
            'medium': {'multiplier': 1.5, 'complexity_factor': 0.2},
            'complex': {'multiplier': 2.0, 'complexity_factor': 0.3},
            'advanced': {'multiplier': 3.0, 'complexity_factor': 0.5}
        }
        
        # عوامل المواد
        self.material_factors = {
            MaterialType.COTTON: 1.0,
            MaterialType.POLYESTER: 0.9,
            MaterialType.SILK: 3.0,
            MaterialType.WOOL: 2.5,
            MaterialType.LINEN: 1.8,
            MaterialType.VISCOSE: 1.2,
            MaterialType.LEATHER: 4.0,
            MaterialType.DENIM: 1.5,
            MaterialType.LACE: 2.8,
            MaterialType.TULLE: 2.2,
            MaterialType.JERSEY: 1.3,
            MaterialType.CHIFFON: 2.0,
            MaterialType.VELVET: 2.5,
            MaterialType.SATIN: 2.3,
            MaterialType.TERRY: 1.4,
            MaterialType.FLEECE: 1.6,
            MaterialType.CORDUROY: 1.7,
            MaterialType.CANVAS: 1.2,
            MaterialType.OTHER: 1.0
        }
        
        # معدلات الأولوية
        self.priority_multipliers = {
            ProductionPriority.LOW: 0.9,
            ProductionPriority.STANDARD: 1.0,
            ProductionPriority.HIGH: 1.3,
            ProductionPriority.URGENT: 1.6,
            ProductionPriority.EXPRESS: 2.0
        }
    
    async def calculate_initial_quote(
        self,
        custom_product: CustomProduct,
        manufacturer: Manufacturer
    ) -> Dict[str, Any]:
        """حساب تقدير أولي للعرض"""
        try:
            # الحصول على المواصفات
            specifications = custom_product.specifications
            
            # حساب التكاليف الأساسية
            base_cost = await self._calculate_base_costs(custom_product, manufacturer)
            
            # تطبيق عوامل التعقيد
            complexity_rate = self.base_rates.get(
                custom_product.complexity_level, 
                self.base_rates['medium']
            )
            
            # حساب السعر الأساسي
            base_unit_price = (base_cost['material'] + base_cost['labor'] + base_cost['overhead']) * complexity_rate['multiplier']
            
            # تطبيق هامش الربح
            profit_margin = base_unit_price * manufacturer.base_hourly_rate / 100
            
            # تطبيق أولوية الطلب
            priority_multiplier = self.priority_multipliers.get(
                custom_product.priority, 
                1.0
            )
            
            # الحسابات النهائية
            unit_price = (base_unit_price + profit_margin) * priority_multiplier
            
            # تقدير وقت الإنتاج
            production_days = await self._estimate_production_days(
                custom_product, manufacturer, specifications
            )
            
            return {
                'unit_price': round(unit_price, 2),
                'material_cost': round(base_cost['material'], 2),
                'labor_cost': round(base_cost['labor'], 2),
                'machinery_cost': round(base_cost['machinery'], 2),
                'overhead_cost': round(base_cost['overhead'], 2),
                'profit_margin': round(profit_margin, 2),
                'production_days': production_days
            }
            
        except Exception as e:
            raise Exception(f"خطأ في حساب التقدير الأولي: {str(e)}")
    
    async def calculate_detailed_pricing(
        self,
        custom_product: CustomProduct,
        manufacturer: Manufacturer,
        specifications: List[Dict[str, Any]],
        additional_requirements: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """حساب تسعير مفصل بناءً على المواصفات"""
        try:
            # تحليل المواصفات وتأثيرها على التسعير
            spec_analysis = await self._analyze_specifications(specifications)
            
            # حساب التكاليف الأساسية
            base_costs = await self._calculate_advanced_costs(
                custom_product, manufacturer, spec_analysis
            )
            
            # تطبيق التحديثات بناءً على المواصفات
            updated_costs = await self._apply_specification_impact(
                base_costs, spec_analysis
            )
            
            # حساب التكلفة النهائية للوحدة
            unit_cost = (
                updated_costs['material_cost'] + 
                updated_costs['labor_cost'] + 
                updated_costs['machinery_cost'] + 
                updated_costs['overhead_cost']
            )
            
            # تطبيق هامش الربح
            profit_margin = unit_cost * (manufacturer.base_hourly_rate / 100)
            unit_price = unit_cost + profit_margin
            
            # تطبيق أولوية الطلب
            priority_multiplier = self.priority_multipliers.get(
                custom_product.priority, 
                1.0
            )
            unit_price *= priority_multiplier
            
            # تطبيق خصومات الكمية
            quantity_discount = await self._calculate_quantity_discount(
                custom_product.requested_quantity, unit_price
            )
            unit_price *= quantity_discount
            
            # حساب تكلفة الشحن
            shipping_cost = await self._calculate_shipping_cost(
                custom_product, manufacturer, updated_costs['total_weight']
            )
            
            # تقدير تكلفة العينة (إذا طُلبت)
            sample_cost = 0
            if additional_requirements and additional_requirements.get('include_sample'):
                sample_cost = unit_price * 0.3  # 30% من سعر الوحدة للعينات
            
            return {
                'unit_price': round(unit_price, 2),
                'material_cost': round(updated_costs['material_cost'], 2),
                'labor_cost': round(updated_costs['labor_cost'], 2),
                'machinery_cost': round(updated_costs['machinery_cost'], 2),
                'overhead_cost': round(updated_costs['overhead_cost'], 2),
                'profit_margin': round(profit_margin, 2),
                'quantity_discount': round(quantity_discount, 3),
                'shipping_cost': round(shipping_cost, 2),
                'sample_cost': round(sample_cost, 2),
                'priority_multiplier': priority_multiplier
            }
            
        except Exception as e:
            raise Exception(f"خطأ في حساب التسعير المفصل: {str(e)}")
    
    async def calculate_price_estimate(
        self,
        specifications: List[SpecificationCreate],
        quantity: int,
        urgency_level: ProductionPriority,
        manufacturer_id: Optional[int] = None
    ) -> Dict[str, Any]:
        """حساب تقدير سعر سريع للعميل"""
        try:
            # الحصول على المصنّع
            manufacturer = None
            if manufacturer_id:
                manufacturer = self.db.query(Manufacturer).filter(
                    Manufacturer.id == manufacturer_id
                ).first()
            
            if not manufacturer:
                # اختيار أفضل مصنّع متاح
                manufacturers = self.db.query(Manufacturer).filter(
                    Manufacturer.status == "active",
                    Manufacturer.verification_status == "verified"
                ).order_by(Manufacturer.overall_rating.desc()).limit(1).all()
                
                manufacturer = manufacturers[0] if manufacturers else None
            
            if not manufacturer:
                raise ValueError("لا يوجد مصنّعين متاحين")
            
            # تحليل المواصفات
            spec_analysis = await self._analyze_specifications(specifications)
            
            # حساب التقدير
            base_costs = await self._calculate_basic_spec_costs(spec_analysis)
            
            # حساب التكلفة الإجمالية
            total_cost = sum(base_costs.values())
            
            # تطبيق هامش الربح والأولوية
            unit_price = total_cost * (1 + manufacturer.base_hourly_rate / 100)
            unit_price *= self.priority_multipliers[urgency_level]
            
            # تطبيق خصم الكمية
            quantity_discount = await self._calculate_quantity_discount(quantity, unit_price)
            total_price = unit_price * quantity * quantity_discount
            
            # تقدير وقت الإنتاج
            estimated_days = await self._estimate_days_from_specs(spec_analysis, quantity)
            
            return {
                'unit_price': round(unit_price * quantity_discount, 2),
                'total_cost': round(total_price, 2),
                'breakdown': {k: round(v, 2) for k, v in base_costs.items()},
                'production_days': estimated_days,
                'confidence_level': 0.75,  # 75% ثقة في التقدير
                'manufacturer_rating': manufacturer.overall_rating,
                'urgency_multiplier': self.priority_multipliers[urgency_level]
            }
            
        except Exception as e:
            raise Exception(f"خطأ في حساب تقدير السعر: {str(e)}")
    
    async def _calculate_base_costs(
        self,
        custom_product: CustomProduct,
        manufacturer: Manufacturer
    ) -> Dict[str, float]:
        """حساب التكاليف الأساسية"""
        # تقدير تكلفة المواد (بناءً على تعقيد المنتج)
        base_material_cost = 15.0  # تكلفة أساسية بالوحدة
        complexity_multiplier = self.base_rates.get(
            custom_product.complexity_level,
            self.base_rates['medium']
        )['multiplier']
        
        material_cost = base_material_cost * complexity_multiplier
        
        # حساب تكلفة العمالة
        base_labor_rate = manufacturer.base_hourly_rate
        estimated_hours = self._estimate_labor_hours(custom_product)
        labor_cost = base_labor_rate * estimated_hours
        
        # تكلفة الآلات
        machinery_cost = labor_cost * 0.2  # 20% من تكلفة العمالة
        
        # التكاليف العامة
        overhead_cost = (material_cost + labor_cost + machinery_cost) * 0.15  # 15% تكاليف عامة
        
        return {
            'material': material_cost,
            'labor': labor_cost,
            'machinery': machinery_cost,
            'overhead': overhead_cost
        }
    
    async def _analyze_specifications(
        self,
        specifications: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """تحليل المواصفات وحساب تأثيرها"""
        analysis = {
            'total_specs': len(specifications),
            'required_specs': 0,
            'custom_specs': 0,
            'material_specs': [],
            'color_specs': [],
            'size_specs': [],
            'technical_specs': [],
            'price_impact': 0.0,
            'time_impact': 0,
            'complexity_impact': 0
        }
        
        for spec in specifications:
            # تصنيف المواصفة
            spec_type = spec.get('specification_type', '').lower()
            
            if spec.get('is_required', False):
                analysis['required_specs'] += 1
            
            if spec.get('is_customizable', True):
                analysis['custom_specs'] += 1
            
            # تصنيف حسب النوع
            if 'material' in spec_type:
                analysis['material_specs'].append(spec)
            elif 'color' in spec_type:
                analysis['color_specs'].append(spec)
            elif 'size' in spec_type or 'dimension' in spec_type:
                analysis['size_specs'].append(spec)
            else:
                analysis['technical_specs'].append(spec)
            
            # حساب التأثير
            analysis['price_impact'] += spec.get('price_impact', 0)
            analysis['time_impact'] += spec.get('time_impact', 0)
            analysis['complexity_impact'] += spec.get('complexity_impact', 0)
        
        return analysis
    
    async def _calculate_advanced_costs(
        self,
        custom_product: CustomProduct,
        manufacturer: Manufacturer,
        spec_analysis: Dict[str, Any]
    ) -> Dict[str, float]:
        """حساب التكاليف المتقدمة بناءً على التحليل"""
        # التكلفة الأساسية
        base_costs = await self._calculate_base_costs(custom_product, manufacturer)
        
        # تحديث بناءً على تحليل المواصفات
        material_enhancement = self._calculate_material_enhancement(spec_analysis)
        complexity_adjustment = self._calculate_complexity_adjustment(
            custom_product, spec_analysis
        )
        
        # تطبيق التحسينات
        adjusted_costs = {
            'material_cost': base_costs['material'] * material_enhancement['material_multiplier'],
            'labor_cost': base_costs['labor'] * complexity_adjustment['labor_multiplier'],
            'machinery_cost': base_costs['machinery'] * complexity_adjustment['machinery_multiplier'],
            'overhead_cost': base_costs['overhead'] * complexity_adjustment['overhead_multiplier'],
            'total_weight': material_enhancement['estimated_weight']
        }
        
        return adjusted_costs
    
    def _calculate_material_enhancement(self, spec_analysis: Dict[str, Any]) -> Dict[str, Any]:
        """حساب تحسين المواد"""
        multiplier = 1.0
        estimated_weight = 0.25  # كيلو جرام افتراضي
        
        for spec in spec_analysis['material_specs']:
            material_type = spec.get('value', '').lower()
            
            # البحث عن نوع المادة في معدلات التسعير
            for material_enum, factor in self.material_factors.items():
                if material_enum.value in material_type:
                    multiplier *= factor
                    break
            
            # تحديث الوزن المقدر
            weight_spec = spec.get('unit', '').lower()
            if 'kg' in weight_spec or 'kilogram' in weight_spec:
                estimated_weight += float(spec.get('value', 0))
            elif 'g' in weight_spec or 'gram' in weight_spec:
                estimated_weight += float(spec.get('value', 0)) / 1000
        
        return {
            'material_multiplier': multiplier,
            'estimated_weight': max(estimated_weight, 0.1)  # حد أدنى 0.1 كيلو
        }
    
    def _calculate_complexity_adjustment(
        self,
        custom_product: CustomProduct,
        spec_analysis: Dict[str, Any]
    ) -> Dict[str, float]:
        """حساب تعديل التعقيد"""
        base_rates = self.base_rates.get(
            custom_product.complexity_level,
            self.base_rates['medium']
        )
        
        # تطبيق التأثيرات الإضافية من المواصفات
        complexity_factor = 1 + (spec_analysis['complexity_impact'] * 0.1)
        
        return {
            'labor_multiplier': base_rates['multiplier'] * complexity_factor,
            'machinery_multiplier': base_rates['multiplier'] * complexity_factor * 1.2,
            'overhead_multiplier': base_rates['multiplier']
        }
    
    async def _apply_specification_impact(
        self,
        base_costs: Dict[str, float],
        spec_analysis: Dict[str, Any]
    ) -> Dict[str, float]:
        """تطبيق تأثير المواصفات على التكاليف"""
        adjusted_costs = base_costs.copy()
        
        # تطبيق تأثير السعر الإضافي
        price_impact = spec_analysis['price_impact']
        if price_impact > 0:
            # توزيع التأثير على المكونات المختلفة
            material_impact = price_impact * 0.4
            labor_impact = price_impact * 0.3
            machinery_impact = price_impact * 0.2
            overhead_impact = price_impact * 0.1
            
            adjusted_costs['material_cost'] += material_impact
            adjusted_costs['labor_cost'] += labor_impact
            adjusted_costs['machinery_cost'] += machinery_impact
            adjusted_costs['overhead_cost'] += overhead_impact
        
        return adjusted_costs
    
    def _estimate_labor_hours(self, custom_product: CustomProduct) -> float:
        """تقدير ساعات العمل المطلوبة"""
        base_hours = 2.0  # ساعتان أساسيتان
        
        # تعديل بناءً على التعقيد
        complexity_multiplier = self.base_rates.get(
            custom_product.complexity_level,
            self.base_rates['medium']
        )['complexity_factor']
        
        total_hours = base_hours * (1 + complexity_multiplier)
        
        # تعديل بناءً على الكمية (توفير في الكميات الكبيرة)
        if custom_product.requested_quantity > 100:
            total_hours *= 0.8  # توفير 20%
        elif custom_product.requested_quantity > 50:
            total_hours *= 0.9  # توفير 10%
        
        return total_hours
    
    async def _estimate_production_days(
        self,
        custom_product: CustomProduct,
        manufacturer: Manufacturer,
        specifications: List
    ) -> int:
        """تقدير أيام الإنتاج"""
        base_days = 5  # 5 أيام أساسيات
        
        # تعديل بناءً على التعقيد
        complexity_multiplier = self.base_rates.get(
            custom_product.complexity_level,
            self.base_rates['medium']
        )['multiplier']
        
        estimated_days = base_days * complexity_multiplier
        
        # تعديل بناءً على الأولوية
        if custom_product.rush_order:
            estimated_days *= 0.7  # تقليل الوقت للطلبات العاجلة
        
        # تعديل بناءً على قدرة المصنّع
        if manufacturer.average_delivery_time:
            adjustment_factor = manufacturer.average_delivery_time / 7  # مقارنة بالأسبوع
            estimated_days *= adjustment_factor
        
        return max(int(estimated_days), 1)  # حد أدنى يوم واحد
    
    async def _calculate_quantity_discount(
        self,
        quantity: int,
        unit_price: float
    ) -> float:
        """حساب خصم الكمية"""
        if quantity >= 1000:
            return 0.85  # خصم 15%
        elif quantity >= 500:
            return 0.90  # خصم 10%
        elif quantity >= 100:
            return 0.95  # خصم 5%
        elif quantity >= 50:
            return 0.97  # خصم 3%
        else:
            return 1.0  # لا خصم
    
    async def _calculate_shipping_cost(
        self,
        custom_product: CustomProduct,
        manufacturer: Manufacturer,
        total_weight: float
    ) -> float:
        """حساب تكلفة الشحن"""
        base_shipping_rate = 2.5  # دولار لكل كيلو
        
        # تعديل بناءً على الوزن
        weight_cost = total_weight * base_shipping_rate
        
        # تعديل بناءً على المسافة (تبسيط)
        if manufacturer.country != "United States":  # تبسيط للمسافات الدولية
            distance_multiplier = 2.0
        else:
            distance_multiplier = 1.0
        
        # تعديل بناءً على الأولوية
        priority_multiplier = 1.0
        if custom_product.rush_order:
            priority_multiplier = 1.5
        
        return weight_cost * distance_multiplier * priority_multiplier
    
    async def _estimate_days_from_specs(
        self,
        spec_analysis: Dict[str, Any],
        quantity: int
    ) -> int:
        """تقدير الأيام من المواصفات"""
        base_days = 7  # أسبوع أساسي
        
        # تعديل بناءً على عدد المواصفات
        spec_multiplier = 1 + (spec_analysis['total_specs'] * 0.1)
        
        # تعديل بناءً على الكمية
        if quantity > 500:
            quantity_multiplier = 1.5
        elif quantity > 100:
            quantity_multiplier = 1.2
        else:
            quantity_multiplier = 1.0
        
        estimated_days = base_days * spec_multiplier * quantity_multiplier
        
        return max(int(estimated_days), 3)  # حد أدنى 3 أيام
    
    async def _calculate_basic_spec_costs(
        self,
        spec_analysis: Dict[str, Any]
    ) -> Dict[str, float]:
        """حساب تكاليف أساسية من المواصفات"""
        return {
            'material': 20.0 * len(spec_analysis['material_specs']),
            'labor': 15.0 * len(spec_analysis['technical_specs']),
            'machinery': 10.0 * len(spec_analysis['size_specs']),
            'design': 25.0 * len(spec_analysis['color_specs'])
        }
    
    def format_simulation_response(self, estimation: Dict[str, Any]) -> Dict[str, Any]:
        """تنسيق استجابة محاكاة التسعير"""
        return {
            'estimated_unit_price': estimation['unit_price'],
            'total_cost': estimation['total_cost'],
            'breakdown': estimation['breakdown'],
            'production_time_estimate': estimation['production_days'],
            'material_costs': {
                'base_material': estimation['breakdown'].get('material', 0),
                'additional_materials': estimation['breakdown'].get('design', 0)
            },
            'labor_costs': {
                'base_labor': estimation['breakdown'].get('labor', 0),
                'technical_work': estimation['breakdown'].get('machinery', 0)
            },
            'overhead_costs': estimation['breakdown'].get('overhead', 0),
            'profit_margin': round(estimation['total_cost'] * 0.15, 2),  # تقدير 15%
            'rush_order_multiplier': estimation.get('urgency_multiplier', 1.0),
            'confidence_level': estimation.get('confidence_level', 0.75),
            'recommendations': [
                f"تقييم المصنّع: {estimation.get('manufacturer_rating', 0):.1f}/5.0",
                f"وقت الإنتاج المقدر: {estimation['production_days']} يوم",
                "يمكن توفير الكلفة بزيادة الكمية",
                "اختر مواد منخفضة التكلفة لتوفير المال"
            ]
        }
    
    async def compare_pricing_options(
        self,
        specifications: List[Dict[str, Any]],
        quantity: int,
        urgency_level: ProductionPriority,
        manufacturer_ids: Optional[List[int]] = None
    ) -> Dict[str, Any]:
        """مقارنة خيارات التسعير من عدة المصنّعين"""
        try:
            # الحصول على المصنّعين
            if manufacturer_ids:
                manufacturers = self.db.query(Manufacturer).filter(
                    Manufacturer.id.in_(manufacturer_ids)
                ).all()
            else:
                manufacturers = self.db.query(Manufacturer).filter(
                    Manufacturer.status == "active",
                    Manufacturer.verification_status == "verified"
                ).order_by(Manufacturer.overall_rating.desc()).limit(5).all()
            
            if not manufacturers:
                raise ValueError("لا يوجد مصنّعين متاحين للمقارنة")
            
            # حساب تسعير لكل مصنّع
            pricing_options = []
            
            for manufacturer in manufacturers:
                try:
                    estimation = await self.calculate_price_estimate(
                        specifications=specifications,
                        quantity=quantity,
                        urgency_level=urgency_level,
                        manufacturer_id=manufacturer.id
                    )
                    
                    pricing_options.append({
                        'manufacturer_id': manufacturer.id,
                        'manufacturer_name': manufacturer.company_name,
                        'manufacturer_rating': manufacturer.overall_rating,
                        'location': f"{manufacturer.city}, {manufacturer.country}",
                        'estimated_price': estimation['unit_price'],
                        'total_cost': estimation['total_cost'],
                        'production_days': estimation['production_days'],
                        'confidence_level': estimation['confidence_level'],
                        'price_breakdown': estimation['breakdown']
                    })
                    
                except Exception as e:
                    # تجاهل المصنّعين الذين فشلوا في التسعير
                    continue
            
            if not pricing_options:
                raise ValueError("لم يتم العثور على خيارات تسعير صالحة")
            
            # ترتيب النتائج
            pricing_options.sort(key=lambda x: x['total_cost'])
            
            # تحديد الخيارات الأفضل
            best_price = pricing_options[0]
            fastest_delivery = min(pricing_options, key=lambda x: x['production_days'])
            highest_rating = max(pricing_options, key=lambda x: x['manufacturer_rating'])
            
            return {
                'pricing_options': pricing_options,
                'comparison_summary': {
                    'best_price': {
                        'manufacturer': best_price['manufacturer_name'],
                        'total_cost': best_price['total_cost'],
                        'savings': pricing_options[-1]['total_cost'] - best_price['total_cost']
                    },
                    'fastest_delivery': {
                        'manufacturer': fastest_delivery['manufacturer_name'],
                        'production_days': fastest_delivery['production_days']
                    },
                    'highest_rating': {
                        'manufacturer': highest_rating['manufacturer_name'],
                        'rating': highest_rating['manufacturer_rating']
                    }
                },
                'recommendations': [
                    f"أرخص خيار: {best_price['manufacturer_name']} - {best_price['total_cost']:.2f}$",
                    f"أسرع تسليم: {fastest_delivery['manufacturer_name']} - {fastest_delivery['production_days']} أيام",
                    f"أعلى تقييم: {highest_rating['manufacturer_name']} - {highest_rating['manufacturer_rating']:.1f}/5"
                ]
            }
            
        except Exception as e:
            raise Exception(f"خطأ في مقارنة خيارات التسعير: {str(e)}")
    
    async def calculate_bulk_pricing(
        self,
        base_unit_price: float,
        quantities: List[int],
        manufacturer: Manufacturer
    ) -> List[Dict[str, Any]]:
        """حساب تسعير الكميات الكبيرة"""
        pricing_tiers = []
        
        for quantity in quantities:
            # حساب خصم الكمية
            discount_rate = await self._calculate_quantity_discount(quantity, base_unit_price)
            
            # حساب السعر النهائي
            final_unit_price = base_unit_price * discount_rate
            total_price = final_unit_price * quantity
            
            # إضافة تكلفة الشحن والكميات الكبيرة
            shipping_adjustment = 1.0
            if quantity >= 500:
                shipping_adjustment = 0.95  # توفير 5% في الشحن
            
            final_total = total_price * shipping_adjustment
            
            pricing_tiers.append({
                'quantity': quantity,
                'unit_price': round(final_unit_price, 2),
                'total_price': round(final_total, 2),
                'discount_percentage': round((1 - discount_rate) * 100, 1),
                'savings': round((base_unit_price * quantity) - final_total, 2)
            })
        
        return pricing_tiers