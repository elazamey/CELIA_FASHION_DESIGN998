"""
حاسبة الرسوم الجمركية - خوارزميات حساب الرسوم والضرائب
تتضمن: حساب الرسوم الجمركية، ضريبة القيمة المضافة، رسوم الخدمات
"""

import math
from typing import List, Dict, Any, Optional, Tuple
from decimal import Decimal, ROUND_HALF_UP
from datetime import datetime, date
import logging
import json

from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from ..models.shipping import HSCodes, CustomsCalculation
from ..schemas.shipping import AddressInfo

logger = logging.getLogger(__name__)

class CustomsCalculator:
    """حاسبة الرسوم الجمركية والضرائب"""
    
    # معدلات ضريبة القيمة المضافة حسب البلد
    VAT_RATES = {
        "SA": 15.0,  # السعودية
        "AE": 5.0,   # الإمارات
        "QA": 5.0,   # قطر
        "BH": 5.0,   # البحرين
        "KW": 0.0,   # الكويت
        "OM": 0.0,   # عمان
        "JO": 16.0,  # الأردن
        "LB": 11.0,  # لبنان
        "EG": 14.0,  # مصر
        "MA": 20.0,  # المغرب
        "TN": 19.0,  # تونس
        "DZ": 19.0,  # الجزائر
        "LY": 0.0,   # ليبيا
        "SD": 0.0,   # السودان
        "IQ": 15.0,  # العراق
        "IR": 9.0,   # إيران
        "SY": 0.0,   # سوريا
        "YE": 0.0,   # اليمن
        "US": 0.0,   # الولايات المتحدة
        "EU": 19.0,  # الاتحاد الأوروبي (متوسط)
        "UK": 20.0,  # المملكة المتحدة
        "CN": 13.0,  # الصين
        "IN": 18.0,  # الهند
        "PK": 17.0,  # باكستان
        "BD": 15.0,  # بنغلاديش
        "VN": 10.0,  # فيتنام
        "TH": 7.0,   # تايلاند
        "MY": 6.0,   # ماليزيا
        "ID": 11.0,  # إندونيسيا
        "PH": 12.0,  # الفلبين
        "SG": 8.0,   # سنغافورة
        "AU": 10.0,  # أستراليا
        "JP": 10.0,  # اليابان
        "KR": 10.0,  # كوريا الجنوبية
        "CA": 5.0,   # كندا
        "MX": 16.0,  # المكسيك
        "BR": 17.0,  # البرازيل
        "AR": 21.0,  # الأرجنتين
        "CL": 19.0,  # تشيلي
        "CO": 19.0,  # كولومبيا
        "PE": 16.0,  # بيرو
        "ZA": 15.0,  # جنوب أفريقيا
        "NG": 7.5,   # نيجيريا
        "KE": 16.0,  # كينيا
        "EG": 14.0,  # مصر
    }
    
    # أسعار الصرف (يجب جلبها من API في التطبيق الحقيقي)
    EXCHANGE_RATES = {
        "USD_SAR": 3.75,
        "USD_AED": 3.67,
        "USD_QAR": 3.64,
        "USD_BHD": 0.38,
        "USD_KWD": 0.30,
        "USD_OMR": 0.38,
        "USD_EUR": 0.85,
        "USD_GBP": 0.73,
        "USD_CNY": 6.45,
        "USD_INR": 74.50,
        "USD_JPY": 110.25,
    }
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_vat_rate(self, country_code: str) -> float:
        """الحصول على معدل ضريبة القيمة المضافة"""
        return self.VAT_RATES.get(country_code, 15.0)
    
    def get_exchange_rate(self, from_currency: str, to_currency: str) -> float:
        """الحصول على سعر الصرف"""
        rate_key = f"{from_currency}_{to_currency}"
        if rate_key in self.EXCHANGE_RATES:
            return self.EXCHANGE_RATES[rate_key]
        return 1.0  # افتراضي
    
    def find_hs_code(self, product_name: str, category: str = None, 
                    keywords: List[str] = None) -> Optional[HSCodes]:
        """البحث عن رمز HS المناسب مع تحسينات للمنسوجات"""
        try:
            # التحقق من صحة المعاملات
            if not product_name and not category and not keywords:
                return self._get_default_textiles_hs_code()
            
            query = self.db.query(HSCodes).filter(HSCodes.is_active == True)
            
            # البحث بالاسم مع تحسين البحث
            if product_name:
                # تنظيف النص للبحث
                clean_name = product_name.strip().lower()
                
                # إنشاء قائمة من الكلمات للبحث
                search_terms = [clean_name]
                if " " in clean_name:
                    search_terms.extend(clean_name.split())
                
                # البحث باستخدام OR condition
                name_conditions = []
                for term in search_terms:
                    if term:
                        name_conditions.extend([
                            HSCodes.name_ar.ilike(f"%{term}%"),
                            HSCodes.name_en.ilike(f"%{term}%")
                        ])
                
                if name_conditions:
                    query = query.filter(or_(*name_conditions))
            
            # البحث بالفئة مع تحديد أولوية المنسوجات
            if category:
                clean_category = category.strip().lower()
                
                # البحث المحدود للمنسوجات والملابس أولاً
                textile_keywords = ["ملابس", "clothing", "منسوجات", "textiles", "قماش", "fabric"]
                if any(keyword in clean_category for keyword in textile_keywords):
                    # البحث أولاً في أكواد المنسوجات
                    textile_query = query.filter(
                        or_(
                            HSCodes.category.ilike("%ملابس%"),
                            HSCodes.category.ilike("%clothing%"),
                            HSCodes.category.ilike("%منسوجات%"),
                            HSCodes.category.ilike("%textiles%"),
                            HSCodes.category.ilike("%قماش%"),
                            HSCodes.category.ilike("%fabric%")
                        )
                    )
                    result = textile_query.first()
                    if result:
                        return result
                
                # البحث العام بالفئة
                query = query.filter(HSCodes.category.ilike(f"%{clean_category}%"))
            
            # البحث بالكلمات المفتاحية مع معالجة أفضل
            if keywords:
                keyword_conditions = []
                for keyword in keywords:
                    if keyword and isinstance(keyword, str):
                        clean_keyword = keyword.strip().lower()
                        if clean_keyword:
                            keyword_conditions.extend([
                                HSCodes.keywords.ilike(f"%{clean_keyword}%"),
                                HSCodes.name_ar.ilike(f"%{clean_keyword}%"),
                                HSCodes.name_en.ilike(f"%{clean_keyword}%")
                            ])
                
                if keyword_conditions:
                    query = query.filter(or_(*keyword_conditions))
            
            # تنفيذ البحث مع النتائج المحدودة
            result = query.order_by(HSCodes.duty_rate.asc()).limit(1).first()
            
            # إذا لم يتم العثور على نتيجة، البحث باستخدام الكلمات المشابهة
            if not result and product_name:
                result = self._search_similar_hs_codes(product_name, category)
            
            # إرجاع كود افتراضي للمنسوجات كحل أخير
            if not result:
                return self._get_default_textiles_hs_code()
            
            return result
            
        except Exception as e:
            logger.error(f"خطأ في البحث عن رمز HS: {str(e)}")
            return self._get_default_textiles_hs_code()
    
    def _search_similar_hs_codes(self, product_name: str, category: str = None) -> Optional[HSCodes]:
        """البحث عن أكواد HS مشابهة"""
        try:
            similar_keywords = self._extract_similar_keywords(product_name)
            if not similar_keywords:
                return self._get_default_textiles_hs_code()
            
            query = self.db.query(HSCodes).filter(HSCodes.is_active == True)
            
            # البحث باستخدام الكلمات المشابهة
            conditions = []
            for keyword in similar_keywords[:5]:  # أول 5 كلمات فقط
                conditions.extend([
                    HSCodes.name_ar.ilike(f"%{keyword}%"),
                    HSCodes.name_en.ilike(f"%{keyword}%")
                ])
            
            if conditions:
                query = query.filter(or_(*conditions))
            
            # ترتيب حسب الفئة المناسبة
            return query.order_by(HSCodes.duty_rate.asc()).limit(1).first()
            
        except Exception as e:
            logger.error(f"خطأ في البحث عن أكواد مشابهة: {str(e)}")
            return self._get_default_textiles_hs_code()
    
    def _extract_similar_keywords(self, product_name: str) -> List[str]:
        """استخراج كلمات مشابهة للبحث"""
        try:
            # قاموس تحويل الكلمات العربية للإنجليزية
            translation_map = {
                "قميص": "shirt", "قميص قطن": "cotton shirt",
                "بلوزة": "blouse", "فستان": "dress",
                "بنطلون": "pants", "جاكيت": "jacket",
                "تيشيرت": "t-shirt", "سترة": "sweater",
                "ثوب": "thobe", "شماغ": "ghutra",
                "منديل": "handkerchief", "مناشف": "towels",
                "معطف": "coat", "بدلة": "suit",
                "شورت": "shorts", "بيجامة": "pajamas",
                "ملابس داخلية": "underwear", "شراب": "socks",
                "فساتين": "dresses", "ملابس": "clothing",
                "أقمشة": "fabrics", "قطن": "cotton",
                "حرير": "silk", "صوف": "wool", "كتان": "linen"
            }
            
            clean_name = product_name.strip().lower()
            keywords = [clean_name]
            
            # إضافة ترجمات إنجليزية
            for ar, en in translation_map.items():
                if ar in clean_name:
                    keywords.append(en)
            
            # تقسيم النص وإزالة الكلمات الصغيرة
            words = []
            for word in clean_name.replace("-", " ").replace("_", " ").split():
                if len(word) > 2:
                    words.append(word)
            
            keywords.extend(words)
            
            # إزالة التكرارات وترتيب
            return list(set(keywords))
            
        except Exception as e:
            logger.error(f"خطأ في استخراج الكلمات المشابهة: {str(e)}")
            return [product_name.strip().lower()]
    
    def _get_default_textiles_hs_code(self) -> HSCodes:
        """إرجاع كود HS افتراضي للمنسوجات"""
        try:
            # البحث عن كود مناسب للمنسوجات في قاعدة البيانات
            textile_query = self.db.query(HSCodes).filter(
                and_(
                    HSCodes.is_active == True,
                    or_(
                        HSCodes.name_ar.ilike("%ملابس%"),
                        HSCodes.name_en.ilike("%clothing%"),
                        HSCodes.category.ilike("%منسوجات%"),
                        HSCodes.category.ilike("%textiles%"),
                        HSCodes.category.ilike("%ملابس%"),
                        HSCodes.category.ilike("%clothing%")
                    )
                )
            )
            
            result = textile_query.order_by(HSCodes.duty_rate.asc()).limit(1).first()
            
            if result:
                return result
            
            # إنشاء كود افتراضي إذا لم يوجد في قاعدة البيانات
            default_hs = HSCodes(
                hs_code="61091000",  # قميص قطني
                name_ar="ملابس قطنية داخلية",
                name_en="T-shirts and underwear, cotton",
                category="ملابس",
                duty_rate=10.0,
                vat_rate=15.0,
                keywords=["ملابس", "قطن", "تيشيرت", "clothing", "cotton", "t-shirt"],
                is_active=True
            )
            
            # محاولة إدراجه في قاعدة البيانات
            try:
                self.db.add(default_hs)
                self.db.commit()
                self.db.refresh(default_hs)
                return default_hs
            except:
                self.db.rollback()
                return default_hs
                
        except Exception as e:
            logger.error(f"خطأ في إنشاء كود HS افتراضي: {str(e)}")
            # إرجاع كود أساسي بدون قاعدة بيانات
            class DefaultHSCodes:
                def __init__(self):
                    self.hs_code = "61091000"
                    self.name_ar = "ملابس قطنية"
                    self.name_en = "Cotton clothing"
                    self.category = "ملابس"
                    self.duty_rate = 10.0
                    self.vat_rate = 15.0
            
            return DefaultHSCodes()
    
    def calculate_customs_duty(self, product_value: float, hs_code: HSCodes, 
                              country: str) -> Dict[str, float]:
        """حساب الرسوم الجمركية"""
        try:
            duty_rate = float(hs_code.duty_rate)
            base_duty = product_value * (duty_rate / 100)
            
            # رسوم إضافية حسب نوع المنتج
            additional_fees = 0.0
            
            # منتجات الفرك (منتجات فاخرة)
            if hs_code.category and "فرك" in hs_code.category:
                additional_fees = product_value * 0.05  # 5% إضافي
            
            # منتجات إلكترونية
            elif hs_code.category and "إلكتروني" in hs_code.category:
                additional_fees = product_value * 0.02  # 2% إضافي
            
            # منتجات ملابس ومنسوجات
            elif hs_code.category and ("ملابس" in hs_code.category or "منسوجات" in hs_code.category):
                additional_fees = product_value * 0.01  # 1% إضافي
            
            total_duty = base_duty + additional_fees
            
            return {
                "base_duty": round(base_duty, 2),
                "additional_fees": round(additional_fees, 2),
                "total_duty": round(total_duty, 2),
                "duty_rate": duty_rate
            }
            
        except Exception as e:
            logger.error(f"خطأ في حساب الرسوم الجمركية: {str(e)}")
            return {"base_duty": 0, "additional_fees": 0, "total_duty": 0, "duty_rate": 0}
    
    def calculate_vat(self, product_value: float, customs_duty: float, 
                     country_code: str) -> Dict[str, float]:
        """حساب ضريبة القيمة المضافة"""
        try:
            vat_rate = self.get_vat_rate(country_code)
            total_value = product_value + customs_duty
            vat_amount = total_value * (vat_rate / 100)
            
            return {
                "vat_rate": vat_rate,
                "vat_amount": round(vat_amount, 2)
            }
            
        except Exception as e:
            logger.error(f"خطأ في حساب ضريبة القيمة المضافة: {str(e)}")
            return {"vat_rate": 0, "vat_amount": 0}
    
    def calculate_service_fees(self, total_value: float, country: str, 
                              shipment_weight: float = None) -> Dict[str, float]:
        """حساب رسوم الخدمات"""
        try:
            # رسوم المعالجة الأساسية
            base_processing_fee = 25.0  # USD
            
            # رسوم الوزن للطرود الثقيلة
            weight_fee = 0.0
            if shipment_weight and shipment_weight > 5:  # أكثر من 5 كجم
                weight_fee = (shipment_weight - 5) * 2.0
            
            # رسوم عاجلة
            urgent_fee = 0.0
            if country in ["SA", "AE", "QA", "BH"]:  # دول الخليج
                urgent_fee = 15.0
            
            # رسوم التأمين (حسب قيمة الشحنة)
            insurance_fee = total_value * 0.005  # 0.5%
            insurance_fee = min(insurance_fee, 50.0)  # حد أقصى 50 USD
            
            total_fees = base_processing_fee + weight_fee + urgent_fee + insurance_fee
            
            return {
                "base_processing_fee": base_processing_fee,
                "weight_fee": round(weight_fee, 2),
                "urgent_fee": urgent_fee,
                "insurance_fee": round(insurance_fee, 2),
                "total_fees": round(total_fees, 2)
            }
            
        except Exception as e:
            logger.error(f"خطأ في حساب رسوم الخدمات: {str(e)}")
            return {
                "base_processing_fee": 0,
                "weight_fee": 0,
                "urgent_fee": 0,
                "insurance_fee": 0,
                "total_fees": 0
            }
    
    def calculate_total_taxes(self, items: List[Dict[str, Any]], 
                            destination_country: str) -> Dict[str, Any]:
        """حساب إجمالي الضرائب والرسوم"""
        try:
            total_product_value = 0.0
            total_customs_duty = 0.0
            total_vat = 0.0
            total_service_fees = 0.0
            total_weight = 0.0
            
            item_calculations = []
            
            for item in items:
                # بيانات العنصر
                product_value = float(item.get("value", 0))
                quantity = int(item.get("quantity", 1))
                weight = float(item.get("weight", 0)) or 0.5  # افتراضي 0.5 كجم
                product_name = item.get("product_name", "")
                category = item.get("category", "")
                keywords = item.get("keywords", [])
                
                # حساب القيمة الإجمالية للعنصر
                item_total_value = product_value * quantity
                item_weight = weight * quantity
                total_weight += item_weight
                
                # البحث عن رمز HS
                hs_code = self.find_hs_code(product_name, category, keywords)
                if not hs_code:
                    # إنشاء رمز افتراضي للملابس
                    hs_code = HSCodes(
                        hs_code="61091000",
                        name_ar="تي شيرت وملابس داخلية قطنية",
                        name_en="T-shirts and underwear, cotton",
                        category="ملابس",
                        duty_rate=10.0,
                        vat_rate=self.get_vat_rate(destination_country)
                    )
                
                # حساب الرسوم الجمركية
                customs_calc = self.calculate_customs_duty(
                    item_total_value, hs_code, destination_country
                )
                
                # حساب ضريبة القيمة المضافة
                vat_calc = self.calculate_vat(
                    item_total_value, 
                    customs_calc["total_duty"], 
                    destination_country
                )
                
                total_product_value += item_total_value
                total_customs_duty += customs_calc["total_duty"]
                total_vat += vat_calc["vat_amount"]
                
                item_calculations.append({
                    "item": item,
                    "hs_code": hs_code.hs_code if hs_code else None,
                    "product_value": item_total_value,
                    "weight": item_weight,
                    "customs_duty": customs_calc["total_duty"],
                    "vat": vat_calc["vat_amount"],
                    "hs_info": {
                        "code": hs_code.hs_code,
                        "name_ar": hs_code.name_ar,
                        "duty_rate": float(hs_code.duty_rate)
                    } if hs_code else None
                })
            
            # حساب رسوم الخدمات
            service_calc = self.calculate_service_fees(
                total_product_value, 
                destination_country, 
                total_weight
            )
            total_service_fees = service_calc["total_fees"]
            
            # إجمالي الضرائب والرسوم
            total_taxes = total_customs_duty + total_vat + total_service_fees
            
            return {
                "summary": {
                    "total_product_value": round(total_product_value, 2),
                    "total_weight": round(total_weight, 2),
                    "total_customs_duty": round(total_customs_duty, 2),
                    "total_vat": round(total_vat, 2),
                    "total_service_fees": round(total_service_fees, 2),
                    "total_taxes": round(total_taxes, 2),
                    "destination_country": destination_country
                },
                "item_calculations": item_calculations,
                "service_breakdown": service_calc,
                "vat_rate": self.get_vat_rate(destination_country),
                "calculated_at": datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"خطأ في حساب إجمالي الضرائب: {str(e)}")
            return {"error": str(e)}
    
    def save_calculation(self, shipment_id: int, calculation_result: Dict[str, Any]) -> List[CustomsCalculation]:
        """حفظ نتائج الحساب في قاعدة البيانات"""
        try:
            saved_calculations = []
            
            for item_calc in calculation_result["item_calculations"]:
                # البحث عن رمز HS
                hs_code = None
                if item_calc["hs_info"]:
                    hs_code = self.db.query(HSCodes).filter(
                        HSCodes.hs_code == item_calc["hs_info"]["code"]
                    ).first()
                
                if not hs_code:
                    continue
                
                # إنشاء حساب جمركي
                calculation = CustomsCalculation(
                    shipment_id=shipment_id,
                    hs_code_id=hs_code.id,
                    product_value=item_calc["product_value"],
                    quantity=1,  # يجب تحديثها حسب البيانات الفعلية
                    product_value_local=item_calc["product_value"],
                    customs_duty=item_calc["customs_duty"],
                    vat_amount=item_calc["vat"],
                    service_fees=calculation_result["summary"]["total_service_fees"] / len(calculation_result["item_calculations"]),
                    total_taxes=item_calc["customs_duty"] + item_calc["vat"],
                    status="processed"
                )
                
                self.db.add(calculation)
                saved_calculations.append(calculation)
            
            self.db.commit()
            return saved_calculations
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في حفظ الحساب الجمركي: {str(e)}")
            raise
    
    def get_tariff_info(self, hs_code_str: str) -> Optional[Dict[str, Any]]:
        """الحصول على معلومات التعريفة الجمركية"""
        try:
            hs_code = self.db.query(HSCodes).filter(
                HSCodes.hs_code == hs_code_str
            ).first()
            
            if not hs_code:
                return None
            
            return {
                "hs_code": hs_code.hs_code,
                "name_ar": hs_code.name_ar,
                "name_en": hs_code.name_en,
                "category": hs_code.category,
                "duty_rate": float(hs_code.duty_rate),
                "vat_rate": float(hs_code.vat_rate),
                "import_restrictions": hs_code.import_restrictions,
                "documentation_required": hs_code.documentation_required,
                "origin_country": hs_code.origin_country,
                "is_restricted": hs_code.is_restricted
            }
            
        except Exception as e:
            logger.error(f"خطأ في الحصول على معلومات التعريفة: {str(e)}")
            return None
    
    def estimate_clearance_time(self, country: str, total_value: float, 
                              items_count: int) -> Dict[str, int]:
        """تقدير وقت التخليص الجمركي"""
        try:
            # أوقات أساسية حسب البلد
            base_days = {
                "SA": 3, "AE": 2, "QA": 2, "BH": 2, "KW": 3, "OM": 3,
                "US": 2, "EU": 3, "UK": 2, "CN": 5, "IN": 4, "JP": 2,
                "AU": 3, "CA": 2, "SG": 1, "MY": 3, "TH": 4, "VN": 5,
                "EG": 5, "MA": 7, "TN": 7, "JO": 5, "LB": 7, "IQ": 7
            }
            
            default_days = 5
            days = base_days.get(country, default_days)
            
            # تعديل حسب قيمة الشحنة
            if total_value > 10000:  # شحنات عالية القيمة
                days += 2
            elif total_value > 5000:
                days += 1
            
            # تعديل حسب عدد العناصر
            if items_count > 20:
                days += 3
            elif items_count > 10:
                days += 1
            
            return {
                "estimated_days_min": max(1, days - 1),
                "estimated_days_max": days + 2,
                "rush_processing_days": max(1, days - 1) if days > 2 else 1
            }
            
        except Exception as e:
            logger.error(f"خطأ في تقدير وقت التخليص: {str(e)}")
            return {"estimated_days_min": 3, "estimated_days_max": 7, "rush_processing_days": 1}
    
    def validate_import_requirements(self, items: List[Dict[str, Any]], 
                                   destination_country: str) -> Dict[str, Any]:
        """التحقق من متطلبات الاستيراد"""
        try:
            violations = []
            warnings = []
            required_documents = []
            
            for item in items:
                product_name = item.get("product_name", "")
                category = item.get("category", "")
                
                # البحث عن رمز HS
                hs_code = self.find_hs_code(product_name, category, item.get("keywords", []))
                
                if not hs_code:
                    warnings.append(f"لا يمكن العثور على رمز HS للمنتج: {product_name}")
                    continue
                
                # التحقق من قيود الاستيراد
                if hs_code.is_restricted:
                    violations.append(f"المنتج {product_name} مقيد الاستيراد في {destination_country}")
                
                # التحقق من الوثائق المطلوبة
                if hs_code.documentation_required:
                    required_docs = hs_code.documentation_required if isinstance(hs_code.documentation_required, list) else []
                    for doc in required_docs:
                        if doc not in required_documents:
                            required_documents.append(doc)
            
            # متطلبات عامة حسب البلد
            country_requirements = {
                "SA": ["Invoice", "Packing List", "Certificate of Origin"],
                "AE": ["Invoice", "Certificate of Origin"],
                "US": ["Commercial Invoice"],
                "EU": ["Commercial Invoice", "Certificate of Origin", "EORI Number"]
            }
            
            general_docs = country_requirements.get(destination_country, ["Commercial Invoice"])
            for doc in general_docs:
                if doc not in required_documents:
                    required_documents.append(doc)
            
            return {
                "is_valid": len(violations) == 0,
                "violations": violations,
                "warnings": warnings,
                "required_documents": required_documents,
                "can_import": len(violations) == 0
            }
            
        except Exception as e:
            logger.error(f"خطأ في التحقق من متطلبات الاستيراد: {str(e)}")
            return {"is_valid": False, "violations": [str(e)], "warnings": [], "required_documents": []}