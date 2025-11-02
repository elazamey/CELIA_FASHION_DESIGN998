/**
 * Admin Users API Integration
 * يوفر جميع العمليات المطلوبة لإدارة المستخدمين
 */

import { UserResponse } from '../../../types/user';

// تعريف الأنواع محلياً لتجنب مشاكل الاستيراد المتبادل
interface AdminUserFilters {
  search?: string;
  role?: 'admin' | 'user' | 'moderator';
  status?: 'active' | 'banned' | 'pending';
  registrationDate?: 'today' | 'week' | 'month' | 'year';
}

interface AdminPagination {
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
  totalItems: number;
}

// أنواع الطلبات
interface UsersApiResponse {
  users: UserResponse[];
  pagination: AdminPagination;
}

interface UpdateUserRoleRequest {
  role: 'admin' | 'user' | 'moderator';
}

interface CreateUserRequest {
  email: string;
  full_name: string;
  password: string;
  is_admin?: boolean;
  phone?: string;
}

interface UpdateUserRequest {
  full_name?: string;
  phone?: string;
  is_active?: boolean;
  is_verified?: boolean;
}

// URL أساسي للAPI
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

// Helper functions
const handleResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    const errorMessage = errorData?.message || errorData?.error || `HTTP Error: ${response.status}`;
    throw new Error(errorMessage);
  }
  return response.json();
};

const handleError = (error: unknown): never => {
  console.error('API Error:', error);
  if (error instanceof Error) {
    throw error;
  }
  throw new Error('حدث خطأ غير متوقع');
};

// إعداد headers للمخطلبات
const getAuthHeaders = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

/**
 * جلب قائمة المستخدمين مع الفلاتر والترقيم
 */
export const fetchUsers = async (filters: AdminUserFilters = {}): Promise<UsersApiResponse> => {
  try {
    const params = new URLSearchParams();
    
    // إضافة الفلاتر كمعاملات URL
    if (filters.search) params.append('search', filters.search);
    if (filters.role) params.append('role', filters.role);
    if (filters.status) params.append('status', filters.status);
    if (filters.registrationDate) params.append('registration_date', filters.registrationDate);
    
    // إضافة معاملات الترقيم (يمكن إضافتها من store)
    const currentPage = 1; // يمكن جعلها متغيرة
    const itemsPerPage = 10;
    
    params.append('page', currentPage.toString());
    params.append('limit', itemsPerPage.toString());

    const response = await fetch(`${API_BASE_URL}/admin/users?${params.toString()}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    const data = await handleResponse<UsersApiResponse>(response);
    return data;
  } catch (error) {
    handleError(error);
  }
};

/**
 * جلب تفاصيل مستخدم واحد
 */
export const fetchUserDetails = async (userId: number): Promise<UserResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    const data = await handleResponse<UserResponse>(response);
    return data;
  } catch (error) {
    handleError(error);
  }
};

/**
 * إنشاء مستخدم جديد
 */
export const createUser = async (userData: CreateUserRequest): Promise<UserResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/users`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(userData),
    });

    const data = await handleResponse<UserResponse>(response);
    return data;
  } catch (error) {
    handleError(error);
  }
};

/**
 * تحديث بيانات المستخدم
 */
export const updateUser = async (userId: number, updates: UpdateUserRequest): Promise<UserResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updates),
    });

    const data = await handleResponse<UserResponse>(response);
    return data;
  } catch (error) {
    handleError(error);
  }
};

/**
 * حذف مستخدم
 */
export const deleteUser = async (userId: number): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    await handleResponse<void>(response);
  } catch (error) {
    handleError(error);
  }
};

/**
 * تحديث دور المستخدم
 */
export const updateUserRole = async (userId: number, role: 'admin' | 'user' | 'moderator'): Promise<UserResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/role`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ role }),
    });

    const data = await handleResponse<UserResponse>(response);
    return data;
  } catch (error) {
    handleError(error);
  }
};

/**
 * حظر مستخدم
 */
export const banUser = async (userId: number): Promise<UserResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/ban`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });

    const data = await handleResponse<UserResponse>(response);
    return data;
  } catch (error) {
    handleError(error);
  }
};

/**
 * إلغاء حظر مستخدم
 */
export const unbanUser = async (userId: number): Promise<UserResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/unban`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });

    const data = await handleResponse<UserResponse>(response);
    return data;
  } catch (error) {
    handleError(error);
  }
};

/**
 * جلب إحصائيات المستخدم
 */
export const fetchUserStats = async (userId: number) => {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/stats`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    const data = await handleResponse<{
      orderCount: number;
      totalSpent: number;
      averageOrderValue: number;
      lastOrderDate?: string;
      registrationDate: string;
    }>(response);
    
    return data;
  } catch (error) {
    handleError(error);
  }
};

/**
 * جلب آخر أنشطة المستخدم
 */
export const fetchUserActivities = async (userId: number) => {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/activities`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    const data = await handleResponse<Array<{
      id: string;
      type: string;
      description: string;
      timestamp: string;
      metadata?: any;
    }>>(response);
    
    return data;
  } catch (error) {
    handleError(error);
  }
};

/**
 * تصدير بيانات المستخدمين
 */
export const exportUsers = async (filters: AdminUserFilters = {}): Promise<Blob> => {
  try {
    const params = new URLSearchParams();
    
    if (filters.search) params.append('search', filters.search);
    if (filters.role) params.append('role', filters.role);
    if (filters.status) params.append('status', filters.status);

    const response = await fetch(`${API_BASE_URL}/admin/users/export?${params.toString()}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    return response.blob();
  } catch (error) {
    handleError(error);
  }
};

// Hook مخصص لسهولة الاستخدام
export const useAdminUsersAPI = () => {
  return {
    fetchUsers,
    fetchUserDetails,
    createUser,
    updateUser,
    deleteUser,
    updateUserRole,
    banUser,
    unbanUser,
    fetchUserStats,
    fetchUserActivities,
    exportUsers,
  };
};

export default useAdminUsersAPI;