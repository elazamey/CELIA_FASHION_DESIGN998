import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HomeIcon,
  UsersIcon,
  ShoppingBagIcon,
  DocumentTextIcon,
  CogIcon,
  Bars3Icon,
  XMarkIcon,
  BellIcon,
  UserCircleIcon,
  MagnifyingGlassIcon,
  ChevronDownIcon,
  FunnelIcon,
  CubeIcon,
  BuildingStorefrontIcon,
  BeakerIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';
import { 
  HomeIcon as HomeIconSolid,
  UsersIcon as UsersIconSolid,
  ShoppingBagIcon as ShoppingBagIconSolid,
  DocumentTextIcon as DocumentTextIconSolid,
  CogIcon as CogIconSolid,
  MagnifyingGlassIcon as MagnifyingGlassIconSolid,
  CubeIcon as CubeIconSolid,
} from '@heroicons/react/24/solid';
import { clsx } from 'clsx';

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
}

interface NavigationItem {
  name: string;
  href?: string;
  icon: React.ComponentType<{ className?: string }>;
  iconActive: React.ComponentType<{ className?: string }>;
  badge?: number;
  submenu?: NavigationSubItem[];
}

interface NavigationSubItem {
  name: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: number;
}

const navigation: NavigationItem[] = [
  {
    name: 'لوحة التحكم',
    href: '/admin',
    icon: HomeIcon,
    iconActive: HomeIconSolid,
  },
  {
    name: 'البحث المتقدم',
    href: '/admin/advanced-search',
    icon: MagnifyingGlassIcon,
    iconActive: MagnifyingGlassIconSolid,
  },
  {
    name: 'المستخدمين',
    href: '/admin/users',
    icon: UsersIcon,
    iconActive: UsersIconSolid,
    badge: 5,
  },
  {
    name: 'المنتجات',
    href: '/admin/products',
    icon: ShoppingBagIcon,
    iconActive: ShoppingBagIconSolid,
    badge: 3,
  },
  {
    name: 'المقالات',
    href: '/admin/articles',
    icon: DocumentTextIcon,
    iconActive: DocumentTextIconSolid,
  },
  {
    name: 'المخزون',
    icon: CubeIcon,
    iconActive: CubeIconSolid,
    badge: 12,
    submenu: [
      {
        name: 'نظرة عامة',
        href: '/admin/inventory',
        icon: ChartBarIcon,
      },
      {
        name: 'المستودعات',
        href: '/admin/inventory/warehouses',
        icon: BuildingStorefrontIcon,
      },
      {
        name: 'الخامات',
        href: '/admin/inventory/raw-materials',
        icon: BeakerIcon,
      },
      {
        name: 'التحليلات',
        href: '/admin/inventory/analytics',
        icon: ChartBarIcon,
      },
    ],
  },
  {
    name: 'الإعدادات',
    href: '/admin/settings',
    icon: CogIcon,
    iconActive: CogIconSolid,
  },
];

