"""
نظام تسجيل تدقيق الأنشطة المتطور - Advanced Audit Logging System
===========================================================
يوفر تسجيل شامل ومتطور لجميع أنشطة النظام مع إمكانيات متقدمة للتحليل والمراقبة.
"""

import json
import uuid
import asyncio
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional, Union
from dataclasses import dataclass, asdict
from enum import Enum
from sqlalchemy.orm import Session
from sqlalchemy import text
import logging
from contextlib import asynccontextmanager

from app.database import get_db
from app.models import User, AuditLog, SecurityAlert, UserSession

class AuditSeverity(Enum):
    """مستويات خطورة التسجيل"""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class AuditAction(Enum):
    """أنواع الإجراءات المسجلة"""
    # Authentication
    LOGIN = "login"
    LOGOUT = "logout"
    LOGIN_FAILED = "login_failed"
    LOGIN_SUCCESS = "login_success"
    PASSWORD_CHANGED = "password_changed"
    PASSWORD_RESET = "password_reset"
    TWO_FACTOR_ENABLED = "two_factor_enabled"
    TWO_FACTOR_DISABLED = "two_factor_disabled"
    SESSION_CREATED = "session_created"
    SESSION_EXPIRED = "session_expired"
    SESSION_TERMINATED = "session_terminated"
    
    # Authorization
    PERMISSION_GRANTED = "permission_granted"
    PERMISSION_REVOKED = "permission_revoked"
    ROLE_ASSIGNED = "role_assigned"
    ROLE_REMOVED = "role_removed"
    ACCESS_DENIED = "access_denied"
    ACCESS_GRANTED = "access_granted"
    
    # Data Operations
    CREATE = "create"
    READ = "read"
    UPDATE = "update"
    DELETE = "delete"
    BULK_CREATE = "bulk_create"
    BULK_UPDATE = "bulk_update"
    BULK_DELETE = "bulk_delete"
    
    # Security Events
    SUSPICIOUS_ACTIVITY = "suspicious_activity"
    BRUTE_FORCE_ATTEMPT = "brute_force_attempt"
    SQL_INJECTION_ATTEMPT = "sql_injection_attempt"
    XSS_ATTEMPT = "xss_attempt"
    CSRF_VIOLATION = "csrf_violation"
    RATE_LIMIT_EXCEEDED = "rate_limit_exceeded"
    IP_BLOCKED = "ip_blocked"
    IP_UNBLOCKED = "ip_unblocked"
    
    # System Events
    SYSTEM_STARTED = "system_started"
    SYSTEM_STOPPED = "system_stopped"
    CONFIGURATION_CHANGED = "configuration_changed"
    BACKUP_CREATED = "backup_created"
    MAINTENANCE_MODE_ENABLED = "maintenance_mode_enabled"
    MAINTENANCE_MODE_DISABLED = "maintenance_mode_disabled"
    
    # API Events
    API_KEY_CREATED = "api_key_created"
    API_KEY_REVOKED = "api_key_revoked"
    API_RATE_LIMIT_EXCEEDED = "api_rate_limit_exceeded"

class AuditResource(Enum):
    """الموارد المسجلة"""
    USER = "user"
    ROLE = "role"
    PERMISSION = "permission"
    SESSION = "session"
    PRODUCT = "product"
    ARTICLE = "article"
    ORDER = "order"
    PAYMENT = "payment"
    SETTINGS = "settings"
    SECURITY = "security"
    API = "api"
    SYSTEM = "system"
    UNKNOWN = "unknown"

@dataclass
class AuditContext:
    """سياق التسجيل"""
    user_id: Optional[str] = None
    user_email: Optional[str] = None
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None
    request_id: Optional[str] = None
    session_id: Optional[str] = None
    referer: Optional[str] = None
    content_type: Optional[str] = None
    content_length: Optional[int] = None
    request_method: Optional[str] = None
    request_path: Optional[str] = None

