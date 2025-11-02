"""
بيانات أولية لنظام الشحن الدولي والجمارك
تتضمن: شركات الشحن العربية والدولية، أكواد HS للمنتجات الشائعة
"""

from sqlalchemy.orm import Session
from ..models.shipping import ShippingCarrier, ShippingZone, HSCodes

def create_initial_carriers(db: Session):
    """إنشاء شركات الشحن الأساسية"""
    
    # ==================== شركات الشحن العربية ====================
    
    # أرامكس
    aramex = ShippingCarrier(
        name="Aramex",
        code="ARAMEX",
        description="شركة أرامكس للخدمات اللوجستية والتوصيل",
        logo_url="/images/carriers/aramex-logo.png",
        website_url="https://www.aramex.com",
        support_phone="+971-4-2-955555",
        support_email="support@aramex.com",
        is_active=True,
        is_default=True,
        supports_tracking=True,
        supports_webhooks=True,
        service_types=["Express", "Standard", "Economy"],
        allowed_countries=["SA", "AE", "QA", "BH", "KW", "OM", "JO", "LB", "EG", "MA", "TN", "US", "UK", "DE", "FR", "IT", "CN", "IN"],
        max_weight=70.0,
        max_dimensions={"length": 120, "width": 80, "height": 80},
        base_price=25.0,
        price_per_kg=8.0,
        currency="USD"
    )
    db.add(aramex)
    
    # البريد السعودي
    saudi_post = ShippingCarrier(
        name="Saudi Post",
        code="SAU_POST",
        description="المؤسسة العامة للبريد السعودي",
        logo_url="/images/carriers/saudi-post-logo.png",
        website_url="https://www.sp.com.sa",
        support_phone="+966-11-6185555",
        support_email="info@sp.com.sa",
        is_active=True,
        supports_tracking=True,
        service_types=["Express", "Standard", "COD"],
        allowed_countries=["SA", "AE", "QA", "BH", "KW", "OM", "JO", "LB", "EG"],
        max_weight=30.0,
        base_price=20.0,
        price_per_kg=6.0,
        currency="SAR"
    )
    db.add(saudi_post)
    
    # DHL Middle East
    dhl_me = ShippingCarrier(
        name="DHL Middle East",
        code="DHL_ME",
        description="DHL للشرق الأوسط وشمال أفريقيا",
        logo_url="/images/carriers/dhl-logo.png",
        website_url="https://www.dhl.com",
        support_phone="+971-4-3377777",
        support_email="info@dhl.com",
        is_active=True,
        supports_tracking=True,
        supports_webhooks=True,
        service_types=["Express", "Economy", "Temperature Controlled"],
        allowed_countries=["SA", "AE", "QA", "BH", "KW", "OM", "JO", "LB", "EG", "MA", "TN", "DZ", "LY", "SD"],
        max_weight=70.0,
        max_dimensions={"length": 120, "width": 80, "height": 80},
        base_price=35.0,
        price_per_kg=12.0,
        currency="USD"
    )
    db.add(dhl_me)
    
    # ==================== شركات الشحن الدولية ====================
    
    # DHL Express
    dhl_express = ShippingCarrier(
        name="DHL Express",
        code="DHL",
        description="DHL Express الشحن الدولي السريع",
        logo_url="/images/carriers/dhl-express-logo.png",
        website_url="https://www.dhl.com/express",
        is_active=True,
        supports_tracking=True,
        supports_webhooks=True,
        service_types=["Express", "Time Definite", "Economy Select"],
        allowed_countries=["US", "UK", "DE", "FR", "IT", "CA", "AU", "CN", "JP", "KR", "IN", "BR", "MX", "ZA"],
        max_weight=70.0,
        base_price=45.0,
        price_per_kg=15.0,
        currency="USD"
    )
    db.add(dhl_express)
    
    # FedEx
    fedex = ShippingCarrier(
        name="FedEx",
        code="FEDEX",
        description="FedEx Express International",
        logo_url="/images/carriers/fedex-logo.png",
        website_url="https://www.fedex.com",
        is_active=True,
        supports_tracking=True,
        supports_webhooks=True,
        service_types=["Express", "International Priority", "Economy"],
        allowed_countries=["US", "UK", "DE", "FR", "IT", "CA", "AU", "CN", "JP", "KR", "IN", "BR", "MX"],
        max_weight=68.0,
        base_price=42.0,
        price_per_kg=14.0,
        currency="USD"
    )
    db.add(fedex)
    
    # UPS
    ups = ShippingCarrier(
        name="UPS",
        code="UPS",
        description="United Parcel Service",
        logo_url="/images/carriers/ups-logo.png",
        website_url="https://www.ups.com",
        is_active=True,
        supports_tracking=True,
        supports_webhooks=True,
        service_types=["Express", "Standard", "Economy Plus"],
        allowed_countries=["US", "UK", "DE", "FR", "IT", "CA", "AU", "CN", "JP", "KR", "IN", "BR", "MX"],
        max_weight=70.0,
        base_price=40.0,
        price_per_kg=13.0,
        currency="USD"
    )
    db.add(ups)
    
    # TNT
    tnt = ShippingCarrier(
        name="TNT",
        code="TNT",
        description="TNT Express",
        logo_url="/images/carriers/tnt-logo.png",
        website_url="https://www.tnt.com",
        is_active=True,
        supports_tracking=True,
        service_types=["Express", "Economy"],
        allowed_countries=["US", "UK", "DE", "FR", "IT", "CA", "AU", "CN", "IN", "BR"],
        max_weight=70.0,
        base_price=38.0,
        price_per_kg=11.0,
        currency="USD"
    )
    db.add(tnt)
    
    db.commit()
    return db.query(ShippingCarrier).all()

