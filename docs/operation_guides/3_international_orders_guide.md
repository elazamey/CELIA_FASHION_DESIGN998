# دليل معالجة الطلبات الدولية - متجر CELIA

## 📋 نظرة عامة

دليل شامل لمعالجة الطلبات الدولية في متجر CELIA، يغطي الشحن الدولي، إدارة العملات المتعددة، معالجة الضرائب والرسوم، وإدارة المخاطر في التجارة الدولية.

---

## 🎯 الأهداف الرئيسية

- ضمان تسليم آمن وسريع للطلبات الدولية
- الامتثال للقوانين الدولية والمحلية
- تحسين تجربة العملاء الدوليين
- تقليل التكاليف والمخاطر
- زيادة الحصة السوقية عالمياً

---

## 🌍 الأسواق المستهدفة

### 📍 المناطق الجغرافية

**الشرق الأوسط:**
```yaml
countries:
  - الإمارات العربية المتحدة
  - السعودية
  - الكويت
  - قطر
  - البحرين
  - عمان
  - الأردن
  - لبنان
  - سوريا (محدود)

languages:
  - العربية (أساسية)
  - الإنجليزية (ثانوية)

currencies:
  primary: "USD"
  secondary: ["AED", "SAR", "KWD", "QAR", "BHD", "OMR", "JOD", "LBP"]
```

**أوروبا:**
```yaml
countries:
  - المملكة المتحدة
  - ألمانيا
  - فرنسا
  - إيطاليا
  - إسبانيا
  - هولندا
  - بلجيكا
  - النمسا
  - سويسرا

languages:
  - الإنجليزية
  - الألمانية
  - الفرنسية
  - الإيطالية
  - الإسبانية
  - الهولندية

currencies:
  primary: "EUR"
  secondary: ["GBP", "CHF"]
```

**أمريكا الشمالية:**
```yaml
countries:
  - الولايات المتحدة
  - كندا

languages:
  - الإنجليزية
  - الفرنسية (كندا)

currencies:
  primary: "USD"
  secondary: ["CAD"]
```

### 📊 إحصائيات السوق

**حصة كل منطقة:**
```yaml
market_share:
  middle_east: 45%    # أكبر سوق
  europe: 30%
  north_america: 20%
  asia: 4%
  africa: 1%
```

**معدل النمو المتوقع:**
```yaml
growth_projections:
  2025: 15%
  2026: 20%
  2027: 25%
```

---

## 💱 إدارة العملات المتعددة

### 🪙 العملات المدعومة

**عملات رئيسية:**
```json
{
  "currencies": {
    "USD": {
      "name": "US Dollar",
      "symbol": "$",
      "decimals": 2,
      "rate_source": "api.fixer.io",
      "update_frequency": "hourly",
      "decimal_places": 2,
      "thousands_separator": ",",
      "decimal_separator": "."
    },
    "EUR": {
      "name": "Euro",
      "symbol": "€",
      "decimals": 2,
      "rate_source": "api.fixer.io",
      "update_frequency": "hourly"
    },
    "AED": {
      "name": "UAE Dirham",
      "symbol": "د.إ",
      "decimals": 2,
      "rate_source": "api.fixer.io"
    },
    "SAR": {
      "name": "Saudi Riyal",
      "symbol": "ر.س",
      "decimals": 2,
      "rate_source": "api.fixer.io"
    }
  }
}
```

### 💰 تحويل العملات

