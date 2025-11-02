"""
خدمة المدفوعات - Payment Service for CELIA FASHION DESIGN
نظام آمن لمعالجة المدفوعات مع دعم متعدد البوابات
"""

from typing import Dict, List, Optional, Any, Union
from datetime import datetime, timedelta
from uuid import uuid4
import json
import hashlib
import hmac
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc, func
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
import base64
import os

# استيراد النماذج
from ..models.payments import (
    PaymentTransaction, PaymentRefund, PaymentMethodToken, PaymentGateway,
    PaymentDispute, PaymentAnalytics, PaymentNotification,
    PaymentStatus, PaymentMethod, Currency
)

class EncryptionService:
    """خدمة التشفير للبيانات الحساسة"""
    
    def __init__(self, key: str = None):
        if key:
            self.key = key.encode()
        else:
            # في الإنتاج، يجب استخدام متغيرات البيئة
            self.key = os.environ.get('PAYMENT_ENCRYPTION_KEY', 'default-key-change-in-production').encode()
        
        self.fernet = Fernet(self.key)
    
    def encrypt_data(self, data: str) -> str:
        """تشفير البيانات"""
        try:
            return self.fernet.encrypt(data.encode()).decode()
        except Exception as e:
            raise ValueError(f"فشل في تشفير البيانات: {str(e)}")
    
    def decrypt_data(self, encrypted_data: str) -> str:
        """فك تشفير البيانات"""
        try:
            return self.fernet.decrypt(encrypted_data.encode()).decode()
        except Exception as e:
            raise ValueError(f"فشل في فك تشفير البيانات: {str(e)}")
    
    def hash_sensitive_data(self, data: str) -> str:
        """إنشاء hash للبيانات الحساسة"""
        return hashlib.sha256(data.encode()).hexdigest()

class FraudDetectionService:
    """خدمة كشف الاحتيال"""
    
    def __init__(self):
        self.suspicious_patterns = {
            'multiple_failures': 3,
            'amount_threshold': 10000.0,
            'velocity_check': 5,  # عدد المعاملات في فترة زمنية
            'velocity_window': 3600,  # بالثواني (ساعة)
        }
    
    def calculate_risk_score(self, transaction_data: Dict[str, Any], 
                           user_history: List[Dict] = None) -> Dict[str, Any]:
        """حساب درجة المخاطر للمعاملة"""
        risk_score = 0.0
        risk_factors = []
        
        # فحص المبلغ المشبوه
        amount = transaction_data.get('amount', 0)
        if amount > self.suspicious_patterns['amount_threshold']:
            risk_score += 30
            risk_factors.append("مبلغ عالي القيمة")
        
        # فحص فشل المعاملات السابقة
        if user_history:
            failed_count = sum(1 for t in user_history if t.get('status') == 'failed')
            if failed_count >= self.suspicious_patterns['multiple_failures']:
                risk_score += 40
                risk_factors.append("فشل متكرر في المعاملات")
            
            # فحص سرعة المعاملات
            recent_transactions = [
                t for t in user_history 
                if datetime.fromisoformat(t.get('created_at', datetime.now().isoformat())) > 
                   datetime.now() - timedelta(seconds=self.suspicious_patterns['velocity_window'])
            ]
            if len(recent_transactions) > self.suspicious_patterns['velocity_check']:
                risk_score += 25
                risk_factors.append("سرعة عالية في المعاملات")
        
        # فحص طريقة الدفع
        payment_method = transaction_data.get('payment_method')
        if payment_method in ['credit_card', 'debit_card']:
            risk_score += 10
            risk_factors.append("استخدام بطاقة ائتمان")
        
        # تحديد مستوى المخاطر
        if risk_score >= 70:
            risk_level = "high"
        elif risk_score >= 40:
            risk_level = "medium"
        else:
            risk_level = "low"
        
        return {
            'risk_score': risk_score,
            'risk_level': risk_level,
            'risk_factors': risk_factors,
            'is_fraud': risk_score >= 80
        }

