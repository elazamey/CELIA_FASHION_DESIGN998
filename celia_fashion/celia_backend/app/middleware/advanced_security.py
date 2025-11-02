import time
import json
import hashlib
import secrets
from typing import Dict, List, Set, Optional
from datetime import datetime, timedelta
from fastapi import Request, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response, JSONResponse
import redis
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, UserSession, SecurityAlert, AuditLog
from app.services.security_service import SecurityService
from app.utils.security_utils import (
    validate_ip_address, 
    generate_csrf_token, 
    validate_csrf_token,
    get_client_ip,
    get_user_agent
)

security_service = SecurityService()

class RateLimitStore:
    """In-memory rate limiting storage"""
    def __init__(self):
        self.requests: Dict[str, List[float]] = {}
        self.blocked_ips: Dict[str, float] = {}
        
    def is_rate_limited(self, identifier: str, limit: int, window: int) -> bool:
        """Check if identifier is rate limited"""
        now = time.time()
        
        if identifier in self.blocked_ips:
            if now < self.blocked_ips[identifier]:
                return True
            else:
                del self.blocked_ips[identifier]
        
        if identifier not in self.requests:
            self.requests[identifier] = []
        
        # Clean old requests
        self.requests[identifier] = [
            req_time for req_time in self.requests[identifier]
            if now - req_time < window
        ]
        
        # Check limit
        if len(self.requests[identifier]) >= limit:
            # Block for 1 hour
            self.blocked_ips[identifier] = now + 3600
            return True
        
        # Add current request
        self.requests[identifier].append(now)
        return False
    
    def get_remaining_requests(self, identifier: str, limit: int, window: int) -> int:
        """Get remaining requests for identifier"""
        now = time.time()
        
        if identifier not in self.requests:
            return limit
        
        # Clean old requests
        self.requests[identifier] = [
            req_time for req_time in self.requests[identifier]
            if now - req_time < window
        ]
        
        return max(0, limit - len(self.requests[identifier]))

class SuspiciousActivityDetector:
    """Detects suspicious user activities"""
    def __init__(self):
        self.failed_attempts: Dict[str, List[float]] = {}
        self.user_activities: Dict[str, List[Dict]] = {}
        self.suspicious_patterns: Set[str] = set()
        
    def record_failed_attempt(self, identifier: str):
        """Record failed login attempt"""
        now = time.time()
        if identifier not in self.failed_attempts:
            self.failed_attempts[identifier] = []
        
        self.failed_attempts[identifier].append(now)
        
        # Keep only attempts from last hour
        self.failed_attempts[identifier] = [
            attempt for attempt in self.failed_attempts[identifier]
            if now - attempt < 3600
        ]
        
        # Check for suspicious pattern
        if len(self.failed_attempts[identifier]) >= 10:
            self.suspicious_patterns.add(identifier)
    
    def record_successful_activity(self, identifier: str):
        """Reset failed attempts on successful activity"""
        if identifier in self.failed_attempts:
            del self.failed_attempts[identifier]
        self.suspicious_patterns.discard(identifier)
    
    def is_suspicious(self, identifier: str) -> bool:
        """Check if identifier shows suspicious activity"""
        return identifier in self.suspicious_patterns
    
    def get_failed_attempts_count(self, identifier: str) -> int:
        """Get number of recent failed attempts"""
        now = time.time()
        if identifier not in self.failed_attempts:
            return 0
        
        recent_attempts = [
            attempt for attempt in self.failed_attempts[identifier]
            if now - attempt < 3600
        ]
        return len(recent_attempts)

