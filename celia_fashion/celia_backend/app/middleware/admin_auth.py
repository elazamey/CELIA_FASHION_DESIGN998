"""
Middlewares المصادقة والتفويض للأدمن
تتضمن التحقق من صلاحيات الأدمن وأدوار مختلفة
"""

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
import json

from ..database import get_db
from ..models import User
from ..auth import verify_token

# إعداد Bearer Token
security = HTTPBearer()

# تعريف الأدوار والصلاحيات
ADMIN_ROLES = {
    'admin': {
        'name': 'مدير النظام',
        'permissions': [
            'users.view', 'users.create', 'users.update', 'users.delete', 'users.ban',
            'products.view', 'products.create', 'products.update', 'products.delete',
            'orders.view', 'orders.update', 'orders.cancel',
            'articles.view', 'articles.create', 'articles.update', 'articles.delete',
            'categories.view', 'categories.create', 'categories.update', 'categories.delete',
            'reviews.view', 'reviews.approve', 'reviews.delete',
            'analytics.view', 'analytics.export',
            'settings.view', 'settings.update',
            'system.view', 'system.maintain'
        ]
    },
    'moderator': {
        'name': 'مشرف',
        'permissions': [
            'users.view', 'users.update',
            'products.view', 'products.update',
            'orders.view', 'orders.update',
            'articles.view', 'articles.update',
            'categories.view',
            'reviews.view', 'reviews.approve',
            'analytics.view'
        ]
    },
    'editor': {
        'name': 'محرر',
        'permissions': [
            'products.view', 'products.update',
            'articles.view', 'articles.create', 'articles.update',
            'categories.view',
            'reviews.view'
        ]
    },
    'viewer': {
        'name': 'مراقب',
        'permissions': [
            'products.view',
            'articles.view',
            'categories.view',
            'reviews.view'
        ]
    }
}

class AdminAuthError(HTTPException):
    """خطأ مصادقة الأدمن"""
    def __init__(self, message: str = "غير مصرح بالوصول", status_code: int = status.HTTP_403_FORBIDDEN):
        super().__init__(
            status_code=status_code,
            detail=message,
            headers={"WWW-Authenticate": "Bearer"}
        )

async def get_current_admin_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    """
    الحصول على المستخدم الحالي والتحقق من صلاحيات الأدمن
    
    Args:
        credentials: بيانات المصادقة
        db: جلسة قاعدة البيانات
        
    Returns:
        User: المستخدم الحالي مع صلاحيات الأدمن
        
    Raises:
        AdminAuthError: إذا لم يكن المستخدم مدمن أو غير مخول
    """
    try:
        # التحقق من صحة الرمز
        token = credentials.credentials
        payload = verify_token(token)
        
        if payload is None:
            raise AdminAuthError("رمز المصادقة غير صحيح")
        
        user_id = payload.get("user_id")
        if user_id is None:
            raise AdminAuthError("بيانات الرمز غير مكتملة")
        
        # البحث عن المستخدم
        user = db.query(User).filter(User.id == user_id).first()
        if user is None:
            raise AdminAuthError("المستخدم غير موجود")
        
        # التحقق من حالة الحساب
        if not user.is_active:
            raise AdminAuthError("الحساب معطل")
        
        if user.banned_at:
            raise AdminAuthError("الحساب محظور")
        
        # التحقق من صلاحيات الأدمن
        if not _has_admin_permissions(user):
            raise AdminAuthError("ليس لديك صلاحية للوصول إلى لوحة التحكم")
        
        return user
        
    except AdminAuthError:
        raise
    except Exception as e:
        raise AdminAuthError(f"خطأ في التحقق من المصادقة: {str(e)}")

def _has_admin_permissions(user: User) -> bool:
    """
    التحقق من وجود صلاحيات الأدمن
    
    Args:
        user: المستخدم
        
    Returns:
        bool: True إذا كان لديه صلاحيات
    """
    # التحقق من أن المستخدم مدرفع كأدمن
    if not user.is_admin and not user.admin_role:
        return False
    
    # التحقق من دور الأدمن
    if user.admin_role not in ADMIN_ROLES:
        return False
    
    return True

def require_permission(permission: str):
    """
    decorator للتحقق من صلاحية محددة
    
    Args:
        permission: اسم الصلاحية المطلوبة
        
    Returns:
        decorator function
    """
    def permission_checker(current_user: User = Depends(get_current_admin_user)):
        if not _user_has_permission(current_user, permission):
            raise AdminAuthError(f"ليس لديك صلاحية: {permission}")
        return current_user
    
    return permission_checker

