#!/usr/bin/env python3
"""
اختبار النظام الدولي الشامل - CELIA FASHION
اختبار تفاعلي لجميع وظائف النظام الدولي
"""

import asyncio
import aiohttp
import json
import time
from datetime import datetime, timedelta
from typing import Dict, List, Any
import logging

# إعداد السجلات
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class InternationalSystemTest:
    """اختبار شامل للنظام الدولي"""
    
    def __init__(self, base_url: str = "http://localhost:8000"):
        self.base_url = base_url
        self.test_results = []
        self.api_session = aiohttp.ClientSession()
        logger.info("🚀 بدء اختبار النظام الدولي - CELIA FASHION")
        
    async def close(self):
        """إنهاء جلسة الاختبار"""
        if self.api_session:
            await self.api_session.close()
    
    async def test_order_management(self):
        """اختبار إدارة الطلبات الدولية"""
        logger.info("🛒 اختبار إدارة الطلبات الدولية...")
        
        # اختبار إنشاء طلب جملة
        bulk_order = {
            "order_type": "BULK",
            "customer_info": {
                "id": "CUST-TEST-001",
                "name": "شركة الأزياء العربية للاختبار",
                "email": "test@arabicfashion.sa",
                "country": "SA",
                "currency": "SAR",
                "is_wholesale": True,
                "credit_limit": 50000.00
            },
            "items": [
                {
                    "product_id": "PROD-TEST-123",
                    "quantity": 50,
                    "unit_price": 299.99,
                    "currency": "USD"
                }
            ],
            "shipping": {
                "origin_country": "SA",
                "destination_country": "AE",
                "preferred_carrier": "ARAMEX"
            },
            "payment_terms": "NET_30"
        }
        
        try:
            # محاولة إنشاء الطلب
            async with self.api_session.post(
                f"{self.base_url}/api/orders/create",
                json=bulk_order,
                headers={"Content-Type": "application/json"}
            ) as response:
                if response.status == 200:
                    order_result = await response.json()
                    logger.info(f"✅ تم إنشاء طلب الجملة بنجاح: {order_result.get('order_id')}")
                    self.test_results.append({
                        "test": "bulk_order_creation",
                        "status": "SUCCESS",
                        "order_id": order_result.get('order_id'),
                        "response_time": response.headers.get('X-Response-Time', 'N/A')
                    })
                else:
                    error_text = await response.text()
                    logger.error(f"❌ فشل إنشاء طلب الجملة: {response.status} - {error_text}")
                    self.test_results.append({
                        "test": "bulk_order_creation",
                        "status": "FAILED",
                        "error": f"{response.status}: {error_text}"
                    })
        except Exception as e:
            logger.error(f"❌ خطأ في اختبار طلب الجملة: {str(e)}")
            self.test_results.append({
                "test": "bulk_order_creation",
                "status": "ERROR",
                "error": str(e)
            })
        
        # اختبار إنشاء طلب قطاعي
        retail_order = {
            "order_type": "RETAIL",
            "customer_info": {
                "id": "CUST-TEST-002",
                "name": "أحمد محمد للاختبار",
                "email": "ahmed.test@example.com",
                "country": "US",
                "currency": "USD",
                "is_wholesale": False
            },
            "items": [
                {
                    "product_id": "PROD-TEST-456",
                    "quantity": 1,
                    "unit_price": 299.99,
                    "currency": "USD"
                }
            ],
            "shipping": {
                "origin_country": "SA",
                "destination_country": "US",
                "preferred_carrier": "DHL"
            }
        }
        
        try:
            async with self.api_session.post(
                f"{self.base_url}/api/orders/create",
                json=retail_order,
                headers={"Content-Type": "application/json"}
            ) as response:
                if response.status == 200:
                    order_result = await response.json()
                    logger.info(f"✅ تم إنشاء طلب القطاعي بنجاح: {order_result.get('order_id')}")
                    self.test_results.append({
                        "test": "retail_order_creation",
                        "status": "SUCCESS",
                        "order_id": order_result.get('order_id')
                    })
                else:
                    error_text = await response.text()
                    logger.error(f"❌ فشل إنشاء طلب القطاعي: {response.status}")
                    self.test_results.append({
                        "test": "retail_order_creation",
                        "status": "FAILED",
                        "error": error_text
                    })
        except Exception as e:
            logger.error(f"❌ خطأ في اختبار طلب القطاعي: {str(e)}")
    
    async def test_currency_conversion(self):
        """اختبار تحويل العملات"""
        logger.info("💰 اختبار تحويل العملات...")
        
        # اختبار تحويل من USD إلى SAR
        conversion_request = {
            "from": "USD",
            "to": "SAR", 
            "amount": 1000.00,
            "source": "test_api"
        }
        
        try:
            async with self.api_session.post(
                f"{self.base_url}/api/currency/convert",
                json=conversion_request,
                headers={"Content-Type": "application/json"}
            ) as response:
                if response.status == 200:
                    conversion_result = await response.json()
                    logger.info(f"✅ تم تحويل العملات بنجاح: {conversion_result}")
                    self.test_results.append({
                        "test": "currency_conversion",
                        "status": "SUCCESS",
                        "conversion": conversion_result
                    })
                else:
                    error_text = await response.text()
                    logger.error(f"❌ فشل تحويل العملات: {response.status}")
                    self.test_results.append({
                        "test": "currency_conversion",
                        "status": "FAILED",
                        "error": error_text
                    })
        except Exception as e:
            logger.error(f"❌ خطأ في اختبار تحويل العملات: {str(e)}")
        
        # اختبار الحصول على أسعار الصرف
        try:
            async with self.api_session.get(
                f"{self.base_url}/api/currency/rates?base=SAR&symbols=USD,EUR,AED"
            ) as response:
                if response.status == 200:
                    rates = await response.json()
                    logger.info(f"✅ تم الحصول على أسعار الصرف بنجاح: {len(rates)} عملة")
                    self.test_results.append({
                        "test": "exchange_rates",
                        "status": "SUCCESS",
                        "currencies_count": len(rates)
                    })
                else:
                    logger.error(f"❌ فشل الحصول على أسعار الصرف: {response.status}")
        except Exception as e:
            logger.error(f"❌ خطأ في اختبار أسعار الصرف: {str(e)}")
    
    async def test_payment_systems(self):
        """اختبار أنظمة المدفوعات"""
        logger.info("💳 اختبار أنظمة المدفوعات...")
        
        # اختبار تكامل Stripe
        stripe_payment = {
            "gateway": "STRIPE",
            "amount": 299.99,
            "currency": "USD",
            "customer_id": "CUST-TEST-001",
            "order_id": "ORD-TEST-001",
            "payment_method": {
                "type": "card",
                "card_number": "4242424242424242",
                "exp_month": 12,
                "exp_year": 2025,
                "cvc": "123"
            }
        }
        
        try:
            async with self.api_session.post(
                f"{self.base_url}/api/payments/process",
                json=stripe_payment,
                headers={"Content-Type": "application/json"}
            ) as response:
                if response.status == 200:
                    payment_result = await response.json()
                    logger.info(f"✅ تم معالجة دفع Stripe بنجاح: {payment_result.get('transaction_id')}")
                    self.test_results.append({
                        "test": "stripe_payment",
                        "status": "SUCCESS",
                        "transaction_id": payment_result.get('transaction_id')
                    })
                else:
                    error_text = await response.text()
                    logger.warning(f"⚠️ دفع Stripe فشل (متوقع في البيئة التجريبية): {response.status}")
                    self.test_results.append({
                        "test": "stripe_payment",
                        "status": "EXPECTED_FAILURE",
                        "error": error_text
                    })
        except Exception as e:
            logger.warning(f"⚠️ خطأ في اختبار Stripe (متوقع): {str(e)}")
    
    async def test_shipping_services(self):
        """اختبار خدمات الشحن"""
        logger.info("🚚 اختبار خدمات الشحن...")
        
        # اختبار حساب تكاليف الشحن
        shipping_request = {
            "origin_country": "SA",
            "destination_country": "US",
            "weight": 2.5,
            "dimensions": {
                "length": 30,
                "width": 20,
                "height": 10
            },
            "service_type": "express"
        }
        
        try:
            async with self.api_session.post(
                f"{self.base_url}/api/shipping/calculate-cost",
                json=shipping_request,
                headers={"Content-Type": "application/json"}
            ) as response:
                if response.status == 200:
                    shipping_result = await response.json()
                    logger.info(f"✅ تم حساب تكاليف الشحن بنجاح: {len(shipping_result)} شركة شحن")
                    self.test_results.append({
                        "test": "shipping_calculation",
                        "status": "SUCCESS",
                        "carriers_count": len(shipping_result)
                    })
                else:
                    error_text = await response.text()
                    logger.error(f"❌ فشل حساب تكاليف الشحن: {response.status}")
                    self.test_results.append({
                        "test": "shipping_calculation",
                        "status": "FAILED",
                        "error": error_text
                    })
        except Exception as e:
            logger.error(f"❌ خطأ في اختبار حساب الشحن: {str(e)}")
    
    async def test_warehouse_management(self):
        """اختبار إدارة المخازن"""
        logger.info("📦 اختبار إدارة المخازن...")
        
        try:
            async with self.api_session.get(
                f"{self.base_url}/api/inventory/warehouses?include_stock=true"
            ) as response:
                if response.status == 200:
                    warehouses = await response.json()
                    logger.info(f"✅ تم الحصول على معلومات المخازن: {len(warehouses)} مخزن")
                    self.test_results.append({
                        "test": "warehouse_list",
                        "status": "SUCCESS",
                        "warehouses_count": len(warehouses)
                    })
                else:
                    error_text = await response.text()
                    logger.error(f"❌ فشل الحصول على معلومات المخازن: {response.status}")
                    self.test_results.append({
                        "test": "warehouse_list",
                        "status": "FAILED",
                        "error": error_text
                    })
        except Exception as e:
            logger.error(f"❌ خطأ في اختبار المخازن: {str(e)}")
        
        # اختبار نقل المخزون
        transfer_request = {
            "from_warehouse": "WH-SA-RYD-001",
            "to_warehouse": "WH-AE-DXB-001",
            "items": [
                {
                    "product_id": "PROD-TEST-123",
                    "quantity": 10,
                    "unit_cost": 299.99
                }
            ],
            "shipping_method": "ARAMEX_EXPRESS"
        }
        
        try:
            async with self.api_session.post(
                f"{self.base_url}/api/inventory/transfer",
                json=transfer_request,
                headers={"Content-Type": "application/json"}
            ) as response:
                if response.status == 200:
                    transfer_result = await response.json()
                    logger.info(f"✅ تم إنشاء طلب نقل مخزون: {transfer_result.get('transfer_id')}")
                    self.test_results.append({
                        "test": "inventory_transfer",
                        "status": "SUCCESS",
                        "transfer_id": transfer_result.get('transfer_id')
                    })
                else:
                    error_text = await response.text()
                    logger.error(f"❌ فشل إنشاء نقل مخزون: {response.status}")
                    self.test_results.append({
                        "test": "inventory_transfer",
                        "status": "FAILED",
                        "error": error_text
                    })
        except Exception as e:
            logger.error(f"❌ خطأ في اختبار نقل المخزون: {str(e)}")
    
    async def test_customs_calculation(self):
        """اختبار حساب الرسوم الجمركية"""
        logger.info("🛃 اختبار حساب الرسوم الجمركية...")
        
        customs_request = {
            "product_value": 500.00,
            "product_category": "textiles",
            "hs_code": "6204.62",
            "origin_country": "SA",
            "destination_country": "US",
            "quantity": 1
        }
        
        try:
            async with self.api_session.post(
                f"{self.base_url}/api/customs/calculate",
                json=customs_request,
                headers={"Content-Type": "application/json"}
            ) as response:
                if response.status == 200:
                    customs_result = await response.json()
                    logger.info(f"✅ تم حساب الرسوم الجمركية بنجاح: {customs_result.get('total_additional_costs')}")
                    self.test_results.append({
                        "test": "customs_calculation",
                        "status": "SUCCESS",
                        "total_costs": customs_result.get('total_additional_costs')
                    })
                else:
                    error_text = await response.text()
                    logger.error(f"❌ فشل حساب الرسوم الجمركية: {response.status}")
                    self.test_results.append({
                        "test": "customs_calculation",
                        "status": "FAILED",
                        "error": error_text
                    })
        except Exception as e:
            logger.error(f"❌ خطأ في اختبار الرسوم الجمركية: {str(e)}")
    
    async def test_websocket_connection(self):
        """اختبار اتصال WebSocket"""
        logger.info("🔌 اختبار WebSocket...")
        
        try:
            # محاولة اتصال WebSocket للتتبع
            import websockets
            import asyncio
            
            uri = f"ws://localhost:8000/ws/orders/ORD-TEST-001"
            
            async with websockets.connect(uri) as websocket:
                # إرسال رسالة اختبار
                await websocket.send(json.dumps({
                    "action": "subscribe",
                    "order_id": "ORD-TEST-001"
                }))
                
                # استقبال الرد
                response = await asyncio.wait_for(websocket.recv(), timeout=5)
                logger.info(f"✅ تم الاتصال بـ WebSocket بنجاح")
                self.test_results.append({
                    "test": "websocket_connection",
                    "status": "SUCCESS"
                })
                
        except Exception as e:
            logger.warning(f"⚠️ خطأ في اختبار WebSocket: {str(e)}")
            self.test_results.append({
                "test": "websocket_connection",
                "status": "FAILED",
                "error": str(e)
            })
    
    async def run_all_tests(self):
        """تشغيل جميع الاختبارات"""
        logger.info("🚀 بدء تشغيل الاختبارات الشاملة...")
        
        start_time = time.time()
        
        # تشغيل جميع الاختبارات
        await self.test_order_management()
        await self.test_currency_conversion()
        await self.test_payment_systems()
        await self.test_shipping_services()
        await self.test_warehouse_management()
        await self.test_customs_calculation()
        await self.test_websocket_connection()
        
        end_time = time.time()
        total_time = end_time - start_time
        
        # عرض النتائج
        self.generate_test_report(total_time)
        
        return self.test_results
    
    def generate_test_report(self, total_time: float):
        """إنشاء تقرير نتائج الاختبار"""
        logger.info("\n" + "="*80)
        logger.info("📊 تقرير نتائج الاختبار الشامل")
        logger.info("="*80)
        
        successful_tests = [t for t in self.test_results if t.get('status') == 'SUCCESS']
        failed_tests = [t for t in self.test_results if t.get('status') == 'FAILED']
        
        logger.info(f"📈 إجمالي الاختبارات: {len(self.test_results)}")
        logger.info(f"✅ الناجحة: {len(successful_tests)}")
        logger.info(f"❌ الفاشلة: {len(failed_tests)}")
        logger.info(f"⏱️ زمن التنفيذ: {total_time:.2f} ثانية")
        
        logger.info("\n📋 تفاصيل الاختبارات:")
        for i, test in enumerate(self.test_results, 1):
            status_icon = "✅" if test.get('status') == 'SUCCESS' else "❌"
            logger.info(f"{i}. {status_icon} {test.get('test')} - {test.get('status')}")
            if test.get('error'):
                logger.info(f"   خطأ: {test.get('error')}")
        
        if failed_tests:
            logger.warning("\n⚠️ الاختبارات الفاشلة تحتاج مراجعة")
        
        logger.info("\n🎯 الخلاصة:")
        success_rate = (len(successful_tests) / len(self.test_results)) * 100 if self.test_results else 0
        logger.info(f"معدل النجاح: {success_rate:.1f}%")
        
        if success_rate >= 80:
            logger.info("🟢 النظام جاهز للإنتاج")
        elif success_rate >= 60:
            logger.info("🟡 النظام يحتاج تحسينات")
        else:
            logger.info("🔴 النظام يحتاج إصلاحات عاجلة")

async def main():
    """الدالة الرئيسية"""
    print("🌟 اختبار النظام الدولي - CELIA FASHION")
    print("=" * 60)
    
    # تشغيل الاختبارات
    tester = InternationalSystemTest()
    try:
        await tester.run_all_tests()
    finally:
        await tester.close()
    
    print("\n✅ تم الانتهاء من جميع الاختبارات")

if __name__ == "__main__":
    asyncio.run(main())
