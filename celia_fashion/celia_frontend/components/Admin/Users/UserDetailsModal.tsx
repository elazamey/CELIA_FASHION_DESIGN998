/**
 * مودال عرض تفاصيل المستخدم
 * يعرض معلومات المستخدم الكاملة وإحصائياته
 */

import React from 'react';
import { 
  X, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  User, 
  Shield,
  ShoppingBag,
  DollarSign,
  Eye,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import { UserResponse } from '../../../types/user';
import { UserStatsCard } from './UserStatsCard';

interface UserDetailsModalProps {
  user: UserResponse;
  isOpen: boolean;
  onClose: () => void;
}

export const UserDetailsModal: React.FC<UserDetailsModalProps> = ({
  user,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusIcon = (isActive: boolean) => {
    return isActive ? (
      <CheckCircle className="h-5 w-5 text-green-500" />
    ) : (
      <XCircle className="h-5 w-5 text-red-500" />
    );
  };

  const getVerificationIcon = (isVerified: boolean) => {
    return isVerified ? (
      <CheckCircle className="h-5 w-5 text-blue-500" />
    ) : (
      <Clock className="h-5 w-5 text-yellow-500" />
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        {/* Background overlay */}
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
          onClick={onClose}
        ></div>

        {/* Modal */}
        <div className="relative bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">تفاصيل المستخدم</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="h-6 w-6 text-gray-400" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* User basic info */}
            <div className="flex items-start space-x-6 space-x-reverse mb-8">
              {/* Avatar */}
              <div className="flex-shrink-0">
                {user.profile_image ? (
                  <img
                    className="h-24 w-24 rounded-full object-cover"
                    src={user.profile_image}
                    alt={user.full_name}
                  />
                ) : (
                  <div className="h-24 w-24 rounded-full bg-gray-300 flex items-center justify-center">
                    <User className="h-12 w-12 text-gray-600" />
                  </div>
                )}
              </div>

              {/* User details */}
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {user.full_name}
                </h3>
                
                <div className="flex items-center gap-4 mb-4">
                  {getStatusIcon(user.is_active)}
                  <span className={`text-sm font-medium ${
                    user.is_active ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {user.is_active ? 'نشط' : 'محظور'}
                  </span>

                  {getVerificationIcon(user.is_verified)}
                  <span className={`text-sm font-medium ${
                    user.is_verified ? 'text-blue-700' : 'text-yellow-700'
                  }`}>
                    {user.is_verified ? 'مؤكد' : 'غير مؤكد'}
                  </span>

                  {user.is_admin && (
                    <>
                      <Shield className="h-5 w-5 text-purple-500" />
                      <span className="text-sm font-medium text-purple-700">
                        مدير
                      </span>
                    </>
                  )}
                </div>

                {/* Contact info */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Mail className="h-4 w-4" />
                    <span>{user.email}</span>
                  </div>
                  
                  {user.phone && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Phone className="h-4 w-4" />
                      <span>{user.phone}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar className="h-4 w-4" />
                    <span>تاريخ التسجيل: {formatDate(user.created_at)}</span>
                  </div>
                  
                  {user.last_login && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Clock className="h-4 w-4" />
                      <span>آخر دخول: {formatDate(user.last_login)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Address information */}
            {(user.address_line1 || user.city || user.country) && (
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">معلومات العنوان</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-start gap-2 text-gray-600">
                    <MapPin className="h-4 w-4 mt-1 flex-shrink-0" />
                    <div className="text-sm">
                      {user.address_line1 && <div>{user.address_line1}</div>}
                      {user.address_line2 && <div>{user.address_line2}</div>}
                      <div>
                        {user.city && `${user.city}`}
                        {user.state && `, ${user.state}`}
                        {user.postal_code && ` ${user.postal_code}`}
                      </div>
                      {user.country && <div>{user.country}</div>}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Statistics */}
            <div className="mb-8">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">إحصائيات المستخدم</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <UserStatsCard
                  title="عدد الطلبات"
                  value="12"
                  icon={ShoppingBag}
                  color="blue"
                />
                <UserStatsCard
                  title="إجمالي الإنفاق"
                  value="1,250 ريال"
                  icon={DollarSign}
                  color="green"
                />
                <UserStatsCard
                  title="متوسط الطلب"
                  value="104 ريال"
                  icon={Eye}
                  color="purple"
                />
              </div>
            </div>

            {/* Recent activities placeholder */}
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4">آخر الأنشطة</h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-500 text-center py-8">
                  <Eye className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  لا توجد أنشطة حديثة
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-4 p-6 border-t border-gray-200 bg-gray-50">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 transition-colors"
            >
              إغلاق
            </button>
            <button className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
              تعديل المستخدم
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};