def require_role(role: str):
    """
    decorator للتحقق من دور محدد
    
    Args:
        role: الدور المطلوب
        
    Returns:
        decorator function
    """
    def role_checker(current_user: User = Depends(get_current_admin_user)):
        if current_user.admin_role != role:
            raise AdminAuthError(f"يتطلب دور: {ADMIN_ROLES[role]['name']}")
        return current_user
    
    return role_checker

def require_min_role(minimum_role: str):
    """
    decorator للتحقق من حد أدنى للدور
    
    Args:
        minimum_role: الحد الأدنى للدور
        
    Returns:
        decorator function
    """
    def min_role_checker(current_user: User = Depends(get_current_admin_user)):
        role_hierarchy = {'viewer': 1, 'editor': 2, 'moderator': 3, 'admin': 4}
        user_level = role_hierarchy.get(current_user.admin_role, 0)
        required_level = role_hierarchy.get(minimum_role, 0)
        
        if user_level < required_level:
            raise AdminAuthError(
                f"يتطلب دور {ADMIN_ROLES[minimum_role]['name']} أو أعلى"
            )
        return current_user
    
    return min_role_checker

def _user_has_permission(user: User, permission: str) -> bool:
    """
    التحقق من وجود صلاحية محددة للمستخدم
    
    Args:
        user: المستخدم
        permission: الصلاحية
        
    Returns:
        bool: True إذا كان لديه الصلاحية
    """
    if not _has_admin_permissions(user):
        return False
    
    # الصلاحيات المخصصة (إذا وجدت)
    if user.admin_permissions:
        try:
            custom_permissions = json.loads(user.admin_permissions)
            if permission in custom_permissions:
                return True
        except json.JSONDecodeError:
            pass
    
    # الصلاحيات الافتراضية للدور
    role_permissions = ADMIN_ROLES.get(user.admin_role, {}).get('permissions', [])
    return permission in role_permissions

def get_user_permissions(user: User) -> List[str]:
    """
    الحصول على جميع صلاحيات المستخدم
    
    Args:
        user: المستخدم
        
    Returns:
        List[str]: قائمة الصلاحيات
    """
    if not _has_admin_permissions(user):
        return []
    
    # الصلاحيات المخصصة
    if user.admin_permissions:
        try:
            custom_permissions = json.loads(user.admin_permissions)
            return custom_permissions
        except json.JSONDecodeError:
            pass
    
    # الصلاحيات الافتراضية للدور
    return ADMIN_ROLES.get(user.admin_role, {}).get('permissions', [])

def get_admin_role_info(role: str) -> Dict[str, Any]:
    """
    الحصول على معلومات الدور
    
    Args:
        role: اسم الدور
        
    Returns:
        Dict: معلومات الدور
    """
    return ADMIN_ROLES.get(role, {})

def is_admin(user: User) -> bool:
    """
    التحقق من أن المستخدم أدمن
    
    Args:
        user: المستخدم
        
    Returns:
        bool: True إذا كان أدمن
    """
    return _has_admin_permissions(user)

def can_manage_users(current_user: User) -> bool:
    """
    التحقق من صلاحية إدارة المستخدمين
    
    Args:
        current_user: المستخدم الحالي
        
    Returns:
        bool: True إذا كان يمكنه إدارة المستخدمين
    """
    return _user_has_permission(current_user, 'users.view')

def can_manage_products(current_user: User) -> bool:
    """
    التحقق من صلاحية إدارة المنتجات
    
    Args:
        current_user: المستخدم الحالي
        
    Returns:
        bool: True إذا كان يمكنه إدارة المنتجات
    """
    return _user_has_permission(current_user, 'products.view')

def can_manage_orders(current_user: User) -> bool:
    """
    التحقق من صلاحية إدارة الطلبات
    
    Args:
        current_user: المستخدم الحالي
        
    Returns:
        bool: True إذا كان يمكنه إدارة الطلبات
    """
    return _user_has_permission(current_user, 'orders.view')

def can_manage_articles(current_user: User) -> bool:
    """
    التحقق من صلاحية إدارة المقالات
    
    Args:
        current_user: المستخدم الحالي
        
    Returns:
        bool: True إذا كان يمكنه إدارة المقالات
    """
    return _user_has_permission(current_user, 'articles.view')

