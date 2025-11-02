import json
import secrets
import string
from datetime import datetime, timedelta
from typing import List, Dict, Optional, Any
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_

from app.models import User, Role, Permission, AuditLog, SecurityAlert, UserSession
from app.utils.security_utils import (
    hash_password, generate_2fa_secret, verify_2fa_token,
    create_audit_log_data, generate_backup_codes,
    get_client_ip, mask_sensitive_data
)
from app.services.session_service import SessionService

class SecurityService:
    """Advanced security service for comprehensive security management"""
    
    def __init__(self):
        self.session_service = SessionService()
        self.failed_login_attempts = {}
        self.suspicious_activities = {}
        self.blocked_ips = set()
        self.security_settings = {
            "two_factor_enabled": True,
            "password_policy": {
                "min_length": 8,
                "require_uppercase": True,
                "require_lowercase": True,
                "require_numbers": True,
                "require_symbols": False,
                "prevent_reuse": 5,
                "expiry_days": 90
            },
            "session_settings": {
                "max_duration": 480,  # minutes
                "concurrent_sessions": 3,
                "remember_me_duration": 30,  # days
                "session_timeout_warning": 15  # minutes
            },
            "ip_restrictions": {
                "enabled": False,
                "allowed_ips": [],
                "blocked_ips": []
            },
            "security_alerts": {
                "failed_logins": True,
                "new_device_logins": True,
                "password_changes": True,
                "admin_actions": True
            }
        }
    
    def authenticate_user(self, email: str, password: str, ip_address: str, 
                         user_agent: str, db: Session) -> Dict[str, Any]:
        """Authenticate user with security checks"""
        # Rate limiting check
        if self._is_rate_limited(ip_address, "login"):
            self._create_security_alert(
                "rate_limit_exceeded", 
                f"Login rate limit exceeded for IP {ip_address}",
                "medium",
                ip_address
            )
            return {"success": False, "error": "Too many login attempts"}
        
        # Find user
        user = db.query(User).filter(User.email == email).first()
        
        if not user or not self._verify_password(password, user.password_hash):
            # Record failed attempt
            self._record_failed_login_attempt(ip_address)
            
            # Log failed login
            self.log_audit(
                user_id=user.id if user else None,
                action="login_failed",
                resource="auth",
                details={"email": email},
                ip_address=ip_address,
                user_agent=user_agent,
                status="failed",
                severity="medium"
            )
            
            # Check for suspicious activity
            if self._is_suspicious_login(email, ip_address):
                self._create_security_alert(
                    "suspicious_login",
                    f"Suspicious login pattern detected for {email} from {ip_address}",
                    "high",
                    ip_address
                )
            
            return {"success": False, "error": "Invalid credentials"}
        
        # Check if user is active
        if not user.is_active:
            self._create_security_alert(
                "inactive_user_login",
                f"Login attempt by inactive user: {email}",
                "medium",
                ip_address
            )
            return {"success": False, "error": "Account is inactive"}
        
        # Two-factor authentication check
        if user.two_factor_enabled:
            return {"success": False, "requires_2fa": True, "user_id": user.id}
        
        # Successful login
        self._clear_failed_attempts(ip_address)
        return {"success": True, "user": user}
    
    def verify_2fa(self, user_id: str, token: str, ip_address: str, 
                  user_agent: str, db: Session) -> Dict[str, Any]:
        """Verify two-factor authentication"""
        user = db.query(User).get(user_id)
        if not user:
            return {"success": False, "error": "User not found"}
        
        if not verify_2fa_token(user.two_factor_secret, token):
            # Log failed 2FA attempt
            self.log_audit(
                user_id=user_id,
                action="2fa_failed",
                resource="auth",
                details={"user_agent": user_agent},
                ip_address=ip_address,
                user_agent=user_agent,
                status="failed",
                severity="high"
            )
            
            self._create_security_alert(
                "2fa_failed",
                f"Failed 2FA attempt for user {user.email} from {ip_address}",
                "high",
                ip_address
            )
            
            return {"success": False, "error": "Invalid 2FA token"}
        
        # Successful 2FA
        self._clear_failed_attempts(ip_address)
        return {"success": True, "user": user}
    
    def create_user_session(self, user: User, ip_address: str, 
                           user_agent: str, db: Session) -> Dict[str, Any]:
        """Create new user session"""
        # Check concurrent sessions limit
        active_sessions = db.query(UserSession).filter(
            UserSession.user_id == user.id,
            UserSession.is_active == True
        ).count()
        
        if active_sessions >= self.security_settings["session_settings"]["concurrent_sessions"]:
            # Terminate oldest session
            oldest_session = db.query(UserSession).filter(
                UserSession.user_id == user.id,
                UserSession.is_active == True
            ).order_by(UserSession.created_at).first()
            
            if oldest_session:
                oldest_session.is_active = False
                oldest_session.ended_at = datetime.utcnow()
        
        # Create new session
        session = UserSession(
            user_id=user.id,
            ip_address=ip_address,
            user_agent=user_agent,
            token=secrets.token_urlsafe(32),
            is_active=True,
            expires_at=datetime.utcnow() + timedelta(minutes=self.security_settings["session_settings"]["max_duration"])
        )
        
        db.add(session)
        db.commit()
        db.refresh(session)
        
        # Log session creation
        self.log_audit(
            user_id=user.id,
            action="session_created",
            resource="session",
            resource_id=session.id,
            details={"ip_address": ip_address},
            ip_address=ip_address,
            user_agent=user_agent,
            status="success",
            severity="low"
        )
        
        return {
            "success": True,
            "session": {
                "id": session.id,
                "token": session.token,
                "expires_at": session.expires_at.isoformat()
            }
        }
    
    def validate_session(self, token: str, db: Session) -> Optional[User]:
        """Validate user session"""
        session = db.query(UserSession).filter(
            UserSession.token == token,
            UserSession.is_active == True,
            UserSession.expires_at > datetime.utcnow()
        ).first()
        
        if not session:
            return None
        
        # Update last activity
        session.last_activity = datetime.utcnow()
        db.commit()
        
        return session.user
    
    def terminate_session(self, session_token: str, user_id: str, 
                         ip_address: str, db: Session):
        """Terminate user session"""
        session = db.query(UserSession).filter(
            UserSession.token == session_token,
            UserSession.user_id == user_id
        ).first()
        
        if session:
            session.is_active = False
            session.ended_at = datetime.utcnow()
            db.commit()
            
            # Log session termination
            self.log_audit(
                user_id=user_id,
                action="session_terminated",
                resource="session",
                resource_id=session.id,
                details={"reason": "manual_termination"},
                ip_address=ip_address,
                status="success",
                severity="low"
            )
    
    def log_audit(self, user_id: Optional[str], action: str, resource: str,
                  resource_id: Optional[str] = None, details: Optional[Dict = None],
                  ip_address: Optional[str] = None, user_agent: Optional[str] = None,
                  status: str = "success", severity: str = "low"):
        """Create audit log entry"""
        try:
            # This would typically be done asynchronously
            audit_data = create_audit_log_data(
                user_id=user_id,
                action=action,
                resource=resource,
                resource_id=resource_id,
                details=details,
                ip_address=ip_address,
                user_agent=user_agent,
                status=status,
                severity=severity
            )
            # In production, this would be stored in the database
            print(f"AUDIT LOG: {json.dumps(audit_data, default=str)}")
            
        except Exception as e:
            print(f"Failed to create audit log: {e}")
    
    def create_security_alert(self, alert_type: str, description: str, 
                             severity: str, ip_address: str, 
                             affected_user: Optional[str] = None):
        """Create security alert"""
        try:
            alert_data = {
                "type": alert_type,
                "title": alert_type.replace("_", " ").title(),
                "description": description,
                "severity": severity,
                "source": f"IP: {ip_address}",
                "affected_user": affected_user,
                "created_at": datetime.utcnow()
            }
            
            print(f"SECURITY ALERT: {json.dumps(alert_data)}")
            
            # In production, this would be stored in the database
            # and potentially trigger notifications
            
        except Exception as e:
            print(f"Failed to create security alert: {e}")
    
    def check_security_threats(self, user: User, ip_address: str, 
                              user_agent: str, db: Session) -> List[str]:
        """Check for security threats and return warnings"""
        threats = []
        
        # Check for login from new IP
        if ip_address not in [session.ip_address for session in user.sessions]:
            threats.append("login_from_new_ip")
            
            if self.security_settings["security_alerts"]["new_device_logins"]:
                self.create_security_alert(
                    "new_device_login",
                    f"User {user.email} logged in from new IP: {ip_address}",
                    "medium",
                    ip_address,
                    user.id
                )
        
        # Check for concurrent logins from different IPs
        active_sessions = [s for s in user.sessions if s.is_active and s.ip_address != ip_address]
        if active_sessions:
            threats.append("concurrent_different_ip_logins")
        
        # Check for password change in last 24 hours
        recent_password_changes = db.query(AuditLog).filter(
            and_(
                AuditLog.user_id == user.id,
                AuditLog.action == "password_changed",
                AuditLog.created_at > datetime.utcnow() - timedelta(days=1)
            )
        ).count()
        
        if recent_password_changes > 0:
            threats.append("recent_password_change")
        
        return threats
    
    def enforce_password_policy(self, password: str) -> Dict[str, Any]:
        """Enforce password policy"""
        policy = self.security_settings["password_policy"]
        errors = []
        
        # Length check
        if len(password) < policy["min_length"]:
            errors.append(f"Password must be at least {policy['min_length']} characters long")
        
        # Character type checks
        if policy["require_uppercase"] and not any(c.isupper() for c in password):
            errors.append("Password must contain at least one uppercase letter")
        
        if policy["require_lowercase"] and not any(c.islower() for c in password):
            errors.append("Password must contain at least one lowercase letter")
        
        if policy["require_numbers"] and not any(c.isdigit() for c in password):
            errors.append("Password must contain at least one number")
        
        if policy["require_symbols"] and not any(c in "!@#$%^&*(),.?\":{}|<>" for c in password):
            errors.append("Password must contain at least one symbol")
        
        # Common passwords check
        common_passwords = ["password", "123456", "qwerty", "admin", "letmein"]
        if password.lower() in common_passwords:
            errors.append("Password is too common")
        
        # Repeated characters check
        if any(password[i] == password[i+1] == password[i+2] for i in range(len(password)-2)):
            errors.append("Password contains repeated characters")
        
        return {
            "valid": len(errors) == 0,
            "errors": errors
        }
    
    def generate_2fa_setup(self, user: User) -> Dict[str, Any]:
        """Generate 2FA setup data"""
        secret = generate_2fa_secret()
        qr_code = self._generate_qr_code(user.email, secret)
        backup_codes = generate_backup_codes()
        
        return {
            "secret": secret,
            "qr_code": qr_code,
            "backup_codes": backup_codes
        }
    
    def enable_2fa(self, user_id: str, secret: str, token: str, db: Session) -> bool:
        """Enable 2FA for user"""
        if not verify_2fa_token(secret, token):
            return False
        
        user = db.query(User).get(user_id)
        if not user:
            return False
        
        user.two_factor_enabled = True
        user.two_factor_secret = secret
        db.commit()
        
        self.log_audit(
            user_id=user_id,
            action="2fa_enabled",
            resource="security",
            details={"method": "totp"},
            status="success",
            severity="medium"
        )
        
        return True
    
    def disable_2fa(self, user_id: str, db: Session) -> bool:
        """Disable 2FA for user"""
        user = db.query(User).get(user_id)
        if not user:
            return False
        
        user.two_factor_enabled = False
        user.two_factor_secret = None
        db.commit()
        
        self.log_audit(
            user_id=user_id,
            action="2fa_disabled",
            resource="security",
            status="success",
            severity="high"
        )
        
        return True
    
    def get_blocked_ips(self) -> List[str]:
        """Get list of blocked IP addresses"""
        return list(self.blocked_ips)
    
    def block_ip(self, ip_address: str, reason: str = "Manual block"):
        """Block an IP address"""
        self.blocked_ips.add(ip_address)
        
        self.create_security_alert(
            "ip_blocked",
            f"IP {ip_address} blocked: {reason}",
            "high",
            ip_address
        )
    
    def unblock_ip(self, ip_address: str):
        """Unblock an IP address"""
        self.blocked_ips.discard(ip_address)
    
    def get_security_statistics(self, db: Session) -> Dict[str, Any]:
        """Get security statistics"""
        now = datetime.utcnow()
        yesterday = now - timedelta(days=1)
        week_ago = now - timedelta(days=7)
        
        # Failed login attempts in last 24 hours
        failed_logins = db.query(AuditLog).filter(
            and_(
                AuditLog.action == "login_failed",
                AuditLog.created_at >= yesterday
            )
        ).count()
        
        # Active sessions
        active_sessions = db.query(UserSession).filter(
            UserSession.is_active == True
        ).count()
        
        # 2FA adoption
        users_with_2fa = db.query(User).filter(
            User.two_factor_enabled == True
        ).count()
        
        total_users = db.query(User).count()
        
        # Security alerts
        critical_alerts = db.query(SecurityAlert).filter(
            and_(
                SecurityAlert.severity == "critical",
                SecurityAlert.created_at >= week_ago
            )
        ).count()
        
        return {
            "failed_logins_24h": failed_logins,
            "active_sessions": active_sessions,
            "2fa_adoption_rate": (users_with_2fa / total_users * 100) if total_users > 0 else 0,
            "critical_alerts_7d": critical_alerts,
            "total_blocked_ips": len(self.blocked_ips)
        }
    
    def _verify_password(self, password: str, password_hash: str) -> bool:
        """Verify password against hash"""
        # This would use the actual password verification logic
        return password_hash == password  # Simplified for example
    
    def _is_rate_limited(self, identifier: str, rate_type: str) -> bool:
        """Check if identifier is rate limited"""
        # Implementation would depend on storage mechanism (Redis, database, etc.)
        return False  # Simplified for example
    
    def _record_failed_login_attempt(self, ip_address: str):
        """Record failed login attempt for rate limiting"""
        if ip_address not in self.failed_login_attempts:
            self.failed_login_attempts[ip_address] = []
        
        self.failed_login_attempts[ip_address].append(datetime.utcnow())
        
        # Clean old attempts
        cutoff = datetime.utcnow() - timedelta(hours=1)
        self.failed_login_attempts[ip_address] = [
            attempt for attempt in self.failed_login_attempts[ip_address]
            if attempt > cutoff
        ]
        
        # Check if should be blocked
        if len(self.failed_login_attempts[ip_address]) >= 20:  # 20 attempts per hour
            self.block_ip(ip_address, "Too many failed login attempts")
    
    def _clear_failed_attempts(self, ip_address: str):
        """Clear failed login attempts after successful login"""
        self.failed_login_attempts.pop(ip_address, None)
    
    def _is_suspicious_login(self, email: str, ip_address: str) -> bool:
        """Check for suspicious login patterns"""
        # This would implement more sophisticated pattern detection
        return False  # Simplified for example
    
    def _generate_qr_code(self, email: str, secret: str) -> str:
        """Generate QR code for 2FA setup"""
        # This would use a QR code generation library
        return f"data:image/png;base64,..."  # Simplified for example
    
    def get_security_settings(self) -> Dict[str, Any]:
        """Get current security settings"""
        return self.security_settings
    
    def update_security_settings(self, settings: Dict[str, Any]):
        """Update security settings"""
        self.security_settings.update(settings)
    
    def create_backup_codes(self, user: User, db: Session) -> List[str]:
        """Generate backup codes for user"""
        backup_codes = generate_backup_codes()
        
        # Store hashed versions
        user.backup_codes = json.dumps([
            self._hash_backup_code(code) for code in backup_codes
        ])
        db.commit()
        
        return backup_codes
    
    def verify_backup_code(self, user: User, code: str, db: Session) -> bool:
        """Verify backup code"""
        if not user.backup_codes:
            return False
        
        try:
            stored_codes = json.loads(user.backup_codes)
            for stored_code in stored_codes:
                if self._verify_backup_code(code, stored_code):
                    return True
        except:
            pass
        
        return False
    
    def _hash_backup_code(self, code: str) -> str:
        """Hash backup code for storage"""
        # This would use proper hashing
        return f"hash_{code}"
    
    def _verify_backup_code(self, code: str, stored_hash: str) -> bool:
        """Verify backup code against stored hash"""
        # This would use proper verification
        return code in stored_hash
    
    def cleanup_expired_sessions(self, db: Session):
        """Clean up expired sessions"""
        now = datetime.utcnow()
        expired_sessions = db.query(UserSession).filter(
            and_(
                UserSession.is_active == True,
                UserSession.expires_at < now
            )
        ).all()
        
        for session in expired_sessions:
            session.is_active = False
            session.ended_at = now
        
        db.commit()
        
        # Log cleanup
        self.log_audit(
            action="session_cleanup",
            resource="system",
            details={"cleaned_sessions": len(expired_sessions)},
            status="success",
            severity="low"
        )