"""
Middleware الأمان المتطور - Advanced Security Middleware
=====================================================
middleware شامل للحماية المتقدمة مع جميع أنواع الحماية المطلوبة
"""

import time
import json
import secrets
import hashlib
import re
import asyncio
from typing import Dict, List, Set, Optional, Any, Union, Callable
from datetime import datetime, timedelta
from fastapi import Request, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response, JSONResponse
from starlette.datastructures import Headers
import redis
import ipaddress

from app.utils.security_utils import (
    get_client_ip, get_user_agent, validate_ip_address,
    security_headers, validate_json_payload,
    generate_csrf_token, validate_csrf_token,
    sanitize_filename, mask_sensitive_data
)
from app.utils.audit_logger import (
    audit_logger, log_security_event, log_user_action,
    AuditAction, AuditResource, AuditSeverity, AuditContext
)
from app.services.auth_service import auth_service, validate_user_session

class RateLimitStore:
    """متجر معدل الوصول المحسن"""
    
    def __init__(self):
        self.requests: Dict[str, Dict[str, List[float]]] = {}
        self.blocked_ips: Dict[str, float] = {}
        self.whitelisted_ips: Set[str] = set()
        
        # إعدادات معدل الوصول
        self.rate_configs = {
            "general": {
                "requests": 1000,
                "window": 3600,  # 1 hour
                "burst": 100  # burst limit
            },
            "login": {
                "requests": 5,
                "window": 900,  # 15 minutes
                "burst": 3
            },
            "api": {
                "requests": 10000,
                "window": 3600,
                "burst": 1000
            },
            "admin": {
                "requests": 500,
                "window": 3600,
                "burst": 50
            },
            "upload": {
                "requests": 50,
                "window": 3600,
                "burst": 10
            },
            "search": {
                "requests": 200,
                "window": 3600,
                "burst": 20
            }
        }
    
    def is_rate_limited(
        self, 
        identifier: str, 
        rate_type: str,
        user_role: str = "user"
    ) -> tuple[bool, Dict[str, int]]:
        """فحص معدل الوصول مع تفاصيل"""
        
        if identifier in self.whitelisted_ips:
            return False, {"remaining": 999, "reset": 0}
        
        if identifier in self.blocked_ips:
            block_time = self.blocked_ips[identifier]
            if time.time() < block_time:
                return True, {"remaining": 0, "reset": int(block_time - time.time())}
            else:
                del self.blocked_ips[identifier]
        
        config = self.rate_configs.get(rate_type, self.rate_configs["general"])
        
        # ضبط الحدود حسب دور المستخدم
        if user_role == "admin":
            config = {
                "requests": config["requests"] * 2,
                "window": config["window"],
                "burst": config["burst"] * 2
            }
        
        if identifier not in self.requests:
            self.requests[identifier] = {rate_type: []}
        elif rate_type not in self.requests[identifier]:
            self.requests[identifier][rate_type] = []
        
        now = time.time()
        window_start = now - config["window"]
        
        # تنظيف الطلبات القديمة
        self.requests[identifier][rate_type] = [
            req_time for req_time in self.requests[identifier][rate_type]
            if req_time > window_start
        ]
        
        current_requests = len(self.requests[identifier][rate_type])
        
        # فحص الحد العادي
        if current_requests >= config["requests"]:
            # حجب لمدة 1 ساعة
            self.blocked_ips[identifier] = now + 3600
            return True, {"remaining": 0, "reset": 3600}
        
        # فحص الحد الفوري (burst)
        recent_requests = [
            req_time for req_time in self.requests[identifier][rate_type]
            if req_time > now - 60  # آخر دقيقة
        ]
        
        if len(recent_requests) >= config["burst"]:
            # حجب لمدة 15 دقيقة
            self.blocked_ips[identifier] = now + 900
            return True, {"remaining": 0, "reset": 900}
        
        # إضافة الطلب الحالي
        self.requests[identifier][rate_type].append(now)
        
        remaining = max(0, config["requests"] - current_requests - 1)
        reset_time = config["window"]
        
        return False, {"remaining": remaining, "reset": reset_time}
    
    def get_rate_info(self, identifier: str, rate_type: str) -> Dict[str, int]:
        """الحصول على معلومات معدل الوصول"""
        
        config = self.rate_configs.get(rate_type, self.rate_configs["general"])
        now = time.time()
        window_start = now - config["window"]
        
        if identifier not in self.requests or rate_type not in self.requests[identifier]:
            return {
                "limit": config["requests"],
                "remaining": config["requests"],
                "reset": config["window"]
            }
        
        # حساب الطلبات الحالية
        current_requests = len([
            req_time for req_time in self.requests[identifier][rate_type]
            if req_time > window_start
        ])
        
        return {
            "limit": config["requests"],
            "remaining": max(0, config["requests"] - current_requests),
            "reset": config["window"]
        }
    
    def block_ip(self, ip: str, duration: int = 3600, reason: str = "Security violation"):
        """حجب عنوان IP"""
        self.blocked_ips[ip] = time.time() + duration
    
    def whitelist_ip(self, ip: str):
        """إضافة IP إلى القائمة البيضاء"""
        self.whitelisted_ips.add(ip)
    
    def remove_from_whitelist(self, ip: str):
        """إزالة IP من القائمة البيضاء"""
        self.whitelisted_ips.discard(ip)

