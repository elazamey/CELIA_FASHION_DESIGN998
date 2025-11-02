/**
 * فهرس ملفات إدارة الحالة
 * يوفر تصدير مركزي لجميع stores
 */

export { useArticlesStore } from './articles';
export type { ArticlesState } from './articles';

// Admin Store
export { 
  useAdminStore, 
  useFilteredUsers,
  type AdminUserFilters,
  type AdminPagination 
} from './admin';

// يمكن إضافة المزيد من stores هنا لاحقاً
// export { useAuthStore } from './auth';
// export { useCartStore } from './cart';
// export { useUserStore } from './user';