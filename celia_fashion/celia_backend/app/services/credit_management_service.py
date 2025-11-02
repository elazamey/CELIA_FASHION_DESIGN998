"""
خدمة إدارة الائتمان - Credit Management Service for CELIA FASHION DESIGN
نظام شامل لإدارة حدود الائتمان والمديونيات وسجل الائتمان
"""

from typing import Dict, List, Optional, Any, Union
from datetime import datetime, timedelta, date
from uuid import uuid4
import json
import logging
from decimal import Decimal, ROUND_HALF_UP
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc, func, case
from sqlalchemy.exc import IntegrityError

# استيراد النماذج
from ..models.credit_management import (
    CreditAccount, CreditTransaction, CreditStatement, CreditApplication,
    CreditLimitAdjustment, CreditRiskAssessment, CreditNotification,
    CreditRule, CreditStatus, PaymentTerms, CreditType
)

# إعداد التسجيل
logger = logging.getLogger(__name__)

class CreditCalculator:
    """حاسبة الائتمان والفوائد"""
    
    @staticmethod
    def calculate_interest(principal: Decimal, rate: Decimal, days: int) -> Decimal:
        """حساب الفوائد البسيطة"""
        return (principal * rate * Decimal(days)) / Decimal(365)
    
    @staticmethod
    def calculate_compound_interest(principal: Decimal, rate: Decimal, 
                                  periods: int, compound_frequency: int = 12) -> Decimal:
        """حساب الفوائد المركبة"""
        return principal * (Decimal(1) + rate/Decimal(compound_frequency))**Decimal(periods)
    
    @staticmethod
    def calculate_minimum_payment(balance: Decimal, credit_limit: Decimal, 
                                interest_rate: Decimal = Decimal('0.02')) -> Decimal:
        """حساب الحد الأدنى للدفع"""
        # عادة 2% من الرصيد أو 10% من حد الائتمان
        min_payment_option1 = balance * Decimal('0.02')
        min_payment_option2 = credit_limit * Decimal('0.10')
        return max(min_payment_option1, min_payment_option2, Decimal('25'))  # حد أدنى 25
    
    @staticmethod
    def calculate_credit_score(payment_history: List[Dict], utilization: float, 
                             length_of_history: int, credit_mix: List[str],
                             new_credit: int) -> int:
        """حساب نقاط الائتمان"""
        
        # وزن كل عامل
        weights = {
            'payment_history': 0.35,
            'utilization': 0.30,
            'length': 0.15,
            'mix': 0.10,
            'new_credit': 0.10
        }
        
        # حساب نقاط كل عامل
        payment_score = CreditCalculator._calculate_payment_score(payment_history)
        utilization_score = CreditCalculator._calculate_utilization_score(utilization)
        length_score = CreditCalculator._calculate_length_score(length_of_history)
        mix_score = CreditCalculator._calculate_mix_score(credit_mix)
        new_credit_score = CreditCalculator._calculate_new_credit_score(new_credit)
        
        # حساب النقاط الإجمالية
        total_score = (
            payment_score * weights['payment_history'] +
            utilization_score * weights['utilization'] +
            length_score * weights['length'] +
            mix_score * weights['mix'] +
            new_credit_score * weights['new_credit']
        )
        
        # تحويل إلى نطاق 300-850
        return int(300 + (total_score * 550))
    
    @staticmethod
    def _calculate_payment_score(payment_history: List[Dict]) -> float:
        """حساب نقاط السجل الدفعي"""
        if not payment_history:
            return 0.5
        
        on_time_payments = sum(1 for payment in payment_history if payment.get('on_time', True))
        total_payments = len(payment_history)
        
        return min(on_time_payments / total_payments, 1.0)
    
    @staticmethod
    def _calculate_utilization_score(utilization: float) -> float:
        """حساب نقاط استخدام الائتمان"""
        if utilization <= 0.1:
            return 1.0  # ممتاز
        elif utilization <= 0.3:
            return 0.8  # جيد
        elif utilization <= 0.5:
            return 0.6  # متوسط
        elif utilization <= 0.8:
            return 0.4  # ضعيف
        else:
            return 0.2  # ضعيف جداً
    
    @staticmethod
    def _calculate_length_score(length_of_history: int) -> float:
        """حساب نقاط طول التاريخ"""
        if length_of_history >= 730:  # سنتين
            return 1.0
        elif length_of_history >= 365:  # سنة
            return 0.8
        elif length_of_history >= 180:  # 6 شهور
            return 0.6
        elif length_of_history >= 90:   # 3 شهور
            return 0.4
        else:
            return 0.2
    
    @staticmethod
    def _calculate_mix_score(credit_mix: List[str]) -> float:
        """حساب نقاط تنوع الائتمان"""
        unique_types = set(credit_mix)
        if len(unique_types) >= 4:
            return 1.0
        elif len(unique_types) >= 3:
            return 0.8
        elif len(unique_types) >= 2:
            return 0.6
        else:
            return 0.4
    
    @staticmethod
    def _calculate_new_credit_score(new_credit: int) -> float:
        """حساب نقاط الائتمان الجديد"""
        if new_credit == 0:
            return 1.0
        elif new_credit <= 2:
            return 0.8
        elif new_credit <= 5:
            return 0.6
        elif new_credit <= 10:
            return 0.4
        else:
            return 0.2