class ThreatDetector:
    """كاشف التهديدات المتطور"""
    
    def __init__(self):
        # أنماط الهجمات المعروفة
        self.sql_injection_patterns = [
            r"(\bunion\b\s+select\b)",
            r"(\bor\b\s+['\"].*=['\"])",
            r"(\bdrop\s+table\b)",
            r"(\binsert\s+into\b)",
            r"(\bupdate\s+set\b)",
            r"(\bdelete\s+from\b)",
            r"(\balter\s+table\b)",
            r"(\bcreate\s+table\b)",
            r"(\bexec\b\s*\()",
            r"(\bexecute\b\s*\()",
            r"(';\s*--)",
            r"(';--)",
            r"(\bor\s+1=1)",
            r"(\band\s+1=1)"
        ]
        
        self.xss_patterns = [
            r"(<script\b[^>]*>.*?</script>)",
            r"(javascript:)",
            r"(vbscript:)",
            r"(onload\s*=)",
            r"(onerror\s*=)",
            r"(onclick\s*=)",
            r"(onmouseover\s*=)",
            r"(<iframe\b)",
            r"(<object\b)",
            r"(<embed\b)",
            r"(<form\b[^>]*action\s*=)",
            r"(<link\b[^>]*href\s*=)",
            r"(<style\b)",
            r"(<img\b[^>]*src\s*=)",
            r"(<svg\b[^>]*onload\s*=)"
        ]
        
        self.path_traversal_patterns = [
            r"(\.\./)",
            r"(\.\.\\)",
            r"(\.\.%2f)",
            r"(\.\.%5c)",
            r"(%2e%2e%2f)",
            r"(%2e%2e%5c)",
            r"(..%252f)",
            r"(..%255c)"
        ]
        
        self.command_injection_patterns = [
            r"(;|\|\||&&)\s*(cat|ls|pwd|whoami|id|uname)",
            r"(;|\|\||&&)\s*(rm|del|format|fdisk)",
            r"(;|\|\||&&)\s*(wget|curl|nc|netcat)",
            r"(;|\|\||&&)\s*(bash|sh|cmd|powershell)"
        ]
        
        self.malicious_file_patterns = [
            r"(\.php\b.*\?)",
            r"(\.asp\b.*\?)",
            r"(\.jsp\b.*\?)",
            r"(\.exe\b)",
            r"(\.bat\b)",
            r"(\.cmd\b)",
            r"(\.scr\b)",
            r"(\.vbs\b)",
            r"(\.jar\b)"
        ]
        
        # مصادر التهديدات المعروفة
        self.malicious_ips: Set[str] = set()
        self.suspicious_user_agents: Set[str] = set()
        self.geo_blocked_countries: Set[str] = set()
    
    def detect_sql_injection(self, content: str) -> bool:
        """كشف هجمات حقن SQL"""
        content_lower = content.lower()
        for pattern in self.sql_injection_patterns:
            if re.search(pattern, content_lower, re.IGNORECASE):
                return True
        return False
    
    def detect_xss(self, content: str) -> bool:
        """كشف هجمات XSS"""
        content_lower = content.lower()
        for pattern in self.xss_patterns:
            if re.search(pattern, content_lower, re.IGNORECASE):
                return True
        return False
    
    def detect_path_traversal(self, path: str) -> bool:
        """كشف هجمات التنقل في المسارات"""
        for pattern in self.path_traversal_patterns:
            if re.search(pattern, path, re.IGNORECASE):
                return True
        return False
    
    def detect_command_injection(self, content: str) -> bool:
        """كشف هجمات حقن الأوامر"""
        content_lower = content.lower()
        for pattern in self.command_injection_patterns:
            if re.search(pattern, content_lower, re.IGNORECASE):
                return True
        return False
    
    def detect_malicious_file(self, filename: str) -> bool:
        """كشف الملفات الخبيثة"""
        for pattern in self.malicious_file_patterns:
            if re.search(pattern, filename, re.IGNORECASE):
                return True
        return False
    
    def is_suspicious_user_agent(self, user_agent: str) -> bool:
        """فحص User-Agent المشبوه"""
        suspicious_patterns = [
            r"(sqlmap)",
            r"(nmap)",
            r"(nikto)",
            r"(nessus)",
            r"(openvas)",
            r"(burp)",
            r"(zap)",
            r"(w3af)",
            r"(acunetix)",
            r"(netsparker)"
        ]
        
        user_agent_lower = user_agent.lower()
        for pattern in suspicious_patterns:
            if re.search(pattern, user_agent_lower):
                return True
        
        # فحص الUser-Agents الفارغة أو المشبوهة
        if len(user_agent.strip()) < 10:
            return True
        
        return False
    
    def analyze_request_patterns(self, request: Request) -> Dict[str, Any]:
        """تحليل أنماط الطلبات المشبوهة"""
        
        analysis = {
            "suspicious": False,
            "threats": [],
            "risk_score": 0
        }
        
        # فحص User-Agent
        user_agent = get_user_agent(request)
        if self.is_suspicious_user_agent(user_agent):
            analysis["threats"].append("suspicious_user_agent")
            analysis["risk_score"] += 30
        
        # فحص المسار
        path = str(request.url.path)
        if self.detect_path_traversal(path):
            analysis["threats"].append("path_traversal")
            analysis["risk_score"] += 50
        
        # فحص المعلمات
        query_params = str(request.query_params)
        if self.detect_sql_injection(query_params) or self.detect_xss(query_params):
            analysis["threats"].append("parameter_injection")
            analysis["risk_score"] += 40
        
        # فحص حجم الطلب
        content_length = request.headers.get("content-length")
        if content_length and int(content_length) > 10 * 1024 * 1024:  # 10MB
            analysis["threats"].append("large_request")
            analysis["risk_score"] += 20
        
        # فحص نوع المحتوى
        content_type = request.headers.get("content-type", "").lower()
        if "multipart/form-data" in content_type:
            # فحص الملفات المرفوعة
            analysis["threats"].append("file_upload")
            analysis["risk_score"] += 25
        
        # تحديد مستوى الخطورة
        if analysis["risk_score"] >= 70:
            analysis["suspicious"] = True
            analysis["severity"] = "critical"
        elif analysis["risk_score"] >= 40:
            analysis["severity"] = "high"
        elif analysis["risk_score"] >= 20:
            analysis["severity"] = "medium"
        else:
            analysis["severity"] = "low"
        
        return analysis