class AdvancedSecurityMiddleware(BaseHTTPMiddleware):
    """Advanced security middleware for comprehensive protection"""
    
    def __init__(self, app):
        super().__init__(app)
        self.rate_limit_store = RateLimitStore()
        self.suspicious_detector = SuspiciousActivityDetector()
        self.csrf_tokens: Dict[str, str] = {}
        self.blocked_ips: Set[str] = set()
        self.whitelisted_ips: Set[str] = set()
        self.security_config = {
            "rate_limiting": {
                "general": {"requests": 1000, "window": 3600},  # 1000/hour
                "login": {"requests": 5, "window": 900},        # 5/15min
                "admin": {"requests": 100, "window": 3600},      # 100/hour
                "api": {"requests": 10000, "window": 3600},      # 10000/hour
            },
            "ip_blocking": {
                "max_failed_attempts": 20,
                "block_duration": 7200,  # 2 hours
                "auto_block": True,
            },
            "session": {
                "max_duration": 28800,  # 8 hours
                "max_concurrent": 3,
                "refresh_threshold": 1800,  # 30 minutes
            },
            "headers": {
                "security": True,
                "cors": True,
                "content_type": True,
            }
        }
    
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        client_ip = get_client_ip(request)
        user_agent = get_user_agent(request)
        
        # Skip security checks for health endpoints
        if request.url.path in ["/health", "/docs", "/redoc"]:
            response = await call_next(request)
            return self._add_security_headers(response, client_ip)
        
        try:
            # 1. IP Blocking Check
            if await self._is_ip_blocked(client_ip):
                await self._log_security_event(
                    "ip_blocked", 
                    f"Blocked IP attempted access: {client_ip}",
                    severity="high",
                    ip_address=client_ip
                )
                return JSONResponse(
                    status_code=status.HTTP_403_FORBIDDEN,
                    content={"detail": "Access denied"}
                )
            
            # 2. Rate Limiting
            await self._check_rate_limit(request, client_ip)
            
            # 3. CSRF Protection
            await self._check_csrf_protection(request)
            
            # 4. Request Validation
            await self._validate_request(request, client_ip)
            
            # 5. Process request
            response = await call_next(request)
            
            # 6. Post-request security measures
            await self._process_successful_request(request, client_ip)
            
            # 7. Add security headers
            response = self._add_security_headers(response, client_ip)
            
            # 8. Log the request
            await self._log_request(request, response, client_ip, user_agent, time.time() - start_time)
            
            return response
            
        except HTTPException as e:
            # Log failed request
            await self._log_failed_request(request, client_ip, user_agent, e.detail)
            raise
        except Exception as e:
            # Log unexpected error
            await self._log_security_event(
                "security_error",
                f"Security middleware error: {str(e)}",
                severity="critical",
                ip_address=client_ip
            )
            return JSONResponse(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                content={"detail": "Internal server error"}
            )
    
    async def _is_ip_blocked(self, client_ip: str) -> bool:
        """Check if IP is blocked"""
        # Check in-memory blocked IPs
        if client_ip in self.blocked_ips:
            return True
        
        # Check in database
        db = next(get_db())
        try:
            blocked_alerts = db.query(SecurityAlert).filter(
                SecurityAlert.type == "ip_blocked",
                SecurityAlert.resolved == False,
                SecurityAlert.created_at > datetime.utcnow() - timedelta(hours=24)
            ).all()
            
            for alert in blocked_alerts:
                if client_ip in alert.source:
                    self.blocked_ips.add(client_ip)
                    return True
                    
        except Exception:
            pass
        finally:
            db.close()
        
        return False
    
    async def _check_rate_limit(self, request: Request, client_ip: str):
        """Check rate limiting"""
        # Determine rate limit based on endpoint
        if "/login" in request.url.path:
            limit_type = "login"
        elif "/admin" in request.url.path:
            limit_type = "admin"
        elif "/api/" in request.url.path:
            limit_type = "api"
        else:
            limit_type = "general"
        
        limit_config = self.security_config["rate_limiting"][limit_type]
        identifier = f"{client_ip}:{limit_type}"
        
        if self.rate_limit_store.is_rate_limited(
            identifier, 
            limit_config["requests"], 
            limit_config["window"]
        ):
            await self._log_security_event(
                "rate_limit_exceeded",
                f"Rate limit exceeded for {client_ip} on {limit_type}",
                severity="medium",
                ip_address=client_ip
            )
            
            # Auto-block if too many violations
            failed_attempts = self.suspicious_detector.get_failed_attempts_count(client_ip)
            if failed_attempts >= self.security_config["ip_blocking"]["max_failed_attempts"]:
                await self._block_ip(client_ip)
            
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Rate limit exceeded"
            )
    
    async def _check_csrf_protection(self, request: Request):
        """Check CSRF token for state-changing requests"""
        if request.method in ["POST", "PUT", "PATCH", "DELETE"]:
            # Skip CSRF for API endpoints with proper authentication
            if "/api/" not in request.url.path:
                return
            
            # Get CSRF token from header or cookie
            csrf_token = request.headers.get("X-CSRF-Token") or request.cookies.get("csrf_token")
            
            if not csrf_token:
                await self._log_security_event(
                    "csrf_missing",
                    "CSRF token missing",
                    severity="medium",
                    ip_address=get_client_ip(request)
                )
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="CSRF token required"
                )
            
            # Validate CSRF token
            if not validate_csrf_token(csrf_token):
                await self._log_security_event(
                    "csrf_invalid",
                    "Invalid CSRF token",
                    severity="high",
                    ip_address=get_client_ip(request)
                )
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Invalid CSRF token"
                )
    
    async def _validate_request(self, request: Request, client_ip: str):
        """Validate request for security threats"""
        # Check for SQL injection patterns
        body_content = ""
        if request.method in ["POST", "PUT", "PATCH"]:
            try:
                body_content = await request.body()
                body_str = body_content.decode() if body_content else ""
                
                # Simple SQL injection detection
                dangerous_patterns = [
                    "' OR", "UNION SELECT", "DROP TABLE", "INSERT INTO",
                    "UPDATE SET", "DELETE FROM", "ALTER TABLE"
                ]
                
                for pattern in dangerous_patterns:
                    if pattern.upper() in body_str.upper():
                        await self._log_security_event(
                            "sql_injection_attempt",
                            f"Potential SQL injection from {client_ip}",
                            severity="critical",
                            ip_address=client_ip
                        )
                        await self._block_ip(client_ip)
                        raise HTTPException(
                            status_code=status.HTTP_403_FORBIDDEN,
                            detail="Request blocked for security reasons"
                        )
            except Exception:
                pass
        
        # Check for XSS patterns
        if body_content:
            try:
                body_str = body_content.decode()
                xss_patterns = [
                    "<script", "javascript:", "vbscript:",
                    "onload=", "onerror=", "onclick="
                ]
                
                for pattern in xss_patterns:
                    if pattern.lower() in body_str.lower():
                        await self._log_security_event(
                            "xss_attempt",
                            f"Potential XSS from {client_ip}",
                            severity="high",
                            ip_address=client_ip
                        )
                        raise HTTPException(
                            status_code=status.HTTP_400_BAD_REQUEST,
                            detail="Malicious content detected"
                        )
            except Exception:
                pass
        
        # Check request size
        content_length = request.headers.get("content-length")
        if content_length and int(content_length) > 10 * 1024 * 1024:  # 10MB
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="Request too large"
            )
    
    async def _process_successful_request(self, request: Request, client_ip: str):
        """Process successful request for security tracking"""
        if request.url.path == "/api/auth/login":
            self.suspicious_detector.record_successful_activity(client_ip)
        
        # Refresh session if user is authenticated
        if hasattr(request.state, 'user'):
            await self._refresh_user_session(request.state.user, client_ip)
    
    def _add_security_headers(self, response: Response, client_ip: str) -> Response:
        """Add security headers to response"""
        # Security headers
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["X-Permitted-Cross-Domain-Policies"] = "none"
        
        # CSP header for additional XSS protection
        csp = (
            "default-src 'self'; "
            "script-src 'self' 'unsafe-inline'; "
            "style-src 'self' 'unsafe-inline'; "
            "img-src 'self' data: https:; "
            "font-src 'self'; "
            "connect-src 'self'; "
            "frame-ancestors 'none';"
        )
        response.headers["Content-Security-Policy"] = csp
        
        # Add rate limit headers if applicable
        if hasattr(response, 'rate_limit_remaining'):
            response.headers["X-RateLimit-Limit"] = str(response.rate_limit_limit)
            response.headers["X-RateLimit-Remaining"] = str(response.rate_limit_remaining)
            response.headers["X-RateLimit-Reset"] = str(response.rate_limit_reset)
        
        return response
    
    async def _log_request(self, request: Request, response: Response, 
                          client_ip: str, user_agent: str, duration: float):
        """Log request for audit purposes"""
        try:
            db = next(get_db())
            
            # Only log significant requests
            if (request.url.path.startswith("/admin") or 
                request.method in ["POST", "PUT", "PATCH", "DELETE"] or
                response.status_code >= 400):
                
                audit_log = AuditLog(
                    user_id=getattr(request.state, 'user_id', None),
                    action=f"{request.method} {request.url.path}",
                    resource=request.url.path.split('/')[2] if len(request.url.path.split('/')) > 2 else "unknown",
                    ip_address=client_ip,
                    user_agent=user_agent,
                    status="success" if response.status_code < 400 else "failed",
                    severity="low" if response.status_code < 400 else "medium",
                    duration=duration
                )
                
                db.add(audit_log)
                db.commit()
                
        except Exception as e:
            print(f"Failed to log request: {e}")
        finally:
            db.close()
    
    async def _log_failed_request(self, request: Request, client_ip: str, 
                                user_agent: str, error: str):
        """Log failed request"""
        await self._log_security_event(
            "request_failed",
            f"Failed request from {client_ip}: {error}",
            severity="medium",
            ip_address=client_ip
        )
    
    async def _log_security_event(self, event_type: str, description: str, 
                                severity: str, ip_address: str, **kwargs):
        """Log security event"""
        try:
            db = next(get_db())
            
            alert = SecurityAlert(
                type=event_type,
                title=event_type.replace("_", " ").title(),
                description=description,
                severity=severity,
                source=f"IP: {ip_address}",
                details=json.dumps(kwargs)
            )
            
            db.add(alert)
            db.commit()
            
        except Exception as e:
            print(f"Failed to log security event: {e}")
        finally:
            db.close()
    
    async def _block_ip(self, client_ip: str):
        """Block an IP address"""
        self.blocked_ips.add(client_ip)
        
        # Log the blocking
        await self._log_security_event(
            "ip_blocked",
            f"IP address {client_ip} blocked due to suspicious activity",
            severity="high",
            ip_address=client_ip
        )
        
        # Add to database
        try:
            db = next(get_db())
            alert = SecurityAlert(
                type="ip_blocked",
                title="IP Address Blocked",
                description=f"IP {client_ip} blocked by security system",
                source=f"IP: {client_ip}",
                severity="high"
            )
            db.add(alert)
            db.commit()
        except Exception as e:
            print(f"Failed to save IP block to database: {e}")
        finally:
            db.close()
    
    async def _refresh_user_session(self, user: User, client_ip: str):
        """Refresh user session"""
        try:
            db = next(get_db())
            
            # Find active session for user
            session = db.query(UserSession).filter(
                UserSession.user_id == user.id,
                UserSession.is_active == True
            ).first()
            
            if session:
                session.last_activity = datetime.utcnow()
                session.ip_address = client_ip
                db.commit()
                
        except Exception as e:
            print(f"Failed to refresh session: {e}")
        finally:
            db.close()
    
    def add_to_whitelist(self, ip_address: str):
        """Add IP to whitelist"""
        self.whitelisted_ips.add(ip_address)
    
    def remove_from_whitelist(self, ip_address: str):
        """Remove IP from whitelist"""
        self.whitelisted_ips.discard(ip_address)
    
    def get_blocked_ips(self) -> List[str]:
        """Get list of blocked IPs"""
        return list(self.blocked_ips)
    
    def get_rate_limit_stats(self, identifier: str, limit_type: str) -> Dict[str, int]:
        """Get rate limiting statistics"""
        limit_config = self.security_config["rate_limiting"][limit_type]
        remaining = self.rate_limit_store.get_remaining_requests(
            identifier, 
            limit_config["requests"], 
            limit_config["window"]
        )
        
        return {
            "limit": limit_config["requests"],
            "remaining": remaining,
            "reset_time": limit_config["window"]
        }