**API تحويل العملات:**
```python
import requests
from datetime import datetime

class CurrencyConverter:
    def __init__(self, api_key):
        self.api_key = api_key
        self.base_url = "https://api.fixer.io/v1"
        self.cache = {}
        self.cache_duration = 3600  # ساعة واحدة
    
    def get_exchange_rate(self, from_currency, to_currency):
        """الحصول على سعر الصرف"""
        cache_key = f"{from_currency}_{to_currency}"
        
        # التحقق من الكاش
        if cache_key in self.cache:
            cache_time, rate = self.cache[cache_key]
            if datetime.now().timestamp() - cache_time < self.cache_duration:
                return rate
        
        # جلب السعر من API
        url = f"{self.base_url}/latest"
        params = {
            'access_key': self.api_key,
            'base': from_currency,
            'symbols': to_currency
        }
        
        try:
            response = requests.get(url, params=params)
            data = response.json()
            
            if data['success']:
                rate = data['rates'][to_currency]
                
                # حفظ في الكاش
                self.cache[cache_key] = (datetime.now().timestamp(), rate)
                
                return rate
            else:
                raise Exception("خطأ في جلب سعر الصرف")
                
        except Exception as e:
            print(f"خطأ في تحويل العملات: {e}")
            # استخدام سعر محفوظ كبديل
            return self.get_fallback_rate(from_currency, to_currency)
    
    def convert_amount(self, amount, from_currency, to_currency):
        """تحويل المبلغ"""
        if from_currency == to_currency:
            return amount
        
        rate = self.get_exchange_rate(from_currency, to_currency)
        converted_amount = amount * rate
        
        # التقريب حسب العملة
        currency_config = self.get_currency_config(to_currency)
        decimals = currency_config['decimals']
        
        return round(converted_amount, decimals)
    
    def get_currency_config(self, currency):
        """الحصول على إعدادات العملة"""
        configs = {
            'USD': {'decimals': 2, 'symbol': '$'},
            'EUR': {'decimals': 2, 'symbol': '€'},
            'AED': {'decimals': 2, 'symbol': 'د.إ'},
            'SAR': {'decimals': 2, 'symbol': 'ر.س'},
            'KWD': {'decimals': 3, 'symbol': 'د.ك'},
            'QAR': {'decimals': 2, 'symbol': 'ر.ق'},
            'BHD': {'decimals': 3, 'symbol': 'د.ب'},
            'OMR': {'decimals': 3, 'symbol': 'ر.ع.'}
        }
        return configs.get(currency, {'decimals': 2, 'symbol': currency})
```

### 📊 تحديث أسعار الصرف

**جدولة التحديث:**
```python
import schedule
import time
from threading import Thread

def update_currency_rates():
    """تحديث أسعار الصرف تلقائياً"""
    converter = CurrencyConverter(api_key='your_api_key')
    
    # جلب جميع أسعار الصرف مقابل الدولار
    base_currencies = ['USD', 'EUR', 'AED', 'SAR']
    target_currencies = ['USD', 'EUR', 'AED', 'SAR', 'KWD', 'QAR', 'BHD', 'OMR']
    
    rates_data = {}
    
    for base in base_currencies:
        rates_data[base] = {}
        for target in target_currencies:
            if base != target:
                try:
                    rate = converter.get_exchange_rate(base, target)
                    rates_data[base][target] = rate
                except Exception as e:
                    print(f"خطأ في جلب سعر {base} إلى {target}: {e}")
    
    # حفظ في قاعدة البيانات
    save_exchange_rates(rates_data)
    
    # إرسال إشعار للفريق
    notify_currency_update(rates_data)

# جدولة التحديث
schedule.every().hour.do(update_currency_rates)

def run_currency_scheduler():
    """تشغيل مجدول تحديث العملات"""
    while True:
        schedule.run_pending()
        time.sleep(60)

# تشغيل في خيط منفصل
currency_thread = Thread(target=run_currency_scheduler)
currency_thread.daemon = True
currency_thread.start()
```

---

## 📦 الشحن الدولي

### 🚚 شركات الشحن

**شركاء الشحن:**
```yaml
shipping_partners:
  dhl_express:
    name: "DHL Express"
    coverage: ["الشرق الأوسط", "أوروبا", "أمريكا"]
    delivery_time: "1-3 أيام"
    tracking: true
    signature_required: true
    max_weight: 70kg
    max_dimensions: "120x80x80 cm"
    
  fedex_international:
    name: "FedEx International"
    coverage: ["الشرق الأوسط", "أوروبا", "أمريكا", "آسيا"]
    delivery_time: "1-4 أيام"
    tracking: true
    signature_required: true
    max_weight: 68kg
    max_dimensions: "119x119x119 cm"
    
  ups_worldwide:
    name: "UPS Worldwide"
    coverage: ["الشرق الأوسط", "أوروبا", "أمريكا"]
    delivery_time: "1-5 أيام"
    tracking: true
    signature_required: false
    max_weight: 70kg
    max_dimensions: "165x108x108 cm"
    
  aramex:
    name: "Aramex"
    coverage: ["الشرق الأوسط", "شمال أفريقيا"]
    delivery_time: "2-5 أيام"
    tracking: true
    signature_required: false
    max_weight: 30kg
    max_dimensions: "120x80x80 cm"
```