def create_initial_zones(db: Session, carriers):
    """إنشاء مناطق الشحن الأولية"""
    
    # إنشاء قاموس للرموز
    carrier_dict = {c.code: c for c in carriers}
    
    # ==================== منطقة الخليج العربي ====================
    
    # أرامكس - دول الخليج
    gulf_zone = ShippingZone(
        name="Gulf Countries",
        carrier_id=carrier_dict["ARAMEX"].id,
        countries=["SA", "AE", "QA", "BH", "KW", "OM"],
        states=["All"],
        base_price=20.0,
        price_per_kg=5.0,
        free_shipping_threshold=200.0,
        estimated_days_min=2,
        estimated_days_max=4,
        is_active=True
    )
    db.add(gulf_zone)
    
    # DHL Middle East - منطقة الخليج
    dhl_gulf_zone = ShippingZone(
        name="Gulf States",
        carrier_id=carrier_dict["DHL_ME"].id,
        countries=["SA", "AE", "QA", "BH", "KW", "OM"],
        base_price=25.0,
        price_per_kg=8.0,
        estimated_days_min=1,
        estimated_days_max=3,
        is_active=True
    )
    db.add(dhl_gulf_zone)
    
    # ==================== منطقة الشرق الأوسط ====================
    
    # أرامكس - الشرق الأوسط
    me_zone = ShippingZone(
        name="Middle East",
        carrier_id=carrier_dict["ARAMEX"].id,
        countries=["JO", "LB", "EG", "MA", "TN", "PS", "SY", "IQ"],
        base_price=30.0,
        price_per_kg=10.0,
        estimated_days_min=3,
        estimated_days_max=7,
        is_active=True
    )
    db.add(me_zone)
    
    # ==================== منطقة أمريكا الشمالية ====================
    
    # DHL - أمريكا الشمالية
    us_zone = ShippingZone(
        name="North America",
        carrier_id=carrier_dict["DHL"].id,
        countries=["US", "CA", "MX"],
        base_price=50.0,
        price_per_kg=18.0,
        estimated_days_min=3,
        estimated_days_max=5,
        is_active=True
    )
    db.add(us_zone)
    
    # FedEx - أمريكا الشمالية
    fedex_us_zone = ShippingZone(
        name="USA & Canada",
        carrier_id=carrier_dict["FEDEX"].id,
        countries=["US", "CA"],
        base_price=48.0,
        price_per_kg=16.0,
        estimated_days_min=2,
        estimated_days_max=4,
        is_active=True
    )
    db.add(fedex_us_zone)
    
    # ==================== منطقة أوروبا ====================
    
    # DHL - أوروبا
    eu_zone = ShippingZone(
        name="Europe",
        carrier_id=carrier_dict["DHL"].id,
        countries=["DE", "FR", "IT", "ES", "NL", "BE", "AT", "CH", "SE", "NO", "DK", "FI"],
        base_price=45.0,
        price_per_kg=15.0,
        estimated_days_min=3,
        estimated_days_max=6,
        is_active=True
    )
    db.add(eu_zone)
    
    # ==================== منطقة آسيا والمحيط الهادئ ====================
    
    # DHL - آسيا
    asia_zone = ShippingZone(
        name="Asia Pacific",
        carrier_id=carrier_dict["DHL"].id,
        countries=["CN", "JP", "KR", "IN", "SG", "MY", "TH", "VN", "ID", "PH", "AU", "NZ"],
        base_price=55.0,
        price_per_kg=20.0,
        estimated_days_min=4,
        estimated_days_max=8,
        is_active=True
    )
    db.add(asia_zone)
    
    db.commit()
    return db.query(ShippingZone).all()