class CreditManagementService:
    """خدمة إدارة الائتمان"""
    
    def __init__(self, db: Session):
        self.db = db
        self.calculator = CreditCalculator()
    
    async def create_credit_account(self, user_id: str, credit_data: Dict[str, Any]) -> Dict[str, Any]:
        """إنشاء حساب ائتمان جديد"""
        try:
            # التحقق من وجود حساب سابق
            existing_account = self.db.query(CreditAccount).filter(
                CreditAccount.user_id == user_id,
                CreditAccount.status != CreditStatus.CLOSED
            ).first()
            
            if existing_account:
                return {'success': False, 'error': 'للمستخدم حساب ائتمان نشط بالفعل'}
            
            # إنشاء رقم الحساب
            account_number = self._generate_account_number()
            
            # إنشاء الحساب
            account = CreditAccount(
                account_number=account_number,
                user_id=user_id,
                credit_type=CreditType(credit_data.get('credit_type', 'retail')),
                credit_limit=Decimal(str(credit_data.get('credit_limit', 0))),
                payment_terms=PaymentTerms(credit_data.get('payment_terms', 'net_30')),
                credit_score=credit_data.get('credit_score', 750),
                special_conditions=json.dumps(credit_data.get('special_conditions', {})),
                notes=credit_data.get('notes', '')
            )
            
            # حساب الحد الائتماني المتاح
            account.available_credit = account.credit_limit - account.balance
            
            self.db.add(account)
            self.db.commit()
            self.db.refresh(account)
            
            # إنشاء تقييم أولي للمخاطر
            await self._create_initial_risk_assessment(account)
            
            return {
                'success': True,
                'account_id': account.id,
                'account_number': account.account_number,
                'credit_limit': float(account.credit_limit),
                'available_credit': float(account.available_credit)
            }
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في إنشاء حساب ائتمان: {str(e)}")
            return {'success': False, 'error': str(e)}
    
    async def process_credit_transaction(self, account_id: str, transaction_data: Dict[str, Any]) -> Dict[str, Any]:
        """معالجة معاملة ائتمان"""
        try:
            # البحث عن الحساب
            account = self.db.query(CreditAccount).filter(
                CreditAccount.id == account_id
            ).first()
            
            if not account:
                return {'success': False, 'error': 'حساب الائتمان غير موجود'}
            
            if account.status != CreditStatus.ACTIVE:
                return {'success': False, 'error': 'الحساب غير نشط'}
            
            # التحقق من الرصيد المتاح
            amount = Decimal(str(transaction_data['amount']))
            if transaction_data['direction'] == 'credit' and amount > account.available_credit:
                return {'success': False, 'error': 'الرصيد المتاح غير كافي'}
            
            # إنشاء رقم المعاملة
            transaction_id = self._generate_transaction_id()
            
            # حفظ الرصيد السابق
            balance_before = account.balance
            
            # إنشاء المعاملة
            transaction = CreditTransaction(
                transaction_id=transaction_id,
                account_id=account_id,
                transaction_type=transaction_data['transaction_type'],
                direction=transaction_data['direction'],
                amount=amount,
                balance_before=balance_before,
                order_id=transaction_data.get('order_id'),
                invoice_id=transaction_data.get('invoice_id'),
                description=transaction_data.get('description', ''),
                category=transaction_data.get('category', ''),
                transaction_date=datetime.now()
            )
            
            # تحديث الرصيد
            if transaction_data['direction'] == 'credit':
                account.balance += amount
                account.available_credit -= amount
                transaction.balance_after = account.balance
            else:  # debit
                account.balance -= amount
                account.available_credit += amount
                transaction.balance_after = account.balance
            
            # التحقق من حالة التأخير
            if account.balance > 0:
                days_overdue = await self._check_overdue_days(account)
                if days_overdue > 30:
                    account.status = CreditStatus.OVERDUE
                elif days_overdue > 0:
                    account.status = CreditStatus.ACTIVE  # تأخير بسيط
            
            # تحديث آخر نشاط
            account.last_activity_at = datetime.now()
            
            self.db.add(transaction)
            self.db.commit()
            self.db.refresh(transaction)
            
            # تحديث نقاط الائتمان
            await self._update_credit_score(account)
            
            # إرسال إشعار إذا لزم الأمر
            await self._send_credit_notifications(account, transaction)
            
            return {
                'success': True,
                'transaction_id': transaction_id,
                'new_balance': float(account.balance),
                'available_credit': float(account.available_credit),
                'account_status': account.status.value
            }
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في معالجة معاملة الائتمان: {str(e)}")
            return {'success': False, 'error': str(e)}
    
    async def generate_monthly_statement(self, account_id: str, statement_date: date = None) -> Dict[str, Any]:
        """إنشاء كشف شهري"""
        try:
            if not statement_date:
                statement_date = date.today().replace(day=1) - timedelta(days=1)
            
            # تاريخ الفترة
            period_start = statement_date.replace(day=1)
            if statement_date.month == 12:
                period_end = date(statement_date.year + 1, 1, 1) - timedelta(days=1)
            else:
                period_end = date(statement_date.year, statement_date.month + 1, 1) - timedelta(days=1)
            
            # البحث عن الحساب
            account = self.db.query(CreditAccount).filter(
                CreditAccount.id == account_id
            ).first()
            
            if not account:
                return {'success': False, 'error': 'حساب الائتمان غير موجود'}
            
            # التحقق من وجود كشف سابق
            existing_statement = self.db.query(CreditStatement).filter(
                CreditStatement.account_id == account_id,
                CreditStatement.statement_period_start == period_start,
                CreditStatement.statement_period_end == period_end
            ).first()
            
            if existing_statement:
                return {'success': False, 'error': 'كشف موجود بالفعل لهذه الفترة'}
            
            # حساب المبالغ
            transactions = self.db.query(CreditTransaction).filter(
                CreditTransaction.account_id == account_id,
                CreditTransaction.transaction_date >= period_start,
                CreditTransaction.transaction_date <= period_end,
                CreditTransaction.is_reversed == False
            ).order_by(CreditTransaction.transaction_date).all()
            
            # حساب الرصيد الافتتاحي
            beginning_balance = await self._get_balance_at_date(account_id, period_start)
            
            # حساب المدفوعات والمشتريات
            purchases = sum(t.amount for t in transactions if t.transaction_type == 'purchase')
            payments = sum(t.amount for t in transactions if t.transaction_type == 'payment')
            fees = sum(t.amount for t in transactions if t.transaction_type == 'fee')
            interest = sum(t.amount for t in transactions if t.transaction_type == 'interest')
            credits = sum(t.amount for t in transactions if t.transaction_type == 'credit')
            
            # حساب الرصيد الختامي
            ending_balance = beginning_balance + purchases + fees + interest - payments - credits
            
            # حساب الحد الأدنى للدفع
            minimum_payment = self.calculator.calculate_minimum_payment(
                ending_balance, account.credit_limit
            )
            
            # تاريخ الاستحقاق (عادة 25 يوم من تاريخ الكشف)
            payment_due_date = statement_date + timedelta(days=25)
            
            # إنشاء رقم الكشف
            statement_number = self._generate_statement_number()
            
            # إنشاء الكشف
            statement = CreditStatement(
                statement_number=statement_number,
                account_id=account_id,
                statement_period_start=period_start,
                statement_period_end=period_end,
                beginning_balance=Decimal(str(beginning_balance)),
                purchases=Decimal(str(purchases)),
                payments=Decimal(str(payments)),
                fees=Decimal(str(fees)),
                interest_charges=Decimal(str(interest)),
                credits=Decimal(str(credits)),
                ending_balance=Decimal(str(ending_balance)),
                minimum_payment_due=Decimal(str(minimum_payment)),
                payment_due_date=payment_due_date,
                interest_rate_applied=account.credit_limit * Decimal('0.001'),  # 0.1% شهري
                total_days_in_period=(period_end - period_start).days + 1
            )
            
            self.db.add(statement)
            self.db.commit()
            self.db.refresh(statement)
            
            return {
                'success': True,
                'statement_id': statement.id,
                'statement_number': statement_number,
                'period_start': period_start.isoformat(),
                'period_end': period_end.isoformat(),
                'beginning_balance': float(beginning_balance),
                'ending_balance': float(ending_balance),
                'minimum_payment': float(minimum_payment),
                'payment_due_date': payment_due_date.isoformat()
            }
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في إنشاء الكشف الشهري: {str(e)}")
            return {'success': False, 'error': str(e)}
    
    async def adjust_credit_limit(self, account_id: str, new_limit: Decimal, 
                                reason: str, adjusted_by: str) -> Dict[str, Any]:
        """تعديل حد الائتمان"""
        try:
            # البحث عن الحساب
            account = self.db.query(CreditAccount).filter(
                CreditAccount.id == account_id
            ).first()
            
            if not account:
                return {'success': False, 'error': 'حساب الائتمان غير موجود'}
            
            # حفظ القيم القديمة
            previous_limit = account.credit_limit
            old_available = account.available_credit
            
            # إنشاء طلب التعديل
            adjustment_id = self._generate_adjustment_id()
            
            adjustment = CreditLimitAdjustment(
                adjustment_id=adjustment_id,
                account_id=account_id,
                previous_limit=previous_limit,
                new_limit=new_limit,
                adjustment_amount=new_limit - previous_limit,
                adjustment_type='increase' if new_limit > previous_limit else 'decrease',
                reason=reason,
                adjusted_by=adjusted_by
            )
            
            # تحديث الحد الائتماني
            account.credit_limit = new_limit
            account.available_credit = new_limit - account.balance
            
            self.db.add(adjustment)
            self.db.commit()
            self.db.refresh(adjustment)
            
            # تقييم المخاطر الجديد
            await self._update_risk_assessment(account)
            
            return {
                'success': True,
                'adjustment_id': adjustment_id,
                'previous_limit': float(previous_limit),
                'new_limit': float(new_limit),
                'new_available_credit': float(account.available_credit),
                'change_amount': float(new_limit - previous_limit)
            }
            
        except Exception as e:
            self.db.rollback()
            logger.error(f"خطأ في تعديل حد الائتمان: {str(e)}")
            return {'success': False, 'error': str(e)}
    
    async def get_credit_summary(self, account_id: str) -> Dict[str, Any]:
        """الحصول على ملخص الائتمان"""
        try:
            account = self.db.query(CreditAccount).filter(
                CreditAccount.id == account_id
            ).first()
            
            if not account:
                return {'success': False, 'error': 'حساب الائتمان غير موجود'}
            
            # حساب الإحصائيات
            total_transactions = self.db.query(CreditTransaction).filter(
                CreditTransaction.account_id == account_id,
                CreditTransaction.is_reversed == False
            ).count()
            
            # آخر معاملة
            last_transaction = self.db.query(CreditTransaction).filter(
                CreditTransaction.account_id == account_id
            ).order_by(desc(CreditTransaction.transaction_date)).first()
            
            # تقييم المخاطر
            risk_assessment = self.db.query(CreditRiskAssessment).filter(
                CreditRiskAssessment.account_id == account_id
            ).order_by(desc(CreditRiskAssessment.assessment_date)).first()
            
            # حساب نسبة الاستخدام
            utilization_rate = (account.balance / account.credit_limit * 100) if account.credit_limit > 0 else 0
            
            return {
                'success': True,
                'account': {
                    'account_number': account.account_number,
                    'status': account.status.value,
                    'credit_type': account.credit_type.value,
                    'credit_limit': float(account.credit_limit),
                    'available_credit': float(account.available_credit),
                    'current_balance': float(account.balance),
                    'utilization_rate': float(utilization_rate),
                    'credit_score': account.credit_score,
                    'payment_terms': account.payment_terms.value,
                    'account_age_days': (datetime.now() - account.created_at).days
                },
                'transactions': {
                    'total_count': total_transactions,
                    'last_transaction_date': last_transaction.transaction_date.isoformat() if last_transaction else None
                },
                'risk_assessment': {
                    'risk_score': risk_assessment.risk_score if risk_assessment else None,
                    'risk_level': risk_assessment.risk_level if risk_assessment else None,
                    'probability_of_default': float(risk_assessment.probability_of_default) if risk_assessment and risk_assessment.probability_of_default else None
                }
            }
            
        except Exception as e:
            logger.error(f"خطأ في الحصول على ملخص الائتمان: {str(e)}")
            return {'success': False, 'error': str(e)}
    
    async def _get_balance_at_date(self, account_id: str, target_date: date) -> Decimal:
        """الحصول على الرصيد في تاريخ معين"""
        transactions = self.db.query(CreditTransaction).filter(
            CreditTransaction.account_id == account_id,
            CreditTransaction.transaction_date < target_date,
            CreditTransaction.is_reversed == False
        ).all()
        
        balance = Decimal('0')
        for transaction in transactions:
            if transaction.direction == 'credit':
                balance += transaction.amount
            else:
                balance -= transaction.amount
        
        return balance
    
    async def _check_overdue_days(self, account: CreditAccount) -> int:
        """فحص أيام التأخير"""
        if account.balance <= 0:
            return 0
        
        # البحث عن آخر كشف مدفوع
        last_statement = self.db.query(CreditStatement).filter(
            CreditStatement.account_id == account.id,
            CreditStatement.is_paid == True
        ).order_by(desc(CreditStatement.payment_date)).first()
        
        if not last_statement:
            return 0
        
        # حساب الأيام من آخر دفع
        days_since_payment = (datetime.now().date() - last_statement.payment_date.date()).days
        
        return max(0, days_since_payment - account.payment_terms.value.replace('net_', ''))
    
    async def _update_credit_score(self, account: CreditAccount):
        """تحديث نقاط الائتمان"""
        # جمع بيانات السجل الدفعي
        transactions = self.db.query(CreditTransaction).filter(
            CreditTransaction.account_id == account.id
        ).limit(24).all()  # آخر 24 معاملة
        
        payment_history = []
        for t in transactions:
            payment_history.append({
                'on_time': True,  # تبسيط - في الواقع نحتاج لتتبع تواريخ الاستحقاق
                'amount': float(t.amount),
                'date': t.transaction_date
            })
        
        # حساب استخدام الائتمان
        utilization = float(account.balance / account.credit_limit) if account.credit_limit > 0 else 0
        
        # حساب نقاط الائتمان
        new_score = self.calculator.calculate_credit_score(
            payment_history, utilization, 365, ['credit_card'], 0
        )
        
        account.credit_score = new_score
        self.db.commit()
    
    async def _create_initial_risk_assessment(self, account: CreditAccount):
        """إنشاء تقييم أولي للمخاطر"""
        risk_assessment = CreditRiskAssessment(
            account_id=account.id,
            risk_score=100 - account.credit_score,  # نقاط معكوسة
            risk_level='low' if account.credit_score > 700 else 'medium',
            credit_score=account.credit_score,
            probability_of_default=Decimal('0.01'),  # افتراضي 1%
            evaluation_method='automated'
        )
        
        self.db.add(risk_assessment)
        self.db.commit()
    
    async def _update_risk_assessment(self, account: CreditAccount):
        """تحديث تقييم المخاطر"""
        # تحديث نقاط الائتمان
        await self._update_credit_score(account)
        
        # حساب الخسارة المتوقعة
        expected_loss = account.balance * Decimal('0.01')  # 1% افتراضي
        
        # تحديث التقييم
        risk_assessment = CreditRiskAssessment(
            account_id=account.id,
            risk_score=100 - account.credit_score,
            risk_level='low' if account.credit_score > 700 else 'medium',
            credit_score=account.credit_score,
            probability_of_default=Decimal('0.01'),
            expected_loss=expected_loss,
            evaluation_method='automated'
        )
        
        self.db.add(risk_assessment)
        self.db.commit()
    
    async def _send_credit_notifications(self, account: CreditAccount, transaction: CreditTransaction):
        """إرسال إشعارات الائتمان"""
        # إرسال إشعار إذا كان الرصيد وصل 80% من الحد الائتماني
        utilization_rate = (account.balance / account.credit_limit) if account.credit_limit > 0 else 0
        
        if utilization_rate >= 0.8:
            notification = CreditNotification(
                account_id=account.id,
                notification_type='high_utilization',
                priority='high',
                title='تحذير: استخدام عالي للائتمان',
                message=f'تم استخدام {utilization_rate*100:.1f}% من حد الائتمان',
                delivery_method='email',
                recipient=account.user_id
            )
            
            self.db.add(notification)
            self.db.commit()
    
    def _generate_account_number(self) -> str:
        """توليد رقم حساب"""
        return f"CRD{uuid4().hex[:12].upper()}"
    
    def _generate_transaction_id(self) -> str:
        """توليد رقم معاملة"""
        return f"CTXN{uuid4().hex[:12].upper()}"
    
    def _generate_statement_number(self) -> str:
        """توليد رقم كشف"""
        return f"STM{uuid4().hex[:12].upper()}"
    
    def _generate_adjustment_id(self) -> str:
        """توليد رقم تعديل"""
        return f"CADJ{uuid4().hex[:12].upper()}"