### 💰 حساب تكاليف الشحن

**خوارزمية حساب الشحن:**
```python
def calculate_shipping_cost(order, destination, shipping_method):
    """حساب تكلفة الشحن الدولي"""
    
    # بيانات الطلب
    total_weight = sum(item.weight_grams for item in order.items) / 1000  # kg
    total_value = order.total_amount
    dimensions = calculate_package_dimensions(order.items)
    
    # تحضير البيانات للشركة
    shipment_data = {
        'origin_country': 'EG',  # مصر
        'destination_country': destination.country_code,
        'weight': total_weight,
        'dimensions': dimensions,
        'declared_value': total_value,
        'service_type': shipping_method,
        'package_type': 'package'
    }
    
    # جلب السعر من شركة الشحن
    if shipping_method == 'dhl_express':
        return calculate_dhl_price(shipment_data)
    elif shipping_method == 'fedex_international':
        return calculate_fedex_price(shipment_data)
    elif shipping_method == 'ups_worldwide':
        return calculate_ups_price(shipment_data)
    elif shipping_method == 'aramex':
        return calculate_aramex_price(shipment_data)
    
    return None

def calculate_dhl_price(data):
    """حساب سعر DHL Express"""
    
    # جداول أسعار DHL (مبسطة)
    base_rates = {
        'EG->AE': {'1kg': 25, '5kg': 45, '10kg': 65},
        'EG->SA': {'1kg': 28, '5kg': 50, '10kg': 70},
        'EG->DE': {'1kg': 35, '5kg': 60, '10kg': 85},
        'EG->US': {'1kg': 45, '5kg': 80, '10kg': 110}
    }
    
    route = f"EG->{data['destination_country']}"
    weight = data['weight']
    
    if route in base_rates:
        rate_tier = min([5, 10, 20, 30] + [weight], 
                       key=lambda x: abs(x - weight))
        
        base_price = base_rates[route].get(f'{rate_tier}kg', base_rates[route]['5kg'])
        
        # إضافة رسوم إضافية
        fuel_surcharge = base_price * 0.15  # 15%
        security_surcharge = 5
        handling_fee = 3
        
        total_cost = base_price + fuel_surcharge + security_surcharge + handling_fee
        
        return {
            'base_price': base_price,
            'fuel_surcharge': fuel_surcharge,
            'security_surcharge': security_surcharge,
            'handling_fee': handling_fee,
            'total_cost': total_cost,
            'delivery_days': '1-3',
            'carrier': 'DHL Express'
        }
```

### 📋 متطلبات التغليف

**معايير التغليف الدولي:**
```yaml
packaging_standards:
  protection:
    waterproof: true
    shock_resistant: true
    crush_proof: true
    tamper_evident: true
  
  materials:
    boxes:
      - corrugated_cardboard: "مقاوم للرطوبة"
      - double_wall: "للطلبات الثقيلة"
      - custom_size: "حسب الطلب"
    
    padding:
      - bubble_wrap: "للمنتجات الهشة"
      - foam_panuts: "للملابس"
      - tissue_paper: "للمنتجات الفاخرة"
    
    seals:
      - security_tape: "مقاوم للعبث"
      - fragile_stickers: "تحذير هشاشة"
      - handling_instructions: "تعليمات التعامل"
  
  labeling:
    required_info:
      - sender_address
      - recipient_address
      - package_contents
      - weight
      - value
      - tracking_number
    
    languages:
      primary: "الإنجليزية"
      secondary: destination_language
```

