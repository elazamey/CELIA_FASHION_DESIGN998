"""
خدمة الشحن والتتبع - خدمة أعمال لنظام إدارة الشحن
تتضمن: حساب التكلفة، إنشاء الشحنات، تحديث التتبع، تكامل مع شركات الشحن
"""

from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc
from typing import List, Optional, Dict, Any, Tuple
from datetime import datetime, timedelta
import json
import logging
import requests
import uuid

from ..models.shipping import (
    ShippingCarrier, ShippingZone, Shipment, TrackingEvent, ShipmentStatus,
    ShipmentItem, ShippingRate, ShipmentNotification, ShipmentStatus
)
from ..models import Order, OrderItem
from ..schemas.shipping import (
    ShippingCarrierCreate, ShippingCarrierUpdate,
    ShippingZoneCreate, ShippingZoneUpdate,
    ShipmentCreate, ShipmentUpdate, ShipmentStatusUpdate,
    TrackingEventCreate,
    ShippingCalculationRequest, ShippingRateResponse,
    TrackingInfo, BulkTrackingRequest, BulkTrackingResponse,
    AddressInfo, ShipmentItemCreate, ShipmentStatusEnum,
    CustomsCalculationRequest, CustomsCalculationResponse,
    TariffInfoRequest, TariffInfoResponse,
    ImportValidationRequest, ImportValidationResponse,
    ClearanceEstimateRequest, ClearanceEstimateResponse,
    HSCodeCreate, HSCodeUpdate, HSCode,
    CustomsDocumentCreate, CustomsDocumentUpdate, CustomsDocument,
    ShippingIntegrationCreate, ShippingIntegrationUpdate, ShippingIntegration
)
from ..utils.customs_calculator import CustomsCalculator
from ..services.fedex_integration import FedExIntegration, fedex_integration

logger = logging.getLogger(__name__)