def can_view_analytics(current_user: User) -> bool:
    """
    التحقق من صلاحية عرض التحليلات
    
    Args:
        current_user: المستخدم الحالي
        
    Returns:
        bool: True إذا كان يمكنه عرض التحليلات
    """
    return _user_has_permission(current_user, 'analytics.view')

def can_ban_users(current_user: User) -> bool:
    """
    التحقق من صلاحية حظر المستخدمين
    
    Args:
        current_user: المستخدم الحالي
        
    Returns:
        bool: True إذا كان يمكنه حظر المستخدمين
    """
    return _user_has_permission(current_user, 'users.ban')

def can_delete_items(current_user: User) -> bool:
    """
    التحقق من صلاحية حذف العناصر
    
    Args:
        current_user: المستخدم الحالي
        
    Returns:
        bool: True إذا كان يمكنه حذف العناصر
    """
    return any([
        _user_has_permission(current_user, 'users.delete'),
        _user_has_permission(current_user, 'products.delete'),
        _user_has_permission(current_user, 'articles.delete'),
        _user_has_permission(current_user, 'categories.delete'),
        _user_has_permission(current_user, 'reviews.delete')
    ])

# ==================== Middleware للحماية الشاملة ====================

class AdminSecurityMiddleware:
    """Middleware للحماية الشاملة للـ Admin APIs"""
    
    def __init__(self):
        self.protected_endpoints = [
            '/api/admin',
            '/api/admin/',
        ]
    
    def should_protect(self, path: str) -> bool:
        """
        تحديد ما إذا كان يجب حماية المسار
        
        Args:
            path: مسار الطلب
            
        Returns:
            bool: True إذا كان يجب الحماية
        """
        return any(path.startswith(endpoint) for endpoint in self.protected_endpoints)
    
    def get_required_permission(self, method: str, path: str) -> Optional[str]:
        """
        تحديد الصلاحية المطلوبة لمسار معين
        
        Args:
            method: طريقة الطلب
            path: مسار الطلب
            
        Returns:
            Optional[str]: الصلاحية المطلوبة أو None
        """
        # قواعد تعيين الصلاحيات للمسارات
        permissions_map = {
            # إدارة المستخدمين
            ('GET', '/api/admin/users'): 'users.view',
            ('POST', '/api/admin/users'): 'users.create',
            ('PUT', '/api/admin/users'): 'users.update',
            ('DELETE', '/api/admin/users'): 'users.delete',
            ('POST', '/api/admin/users/ban'): 'users.ban',
            ('POST', '/api/admin/users/unban'): 'users.ban',
            
            # إدارة المنتجات
            ('GET', '/api/admin/products'): 'products.view',
            ('POST', '/api/admin/products'): 'products.create',
            ('PUT', '/api/admin/products'): 'products.update',
            ('DELETE', '/api/admin/products'): 'products.delete',
            
            # إدارة الطلبات
            ('GET', '/api/admin/orders'): 'orders.view',
            ('PUT', '/api/admin/orders'): 'orders.update',
            ('POST', '/api/admin/orders/cancel'): 'orders.cancel',
            
            # إدارة المقالات
            ('GET', '/api/admin/articles'): 'articles.view',
            ('POST', '/api/admin/articles'): 'articles.create',
            ('PUT', '/api/admin/articles'): 'articles.update',
            ('DELETE', '/api/admin/articles'): 'articles.delete',
            
            # التحليلات
            ('GET', '/api/admin/analytics'): 'analytics.view',
            ('GET', '/api/admin/stats'): 'analytics.view',
            ('GET', '/api/admin/dashboard'): 'analytics.view',
            
            # الإعدادات
            ('GET', '/api/admin/settings'): 'settings.view',
            ('PUT', '/api/admin/settings'): 'settings.update',
        }
        
        # البحث عن المطابقة التامة
        key = (method, path)
        if key in permissions_map:
            return permissions_map[key]
        
        # البحث عن المطابقة النمطية
        for (method_pattern, path_pattern), permission in permissions_map.items():
            if method_pattern == method and self._match_path_pattern(path_pattern, path):
                return permission
        
        return None
    
    def _match_path_pattern(self, pattern: str, path: str) -> bool:
        """
        مطابقة نمط المسار
        
        Args:
            pattern: النمط
            path: المسار
            
        Returns:
            bool: True إذا كان مطابق
        """
        import re
        
        # تحويل النمط إلى regex
        regex_pattern = pattern.replace('*', '.*').replace('{id}', r'\d+')
        
        try:
            return bool(re.match(f'^{regex_pattern}$', path))
        except re.error:
            return False