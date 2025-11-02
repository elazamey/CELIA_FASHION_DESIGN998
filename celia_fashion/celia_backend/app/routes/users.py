"""
مسارات المستخدمين - CELIA FASHION
تسجيل، تسجيل دخول، إدارة الحساب
"""

from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

from ..database import get_db
from ..models import User
from ..schemas import (
    UserCreate, UserResponse, UserUpdate, UserProfile,
    UserLogin, Token, PasswordChange, PasswordReset, 
    PasswordResetConfirm, ErrorResponse, ValidationErrorResponse
)
from ..auth import (
    authenticate_user, create_user_token, get_current_active_user,
    get_password_hash, verify_password, generate_password_reset_token,
    verify_password_reset_token, get_current_user, create_access_token,
    SecurityMiddleware
)
from ..utils.security_utils import send_email

router = APIRouter()

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register_user(user_data: UserCreate, db: Session = Depends(get_db)):
    """تسجيل مستخدم جديد"""
    
    # التحقق من وجود البريد الإلكتروني
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="البريد الإلكتروني مسجل بالفعل"
        )
    
    # إنشاء مستخدم جديد
    hashed_password = get_password_hash(user_data.password)
    
    db_user = User(
        email=user_data.email,
        full_name=user_data.full_name,
        phone=user_data.phone,
        password_hash=hashed_password,
        address_line1=user_data.address_line1,
        address_line2=user_data.address_line2,
        city=user_data.city,
        state=user_data.state,
        postal_code=user_data.postal_code,
        country=user_data.country,
        profile_image=user_data.profile_image,
        date_of_birth=user_data.date_of_birth,
        gender=user_data.gender,
        newsletter_subscribed=user_data.newsletter_subscribed,
        is_active=True,
        is_verified=False
    )
    
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    return db_user

@router.post("/login", response_model=Token)
async def login(user_credentials: UserLogin, db: Session = Depends(get_db)):
    """تسجيل الدخول"""
    
    user = authenticate_user(db, user_credentials.email, user_credentials.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="البريد الإلكتروني أو كلمة المرور غير صحيحة",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # إنشاء رموز المصادقة
    token_data = create_user_token(user)
    
    return token_data

@router.post("/refresh", response_model=Token)
async def refresh_token(
    refresh_token: str,
    db: Session = Depends(get_db)
):
    """تجديد رمز المصادقة"""
    
    # التحقق من refresh token
    from ..auth import verify_token, refresh_access_token
    
    payload = verify_token(refresh_token, token_type="refresh")
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="رمز التجديد غير صالح"
        )
    
    # إنشاء access token جديد
    user_id = payload.get("user_id")
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="المستخدم غير موجود أو معطل"
        )
    
    token_data = create_user_token(user)
    return token_data

@router.get("/me", response_model=UserProfile)
async def get_current_user_profile(current_user: User = Depends(get_current_user)):
    """الحصول على ملف المستخدم الحالي"""
    
    # حساب إحصائيات المستخدم
    total_orders = len(current_user.orders)
    total_spent = sum(order.total_amount for order in current_user.orders if order.payment_status == "paid")
    
    return UserProfile(
        **current_user.__dict__,
        order_count=total_orders,
        total_spent=total_spent
    )

@router.put("/me", response_model=UserResponse)
async def update_current_user(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """تحديث بيانات المستخدم الحالي"""
    
    # التحقق من البريد الإلكتروني إذا تم تغييره
    if user_update.email and user_update.email != current_user.email:
        existing_user = db.query(User).filter(
            User.email == user_update.email,
            User.id != current_user.id
        ).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="البريد الإلكتروني مسجل بالفعل"
            )
    
    # تحديث البيانات
    update_data = user_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(current_user, field, value)
    
    current_user.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(current_user)
    
    return current_user