### 🏃‍♂️ تتبع الشحنات

**نظام التتبع:**
```python
class ShipmentTracker:
    def __init__(self, carriers_api_keys):
        self.carriers = carriers_api_keys
    
    def track_shipment(self, tracking_number, carrier):
        """تتبع شحنة"""
        if carrier == 'dhl':
            return self.track_dhl(tracking_number)
        elif carrier == 'fedex':
            return self.track_fedex(tracking_number)
        elif carrier == 'ups':
            return self.track_ups(tracking_number)
        elif carrier == 'aramex':
            return self.track_aramex(tracking_number)
    
    def track_dhl(self, tracking_number):
        """تتبع DHL"""
        url = "https://api.dhl.com/track/shipments"
        headers = {
            'DHL-API-Key': self.carriers['dhl'],
            'Accept': 'application/json'
        }
        params = {'trackingNumber': tracking_number}
        
        try:
            response = requests.get(url, headers=headers, params=params)
            data = response.json()
            
            if data.get('shipments'):
                shipment = data['shipments'][0]
                
                return {
                    'status': shipment['status']['statusCode'],
                    'description': shipment['status']['description'],
                    'location': shipment.get('events', [{}])[0].get('location', {}).get('address', {}).get('addressLocality', ''),
                    'timestamp': shipment.get('events', [{}])[0].get('timestamp', ''),
                    'estimated_delivery': shipment.get('estimatedTimeOfDelivery', ''),
                    'carrier': 'DHL'
                }
        except Exception as e:
            print(f"خطأ في تتبع DHL: {e}")
            return None
    
    def get_shipment_updates(self, order_id):
        """الحصول على تحديثات الشحنة للطلب"""
        with database.cursor() as cur:
            cur.execute("""
                SELECT tracking_number, carrier, last_update, status
                FROM shipments 
                WHERE order_id = %s
            """, (order_id,))
            
            shipments = cur.fetchall()
            updates = []
            
            for shipment in shipments:
                tracking_info = self.track_shipment(
                    shipment['tracking_number'], 
                    shipment['carrier']
                )
                
                if tracking_info:
                    updates.append({
                        'tracking_number': shipment['tracking_number'],
                        'carrier': shipment['carrier'],
                        'status': tracking_info['status'],
                        'location': tracking_info['location'],
                        'timestamp': tracking_info['timestamp']
                    })
            
            return updates
```

---

## 🧾 الضرائب والرسوم

### 📊 ضرائب الاستيراد

**ضرائب كل دولة:**
```yaml
import_taxes:
  UAE:
    value_added_tax: 5%
    customs_duty: 5%
    exemption_threshold: 300  # AED
    
  Saudi_Arabia:
    value_added_tax: 15%
    customs_duty: 5-20%  # حسب المنتج
    exemption_threshold: 1000  # SAR
    
  Germany:
    value_added_tax: 19%
    customs_duty: 0-12%
    exemption_threshold: 150  # EUR
    
  United_States:
    sales_tax: "varies by state"
    customs_duty: "varies by product"
    exemption_threshold: 800  # USD
    
  United_Kingdom:
    value_added_tax: 20%
    customs_duty: 0-12%
    exemption_threshold: 135  # GBP
```

