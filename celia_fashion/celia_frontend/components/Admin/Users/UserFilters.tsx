/**
 * مكون فلاتر المستخدمين
 * يوفر فلاتر للبحث حسب الدور والحالة
 */

import React from 'react';
import { Filter, Calendar, User, ShieldCheck, CheckCircle } from 'lucide-react';

// تعريف بسيط للفلاتر هنا لتجنب مشاكل الاستيراد المتبادل
interface AdminUserFilters {
  search?: string;
  role?: 'admin' | 'user' | 'moderator';
  status?: 'active' | 'banned' | 'pending';
  registrationDate?: 'today' | 'week' | 'month' | 'year';
}

interface UserFiltersProps {
  filters: AdminUserFilters;
  onRoleFilter: (role: string) => void;
  onStatusFilter: (status: string) => void;
}

export const UserFilters: React.FC<UserFiltersProps> = ({
  filters,
  onRoleFilter,
  onStatusFilter,
}) => {
  return (
    <div className="flex gap-4">
      {/* فلتر الدور */}
      <div className="relative">
        <ShieldCheck className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        <select
          value={filters.role || ''}
          onChange={(e) => onRoleFilter(e.target.value)}
          className="pl-3 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white min-w-[140px]"
        >
          <option value="">جميع الأدوار</option>
          <option value="admin">مدير</option>
          <option value="user">مستخدم</option>
          <option value="moderator">مشرف</option>
        </select>
      </div>

      {/* فلتر الحالة */}
      <div className="relative">
        <CheckCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        <select
          value={filters.status || ''}
          onChange={(e) => onStatusFilter(e.target.value)}
          className="pl-3 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white min-w-[140px]"
        >
          <option value="">جميع الحالات</option>
          <option value="active">نشط</option>
          <option value="banned">محظور</option>
          <option value="pending">في انتظار التفعيل</option>
        </select>
      </div>

      {/* فلتر تاريخ التسجيل */}
      <div className="relative">
        <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        <select
          value={filters.registrationDate || ''}
          onChange={(e) => {
            const newFilters = { ...filters, registrationDate: e.target.value as any };
            // يمكن إضافة منطق الفلترة هنا
          }}
          className="pl-3 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white min-w-[160px]"
        >
          <option value="">جميع التواريخ</option>
          <option value="today">اليوم</option>
          <option value="week">هذا الأسبوع</option>
          <option value="month">هذا الشهر</option>
          <option value="year">هذا العام</option>
        </select>
      </div>

      {/* زر إزالة الفلاتر */}
      {(filters.role || filters.status || filters.registrationDate || filters.search) && (
        <button
          onClick={() => {
            onRoleFilter('');
            onStatusFilter('');
            // يمكن إضافة إزالة فلاتر أخرى هنا
          }}
          className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center gap-2"
        >
          <Filter className="h-4 w-4" />
          إزالة الفلاتر
        </button>
      )}
    </div>
  );
};