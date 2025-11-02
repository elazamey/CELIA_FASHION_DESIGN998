"""
خدمة المصادقة المتطورة - Advanced Authentication Service
=====================================================
توفر مصادقة شاملة مع دعم المصادقة الثنائية وإدارة الجلسات المتقدمة
"""

import secrets
import hashlib
import pyotp
import qrcode
import jwt
import pyotp
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional, Union
from dataclasses import dataclass
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
import smtplib
from email.mime.text import MimeText
from email.mime.multipart import MimeMultipart
import redis

from app.models import User, UserSession, SecurityAlert
from app.utils.security_utils import (
    hash_password, verify_password, validate_password_strength,
    generate_2fa_secret, verify_2fa_token, generate_qr_code,
    encrypt_sensitive_data, decrypt_sensitive_data,
    create_secure_hash, verify_secure_hash, mask_sensitive_data
)
from app.utils.audit_logger import (
    audit_logger, log_user_action, log_security_event,
    AuditAction, AuditResource, AuditSeverity, AuditContext
)

@dataclass
class AuthCredentials:
    """بيانات المصادقة"""
    email: str
    password: str
    remember_me: bool = False

@dataclass
class AuthResult:
    """نتيجة المصادقة"""
    success: bool
    user: Optional[User] = None
    session: Optional[Dict[str, Any]] = None
    requires_2fa: bool = False
    two_factor_secret: Optional[str] = None
    backup_codes: Optional[List[str]] = None
    error_message: Optional[str] = None

@dataclass
class TwoFactorSetup:
    """إعداد المصادقة الثنائية"""
    secret: str
    qr_code: str
    backup_codes: List[str]

@dataclass
class SessionInfo:
    """معلومات الجلسة"""
    id: str
    user_id: str
    ip_address: str
    user_agent: str
    created_at: datetime
    last_activity: datetime
    expires_at: datetime
    is_active: bool