**حساب الضرائب:**
```python
def calculate_import_taxes(order_value, destination_country, product_category):
    """حساب ضرائب الاستيراد"""
    
    taxes_config = {
        'AE': {
            'vat_rate': 0.05,
            'customs_duty_rate': 0.05,
            'exemption_threshold': 300
        },
        'SA': {
            'vat_rate': 0.15,
            'customs_duty_rate': 0.05,
            'exemption_threshold': 1000
        },
        'DE': {
            'vat_rate': 0.19,
            'customs_duty_rate': 0.08,
            'exemption_threshold': 150
        },
        'US': {
            'sales_tax_rate': 'varies_by_state',
            'customs_duty_rate': 'varies_by_product',
            'exemption_threshold': 800
        },
        'GB': {
            'vat_rate': 0.20,
            'customs_duty_rate': 0.06,
            'exemption_threshold': 135
        }
    }
    
    if destination_country not in taxes_config:
        return {'error': 'دولة غير مدعومة'}
    
    config = taxes_config[destination_country]
    
    # التحقق من حد الإعفاء
    if order_value <= config['exemption_threshold']:
        return {
            'vat_amount': 0,
            'customs_duty_amount': 0,
            'total_taxes': 0,
            'exempted': True
        }
    
    # حساب الضريبة
    vat_amount = order_value * config['vat_rate']
    customs_duty = order_value * config.get('customs_duty_rate', 0)
    
    total_taxes = vat_amount + customs_duty
    
    return {
        'vat_amount': vat_amount,
        'customs_duty_amount': customs_duty,
        'total_taxes': total_taxes,
        'exempted': False,
        'vat_rate': config['vat_rate'],
        'customs_duty_rate': config.get('customs_duty_rate', 0)
    }
```

### 📝 الوثائق القانونية

**الوثائق المطلوبة:**
```yaml
required_documents:
  commercial_invoice:
    purpose: "للتخليص الجمركي"
    required_fields:
      - seller_details
      - buyer_details
      - invoice_number
      - invoice_date
      - product_description
      - quantity
      - unit_price
      - total_value
      - terms_of_sale
      - currency
  
  packing_list:
    purpose: "للتحقق من المحتويات"
    required_fields:
      - package_details
      - item_descriptions
      - quantities
      - weights
      - dimensions
  
  certificate_of_origin:
    purpose: "تحديد بلد المنشأ"
    required_fields:
      - country_of_origin
      - manufacturer_details
      - product_classification
  
  shipping_label:
    purpose: "للتوجيه والتتبع"
    required_fields:
      - sender_address
      - recipient_address
      - package_weight
      - tracking_number
```

**إنشاء الفاتورة التجارية:**
```python
def create_commercial_invoice(order, shipping_details):
    """إنشاء فاتورة تجريبية دولية"""
    
    invoice_data = {
        'invoice_number': f"INV-{order.id}-{datetime.now().strftime('%Y%m%d')}",
        'invoice_date': datetime.now().strftime('%Y-%m-%d'),
        'seller': {
            'name': 'CELIA Fashion Store',
            'address': '123 Fashion Street, Cairo, Egypt',
            'tax_number': 'EG123456789',
            'phone': '+20-2-1234567',
            'email': 'export@celia-fashion.com'
        },
        'buyer': {
            'name': order.customer_name,
            'address': order.shipping_address,
            'phone': order.customer_phone,
            'email': order.customer_email
        },
        'items': [],
        'totals': {}
    }
    
    # إضافة المنتجات
    for item in order.items:
        item_total = item.quantity * item.unit_price
        invoice_data['items'].append({
            'description': item.product_name,
            'hs_code': item.hs_code,  # رقم النظام المنسق
            'quantity': item.quantity,
            'unit_price': item.unit_price,
            'total_price': item_total,
            'weight_kg': item.weight_grams / 1000,
            'origin_country': 'EG'
        })
    
    # حساب الإجماليات
    subtotal = sum(item['total_price'] for item in invoice_data['items'])
    shipping_cost = order.shipping_cost
    total_declared_value = subtotal + shipping_cost
    
    # حساب الضرائب
    taxes = calculate_import_taxes(total_declared_value, order.shipping_country)
    
    invoice_data['totals'] = {
        'subtotal': subtotal,
        'shipping_cost': shipping_cost,
        'declared_value': total_declared_value,
        'vat_amount': taxes['vat_amount'],
        'customs_duty_amount': taxes['customs_duty_amount'],
        'total_amount': total_declared_value + taxes['total_taxes']
    }
    
    # حفظ الفاتورة
    save_commercial_invoice(invoice_data)
    
    return invoice_data
```

---

## 🛡️ إدارة المخاطر

### ⚠️ مخاطر التجارة الدولية

