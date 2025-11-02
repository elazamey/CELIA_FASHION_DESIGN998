from typing import List, Dict, Any, Optional, Callable
from datetime import datetime, timedelta
from enum import Enum
import re

from app.models import User, Role, Permission, AuditLog
from app.utils.security_utils import validate_ip_address, mask_sensitive_data

class SecurityLevel(Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class ActionType(Enum):
    CREATE = "create"
    READ = "read"
    UPDATE = "update"
    DELETE = "delete"
    LOGIN = "login"
    LOGOUT = "logout"
    EXPORT = "export"
    IMPORT = "import"

class ResourceType(Enum):
    USER = "user"
    ROLE = "role"
    PERMISSION = "permission"
    PRODUCT = "product"
    ORDER = "order"
    ARTICLE = "article"
    SYSTEM = "system"
    AUDIT = "audit"

class SecurityRule:
    """Base class for security rules"""
    
    def __init__(self, name: str, description: str, level: SecurityLevel):
        self.name = name
        self.description = description
        self.level = level
    
    def check(self, context: Dict[str, Any]) -> bool:
        """Check if rule is satisfied"""
        raise NotImplementedError
    
    def get_violation_message(self, context: Dict[str, Any]) -> str:
        """Get violation message"""
        return f"Security rule '{self.name}' violated"

class RBACRule(SecurityRule):
    """Role-Based Access Control Rule"""
    
    def __init__(self, required_permissions: List[str]):
        super().__init__(
            "RBAC",
            "Role-based access control",
            SecurityLevel.HIGH
        )
        self.required_permissions = required_permissions
    
    def check(self, context: Dict[str, Any]) -> bool:
        user = context.get("user")
        if not user or not user.roles:
            return False
        
        # Check if user has any of the required permissions
        user_permissions = set()
        for role in user.roles:
            for permission in role.permissions:
                user_permissions.add(permission.name)
        
        return any(perm in user_permissions for perm in self.required_permissions)

class ResourceOwnershipRule(SecurityRule):
    """Resource ownership rule"""
    
    def __init__(self, ownership_field: str = "user_id"):
        super().__init__(
            "Resource Ownership",
            "User can only access their own resources",
            SecurityLevel.MEDIUM
        )
        self.ownership_field = ownership_field
    
    def check(self, context: Dict[str, Any]) -> bool:
        user = context.get("user")
        resource = context.get("resource")
        
        if not user or not resource:
            return False
        
        # Admin users can access any resource
        if self._is_admin_user(user):
            return True
        
        # Check if user owns the resource
        resource_user_id = getattr(resource, self.ownership_field, None)
        return resource_user_id == user.id
    
    def _is_admin_user(self, user: User) -> bool:
        """Check if user is admin"""
        return any(role.name == "admin" for role in user.roles)

class DataValidationRule(SecurityRule):
    """Data validation security rule"""
    
    def __init__(self, validation_patterns: Dict[str, str]):
        super().__init__(
            "Data Validation",
            "Input data validation",
            SecurityLevel.HIGH
        )
        self.validation_patterns = validation_patterns
    
    def check(self, context: Dict[str, Any]) -> bool:
        data = context.get("data", {})
        
        for field, pattern in self.validation_patterns.items():
            if field in data:
                if not re.match(pattern, str(data[field])):
                    return False
        
        return True
    
    def get_violation_message(self, context: Dict[str, Any]) -> str:
        data = context.get("data", {})
        violations = []
        
        for field, pattern in self.validation_patterns.items():
            if field in data:
                if not re.match(pattern, str(data[field])):
                    violations.append(field)
        
        return f"Data validation failed for fields: {', '.join(violations)}"

class RateLimitRule(SecurityRule):
    """Rate limiting rule"""
    
    def __init__(self, limit: int, window_seconds: int, identifier_field: str = "user_id"):
        super().__init__(
            "Rate Limit",
            f"Rate limit: {limit} requests per {window_seconds} seconds",
            SecurityLevel.MEDIUM
        )
        self.limit = limit
        self.window_seconds = window_seconds
        self.identifier_field = identifier_field
        self._request_history = {}
    
    def check(self, context: Dict[str, Any]) -> bool:
        identifier = context.get(self.identifier_field)
        action = context.get("action")
        
        if not identifier or not action:
            return False
        
        key = f"{identifier}:{action}"
        now = datetime.utcnow()
        
        if key not in self._request_history:
            self._request_history[key] = []
        
        # Clean old requests
        cutoff = now - timedelta(seconds=self.window_seconds)
        self._request_history[key] = [
            req_time for req_time in self._request_history[key]
            if req_time > cutoff
        ]
        
        # Check limit
        return len(self._request_history[key]) < self.limit
    
    def get_violation_message(self, context: Dict[str, Any]) -> str:
        return f"Rate limit exceeded for {context.get(self.identifier_field)}"

class IPWhitelistRule(SecurityRule):
    """IP whitelist rule"""
    
    def __init__(self, allowed_ips: List[str]):
        super().__init__(
            "IP Whitelist",
            "Access restricted to whitelisted IPs",
            SecurityLevel.HIGH
        )
        self.allowed_ips = allowed_ips
    
    def check(self, context: Dict[str, Any]) -> bool:
        ip_address = context.get("ip_address")
        if not ip_address:
            return False
        
        return ip_address in self.allowed_ips
    
    def get_violation_message(self, context: Dict[str, Any]) -> str:
        return f"IP address {context.get('ip_address')} not whitelisted"

class SensitiveDataRule(SecurityRule):
    """Sensitive data access rule"""
    
    def __init__(self, sensitive_fields: List[str]):
        super().__init__(
            "Sensitive Data",
            "Protection of sensitive data",
            SecurityLevel.CRITICAL
        )
        self.sensitive_fields = sensitive_fields
    
    def check(self, context: Dict[str, Any]) -> bool:
        # Check if sensitive data is being logged or exposed
        data = context.get("data", {})
        action = context.get("action")
        
        if action == "log":
            # Check if sensitive data is being logged
            log_content = context.get("log_content", "")
            for field in self.sensitive_fields:
                if field in log_content:
                    return False
        
        elif action == "export":
            # Check if sensitive data is being exported
            export_data = context.get("export_data", {})
            for field in self.sensitive_fields:
                if field in export_data:
                    return False
        
        return True
    
    def get_violation_message(self, context: Dict[str, Any]) -> str:
        return f"Sensitive data exposure detected: {', '.join(self.sensitive_fields)}"

class AuditRequiredRule(SecurityRule):
    """Audit logging required rule"""
    
    def __init__(self, actions: List[str]):
        super().__init__(
            "Audit Required",
            "Certain actions require audit logging",
            SecurityLevel.MEDIUM
        )
        self.actions = actions
    
    def check(self, context: Dict[str, Any]) -> bool:
        action = context.get("action")
        user = context.get("user")
        
        if action in self.actions and not user:
            return False
        
        return True

class TimeBasedAccessRule(SecurityRule):
    """Time-based access rule"""
    
    def __init__(self, allowed_hours: List[int], days_of_week: List[int] = None):
        super().__init__(
            "Time-based Access",
            "Access restricted to specific times",
            SecurityLevel.MEDIUM
        )
        self.allowed_hours = allowed_hours
        self.days_of_week = days_of_week or list(range(7))  # 0-6 (Monday-Sunday)
    
    def check(self, context: Dict[str, Any]) -> bool:
        now = datetime.utcnow()
        
        # Check day of week
        if now.weekday() not in self.days_of_week:
            return False
        
        # Check hour
        if now.hour not in self.allowed_hours:
            return False
        
        return True
    
    def get_violation_message(self, context: Dict[str, Any]) -> str:
        return f"Access not allowed at this time. Allowed hours: {', '.join(map(str, self.allowed_hours))}"

class SecurityRuleEngine:
    """Engine for managing and executing security rules"""
    
    def __init__(self):
        self.rules: List[SecurityRule] = []
        self.violations = []
    
    def add_rule(self, rule: SecurityRule):
        """Add a security rule"""
        self.rules.append(rule)
    
    def remove_rule(self, rule_name: str):
        """Remove a security rule by name"""
        self.rules = [rule for rule in self.rules if rule.name != rule_name]
    
    def check_all(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """Check all rules against context"""
        passed_rules = []
        failed_rules = []
        
        for rule in self.rules:
            if rule.check(context):
                passed_rules.append(rule.name)
            else:
                failed_rules.append({
                    "name": rule.name,
                    "description": rule.description,
                    "level": rule.level.value,
                    "message": rule.get_violation_message(context)
                })
        
        return {
            "allowed": len(failed_rules) == 0,
            "passed_rules": passed_rules,
            "failed_rules": failed_rules,
            "total_rules": len(self.rules)
        }

# Default security rules
def get_default_security_rules() -> List[SecurityRule]:
    """Get default security rules"""
    rules = []
    
    # RBAC Rules
    admin_permissions = [
        "admin:user:create", "admin:user:read", "admin:user:update", "admin:user:delete",
        "admin:role:create", "admin:role:read", "admin:role:update", "admin:role:delete",
        "admin:permission:read", "admin:security:read", "admin:system:read"
    ]
    rules.append(RBACRule(admin_permissions))
    
    # Data validation rules
    email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    phone_pattern = r'^\+?1?\d{9,15}$'
    
    validation_patterns = {
        "email": email_pattern,
        "phone": phone_pattern,
        "username": r'^[a-zA-Z0-9_]{3,20}$'
    }
    rules.append(DataValidationRule(validation_patterns))
    
    # Sensitive data protection
    sensitive_fields = ["password", "password_hash", "two_factor_secret", "backup_codes"]
    rules.append(SensitiveDataRule(sensitive_fields))
    
    # Audit requirements
    audit_required_actions = [
        "user:create", "user:delete", "role:create", "role:delete",
        "permission:create", "permission:delete", "system:backup",
        "security:setting:update", "admin:action"
    ]
    rules.append(AuditRequiredRule(audit_required_actions))
    
    # Time-based access (business hours only for admin actions)
    rules.append(TimeBasedAccessRule(
        allowed_hours=list(range(9, 18)),  # 9 AM to 6 PM
        days_of_week=list(range(5))  # Monday to Friday
    ))
    
    return rules

# Action-specific rule configurations
ROLE_CONFIGURATIONS = {
    "admin": {
        "rate_limits": {
            "api_requests": {"limit": 1000, "window": 3600},
            "data_exports": {"limit": 10, "window": 3600}
        },
        "data_access": "full",
        "time_restrictions": False,
        "ip_restrictions": False
    },
    "manager": {
        "rate_limits": {
            "api_requests": {"limit": 500, "window": 3600},
            "data_exports": {"limit": 5, "window": 3600}
        },
        "data_access": "departmental",
        "time_restrictions": True,
        "ip_restrictions": False
    },
    "user": {
        "rate_limits": {
            "api_requests": {"limit": 100, "window": 3600}
        },
        "data_access": "own",
        "time_restrictions": True,
        "ip_restrictions": False
    }
}

# Security policy definitions
SECURITY_POLICIES = {
    "password_policy": {
        "min_length": 8,
        "require_uppercase": True,
        "require_lowercase": True,
        "require_numbers": True,
        "require_symbols": False,
        "prevent_common_passwords": True,
        "password_history": 5,
        "max_age_days": 90
    },
    "session_policy": {
        "max_duration_minutes": 480,
        "max_concurrent_sessions": 3,
        "session_timeout_warning_minutes": 15,
        "force_logout_on_suspicious_activity": True
    },
    "access_policy": {
        "max_failed_login_attempts": 5,
        "account_lockout_duration_minutes": 30,
        "require_2fa_for_admin": True,
        "require_2fa_for_api": False,
        "ip_whitelist_enabled": False
    },
    "data_protection": {
        "encrypt_sensitive_fields": True,
        "mask_logs": True,
        "audit_retention_days": 90,
        "data_retention_days": 2555,  # 7 years
        "backup_encryption_required": True
    }
}

# Security checks for specific operations
SECURITY_CHECKS = {
    "user_login": [
        "rate_limit",
        "ip_whitelist_check",
        "account_status_check",
        "failed_attempts_check",
        "suspicious_activity_check"
    ],
    "user_creation": [
        "admin_permission_check",
        "data_validation_check",
        "unique_constraint_check",
        "audit_log_required"
    ],
    "password_change": [
        "old_password_verification",
        "password_policy_check",
        "recent_change_check",
        "audit_log_required"
    ],
    "data_export": [
        "admin_permission_check",
        "data_sensitivity_check",
        "rate_limit_check",
        "audit_log_required"
    ],
    "security_setting_change": [
        "super_admin_permission_check",
        "change_approval_required",
        "audit_log_required",
        "backup_required"
    ]
}

# Risk assessment scoring
def calculate_risk_score(context: Dict[str, Any]) -> Dict[str, Any]:
    """Calculate security risk score based on context"""
    risk_factors = {
        "user_role_level": 0,
        "action_type_risk": 0,
        "data_sensitivity": 0,
        "time_factor": 0,
        "location_factor": 0
    }
    
    user = context.get("user")
    if user:
        # Role-based risk
        if any(role.name == "admin" for role in user.roles):
            risk_factors["user_role_level"] = 10
        elif any(role.name == "manager" for role in user.roles):
            risk_factors["user_role_level"] = 7
        else:
            risk_factors["user_role_level"] = 3
    
    # Action-based risk
    action = context.get("action")
    high_risk_actions = ["delete", "export", "backup", "security_setting_change"]
    if action in high_risk_actions:
        risk_factors["action_type_risk"] = 8
    
    # Time-based risk
    now = datetime.utcnow()
    if now.weekday() >= 5:  # Weekend
        risk_factors["time_factor"] = 3
    elif now.hour < 6 or now.hour > 22:  # Outside business hours
        risk_factors["time_factor"] = 2
    
    # Location-based risk
    ip_address = context.get("ip_address")
    if ip_address and not validate_ip_address(ip_address):
        risk_factors["location_factor"] = 5
    
    total_score = sum(risk_factors.values())
    
    # Determine risk level
    if total_score >= 15:
        risk_level = "high"
    elif total_score >= 8:
        risk_level = "medium"
    else:
        risk_level = "low"
    
    return {
        "total_score": total_score,
        "risk_level": risk_level,
        "risk_factors": risk_factors
    }

# Security recommendations
def generate_security_recommendations(context: Dict[str, Any]) -> List[str]:
    """Generate security recommendations based on context"""
    recommendations = []
    
    user = context.get("user")
    action = context.get("action")
    
    # Role-based recommendations
    if user and not any(user.two_factor_enabled for user.roles):
        recommendations.append("Enable two-factor authentication for enhanced security")
    
    if user and user.last_login:
        days_since_login = (datetime.utcnow() - user.last_login).days
        if days_since_login > 30:
            recommendations.append("Consider reviewing account activity for this user")
    
    # Action-based recommendations
    if action in ["data_export", "bulk_delete"]:
        recommendations.append("Ensure proper backup before performing this action")
        recommendations.append("Consider approval workflow for this operation")
    
    # System-wide recommendations
    recommendations.extend([
        "Regularly review security logs and alerts",
        "Update password policies periodically",
        "Conduct security awareness training",
        "Implement regular security audits"
    ])
    
    return recommendations

# Validation functions for security rules
def validate_security_context(context: Dict[str, Any]) -> bool:
    """Validate that security context is properly formed"""
    required_fields = ["action", "user"]
    
    for field in required_fields:
        if field not in context:
            return False
    
    # Validate user object
    user = context.get("user")
    if not isinstance(user, User):
        return False
    
    return True

def create_security_context(user: User, action: str, resource: str = None, 
                          data: Dict[str, Any] = None, ip_address: str = None) -> Dict[str, Any]:
    """Create a standardized security context"""
    return {
        "user": user,
        "action": action,
        "resource": resource,
        "data": data or {},
        "ip_address": ip_address,
        "timestamp": datetime.utcnow(),
        "request_id": getattr(user, "current_request_id", None)
    }