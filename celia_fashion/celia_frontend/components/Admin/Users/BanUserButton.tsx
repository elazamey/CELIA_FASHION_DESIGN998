/**
 * زر حظر المستخدم
 * يوفر آلية لحظر مستخدم مع تأكيد
 */

import React, { useState } from 'react';
import { UserX, AlertTriangle } from 'lucide-react';
import { useAdminUsersAPI } from '../../../lib/api/admin/users';

interface BanUserButtonProps {
  userId: number;
  onSuccess?: () => void;
  className?: string;
  disabled?: boolean;
}

export const BanUserButton: React.FC<BanUserButtonProps> = ({
  userId,
  onSuccess,
  className = '',
  disabled = false,
}) => {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const { banUser } = useAdminUsersAPI();

  const handleBanUser = async () => {
    setLoading(true);
    try {
      await banUser(userId);
      setShowConfirmModal(false);
      onSuccess?.();
    } catch (error) {
      console.error('Error banning user:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setShowConfirmModal(true)}
        disabled={disabled || loading}
        className={`${className} disabled:opacity-50 disabled:cursor-not-allowed`}
        title="حظر المستخدم"
      >
        {loading ? (
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
        ) : (
          <UserX className="h-4 w-4" />
        )}
      </button>

      {/* مودال تأكيد الحظر */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            {/* Background overlay */}
            <div 
              className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
              onClick={() => setShowConfirmModal(false)}
            ></div>

            {/* Modal */}
            <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full">
              <div className="p-6">
                {/* Warning icon */}
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>

                {/* Content */}
                <div className="text-center">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    تأكيد حظر المستخدم
                  </h3>
                  <p className="text-sm text-gray-500 mb-6">
                    هل أنت متأكد من حظر هذا المستخدم؟ لن يتمكن من تسجيل الدخول أو استخدام النظام.
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-4">
                  <button
                    onClick={() => setShowConfirmModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                    disabled={loading}
                  >
                    إلغاء
                  </button>
                  <button
                    onClick={handleBanUser}
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                        جاري الحظر...
                      </div>
                    ) : (
                      'حظر المستخدم'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};