**تحليل المخاطر:**
```yaml
risks:
  currency_fluctuation:
    probability: "High"
    impact: "Medium"
    mitigation: "تأمين العملات وتحسين التسعير"
    
  shipping_delays:
    probability: "Medium"
    impact: "Medium"
    mitigation: "شركات شحن متعددة وتأمين شامل"
    
  customs_issues:
    probability: "Low"
    impact: "High"
    mitigation: "وثائق دقيقة ومعرفة القوانين"
    
  payment_delays:
    probability: "Medium"
    impact: "Medium"
    mitigation: "طرق دفع آمنة وبوليصة تأمين"
    
  product_damage:
    probability: "Low"
    impact: "Medium"
    mitigation: "تغليف قوي وتأمين شامل"
```

### 🛡️ استراتيجيات التخفيف

**تأمين العملات:**
```python
class CurrencyHedge:
    def __init__(self, forward_rates_api):
        self.forward_api = forward_rates_api
    
    def hedge_currency_risk(self, order_amount, from_currency, to_currency, delivery_date):
        """تأمين مخاطر تقلب العملة"""
        
        # جلب السعر الفوري
        current_rate = get_current_rate(from_currency, to_currency)
        
        # جلب السعر الآجل للتسليم المتوقع
        forward_rate = self.get_forward_rate(
            from_currency, to_currency, delivery_date
        )
        
        # حساب المحفظة
        if forward_rate:
            hedged_amount = order_amount * forward_rate
            current_amount = order_amount * current_rate
            potential_loss = abs(hedged_amount - current_amount)
            
            # تكلفة التأمين
            hedge_cost = potential_loss * 0.02  # 2%
            
            return {
                'hedged': True,
                'forward_rate': forward_rate,
                'hedge_cost': hedge_cost,
                'protected_amount': hedged_amount,
                'protection_effectiveness': 0.95  # 95%
            }
        else:
            return {'hedged': False, 'reason': 'غير متوفر'}
```

**تأمين الشحن:**
```python
def purchase_shipping_insurance(shipment_value, destination_country):
    """شراء تأمين شحن"""
    
    insurance_rates = {
        'low_risk': 0.005,    # 0.5%
        'medium_risk': 0.010, # 1%
        'high_risk': 0.015    # 1.5%
    }
    
    risk_level = get_country_risk_level(destination_country)
    insurance_rate = insurance_rates[risk_level]
    premium = shipment_value * insurance_rate
    
    return {
        'premium': premium,
        'coverage': shipment_value,
        'deductible': 50,  # USD
        'risk_level': risk_level,
        'coverage_details': {
            'loss_damage': True,
            'theft': True,
            'natural_disasters': True,
            'war_civil_unrest': False
        }
    }
```

### 📊 مراقبة المخاطر

**لوحة مراقبة المخاطر:**
```python
def generate_risk_dashboard():
    """إنشاء لوحة مراقبة المخاطر"""
    
    with database.cursor() as cur:
        # إحصائيات المخاطر
        cur.execute("""
            SELECT 
                risk_type,
                COUNT(*) as incidents,
                AVG(impact_amount) as avg_impact
            FROM risk_incidents 
            WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
            GROUP BY risk_type
        """)
        
        risk_stats = cur.fetchall()
        
        # تحويل العملات النشطة
        cur.execute("""
            SELECT currency, COUNT(*) as orders, SUM(amount) as total_exposure
            FROM currency_exposures 
            WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
            GROUP BY currency
        """)
        
        currency_exposure = cur.fetchall()
        
        # الشحنات النشطة
        cur.execute("""
            SELECT carrier, COUNT(*) as active_shipments,
                   AVG(estimated_delivery_date - CURRENT_DATE) as avg_delivery_days
            FROM shipments 
            WHERE status IN ('picked_up', 'in_transit')
            GROUP BY carrier
        """)
        
        active_shipments = cur.fetchall()
    
    return {
        'risk_incidents': risk_stats,
        'currency_exposure': currency_exposure,
        'active_shipments': active_shipments,
        'overall_risk_score': calculate_overall_risk_score(),
        'recommendations': get_risk_recommendations()
    }
```

---

## 🔄 معالجة الطلبات الدولية