@dataclass
class AuditData:
    """بيانات التسجيل"""
    action: AuditAction
    resource: AuditResource
    resource_id: Optional[str] = None
    severity: AuditSeverity = AuditSeverity.LOW
    title: Optional[str] = None
    description: Optional[str] = None
    details: Optional[Dict[str, Any]] = None
    old_values: Optional[Dict[str, Any]] = None
    new_values: Optional[Dict[str, Any]] = None
    duration_ms: Optional[float] = None
    success: bool = True
    error_message: Optional[str] = None
    tags: Optional[List[str]] = None

class AdvancedAuditLogger:
    """نظام التسجيل المتطور"""
    
    def __init__(self):
        self.logger = logging.getLogger("audit")
        self.buffer: List[Dict[str, Any]] = []
        self.buffer_size = 1000
        self.flush_interval = 30  # seconds
        self._start_buffer_flush_task()
        
        # إحصائيات
        self.stats = {
            "total_logs": 0,
            "logs_by_severity": {severity.value: 0 for severity in AuditSeverity},
            "logs_by_action": {},
            "logs_by_resource": {},
            "errors": 0,
            "buffer_flushes": 0
        }
    
    def _start_buffer_flush_task(self):
        """بدء مهمة تفريغ الذاكرة الدورية"""
        asyncio.create_task(self._periodic_flush())
    
    async def _periodic_flush(self):
        """تفريغ دورية للذاكرة"""
        while True:
            await asyncio.sleep(self.flush_interval)
            await self.flush_buffer()
    
    async def log(
        self, 
        data: AuditData, 
        context: AuditContext,
        **kwargs
    ) -> str:
        """تسجيل نشاط جديد"""
        
        # إنشاء معرف فريد
        log_id = str(uuid.uuid4())
        timestamp = datetime.utcnow()
        
        # بناء سجل التدقيق
        audit_entry = {
            "id": log_id,
            "timestamp": timestamp.isoformat(),
            "action": data.action.value,
            "resource": data.resource.value,
            "resource_id": data.resource_id,
            "severity": data.severity.value,
            "title": data.title,
            "description": data.description,
            "details": data.details or {},
            "old_values": data.old_values,
            "new_values": data.new_values,
            "duration_ms": data.duration_ms,
            "success": data.success,
            "error_message": data.error_message,
            "tags": data.tags or [],
            "context": {
                "user_id": context.user_id,
                "user_email": context.user_email,
                "ip_address": context.ip_address,
                "user_agent": context.user_agent,
                "request_id": context.request_id,
                "session_id": context.session_id,
                "referer": context.referer,
                "content_type": context.content_type,
                "content_length": context.content_length,
                "request_method": context.request_method,
                "request_path": context.request_path,
            },
            "metadata": {
                "source": "audit_logger",
                "version": "2.0",
                "environment": kwargs.get("environment", "production")
            }
        }
        
        # إضافة إلى الذاكرة
        self.buffer.append(audit_entry)
        
        # تحديث الإحصائيات
        self._update_stats(audit_entry)
        
        # تفريغ فوري للبيانات الحرجة
        if data.severity in [AuditSeverity.HIGH, AuditSeverity.CRITICAL]:
            await self.flush_buffer()
        
        # تفريغ إذا امتلأت الذاكرة
        if len(self.buffer) >= self.buffer_size:
            await self.flush_buffer()
        
        # تسجيل في نظام السجلات
        self._log_to_system_logger(audit_entry)
        
        return log_id
    
    def _update_stats(self, audit_entry: Dict[str, Any]):
        """تحديث الإحصائيات"""
        self.stats["total_logs"] += 1
        
        # حسب الخطورة
        severity = audit_entry["severity"]
        self.stats["logs_by_severity"][severity] += 1
        
        # حسب الإجراء
        action = audit_entry["action"]
        self.stats["logs_by_action"][action] = self.stats["logs_by_action"].get(action, 0) + 1
        
        # حسب المورد
        resource = audit_entry["resource"]
        self.stats["logs_by_resource"][resource] = self.stats["logs_by_resource"].get(resource, 0) + 1
        
        # أخطاء
        if not audit_entry["success"]:
            self.stats["errors"] += 1
    
    def _log_to_system_logger(self, audit_entry: Dict[str, Any]):
        """تسجيل في نظام السجلات"""
        try:
            log_level = {
                AuditSeverity.LOW.value: logging.DEBUG,
                AuditSeverity.MEDIUM.value: logging.INFO,
                AuditSeverity.HIGH.value: logging.WARNING,
                AuditSeverity.CRITICAL.value: logging.CRITICAL
            }[audit_entry["severity"]]
            
            message = f"[{audit_entry['action']}] {audit_entry.get('title', '')}"
            if audit_entry.get('description'):
                message += f": {audit_entry['description']}"
            
            self.logger.log(log_level, message, extra=audit_entry)
            
        except Exception as e:
            print(f"Error logging to system logger: {e}")
    
    async def flush_buffer(self):
        """تفريغ الذاكرة إلى قاعدة البيانات"""
        if not self.buffer:
            return
        
        buffer_copy = self.buffer.copy()
        self.buffer.clear()
        
        try:
            db = next(get_db())
            
            # إدراج مجمع للسجلات
            for entry in buffer_copy:
                audit_log = AuditLog(
                    id=entry["id"],
                    user_id=entry["context"]["user_id"],
                    action=entry["action"],
                    resource=entry["resource"],
                    resource_id=entry["resource_id"],
                    title=entry.get("title"),
                    description=entry.get("description"),
                    details=json.dumps(entry["details"]),
                    old_values=json.dumps(entry["old_values"]) if entry["old_values"] else None,
                    new_values=json.dumps(entry["new_values"]) if entry["new_values"] else None,
                    ip_address=entry["context"]["ip_address"],
                    user_agent=entry["context"]["user_agent"],
                    status="success" if entry["success"] else "failed",
                    severity=entry["severity"],
                    duration_ms=entry["duration_ms"],
                    tags=json.dumps(entry["tags"]) if entry["tags"] else None,
                    metadata=json.dumps(entry["metadata"])
                )
                
                db.add(audit_log)
            
            db.commit()
            self.stats["buffer_flushes"] += 1
            
            # إنشاء تنبيهات أمنية للبيانات الحرجة
            await self._create_security_alerts(buffer_copy, db)
            
        except Exception as e:
            print(f"Error flushing audit buffer: {e}")
            # إعادة البيانات إلى الذاكرة في حالة الفشل
            self.buffer.extend(buffer_copy)
        finally:
            db.close()
    
    async def _create_security_alerts(self, audit_entries: List[Dict[str, Any]], db: Session):
        """إنشاء تنبيهات أمنية للأنشطة المشبوهة"""
        
        for entry in audit_entries:
            # إنشاء تنبيهات للأنشطة الأمنية الحرجة
            if entry["severity"] in ["high", "critical"] and not entry["success"]:
                
                alert = SecurityAlert(
                    type=entry["action"],
                    title=entry.get("title", f"Security Alert: {entry['action']}"),
                    description=entry.get("description", ""),
                    severity=entry["severity"],
                    source=f"IP: {entry['context']['ip_address']}",
                    details=json.dumps({
                        "audit_id": entry["id"],
                        "user_id": entry["context"]["user_id"],
                        "request_path": entry["context"]["request_path"]
                    })
                )
                
                db.add(alert)
    
    async def search_logs(
        self,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        user_id: Optional[str] = None,
        action: Optional[Union[AuditAction, str]] = None,
        resource: Optional[Union[AuditResource, str]] = None,
        severity: Optional[Union[AuditSeverity, str]] = None,
        ip_address: Optional[str] = None,
        success: Optional[bool] = None,
        limit: int = 100,
        offset: int = 0,
        db: Optional[Session] = None
    ) -> List[Dict[str, Any]]:
        """بحث في سجلات التدقيق"""
        
        if not db:
            db = next(get_db())
        
        try:
            query = """
            SELECT al.*, u.email as user_email 
            FROM audit_logs al
            LEFT JOIN users u ON al.user_id = u.id
            WHERE 1=1
            """
            
            params = {}
            
            # تطبيق الفلاتر
            if start_date:
                query += " AND al.created_at >= :start_date"
                params["start_date"] = start_date
            
            if end_date:
                query += " AND al.created_at <= :end_date"
                params["end_date"] = end_date
            
            if user_id:
                query += " AND al.user_id = :user_id"
                params["user_id"] = user_id
            
            if action:
                query += " AND al.action = :action"
                params["action"] = action.value if hasattr(action, 'value') else action
            
            if resource:
                query += " AND al.resource = :resource"
                params["resource"] = resource.value if hasattr(resource, 'value') else resource
            
            if severity:
                query += " AND al.severity = :severity"
                params["severity"] = severity.value if hasattr(severity, 'value') else severity
            
            if ip_address:
                query += " AND al.ip_address = :ip_address"
                params["ip_address"] = ip_address
            
            if success is not None:
                query += " AND al.status = :status"
                params["status"] = "success" if success else "failed"
            
            # ترتيب وتقييد النتائج
            query += " ORDER BY al.created_at DESC LIMIT :limit OFFSET :offset"
            params["limit"] = limit
            params["offset"] = offset
            
            result = db.execute(text(query), params)
            
            logs = []
            for row in result:
                log = dict(row._mapping)
                # تحويل JSON strings إلى dictionaries
                for field in ["details", "old_values", "new_values", "tags", "metadata"]:
                    if log[field]:
                        try:
                            log[field] = json.loads(log[field])
                        except json.JSONDecodeError:
                            log[field] = {}
                
                logs.append(log)
            
            return logs
            
        finally:
            if not db:
                db.close()
    
    async def get_statistics(
        self,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        db: Optional[Session] = None
    ) -> Dict[str, Any]:
        """الحصول على إحصائيات شاملة"""
        
        if not db:
            db = next(get_db())
        
        try:
            # إعداد استعلام التاريخ
            date_filter = ""
            params = {}
            
            if start_date and end_date:
                date_filter = "WHERE created_at BETWEEN :start_date AND :end_date"
                params["start_date"] = start_date
                params["end_date"] = end_date
            elif start_date:
                date_filter = "WHERE created_at >= :start_date"
                params["start_date"] = start_date
            elif end_date:
                date_filter = "WHERE created_at <= :end_date"
                params["end_date"] = end_date
            
            # إحصائيات عامة
            stats_query = f"""
            SELECT 
                COUNT(*) as total_logs,
                COUNT(CASE WHEN status = 'success' THEN 1 END) as successful_logs,
                COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_logs,
                COUNT(CASE WHEN severity = 'critical' THEN 1 END) as critical_logs,
                COUNT(CASE WHEN severity = 'high' THEN 1 END) as high_logs,
                COUNT(CASE WHEN action LIKE '%_failed' THEN 1 END) as failed_actions,
                COUNT(DISTINCT user_id) as unique_users,
                COUNT(DISTINCT ip_address) as unique_ips
            FROM audit_logs
            {date_filter}
            """
            
            result = db.execute(text(stats_query), params)
            general_stats = dict(result.first()._mapping)
            
            # أكثر المستخدمين نشاطاً
            top_users_query = f"""
            SELECT 
                u.email,
                COUNT(*) as activity_count,
                COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_actions
            FROM audit_logs al
            LEFT JOIN users u ON al.user_id = u.id
            {date_filter.replace('WHERE', 'WHERE al.user_id IS NOT NULL AND')}
            GROUP BY u.email
            ORDER BY activity_count DESC
            LIMIT 10
            """
            
            result = db.execute(text(top_users_query), params)
            top_users = [dict(row._mapping) for row in result]
            
            # أكثر الإجراءات تكراراً
            actions_query = f"""
            SELECT 
                action,
                COUNT(*) as count,
                COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_count
            FROM audit_logs
            {date_filter}
            GROUP BY action
            ORDER BY count DESC
            LIMIT 20
            """
            
            result = db.execute(text(actions_query), params)
            top_actions = [dict(row._mapping) for row in result]
            
            # أكثر عناوين IP نشاطاً
            ip_activity_query = f"""
            SELECT 
                ip_address,
                COUNT(*) as requests_count,
                COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_requests
            FROM audit_logs
            {date_filter}
            GROUP BY ip_address
            ORDER BY requests_count DESC
            LIMIT 10
            """
            
            result = db.execute(text(ip_activity_query), params)
            ip_activity = [dict(row._mapping) for row in result]
            
            return {
                "general": general_stats,
                "top_users": top_users,
                "top_actions": top_actions,
                "ip_activity": ip_activity,
                "period": {
                    "start_date": start_date.isoformat() if start_date else None,
                    "end_date": end_date.isoformat() if end_date else None
                },
                "generated_at": datetime.utcnow().isoformat()
            }
            
        finally:
            if not db:
                db.close()
    
    async def export_logs(
        self,
        start_date: datetime,
        end_date: datetime,
        format: str = "json",  # json, csv
        filters: Optional[Dict[str, Any]] = None
    ) -> str:
        """تصدير سجلات التدقيق"""
        
        logs = await self.search_logs(
            start_date=start_date,
            end_date=end_date,
            limit=10000,  # حد أقصى للتصدير
            **(filters or {})
        )
        
        if format.lower() == "csv":
            return self._export_to_csv(logs)
        else:
            return self._export_to_json(logs)
    
    def _export_to_csv(self, logs: List[Dict[str, Any]]) -> str:
        """تصدير إلى CSV"""
        import csv
        import io
        
        output = io.StringIO()
        if logs:
            fieldnames = logs[0].keys()
            writer = csv.DictWriter(output, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(logs)
        
        return output.getvalue()
    
    def _export_to_json(self, logs: List[Dict[str, Any]]) -> str:
        """تصدير إلى JSON"""
        return json.dumps(logs, indent=2, ensure_ascii=False, default=str)
    
    def get_stats(self) -> Dict[str, Any]:
        """الحصول على إحصائيات الذاكرة"""
        return self.stats.copy()
    
    async def close(self):
        """إغلاق نظام التسجيل وتفريغ الذاكرة"""
        await self.flush_buffer()

# مثيل عام لنظام التسجيل
audit_logger = AdvancedAuditLogger()

# دوال مساعدة للاستخدام السريع
async def log_user_action(
    user: Optional[User],
    action: Union[AuditAction, str],
    resource: Union[AuditResource, str],
    context: AuditContext,
    **kwargs
) -> str:
    """تسجيل سريع لإجراءات المستخدم"""
    
    data = AuditData(
        action=AuditAction(action) if isinstance(action, str) else action,
        resource=AuditResource(resource) if isinstance(resource, str) else resource,
        **kwargs
    )
    
    return await audit_logger.log(data, context)

async def log_security_event(
    action: Union[AuditAction, str],
    description: str,
    context: AuditContext,
    severity: AuditSeverity = AuditSeverity.MEDIUM,
    **kwargs
) -> str:
    """تسجيل حدث أمني"""
    
    data = AuditData(
        action=AuditAction(action) if isinstance(action, str) else action,
        resource=AuditResource.SECURITY,
        severity=severity,
        title=f"Security Event: {action}",
        description=description,
        **kwargs
    )
    
    return await audit_logger.log(data, context)

# Context manager for tracking request duration
@asynccontextmanager
async def audit_request_context(
    context: AuditContext,
    action: AuditAction,
    resource: AuditResource,
    **kwargs
):
    """Context manager لتتبع مدة الطلب"""
    start_time = datetime.utcnow()
    
    try:
        yield
        duration = (datetime.utcnow() - start_time).total_seconds() * 1000
        
        data = AuditData(
            action=action,
            resource=resource,
            duration_ms=duration,
            success=True,
            **kwargs
        )
        
        await audit_logger.log(data, context)
        
    except Exception as e:
        duration = (datetime.utcnow() - start_time).total_seconds() * 1000
        
        data = AuditData(
            action=action,
            resource=resource,
            duration_ms=duration,
            success=False,
            error_message=str(e),
            **kwargs
        )
        
        await audit_logger.log(data, context)
        raise