class ShippingService:
    """خدمة إدارة الشحن والتتبع"""
    
    def __init__(self, db: Session):
        self.db = db
    
    # ==================== إدارة شركات الشحن ====================
    
    def create_carrier(self, carrier_data: ShippingCarrierCreate) -> ShippingCarrier:
        """إنشاء شركة شحن جديدة"""
        try:
            # التحقق من عدم تكرار الكود
            existing = self.db.query(ShippingCarrier).filter(
                ShippingCarrier.code == carrier_data.code
            ).first()
            
            if existing:
                raise ValueError(f"شركة شحن برمز {carrier_data.code} موجودة بالفعل")
            
            # إنشاء الشركة
            db_carrier = ShippingCarrier(**carrier_data.dict())
            self.db.add(db_carrier)
            self.db.commit()
            self.db.refresh(db_carrier)
            
            logger.info(f"تم إنشاء شركة شحن جديدة: {db_carrier.name}")
            return db_carrier
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في إنشاء شركة شحن: {str(e)}")
            raise
    
    def get_carriers(self, active_only: bool = True) -> List[ShippingCarrier]:
        """الحصول على قائمة شركات الشحن"""
        query = self.db.query(ShippingCarrier)
        
        if active_only:
            query = query.filter(ShippingCarrier.is_active == True)
            
        return query.order_by(ShippingCarrier.priority.desc(), ShippingCarrier.name).all()
    
    def get_carrier(self, carrier_id: int) -> Optional[ShippingCarrier]:
        """الحصول على شركة شحن بالمعرف"""
        return self.db.query(ShippingCarrier).filter(
            ShippingCarrier.id == carrier_id
        ).first()
    
    def update_carrier(self, carrier_id: int, carrier_data: ShippingCarrierUpdate) -> ShippingCarrier:
        """تحديث بيانات شركة شحن"""
        try:
            db_carrier = self.get_carrier(carrier_id)
            if not db_carrier:
                raise ValueError("شركة الشحن غير موجودة")
            
            # التحقق من الكود عند التحديث
            if carrier_data.code and carrier_data.code != db_carrier.code:
                existing = self.db.query(ShippingCarrier).filter(
                    and_(
                        ShippingCarrier.code == carrier_data.code,
                        ShippingCarrier.id != carrier_id
                    )
                ).first()
                
                if existing:
                    raise ValueError(f"شركة شحن برمز {carrier_data.code} موجودة بالفعل")
            
            # تحديث البيانات
            update_data = carrier_data.dict(exclude_unset=True)
            for field, value in update_data.items():
                setattr(db_carrier, field, value)
            
            self.db.commit()
            self.db.refresh(db_carrier)
            
            logger.info(f"تم تحديث شركة الشحن: {db_carrier.name}")
            return db_carrier
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في تحديث شركة الشحن: {str(e)}")
            raise
    
    def delete_carrier(self, carrier_id: int) -> bool:
        """حذف شركة شحن"""
        try:
            db_carrier = self.get_carrier(carrier_id)
            if not db_carrier:
                return False
            
            # التحقق من عدم وجود شحنات مرتبطة
            shipments_count = self.db.query(Shipment).filter(
                Shipment.carrier_id == carrier_id
            ).count()
            
            if shipments_count > 0:
                raise ValueError("لا يمكن حذف شركة شحن مرتبطة بشحنات موجودة")
            
            self.db.delete(db_carrier)
            self.db.commit()
            
            logger.info(f"تم حذف شركة الشحن: {db_carrier.name}")
            return True
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في حذف شركة الشحن: {str(e)}")
            raise
    
    # ==================== إدارة مناطق الشحن ====================
    
    def create_zone(self, zone_data: ShippingZoneCreate) -> ShippingZone:
        """إنشاء منطقة شحن جديدة"""
        try:
            # التحقق من وجود شركة الشحن
            carrier = self.get_carrier(zone_data.carrier_id)
            if not carrier:
                raise ValueError("شركة الشحن غير موجودة")
            
            db_zone = ShippingZone(**zone_data.dict())
            self.db.add(db_zone)
            self.db.commit()
            self.db.refresh(db_zone)
            
            logger.info(f"تم إنشاء منطقة شحن جديدة: {db_zone.name}")
            return db_zone
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في إنشاء منطقة شحن: {str(e)}")
            raise
    
    def get_zones(self, carrier_id: Optional[int] = None, active_only: bool = True) -> List[ShippingZone]:
        """الحصول على مناطق الشحن"""
        query = self.db.query(ShippingZone)
        
        if carrier_id:
            query = query.filter(ShippingZone.carrier_id == carrier_id)
            
        if active_only:
            query = query.filter(ShippingZone.is_active == True)
            
        return query.order_by(ShippingZone.name).all()
    
    def find_zone_for_location(self, country: str, state: str = None, city: str = None, 
                              postal_code: str = None, carrier_id: Optional[int] = None) -> Optional[ShippingZone]:
        """البحث عن منطقة الشحن للموقع"""
        query = self.db.query(ShippingZone).filter(
            ShippingZone.is_active == True
        )
        
        if carrier_id:
            query = query.filter(ShippingZone.carrier_id == carrier_id)
        
        zones = query.all()
        
        for zone in zones:
            # تحقق من الدولة
            if country not in zone.countries:
                continue
            
            # تحقق من الولاية إذا كانت محددة
            if state and zone.states and state not in zone.states:
                continue
            
            # تحقق من المدينة إذا كانت محددة
            if city and zone.cities and city not in zone.cities:
                continue
            
            # تحقق من الرمز البريدي إذا كان محدد
            if postal_code and zone.postal_codes and postal_code not in zone.postal_codes:
                continue
            
            return zone
        
        return None
    
    # ==================== حساب أسعار الشحن ====================
    
    def calculate_shipping_rates(self, request: ShippingCalculationRequest) -> List[ShippingRateResponse]:
        """حساب أسعار الشحن للموقع المحدد مع دعم FedEx API"""
        try:
            rates = []
            
            # إعداد عناوين الموقع
            origin_address = self._format_address(request.from_location)
            destination_address = self._format_address(request.to_location)
            
            # الحصول على الشركات النشطة
            carriers = self.get_carriers(active_only=True)
            
            for carrier in carriers:
                try:
                    # البحث عن المنطقة المناسبة
                    zone = self.find_zone_for_location(
                        request.to_location.country,
                        request.to_location.state,
                        request.to_location.city,
                        request.to_location.postal_code,
                        carrier.id
                    )
                    
                    if not zone:
                        logger.warning(f"لا توجد منطقة شحن لـ {carrier.name} في {request.to_location.country}")
                        continue
                    
                    # معالجة خاصة لـ FedEx
                    if carrier.code == "FEDEX" and fedex_integration.is_configured():
                        fedex_rates = self._calculate_fedex_rates(
                            carrier, origin_address, destination_address, request, zone
                        )
                        rates.extend(fedex_rates)
                    else:
                        # طريقة الحساب العادية للمناطق
                        regular_rate = self._calculate_regular_rate(carrier, zone, request)
                        if regular_rate:
                            rates.append(regular_rate)
                            
                except Exception as carrier_error:
                    logger.error(f"خطأ في حساب أسعار {carrier.name}: {str(carrier_error)}")
                    # إضافة سعر احتياطي
                    fallback_rate = self._create_fallback_rate(carrier, zone, request)
                    if fallback_rate:
                        rates.append(fallback_rate)
                    continue
            
            # ترتيب النتائج حسب السعر
            rates.sort(key=lambda x: x.total_price)
            
            # التأكد من وجود نتائج
            if not rates:
                logger.warning("لم يتم العثور على أسعار شحن، سيتم إنشاء أسعار احتياطية")
                rates = self._create_default_rates(request)
            
            return rates
            
        except Exception as e:
            logger.error(f"خطأ في حساب أسعار الشحن: {str(e)}")
            # إنشاء أسعار احتياطية في حالة الخطأ
            return self._create_default_rates(request)
    
    def _format_address(self, address: AddressInfo) -> Dict:
        """تنسيق العنوان لـ FedEx API"""
        return {
            "streetLines": [address.street_address],
            "city": address.city,
            "stateOrProvinceCode": address.state or "",
            "postalCode": address.postal_code or "",
            "countryCode": address.country
        }
    
    def _calculate_fedex_rates(self, carrier, origin_address: Dict, destination_address: Dict, 
                              request, zone) -> List[ShippingRateResponse]:
        """حساب أسعار FedEx باستخدام API"""
        try:
            package_info = {
                'weight': request.weight,
                'length': getattr(request, 'length', 10),
                'width': getattr(request, 'width', 8),
                'height': getattr(request, 'height', 6)
            }
            
            shipment_details = {
                'total_value': getattr(request, 'declared_value', 0),
                'currency': 'USD'
            }
            
            # الحصول على أسعار FedEx
            fedex_rates_data = fedex_integration.calculate_rates(
                origin_address, destination_address, package_info, shipment_details
            )
            
            rates = []
            for fedex_rate in fedex_rates_data:
                rate_response = ShippingRateResponse(
                    carrier_id=carrier.id,
                    carrier_name=carrier.name,
                    carrier_code=carrier.code,
                    service_type=fedex_rate.get('service_type', 'FEDEX_GROUND'),
                    service_name=fedex_rate.get('service_name', 'FedEx Ground'),
                    base_price=0,  # FedEx يعطي السعر الإجمالي مباشرة
                    price_per_kg=0,
                    total_price=fedex_rate.get('total_cost', 0),
                    currency=fedex_rate.get('currency', 'USD'),
                    estimated_days_min=fedex_rate.get('delivery_days', [3, 5])[0],
                    estimated_days_max=fedex_rate.get('delivery_days', [3, 5])[1],
                    tracking_available=fedex_rate.get('tracking_available', True)
                )
                
                # إضافة معلومات إضافية
                if fedex_rate.get('is_estimate', False):
                    rate_response.service_name += " (تقدير)"
                
                rates.append(rate_response)
            
            logger.info(f"تم الحصول على {len(rates)} أسعار من FedEx")
            return rates
            
        except Exception as e:
            logger.error(f"خطأ في حساب أسعار FedEx: {str(e)}")
            # إنشاء سعر احتياطي لـ FedEx
            return [self._create_fallback_rate(carrier, zone, request)]
    
    def _calculate_regular_rate(self, carrier, zone, request) -> Optional[ShippingRateResponse]:
        """حساب السعر العادي للمنطقة"""
        try:
            base_price = zone.base_price
            weight_price = request.weight * zone.price_per_kg
            total_price = base_price + weight_price
            
            # التحقق من الشحن المجاني
            if zone.free_shipping_threshold and total_price >= zone.free_shipping_threshold:
                total_price = 0
            
            return ShippingRateResponse(
                carrier_id=carrier.id,
                carrier_name=carrier.name,
                carrier_code=carrier.code,
                service_type="standard",
                service_name=f"{carrier.name} قياسي",
                base_price=base_price,
                price_per_kg=zone.price_per_kg,
                total_price=total_price,
                currency=zone.currency or "USD",
                estimated_days_min=zone.estimated_days_min,
                estimated_days_max=zone.estimated_days_max,
                tracking_available=carrier.supports_tracking
            )
        except Exception as e:
            logger.error(f"خطأ في حساب السعر العادي لـ {carrier.name}: {str(e)}")
            return None
    
    def _create_fallback_rate(self, carrier, zone, request) -> Optional[ShippingRateResponse]:
        """إنشاء سعر احتياطي عند الفشل"""
        try:
            # أسعار افتراضية بناءً على متوسط السوق
            estimated_base = 25.0 if carrier.code == "FEDEX" else 20.0
            estimated_per_kg = 3.0 if carrier.code == "FEDEX" else 2.5
            
            total_price = estimated_base + (request.weight * estimated_per_kg)
            
            return ShippingRateResponse(
                carrier_id=carrier.id,
                carrier_name=carrier.name,
                carrier_code=carrier.code,
                service_type="standard",
                service_name=f"{carrier.name} (تقدير)",
                base_price=estimated_base,
                price_per_kg=estimated_per_kg,
                total_price=round(total_price, 2),
                currency="USD",
                estimated_days_min=5,
                estimated_days_max=10,
                tracking_available=carrier.supports_tracking
            )
        except Exception as e:
            logger.error(f"خطأ في إنشاء سعر احتياطي لـ {carrier.name}: {str(e)}")
            return None
    
    def _create_default_rates(self, request) -> List[ShippingRateResponse]:
        """إنشاء أسعار افتراضية عامة"""
        default_rates = [
            ShippingRateResponse(
                carrier_id=1,
                carrier_name="DHL Express",
                carrier_code="DHL",
                service_type="express",
                service_name="DHL Express (افتراضي)",
                base_price=30.0,
                price_per_kg=4.0,
                total_price=round(30.0 + (request.weight * 4.0), 2),
                currency="USD",
                estimated_days_min=3,
                estimated_days_max=5,
                tracking_available=True
            ),
            ShippingRateResponse(
                carrier_id=2,
                carrier_name="UPS Ground",
                carrier_code="UPS",
                service_type="ground",
                service_name="UPS Ground (افتراضي)",
                base_price=20.0,
                price_per_kg=3.0,
                total_price=round(20.0 + (request.weight * 3.0), 2),
                currency="USD",
                estimated_days_min=5,
                estimated_days_max=7,
                tracking_available=True
            ),
            ShippingRateResponse(
                carrier_id=3,
                carrier_name="FedEx",
                carrier_code="FEDEX",
                service_type="ground",
                service_name="FedEx (افتراضي)",
                base_price=25.0,
                price_per_kg=3.5,
                total_price=round(25.0 + (request.weight * 3.5), 2),
                currency="USD",
                estimated_days_min=4,
                estimated_days_max=6,
                tracking_available=True
            )
        ]
        
        return default_rates
    
    # ==================== إدارة الشحنات ====================
    
    def create_shipment(self, order_id: int, carrier_id: int, 
                       sender_info: AddressInfo, recipient_info: AddressInfo,
                       items: List[ShipmentItemCreate], 
                       notes: Optional[str] = None) -> Shipment:
        """إنشاء شحنة جديدة من طلب"""
        try:
            # التحقق من الطلب
            order = self.db.query(Order).filter(Order.id == order_id).first()
            if not order:
                raise ValueError("الطلب غير موجود")
            
            # التحقق من شركة الشحن
            carrier = self.get_carrier(carrier_id)
            if not carrier:
                raise ValueError("شركة الشحن غير موجودة")
            
            # العثور على المنطقة المناسبة
            zone = self.find_zone_for_location(
                recipient_info.country,
                recipient_info.state,
                recipient_info.city,
                recipient_info.postal_code,
                carrier_id
            )
            
            if not zone:
                raise ValueError("لا توجد منطقة شحن للموقع المحدد")
            
            # حساب الوزن الإجمالي
            total_weight = sum(item.weight or 0 for item in items)
            
            # حساب التكلفة
            shipping_cost = zone.base_price + (total_weight * zone.price_per_kg)
            
            # إنشاء رقم التتبع
            tracking_number = self._generate_tracking_number(carrier.code)
            
            # إنشاء الشحنة
            shipment = Shipment(
                order_id=order_id,
                order_number=order.order_number,
                carrier_id=carrier_id,
                zone_id=zone.id,
                tracking_number=tracking_number,
                # معلومات المرسل
                sender_name=sender_info.name,
                sender_company=sender_info.company,
                sender_address=sender_info.address,
                sender_city=sender_info.city,
                sender_state=sender_info.state,
                sender_postal_code=sender_info.postal_code,
                sender_country=sender_info.country,
                sender_phone=sender_info.phone,
                sender_email=sender_info.email,
                # معلومات المستلم
                recipient_name=recipient_info.name,
                recipient_company=recipient_info.company,
                recipient_address=recipient_info.address,
                recipient_city=recipient_info.city,
                recipient_state=recipient_info.state,
                recipient_postal_code=recipient_info.postal_code,
                recipient_country=recipient_info.country,
                recipient_phone=recipient_info.phone,
                recipient_email=recipient_info.email,
                # تفاصيل الشحنة
                total_weight=total_weight,
                package_count=1,
                shipping_cost=shipping_cost,
                currency=zone.currency or "USD",
                # التواريخ المتوقعة
                estimated_delivery=datetime.now() + timedelta(days=zone.estimated_days_max),
                notes=notes
            )
            
            self.db.add(shipment)
            self.db.commit()
            self.db.refresh(shipment)
            
            # إضافة عناصر الشحنة
            for item_data in items:
                shipment_item = ShipmentItem(
                    shipment_id=shipment.id,
                    **item_data.dict()
                )
                self.db.add(shipment_item)
            
            # إنشاء حدث تتبع أولي
            self.add_tracking_event(shipment.id, ShipmentStatus.CREATED, 
                                  "تم إنشاء الشحنة", "تم إنشاء الشحنة بنجاح")
            
            self.db.commit()
            self.db.refresh(shipment)
            
            logger.info(f"تم إنشاء شحنة جديدة: {tracking_number}")
            return shipment
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في إنشاء الشحنة: {str(e)}")
            raise
    
    def get_shipments(self, order_id: Optional[int] = None, 
                     status: Optional[ShipmentStatus] = None,
                     carrier_id: Optional[int] = None,
                     limit: int = 100, offset: int = 0) -> List[Shipment]:
        """الحصول على قائمة الشحنات"""
        query = self.db.query(Shipment)
        
        if order_id:
            query = query.filter(Shipment.order_id == order_id)
            
        if status:
            query = query.filter(Shipment.status == status)
            
        if carrier_id:
            query = query.filter(Shipment.carrier_id == carrier_id)
        
        return query.order_by(desc(Shipment.created_at)).limit(limit).offset(offset).all()
    
    def get_shipment(self, shipment_id: int) -> Optional[Shipment]:
        """الحصول على شحنة بالمعرف"""
        return self.db.query(Shipment).filter(Shipment.id == shipment_id).first()
    
    def get_shipment_by_tracking(self, tracking_number: str) -> Optional[Shipment]:
        """البحث عن شحنة برقم التتبع"""
        return self.db.query(Shipment).filter(
            Shipment.tracking_number == tracking_number
        ).first()
    
    def update_shipment_status(self, shipment_id: int, status_update: ShipmentStatusUpdate) -> Shipment:
        """تحديث حالة الشحنة"""
        try:
            shipment = self.get_shipment(shipment_id)
            if not shipment:
                raise ValueError("الشحنة غير موجودة")
            
            # تحديث الحالة
            old_status = shipment.status
            shipment.status = status_update.status
            
            # تحديث التواريخ حسب الحالة
            if status_update.status == ShipmentStatus.DELIVERED:
                shipment.actual_delivery = datetime.now()
            elif status_update.status == ShipmentStatus.PICKED_UP:
                shipment.shipped_at = datetime.now()
            
            if status_update.notes:
                if shipment.notes:
                    shipment.notes += f"\n{datetime.now()}: {status_update.notes}"
                else:
                    shipment.notes = f"{datetime.now()}: {status_update.notes}"
            
            # إنشاء حدث تتبع
            status_message_map = {
                ShipmentStatus.CREATED: "تم إنشاء الشحنة",
                ShipmentStatus.PICKED_UP: "تم استلام الشحنة من المرسل",
                ShipmentStatus.IN_TRANSIT: "الشحنة في النقل",
                ShipmentStatus.OUT_FOR_DELIVERY: "الشحنة في طريق التوصيل",
                ShipmentStatus.DELIVERED: "تم توصيل الشحنة",
                ShipmentStatus.FAILED: "فشل توصيل الشحنة",
                ShipmentStatus.RETURNED: "تم إرجاع الشحنة",
                ShipmentStatus.CANCELLED: "تم إلغاء الشحنة"
            }
            
            message = status_update.status.value
            if status_update.status in status_message_map:
                message = status_message_map[status_update.status]
            
            self.add_tracking_event(shipment.id, status_update.status, message, status_update.notes)
            
            # تحديث حالة الطلب إذا تم التوصيل
            if (old_status != ShipmentStatus.DELIVERED and 
                status_update.status == ShipmentStatus.DELIVERED):
                order = shipment.order
                order.status = "delivered"
                order.delivered_at = datetime.now()
            
            self.db.commit()
            self.db.refresh(shipment)
            
            logger.info(f"تم تحديث حالة الشحنة {shipment.tracking_number} إلى {status_update.status.value}")
            return shipment
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في تحديث حالة الشحنة: {str(e)}")
            raise
    
    # ==================== إدارة التتبع ====================
    
    def add_tracking_event(self, shipment_id: int, status: ShipmentStatus, 
                          status_message: str, description: str = None,
                          location_name: str = None, city: str = None,
                          state: str = None, country: str = None,
                          latitude: float = None, longitude: float = None,
                          source: str = "system") -> TrackingEvent:
        """إضافة حدث تتبع جديد"""
        try:
            event = TrackingEvent(
                shipment_id=shipment_id,
                status=status,
                status_message=status_message,
                description=description,
                location_name=location_name,
                city=city,
                state=state,
                country=country,
                latitude=latitude,
                longitude=longitude,
                event_datetime=datetime.now(),
                source=source
            )
            
            self.db.add(event)
            self.db.commit()
            self.db.refresh(event)
            
            return event
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في إضافة حدث تتبع: {str(e)}")
            raise
    
    def get_tracking_events(self, shipment_id: int) -> List[TrackingEvent]:
        """الحصول على أحداث تتبع الشحنة"""
        return self.db.query(TrackingEvent).filter(
            TrackingEvent.shipment_id == shipment_id
        ).order_by(TrackingEvent.event_datetime.desc()).all()
    
    def get_tracking_info_for_customer(self, tracking_number: str) -> Optional[TrackingInfo]:
        """الحصول على معلومات التتبع للعميل"""
        shipment = self.get_shipment_by_tracking(tracking_number)
        if not shipment:
            return None
        
        # الحصول على أحدث الأحداث العامة فقط
        events = self.db.query(TrackingEvent).filter(
            and_(
                TrackingEvent.shipment_id == shipment.id,
                TrackingEvent.is_public == True
            )
        ).order_by(TrackingEvent.event_datetime.desc()).all()
        
        # أحدث رسالة حالة
        latest_status = "تم إنشاء الشحنة"
        if events:
            latest_status = events[0].status_message or events[0].status.value
        
        return TrackingInfo(
            tracking_number=shipment.tracking_number,
            status=shipment.status,
            status_message=latest_status,
            estimated_delivery=shipment.estimated_delivery,
            actual_delivery=shipment.actual_delivery,
            carrier=shipment.carrier,
            events=events
        )
    
    def bulk_tracking_lookup(self, request: BulkTrackingRequest) -> BulkTrackingResponse:
        """البحث عن تتبع متعدد الشحنات"""
        results = []
        not_found = []
        
        for tracking_number in request.tracking_numbers:
            tracking_info = self.get_tracking_info_for_customer(tracking_number)
            if tracking_info:
                results.append(tracking_info)
            else:
                not_found.append(tracking_number)
        
        return BulkTrackingResponse(results=results, not_found=not_found)
    
    # ==================== دوال مساعدة ====================
    
    def _generate_tracking_number(self, carrier_code: str) -> str:
        """إنشاء رقم تتبع فريد"""
        timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        random_suffix = str(uuid.uuid4().int)[:6]
        return f"{carrier_code.upper()}{timestamp}{random_suffix}"
    
    def sync_carrier_tracking(self, shipment_id: int) -> bool:
        """مزامنة التتبع مع شركة الشحن"""
        try:
            shipment = self.get_shipment(shipment_id)
            if not shipment or not shipment.carrier.supports_tracking:
                return False
            
            # هنا يمكن إضافة تكامل مع APIs شركات الشحن المختلفة
            # مثال: DHL, FedEx, UPS, إلخ
            
            # هذه مجرد مثال - يحتاج تنفيذ فعلي حسب كل شركة شحن
            logger.info(f"مزامنة التتبع للشحنة {shipment.tracking_number} مع {shipment.carrier.name}")
            
            # تحديث الأحداث من API شركة الشحن
            # هذا الجزء يحتاج تطوير حسب APIs كل شركة
            
            return True
            
        except Exception as e:
            logger.error(f"خطأ في مزامنة التتبع: {str(e)}")
            return False
    
    def generate_shipping_label(self, shipment_id: int) -> Optional[Dict[str, Any]]:
        """إنشاء ملصق الشحن"""
        try:
            shipment = self.get_shipment(shipment_id)
            if not shipment:
                return None
            
            # إنشاء بيانات الملصق
            label_data = {
                "tracking_number": shipment.tracking_number,
                "carrier": {
                    "name": shipment.carrier.name,
                    "code": shipment.carrier.code
                },
                "sender": {
                    "name": shipment.sender_name,
                    "company": shipment.sender_company,
                    "address": f"{shipment.sender_address}, {shipment.sender_city}, {shipment.sender_state} {shipment.sender_postal_code}, {shipment.sender_country}",
                    "phone": shipment.sender_phone
                },
                "recipient": {
                    "name": shipment.recipient_name,
                    "company": shipment.recipient_company,
                    "address": f"{shipment.recipient_address}, {shipment.recipient_city}, {shipment.recipient_state} {shipment.recipient_postal_code}, {shipment.recipient_country}",
                    "phone": shipment.recipient_phone
                },
                "package": {
                    "weight": shipment.total_weight,
                    "weight_unit": "kg",
                    "dimensions": shipment.total_dimensions,
                    "package_count": shipment.package_count
                },
                "service": {
                    "service_type": "standard",
                    "signature_required": shipment.signature_required
                },
                "generated_at": datetime.now().isoformat()
            }
            
            return label_data
            
        except Exception as e:
            logger.error(f"خطأ في إنشاء ملصق الشحن: {str(e)}")
            return None
    
    def get_shipment_analytics(self, days: int = 30) -> Dict[str, Any]:
        """إحصائيات الشحن"""
        try:
            start_date = datetime.now() - timedelta(days=days)
            
            # إحصائيات عامة
            total_shipments = self.db.query(Shipment).filter(
                Shipment.created_at >= start_date
            ).count()
            
            # الشحنات حسب الحالة
            status_counts = {}
            for status in ShipmentStatus:
                count = self.db.query(Shipment).filter(
                    and_(
                        Shipment.status == status,
                        Shipment.created_at >= start_date
                    )
                ).count()
                status_counts[status.value] = count
            
            # متوسط وقت التوصيل
            delivered_shipments = self.db.query(Shipment).filter(
                and_(
                    Shipment.status == ShipmentStatus.DELIVERED,
                    Shipment.created_at >= start_date
                )
            ).all()
            
            avg_delivery_time = 0
            if delivered_shipments:
                total_days = 0
                for shipment in delivered_shipments:
                    if shipment.actual_delivery:
                        days_diff = (shipment.actual_delivery - shipment.created_at).days
                        total_days += days_diff
                avg_delivery_time = total_days / len(delivered_shipments)
            
            # أفضل شركات الشحن
            carrier_stats = self.db.query(
                Shipment.carrier_id,
                ShippingCarrier.name,
                func.count(Shipment.id).label('shipment_count')
            ).join(
                ShippingCarrier, Shipment.carrier_id == ShippingCarrier.id
            ).filter(
                Shipment.created_at >= start_date
            ).group_by(
                Shipment.carrier_id, ShippingCarrier.name
            ).order_by(
                func.count(Shipment.id).desc()
            ).limit(5).all()
            
            return {
                "period_days": days,
                "total_shipments": total_shipments,
                "status_distribution": status_counts,
                "average_delivery_time_days": round(avg_delivery_time, 2),
                "top_carriers": [
                    {"name": stat.name, "count": stat.shipment_count}
                    for stat in carrier_stats
                ]
            }
            
        except Exception as e:
            logger.error(f"خطأ في الحصول على إحصائيات الشحن: {str(e)}")
            return {}
    
    # ==================== إدارة الجمارك ====================
    
    def calculate_customs_taxes(self, request: CustomsCalculationRequest) -> CustomsCalculationResponse:
        """حساب الرسوم الجمركية والضرائب"""
        try:
            calculator = CustomsCalculator(self.db)
            
            # تحويل البيانات للصيغة المطلوبة
            items_data = []
            for item in request.items:
                items_data.append({
                    "product_name": item.product_name,
                    "category": item.category,
                    "value": item.value,
                    "quantity": item.quantity,
                    "weight": item.weight,
                    "keywords": item.keywords or []
                })
            
            # حساب الضرائب والرسوم
            calculation_result = calculator.calculate_total_taxes(
                items_data, 
                request.destination_country
            )
            
            return CustomsCalculationResponse(**calculation_result)
            
        except Exception as e:
            logger.error(f"خطأ في حساب الرسوم الجمركية: {str(e)}")
            raise
    
    def get_tariff_info(self, request: TariffInfoRequest) -> Optional[TariffInfoResponse]:
        """الحصول على معلومات التعريفة الجمركية"""
        try:
            calculator = CustomsCalculator(self.db)
            tariff_info = calculator.get_tariff_info(request.hs_code)
            
            if not tariff_info:
                return None
            
            return TariffInfoResponse(**tariff_info)
            
        except Exception as e:
            logger.error(f"خطأ في الحصول على معلومات التعريفة: {str(e)}")
            return None
    
    def validate_import_requirements(self, request: ImportValidationRequest) -> ImportValidationResponse:
        """التحقق من متطلبات الاستيراد"""
        try:
            calculator = CustomsCalculator(self.db)
            
            # تحويل البيانات
            items_data = []
            for item in request.items:
                items_data.append({
                    "product_name": item.product_name,
                    "category": item.category,
                    "keywords": item.keywords or []
                })
            
            # التحقق من المتطلبات
            validation_result = calculator.validate_import_requirements(
                items_data, 
                request.destination_country
            )
            
            return ImportValidationResponse(**validation_result)
            
        except Exception as e:
            logger.error(f"خطأ في التحقق من متطلبات الاستيراد: {str(e)}")
            return ImportValidationResponse(
                is_valid=False,
                violations=[str(e)],
                warnings=[],
                required_documents=[],
                can_import=False
            )
    
    def estimate_clearance_time(self, request: ClearanceEstimateRequest) -> ClearanceEstimateResponse:
        """تقدير وقت التخليص الجمركي"""
        try:
            calculator = CustomsCalculator(self.db)
            estimate = calculator.estimate_clearance_time(
                request.country,
                request.total_value,
                request.items_count
            )
            
            return ClearanceEstimateResponse(**estimate)
            
        except Exception as e:
            logger.error(f"خطأ في تقدير وقت التخليص: {str(e)}")
            return ClearanceEstimateResponse(
                estimated_days_min=3,
                estimated_days_max=7,
                rush_processing_days=1
            )
    
    # ==================== إدارة أكواد HS ====================
    
    def create_hs_code(self, hs_data: HSCodeCreate) -> HSCode:
        """إنشاء رمز HS جديد"""
        try:
            # التحقق من عدم التكرار
            existing = self.db.query(HSCodes).filter(
                HSCodes.hs_code == hs_data.hs_code
            ).first()
            
            if existing:
                raise ValueError(f"رمز HS {hs_data.hs_code} موجود بالفعل")
            
            db_hs_code = HSCodes(**hs_data.dict())
            self.db.add(db_hs_code)
            self.db.commit()
            self.db.refresh(db_hs_code)
            
            logger.info(f"تم إنشاء رمز HS جديد: {db_hs_code.hs_code}")
            return db_hs_code
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في إنشاء رمز HS: {str(e)}")
            raise
    
    def search_hs_codes(self, search_term: str = None, category: str = None, 
                       limit: int = 50) -> List[HSCode]:
        """البحث في أكواد HS"""
        try:
            query = self.db.query(HSCodes).filter(HSCodes.is_active == True)
            
            if search_term:
                query = query.filter(
                    HSCodes.name_ar.ilike(f"%{search_term}%") |
                    HSCodes.name_en.ilike(f"%{search_term}%") |
                    HSCodes.hs_code.ilike(f"%{search_term}%")
                )
            
            if category:
                query = query.filter(HSCodes.category.ilike(f"%{category}%"))
            
            return query.order_by(HSCodes.hs_code).limit(limit).all()
            
        except Exception as e:
            logger.error(f"خطأ في البحث عن أكواد HS: {str(e)}")
            return []
    
    # ==================== إدارة الوثائق الجمركية ====================
    
    def create_customs_document(self, shipment_id: int, doc_data: CustomsDocumentCreate) -> CustomsDocument:
        """إنشاء وثيقة جمركية جديدة"""
        try:
            # التحقق من وجود الشحنة
            shipment = self.get_shipment(shipment_id)
            if not shipment:
                raise ValueError("الشحنة غير موجودة")
            
            # إضافة معلومات إضافية
            doc_data_dict = doc_data.dict()
            doc_data_dict['upload_date'] = datetime.now()
            
            db_doc = CustomsDocument(
                shipment_id=shipment_id,
                **doc_data_dict
            )
            
            self.db.add(db_doc)
            self.db.commit()
            self.db.refresh(db_doc)
            
            logger.info(f"تم إنشاء وثيقة جمركية جديدة: {db_doc.document_name}")
            return db_doc
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في إنشاء الوثيقة الجمركية: {str(e)}")
            raise
    
    def get_customs_documents(self, shipment_id: int) -> List[CustomsDocument]:
        """الحصول على وثائق الشحن"""
        return self.db.query(CustomsDocument).filter(
            CustomsDocument.shipment_id == shipment_id
        ).order_by(CustomsDocument.created_at.desc()).all()
    
    def update_customs_document(self, doc_id: int, doc_data: CustomsDocumentUpdate) -> CustomsDocument:
        """تحديث وثيقة جمركية"""
        try:
            db_doc = self.db.query(CustomsDocument).filter(
                CustomsDocument.id == doc_id
            ).first()
            
            if not db_doc:
                raise ValueError("الوثيقة غير موجودة")
            
            # تحديث البيانات
            update_data = doc_data.dict(exclude_unset=True)
            
            # تحديث تاريخ الموافقة إذا تم تغيير الحالة
            if 'status' in update_data and update_data['status'] == 'approved':
                update_data['approval_date'] = datetime.now()
            
            for field, value in update_data.items():
                setattr(db_doc, field, value)
            
            self.db.commit()
            self.db.refresh(db_doc)
            
            logger.info(f"تم تحديث الوثيقة الجمركية: {db_doc.document_name}")
            return db_doc
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في تحديث الوثيقة الجمركية: {str(e)}")
            raise
    
    # ==================== إدارة تكاملات شركات الشحن ====================
    
    def create_shipping_integration(self, carrier_id: int, integration_data: ShippingIntegrationCreate) -> ShippingIntegration:
        """إنشاء تكامل مع شركة شحن"""
        try:
            # التحقق من وجود شركة الشحن
            carrier = self.get_carrier(carrier_id)
            if not carrier:
                raise ValueError("شركة الشحن غير موجودة")
            
            db_integration = ShippingIntegration(
                carrier_id=carrier_id,
                **integration_data.dict()
            )
            
            self.db.add(db_integration)
            self.db.commit()
            self.db.refresh(db_integration)
            
            logger.info(f"تم إنشاء تكامل مع شركة الشحن: {carrier.name}")
            return db_integration
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في إنشاء التكامل: {str(e)}")
            raise
    
    def get_carrier_integrations(self, carrier_id: int) -> List[ShippingIntegration]:
        """الحصول على تكاملات شركة الشحن"""
        return self.db.query(ShippingIntegration).filter(
            ShippingIntegration.carrier_id == carrier_id
        ).all()
    
    def sync_carrier_tracking_external(self, carrier_id: int, tracking_number: str) -> Dict[str, Any]:
        """مزامنة التتبع مع شركة شحن خارجية"""
        try:
            # الحصول على التكامل النشط
            integration = self.db.query(ShippingIntegration).filter(
                and_(
                    ShippingIntegration.carrier_id == carrier_id,
                    ShippingIntegration.is_active == True,
                    ShippingIntegration.integration_type == "api"
                )
            ).first()
            
            if not integration:
                return {"success": False, "error": "لا يوجد تكامل نشط"}
            
            # هنا يمكن إضافة التكامل الفعلي مع APIs شركات الشحن
            # مثال: DHL API, FedEx API, UPS API, إلخ
            
            # هذا مجرد مثال - يحتاج تنفيذ فعلي
            logger.info(f"مزامنة تتبع {tracking_number} مع {integration.carrier.name}")
            
            return {
                "success": True,
                "integration_id": integration.id,
                "tracking_number": tracking_number,
                "synced_at": datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"خطأ في مزامنة التتبع الخارجي: {str(e)}")
            return {"success": False, "error": str(e)}