### 📋 سير العمل

**مراحل معالجة الطلب:**
```yaml
order_processing_flow:
  1_order_placed:
    description: "استلام الطلب من العميل"
    actions:
      - التحقق من صحة البيانات
      - فحص حدود الشحن
      - التحقق من العناوين
      - تقدير التكاليف
    
  2_order_verification:
    description: "التحقق من الطلب"
    actions:
      - تحقق المخزون
      - تحقق طرق الدفع
      - فحص القيود الجغرافية
      - حساب الضرائب والرسوم
    
  3_payment_processing:
    description: "معالجة الدفع"
    actions:
      - تحصيل المبلغ
      - تحويل العملات
      - تطبيق التأمين
      - تسجيل المعاملة
    
  4_order_preparation:
    description: "تحضير الطلب"
    actions:
      - تحضير المنتجات
      - التغليف الدولي
      - إنشاء الوثائق
      - اختيار شركة الشحن
    
  5_shipping:
    description: "الشحن"
    actions:
      - تسليم لشركة الشحن
      - التتبع
      - إشعار العميل
      - مراقبة التسليم
    
  6_delivery_confirmation:
    description: "تأكيد التسليم"
    actions:
      - التحقق من التسليم
      - تسجيل حالة الطلب
      - إرسال استبيان الرضا
      - إغلاق الطلب
```

### 📱 تحديثات العملاء

**نظام الإشعارات:**
```python
def send_international_order_updates(order_id, event_type):
    """إرسال تحديثات الطلب الدولي"""
    
    order = get_order_details(order_id)
    customer_email = order['customer_email']
    customer_phone = order['customer_phone']
    
    messages = {
        'order_confirmed': {
            'email_subject': f'تم تأكيد طلبك #{order_id} - CELIA Fashion',
            'email_template': 'international_order_confirmation.html',
            'sms_template': 'تم تأكيد طلبك #{order_id}. سيتم الشحن خلال 2-3 أيام عمل.'
        },
        'order_shipped': {
            'email_subject': f'تم شحن طلبك #{order_id} - تتبع شحنتك',
            'email_template': 'international_order_shipped.html',
            'sms_template': f'تم شحن طلبك #{order_id}. رقم التتبع: {order["tracking_number"]}',
            'tracking_url': f'https://track.celia-fashion.com/{order["tracking_number"]}'
        },
        'customs_clearance': {
            'email_subject': f'طلبك #{order_id} في التخليص الجمركي',
            'email_template': 'international_customs_clearance.html',
            'sms_template': f'طلبك #{order_id} في التخليص الجمركي. التسليم المتوقع خلال 1-2 يوم.'
        },
        'out_for_delivery': {
            'email_subject': f'طلبك #{order_id} في طريق التوصيل',
            'email_template': 'international_out_for_delivery.html',
            'sms_template': f'طلبك #{order_id} في طريق التوصيل. توقع التسليم اليوم.'
        },
        'delivered': {
            'email_subject': f'تم تسليم طلبك #{order_id} - شكراً لثقتك',
            'email_template': 'international_delivered.html',
            'sms_template': f'تم تسليم طلبك #{order_id}. نأمل أن تنال إعجابك!'
        }
    }
    
    message = messages.get(event_type)
    if message:
        send_email(customer_email, message['email_subject'], message['email_template'], order)
        if customer_phone:
            send_sms(customer_phone, message['sms_template'])
        
        # تحديث حالة الطلب
        update_order_status(order_id, event_type)
```

---

## 📈 التقارير والتحليلات

### 📊 تقرير الطلبات الدولية

**تقرير شهري:**
```sql
-- تقرير الطلبات الدولية الشهري
SELECT 
    DATE_TRUNC('month', order_date) as month,
    shipping_country,
    COUNT(*) as total_orders,
    SUM(total_amount) as total_revenue,
    AVG(total_amount) as avg_order_value,
    COUNT(DISTINCT customer_id) as unique_customers,
    AVG(shipping_days) as avg_shipping_days,
    COUNT(*) FILTER (WHERE status = 'delivered') as delivered_orders,
    COUNT(*) FILTER (WHERE status = 'cancelled') as cancelled_orders
FROM international_orders 
WHERE order_date >= CURRENT_DATE - INTERVAL '12 months'
GROUP BY DATE_TRUNC('month', order_date), shipping_country
ORDER BY month DESC, total_revenue DESC;
```

