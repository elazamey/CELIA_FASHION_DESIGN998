import React from 'react';
import { useRouter } from 'next/router';
import { useAdmin } from '../../hooks/useAdmin';
import AdminDashboard from '.';

// Protected Route Component for Admin
const AdminProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const router = useRouter();
  const { currentAdmin, loading } = useAdmin();

  React.useEffect(() => {
    // Check if user is authenticated and has admin role
    // This is a placeholder - implement actual authentication logic
    const checkAuth = () => {
      const adminToken = localStorage.getItem('admin-token');
      if (!adminToken && !loading) {
        router.push('/admin/login');
        return false;
      }
      return true;
    };

    if (!checkAuth()) return;
  }, [router, loading]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return <>{children}</>;
};

// Admin Route Configuration
export const adminRoutes = [
  {
    path: '/admin',
    component: AdminDashboard,
    protected: true,
    title: 'لوحة التحكم',
  },
  {
    path: '/admin/dashboard',
    component: AdminDashboard,
    protected: true,
    title: 'لوحة التحكم',
  },
  // Add more admin routes here as needed
  // {
  //   path: '/admin/users',
  //   component: UserManagement,
  //   protected: true,
  //   title: 'إدارة المستخدمين',
  // },
  // {
  //   path: '/admin/products',
  //   component: ProductManagement,
  //   protected: true,
  //   title: 'إدارة المنتجات',
  // },
];

// Layout wrapper for admin pages
export const AdminLayoutWrapper: React.FC<{ children: React.ReactNode; title?: string }> = ({ 
  children, 
  title = 'لوحة التحكم' 
}) => {
  return (
    <AdminProtectedRoute>
      <AdminLayout title={title}>
        {children}
      </AdminLayout>
    </AdminProtectedRoute>
  );
};

// Export components
export { AdminProtectedRoute };
export default AdminDashboard;