def create_initial_hs_codes(db: Session):
    """إنشاء أكواد HS الأساسية للمنتجات الشائعة"""
    
    # ==================== الملابس والمنسوجات ====================
    
    # الملابس الداخلية
    underwear_codes = [
        HSCodes(
            hs_code="61071100",
            name_ar="الملابس الداخلية من القطن",
            name_en="Underwear of cotton",
            category="ملابس داخلية",
            subcategory="قطن",
            material_type="قطن",
            duty_rate=10.0,
            vat_rate=15.0,
            import_restrictions="لا توجد قيود",
            documentation_required=["Invoice", "Packing List", "Certificate of Origin"],
            keywords=["ملابس داخلية", "قمصان داخلية", "cotton", "underwear"],
            is_active=True,
            is_restricted=False
        ),
        HSCodes(
            hs_code="61071200",
            name_ar="الملابس الداخلية من الخيوط التركيبية",
            name_en="Underwear of man-made fibres",
            category="ملابس داخلية",
            subcategory="تركيبية",
            material_type="خيوط تركيبية",
            duty_rate=12.0,
            vat_rate=15.0,
            documentation_required=["Invoice", "Packing List"],
            keywords=["ملابس داخلية", "تركيبية", "synthetic"],
            is_active=True,
            is_restricted=False
        ),
    ]
    
    # التي شيرت والملابس العلوية
    tshirt_codes = [
        HSCodes(
            hs_code="61091000",
            name_ar="تي شيرت وملابس داخلية قطنية",
            name_en="T-shirts, singlets and other vests, briefs, panties, negligees, bathrobes, dressing gowns and similar articles of cotton",
            category="ملابس علوية",
            subcategory="تي شيرت",
            material_type="قطن",
            duty_rate=10.0,
            vat_rate=15.0,
            documentation_required=["Invoice", "Packing List"],
            keywords=["تي شيرت", "قميص", "t-shirt", "cotton"],
            is_active=True,
            is_restricted=False
        ),
        HSCodes(
            hs_code="61099000",
            name_ar="تي شيرت وملابس داخلية من مواد أخرى",
            name_en="T-shirts, singlets and other vests, briefs, panties, negligees, bathrobes, dressing gowns and similar articles of other textile materials",
            category="ملابس علوية",
            subcategory="تي شيرت",
            material_type="مختلط",
            duty_rate=12.0,
            vat_rate=15.0,
            documentation_required=["Invoice", "Packing List"],
            keywords=["تي شيرت", "أخرى", "mixed"],
            is_active=True,
            is_restricted=False
        ),
    ]
    
    # الملابس الخارجية
    outerwear_codes = [
        HSCodes(
            hs_code="62011200",
            name_ar="معاطف من القطن للرجال",
            name_en="Overcoats, raincoats, car coats, capes, cloaks and similar articles of cotton, men or boys",
            category="ملابس خارجية",
            subcategory="معاطف",
            material_type="قطن",
            duty_rate=15.0,
            vat_rate=15.0,
            documentation_required=["Invoice", "Packing List", "Certificate of Origin"],
            keywords=["معطف", " jacket", "cotton"],
            is_active=True,
            is_restricted=False
        ),
        HSCodes(
            hs_code="62021200",
            name_ar="معاطف من القطن للسيدات",
            name_en="Overcoats, raincoats, car coats, capes, cloaks and similar articles of cotton, women or girls",
            category="ملابس خارجية",
            subcategory="معاطف",
            material_type="قطن",
            duty_rate=15.0,
            vat_rate=15.0,
            documentation_required=["Invoice", "Packing List"],
            keywords=["معطف", "ladies", "cotton"],
            is_active=True,
            is_restricted=False
        ),
    ]
    
    # ==================== الأحذية ====================
    
    shoes_codes = [
        HSCodes(
            hs_code="64041100",
            name_ar="أحذية رياضية",
            name_en="Sports footwear",
            category="أحذية",
            subcategory="رياضية",
            material_type="تركيبية",
            duty_rate=20.0,
            vat_rate=15.0,
            documentation_required=["Invoice", "Packing List", "Certificate of Origin"],
            keywords=["حذاء رياضي", "sneakers", "sports"],
            is_active=True,
            is_restricted=False
        ),
        HSCodes(
            hs_code="64039900",
            name_ar="أحذية جلدية غير رياضية",
            name_en="Other footwear with outer soles of rubber, plastics, leather or composition leather and uppers of leather",
            category="أحذية",
            subcategory="جلدية",
            material_type="جلد",
            duty_rate=25.0,
            vat_rate=15.0,
            import_restrictions="قد تتطلب شهادات سلامة",
            documentation_required=["Invoice", "Packing List", "Certificate of Origin", "Safety Certificate"],
            keywords=["حذاء", "جلد", "leather"],
            is_active=True,
            is_restricted=False
        ),
    ]
    
    # ==================== الإكسسوارات ====================
    
    accessories_codes = [
        HSCodes(
            hs_code="62171000",
            name_ar="إكسسوارات الملابس",
            name_en="Made up clothing accessories",
            category="إكسسوارات",
            subcategory="ملابس",
            material_type="متنوع",
            duty_rate=12.0,
            vat_rate=15.0,
            documentation_required=["Invoice", "Packing List"],
            keywords=["إكسسوار", "accessories", "clothing"],
            is_active=True,
            is_restricted=False
        ),
        HSCodes(
            hs_code="42023100",
            name_ar="محافظ من الجلد",
            name_en="Articles of a kind normally carried in the pocket or handbag, of leather",
            category="إكسسوارات",
            subcategory="محافظ",
            material_type="جلد",
            duty_rate=18.0,
            vat_rate=15.0,
            documentation_required=["Invoice", "Packing List"],
            keywords=["محفظة", "wallet", "leather"],
            is_active=True,
            is_restricted=False
        ),
    ]
    
    # إضافة جميع الأكواد
    all_codes = underwear_codes + tshirt_codes + outerwear_codes + shoes_codes + accessories_codes
    
    for code in all_codes:
        db.add(code)
    
    db.commit()
    return db.query(HSCodes).all()

def initialize_shipping_data(db: Session):
    """تهيئة بيانات الشحن الأولية"""
    try:
        print("🚀 بدء تهيئة بيانات الشحن الأولية...")
        
        # إنشاء شركات الشحن
        carriers = create_initial_carriers(db)
        print(f"✅ تم إنشاء {len(carriers)} شركات شحن")
        
        # إنشاء مناطق الشحن
        zones = create_initial_zones(db, carriers)
        print(f"✅ تم إنشاء {len(zones)} مناطق شحن")
        
        # إنشاء أكواد HS
        hs_codes = create_initial_hs_codes(db)
        print(f"✅ تم إنشاء {len(hs_codes)} أكواد HS")
        
        print("🎉 تم تهيئة بيانات الشحن بنجاح!")
        return True
        
    except Exception as e:
        print(f"❌ خطأ في تهيئة بيانات الشحن: {str(e)}")
        db.rollback()
        return False

# دالة للاستخدام المباشر
def run_initialization():
    """تشغيل التهيئة مباشرة"""
    from ..database import SessionLocal
    
    db = SessionLocal()
    try:
        initialize_shipping_data(db)
    finally:
        db.close()

if __name__ == "__main__":
    run_initialization()