### 📈 تحليل أداء الشحن

**أداء شركات الشحن:**
```sql
-- تحليل أداء شركات الشحن
SELECT 
    s.carrier,
    COUNT(*) as total_shipments,
    AVG(s.actual_delivery_date - s.expected_delivery_date) as avg_delay_days,
    COUNT(*) FILTER (WHERE s.status = 'delivered') as delivered_shipments,
    COUNT(*) FILTER (WHERE s.delivery_days > 5) as delayed_shipments,
    AVG(s.shipping_cost) as avg_cost,
    COUNT(*) FILTER (WHERE s.insurance_claimed = true) as insurance_claims
FROM shipments s
JOIN international_orders o ON s.order_id = o.id
WHERE s.created_at >= CURRENT_DATE - INTERVAL '90 days'
GROUP BY s.carrier
ORDER BY delivered_shipments DESC;
```

### 💰 تحليل العملات

**تعرض العملات:**
```sql
-- تحليل تعرض العملات
SELECT 
    currency,
    COUNT(*) as orders_count,
    SUM(amount_usd) as total_exposure_usd,
    AVG(exchange_rate_used) as avg_rate,
    STDDEV(exchange_rate_used) as rate_volatility
FROM currency_exposures ce
JOIN international_orders io ON ce.order_id = io.id
WHERE ce.date >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY currency
ORDER BY total_exposure_usd DESC;
```

---

## 📞 الدعم والمساعدة

### 👥 فريق الدعم الدولي

**أعضاء الفريق:**
- **مدير الطلبات الدولية**: ليلى أحمد - +20-XXX-XXX-021
- **منسق الشحن**: عمرو محمد - +20-XXX-XXX-022
- **مختص الجمارك**: سارة علي - +20-XXX-XXX-023
- **مدير مخاطر العملات**: خالد حسن - +20-XXX-XXX-024

### 📞 قنوات الاتصال

**دعم العملاء:**
```
هاتف دولي: +20-2-XXXXXXX
WhatsApp: +20-XXX-XXX-XXX
بريد إلكتروني: international@celia-fashion.com
دردشة مباشرة: https://chat.celia-fashion.com/international
```

**دعم فني:**
```
طوارئ الشحن: +20-XXX-XXX-025
مشاكل الجمارك: +20-XXX-XXX-026
دعم التتبع: +20-XXX-XXX-027
```

### 🔗 الروابط المهمة

**أنظمة المراقبة:**
- تتبع الشحنات: https://shipping.celia-fashion.com
- إدارة العملات: https://currencies.celia-fashion.com
- التقارير الدولية: https://reports.celia-fashion.com/international
- لوحة المخاطر: https://risk-dashboard.celia-fashion.com

---

## 📚 المراجع والملاحق

### 📖 المراجع الإضافية
- [دليل إدارة النظام](1_system_management_guide.md)
- [دليل إدارة المخزون](2_inventory_management_guide.md)
- [دليل نظام المنتجات المخصصة](4_custom_products_guide.md)
- [دليل الصيانة والBackups](5_maintenance_backup_guide.md)
- [دليل استكشاف الأخطاء](6_troubleshooting_guide.md)

### 🏛️ المنظمات والقوانين

**منظمات دولية:**
- منظمة الجمارك العالمية (WCO)
- منظمة التجارة العالمية (WTO)
- مجلس الجمارك الأوروبي

**القوانين المهمة:**
- قانون الجمارك الأمريكي
- اللائحة الجمركية الأوروبية
- قوانين التصدير والاستيراد المصرية

---

*آخر تحديث: 31 أكتوبر 2025*  
*الإصدار: v2.1.0*  
*إعداد: فريق الطلبات الدولية CELIA*