class AdvancedSecurityMiddleware(BaseHTTPMiddleware):
    """Middleware الأمان المتطور"""
    
    def __init__(self, app):
        super().__init__(app)
        
        # تهيئة المكونات
        self.rate_limiter = RateLimitStore()
        self.threat_detector = ThreatDetector()
        self.csrf_tokens: Dict[str, str] = {}
        
        # إعدادات الأمان
        self.config = {
            "enable_csrf_protection": True,
            "enable_rate_limiting": True,
            "enable_threat_detection": True,
            "enable_ip_whitelisting": False,
            "enable_geo_blocking": False,
            "max_request_size": 10 * 1024 * 1024,  # 10MB
            "allowed_file_types": {".jpg", ".jpeg", ".png", ".gif", ".pdf", ".doc", ".docx"},
            "security_headers": True,
            "log_all_requests": True
        }
        
        # مسارات محمية بـ CSRF
        self.csrf_protected_paths = {
            "/api/auth/login",
            "/api/auth/register",
            "/api/admin/users",
            "/api/admin/products",
            "/api/admin/articles",
            "/api/orders",
            "/api/payments"
        }
        
        # مسارات عامة (بدون مصادقة)
        self.public_paths = {
            "/api/auth/login",
            "/api/auth/register",
            "/api/auth/verify-2fa",
            "/api/auth/forgot-password",
            "/api/auth/reset-password",
            "/api/products",
            "/api/articles",
            "/api/categories"
        }
    
    async def dispatch(self, request: Request, call_next):
        """معالجة الطلب الرئيسي"""
        
        start_time = time.time()
        client_ip = get_client_ip(request)
        user_agent = get_user_agent(request)
        
        # إنشاء سياق التسجيل
        context = AuditContext(
            ip_address=client_ip,
            user_agent=user_agent,
            request_method=request.method,
            request_path=str(request.url.path),
            content_type=request.headers.get("content-type"),
            content_length=int(request.headers.get("content-length", 0))
        )
        
        # فحص المسارات العامة
        if self._is_public_path(request.url.path):
            response = await self._handle_public_request(request, call_next, context)
            return self._add_security_headers(response, client_ip)
        
        try:
            # 1. فحص IP المحجوب
            if await self._is_ip_blocked(client_ip):
                await self._log_security_violation(
                    "blocked_ip_access",
                    f"Blocked IP attempted access: {client_ip}",
                    context,
                    AuditSeverity.CRITICAL
                )
                return self._create_blocked_response("Access denied: IP blocked")
            
            # 2. فحص القائمة البيضاء
            if (self.config["enable_ip_whitelisting"] and 
                not self._is_ip_whitelisted(client_ip)):
                await self._log_security_violation(
                    "unauthorized_ip",
                    f"Unauthorized IP attempted access: {client_ip}",
                    context,
                    AuditSeverity.HIGH
                )
                return self._create_blocked_response("Access denied: IP not authorized")
            
            # 3. فحص معدل الوصول
            if self.config["enable_rate_limiting"]:
                await self._check_rate_limit(request, client_ip, context)
            
            # 4. كشف التهديدات
            if self.config["enable_threat_detection"]:
                await self._detect_threats(request, context)
            
            # 5. فحص CSRF
            if self.config["enable_csrf_protection"]:
                await self._check_csrf_protection(request, context)
            
            # 6. التحقق من صحة الطلب
            await self._validate_request(request, context)
            
            # 7. معالجة الطلب
            response = await call_next(request)
            
            # 8. إضافة رؤوس الأمان
            response = self._add_security_headers(response, client_ip)
            
            # 9. تسجيل الطلب الناجح
            await self._log_successful_request(request, response, context, time.time() - start_time)
            
            # 10. إضافة معلومات معدل الوصول للرؤوس
            await self._add_rate_limit_headers(response, client_ip)
            
            return response
            
        except HTTPException as e:
            # تسجيل الطلب الفاشل
            await self._log_failed_request(request, str(e.detail), context, time.time() - start_time)
            raise
        
        except Exception as e:
            # تسجيل خطأ غير متوقع
            await self._log_security_violation(
                "internal_security_error",
                f"Security middleware error: {str(e)}",
                context,
                AuditSeverity.CRITICAL
            )
            return JSONResponse(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                content={"detail": "Internal server error"}
            )
    
    async def _handle_public_request(self, request: Request, call_next, context: AuditContext):
        """معالجة الطلبات العامة"""
        
        start_time = time.time()
        
        try:
            # فحص معدل الوصول للمسارات العامة (محدود)
            if self.config["enable_rate_limiting"]:
                is_limited, rate_info = self.rate_limiter.is_rate_limited(
                    context.ip_address, "general"
                )
                
                if is_limited:
                    await self._log_security_violation(
                        "rate_limit_exceeded",
                        f"Rate limit exceeded for public path: {request.url.path}",
                        context,
                        AuditSeverity.MEDIUM
                    )
                    raise HTTPException(
                        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                        detail="Rate limit exceeded"
                    )
            
            response = await call_next(request)
            
            # تسجيل الطلب العام
            await audit_logger.log(
                AuditData(
                    action=AuditAction.READ,
                    resource=AuditResource.UNKNOWN,
                    severity=AuditSeverity.LOW,
                    title="Public Access",
                    description=f"Access to public path: {request.url.path}",
                    duration_ms=(time.time() - start_time) * 1000,
                    success=True
                ),
                context
            )
            
            return response
            
        except Exception as e:
            await self._log_failed_request(request, str(e), context, time.time() - start_time)
            raise
    
    async def _check_rate_limit(self, request: Request, client_ip: str, context: AuditContext):
        """فحص معدل الوصول"""
        
        # تحديد نوع معدل الوصول
        rate_type = self._determine_rate_limit_type(request.url.path)
        
        # فحص معدل الوصول
        is_limited, rate_info = self.rate_limiter.is_rate_limited(client_ip, rate_type)
        
        if is_limited:
            await self._log_security_violation(
                "rate_limit_exceeded",
                f"Rate limit exceeded for {client_ip} on {rate_type}",
                context,
                AuditSeverity.MEDIUM
            )
            
            # حجب IP مؤقتاً إذا تم تجاوز الحد كثيراً
            if rate_info["reset"] > 3600:  # أكثر من ساعة
                self.rate_limiter.block_ip(client_ip, rate_info["reset"])
            
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail={
                    "message": "Rate limit exceeded",
                    "rate_info": rate_info
                }
            )
    
    async def _detect_threats(self, request: Request, context: AuditContext):
        """كشف التهديدات"""
        
        # تحليل أنماط الطلب
        analysis = self.threat_detector.analyze_request_patterns(request)
        
        if analysis["suspicious"]:
            await self._log_security_violation(
                "threat_detected",
                f"Threats detected: {', '.join(analysis['threats'])}",
                context,
                AuditSeverity(analysis["severity"]),
                details=analysis
            )
            
            # حجب IP للحالات الحرجة
            if analysis["severity"] == "critical":
                self.rate_limiter.block_ip(context.ip_address, 7200)  # 2 hours
            
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Request blocked: suspicious activity detected"
            )
        
        # فحص محتوى الطلب للتهديدات
        if request.method in ["POST", "PUT", "PATCH"]:
            try:
                body = await request.body()
                if body:
                    body_str = body.decode('utf-8', errors='ignore')
                    
                    # فحص SQL injection
                    if self.threat_detector.detect_sql_injection(body_str):
                        await self._log_security_violation(
                            "sql_injection_attempt",
                            "SQL injection attempt detected",
                            context,
                            AuditSeverity.CRITICAL
                        )
                        self.rate_limiter.block_ip(context.ip_address, 3600)
                        raise HTTPException(
                            status_code=status.HTTP_403_FORBIDDEN,
                            detail="Request blocked: SQL injection detected"
                        )
                    
                    # فحص XSS
                    if self.threat_detector.detect_xss(body_str):
                        await self._log_security_violation(
                            "xss_attempt",
                            "XSS attempt detected",
                            context,
                            AuditSeverity.HIGH
                        )
                        raise HTTPException(
                            status_code=status.HTTP_400_BAD_REQUEST,
                            detail="Request blocked: XSS content detected"
                        )
            
            except Exception:
                pass  # تجاهل أخطاء فك التشفير
    
    async def _check_csrf_protection(self, request: Request, context: AuditContext):
        """فحص حماية CSRF"""
        
        # فحص إذا كان المسار محمي بـ CSRF
        if not any(request.url.path.startswith(path) for path in self.csrf_protected_paths):
            return
        
        # فحص طرق HTTP التي تتطلب CSRF
        if request.method not in ["POST", "PUT", "PATCH", "DELETE"]:
            return
        
        # الحصول على رمز CSRF
        csrf_token = (
            request.headers.get("X-CSRF-Token") or
            request.headers.get("X-Csrf-Token") or
            request.cookies.get("csrf_token")
        )
        
        if not csrf_token:
            await self._log_security_violation(
                "csrf_token_missing",
                "CSRF token missing",
                context,
                AuditSeverity.MEDIUM
            )
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="CSRF token required"
            )
        
        # التحقق من صحة الرمز
        if not validate_csrf_token(csrf_token):
            await self._log_security_violation(
                "csrf_token_invalid",
                "Invalid CSRF token",
                context,
                AuditSeverity.HIGH
            )
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Invalid CSRF token"
            )
    
    async def _validate_request(self, request: Request, context: AuditContext):
        """التحقق من صحة الطلب"""
        
        # فحص حجم الطلب
        content_length = request.headers.get("content-length")
        if content_length:
            try:
                if int(content_length) > self.config["max_request_size"]:
                    raise HTTPException(
                        status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                        detail="Request entity too large"
                    )
            except ValueError:
                pass
        
        # فحص نوع المحتوى للملفات المرفوعة
        content_type = request.headers.get("content-type", "")
        if "multipart/form-data" in content_type:
            # فحص أسماء الملفات
            # هذا يتطلب معالجة خاصة لل multipart data
        
        # فحص المسارات المشبوهة
        if self.threat_detector.detect_path_traversal(str(request.url.path)):
            await self._log_security_violation(
                "path_traversal_attempt",
                "Path traversal attempt",
                context,
                AuditSeverity.HIGH
            )
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid path"
            )
    
    def _add_security_headers(self, response: Response, client_ip: str) -> Response:
        """إضافة رؤوس الأمان"""
        
        if not self.config["security_headers"]:
            return response
        
        # رؤوس الأمان الأساسية
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains; preload"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
        
        # Content Security Policy
        csp = (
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
            "form-action 'self'; "
            "upgrade-insecure-requests;"
        )
        response.headers["Content-Security-Policy"] = csp
        
        # رؤوس إضافية للحماية
        response.headers["X-Permitted-Cross-Domain-Policies"] = "none"
        response.headers["X-Download-Options"] = "noopen"
        
        return response
    
    async def _add_rate_limit_headers(self, response: Response, client_ip: str):
        """إضافة رؤوس معدل الوصول"""
        
        try:
            # تحديد نوع معدل الوصول
            rate_type = "general"  # يمكن تحديده من الطلب
            
            rate_info = self.rate_limiter.get_rate_info(client_ip, rate_type)
            
            response.headers["X-RateLimit-Limit"] = str(rate_info["limit"])
            response.headers["X-RateLimit-Remaining"] = str(rate_info["remaining"])
            response.headers["X-RateLimit-Reset"] = str(rate_info["reset"])
            
        except Exception:
            pass  # تجاهل أخطاء إضافة الرؤوس
    
    def _is_public_path(self, path: str) -> bool:
        """فحص إذا كان المسار عام"""
        return path in self.public_paths
    
    def _determine_rate_limit_type(self, path: str) -> str:
        """تحديد نوع معدل الوصول للمسار"""
        if "/login" in path or "/auth" in path:
            return "login"
        elif "/admin" in path:
            return "admin"
        elif "/api/" in path:
            return "api"
        elif "upload" in path or "file" in path:
            return "upload"
        elif "search" in path:
            return "search"
        else:
            return "general"
    
    async def _is_ip_blocked(self, ip: str) -> bool:
        """فحص إذا كان IP محجوب"""
        return ip in self.rate_limiter.blocked_ips
    
    def _is_ip_whitelisted(self, ip: str) -> bool:
        """فحص إذا كان IP في القائمة البيضاء"""
        return ip in self.rate_limiter.whitelisted_ips
    
    def _create_blocked_response(self, message: str) -> JSONResponse:
        """إنشاء رد الحجب"""
        return JSONResponse(
            status_code=status.HTTP_403_FORBIDDEN,
            content={"detail": message}
        )
    
    async def _log_security_violation(
        self,
        violation_type: str,
        description: str,
        context: AuditContext,
        severity: AuditSeverity,
        **kwargs
    ):
        """تسجيل انتهاك أمني"""
        await log_security_event(
            getattr(AuditAction, violation_type.upper(), AuditAction.SUSPICIOUS_ACTIVITY),
            description,
            context,
            severity,
            **kwargs
        )
    
    async def _log_successful_request(
        self,
        request: Request,
        response: Response,
        context: AuditContext,
        duration_ms: float
    ):
        """تسجيل طلب ناجح"""
        
        # فقط للمسارات المهمة
        if (request.url.path.startswith("/admin") or
            request.method in ["POST", "PUT", "PATCH", "DELETE"] or
            response.status_code >= 400):
            
            await audit_logger.log(
                AuditData(
                    action=AuditAction.READ if request.method == "GET" else AuditAction.UPDATE,
                    resource=AuditResource.UNKNOWN,
                    severity=AuditSeverity.LOW if response.status_code < 400 else AuditSeverity.MEDIUM,
                    title=f"{request.method} {request.url.path}",
                    description=f"Request processed successfully",
                    duration_ms=duration_ms,
                    success=response.status_code < 400,
                    details={
                        "status_code": response.status_code,
                        "method": request.method,
                        "path": request.url.path
                    }
                ),
                context
            )
    
    async def _log_failed_request(
        self,
        request: Request,
        error: str,
        context: AuditContext,
        duration_ms: float
    ):
        """تسجيل طلب فاشل"""
        
        await self._log_security_violation(
            "request_failed",
            f"Failed request: {error}",
            context,
            AuditSeverity.MEDIUM,
            details={
                "method": request.method,
                "path": request.url.path,
                "error": error,
                "duration_ms": duration_ms
            }
        )
    
    # دوال الإدارة
    def block_ip(self, ip: str, duration: int = 3600):
        """حجب عنوان IP"""
        self.rate_limiter.block_ip(ip, duration)
    
    def whitelist_ip(self, ip: str):
        """إضافة IP للقائمة البيضاء"""
        self.rate_limiter.whitelist_ip(ip)
    
    def remove_from_whitelist(self, ip: str):
        """إزالة IP من القائمة البيضاء"""
        self.rate_limiter.remove_from_whitelist(ip)
    
    def get_blocked_ips(self) -> List[str]:
        """الحصول على قائمة IPs المحجوبة"""
        return list(self.rate_limiter.blocked_ips.keys())
    
    def get_whitelisted_ips(self) -> List[str]:
        """الحصول على قائمة IPs المسموحة"""
        return list(self.rate_limiter.whitelisted_ips)
    
    def update_config(self, config: Dict[str, Any]):
        """تحديث إعدادات الأمان"""
        self.config.update(config)
    
    def get_config(self) -> Dict[str, Any]:
        """الحصول على إعدادات الأمان"""
        return self.config.copy()

# مثيل عام للـ middleware
security_middleware = AdvancedSecurityMiddleware

# دوال مساعدة
def create_security_middleware(app) -> AdvancedSecurityMiddleware:
    """إنشاء middleware الأمان للتطبيق"""
    return AdvancedSecurityMiddleware(app)

def add_security_middleware(app, middleware_instance: AdvancedSecurityMiddleware):
    """إضافة middleware الأمان للتطبيق"""
    app.add_middleware(AdvancedSecurityMiddleware)

# Context Manager للمسارات المحمية
@asynccontextmanager
async def protected_route_context(request: Request, required_permissions: List[str] = None):
    """Context manager للمسارات المحمية"""
    
    context = AuditContext(
        ip_address=get_client_ip(request),
        user_agent=get_user_agent(request),
        request_method=request.method,
        request_path=str(request.url.path)
    )
    
    try:
        yield context
    except Exception as e:
        await log_security_event(
            AuditAction.ACCESS_DENIED,
            f"Access denied to protected route: {str(e)}",
            context,
            AuditSeverity.HIGH
        )
        raise