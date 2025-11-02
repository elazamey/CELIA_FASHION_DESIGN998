import hashlib
import secrets
import string
import base64
import hmac
import qrcode
from io import BytesIO
from datetime import datetime, timedelta
from typing import Optional, Dict, Any, List
import re
import jwt
from passlib.context import CryptContext
import pyotp
from cryptography.fernet import Fernet
import ipaddress

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Fernet encryption key (in production, this should be stored securely)
_encryption_key = Fernet.generate_key()
_fernet = Fernet(_encryption_key)

def hash_password(password: str) -> str:
    """Hash a password using bcrypt"""
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash"""
    return pwd_context.verify(plain_password, hashed_password)

def generate_secure_token(length: int = 32) -> str:
    """Generate a cryptographically secure random token"""
    return secrets.token_urlsafe(length)

def generate_api_key() -> str:
    """Generate a secure API key"""
    token = secrets.token_urlsafe(32)
    return f"ck_{token}"

def generate_password_reset_token(email: str, expires_minutes: int = 30) -> str:
    """Generate a password reset token with expiration"""
    expire = datetime.utcnow() + timedelta(minutes=expires_minutes)
    payload = {
        "email": email,
        "exp": expire,
        "type": "password_reset"
    }
    return jwt.encode(payload, "your-secret-key", algorithm="HS256")

def verify_password_reset_token(token: str) -> Optional[str]:
    """Verify password reset token and return email"""
    try:
        payload = jwt.decode(token, "your-secret-key", algorithms=["HS256"])
        if payload.get("type") != "password_reset":
            return None
        return payload.get("email")
    except jwt.ExpiredSignatureError:
        return None
    except jwt.JWTError:
        return None

def encrypt_sensitive_data(data: str) -> str:
    """Encrypt sensitive data using Fernet"""
    encrypted_data = _fernet.encrypt(data.encode())
    return base64.b64encode(encrypted_data).decode()

def decrypt_sensitive_data(encrypted_data: str) -> str:
    """Decrypt sensitive data"""
    try:
        encrypted_bytes = base64.b64decode(encrypted_data.encode())
        decrypted_data = _fernet.decrypt(encrypted_bytes)
        return decrypted_data.decode()
    except Exception:
        raise ValueError("Invalid encrypted data")

def generate_backup_codes(count: int = 8, length: int = 8) -> List[str]:
    """Generate backup codes for 2FA"""
    codes = []
    for _ in range(count):
        code = ''.join(secrets.choice(string.digits) for _ in range(length))
        codes.append(code)
    return codes

def generate_2fa_secret() -> str:
    """Generate a secret for 2FA"""
    secret = pyotp.random_base32()
    return secret

def generate_qr_code(email: str, secret: str) -> str:
    """Generate QR code for 2FA setup"""
    totp_uri = pyotp.totp.TOTP(secret).provisioning_uri(
        name=email,
        issuer_name="Celia Fashion"
    )
    
    # Generate QR code
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(totp_uri)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    
    # Convert to base64
    buffer = BytesIO()
    img.save(buffer, format='PNG')
    buffer.seek(0)
    
    import base64
    img_str = base64.b64encode(buffer.getvalue()).decode()
    return f"data:image/png;base64,{img_str}"

def verify_2fa_token(secret: str, token: str) -> bool:
    """Verify 2FA token"""
    totp = pyotp.TOTP(secret)
    return totp.verify(token, valid_window=1)

def validate_password_strength(password: str) -> Dict[str, Any]:
    """Validate password strength"""
    errors = []
    score = 0
    
    # Length check
    if len(password) < 8:
        errors.append("كلمة المرور يجب أن تكون 8 أحرف على الأقل")
    else:
        score += 1
    
    # Uppercase check
    if not re.search(r'[A-Z]', password):
        errors.append("كلمة المرور يجب أن تحتوي على حرف كبير واحد على الأقل")
    else:
        score += 1
    
    # Lowercase check
    if not re.search(r'[a-z]', password):
        errors.append("كلمة المرور يجب أن تحتوي على حرف صغير واحد على الأقل")
    else:
        score += 1
    
    # Number check
    if not re.search(r'\d', password):
        errors.append("كلمة المرور يجب أن تحتوي على رقم واحد على الأقل")
    else:
        score += 1
    
    # Special character check
    if not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
        errors.append("كلمة المرور يجب أن تحتوي على رمز خاص واحد على الأقل")
    else:
        score += 1
    
    # Common patterns check
    common_patterns = [
        r'(.)\1{2,}',  # Repeated characters
        r'(012|123|234|345|456|567|678|789|890)',  # Sequential numbers
        r'(abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl)',  # Sequential letters
        r'(password|admin|root|guest)',  # Common words
    ]
    
    for pattern in common_patterns:
        if re.search(pattern, password.lower()):
            errors.append("كلمة المرور تحتوي على نمط شائع")
            score -= 1
            break
    
    # Determine strength
    if score <= 2:
        strength = "ضعيفة"
    elif score <= 3:
        strength = "متوسطة"
    elif score <= 4:
        strength = "قوية"
    else:
        strength = "قوية جداً"
    
    return {
        "valid": len(errors) == 0,
        "strength": strength,
        "score": max(0, score),
        "errors": errors
    }

def validate_ip_address(ip: str) -> bool:
    """Validate IP address format"""
    try:
        ipaddress.ip_address(ip)
        return True
    except ValueError:
        return False

def get_client_ip(request) -> str:
    """Get client IP address from request"""
    # Check for forwarded headers
    forwarded_for = request.headers.get("X-Forwarded-For")
    if forwarded_for:
        return forwarded_for.split(",")[0].strip()
    
    real_ip = request.headers.get("X-Real-IP")
    if real_ip:
        return real_ip
    
    # Fallback to direct client IP
    if hasattr(request.client, 'host') and request.client.host:
        return request.client.host
    
    return "unknown"

def get_user_agent(request) -> str:
    """Get user agent from request"""
    return request.headers.get("User-Agent", "Unknown")

def generate_csrf_token() -> str:
    """Generate CSRF token"""
    return secrets.token_urlsafe(32)

def validate_csrf_token(token: str) -> bool:
    """Validate CSRF token"""
    # In production, store tokens in database or cache
    # This is a simplified version
    return len(token) > 20 and all(c in string.ascii_letters + string.digits + "-_" for c in token)

def create_secure_hash(data: str, salt: Optional[str] = None) -> str:
    """Create secure hash of data with salt"""
    if salt is None:
        salt = secrets.token_hex(16)
    
    hash_obj = hashlib.pbkdf2_hmac('sha256', data.encode(), salt.encode(), 100000)
    return f"{salt}:{hash_obj.hex()}"

def verify_secure_hash(data: str, hashed_data: str) -> bool:
    """Verify data against secure hash"""
    try:
        salt, hash_val = hashed_data.split(':')
        hash_obj = hashlib.pbkdf2_hmac('sha256', data.encode(), salt.encode(), 100000)
        return hash_val == hash_obj.hex()
    except ValueError:
        return False

def mask_sensitive_data(data: str, mask_char: str = "*", reveal_chars: int = 4) -> str:
    """Mask sensitive data while revealing partial information"""
    if len(data) <= reveal_chars * 2:
        return mask_char * len(data)
    
    return data[:reveal_chars] + mask_char * (len(data) - reveal_chars * 2) + data[-reveal_chars:]

def validate_email(email: str) -> bool:
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def validate_phone_number(phone: str) -> bool:
    """Validate phone number format"""
    # Simple validation for international phone numbers
    pattern = r'^\+?1?\d{9,15}$'
    return re.match(pattern, phone.replace(" ", "").replace("-", "")) is not None

def sanitize_filename(filename: str) -> str:
    """Sanitize filename for security"""
    # Remove or replace dangerous characters
    sanitized = re.sub(r'[^\w\-_.]', '_', filename)
    # Remove double extensions
    sanitized = re.sub(r'\.+$', '', sanitized)
    # Limit length
    if len(sanitized) > 255:
        name, ext = sanitized.rsplit('.', 1) if '.' in sanitized else (sanitized, '')
        sanitized = name[:250-len(ext)] + '.' + ext if ext else name[:255]
    
    return sanitized

def generate_random_string(length: int = 10, chars: Optional[str] = None) -> str:
    """Generate random string"""
    if chars is None:
        chars = string.ascii_letters + string.digits
    return ''.join(secrets.choice(chars) for _ in range(length))

def validate_url(url: str, allowed_schemes: List[str] = None) -> bool:
    """Validate URL safety"""
    if allowed_schemes is None:
        allowed_schemes = ['http', 'https']
    
    try:
        from urllib.parse import urlparse
        parsed = urlparse(url)
        return parsed.scheme in allowed_schemes
    except Exception:
        return False

def create_audit_log_data(
    user_id: Optional[str],
    action: str,
    resource: str,
    resource_id: Optional[str] = None,
    details: Optional[Dict[str, Any]] = None,
    ip_address: Optional[str] = None,
    user_agent: Optional[str] = None,
    status: str = "success",
    severity: str = "low"
) -> Dict[str, Any]:
    """Create structured audit log data"""
    import json
    
    return {
        "user_id": user_id,
        "action": action,
        "resource": resource,
        "resource_id": resource_id,
        "details": json.dumps(details) if details else None,
        "ip_address": ip_address,
        "user_agent": user_agent,
        "status": status,
        "severity": severity,
        "created_at": datetime.utcnow()
    }

def security_headers() -> Dict[str, str]:
    """Get standard security headers"""
    return {
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "X-XSS-Protection": "1; mode=block",
        "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Permissions-Policy": "geolocation=(), microphone=(), camera=()",
        "Content-Security-Policy": (
            "default-src 'self'; "
            "script-src 'self' 'unsafe-inline' 'unsafe-eval'; "
            "style-src 'self' 'unsafe-inline'; "
            "img-src 'self' data: https:; "
            "font-src 'self'; "
            "connect-src 'self'; "
            "media-src 'self'; "
            "object-src 'none'; "
            "child-src 'self'; "
            "frame-ancestors 'none'; "
            "base-uri 'self'; "
            "form-action 'self';"
        )
    }

def validate_json_payload(payload: str, max_size: int = 1024*1024) -> bool:
    """Validate JSON payload for security"""
    try:
        import json
        
        # Check size
        if len(payload) > max_size:
            return False
        
        # Parse JSON
        data = json.loads(payload)
        
        # Check for suspicious patterns
        dangerous_keys = [
            "__proto__", "constructor", "prototype",
            "eval", "Function", "setTimeout", "setInterval"
        ]
        
        def check_dict(d):
            if isinstance(d, dict):
                for key in d.keys():
                    if any(dangerous in str(key) for dangerous in dangerous_keys):
                        return False
                    check_dict(d[key])
            elif isinstance(d, list):
                for item in d:
                    check_dict(item)
        
        check_dict(data)
        return True
        
    except (json.JSONDecodeError, Exception):
        return False

def generate_session_token(user_id: str, session_data: Dict[str, Any]) -> str:
    """Generate secure session token"""
    payload = {
        "user_id": user_id,
        "data": session_data,
        "iat": datetime.utcnow(),
        "exp": datetime.utcnow() + timedelta(hours=8)  # 8 hours expiry
    }
    return jwt.encode(payload, "your-session-secret", algorithm="HS256")

def verify_session_token(token: str) -> Optional[Dict[str, Any]]:
    """Verify session token"""
    try:
        payload = jwt.decode(token, "your-session-secret", algorithms=["HS256"])
        return payload
    except (jwt.ExpiredSignatureError, jwt.JWTError):
        return None

def rate_limit_key_generator(request, identifier_type: str = "ip") -> str:
    """Generate rate limiting key based on identifier type"""
    client_ip = get_client_ip(request)
    user_id = getattr(request.state, 'user_id', None)
    
    if identifier_type == "user" and user_id:
        return f"user:{user_id}"
    elif identifier_type == "ip":
        return f"ip:{client_ip}"
    elif identifier_type == "user_ip" and user_id:
        return f"user_ip:{user_id}:{client_ip}"
    else:
        return f"ip:{client_ip}"

def create_mfa_backup_codes(email: str) -> List[str]:
    """Create backup codes for MFA"""
    codes = []
    for i in range(8):
        # Generate 8-digit backup code
        code = ''.join(secrets.choice(string.digits) for _ in range(8))
        # Create hash for storage
        hashed_code = create_secure_hash(f"{email}:{code}")
        codes.append(hashed_code)
    
    return codes

def verify_mfa_backup_code(email: str, code: str, stored_codes: List[str]) -> bool:
    """Verify MFA backup code"""
    for stored_code in stored_codes:
        if verify_secure_hash(f"{email}:{code}", stored_code):
            return True
    return False

def log_security_event(event_type: str, description: str, user_id: Optional[str] = None, 
                      ip_address: Optional[str] = None, details: Optional[Dict] = None):
    """Log security event (placeholder for actual implementation)"""
    # This would typically write to a security log or database
    print(f"SECURITY EVENT: {event_type} - {description}")
    if user_id:
        print(f"  User: {user_id}")
    if ip_address:
        print(f"  IP: {ip_address}")
    if details:
        print(f"  Details: {details}")

def send_email(to_email: str, subject: str, body: str, html_body: Optional[str] = None) -> bool:
    """Send email (placeholder implementation)"""
    # This is a placeholder implementation
    # In production, you would use a proper email service like SendGrid, Mailgun, etc.
    print(f"SENDING EMAIL:")
    print(f"  To: {to_email}")
    print(f"  Subject: {subject}")
    print(f"  Body: {body}")
    if html_body:
        print(f"  HTML Body: {html_body}")
    print("  ✅ Email sent successfully!")
    return True
