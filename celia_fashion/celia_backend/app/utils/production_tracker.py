"""
نظام تتبع مراحل الإنتاج للمنتجات المخصصة
يدير مراحل الإنتاج، الأوقات المتوقعة، والتحديثات المباشرة
"""

from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc, asc
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime, timedelta
import json

from ..models.custom_products import (
    CustomProduct, ProductionStep, Manufacturer, Quote,
    CustomProductStatus, ProductionPriority
)

class ProductionTracker:
    """نظام تتبع مراحل الإنتاج"""
    
    def __init__(self, db: Session):
        self.db = db
        
        # أوقات الأساس لكل مرحلة (بالساعات)
        self.base_stage_times = {
            'design_review': 4,
            'material_preparation': 8,
            'pattern_creation': 12,
            'cutting': 6,
            'sewing_assembly': 16,
            'quality_check': 4,
            'finishing': 8,
            'packaging': 2,
            'shipping_preparation': 4
        }
        
        # عوامل التعقيد لكل مرحلة
        self.complexity_factors = {
            'simple': 1.0,
            'medium': 1.5,
            'complex': 2.0,
            'advanced': 3.0
        }
        
        # عوامل الأولوية
        self.priority_factors = {
            ProductionPriority.LOW: 1.2,      # أبطأ
            ProductionPriority.STANDARD: 1.0,  # عادي
            ProductionPriority.HIGH: 0.8,      # أسرع
            ProductionPriority.URGENT: 0.6,    # سريع جداً
            ProductionPriority.EXPRESS: 0.4    # سريع جداً
        }
    
    async def estimate_production_time(
        self,
        specifications: List[Dict[str, Any]],
        complexity_level: str,
        manufacturer: Manufacturer,
        quantity: int,
        quality_requirements: str = "standard"
    ) -> Dict[str, Any]:
        """تقدير وقت الإنتاج بناءً على المواصفات"""
        try:
            # تحديد المراحل المطلوبة
            required_stages = await self._determine_required_stages(specifications, quality_requirements)
            
            # حساب الوقت الأساسي لكل مرحلة
            base_times = {}
            total_base_time = 0
            
            for stage in required_stages:
                stage_time = self.base_stage_times.get(stage['name'], 8)  # افتراضي 8 ساعات
                base_times[stage['name']] = stage_time
                total_base_time += stage_time
            
            # تطبيق عوامل التعقيد
            complexity_factor = self.complexity_factors.get(complexity_level, 1.5)
            adjusted_total_time = total_base_time * complexity_factor
            
            # تعديل بناءً على الكمية (توفير في الكميات الكبيرة)
            if quantity >= 1000:
                quantity_factor = 0.7  # توفير 30%
            elif quantity >= 500:
                quantity_factor = 0.8  # توفير 20%
            elif quantity >= 100:
                quantity_factor = 0.9  # توفير 10%
            else:
                quantity_factor = 1.0  # لا توفير
            
            adjusted_total_time *= quantity_factor
            
            # تعديل بناءً على قدرة المصنّع
            manufacturer_factor = 1.0
            if manufacturer.average_delivery_time:
                # مقارنة متوسط المصنّع مع المعيار
                standard_time = adjusted_total_time / 24  # تحويل لأيام
                manufacturer_factor = manufacturer.average_delivery_time / standard_time
            
            final_time_hours = adjusted_total_time * manufacturer_factor
            
            # تحديد عنق الزجاجة
            bottlenecks = await self._identify_bottlenecks(required_stages, base_times)
            
            # إنشاء توصيات
            recommendations = await self._generate_time_recommendations(
                required_stages, complexity_level, quantity, bottlenecks
            )
            
            return {
                'total_days': max(int(final_time_hours / 24), 1),
                'total_hours': int(final_time_hours),
                'breakdown': [
                    {
                        'stage': stage['name'],
                        'description': stage['description'],
                        'estimated_hours': int(base_times[stage['name']] * complexity_factor * quantity_factor),
                        'dependencies': stage.get('dependencies', []),
                        'quality_check': stage.get('quality_check', False)
                    }
                    for stage in required_stages
                ],
                'bottlenecks': bottlenecks,
                'recommendations': recommendations,
                'confidence_level': self._calculate_confidence_level(
                    specifications, complexity_level, manufacturer
                ),
                'factors': {
                    'complexity': complexity_factor,
                    'quantity': quantity_factor,
                    'manufacturer': manufacturer_factor
                }
            }
            
        except Exception as e:
            raise Exception(f"خطأ في تقدير وقت الإنتاج: {str(e)}")
    
    async def _determine_required_stages(
        self,
        specifications: List[Dict[str, Any]],
        quality_requirements: str
    ) -> List[Dict[str, Any]]:
        """تحديد المراحل المطلوبة بناءً على المواصفات"""
        stages = []
        
        # المرحلة الأولى: مراجعة التصميم
        stages.append({
            'name': 'design_review',
            'description': 'مراجعة وفهم التصميم والمواصفات',
            'dependencies': [],
            'quality_check': True
        })
        
        # تحليل المواصفات لتحديد المراحل الإضافية
        has_custom_materials = any('material' in spec.get('specification_type', '').lower() 
                                 for spec in specifications)
        
        has_custom_colors = any('color' in spec.get('specification_type', '').lower() 
                              for spec in specifications)
        
        has_sizing_requirements = any(size_word in spec.get('specification_type', '').lower() 
                                    for spec in specifications 
                                    for size_word in ['size', 'dimension', 'measurement'])
        
        has_complex_construction = any('construction' in spec.get('specification_type', '').lower() 
                                     or 'technique' in spec.get('specification_type', '').lower()
                                     for spec in specifications)
        
        # مرحلة تحضير المواد
        if has_custom_materials:
            stages.append({
                'name': 'material_preparation',
                'description': 'تحضير وشراء المواد المطلوبة',
                'dependencies': ['design_review'],
                'quality_check': True
            })
        
        # مرحلة إنشاء النمط
        if has_sizing_requirements or has_complex_construction:
            stages.append({
                'name': 'pattern_creation',
                'description': 'إنشاء النمط والمواصفات التقنية',
                'dependencies': ['design_review'] + (['material_preparation'] if has_custom_materials else []),
                'quality_check': True
            })
        
        # مرحلة القص
        stages.append({
            'name': 'cutting',
            'description': 'قص القماش وفقاً للنمط',
            'dependencies': ['pattern_creation'] + (['material_preparation'] if has_custom_materials else []),
            'quality_check': True
        })
        
        # مرحلة الخياطة والتجميع
        stages.append({
            'name': 'sewing_assembly',
            'description': 'خياطة وتجميع القطع',
            'dependencies': ['cutting'],
            'quality_check': True
        })
        
        # مرحلة التشطيب
        stages.append({
            'name': 'finishing',
            'description': 'التشطيبات النهائية والتفاصيل',
            'dependencies': ['sewing_assembly'],
            'quality_check': True
        })
        
        # مرحلة فحص الجودة
        stages.append({
            'name': 'quality_check',
            'description': 'فحص شامل للجودة والمواصفات',
            'dependencies': ['finishing'],
            'quality_check': True
        })
        
        # مرحلة التعبئة
        stages.append({
            'name': 'packaging',
            'description': 'تعبئة المنتج للشحن',
            'dependencies': ['quality_check'],
            'quality_check': False
        })
        
        # مرحلة تحضير الشحن
        stages.append({
            'name': 'shipping_preparation',
            'description': 'تحضير وثائق الشحن',
            'dependencies': ['packaging'],
            'quality_check': True
        })
        
        # إضافة فحوصات إضافية للجودة العالية
        if quality_requirements == "premium":
            stages.insert(-2, {
                'name': 'detailed_quality_check',
                'description': 'فحص تفصيلي متقدم للجودة',
                'dependencies': ['finishing'],
                'quality_check': True
            })
        
        return stages
    
    async def _identify_bottlenecks(
        self,
        stages: List[Dict[str, Any]],
        base_times: Dict[str, int]
    ) -> List[str]:
        """تحديد عنق الزجاجة في الإنتاج"""
        bottlenecks = []
        
        # البحث عن المراحل التي تستغرق وقتاً طويلاً
        max_time = max(base_times.values()) if base_times else 0
        
        for stage in stages:
            stage_time = base_times.get(stage['name'], 0)
            if stage_time > max_time * 0.7:  # إذا كانت تستغرق 70% من أطول مرحلة
                bottlenecks.append({
                    'stage': stage['name'],
                    'reason': f"مدة طويلة ({stage_time} ساعة)",
                    'suggestion': f"يمكن تحسين هذه المرحلة من خلال {self._get_optimization_suggestion(stage['name'])}"
                })
        
        # البحث عن المراحل التي تعتمد على مراحل أخرى
        dependency_count = {}
        for stage in stages:
            dependencies = stage.get('dependencies', [])
            for dep in dependencies:
                dependency_count[dep] = dependency_count.get(dep, 0) + 1
        
        # إضافة اعتماديات كثيفة كعنق زجاجة
        for stage_name, count in dependency_count.items():
            if count >= 3:  # إذا كانت 3 مراحل أو أكثر تعتمد على هذه المرحلة
                bottlenecks.append({
                    'stage': stage_name,
                    'reason': f"معتمدة عليه {count} مراحل أخرى",
                    'suggestion': "يمكن معالجة هذا من خلال التوازي في المراحل اللاحقة"
                })
        
        return bottlenecks
    
    def _get_optimization_suggestion(self, stage_name: str) -> str:
        """الحصول على توصية تحسين لكل مرحلة"""
        suggestions = {
            'design_review': "استخدام أدوات تصميم رقمية متقدمة",
            'material_preparation': "إدارة مخزون محسنة مع موردين متعددين",
            'pattern_creation': "استخدام برامج CAD متخصصة",
            'cutting': "استخدام آلات قص آلية",
            'sewing_assembly': "تدريب العمال على تقنيات متقدمة",
            'quality_check': "استخدام أنظمة فحص آلية",
            'finishing': "أتمتة العمليات التلقائية",
            'packaging': "أنظمة تعبئة آلية",
            'shipping_preparation': "أنظمة إدارة لوجستية متقدمة"
        }
        
        return suggestions.get(stage_name, "تحسين العمليات والإجراءات")
    
    async def _generate_time_recommendations(
        self,
        stages: List[Dict[str, Any]],
        complexity_level: str,
        quantity: int,
        bottlenecks: List[Dict[str, Any]]
    ) -> List[str]:
        """إنشاء توصيات لتحسين وقت الإنتاج"""
        recommendations = []
        
        # توصيات بناءً على التعقيد
        if complexity_level == "advanced":
            recommendations.append("يُنصح بتقسيم الإنتاج إلى دفعات صغيرة لضمان الجودة")
        
        if complexity_level == "complex":
            recommendations.append("يمكن توفير الوقت من خلال التوازي في مراحل معينة")
        
        # توصيات بناءً على الكمية
        if quantity > 1000:
            recommendations.append("الكمية الكبيرة تسمح بتوفير كبير في التكلفة والوقت")
        elif quantity < 50:
            recommendations.append("الكمية الصغيرة قد تحتاج وقت إعداد إضافي")
        
        # توصيات بناءً على عنق الزجاجة
        for bottleneck in bottlenecks:
            recommendations.append(f"تحسين مرحلة {bottleneck['stage']}: {bottleneck['suggestion']}")
        
        # توصيات عامة
        recommendations.extend([
            "تنسيق مسبق مع المصنّع لضمان توفر المواد",
            "المراجعة المبكرة للتصاميم لتجنب التأخير",
            "فحص الجودة في كل مرحلة لتجنب الإعادة"
        ])
        
        return recommendations
    
    def _calculate_confidence_level(
        self,
        specifications: List[Dict[str, Any]],
        complexity_level: str,
        manufacturer: Manufacturer
    ) -> float:
        """حساب مستوى الثقة في التقدير"""
        base_confidence = 0.8  # ثقة أساسية 80%
        
        # تعديل بناءً على عدد المواصفات (المزيد من المواصفات = أقل ثقة)
        spec_confidence = max(0.6, 1.0 - (len(specifications) * 0.05))
        
        # تعديل بناءً على التعقيد
        complexity_confidence = {
            'simple': 0.9,
            'medium': 0.8,
            'complex': 0.7,
            'advanced': 0.6
        }.get(complexity_level, 0.75)
        
        # تعديل بناءً على تقييم المصنّع
        manufacturer_confidence = min(1.0, manufacturer.overall_rating / 5.0)
        
        # تعديل بناءً على معدل التسليم في الوقت
        delivery_confidence = min(1.0, manufacturer.on_time_delivery_rate / 100.0)
        
        # حساب الثقة النهائية
        final_confidence = (
            base_confidence * 0.3 +
            spec_confidence * 0.2 +
            complexity_confidence * 0.2 +
            manufacturer_confidence * 0.15 +
            delivery_confidence * 0.15
        )
        
        return round(final_confidence, 2)
    
    async def create_production_schedule(
        self,
        custom_product_id: int,
        quote_id: Optional[int] = None,
        priority: ProductionPriority = ProductionPriority.STANDARD,
        start_date: Optional[datetime] = None
    ) -> List[ProductionStep]:
        """إنشاء جدول الإنتاج مع المراحل"""
        try:
            # جلب المنتج والمواصفات
            custom_product = self.db.query(CustomProduct).filter(
                CustomProduct.id == custom_product_id
            ).first()
            
            if not custom_product:
                raise ValueError("المنتج المخصص غير موجود")
            
            # جلب المصنّع
            manufacturer = None
            if custom_product.manufacturer_id:
                manufacturer = self.db.query(Manufacturer).filter(
                    Manufacturer.id == custom_product.manufacturer_id
                ).first()
            
            # تحليل المواصفات
            specifications = [
                {
                    'specification_type': spec.specification_type,
                    'specification_name': spec.specification_name,
                    'value': spec.value,
                    'is_required': spec.is_required,
                    'price_impact': spec.price_impact,
                    'time_impact': spec.time_impact
                }
                for spec in custom_product.specifications
            ]
            
            # تقدير أوقات الإنتاج
            time_estimate = await self.estimate_production_time(
                specifications=specifications,
                complexity_level=custom_product.complexity_level,
                manufacturer=manufacturer or self.db.query(Manufacturer).first(),
                quantity=custom_product.requested_quantity
            )
            
            # إنشاء مراحل الإنتاج
            if not start_date:
                start_date = datetime.utcnow()
            
            production_steps = []
            current_date = start_date
            
            for i, stage in enumerate(time_estimate['breakdown']):
                # حساب تاريخ البداية والانتهاء
                stage_duration_hours = stage['estimated_hours']
                stage_duration_days = stage_duration_hours / 24
                
                end_date = current_date + timedelta(days=stage_duration_days)
                
                # إنشاء مرحلة الإنتاج
                step = ProductionStep(
                    custom_product_id=custom_product_id,
                    quote_id=quote_id,
                    step_name=stage['stage'],
                    step_number=i + 1,
                    step_description=stage['description'],
                    estimated_duration=stage_duration_hours,
                    estimated_cost=await self._estimate_stage_cost(stage, custom_product, manufacturer),
                    start_date=current_date,
                    end_date=end_date,
                    assigned_to=None,  # سيتم التعيين لاحقاً
                    quality_check_required=stage.get('quality_check', True),
                    prerequisites=stage.get('dependencies', []),
                    status='pending'
                )
                
                production_steps.append(step)
                current_date = end_date + timedelta(hours=1)  # ساعة بين المراحل
            
            # حفظ المراحل في قاعدة البيانات
            for step in production_steps:
                self.db.add(step)
            
            self.db.commit()
            
            # تحديث الجدولة في قاعدة البيانات
            for step in production_steps:
                self.db.refresh(step)
            
            return production_steps
            
        except Exception as e:
            self.db.rollback()
            raise Exception(f"خطأ في إنشاء جدول الإنتاج: {str(e)}")
    
    async def _estimate_stage_cost(
        self,
        stage: Dict[str, Any],
        custom_product: CustomProduct,
        manufacturer: Optional[Manufacturer]
    ) -> float:
        """تقدير تكلفة كل مرحلة"""
        base_rate = manufacturer.base_hourly_rate if manufacturer else 20.0
        
        # تكلفة أساسية لكل مرحلة
        stage_cost_rates = {
            'design_review': 1.2,     # 120% من المعدل الأساسي
            'material_preparation': 0.8,
            'pattern_creation': 1.5,
            'cutting': 1.0,
            'sewing_assembly': 1.1,
            'quality_check': 0.9,
            'finishing': 1.0,
            'packaging': 0.7,
            'shipping_preparation': 0.8
        }
        
        stage_rate = stage_cost_rates.get(stage['stage'], 1.0)
        estimated_cost = base_rate * stage_rate * stage['estimated_hours']
        
        # إضافة تكاليف المواد للمراحل المناسبة
        if stage['stage'] in ['material_preparation', 'cutting']:
            material_cost_per_unit = 15.0  # دولار لكل وحدة
            estimated_cost += material_cost_per_unit * custom_product.requested_quantity
        
        return round(estimated_cost, 2)
    
    async def update_production_step(
        self,
        step_id: int,
        status: str,
        progress_notes: Optional[str] = None,
        issues_encountered: Optional[str] = None,
        actual_duration: Optional[int] = None,
        actual_cost: Optional[float] = None
    ) -> ProductionStep:
        """تحديث حالة مرحلة إنتاج"""
        try:
            step = self.db.query(ProductionStep).filter(
                ProductionStep.id == step_id
            ).first()
            
            if not step:
                raise ValueError("مرحلة الإنتاج غير موجودة")
            
            # تحديث البيانات
            step.status = status
            
            if progress_notes:
                step.progress_notes = progress_notes
            
            if issues_encountered:
                step.issues_encountered = issues_encountered
            
            if actual_duration:
                step.actual_duration = actual_duration
                
                # تحديث تواريخ البداية والانتهاء إذا لزم الأمر
                if not step.start_date:
                    step.start_date = datetime.utcnow()
                step.completed_date = datetime.utcnow()
            
            if actual_cost:
                step.actual_cost = actual_cost
            
            # معالجة فحص الجودة
            if status == "completed" and step.quality_check_required:
                if step.quality_check_passed is None:
                    step.quality_check_passed = True
            
            step.updated_at = datetime.utcnow()
            self.db.commit()
            self.db.refresh(step)
            
            # تحديث حالة المنتج المخصص إذا لزم الأمر
            await self._update_product_status_from_steps(step.custom_product_id)
            
            return step
            
        except Exception as e:
            self.db.rollback()
            raise Exception(f"خطأ في تحديث مرحلة الإنتاج: {str(e)}")
    
    async def _update_product_status_from_steps(self, custom_product_id: int):
        """تحديث حالة المنتج المخصص بناءً على حالة مراحل الإنتاج"""
        try:
            steps = self.db.query(ProductionStep).filter(
                ProductionStep.custom_product_id == custom_product_id
            ).all()
            
            if not steps:
                return
            
            product = self.db.query(CustomProduct).filter(
                CustomProduct.id == custom_product_id
            ).first()
            
            if not product:
                return
            
            completed_steps = [s for s in steps if s.status == "completed"]
            total_steps = len(steps)
            
            # تحديد الحالة بناءً على نسبة الإنجاز
            completion_ratio = len(completed_steps) / total_steps
            
            if completion_ratio == 1.0:
                # جميع المراحل مكتملة
                product.status = CustomProductStatus.QUALITY_CHECK
            elif completion_ratio >= 0.8:
                # قريب من الاكتمال
                product.status = CustomProductStatus.PRODUCTION
            elif completion_ratio >= 0.2:
                # بدأ الإنتاج
                product.status = CustomProductStatus.PRODUCTION
            else:
                # لم يبدأ الإنتاج بعد
                if product.status == CustomProductStatus.QUOTE_ACCEPTED:
                    product.status = CustomProductStatus.PRODUCTION
            
            product.updated_at = datetime.utcnow()
            self.db.commit()
            
        except Exception as e:
            self.db.rollback()
            # لا نرمي خطأ هنا لأن هذه وظيفة فرعية
            pass
    
    async def get_production_status(
        self,
        custom_product_id: int
    ) -> Dict[str, Any]:
        """الحصول على حالة الإنتاج الشاملة"""
        try:
            # جلب المنتج والمراحل
            product = self.db.query(CustomProduct).filter(
                CustomProduct.id == custom_product_id
            ).first()
            
            if not product:
                raise ValueError("المنتج المخصص غير موجود")
            
            steps = self.db.query(ProductionStep).filter(
                ProductionStep.custom_product_id == custom_product_id
            ).order_by(ProductionStep.step_number).all()
            
            if not steps:
                return {
                    'status': product.status.value,
                    'message': 'لم يتم إنشاء مراحل الإنتاج بعد',
                    'progress': 0,
                    'estimated_completion': None
                }
            
            # حساب التقدم
            completed_steps = [s for s in steps if s.status == "completed"]
            in_progress_steps = [s for s in steps if s.status == "in_progress"]
            
            progress_percentage = (len(completed_steps) / len(steps)) * 100
            
            # حساب الوقت المتبقي
            remaining_steps = [s for s in steps if s.status not in ["completed", "cancelled"]]
            estimated_remaining_time = sum(s.estimated_duration or 0 for s in remaining_steps)
            
            # تاريخ الاكتمال المقدر
            current_time = datetime.utcnow()
            estimated_completion = current_time + timedelta(hours=estimated_remaining_time)
            
            # تحليل المشاكل والتأخير
            issues = []
            delays = []
            
            for step in steps:
                if step.issues_encountered:
                    issues.append({
                        'step': step.step_name,
                        'description': step.issues_encountered,
                        'step_number': step.step_number
                    })
                
                # تحقق من التأخير
                if step.status in ["pending", "in_progress"] and step.end_date:
                    if step.end_date < current_time:
                        delays.append({
                            'step': step.step_name,
                            'expected_completion': step.end_date.isoformat(),
                            'step_number': step.step_number
                        })
            
            return {
                'status': product.status.value,
                'progress': {
                    'percentage': round(progress_percentage, 1),
                    'completed_steps': len(completed_steps),
                    'total_steps': len(steps),
                    'in_progress_steps': len(in_progress_steps)
                },
                'timeline': {
                    'started_at': min(s.start_date for s in steps if s.start_date),
                    'estimated_completion': estimated_completion.isoformat(),
                    'actual_vs_planned': self._calculate_timeline_variance(steps)
                },
                'current_step': in_progress_steps[0] if in_progress_steps else None,
                'upcoming_steps': [s for s in steps if s.status == "pending"],
                'completed_steps': completed_steps,
                'issues': issues,
                'delays': delays,
                'next_milestone': self._get_next_milestone(steps),
                'quality_status': self._calculate_quality_status(steps)
            }
            
        except Exception as e:
            raise Exception(f"خطأ في جلب حالة الإنتاج: {str(e)}")
    
    def _calculate_timeline_variance(self, steps: List[ProductionStep]) -> Dict[str, Any]:
        """حساب انحراف الجدول الزمني"""
        total_planned_duration = sum(s.estimated_duration or 0 for s in steps)
        total_actual_duration = sum(s.actual_duration or 0 for s in steps if s.completed_date)
        
        if total_planned_duration == 0:
            return {'variance_hours': 0, 'variance_percentage': 0}
        
        variance_hours = total_actual_duration - total_planned_duration
        variance_percentage = (variance_hours / total_planned_duration) * 100
        
        return {
            'variance_hours': round(variance_hours, 1),
            'variance_percentage': round(variance_percentage, 1),
            'is_delayed': variance_hours > 0,
            'is_ahead': variance_hours < 0
        }
    
    def _get_next_milestone(self, steps: List[ProductionStep]) -> Optional[Dict[str, Any]]:
        """الحصول على المعلم التالي"""
        for step in steps:
            if step.status == "pending":
                return {
                    'name': step.step_name,
                    'description': step.step_description,
                    'estimated_duration': step.estimated_duration,
                    'estimated_start': step.start_date.isoformat() if step.start_date else None
                }
        
        return None
    
    def _calculate_quality_status(self, steps: List[ProductionStep]) -> Dict[str, Any]:
        """حساب حالة الجودة"""
        quality_checks = [s for s in steps if s.quality_check_required]
        
        if not quality_checks:
            return {'status': 'no_checks_required', 'pass_rate': 100}
        
        passed_checks = [s for s in quality_checks if s.quality_check_passed]
        total_checks = len(quality_checks)
        
        pass_rate = (len(passed_checks) / total_checks) * 100
        
        return {
            'status': 'passed' if pass_rate == 100 else 'failed',
            'pass_rate': round(pass_rate, 1),
            'total_checks': total_checks,
            'passed_checks': len(passed_checks),
            'failed_checks': total_checks - len(passed_checks)
        }
    
    async def generate_production_report(
        self,
        custom_product_id: int,
        include_timeline: bool = True,
        include_costs: bool = True
    ) -> Dict[str, Any]:
        """توليد تقرير إنتاج شامل"""
        try:
            # جلب بيانات المنتج والمراحل
            product = self.db.query(CustomProduct).filter(
                CustomProduct.id == custom_product_id
            ).first()
            
            if not product:
                raise ValueError("المنتج المخصص غير موجود")
            
            steps = self.db.query(ProductionStep).filter(
                ProductionStep.custom_product_id == custom_product_id
            ).order_by(ProductionStep.step_number).all()
            
            # تقرير المنتج
            product_report = {
                'product_info': {
                    'id': product.id,
                    'name': product.product_name,
                    'code': product.custom_product_code,
                    'quantity': product.requested_quantity,
                    'complexity': product.complexity_level,
                    'priority': product.priority.value,
                    'status': product.status.value,
                    'created_at': product.created_at.isoformat()
                }
            }
            
            # تقرير المراحل
            steps_report = []
            total_estimated_cost = 0
            total_actual_cost = 0
            total_estimated_time = 0
            total_actual_time = 0
            
            for step in steps:
                step_info = {
                    'step_number': step.step_number,
                    'name': step.step_name,
                    'description': step.step_description,
                    'status': step.status,
                    'estimated_duration': step.estimated_duration,
                    'actual_duration': step.actual_duration,
                    'estimated_cost': step.estimated_cost,
                    'actual_cost': step.actual_cost,
                    'progress_notes': step.progress_notes,
                    'issues_encountered': step.issues_encountered,
                    'quality_check': {
                        'required': step.quality_check_required,
                        'passed': step.quality_check_passed,
                        'notes': step.quality_notes
                    }
                }
                
                steps_report.append(step_info)
                
                # تجميع التكاليف والأوقات
                total_estimated_cost += step.estimated_cost or 0
                total_actual_cost += step.actual_cost or 0
                total_estimated_time += step.estimated_duration or 0
                total_actual_time += step.actual_duration or 0
            
            # إحصائيات شاملة
            completed_steps = [s for s in steps if s.status == "completed"]
            progress_percentage = (len(completed_steps) / len(steps)) * 100 if steps else 0
            
            # تحليل الأداء
            performance_analysis = {
                'overall_progress': round(progress_percentage, 1),
                'timeline_performance': self._calculate_timeline_variance(steps),
                'cost_variance': {
                    'estimated_total': round(total_estimated_cost, 2),
                    'actual_total': round(total_actual_cost, 2),
                    'variance': round(total_actual_cost - total_estimated_cost, 2),
                    'variance_percentage': round(((total_actual_cost - total_estimated_cost) / total_estimated_cost * 100), 1) if total_estimated_cost > 0 else 0
                },
                'quality_performance': self._calculate_quality_status(steps)
            }
            
            # إضافة الجدول الزمني إذا طُلب
            if include_timeline:
                performance_analysis['timeline'] = {
                    'estimated_total_hours': total_estimated_time,
                    'actual_total_hours': total_actual_time,
                    'efficiency_ratio': round(total_actual_time / total_estimated_time, 2) if total_estimated_time > 0 else 1.0,
                    'milestones': [self._get_step_milestone(step) for step in steps]
                }
            
            # إضافة تحليل التكلفة إذا طُلب
            if include_costs:
                performance_analysis['cost_breakdown'] = {
                    'by_stage': [
                        {
                            'step': step.step_name,
                            'estimated': step.estimated_cost,
                            'actual': step.actual_cost,
                            'variance': (step.actual_cost or 0) - (step.estimated_cost or 0)
                        }
                        for step in steps
                    ],
                    'cost_efficiency': {
                        'target_cost': total_estimated_cost,
                        'actual_cost': total_actual_cost,
                        'efficiency_percentage': round((total_estimated_cost / total_actual_cost * 100), 1) if total_actual_cost > 0 else 100
                    }
                }
            
            return {
                'report_generated_at': datetime.utcnow().isoformat(),
                'product': product_report,
                'production_steps': steps_report,
                'performance_analysis': performance_analysis,
                'summary': {
                    'total_stages': len(steps),
                    'completed_stages': len(completed_steps),
                    'completion_percentage': round(progress_percentage, 1),
                    'overall_status': product.status.value,
                    'estimated_total_time_hours': total_estimated_time,
                    'actual_total_time_hours': total_actual_time,
                    'estimated_total_cost': round(total_estimated_cost, 2),
                    'actual_total_cost': round(total_actual_cost, 2)
                }
            }
            
        except Exception as e:
            raise Exception(f"خطأ في توليد تقرير الإنتاج: {str(e)}")
    
    def _get_step_milestone(self, step: ProductionStep) -> Dict[str, Any]:
        """الحصول على معلمة المرحلة"""
        return {
            'name': step.step_name,
            'number': step.step_number,
            'planned_start': step.start_date.isoformat() if step.start_date else None,
            'planned_end': step.end_date.isoformat() if step.end_date else None,
            'actual_completion': step.completed_date.isoformat() if step.completed_date else None,
            'status': step.status
        }
    
    def format_time_estimate_response(self, estimation: Dict[str, Any]) -> Dict[str, Any]:
        """تنسيق استجابة تقدير وقت الإنتاج"""
        return {
            'total_days': estimation['total_days'],
            'breakdown': estimation['breakdown'],
            'bottlenecks': estimation['bottlenecks'],
            'recommendations': estimation['recommendations'],
            'confidence_level': estimation['confidence_level']
        }