const AdminLayout: React.FC<LayoutProps> = ({ children, title = 'لوحة التحكم' }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState('/admin');

  const handleNavigation = (href: string) => {
    setCurrentPage(href);
    setSidebarOpen(false);
    // Add actual navigation logic here
    window.location.href = href;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            
            <motion.div
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="fixed inset-y-0 left-0 z-50 w-80 bg-white shadow-xl lg:hidden"
            >
              <SidebarContent 
                navigation={navigation}
                currentPage={currentPage}
                onNavigate={handleNavigation}
                onClose={() => setSidebarOpen(false)}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-80 lg:flex-col">
        <SidebarContent 
          navigation={navigation}
          currentPage={currentPage}
          onNavigate={handleNavigation}
        />
      </div>

      {/* Main content */}
      <div className="lg:pr-80">
        {/* Top navigation */}
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
          <button
            type="button"
            className="-m-2.5 p-2.5 text-gray-700 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <span className="sr-only">فتح الشريط الجانبي</span>
            <Bars3Icon className="h-6 w-6" aria-hidden="true" />
          </button>

          {/* Separator */}
          <div className="h-6 w-px bg-gray-900/10 lg:hidden" aria-hidden="true" />

          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
            {/* Search */}
            <div className="relative flex flex-1 items-center">
              <div className="relative w-full max-w-lg">
                <MagnifyingGlassIcon className="pointer-events-none absolute inset-y-0 left-3 h-5 w-5 text-gray-400" />
                <input
                  id="search-field"
                  className="block h-full w-full border-0 py-0 pl-10 pr-0 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm"
                  placeholder="البحث..."
                  type="search"
                  name="search"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-x-4 lg:gap-x-6">
              {/* Notifications */}
              <button
                type="button"
                className="-m-2.5 p-2.5 text-gray-400 hover:text-gray-500 relative"
              >
                <span className="sr-only">عرض الإشعارات</span>
                <BellIcon className="h-6 w-6" aria-hidden="true" />
                <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-xs font-medium text-white">3</span>
                </span>
              </button>

              {/* Separator */}
              <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-gray-900/10" aria-hidden="true" />

              {/* Profile dropdown */}
              <div className="relative">
                <button
                  type="button"
                  className="-m-1.5 flex items-center p-1.5"
                  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                >
                  <span className="sr-only">فتح قائمة المستخدم</span>
                  <img
                    className="h-8 w-8 rounded-full bg-gray-50"
                    src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                    alt=""
                  />
                  <span className="hidden lg:flex lg:items-center">
                    <span className="ml-4 text-sm font-semibold leading-6 text-gray-900" aria-hidden="true">
                      أحمد محمد
                    </span>
                    <ChevronDownIcon className="ml-2 h-5 w-5 text-gray-400" aria-hidden="true" />
                  </span>
                </button>

                {/* Dropdown menu */}
                <AnimatePresence>
                  {profileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.1 }}
                      className="absolute right-0 z-10 mt-2.5 w-32 origin-top-right rounded-md bg-white py-2 shadow-lg ring-1 ring-gray-900/5"
                      onClick={() => setProfileMenuOpen(false)}
                    >
                      <a
                        href="#"
                        className="block px-3 py-1 text-sm leading-6 text-gray-900 hover:bg-gray-50"
                      >
                        الملف الشخصي
                      </a>
                      <a
                        href="#"
                        className="block px-3 py-1 text-sm leading-6 text-gray-900 hover:bg-gray-50"
                      >
                        الإعدادات
                      </a>
                      <a
                        href="#"
                        className="block px-3 py-1 text-sm leading-6 text-gray-900 hover:bg-gray-50"
                      >
                        تسجيل الخروج
                      </a>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="py-10">
          <div className="px-4 sm:px-6 lg:px-8">
            {/* Page header */}
            <div className="mb-8">
              <motion.h1
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="text-3xl font-bold leading-tight tracking-tight text-gray-900"
              >
                {title}
              </motion.h1>
            </div>

            {/* Main content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              {children}
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
};

// Sidebar Content Component
interface SidebarContentProps {
  navigation: NavigationItem[];
  currentPage: string;
  onNavigate: (href: string) => void;
  onClose?: () => void;
}

const SidebarContent: React.FC<SidebarContentProps> = ({ 
  navigation, 
  currentPage, 
  onNavigate, 
  onClose 
}) => {
  const [expandedItems, setExpandedItems] = useState<string[]>(['المخزون']);

  const toggleExpanded = (itemName: string) => {
    setExpandedItems(prev => 
      prev.includes(itemName) 
        ? prev.filter(name => name !== itemName)
        : [...prev, itemName]
    );
  };

  const isActive = (href?: string) => {
    if (!href) return false;
    return currentPage === href || 
           (href !== '/admin/inventory' && currentPage.startsWith(href));
  };

  const hasActiveSubmenu = (item: NavigationItem) => {
    return item.submenu?.some(subItem => 
      currentPage === subItem.href || 
      (subItem.href !== '/admin/inventory' && currentPage.startsWith(subItem.href))
    ) || false;
  };

  return (
    <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-gray-900 px-6 pb-4">
      <div className="flex h-16 shrink-0 items-center justify-between">
        <div className="flex items-center">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-purple-600 to-pink-600">
            <span className="text-white font-bold text-sm">C</span>
          </div>
          <span className="mr-3 text-white text-lg font-semibold">Celia Fashion</span>
        </div>
        {onClose && (
          <button
            type="button"
            className="lg:hidden text-gray-400 hover:text-white"
            onClick={onClose}
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        )}
      </div>
      
      <nav className="flex flex-1 flex-col">
        <ul role="list" className="flex flex-1 flex-col gap-y-7">
          <li>
            <ul role="list" className="-mx-2 space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const itemIsActive = hasActiveSubmenu(item) || isActive(item.href);
                
                return (
                  <li key={item.name}>
                    {item.submenu ? (
                      <>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => toggleExpanded(item.name)}
                          className={clsx(
                            itemIsActive
                              ? 'bg-gray-800 text-white'
                              : 'text-gray-400 hover:text-white hover:bg-gray-800',
                            'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold w-full text-right'
                          )}
                        >
                          <Icon
                            className={clsx(
                              itemIsActive ? 'text-white' : 'text-gray-400 group-hover:text-white',
                              'h-6 w-6 shrink-0'
                            )}
                            aria-hidden="true"
                          />
                          <span className="flex-1">{item.name}</span>
                          <ChevronDownIcon 
                            className={clsx(
                              'h-4 w-4 transition-transform',
                              expandedItems.includes(item.name) ? 'rotate-180' : '',
                              itemIsActive ? 'text-white' : 'text-gray-400'
                            )} 
                          />
                          {item.badge && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-medium text-white">
                              {item.badge}
                            </span>
                          )}
                        </motion.button>
                        
                        <AnimatePresence>
                          {expandedItems.includes(item.name) && (
                            <motion.ul
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="mr-6 mt-1 space-y-1"
                            >
                              {item.submenu.map((subItem) => {
                                const SubIcon = subItem.icon || item.icon;
                                const subItemActive = currentPage === subItem.href;
                                
                                return (
                                  <li key={subItem.name}>
                                    <button
                                      onClick={() => onNavigate(subItem.href)}
                                      className={clsx(
                                        subItemActive
                                          ? 'bg-gray-700 text-white'
                                          : 'text-gray-400 hover:text-white hover:bg-gray-700',
                                        'group flex gap-x-3 rounded-md p-2 text-sm leading-5 font-medium w-full text-right'
                                      )}
                                    >
                                      <SubIcon
                                        className={clsx(
                                          subItemActive ? 'text-white' : 'text-gray-400 group-hover:text-white',
                                          'h-4 w-4 shrink-0'
                                        )}
                                        aria-hidden="true"
                                      />
                                      <span className="flex-1">{subItem.name}</span>
                                      {subItem.badge && (
                                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-medium text-white">
                                          {subItem.badge}
                                        </span>
                                      )}
                                    </button>
                                  </li>
                                );
                              })}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </>
                    ) : (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => onNavigate(item.href!)}
                        className={clsx(
                          itemIsActive
                            ? 'bg-gray-800 text-white'
                            : 'text-gray-400 hover:text-white hover:bg-gray-800',
                          'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold w-full text-right'
                        )}
                      >
                        <Icon
                          className={clsx(
                            itemIsActive ? 'text-white' : 'text-gray-400 group-hover:text-white',
                            'h-6 w-6 shrink-0'
                          )}
                          aria-hidden="true"
                        />
                        <span className="flex-1">{item.name}</span>
                        {item.badge && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-medium text-white">
                            {item.badge}
                          </span>
                        )}
                      </motion.button>
                    )}
                  </li>
                );
              })}
            </ul>
          </li>
          
          {/* Bottom section */}
          <li className="mt-auto">
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="flex items-center">
                <UserCircleIcon className="h-10 w-10 text-gray-400" />
                <div className="mr-3">
                  <p className="text-sm font-medium text-white">أحمد محمد</p>
                  <p className="text-xs text-gray-400">مدير النظام</p>
                </div>
              </div>
            </div>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default AdminLayout;