class PaymentGatewayManager:
    """مدير بوابات الدفع"""
    
    def __init__(self, db: Session):
        self.db = db
        self.encryption = EncryptionService()
        self.fraud_detection = FraudDetectionService()
    
    async def process_payment(self, payment_data: Dict[str, Any]) -> Dict[str, Any]:
        """معالجة المدفوعة"""
        try:
            # إنشاء معاملة جديدة
            transaction = self._create_transaction(payment_data)
            self.db.add(transaction)
            self.db.commit()
            self.db.refresh(transaction)
            
            # فحص الاحتيال
            fraud_check = self._check_fraud(transaction)
            transaction.fraud_score = fraud_check['risk_score']
            transaction.is_fraud = fraud_check['is_fraud']
            transaction.risk_level = fraud_check['risk_level']
            
            # إذا كان الاحتيال محتمل، نرفض المعاملة
            if fraud_check['is_fraud']:
                await self._handle_fraud_transaction(transaction)
                return {'success': False, 'error': 'تم رفض المعاملة بسبب الاشتباه في الاحتيال'}
            
            # معالجة المعاملة عبر البوابة المناسبة
            gateway_result = await self._process_via_gateway(transaction, payment_data)
            
            # تحديث حالة المعاملة
            if gateway_result['success']:
                transaction.status = PaymentStatus.COMPLETED
                transaction.completed_at = datetime.now()
            else:
                transaction.status = PaymentStatus.FAILED
                transaction.gateway_response = json.dumps(gateway_result.get('error', {}))
            
            self.db.commit()
            
            # إرسال إشعار
            await self._send_payment_notification(transaction, 'payment_processed')
            
            return {
                'success': gateway_result['success'],
                'transaction_id': transaction.transaction_id,
                'status': transaction.status.value,
                'gateway_response': gateway_result
            }
            
        except Exception as e:
            await self._log_payment_error(payment_data.get('order_id'), str(e))
            return {'success': False, 'error': str(e)}
    
    def _create_transaction(self, payment_data: Dict[str, Any]) -> PaymentTransaction:
        """إنشاء معاملة جديدة"""
        transaction_id = f"TXN_{uuid4().hex[:12].upper()}"
        
        # تشفير بيانات البطاقة الحساسة
        encrypted_data = None
        card_last_four = None
        if 'card_number' in payment_data:
            encrypted_card = self.encryption.encrypt_data(payment_data['card_number'])
            encrypted_data = json.dumps({'encrypted_card': encrypted_card})
            card_last_four = payment_data['card_number'][-4:]
        
        transaction = PaymentTransaction(
            transaction_id=transaction_id,
            order_id=payment_data['order_id'],
            user_id=payment_data['user_id'],
            amount=payment_data['amount'],
            currency=Currency(payment_data.get('currency', 'SAR')),
            original_amount=payment_data['amount'],
            payment_method=PaymentMethod(payment_data['payment_method']),
            gateway_name=payment_data.get('gateway', 'stripe'),
            card_last_four=card_last_four,
            card_brand=payment_data.get('card_brand'),
            encrypted_data=encrypted_data,
            metadata=json.dumps(payment_data.get('metadata', {}))
        )
        
        return transaction
    
    def _check_fraud(self, transaction: PaymentTransaction) -> Dict[str, Any]:
        """فحص الاحتيال"""
        # استعلام المعاملات السابقة للمستخدم
        user_history = self.db.query(PaymentTransaction).filter(
            PaymentTransaction.user_id == transaction.user_id
        ).order_by(desc(PaymentTransaction.created_at)).limit(20).all()
        
        history_data = [{
            'status': t.status.value,
            'amount': t.amount,
            'created_at': t.created_at.isoformat()
        } for t in user_history]
        
        payment_data = {
            'amount': transaction.amount,
            'payment_method': transaction.payment_method.value,
            'order_id': transaction.order_id
        }
        
        return self.fraud_detection.calculate_risk_score(payment_data, history_data)
    
    async def _process_via_gateway(self, transaction: PaymentTransaction, 
                                 payment_data: Dict[str, Any]) -> Dict[str, Any]:
        """معالجة المعاملة عبر بوابة الدفع"""
        # في الإنتاج، هنا يتم التكامل الفعلي مع Stripe, PayPal, إلخ
        gateway_name = transaction.gateway_name
        
        if gateway_name == 'stripe':
            return await self._process_stripe_payment(transaction, payment_data)
        elif gateway_name == 'paypal':
            return await self._process_paypal_payment(transaction, payment_data)
        else:
            return await self._process_local_gateway(transaction, payment_data)
    
    async def _process_stripe_payment(self, transaction: PaymentTransaction, 
                                    payment_data: Dict[str, Any]) -> Dict[str, Any]:
        """معالجة الدفع عبر Stripe"""
        # هذا مثال مبسط، في الإنتاج يتم التكامل الفعلي
        try:
            # محاكاة استجابة Stripe
            import random
            
            success_rate = 0.9  # 90% معدل نجاح
            
            if random.random() < success_rate:
                transaction.gateway_transaction_id = f"stripe_{uuid4().hex[:16]}"
                transaction.gateway_fee = transaction.amount * 0.029  # 2.9% رسوم Stripe
                
                return {
                    'success': True,
                    'gateway_transaction_id': transaction.gateway_transaction_id,
                    'status': 'succeeded',
                    'amount': transaction.amount,
                    'currency': transaction.currency.value
                }
            else:
                return {
                    'success': False,
                    'error': {'code': 'card_declined', 'message': 'تم رفض البطاقة'}
                }
                
        except Exception as e:
            return {
                'success': False,
                'error': {'code': 'gateway_error', 'message': str(e)}
            }
    
    async def _process_paypal_payment(self, transaction: PaymentTransaction, 
                                    payment_data: Dict[str, Any]) -> Dict[str, Any]:
        """معالجة الدفع عبر PayPal"""
        # محاكاة استجابة PayPal
        import random
        
        success_rate = 0.85  # 85% معدل نجاح
        
        if random.random() < success_rate:
            transaction.gateway_transaction_id = f"paypal_{uuid4().hex[:16]}"
            transaction.gateway_fee = transaction.amount * 0.034  # 3.4% رسوم PayPal
            
            return {
                'success': True,
                'gateway_transaction_id': transaction.gateway_transaction_id,
                'status': 'completed',
                'amount': transaction.amount,
                'currency': transaction.currency.value
            }
        else:
            return {
                'success': False,
                'error': {'code': 'insufficient_funds', 'message': 'رصيد غير كافي'}
            }
    
    async def _process_local_gateway(self, transaction: PaymentTransaction, 
                                   payment_data: Dict[str, Any]) -> Dict[str, Any]:
        """معالجة عبر بوابة محلية"""
        # معالجة التحويل البنكي أو الدفع عند التسليم
        if transaction.payment_method == PaymentMethod.BANK_TRANSFER:
            transaction.status = PaymentStatus.PENDING  # يتطلب تأكيد
            return {
                'success': True,
                'status': 'pending_verification',
                'instructions': 'سيتم إرسال تفاصيل التحويل البنكي عبر البريد الإلكتروني'
            }
        elif transaction.payment_method == PaymentMethod.CASH_ON_DELIVERY:
            return {
                'success': True,
                'status': 'pending_cash_payment',
                'instructions': 'سيتم تحصيل المبلغ عند التسليم'
            }
        else:
            return {
                'success': False,
                'error': {'code': 'unsupported_method', 'message': 'طريقة الدفع غير مدعومة'}
            }
    
    async def _handle_fraud_transaction(self, transaction: PaymentTransaction):
        """التعامل مع المعاملات المشبوهة"""
        transaction.status = PaymentStatus.FAILED
        await self._send_fraud_alert(transaction)
    
    async def _send_fraud_alert(self, transaction: PaymentTransaction):
        """إرسال تنبيه احتيال"""
        # يمكن تطوير نظام إشعارات متقدم هنا
        print(f"تنبيه احتيال: معاملة مشبوهة {transaction.transaction_id}")
    
    async def _send_payment_notification(self, transaction: PaymentTransaction, 
                                       notification_type: str):
        """إرسال إشعار الدفع"""
        # يمكن تطوير نظام إشعارات متقدم هنا
        print(f"إشعار {notification_type}: {transaction.transaction_id}")
    
    async def _log_payment_error(self, order_id: str, error: str):
        """تسجيل خطأ الدفع"""
        print(f"خطأ في معالجة الدفع للطلب {order_id}: {error}")
    
    async def refund_payment(self, transaction_id: str, amount: float, 
                           reason: str, processed_by: str) -> Dict[str, Any]:
        """استرداد المدفوعة"""
        try:
            # البحث عن المعاملة
            transaction = self.db.query(PaymentTransaction).filter(
                PaymentTransaction.transaction_id == transaction_id
            ).first()
            
            if not transaction:
                return {'success': False, 'error': 'المعاملة غير موجودة'}
            
            if transaction.status != PaymentStatus.COMPLETED:
                return {'success': False, 'error': 'لا يمكن استرداد معاملة غير مكتملة'}
            
            if amount > transaction.amount:
                return {'success': False, 'error': 'مبلغ الاسترداد أكبر من المبلغ الأصلي'}
            
            # إنشاء طلب استرداد
            refund = PaymentRefund(
                refund_id=f"REF_{uuid4().hex[:12].upper()}",
                transaction_id=transaction.id,
                amount=amount,
                reason=reason,
                processed_by=processed_by
            )
            
            # معالجة الاسترداد عبر البوابة
            gateway_result = await self._process_refund_via_gateway(transaction, amount)
            
            if gateway_result['success']:
                refund.status = 'completed'
                refund.processed_at = datetime.now()
                refund.gateway_refund_id = gateway_result.get('gateway_refund_id')
                
                # تحديث المعاملة
                transaction.refund_amount += amount
                if transaction.refund_amount >= transaction.amount:
                    transaction.status = PaymentStatus.REFUNDED
                else:
                    transaction.status = PaymentStatus.PARTIALLY_REFUNDED
                
                transaction.refund_reason = reason
                transaction.refund_date = datetime.now()
            else:
                refund.status = 'failed'
                refund.notes = gateway_result.get('error', {}).get('message', 'خطأ غير معروف')
            
            self.db.add(refund)
            self.db.commit()
            
            # إرسال إشعار
            await self._send_payment_notification(transaction, 'refund_processed')
            
            return {
                'success': gateway_result['success'],
                'refund_id': refund.refund_id,
                'status': refund.status,
                'amount': refund.amount
            }
            
        except Exception as e:
            return {'success': False, 'error': str(e)}
    
    async def _process_refund_via_gateway(self, transaction: PaymentTransaction, 
                                        refund_amount: float) -> Dict[str, Any]:
        """معالجة الاسترداد عبر البوابة"""
        # محاكاة معالجة الاسترداد
        if transaction.gateway_name == 'stripe':
            return {
                'success': True,
                'gateway_refund_id': f"re_{uuid4().hex[:16]}"
            }
        elif transaction.gateway_name == 'paypal':
            return {
                'success': True,
                'gateway_refund_id': f"paypal_refund_{uuid4().hex[:16]}"
            }
        else:
            return {
                'success': False,
                'error': {'code': 'refund_not_supported', 'message': 'البوابة لا تدعم الاسترداد'}
            }
    
    def get_transaction_history(self, user_id: str, limit: int = 50) -> List[Dict[str, Any]]:
        """استعلام تاريخ المعاملات"""
        transactions = self.db.query(PaymentTransaction).filter(
            PaymentTransaction.user_id == user_id
        ).order_by(desc(PaymentTransaction.created_at)).limit(limit).all()
        
        return [{
            'transaction_id': t.transaction_id,
            'order_id': t.order_id,
            'amount': t.amount,
            'currency': t.currency.value,
            'payment_method': t.payment_method.value,
            'status': t.status.value,
            'created_at': t.created_at.isoformat(),
            'completed_at': t.completed_at.isoformat() if t.completed_at else None,
            'refund_amount': t.refund_amount
        } for t in transactions]
    
    def get_analytics(self, start_date: datetime, end_date: datetime) -> Dict[str, Any]:
        """تحليلات المدفوعات"""
        # إحصائيات عامة
        total_transactions = self.db.query(PaymentTransaction).filter(
            and_(
                PaymentTransaction.created_at >= start_date,
                PaymentTransaction.created_at <= end_date
            )
        ).count()
        
        successful_transactions = self.db.query(PaymentTransaction).filter(
            and_(
                PaymentTransaction.created_at >= start_date,
                PaymentTransaction.created_at <= end_date,
                PaymentTransaction.status == PaymentStatus.COMPLETED
            )
        ).count()
        
        total_amount = self.db.query(func.sum(PaymentTransaction.amount)).filter(
            and_(
                PaymentTransaction.created_at >= start_date,
                PaymentTransaction.created_at <= end_date,
                PaymentTransaction.status == PaymentStatus.COMPLETED
            )
        ).scalar() or 0
        
        # إحصائيات حسب طريقة الدفع
        payment_methods = self.db.query(
            PaymentTransaction.payment_method,
            func.count(PaymentTransaction.id),
            func.sum(PaymentTransaction.amount)
        ).filter(
            and_(
                PaymentTransaction.created_at >= start_date,
                PaymentTransaction.created_at <= end_date,
                PaymentTransaction.status == PaymentStatus.COMPLETED
            )
        ).group_by(PaymentTransaction.payment_method).all()
        
        payment_methods_breakdown = {
            method.value: {'count': count, 'amount': float(amount)}
            for method, count, amount in payment_methods
        }
        
        return {
            'period': {
                'start': start_date.isoformat(),
                'end': end_date.isoformat()
            },
            'summary': {
                'total_transactions': total_transactions,
                'successful_transactions': successful_transactions,
                'success_rate': (successful_transactions / total_transactions * 100) if total_transactions > 0 else 0,
                'total_amount': float(total_amount),
                'average_transaction_amount': float(total_amount / successful_transactions) if successful_transactions > 0 else 0
            },
            'payment_methods': payment_methods_breakdown
        }