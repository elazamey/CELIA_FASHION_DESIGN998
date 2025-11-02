from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import json
import secrets
import string
from app.database import get_db
from app.models import User, Role, Permission, AuditLog, SecurityAlert, UserSession
from app.schemas import UserCreate, UserUpdate, RoleCreate, RoleUpdate
from app.auth import get_current_user
from app.services.security_service import SecurityService
from app.utils.security_utils import generate_backup_codes, validate_ip_address

router = APIRouter(prefix="/api/admin/security", tags=["security"])

# Security Service Instance
security_service = SecurityService()

# Get security dashboard data
@router.get("/dashboard")
async def get_security_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get security dashboard statistics and alerts"""
    try:
        # Get statistics
        total_alerts = db.query(SecurityAlert).count()
        critical_alerts = db.query(SecurityAlert).filter(
            SecurityAlert.type == "critical",
            SecurityAlert.resolved == False
        ).count()
        
        failed_logins_today = db.query(SecurityAlert).filter(
            SecurityAlert.type == "failed_login",
            SecurityAlert.created_at >= datetime.now().date()
        ).count()
        
        active_users = db.query(UserSession).filter(
            UserSession.is_active == True
        ).count()
        
        blocked_ips = len(security_service.get_blocked_ips())
        active_sessions = db.query(UserSession).filter(
            UserSession.is_active == True
        ).count()
        
        # Get recent alerts
        alerts = db.query(SecurityAlert).order_by(
            SecurityAlert.created_at.desc()
        ).limit(10).all()
        
        # Get recent activity
        recent_activity = db.query(AuditLog).order_by(
            AuditLog.created_at.desc()
        ).limit(20).all()
        
        return {
            "success": True,
            "stats": {
                "totalAlerts": total_alerts,
                "criticalAlerts": critical_alerts,
                "failedLogins": failed_logins_today,
                "activeUsers": active_users,
                "blockedIPs": blocked_ips,
                "sessionsActive": active_sessions,
            },
            "alerts": [
                {
                    "id": alert.id,
                    "type": alert.type,
                    "title": alert.title,
                    "description": alert.description,
                    "timestamp": alert.created_at.isoformat(),
                    "resolved": alert.resolved,
                    "source": alert.source,
                    "affectedUser": alert.affected_user
                }
                for alert in alerts
            ],
            "recentActivity": [
                {
                    "id": activity.id,
                    "userId": activity.user_id,
                    "userName": activity.user.name if activity.user else "Unknown",
                    "userEmail": activity.user.email if activity.user else "Unknown",
                    "action": activity.action,
                    "resource": activity.resource,
                    "details": json.loads(activity.details) if activity.details else None,
                    "ipAddress": activity.ip_address,
                    "userAgent": activity.user_agent,
                    "timestamp": activity.created_at.isoformat(),
                    "status": activity.status
                }
                for activity in recent_activity
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving dashboard data: {str(e)}")

# Get audit logs
@router.get("/audit-logs")
async def get_audit_logs(
    page: int = 1,
    limit: int = 50,
    user_id: Optional[str] = None,
    action: Optional[str] = None,
    resource: Optional[str] = None,
    severity: Optional[str] = None,
    status: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get audit logs with filtering and pagination"""
    try:
        query = db.query(AuditLog).join(User)
        
        # Apply filters
        if user_id:
            query = query.filter(AuditLog.user_id == user_id)
        if action:
            query = query.filter(AuditLog.action.ilike(f"%{action}%"))
        if resource:
            query = query.filter(AuditLog.resource.ilike(f"%{resource}%"))
        if severity:
            query = query.filter(AuditLog.severity == severity)
        if status:
            query = query.filter(AuditLog.status == status)
        if date_from:
            query = query.filter(AuditLog.created_at >= date_from)
        if date_to:
            query = query.filter(AuditLog.created_at <= date_to)
        
        # Get total count for pagination
        total = query.count()
        
        # Apply pagination
        offset = (page - 1) * limit
        logs = query.order_by(AuditLog.created_at.desc()).offset(offset).limit(limit).all()
        
        return {
            "success": True,
            "total": total,
            "page": page,
            "limit": limit,
            "logs": [
                {
                    "id": log.id,
                    "userId": log.user_id,
                    "userName": log.user.name if log.user else "Unknown",
                    "userEmail": log.user.email if log.user else "Unknown",
                    "action": log.action,
                    "resource": log.resource,
                    "resourceId": log.resource_id,
                    "details": json.loads(log.details) if log.details else None,
                    "ipAddress": log.ip_address,
                    "userAgent": log.user_agent,
                    "timestamp": log.created_at.isoformat(),
                    "severity": log.severity,
                    "status": log.status
                }
                for log in logs
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving audit logs: {str(e)}")

# Export audit logs
@router.post("/audit-logs/export")
async def export_audit_logs(
    format: str = "csv",
    filters: Optional[Dict[str, Any]] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Export audit logs to CSV or JSON"""
    try:
        from fastapi.responses import StreamingResponse
        import csv
        import io
        
        query = db.query(AuditLog).join(User)
        
        # Apply filters
        if filters:
            if filters.get("user_id"):
                query = query.filter(AuditLog.user_id == filters["user_id"])
            if filters.get("action"):
                query = query.filter(AuditLog.action.ilike(f"%{filters['action']}%"))
            if filters.get("resource"):
                query = query.filter(AuditLog.resource.ilike(f"%{filters['resource']}%"))
            if filters.get("severity"):
                query = query.filter(AuditLog.severity == filters["severity"])
            if filters.get("status"):
                query = query.filter(AuditLog.status == filters["status"])
            if filters.get("date_from"):
                query = query.filter(AuditLog.created_at >= filters["date_from"])
            if filters.get("date_to"):
                query = query.filter(AuditLog.created_at <= filters["date_to"])
        
        logs = query.order_by(AuditLog.created_at.desc()).all()
        
        if format == "json":
            # Return JSON format
            logs_data = [
                {
                    "timestamp": log.created_at.isoformat(),
                    "user": log.user.name if log.user else "Unknown",
                    "action": log.action,
                    "resource": log.resource,
                    "status": log.status,
                    "severity": log.severity,
                    "ip_address": log.ip_address,
                    "user_agent": log.user_agent,
                    "details": json.loads(log.details) if log.details else None
                }
                for log in logs
            ]
            
            output = io.StringIO()
            output.write(json.dumps(logs_data, indent=2, ensure_ascii=False))
            output.seek(0)
            
            return StreamingResponse(
                iter([output.getvalue()]),
                media_type="application/json",
                headers={"Content-Disposition": "attachment; filename=audit-logs.json"}
            )
        
        elif format == "csv":
            # Return CSV format
            output = io.StringIO()
            writer = csv.writer(output)
            
            # Write header
            writer.writerow([
                "Timestamp", "User", "Action", "Resource", "Status", 
                "Severity", "IP Address", "User Agent", "Details"
            ])
            
            # Write data
            for log in logs:
                writer.writerow([
                    log.created_at.isoformat(),
                    log.user.name if log.user else "Unknown",
                    log.action,
                    log.resource,
                    log.status,
                    log.severity,
                    log.ip_address,
                    log.user_agent,
                    log.details or ""
                ])
            
            output.seek(0)
            
            return StreamingResponse(
                iter([output.getvalue()]),
                media_type="text/csv",
                headers={"Content-Disposition": "attachment; filename=audit-logs.csv"}
            )
        
        else:
            raise HTTPException(status_code=400, detail="Unsupported format")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error exporting logs: {str(e)}")

# Get roles
@router.get("/roles")
async def get_roles(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all roles with their permissions"""
    try:
        roles = db.query(Role).all()
        
        return {
            "success": True,
            "roles": [
                {
                    "id": role.id,
                    "name": role.name,
                    "description": role.description,
                    "permissions": [p.id for p in role.permissions],
                    "userCount": len(role.users),
                    "createdAt": role.created_at.isoformat(),
                    "updatedAt": role.updated_at.isoformat()
                }
                for role in roles
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving roles: {str(e)}")

# Create role
@router.post("/roles")
async def create_role(
    role_data: RoleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new role"""
    try:
        # Check if role name already exists
        existing_role = db.query(Role).filter(Role.name == role_data.name).first()
        if existing_role:
            raise HTTPException(status_code=400, detail="Role name already exists")
        
        # Create role
        role = Role(
            name=role_data.name,
            description=role_data.description,
            permissions=[db.query(Permission).get(pid) for pid in role_data.permissions]
        )
        
        db.add(role)
        db.commit()
        db.refresh(role)
        
        # Log the action
        security_service.log_audit(
            user_id=current_user.id,
            action="create_role",
            resource="role",
            resource_id=role.id,
            details={"role_name": role.name},
            ip_address="127.0.0.1",  # Get from request
            status="success",
            severity="medium"
        )
        
        return {
            "success": True,
            "role": {
                "id": role.id,
                "name": role.name,
                "description": role.description,
                "permissions": [p.id for p in role.permissions],
                "createdAt": role.created_at.isoformat()
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating role: {str(e)}")

# Update role
@router.put("/roles/{role_id}")
async def update_role(
    role_id: str,
    role_data: RoleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update an existing role"""
    try:
        role = db.query(Role).get(role_id)
        if not role:
            raise HTTPException(status_code=404, detail="Role not found")
        
        # Update role properties
        if role_data.name:
            role.name = role_data.name
        if role_data.description:
            role.description = role_data.description
        if role_data.permissions:
            role.permissions = [
                db.query(Permission).get(pid) 
                for pid in role_data.permissions
            ]
        
        role.updated_at = datetime.utcnow()
        db.commit()
        
        # Log the action
        security_service.log_audit(
            user_id=current_user.id,
            action="update_role",
            resource="role",
            resource_id=role.id,
            details={"role_name": role.name},
            ip_address="127.0.0.1",
            status="success",
            severity="medium"
        )
        
        return {
            "success": True,
            "role": {
                "id": role.id,
                "name": role.name,
                "description": role.description,
                "permissions": [p.id for p in role.permissions],
                "updatedAt": role.updated_at.isoformat()
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating role: {str(e)}")

# Delete role
@router.delete("/roles/{role_id}")
async def delete_role(
    role_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a role"""
    try:
        role = db.query(Role).get(role_id)
        if not role:
            raise HTTPException(status_code=404, detail="Role not found")
        
        # Check if role is assigned to any users
        if role.users:
            raise HTTPException(
                status_code=400, 
                detail="Cannot delete role that is assigned to users"
            )
        
        db.delete(role)
        db.commit()
        
        # Log the action
        security_service.log_audit(
            user_id=current_user.id,
            action="delete_role",
            resource="role",
            resource_id=role_id,
            details={"role_name": role.name},
            ip_address="127.0.0.1",
            status="success",
            severity="high"
        )
        
        return {"success": True, "message": "Role deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting role: {str(e)}")

# Get permissions
@router.get("/permissions")
async def get_permissions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all available permissions"""
    try:
        permissions = db.query(Permission).all()
        
        return {
            "success": True,
            "permissions": [
                {
                    "id": perm.id,
                    "name": perm.name,
                    "description": perm.description,
                    "category": perm.category,
                    "resource": perm.resource,
                    "action": perm.action
                }
                for perm in permissions
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving permissions: {str(e)}")

# Setup 2FA
@router.post("/2fa/setup")
async def setup_2fa(
    user_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Setup two-factor authentication"""
    try:
        target_user = db.query(User).get(user_id) if user_id else current_user
        if not target_user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Generate secret and backup codes
        secret = security_service.generate_2fa_secret()
        qr_code = security_service.generate_qr_code(target_user.email, secret)
        backup_codes = generate_backup_codes()
        
        # Save backup codes to user
        target_user.backup_codes = json.dumps(backup_codes)
        db.commit()
        
        return {
            "success": True,
            "secret": {
                "secret": secret,
                "qrCode": qr_code,
                "backupCodes": backup_codes
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error setting up 2FA: {str(e)}")

# Enable 2FA
@router.post("/2fa/enable")
async def enable_2fa(
    user_id: Optional[str] = None,
    secret: Optional[str] = None,
    verification_code: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Enable two-factor authentication after verification"""
    try:
        target_user = db.query(User).get(user_id) if user_id else current_user
        if not target_user:
            raise HTTPException(status_code=404, detail="User not found")
        
        if not secret or not verification_code:
            raise HTTPException(status_code=400, detail="Secret and verification code required")
        
        # Verify the code
        if security_service.verify_2fa_token(secret, verification_code):
            target_user.two_factor_enabled = True
            target_user.two_factor_secret = secret
            db.commit()
            
            return {"success": True, "message": "Two-factor authentication enabled"}
        else:
            raise HTTPException(status_code=400, detail="Invalid verification code")
            
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error enabling 2FA: {str(e)}")

# Get user activity
@router.get("/activity")
async def get_user_activity(
    user_id: Optional[str] = None,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get user activity logs"""
    try:
        query = db.query(AuditLog)
        
        if user_id:
            query = query.filter(AuditLog.user_id == user_id)
        
        activities = query.order_by(AuditLog.created_at.desc()).limit(limit).all()
        
        return {
            "success": True,
            "activities": [
                {
                    "id": activity.id,
                    "userId": activity.user_id,
                    "userName": activity.user.name if activity.user else "Unknown",
                    "userEmail": activity.user.email if activity.user else "Unknown",
                    "action": activity.action,
                    "resource": activity.resource,
                    "details": json.loads(activity.details) if activity.details else None,
                    "ipAddress": activity.ip_address,
                    "userAgent": activity.user_agent,
                    "timestamp": activity.created_at.isoformat(),
                    "status": activity.status
                }
                for activity in activities
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving user activity: {str(e)}")

# Resolve security alert
@router.post("/alerts/{alert_id}/resolve")
async def resolve_alert(
    alert_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Mark a security alert as resolved"""
    try:
        alert = db.query(SecurityAlert).get(alert_id)
        if not alert:
            raise HTTPException(status_code=404, detail="Alert not found")
        
        alert.resolved = True
        alert.resolved_at = datetime.utcnow()
        alert.resolved_by = current_user.id
        db.commit()
        
        return {"success": True, "message": "Alert resolved"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error resolving alert: {str(e)}")

# Block IP address
@router.post("/block-ip")
async def block_ip(
    ip_address: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Block an IP address"""
    try:
        if not validate_ip_address(ip_address):
            raise HTTPException(status_code=400, detail="Invalid IP address")
        
        # Add to blocked IPs
        blocked_ips = security_service.get_blocked_ips()
        if ip_address not in blocked_ips:
            blocked_ips.append(ip_address)
            security_service.save_blocked_ips(blocked_ips)
        
        # Create security alert
        alert = SecurityAlert(
            type="ip_blocked",
            title=f"IP Address Blocked",
            description=f"IP address {ip_address} has been blocked by admin",
            source=f"IP: {ip_address}",
            affected_user=None
        )
        db.add(alert)
        db.commit()
        
        return {"success": True, "message": "IP address blocked"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error blocking IP: {str(e)}")

# Get security settings
@router.get("/settings")
async def get_security_settings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get security settings configuration"""
    try:
        settings = security_service.get_security_settings()
        return {
            "success": True,
            "settings": settings
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving security settings: {str(e)}")

# Update security settings
@router.put("/settings")
async def update_security_settings(
    settings: Dict[str, Any],
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update security settings"""
    try:
        security_service.update_security_settings(settings)
        return {"success": True, "message": "Security settings updated"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating security settings: {str(e)}")

# Generate backup codes
@router.post("/2fa/backup-codes")
async def generate_new_backup_codes(
    user_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Generate new backup codes for 2FA"""
    try:
        target_user = db.query(User).get(user_id) if user_id else current_user
        if not target_user:
            raise HTTPException(status_code=404, detail="User not found")
        
        backup_codes = generate_backup_codes()
        target_user.backup_codes = json.dumps(backup_codes)
        db.commit()
        
        return {
            "success": True,
            "backupCodes": backup_codes
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating backup codes: {str(e)}")