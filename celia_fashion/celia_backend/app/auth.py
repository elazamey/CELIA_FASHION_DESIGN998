"""
نظام المصادقة والأمان لـ CELIA FASHION
يدير تسجيل الدخول، JWT tokens، وحماية المسارات
"""

from datetime import datetime, timedelta
from typing import Optional, Dict, Any
from passlib.context import CryptContext
from jose import JWTError, jwt
from fastapi import HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from decouple import config
import secrets
import string

from .database import get_db
from .models import User
from .schemas import TokenData

# إعداد الأمان
SECRET_KEY = config('SECRET_KEY', default='your-super-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30  # 30 دقيقة
REFRESH_TOKEN_EXPIRE_DAYS = 30   # 30 يوم

# إعداد التشفير
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer(auto_error=False)

def generate_password_reset_token(email: str) -> str:
    """إنشاء رمز إعادة تعيين كلمة المرور"""
    delta = timedelta(hours=24)  # صالح لمدة 24 ساعة
    now = datetime.utcnow()
    expires = now + delta
    exp = expires.timestamp()
    
    # إنشاء payload للرمز
    payload = {
        "email": email,
        "exp": exp,
        "type": "password_reset",
        "nonce": secrets.token_hex(16)
    }
    
    encoded_jwt = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_password_reset_token(token: str) -> Optional[str]:
    """التحقق من رمز إعادة تعيين كلمة المرور"""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("email")
        token_type: str = payload.get("type")
        
        if token_type != "password_reset":
            return None
        return email
    except JWTError:
        return None

def generate_email_verification_token(email: str) -> str:
    """إنشاء رمز تأكيد البريد الإلكتروني"""
    delta = timedelta(hours=24)
    now = datetime.utcnow()
    expires = now + delta
    exp = expires.timestamp()
    
    payload = {
        "email": email,
        "exp": exp,
        "type": "email_verification",
        "nonce": secrets.token_hex(16)
    }
    
    encoded_jwt = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_email_verification_token(token: str) -> Optional[str]:
    """التحقق من رمز تأكيد البريد الإلكتروني"""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("email")
        token_type: str = payload.get("type")
        
        if token_type != "email_verification":
            return None
        return email
    except JWTError:
        return None

def create_access_token(
    data: Dict[str, Any], 
    expires_delta: Optional[timedelta] = None
) -> str:
    """إنشاء access token"""
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({
        "exp": expire,
        "type": "access",
        "jti": secrets.token_hex(16)
    })
    
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def create_refresh_token(data: Dict[str, Any]) -> str:
    """إنشاء refresh token"""
    expire = datetime.utcnow() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode = data.copy()
    to_encode.update({
        "exp": expire,
        "type": "refresh",
        "jti": secrets.token_hex(16)
    })
    
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(token: str, token_type: str = "access") -> Optional[Dict[str, Any]]:
    """التحقق من الرمز المميز"""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        
        # التحقق من نوع الرمز
        token_type_from_payload = payload.get("type")
        if token_type_from_payload != token_type:
            return None
            
        # التحقق من انتهاء الصلاحية
        exp = payload.get("exp")
        if exp and datetime.utcnow() > datetime.fromtimestamp(exp):
            return None
            
        return payload
    except JWTError:
        return None

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """التحقق من كلمة المرور"""
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    """تشفير كلمة المرور"""
    return pwd_context.hash(password)

def generate_random_password(length: int = 12) -> str:
    """إنشاء كلمة مرور عشوائية قوية"""
    characters = string.ascii_letters + string.digits + "!@#$%^&*"
    password = ''.join(secrets.choice(characters) for _ in range(length))
    return password

async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    """الحصول على المستخدم الحالي من JWT token"""
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="غير مصرح - رمز المصادقة مطلوب",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    token = credentials.credentials
    
    # التحقق من الرمز
    payload = verify_token(token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="رمز المصادقة غير صالح",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # استخراج معرف المستخدم
    user_id: int = payload.get("user_id")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="رمز المصادقة لا يحتوي على معرف المستخدم",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # البحث عن المستخدم في قاعدة البيانات
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="المستخدم غير موجود",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # التحقق من حالة الحساب
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="الحساب معطل",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    return user

async def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    """الحصول على المستخدم النشط الحالي"""
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="الحساب معطل"
        )
    return current_user

async def get_current_admin_user(current_user: User = Depends(get_current_user)) -> User:
    """الحصول على المدير الحالي"""
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="غير مصرح - صلاحية المدير مطلوبة",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return current_user

def authenticate_user(db: Session, email: str, password: str) -> Optional[User]:
    """المصادقة على المستخدم"""
    # البحث عن المستخدم
    user = db.query(User).filter(User.email == email).first()
    
    if not user:
        return None
    
    # التحقق من كلمة المرور
    if not verify_password(password, user.password_hash):
        return None
    
    # التحقق من حالة الحساب
    if not user.is_active:
        return None
    
    # تحديث آخر تسجيل دخول
    user.last_login = datetime.utcnow()
    db.commit()
    
    return user

def create_user_token(user: User) -> Dict[str, str]:
    """إنشاء رموز المصادقة للمستخدم"""
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    refresh_token_expires = timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    
    # إنشاء access token
    access_token = create_access_token(
        data={"user_id": user.id, "email": user.email}, 
        expires_delta=access_token_expires
    )
    
    # إنشاء refresh token
    refresh_token = create_refresh_token(
        data={"user_id": user.id, "email": user.email}
    )
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60  # بالثواني
    }

def refresh_access_token(refresh_token: str, db: Session) -> Optional[Dict[str, str]]:
    """تجديد access token باستخدام refresh token"""
    # التحقق من refresh token
    payload = verify_token(refresh_token, token_type="refresh")
    if not payload:
        return None
    
    # استخراج معرف المستخدم
    user_id: int = payload.get("user_id")
    if not user_id:
        return None
    
    # البحث عن المستخدم
    user = db.query(User).filter(User.id == user_id).first()
    if not user or not user.is_active:
        return None
    
    # إنشاء access token جديد
    return create_user_token(user)

class SecurityMiddleware:
    """وسيط أمان للتطبيق"""
    
    @staticmethod
    def validate_api_key(api_key: Optional[str]) -> bool:
        """التحقق من API key للمهام الإدارية"""
        expected_key = config('ADMIN_API_KEY')
        if not expected_key:
            return True  # لا يوجد API key مهيكل، نسمح بالوصول
        return api_key == expected_key
    
    @staticmethod
    def rate_limit_key(request_ip: str, endpoint: str) -> str:
        """مفتاح Rate Limiting"""
        return f"rate_limit:{request_ip}:{endpoint}"
    
    @staticmethod
    def sanitize_input(input_data: str) -> str:
        """تنظيف البيانات المدخلة"""
        # إزالة الأحرف الضارة
        import re
        sanitized = re.sub(r'<script[^>]*>.*?</script>', '', input_data, flags=re.IGNORECASE | re.DOTALL)
        sanitized = re.sub(r'<[^>]+>', '', sanitized)
        return sanitized.strip()

# متغيرات البيئة المطلوبة:
# SECRET_KEY=your-secret-key-here
# ADMIN_API_KEY=your-admin-api-key
# DATABASE_URL=your-database-url