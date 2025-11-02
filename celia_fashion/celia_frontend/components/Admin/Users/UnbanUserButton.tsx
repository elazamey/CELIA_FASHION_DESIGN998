/**
 * زر إلغاء حظر المستخدم
 * يوفر آلية لإلغاء حظر مستخدم محظور
 */

import React, { useState } from 'react';
import { UserCheck, CheckCircle } from 'lucide-react';
import { useAdminUsersAPI } from '../../../lib/api/admin/users';

interface UnbanUserButtonProps {
  userId: number;
  onSuccess?: () => void;
  className?: string;
  disabled?: boolean;
}

export const UnbanUserButton: React.FC<UnbanUserButtonProps> = ({
  userId,
  onSuccess,
  className = '',
  disabled = false,
}) => {
  const [loading, setLoading] = useState(false);
  const { unbanUser } = useAdminUsersAPI();

  const handleUnbanUser = async () => {
    setLoading(true);
    try {
      await unbanUser(userId);
      onSuccess?.();
    } catch (error) {
      console.error('Error unbanning user:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleUnbanUser}
      disabled={disabled || loading}
      className={`${className} disabled:opacity-50 disabled:cursor-not-allowed`}
      title="إلغاء حظر المستخدم"
    >
      {loading ? (
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
      ) : (
        <UserCheck className="h-4 w-4" />
      )}
    </button>
  );
};