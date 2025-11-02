import React, { useState } from 'react';
import {
  CheckIcon,
  XMarkIcon,
  PencilIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';

interface Permission {
  id: string;
  name: string;
  description: string;
  category: string;
  resource: string;
  action: string;
}

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  userCount: number;
  createdAt: string;
  updatedAt: string;
}

interface PermissionMatrixProps {
  roles: Role[];
  permissions: Permission[];
  onBulkUpdate: (updates: { roleId: string; permissions: string[] }[]) => void;
}

const PermissionMatrix: React.FC<PermissionMatrixProps> = ({
  roles,
  permissions,
  onBulkUpdate,
}) => {
  const [editingPermissions, setEditingPermissions] = useState<{ [key: string]: string[] }>({});
  const [hasChanges, setHasChanges] = useState(false);
  const [filterCategory, setFilterCategory] = useState('all');

  const categories = [...new Set(permissions.map(p => p.category))];
  const filteredPermissions = filterCategory === 'all' 
    ? permissions 
    : permissions.filter(p => p.category === filterCategory);

  const startEditing = (roleId: string) => {
    const role = roles.find(r => r.id === roleId);
    if (role) {
      setEditingPermissions(prev => ({
        ...prev,
        [roleId]: [...role.permissions],
      }));
    }
  };

  const cancelEditing = (roleId: string) => {
    setEditingPermissions(prev => {
      const newState = { ...prev };
      delete newState[roleId];
      return newState;
    });
    setHasChanges(false);
  };

  const togglePermission = (roleId: string, permissionId: string) => {
    setEditingPermissions(prev => ({
      ...prev,
      [roleId]: prev[roleId]?.includes(permissionId)
        ? prev[roleId].filter(id => id !== permissionId)
        : [...(prev[roleId] || []), permissionId],
    }));
    setHasChanges(true);
  };

  const saveChanges = () => {
    const updates = Object.entries(editingPermissions).map(([roleId, permissions]) => ({
      roleId,
      permissions,
    }));
    
    onBulkUpdate(updates);
    setEditingPermissions({});
    setHasChanges(false);
  };

  const hasRoleChanges = (roleId: string) => {
    const originalRole = roles.find(r => r.id === roleId);
    const editingRole = editingPermissions[roleId];
    return editingRole && originalRole && 
      JSON.stringify(editingRole.sort()) !== JSON.stringify(originalRole.permissions.sort());
  };

  const getPermissionStatus = (roleId: string, permissionId: string) => {
    const role = roles.find(r => r.id === roleId);
    const editing = editingPermissions[roleId];
    
    if (editing) {
      return editing.includes(permissionId);
    }
    return role?.permissions.includes(permissionId) || false;
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <label className="block text-sm font-medium text-gray-700">
            فلترة حسب الفئة:
          </label>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="block rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          >
            <option value="all">جميع الفئات</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
        
        {hasChanges && (
          <div className="flex items-center space-x-2">
            <button
              onClick={saveChanges}
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
            >
              <ArrowPathIcon className="h-4 w-4 ml-1" />
              حفظ التغييرات
            </button>
          </div>
        )}
      </div>

      {/* Permission Matrix */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="sticky left-0 z-10 bg-gray-50 px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                الصلاحية / الدور
              </th>
              {roles.map(role => (
                <th
                  key={role.id}
                  className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b min-w-32"
                >
                  <div className="flex flex-col items-center space-y-1">
                    <div className="font-semibold text-gray-900">{role.name}</div>
                    <div className="text-xs text-gray-500">
                      {role.userCount} مستخدم
                    </div>
                    <div className="flex items-center space-x-1">
                      {editingPermissions[role.id] ? (
                        <>
                          <button
                            onClick={() => cancelEditing(role.id)}
                            className="text-xs text-red-600 hover:text-red-800"
                          >
                            <XMarkIcon className="h-3 w-3" />
                          </button>
                          <button
                            onClick={saveChanges}
                            disabled={!hasRoleChanges(role.id)}
                            className={`text-xs ${
                              hasRoleChanges(role.id) 
                                ? 'text-green-600 hover:text-green-800' 
                                : 'text-gray-400'
                            }`}
                          >
                            <CheckIcon className="h-3 w-3" />
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => startEditing(role.id)}
                          className="text-xs text-indigo-600 hover:text-indigo-800"
                        >
                          <PencilIcon className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredPermissions.map((permission, index) => (
              <tr key={permission.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="sticky left-0 z-10 bg-white px-6 py-4 whitespace-nowrap border-r">
                  <div className="flex flex-col">
                    <div className="text-sm font-medium text-gray-900">
                      {permission.name}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {permission.description}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {permission.resource} • {permission.action}
                    </div>
                  </div>
                </td>
                {roles.map(role => (
                  <td key={`${role.id}-${permission.id}`} className="px-6 py-4 whitespace-nowrap text-center border-r last:border-r-0">
                    <div className="flex items-center justify-center">
                      {editingPermissions[role.id] ? (
                        <button
                          onClick={() => togglePermission(role.id, permission.id)}
                          className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors ${
                            getPermissionStatus(role.id, permission.id)
                              ? 'bg-green-100 text-green-600 hover:bg-green-200'
                              : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                          }`}
                        >
                          {getPermissionStatus(role.id, permission.id) ? (
                            <CheckIcon className="h-5 w-5" />
                          ) : (
                            <XMarkIcon className="h-5 w-5" />
                          )}
                        </button>
                      ) : (
                        <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${
                          getPermissionStatus(role.id, permission.id)
                            ? 'bg-green-100 text-green-600'
                            : 'bg-gray-100 text-gray-400'
                        }`}>
                          {getPermissionStatus(role.id, permission.id) ? (
                            <CheckIcon className="h-5 w-5" />
                          ) : (
                            <XMarkIcon className="h-5 w-5" />
                          )}
                        </div>
                      )}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary Statistics */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h4 className="text-sm font-medium text-gray-900 mb-3">إحصائيات الصلاحيات</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {roles.map(role => {
            const totalPermissions = permissions.length;
            const rolePermissions = role.permissions.length;
            const percentage = totalPermissions > 0 ? (rolePermissions / totalPermissions * 100) : 0;
            
            return (
              <div key={role.id} className="bg-white p-3 rounded border">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{role.name}</div>
                    <div className="text-xs text-gray-500">
                      {rolePermissions} من {totalPermissions} صلاحية
                    </div>
                  </div>
                  <div className="text-lg font-bold text-indigo-600">
                    {percentage.toFixed(0)}%
                  </div>
                </div>
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <h4 className="text-sm font-medium text-gray-900 mb-3">إجراءات سريعة</h4>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              const updates = roles.map(role => ({
                roleId: role.id,
                permissions: permissions.map(p => p.id), // Grant all permissions
              }));
              onBulkUpdate(updates);
            }}
            className="px-3 py-1 text-xs bg-green-100 text-green-800 rounded hover:bg-green-200"
          >
            منح جميع الصلاحيات لجميع الأدوار
          </button>
          <button
            onClick={() => {
              const updates = roles.map(role => ({
                roleId: role.id,
                permissions: [], // Remove all permissions
              }));
              onBulkUpdate(updates);
            }}
            className="px-3 py-1 text-xs bg-red-100 text-red-800 rounded hover:bg-red-200"
          >
            إزالة جميع الصلاحيات
          </button>
          <button
            onClick={() => {
              // Reset to default permissions for each role
              // This would typically fetch default configurations
              window.location.reload();
            }}
            className="px-3 py-1 text-xs bg-blue-100 text-blue-800 rounded hover:bg-blue-200"
          >
            إعادة تعيين إلى الإعدادات الافتراضية
          </button>
        </div>
      </div>
    </div>
  );
};

export default PermissionMatrix;