@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
async def delete_current_user(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """حذف حساب المستخدم (تعطيل الحساب)"""
    
    # تعطيل الحساب بدلاً من حذفه
    current_user.is_active = False
    db.commit()
    
    return {"message": "تم تعطيل الحساب بنجاح"}

@router.post("/change-password", status_code=status.HTTP_200_OK)
async def change_password(
    password_data: PasswordChange,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """تغيير كلمة المرور"""
    
    # التحقق من كلمة المرور الحالية
    if not verify_password(password_data.current_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="كلمة المرور الحالية غير صحيحة"
        )
    
    # تحديث كلمة المرور
    hashed_new_password = get_password_hash(password_data.new_password)
    current_user.password_hash = hashed_new_password
    current_user.updated_at = datetime.utcnow()
    
    db.commit()
    
    return {"message": "تم تغيير كلمة المرور بنجاح"}

@router.post("/forgot-password")
async def forgot_password(
    password_reset: PasswordReset,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """طلب إعادة تعيين كلمة المرور"""
    
    user = db.query(User).filter(User.email == password_reset.email).first()
    
    # لا نكشف عن وجود المستخدم أم لا
    if user:
        # إنشاء رمز إعادة التعيين
        reset_token = generate_password_reset_token(user.email)
        
        # إرسال البريد الإلكتروني في الخلفية
        background_tasks.add_task(
            send_password_reset_email,
            user.email,
            user.full_name,
            reset_token
        )
    
    return {"message": "إذا كان البريد الإلكتروني مسجلاً، سيتم إرسال رابط إعادة التعيين"}

@router.post("/reset-password")
async def reset_password(
    password_reset: PasswordResetConfirm,
    db: Session = Depends(get_db)
):
    """تأكيد إعادة تعيين كلمة المرور"""
    
    # التحقق من الرمز
    email = verify_password_reset_token(password_reset.token)
    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="رمز إعادة التعيين غير صالح أو منتهي الصلاحية"
        )
    
    # البحث عن المستخدم
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="المستخدم غير موجود"
        )
    
    # تحديث كلمة المرور
    hashed_password = get_password_hash(password_reset.new_password)
    user.password_hash = hashed_password
    user.updated_at = datetime.utcnow()
    
    db.commit()
    
    return {"message": "تم إعادة تعيين كلمة المرور بنجاح"}

@router.post("/verify-email/{token}")
async def verify_email(token: str, db: Session = Depends(get_db)):
    """تأكيد البريد الإلكتروني"""
    
    from ..auth import verify_email_verification_token
    
    email = verify_email_verification_token(token)
    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="رمز التأكيد غير صالح أو منتهي الصلاحية"
        )
    
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="المستخدم غير موجود"
        )
    
    # تأكيد البريد
    user.is_verified = True
    user.updated_at = datetime.utcnow()
    
    db.commit()
    
    return {"message": "تم تأكيد البريد الإلكتروني بنجاح"}

@router.get("/orders", response_model=List[UserResponse])
async def get_user_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 10
):
    """الحصول على طلبات المستخدم"""
    
    orders = current_user.orders[skip:skip + limit]
    return orders

@router.get("/wishlist")
async def get_user_wishlist(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """الحصول على قائمة الرغبات"""
    
    return [item.product for item in current_user.wishlist_items]

@router.get("/cart")
async def get_user_cart(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """الحصول على سلة المستخدم"""
    
    cart_items = current_user.cart_items
    total_items = sum(item.quantity for item in cart_items)
    subtotal = sum(item.quantity * item.product.price for item in cart_items)
    
    return {
        "items": [
            {
                "id": item.id,
                "product": item.product,
                "quantity": item.quantity,
                "color": item.color,
                "size": item.size,
                "added_at": item.added_at
            }
            for item in cart_items
        ],
        "total_items": total_items,
        "subtotal": subtotal,
        "total": subtotal  # سيتم حساب الشحن والضرائب لاحقاً
    }

async def send_password_reset_email(
    email: str,
    full_name: str,
    reset_token: str
):
    """إرسال بريد إعادة تعيين كلمة المرور"""
    
    try:
        # تهيئة SMTP
        smtp_server = "smtp.gmail.com"
        smtp_port = 587
        sender_email = "celia.fashion@example.com"
        sender_password = "your-app-password"
        
        # إنشاء الرسالة
        message = MIMEMultipart()
        message["From"] = sender_email
        message["To"] = email
        message["Subject"] = "إعادة تعيين كلمة المرور - CELIA FASHION"
        
        # محتوى الرسالة
        reset_link = f"https://celia-fashion.vercel.app/reset-password?token={reset_token}"
        
        html_content = f"""
        <html>
        <body style="font-family: Arial, sans-serif; direction: rtl;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #D4AF37;">مرحباً {full_name}</h2>
                <p>لقد طلبت إعادة تعيين كلمة المرور لحسابك في CELIA FASHION.</p>
                <p>انقر على الرابط التالي لإعادة تعيين كلمة المرور:</p>
                <p><a href="{reset_link}" style="background-color: #D4AF37; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">إعادة تعيين كلمة المرور</a></p>
                <p>إذا لم تطلب إعادة تعيين كلمة المرور، يرجى تجاهل هذه الرسالة.</p>
                <p>مع أطيب التحيات،<br>فريق CELIA FASHION</p>
            </div>
        </body>
        </html>
        """
        
        message.attach(MIMEText(html_content, "html"))
        
        # إرسال الرسالة
        with smtplib.SMTP(smtp_server, smtp_port) as server:
            server.starttls()
            server.login(sender_email, sender_password)
            server.sendmail(sender_email, email, message.as_string())
            
    except Exception as e:
        print(f"خطأ في إرسال البريد الإلكتروني: {e}")

# استيراد مطلوب
from datetime import datetime
from ..schemas import OrderResponse