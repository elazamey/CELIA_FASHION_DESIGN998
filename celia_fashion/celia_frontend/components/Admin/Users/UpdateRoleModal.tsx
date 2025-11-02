/**
 * مودال تحديث دور المستخدم
 * يسمح بتغيير دور المستخدم بين admin و user و moderator
 */

import React, { useState } from 'react';
import { X, Shield, User, Users, AlertTriangle } from 'lucide-react';
import { UserResponse } from '../../../types/user';
import { useAdminUsersAPI } from '../../../lib/api/admin/users';

interface UpdateRoleModalProps {
  user: UserResponse;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const UpdateRoleModal: React.FC<UpdateRoleModalProps> = ({
  user,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [selectedRole, setSelectedRole] = useState<'admin' | 'user' | 'moderator'>(
    user.is_admin ? 'admin' : 'user'
  );
  const [loading, setLoading] = useState(false);
  const { updateUserRole } = useAdminUsersAPI();

  const roles = [
    {
      id: 'admin' as const,
      name: 'مدير',
      description: 'وصول كامل لجميع ميزات الإدارة',
      icon: Shield,
      color: 'purple',
    },
    {
      id: 'moderator' as const,
      name: 'مشرف',
      description: 'إدارة المحتوى والمستخدمين المحدودة',
      icon: Users,
      color: 'blue',
    },
    {
      id: 'user' as const,
      name: 'مستخدم',
      description: 'صلاحيات المستخدم العادي',
      icon: User,
      color: 'gray',
    },
  ];

  const handleUpdateRole = async () => {
    if (selectedRole === (user.is_admin ? 'admin' : 'user')) {
      onClose();
      return;
    }

    setLoading(true);
    try {
      await updateUserRole(user.id, selectedRole);
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Error updating user role:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const currentRole = user.is_admin ? 'admin' : 'user';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        {/* Background overlay */}
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
          onClick={onClose}
        ></div>

        {/* Modal */}
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">تحديث دور المستخدم</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="h-5 w-5 text-gray-400" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* User info */}
            <div className="flex items-center gap-3 mb-6 p-3 bg-gray-50 rounded-lg">
              {user.profile_image ? (
                <img
                  className="h-10 w-10 rounded-full object-cover"
                  src={user.profile_image}
                  alt={user.full_name}
                />
              ) : (
                <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                  <User className="h-6 w-6 text-gray-600" />
                </div>
              )}
              <div>
                <p className="font-medium text-gray-900">{user.full_name}</p>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
            </div>

            {/* Current role */}
            <div className="mb-4">
              <p className="text-sm font-medium text-gray-700 mb-2">الدور الحالي:</p>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
                <Shield className="h-4 w-4" />
                {roles.find(r => r.id === currentRole)?.name || 'مستخدم'}
              </div>
            </div>

            {/* Role selection */}
            <div className="space-y-3">
              <p className="text-sm font-medium text-gray-700">اختر الدور الجديد:</p>
              {roles.map((role) => {
                const Icon = role.icon;
                const isSelected = selectedRole === role.id;
                const isCurrentRole = currentRole === role.id;

                return (
                  <div
                    key={role.id}
                    className={`relative cursor-pointer rounded-lg border p-4 transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    } ${isCurrentRole ? 'opacity-50 cursor-not-allowed' : ''}`}
                    onClick={() => !isCurrentRole && setSelectedRole(role.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        role.color === 'purple' ? 'bg-purple-100' :
                        role.color === 'blue' ? 'bg-blue-100' : 'bg-gray-100'
                      }`}>
                        <Icon className={`h-5 w-5 ${
                          role.color === 'purple' ? 'text-purple-600' :
                          role.color === 'blue' ? 'text-blue-600' : 'text-gray-600'
                        }`} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{role.name}</p>
                        <p className="text-sm text-gray-500">{role.description}</p>
                      </div>
                      {isSelected && (
                        <div className="h-5 w-5 rounded-full bg-blue-500 flex items-center justify-center">
                          <CheckCircle className="h-3 w-3 text-white" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Warning for changing from admin */}
            {user.is_admin && selectedRole !== 'admin' && (
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-yellow-800">تحذير</p>
                    <p className="text-yellow-700 mt-1">
                      ستتوقف صلاحيات الإدارة لهذا المستخدم فور تغيير دوره.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex gap-4 p-6 border-t border-gray-200 bg-gray-50">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 transition-colors"
              disabled={loading}
            >
              إلغاء
            </button>
            <button
              onClick={handleUpdateRole}
              disabled={loading || selectedRole === currentRole}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  جاري التحديث...
                </div>
              ) : (
                'تحديث الدور'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};