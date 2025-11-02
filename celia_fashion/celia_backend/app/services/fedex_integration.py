"""
تكامل FedEx API - حسابات الشحن والأسعار
يتضمن: حساب أسعار الشحن، إنشاء الشحنات، تتبع الشحنات
"""

import os
import requests
import json
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Tuple
from decimal import Decimal
import logging
from urllib.parse import urljoin

logger = logging.getLogger(__name__)

class FedExIntegration:
    """تكامل مع FedEx API للشحن الدولي"""
    
    def __init__(self):
        # متغيرات البيئة لـ FedEx
        self.client_id = os.getenv('FEDEX_CLIENT_ID')
        self.client_secret = os.getenv('FEDEX_CLIENT_SECRET')
        self.account_number = os.getenv('FEDEX_ACCOUNT_NUMBER')
        self.meter_number = os.getenv('FEDEX_METER_NUMBER')
        
        # URLs
        self.base_url = os.getenv('FEDEX_BASE_URL', 'https://apis-sandbox.fedex.com')
        self.auth_url = f"{self.base_url}/oauth/token"
        self.rate_url = f"{self.base_url}/rate/v1/rates/quotes"
        self.track_url = f"{self.base_url}/track/v1/trackingnumbers"
        self.ship_url = f"{self.base_url}/ship/v1/shipments"
        
        self.access_token = None
        self.token_expiry = None
    
    def is_configured(self) -> bool:
        """التحقق من إعدادات FedEx"""
        required_vars = ['FEDEX_CLIENT_ID', 'FEDEX_CLIENT_SECRET', 
                        'FEDEX_ACCOUNT_NUMBER', 'FEDEX_METER_NUMBER']
        return all(os.getenv(var) for var in required_vars)
    
    def get_access_token(self) -> str:
        """الحصول على access token من FedEx"""
        if not self.is_configured():
            raise ValueError("FedEx API credentials not configured")
        
        # التحقق من صلاحية التوكن الحالي
        if self.access_token and self.token_expiry:
            if datetime.now() < self.token_expiry:
                return self.access_token
        
        try:
            auth_data = {
                'grant_type': 'client_credentials',
                'client_id': self.client_id,
                'client_secret': self.client_secret
            }
            
            response = requests.post(
                self.auth_url,
                data=auth_data,
                headers={'Content-Type': 'application/x-www-form-urlencoded'},
                timeout=30
            )
            
            if response.status_code == 200:
                token_data = response.json()
                self.access_token = token_data['access_token']
                expires_in = token_data.get('expires_in', 3600)
                self.token_expiry = datetime.now() + timedelta(seconds=expires_in - 60)  # 60 ثانية احتياطي
                
                logger.info("تم الحصول على FedEx access token بنجاح")
                return self.access_token
            else:
                logger.error(f"فشل في الحصول على FedEx token: {response.status_code} - {response.text}")
                raise Exception(f"FedEx authentication failed: {response.status_code}")
                
        except Exception as e:
            logger.error(f"خطأ في الحصول على FedEx token: {str(e)}")
            raise
    
    def calculate_rates(self, origin_address: Dict, destination_address: Dict,
                       package_info: Dict, shipment_details: Dict) -> List[Dict]:
        """حساب أسعار الشحن من FedEx"""
        try:
            if not self.is_configured():
                logger.warning("FedEx غير مهيئ، سيتم استخدام التكلفة الافتراضية")
                return self._get_fallback_rates(destination_address, package_info)
            
            token = self.get_access_token()
            
            # إعداد البيانات
            request_data = {
                "accountNumber": {"value": self.account_number},
                "requestedShipment": {
                    "shipper": {"address": origin_address},
                    "recipient": {"address": destination_address},
                    "serviceType": "FEDEX_GROUND",  # يمكن تحسينه حسب المنطقة
                    "packagingType": "YOUR_PACKAGING",
                    "requestedPackageLineItems": [{
                        "weight": {"units": "LB", "value": package_info.get('weight', 1.0)},
                        "dimensions": {
                            "length": package_info.get('length', 10),
                            "width": package_info.get('width', 8),
                            "height": package_info.get('height', 6),
                            "units": "IN"
                        }
                    }],
                    "shipmentDetails": shipment_details
                }
            }
            
            headers = {
                'Authorization': f'Bearer {token}',
                'Content-Type': 'application/json'
            }
            
            response = requests.post(
                self.rate_url,
                json=request_data,
                headers=headers,
                timeout=30
            )
            
            if response.status_code == 200:
                rate_data = response.json()
                return self._parse_rate_response(rate_data)
            else:
                logger.error(f"فشل في حساب أسعار FedEx: {response.status_code} - {response.text}")
                return self._get_fallback_rates(destination_address, package_info)
                
        except Exception as e:
            logger.error(f"خطأ في حساب أسعار FedEx: {str(e)}")
            return self._get_fallback_rates(destination_address, package_info)
    
    def _parse_rate_response(self, rate_data: Dict) -> List[Dict]:
        """تحليل استجابة أسعار FedEx"""
        rates = []
        
        try:
            if 'output' in rate_data and 'rateReplyDetails' in rate_data['output']:
                for rate_detail in rate_data['output']['rateReplyDetails']:
                    if 'ratedShipmentDetails' in rate_detail:
                        for shipment_detail in rate_detail['ratedShipmentDetails']:
                            if 'totalNetCharge' in shipment_detail:
                                amount = shipment_detail['totalNetCharge']['amount']
                                currency = shipment_detail['totalNetCharge']['currency']
                                
                                rate_info = {
                                    'service_type': rate_detail.get('serviceType', 'FEDEX_GROUND'),
                                    'service_name': rate_detail.get('serviceName', 'FedEx Ground'),
                                    'total_cost': float(amount),
                                    'currency': currency,
                                    'delivery_days': self._estimate_delivery_days(rate_detail.get('serviceType')),
                                    'carrier': 'FedEx',
                                    'tracking_available': True
                                }
                                rates.append(rate_info)
            
            # إضافة أسعار إضافية
            if not rates:
                rates = self._get_fallback_rates({}, {})
                
        except Exception as e:
            logger.error(f"خطأ في تحليل استجابة FedEx: {str(e)}")
            rates = self._get_fallback_rates({}, {})
        
        return rates
    
    def _estimate_delivery_days(self, service_type: str) -> Tuple[int, int]:
        """تقدير أيام التوصيل حسب نوع الخدمة"""
        delivery_estimates = {
            'FEDEX_GROUND': (1, 5),
            'FEDEX_EXPRESS_SAVER': (3, 7),
            'FEDEX_2_DAY': (2, 3),
            'FEDEX_STANDARD_OVERNIGHT': (1, 2),
            'PRIORITY_OVERNIGHT': (1, 1)
        }
        return delivery_estimates.get(service_type, (3, 5))
    
    def _get_fallback_rates(self, destination_address: Dict, package_info: Dict) -> List[Dict]:
        """الأسعار الاحتياطية عند فشل FedEx API"""
        weight = package_info.get('weight', 1.0)
        destination_country = destination_address.get('country', 'US')
        
        # أسعار افتراضية بناءً على الوزن والوجهة
        base_rate = 25.0 + (weight * 3.0)  # $25 + $3 لكل pound
        
        # تعديل حسب الوجهة
        if destination_country in ['SA', 'AE', 'QA', 'BH', 'KW', 'OM']:  # دول الخليج
            base_rate *= 1.5
        elif destination_country in ['GB', 'FR', 'DE', 'IT', 'ES', 'NL']:  # أوروبا
            base_rate *= 1.3
        elif destination_country in ['CA', 'MX']:  # أمريكا الشمالية
            base_rate *= 1.1
        
        fallback_rates = [
            {
                'service_type': 'FEDEX_GROUND',
                'service_name': 'FedEx Ground (تقدير)',
                'total_cost': round(base_rate, 2),
                'currency': 'USD',
                'delivery_days': (5, 7),
                'carrier': 'FedEx',
                'tracking_available': True,
                'is_estimate': True  # علامة تشير إلى أن هذا تقدير
            },
            {
                'service_type': 'FEDEX_EXPRESS_SAVER',
                'service_name': 'FedEx Express Saver (تقدير)',
                'total_cost': round(base_rate * 1.8, 2),
                'currency': 'USD',
                'delivery_days': (3, 5),
                'carrier': 'FedEx',
                'tracking_available': True,
                'is_estimate': True
            }
        ]
        
        return fallback_rates
    
    def track_shipment(self, tracking_number: str) -> Optional[Dict]:
        """تتبع شحنة FedEx"""
        try:
            if not self.is_configured():
                return None
                
            token = self.get_access_token()
            
            request_data = {
                "trackingInfo": [{
                    "trackingNumberInfo": {
                        "trackingNumber": tracking_number
                    }
                }],
                "includeDetailedScans": True
            }
            
            headers = {
                'Authorization': f'Bearer {token}',
                'Content-Type': 'application/json'
            }
            
            response = requests.post(
                self.track_url,
                json=request_data,
                headers=headers,
                timeout=30
            )
            
            if response.status_code == 200:
                tracking_data = response.json()
                return self._parse_tracking_response(tracking_data)
            else:
                logger.error(f"فشل في تتبع FedEx: {response.status_code} - {response.text}")
                return None
                
        except Exception as e:
            logger.error(f"خطأ في تتبع FedEx: {str(e)}")
            return None
    
    def _parse_tracking_response(self, tracking_data: Dict) -> Dict:
        """تحليل استجابة تتبع FedEx"""
        try:
            if 'output' in tracking_data and 'completeTrackResults' in tracking_data['output']:
                track_result = tracking_data['output']['completeTrackResults'][0]
                if 'trackResults' in track_result:
                    track_info = track_result['trackResults'][0]
                    
                    events = []
                    if 'scanEvents' in track_info:
                        for event in track_info['scanEvents']:
                            events.append({
                                'date': event.get('date'),
                                'location': event.get('scanLocation', {}),
                                'status': event.get('eventDescription'),
                                'description': event.get('derivedStatusDescription', '')
                            })
                    
                    return {
                        'tracking_number': track_info.get('trackingNumber'),
                        'status': track_info.get('derivedStatus'),
                        'delivery_date': track_info.get('dateAndTimes', [{}])[0].get('dateTime'),
                        'events': events,
                        'carrier': 'FedEx'
                    }
            
        except Exception as e:
            logger.error(f"خطأ في تحليل استجابة تتبع FedEx: {str(e)}")
        
        return {'error': 'Failed to parse tracking information'}
    
    def create_shipment(self, shipment_data: Dict) -> Optional[Dict]:
        """إنشاء شحنة FedEx"""
        try:
            if not self.is_configured():
                logger.warning("FedEx غير مهيئ، لا يمكن إنشاء الشحنة")
                return None
                
            token = self.get_access_token()
            
            # إعداد بيانات الشحنة
            request_data = {
                "accountNumber": {"value": self.account_number},
                "requestedShipment": {
                    "shipper": shipment_data.get('shipper'),
                    "recipients": [shipment_data.get('recipient')],
                    "serviceType": shipment_data.get('service_type', 'FEDEX_GROUND'),
                    "packagingType": "YOUR_PACKAGING",
                    "requestedPackageLineItems": [shipment_data.get('package_details')],
                    "shipmentDetails": shipment_data.get('shipment_details')
                }
            }
            
            headers = {
                'Authorization': f'Bearer {token}',
                'Content-Type': 'application/json'
            }
            
            response = requests.post(
                self.ship_url,
                json=request_data,
                headers=headers,
                timeout=30
            )
            
            if response.status_code == 200:
                ship_data = response.json()
                return self._parse_shipment_response(ship_data)
            else:
                logger.error(f"فشل في إنشاء شحنة FedEx: {response.status_code} - {response.text}")
                return None
                
        except Exception as e:
            logger.error(f"خطأ في إنشاء شحنة FedEx: {str(e)}")
            return None
    
    def _parse_shipment_response(self, ship_data: Dict) -> Dict:
        """تحليل استجابة إنشاء الشحنة"""
        try:
            if 'output' in ship_data and 'transactionShipments' in ship_data['output']:
                transaction = ship_data['output']['transactionShipments'][0]
                if 'masterTrackingNumber' in transaction:
                    return {
                        'tracking_number': transaction['masterTrackingNumber'],
                        'carrier': 'FedEx',
                        'service_type': transaction.get('serviceType'),
                        'label_url': transaction.get('pieceResponses', [{}])[0].get('packageDocuments', [{}])[0].get('url')
                    }
            
        except Exception as e:
            logger.error(f"خطأ في تحليل استجابة إنشاء الشحنة: {str(e)}")
        
        return {'error': 'Failed to parse shipment response'}

# إنشاء instance واحد للاستخدام العام
fedex_integration = FedExIntegration()