class AdvancedAuthService:
    """خدمة المصادقة المتطورة"""
    
    def __init__(self):
        self.redis_client = None  # Redis for caching and rate limiting
        self.jwt_secret = "your-jwt-secret-key"
        self.jwt_algorithm = "HS256"
        
        # إعدادات الأمان
        self.security_config = {
            "max_login_attempts": 5,
            "lockout_duration": 900,  # 15 minutes
            "session_timeout": 480,  # 8 hours
            "remember_me_duration": 30,  # 30 days
            "max_concurrent_sessions": 3,
            "require_2fa_for_admin": True,
            "password_min_length": 8,
            "password_require_special": False,
            "session_cleanup_interval": 3600  # 1 hour
        }
        
        # إعدادات البريد الإلكتروني
        self.email_config = {
            "smtp_server": "smtp.gmail.com",
            "smtp_port": 587,
            "username": "noreply@celiafashion.com",
            "password": "app-password",  # App password
            "from_name": "Celia Fashion Security"
        }
        
        # بدء مهمة تنظيف الجلسات
        self._start_session_cleanup_task()
    
    def _start_session_cleanup_task(self):
        """بدء مهمة تنظيف الجلسات المنتهية"""
        import asyncio
        asyncio.create_task(self._periodic_session_cleanup())
    
    async def _periodic_session_cleanup(self):
        """تنظيف دوري للجلسات المنتهية"""
        while True:
            await asyncio.sleep(self.security_config["session_cleanup_interval"])
            await self.cleanup_expired_sessions()
    
    async def authenticate_user(
        self,
        credentials: AuthCredentials,
        context: AuditContext,
        db: Session
    ) -> AuthResult:
        """مصادقة المستخدم مع فحص شامل للأمان"""
        
        try:
            # فحص محاولة معدل الوصول
            if await self._is_rate_limited(context.ip_address, "login_attempts"):
                await log_security_event(
                    AuditAction.RATE_LIMIT_EXCEEDED,
                    f"Login rate limit exceeded for {context.ip_address}",
                    context,
                    AuditSeverity.HIGH
                )
                return AuthResult(
                    success=False,
                    error_message="Too many login attempts. Please try again later."
                )
            
            # البحث عن المستخدم
            user = db.query(User).filter(
                User.email == credentials.email.lower().strip()
            ).first()
            
            if not user:
                await self._record_failed_attempt(context.ip_address)
                await self._log_failed_login(None, credentials.email, context, "User not found")
                return AuthResult(
                    success=False,
                    error_message="Invalid email or password"
                )
            
            # فحص حالة المستخدم
            if not user.is_active:
                await log_security_event(
                    AuditAction.LOGIN_FAILED,
                    f"Login attempt by inactive user: {user.email}",
                    context,
                    AuditSeverity.MEDIUM
                )
                return AuthResult(
                    success=False,
                    error_message="Account is deactivated"
                )
            
            # فحص القفل
            if await self._is_user_locked(user.id):
                await log_security_event(
                    AuditAction.ACCESS_DENIED,
                    f"Login attempt by locked user: {user.email}",
                    context,
                    AuditSeverity.HIGH
                )
                return AuthResult(
                    success=False,
                    error_message="Account is temporarily locked due to too many failed attempts"
                )
            
            # فحص كلمة المرور
            if not verify_password(credentials.password, user.password_hash):
                await self._record_failed_attempt(context.ip_address)
                await self._log_failed_login(user.id, user.email, context, "Invalid password")
                
                # فحص是否为暴力破解
                if await self._detect_brute_force(user, context):
                    await self._create_security_alert(
                        "brute_force_detected",
                        f"Brute force attack detected for user {user.email}",
                        AuditSeverity.CRITICAL,
                        context
                    )
                
                return AuthResult(
                    success=False,
                    error_message="Invalid email or password"
                )
            
            # نجح تسجيل الدخول
            await self._clear_failed_attempts(user.id)
            await self._log_successful_login(user, context)
            
            # فحص المصادقة الثنائية
            if user.two_factor_enabled:
                return AuthResult(
                    success=False,
                    requires_2fa=True,
                    user=user
                )
            
            # إنشاء جلسة
            session = await self._create_user_session(user, context, db, credentials.remember_me)
            
            await log_user_action(
                user,
                AuditAction.LOGIN_SUCCESS,
                AuditResource.SESSION,
                context,
                title="User Login",
                description=f"User {user.email} logged in successfully"
            )
            
            return AuthResult(
                success=True,
                user=user,
                session=session
            )
            
        except Exception as e:
            await log_security_event(
                AuditAction.LOGIN_FAILED,
                f"Authentication error for {credentials.email}: {str(e)}",
                context,
                AuditSeverity.CRITICAL
            )
            return AuthResult(
                success=False,
                error_message="Authentication service error"
            )
    
    async def verify_two_factor(
        self,
        user_id: str,
        token: str,
        context: AuditContext,
        backup_code: Optional[str] = None,
        db: Session = None
    ) -> AuthResult:
        """التحقق من المصادقة الثنائية"""
        
        try:
            user = db.query(User).get(user_id)
            if not user:
                return AuthResult(success=False, error_message="User not found")
            
            # التحقق من رمز TOTP أو كود الطوارئ
            two_factor_verified = False
            
            if backup_code:
                # فحص كود الطوارئ
                two_factor_verified = await self._verify_backup_code(user, backup_code)
                if two_factor_verified:
                    # استخدام كود الطوارئ مرة واحدة
                    await self._consume_backup_code(user, backup_code, db)
            else:
                # فحص رمز TOTP
                two_factor_verified = verify_2fa_token(user.two_factor_secret, token)
            
            if not two_factor_verified:
                await log_security_event(
                    AuditAction.TWO_FACTOR_DISABLED,  # خطأ في المصادقة الثنائية
                    f"Failed 2FA attempt for user {user.email}",
                    context,
                    AuditSeverity.HIGH
                )
                return AuthResult(
                    success=False,
                    error_message="Invalid 2FA token or backup code"
                )
            
            # نجح المصادقة الثنائية
            session = await self._create_user_session(user, context, db)
            
            await log_user_action(
                user,
                AuditAction.TWO_FACTOR_ENABLED,  # استخدام enable كمؤشر للنجاح
                AuditResource.SESSION,
                context,
                title="Two-Factor Authentication Success",
                description=f"User {user.email} successfully authenticated with 2FA"
            )
            
            return AuthResult(
                success=True,
                user=user,
                session=session
            )
            
        except Exception as e:
            return AuthResult(
                success=False,
                error_message="2FA verification error"
            )
    
    async def setup_two_factor(
        self,
        user: User,
        context: AuditContext
    ) -> TwoFactorSetup:
        """إعداد المصادقة الثنائية للمستخدم"""
        
        try:
            # إنشاء رمز سري
            secret = generate_2fa_secret()
            
            # إنشاء QR code
            qr_code = generate_qr_code(user.email, secret)
            
            # إنشاء أكواد الطوارئ
            backup_codes = await self._generate_backup_codes(user)
            
            await log_user_action(
                user,
                AuditAction.TWO_FACTOR_ENABLED,
                AuditResource.SECURITY,
                context,
                title="2FA Setup Initiated",
                description="User initiated 2FA setup process"
            )
            
            return TwoFactorSetup(
                secret=secret,
                qr_code=qr_code,
                backup_codes=backup_codes
            )
            
        except Exception as e:
            await log_security_event(
                AuditAction.TWO_FACTOR_DISABLED,
                f"2FA setup error for user {user.email}: {str(e)}",
                context,
                AuditSeverity.HIGH
            )
            raise
    
    async def enable_two_factor(
        self,
        user_id: str,
        secret: str,
        token: str,
        backup_codes: List[str],
        context: AuditContext,
        db: Session
    ) -> bool:
        """تفعيل المصادقة الثنائية"""
        
        try:
            user = db.query(User).get(user_id)
            if not user:
                return False
            
            # التحقق من الرمز السري
            if not verify_2fa_token(secret, token):
                return False
            
            # تفعيل المصادقة الثنائية
            user.two_factor_enabled = True
            user.two_factor_secret = encrypt_sensitive_data(secret)
            user.backup_codes = encrypt_sensitive_data(json.dumps(backup_codes))
            db.commit()
            
            await log_user_action(
                user,
                AuditAction.TWO_FACTOR_ENABLED,
                AuditResource.SECURITY,
                context,
                title="Two-Factor Authentication Enabled",
                description="User successfully enabled 2FA"
            )
            
            return True
            
        except Exception as e:
            await log_security_event(
                AuditAction.TWO_FACTOR_DISABLED,
                f"2FA enable error for user {user_id}: {str(e)}",
                context,
                AuditSeverity.HIGH
            )
            return False
    
    async def disable_two_factor(
        self,
        user_id: str,
        password: str,
        context: AuditContext,
        db: Session
    ) -> bool:
        """إلغاء المصادقة الثنائية"""
        
        try:
            user = db.query(User).get(user_id)
            if not user or not user.two_factor_enabled:
                return False
            
            # التحقق من كلمة المرور
            if not verify_password(password, user.password_hash):
                await log_security_event(
                    AuditAction.TWO_FACTOR_DISABLED,
                    f"Failed 2FA disable attempt (invalid password) for user {user.email}",
                    context,
                    AuditSeverity.HIGH
                )
                return False
            
            # إلغاء المصادقة الثنائية
            user.two_factor_enabled = False
            user.two_factor_secret = None
            user.backup_codes = None
            db.commit()
            
            await log_user_action(
                user,
                AuditAction.TWO_FACTOR_DISABLED,
                AuditResource.SECURITY,
                context,
                title="Two-Factor Authentication Disabled",
                description="User successfully disabled 2FA"
            )
            
            # إنهاء جميع الجلسات النشطة
            await self._terminate_all_user_sessions(user_id, context, db)
            
            return True
            
        except Exception as e:
            await log_security_event(
                AuditAction.TWO_FACTOR_DISABLED,
                f"2FA disable error for user {user_id}: {str(e)}",
                context,
                AuditSeverity.HIGH
            )
            return False
    
    async def create_user_session(
        self,
        user: User,
        context: AuditContext,
        remember_me: bool = False,
        db: Session = None
    ) -> Dict[str, Any]:
        """إنشاء جلسة مستخدم جديدة"""
        
        # تحديد مدة الجلسة
        duration = (
            self.security_config["remember_me_duration"] * 24 * 3600  # days to seconds
            if remember_me
            else self.security_config["session_timeout"] * 60  # minutes to seconds
        )
        
        expires_at = datetime.utcnow() + timedelta(seconds=duration)
        
        # فحص عدد الجلسات المتزامنة
        active_sessions_count = db.query(UserSession).filter(
            UserSession.user_id == user.id,
            UserSession.is_active == True,
            UserSession.expires_at > datetime.utcnow()
        ).count()
        
        if active_sessions_count >= self.security_config["max_concurrent_sessions"]:
            # إنهاء أقدم جلسة
            oldest_session = db.query(UserSession).filter(
                UserSession.user_id == user.id,
                UserSession.is_active == True
            ).order_by(UserSession.created_at).first()
            
            if oldest_session:
                oldest_session.is_active = False
                oldest_session.ended_at = datetime.utcnow()
        
        # إنشاء جلسة جديدة
        session_token = secrets.token_urlsafe(32)
        
        session = UserSession(
            user_id=user.id,
            token=session_token,
            ip_address=context.ip_address,
            user_agent=context.user_agent,
            is_active=True,
            expires_at=expires_at
        )
        
        db.add(session)
        db.commit()
        db.refresh(session)
        
        return {
            "session_id": session.id,
            "token": session_token,
            "expires_at": expires_at.isoformat(),
            "user_id": user.id,
            "email": user.email
        }
    
    async def validate_session(
        self,
        token: str,
        context: AuditContext,
        db: Session
    ) -> Optional[User]:
        """التحقق من صحة الجلسة"""
        
        try:
            session = db.query(UserSession).filter(
                UserSession.token == token,
                UserSession.is_active == True,
                UserSession.expires_at > datetime.utcnow()
            ).first()
            
            if not session:
                await log_security_event(
                    AuditAction.SESSION_EXPIRED,
                    f"Invalid or expired session token used",
                    context,
                    AuditSeverity.MEDIUM
                )
                return None
            
            # تحديث آخر نشاط
            session.last_activity = datetime.utcnow()
            session.ip_address = context.ip_address  # تحديث عنوان IP
            db.commit()
            
            return session.user
            
        except Exception as e:
            await log_security_event(
                AuditAction.SESSION_EXPIRED,
                f"Session validation error: {str(e)}",
                context,
                AuditSeverity.HIGH
            )
            return None
    
    async def logout_session(
        self,
        session_token: str,
        user_id: str,
        context: AuditContext,
        db: Session
    ):
        """تسجيل خروج الجلسة"""
        
        try:
            session = db.query(UserSession).filter(
                UserSession.token == session_token,
                UserSession.user_id == user_id
            ).first()
            
            if session:
                session.is_active = False
                session.ended_at = datetime.utcnow()
                db.commit()
                
                user = db.query(User).get(user_id)
                if user:
                    await log_user_action(
                        user,
                        AuditAction.LOGOUT,
                        AuditResource.SESSION,
                        context,
                        title="User Logout",
                        description=f"User {user.email} logged out"
                    )
            
        except Exception as e:
            await log_security_event(
                AuditAction.LOGOUT,
                f"Logout error: {str(e)}",
                context,
                AuditSeverity.MEDIUM
            )
    
    async def get_user_sessions(
        self,
        user_id: str,
        db: Session
    ) -> List[SessionInfo]:
        """الحصول على جلسات المستخدم"""
        
        sessions = db.query(UserSession).filter(
            UserSession.user_id == user_id
        ).order_by(UserSession.created_at.desc()).all()
        
        return [
            SessionInfo(
                id=str(session.id),
                user_id=session.user_id,
                ip_address=session.ip_address,
                user_agent=session.user_agent,
                created_at=session.created_at,
                last_activity=session.last_activity or session.created_at,
                expires_at=session.expires_at,
                is_active=session.is_active
            )
            for session in sessions
        ]
    
    async def terminate_session(
        self,
        session_id: str,
        user_id: str,
        context: AuditContext,
        db: Session
    ) -> bool:
        """إنهاء جلسة محددة"""
        
        try:
            session = db.query(UserSession).filter(
                UserSession.id == session_id,
                UserSession.user_id == user_id
            ).first()
            
            if session:
                session.is_active = False
                session.ended_at = datetime.utcnow()
                db.commit()
                
                user = db.query(User).get(user_id)
                if user:
                    await log_user_action(
                        user,
                        AuditAction.SESSION_TERMINATED,
                        AuditResource.SESSION,
                        context,
                        title="Session Terminated",
                        description=f"Session {session_id} terminated",
                        details={"session_id": session_id}
                    )
                
                return True
            
            return False
            
        except Exception as e:
            await log_security_event(
                AuditAction.SESSION_TERMINATED,
                f"Session termination error: {str(e)}",
                context,
                AuditSeverity.MEDIUM
            )
            return False
    
    async def terminate_all_sessions(
        self,
        user_id: str,
        context: AuditContext,
        db: Session
    ) -> int:
        """إنهاء جميع جلسات المستخدم"""
        
        try:
            active_sessions = db.query(UserSession).filter(
                UserSession.user_id == user_id,
                UserSession.is_active == True
            ).all()
            
            for session in active_sessions:
                session.is_active = False
                session.ended_at = datetime.utcnow()
            
            db.commit()
            
            user = db.query(User).get(user_id)
            if user:
                await log_user_action(
                    user,
                    AuditAction.SESSION_TERMINATED,
                    AuditResource.SESSION,
                    context,
                    title="All Sessions Terminated",
                    description=f"All sessions terminated for user {user.email}",
                    details={"sessions_terminated": len(active_sessions)}
                )
            
            return len(active_sessions)
            
        except Exception as e:
            await log_security_event(
                AuditAction.SESSION_TERMINATED,
                f"Error terminating all sessions: {str(e)}",
                context,
                AuditSeverity.MEDIUM
            )
            return 0
    
    async def change_password(
        self,
        user_id: str,
        current_password: str,
        new_password: str,
        context: AuditContext,
        db: Session
    ) -> bool:
        """تغيير كلمة المرور"""
        
        try:
            user = db.query(User).get(user_id)
            if not user:
                return False
            
            # التحقق من كلمة المرور الحالية
            if not verify_password(current_password, user.password_hash):
                await log_security_event(
                    AuditAction.PASSWORD_CHANGED,
                    f"Failed password change attempt (invalid current password) for user {user.email}",
                    context,
                    AuditSeverity.HIGH
                )
                return False
            
            # فحص قوة كلمة المرور الجديدة
            password_validation = validate_password_strength(new_password)
            if not password_validation["valid"]:
                await log_security_event(
                    AuditAction.PASSWORD_CHANGED,
                    f"Failed password change attempt (weak password) for user {user.email}",
                    context,
                    AuditSeverity.MEDIUM
                )
                return False
            
            # حفظ كلمة المرور الجديدة
            user.password_hash = hash_password(new_password)
            user.password_changed_at = datetime.utcnow()
            db.commit()
            
            # إنهاء جميع الجلسات (إجباري للأمان)
            await self.terminate_all_sessions(user_id, context, db)
            
            await log_user_action(
                user,
                AuditAction.PASSWORD_CHANGED,
                AuditResource.SECURITY,
                context,
                title="Password Changed",
                description="User successfully changed password",
                details={"all_sessions_terminated": True}
            )
            
            return True
            
        except Exception as e:
            await log_security_event(
                AuditAction.PASSWORD_CHANGED,
                f"Password change error: {str(e)}",
                context,
                AuditSeverity.HIGH
            )
            return False
    
    async def reset_password(
        self,
        email: str,
        context: AuditContext,
        db: Session
    ) -> bool:
        """طلب إعادة تعيين كلمة المرور"""
        
        try:
            user = db.query(User).filter(User.email == email.lower().strip()).first()
            if not user:
                # عدم الكشف عن وجود المستخدم
                return True
            
            # إنشاء رمز إعادة التعيين
            reset_token = secrets.token_urlsafe(32)
            expires_at = datetime.utcnow() + timedelta(hours=1)
            
            # حفظ الرمز (في قاعدة البيانات أو Redis)
            # هنا يجب حفظه في قاعدة البيانات
            
            await log_user_action(
                user,
                AuditAction.PASSWORD_RESET,
                AuditResource.SECURITY,
                context,
                title="Password Reset Requested",
                description="User requested password reset"
            )
            
            # إرسال بريد إلكتروني
            await self._send_password_reset_email(user, reset_token)
            
            return True
            
        except Exception as e:
            await log_security_event(
                AuditAction.PASSWORD_RESET,
                f"Password reset error: {str(e)}",
                context,
                AuditSeverity.HIGH
            )
            return False
    
    async def cleanup_expired_sessions(self):
        """تنظيف الجلسات المنتهية"""
        
        try:
            db = next(get_db())
            
            # إنهاء الجلسات المنتهية
            expired_sessions = db.query(UserSession).filter(
                UserSession.is_active == True,
                UserSession.expires_at <= datetime.utcnow()
            ).all()
            
            for session in expired_sessions:
                session.is_active = False
                session.ended_at = datetime.utcnow()
            
            db.commit()
            
            if expired_sessions:
                await audit_logger.log_security_event(
                    "session_cleanup",
                    f"Cleaned up {len(expired_sessions)} expired sessions",
                    severity="low"
                )
            
        except Exception as e:
            print(f"Error cleaning up expired sessions: {e}")
        finally:
            db.close()
    
    # دوال مساعدة خاصة
    async def _is_rate_limited(self, identifier: str, limit_type: str) -> bool:
        """فحص معدل الوصول"""
        # تطبيق Redis أو قاعدة بيانات
        return False  # مبسط
    
    async def _record_failed_attempt(self, identifier: str):
        """تسجيل محاولة فاشلة"""
        # حفظ في Redis أو قاعدة البيانات
        pass
    
    async def _clear_failed_attempts(self, user_id: str):
        """مسح المحاولات الفاشلة"""
        # مسح من Redis أو قاعدة البيانات
        pass
    
    async def _is_user_locked(self, user_id: str) -> bool:
        """فحص قفل المستخدم"""
        # فحص من Redis أو قاعدة البيانات
        return False  # مبسط
    
    async def _detect_brute_force(self, user: User, context: AuditContext) -> bool:
        """كشف هجمات القوة الغاشمة"""
        # تطبيق خوارزمية كشف متطورة
        return False  # مبسط
    
    async def _log_failed_login(self, user_id: Optional[str], email: str, context: AuditContext, reason: str):
        """تسجيل محاولة تسجيل دخول فاشلة"""
        await log_security_event(
            AuditAction.LOGIN_FAILED,
            f"Failed login attempt for {email}: {reason}",
            context,
            AuditSeverity.MEDIUM
        )
    
    async def _log_successful_login(self, user: User, context: AuditContext):
        """تسجيل محاولة تسجيل دخول ناجحة"""
        await log_user_action(
            user,
            AuditAction.LOGIN_SUCCESS,
            AuditResource.SESSION,
            context,
            title="Successful Login",
            description=f"User {user.email} logged in"
        )
    
    async def _create_security_alert(self, alert_type: str, description: str, severity: AuditSeverity, context: AuditContext):
        """إنشاء تنبيه أمني"""
        await log_security_event(
            getattr(AuditAction, alert_type.upper(), AuditAction.SUSPICIOUS_ACTIVITY),
            description,
            context,
            severity
        )
    
    async def _verify_backup_code(self, user: User, code: str) -> bool:
        """التحقق من كود الطوارئ"""
        if not user.backup_codes:
            return False
        
        try:
            stored_codes = json.loads(decrypt_sensitive_data(user.backup_codes))
            hashed_input = create_secure_hash(code)
            
            return hashed_input in stored_codes
        except:
            return False
    
    async def _consume_backup_code(self, user: User, code: str, db: Session):
        """استهلاك كود الطوارئ"""
        try:
            stored_codes = json.loads(decrypt_sensitive_data(user.backup_codes))
            hashed_input = create_secure_hash(code)
            
            if hashed_input in stored_codes:
                stored_codes.remove(hashed_input)
                user.backup_codes = encrypt_sensitive_data(json.dumps(stored_codes))
                db.commit()
        except:
            pass
    
    async def _generate_backup_codes(self, user: User) -> List[str]:
        """إنشاء أكواد الطوارئ"""
        codes = []
        for _ in range(8):
            code = ''.join(secrets.choice('0123456789') for _ in range(8))
            hashed_code = create_secure_hash(code)
            codes.append(hashed_code)
        return codes
    
    async def _terminate_all_user_sessions(self, user_id: str, context: AuditContext, db: Session):
        """إنهاء جميع جلسات المستخدم"""
        sessions = db.query(UserSession).filter(
            UserSession.user_id == user_id,
            UserSession.is_active == True
        ).all()
        
        for session in sessions:
            session.is_active = False
            session.ended_at = datetime.utcnow()
        
        db.commit()
    
    async def _send_password_reset_email(self, user: User, reset_token: str):
        """إرسال بريد إلكتروني لإعادة تعيين كلمة المرور"""
        # تطبيق إرسال البريد الإلكتروني
        pass
    
    def get_security_config(self) -> Dict[str, Any]:
        """الحصول على إعدادات الأمان"""
        return self.security_config.copy()
    
    def update_security_config(self, config: Dict[str, Any]):
        """تحديث إعدادات الأمان"""
        self.security_config.update(config)

# مثيل عام لخدمة المصادقة
auth_service = AdvancedAuthService()

# دوال مساعدة للاستخدام السريع
async def authenticate_user(
    email: str,
    password: str,
    context: AuditContext,
    remember_me: bool = False,
    db: Session = None
) -> AuthResult:
    """مصادقة مستخدم"""
    credentials = AuthCredentials(email, password, remember_me)
    return await auth_service.authenticate_user(credentials, context, db)

async def create_session(
    user: User,
    context: AuditContext,
    remember_me: bool = False,
    db: Session = None
) -> Dict[str, Any]:
    """إنشاء جلسة للمستخدم"""
    return await auth_service.create_user_session(user, context, remember_me, db)

async def validate_user_session(
    token: str,
    context: AuditContext,
    db: Session = None
) -> Optional[User]:
    """التحقق من جلسة المستخدم"""
    return await auth_service.validate_session(token, context, db)

async def logout_user(
    session_token: str,
    user_id: str,
    context: AuditContext,
    db: Session = None
):
    """تسجيل خروج المستخدم"""
    await auth_service.logout_session(session_token, user_id, context, db)