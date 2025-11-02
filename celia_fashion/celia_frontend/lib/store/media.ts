/**
 * Media Store - إدارة حالة الوسائط
 * Zustand store لإدارة الصور والفيديوهات
 */

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

export interface MediaFile {
  id: number;
  filename: string;
  original_filename: string;
  file_type: 'image' | 'video' | 'audio' | 'other';
  mime_type: string;
  file_size: number;
  file_hash?: string;
  folder?: string;
  alt_text?: string;
  tags: string[];
  is_public: boolean;
  is_optimized: boolean;
  has_thumbnails: boolean;
  file_path: string;
  processed_path?: string;
  thumbnail_path?: string;
  cdn_url?: string;
  width?: number;
  height?: number;
  duration?: number;
  metadata?: any;
  uploaded_by?: number;
  created_at: string;
  updated_at: string;
}

export interface MediaFolder {
  id: number;
  name: string;
  path: string;
  file_count: number;
  total_size_mb: number;
  created_at: string;
  updated_at: string;
}

export interface MediaStats {
  total_files: number;
  total_size_mb: number;
  type_stats: {
    image: number;
    video: number;
    audio: number;
    other: number;
  };
  size_stats: {
    small: number;
    medium: number;
    large: number;
  };
  recent_files_30_days: number;
}

export interface MediaFilters {
  media_type?: string;
  folder?: string;
  format?: string;
  size_range?: 'small' | 'medium' | 'large';
  search?: string;
  tags?: string[];
  sort_by: 'created_at' | 'file_size' | 'name' | 'file_type';
  sort_order: 'asc' | 'desc';
}

interface MediaState {
  // البيانات
  files: MediaFile[];
  folders: MediaFolder[];
  selectedFiles: number[];
  currentFolder: string | null;
  currentView: 'grid' | 'list';
  
  // الفلاتر والبحث
  filters: MediaFilters;
  searchQuery: string;
  
  // الإحصائيات
  stats: MediaStats | null;
  totalCount: number;
  currentPage: number;
  hasNext: boolean;
  hasPrev: boolean;
  
  // حالة التحميل
  isLoading: boolean;
  isUploading: boolean;
  uploadProgress: number;
  
  // الرسائل والإشعارات
  notifications: Array<{
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    timestamp: Date;
  }>;
  
  // العارض
  viewer: {
    isOpen: boolean;
    currentFile: MediaFile | null;
    currentIndex: number;
    files: MediaFile[];
  };
}

interface MediaActions {
  // البيانات
  setFiles: (files: MediaFile[]) => void;
  addFiles: (files: MediaFile[]) => void;
  removeFile: (id: number) => void;
  updateFile: (id: number, updates: Partial<MediaFile>) => void;
  
  // اختيار الملفات
  selectFile: (id: number) => void;
  selectMultiple: (ids: number[]) => void;
  deselectFile: (id: number) => void;
  clearSelection: () => void;
  selectAll: () => void;
  
  // المجلدات
  setFolders: (folders: MediaFolder[]) => void;
  setCurrentFolder: (folder: string | null) => void;
  createFolder: (name: string, parent?: string) => Promise<MediaFolder>;
  deleteFolder: (path: string) => Promise<boolean>;
  
  // الفلاتر
  setFilters: (filters: Partial<MediaFilters>) => void;
  clearFilters: () => void;
  setSearchQuery: (query: string) => void;
  
  // العرض
  setCurrentView: (view: 'grid' | 'list') => void;
  setCurrentPage: (page: number) => void;
  
  // الرفع
  uploadFiles: (
    files: File[],
    options?: {
      folder?: string;
      autoOptimize?: boolean;
      createThumbnails?: boolean;
      altText?: string;
      tags?: string[];
    }
  ) => Promise<void>;
  uploadSingleFile: (
    file: File,
    options?: {
      folder?: string;
      altText?: string;
      tags?: string[];
      autoOptimize?: boolean;
    }
  ) => Promise<MediaFile>;
  
  // التحميل
  downloadFile: (id: number, original?: boolean) => Promise<string>;
  downloadMultiple: (ids: number[], format?: 'zip') => Promise<string>;
  
  // العمليات المجمعة
  bulkOptimize: (
    ids: number[],
    options: {
      operation: 'compress' | 'resize' | 'watermark';
      parameters: any;
    }
  ) => Promise<void>;
  bulkDelete: (ids: number[]) => Promise<number>;
  bulkMove: (ids: number[], targetFolder: string) => Promise<void>;
  
  // التحسين
  optimizeFile: (
    id: number,
    options: {
      type: 'compression' | 'resize' | 'format_conversion';
      parameters: any;
    }
  ) => Promise<MediaFile>;
  
  // البحث
  searchFiles: (query: string, filters?: Partial<MediaFilters>) => Promise<MediaFile[]>;
  
  // الإحصائيات
  fetchStats: () => Promise<void>;
  
  // العارض
  openViewer: (file: MediaFile, files?: MediaFile[]) => void;
  closeViewer: () => void;
  navigateViewer: (direction: 'prev' | 'next') => void;
  
  // إشعارات
  addNotification: (type: 'success' | 'error' | 'warning' | 'info', message: string) => void;
  removeNotification: (id: string) => void;
  
  // تهيئة البيانات
  fetchFiles: (page?: number) => Promise<void>;
  refreshFiles: () => Promise<void>;
}

// حالة أولية
const initialState: MediaState = {
  files: [],
  folders: [],
  selectedFiles: [],
  currentFolder: null,
  currentView: 'grid',
  
  filters: {
    sort_by: 'created_at',
    sort_order: 'desc',
  },
  searchQuery: '',
  
  stats: null,
  totalCount: 0,
  currentPage: 1,
  hasNext: false,
  hasPrev: false,
  
  isLoading: false,
  isUploading: false,
  uploadProgress: 0,
  
  notifications: [],
  
  viewer: {
    isOpen: false,
    currentFile: null,
    currentIndex: 0,
    files: [],
  },
};

// إنشاء Media Store
export const useMediaStore = create<MediaState & MediaActions>()(
  subscribeWithSelector((set, get) => ({
    ...initialState,

    // ==================== إدارة البيانات ====================
    setFiles: (files) => set({ files }),
    
    addFiles: (newFiles) => set((state) => ({
      files: [...newFiles, ...state.files]
    })),
    
    removeFile: (id) => set((state) => ({
      files: state.files.filter(file => file.id !== id),
      selectedFiles: state.selectedFiles.filter(fileId => fileId !== id)
    })),
    
    updateFile: (id, updates) => set((state) => ({
      files: state.files.map(file => 
        file.id === id ? { ...file, ...updates } : file
      )
    })),

    // ==================== إدارة الاختيار ====================
    selectFile: (id) => set((state) => ({
      selectedFiles: state.selectedFiles.includes(id)
        ? state.selectedFiles.filter(fileId => fileId !== id)
        : [...state.selectedFiles, id]
    })),
    
    selectMultiple: (ids) => set({ selectedFiles: ids }),
    
    deselectFile: (id) => set((state) => ({
      selectedFiles: state.selectedFiles.filter(fileId => fileId !== id)
    })),
    
    clearSelection: () => set({ selectedFiles: [] }),
    
    selectAll: () => set((state) => ({
      selectedFiles: state.files.map(file => file.id)
    })),

    // ==================== إدارة المجلدات ====================
    setFolders: (folders) => set({ folders }),
    
    setCurrentFolder: (folder) => set({ currentFolder: folder }),
    
    createFolder: async (name, parent) => {
      // تنفيذ إنشاء مجلد
      const response = await fetch('/api/admin/media/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder_name: name, parent_folder: parent })
      });
      
      if (!response.ok) throw new Error('فشل في إنشاء المجلد');
      
      const folder = await response.json();
      get().setFolders([...get().folders, folder]);
      return folder;
    },
    
    deleteFolder: async (path) => {
      const response = await fetch(`/api/admin/media/folders/${encodeURIComponent(path)}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) return false;
      
      set((state) => ({
        folders: state.folders.filter(folder => folder.path !== path)
      }));
      
      return true;
    },

    // ==================== الفلاتر والبحث ====================
    setFilters: (newFilters) => set((state) => ({
      filters: { ...state.filters, ...newFilters }
    })),
    
    clearFilters: () => set({
      filters: {
        sort_by: 'created_at',
        sort_order: 'desc',
      },
      searchQuery: ''
    }),
    
    setSearchQuery: (query) => set({ searchQuery: query }),

    // ==================== العرض ====================
    setCurrentView: (view) => set({ currentView: view }),
    setCurrentPage: (page) => set({ currentPage: page }),

    // ==================== رفع الملفات ====================
    uploadFiles: async (files, options = {}) => {
      const { folder, autoOptimize = true, createThumbnails = true, altText, tags } = options;
      
      set({ isUploading: true, uploadProgress: 0 });
      
      const formData = new FormData();
      files.forEach(file => formData.append('files', file));
      
      if (folder) formData.append('folder', folder);
      if (autoOptimize) formData.append('auto_optimize', 'true');
      if (createThumbnails) formData.append('create_thumbnails', 'true');
      if (altText) formData.append('alt_text', altText);
      if (tags) formData.append('tags', JSON.stringify(tags));
      
      try {
        const response = await fetch('/api/admin/media/upload', {
          method: 'POST',
          body: formData
        });
        
        if (!response.ok) throw new Error('فشل في رفع الملفات');
        
        const result = await response.json();
        
        // إضافة الملفات المرفوعة
        if (result.uploaded_files?.length > 0) {
          get().addFiles(result.uploaded_files);
        }
        
        // إظهار نتائج الرفع
        const successCount = result.total_uploaded;
        const errorCount = result.total_errors;
        
        if (successCount > 0) {
          get().addNotification('success', `تم رفع ${successCount} ملف بنجاح`);
        }
        if (errorCount > 0) {
          get().addNotification('error', `فشل في رفع ${errorCount} ملف`);
        }
        
        set({ uploadProgress: 100 });
        
      } catch (error) {
        get().addNotification('error', 'خطأ في رفع الملفات');
        throw error;
      } finally {
        set({ isUploading: false, uploadProgress: 0 });
      }
    },
    
    uploadSingleFile: async (file, options = {}) => {
      const { folder, altText, tags, autoOptimize = true } = options;
      
      const formData = new FormData();
      formData.append('file', file);
      
      if (folder) formData.append('folder', folder);
      if (altText) formData.append('alt_text', altText);
      if (tags) formData.append('tags', JSON.stringify(tags));
      if (autoOptimize) formData.append('auto_optimize', 'true');
      
      try {
        const response = await fetch('/api/admin/media/upload/single', {
          method: 'POST',
          body: formData
        });
        
        if (!response.ok) throw new Error('فشل في رفع الملف');
        
        const mediaFile = await response.json();
        get().addFiles([mediaFile]);
        
        get().addNotification('success', 'تم رفع الملف بنجاح');
        return mediaFile;
        
      } catch (error) {
        get().addNotification('error', 'خطأ في رفع الملف');
        throw error;
      }
    },

    // ==================== التحميل ====================
    downloadFile: async (id, original = false) => {
      const response = await fetch(`/api/admin/media/download/${id}?original=${original}`);
      
      if (!response.ok) throw new Error('فشل في تحميل الملف');
      
      const { download_url } = await response.json();
      return download_url;
    },
    
    downloadMultiple: async (ids, format = 'zip') => {
      const response = await fetch('/api/admin/media/batch-download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file_ids: ids, format })
      });
      
      if (!response.ok) throw new Error('فشل في التحميل المجمع');
      
      const { download_url } = await response.json();
      return download_url;
    },

    // ==================== العمليات المجمعة ====================
    bulkOptimize: async (ids, options) => {
      try {
        const response = await fetch('/api/admin/media/bulk-optimize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            file_ids: ids,
            operation_type: options.operation,
            parameters: options.parameters
          })
        });
        
        if (!response.ok) throw new Error('فشل في التحسين المجمع');
        
        const result = await response.json();
        
        // تحديث الملفات
        get().refreshFiles();
        
        get().addNotification('success', `تم تحسين ${result.successful} ملف`);
        
      } catch (error) {
        get().addNotification('error', 'خطأ في التحسين المجمع');
        throw error;
      }
    },
    
    bulkDelete: async (ids) => {
      try {
        const response = await fetch('/api/admin/media/files', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ file_ids: ids })
        });
        
        if (!response.ok) throw new Error('فشل في حذف الملفات');
        
        const { deleted_count } = await response.json();
        
        // حذف الملفات من الحالة
        ids.forEach(id => get().removeFile(id));
        
        get().addNotification('success', `تم حذف ${deleted_count} ملف`);
        
        return deleted_count;
        
      } catch (error) {
        get().addNotification('error', 'خطأ في حذف الملفات');
        throw error;
      }
    },
    
    bulkMove: async (ids, targetFolder) => {
      try {
        const response = await fetch('/api/admin/media/files/move', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ file_ids: ids, target_folder: targetFolder })
        });
        
        if (!response.ok) throw new Error('فشل في نقل الملفات');
        
        get().refreshFiles();
        get().addNotification('success', 'تم نقل الملفات بنجاح');
        
      } catch (error) {
        get().addNotification('error', 'خطأ في نقل الملفات');
        throw error;
      }
    },

    // ==================== تحسين الملفات ====================
    optimizeFile: async (id, options) => {
      try {
        const response = await fetch('/api/admin/media/optimize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            file_ids: [id],
            optimization_type: options.type,
            ...options.parameters
          })
        });
        
        if (!response.ok) throw new Error('فشل في تحسين الملف');
        
        const result = await response.json();
        
        if (result.optimization_results[0].success) {
          get().refreshFiles();
          get().addNotification('success', 'تم تحسين الملف بنجاح');
        }
        
        return result.optimization_results[0].result;
        
      } catch (error) {
        get().addNotification('error', 'خطأ في تحسين الملف');
        throw error;
      }
    },

    // ==================== البحث ====================
    searchFiles: async (query, filters = {}) => {
      const response = await fetch('/api/admin/media/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          ...filters
        })
      });
      
      if (!response.ok) throw new Error('فشل في البحث');
      
      return await response.json();
    },

    // ==================== الإحصائيات ====================
    fetchStats: async () => {
      try {
        const response = await fetch('/api/admin/media/stats');
        
        if (!response.ok) throw new Error('فشل في جلب الإحصائيات');
        
        const stats = await response.json();
        set({ stats });
        
      } catch (error) {
        console.error('خطأ في جلب الإحصائيات:', error);
      }
    },

    // ==================== العارض ====================
    openViewer: (file, files) => {
      const fileList = files || get().files;
      const currentIndex = fileList.findIndex(f => f.id === file.id);
      
      set({
        viewer: {
          isOpen: true,
          currentFile: file,
          currentIndex,
          files: fileList
        }
      });
    },
    
    closeViewer: () => set({
      viewer: {
        isOpen: false,
        currentFile: null,
        currentIndex: 0,
        files: []
      }
    }),
    
    navigateViewer: (direction) => set((state) => {
      const { viewer } = state;
      if (!viewer.files.length) return { viewer };
      
      let newIndex = viewer.currentIndex;
      
      if (direction === 'prev') {
        newIndex = viewer.currentIndex > 0 ? viewer.currentIndex - 1 : viewer.files.length - 1;
      } else {
        newIndex = viewer.currentIndex < viewer.files.length - 1 ? viewer.currentIndex + 1 : 0;
      }
      
      return {
        viewer: {
          ...viewer,
          currentIndex: newIndex,
          currentFile: viewer.files[newIndex]
        }
      };
    }),

    // ==================== الإشعارات ====================
    addNotification: (type, message) => {
      const id = Date.now().toString();
      const notification = {
        id,
        type,
        message,
        timestamp: new Date()
      };
      
      set((state) => ({
        notifications: [...state.notifications, notification]
      }));
      
      // حذف الإشعار تلقائياً بعد 5 ثوان
      setTimeout(() => {
        get().removeNotification(id);
      }, 5000);
    },
    
    removeNotification: (id) => set((state) => ({
      notifications: state.notifications.filter(n => n.id !== id)
    })),

    // ==================== تهيئة البيانات ====================
    fetchFiles: async (page = 1) => {
      const { filters, searchQuery } = get();
      
      set({ isLoading: true });
      
      try {
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('limit', '20');
        
        // إضافة الفلاتر
        Object.entries(filters).forEach(([key, value]) => {
          if (value) {
            if (Array.isArray(value)) {
              params.append(key, value.join(','));
            } else {
              params.append(key, value.toString());
            }
          }
        });
        
        if (searchQuery) {
          params.append('search', searchQuery);
        }
        
        const response = await fetch(`/api/admin/media/files?${params}`);
        
        if (!response.ok) throw new Error('فشل في جلب الملفات');
        
        const result = await response.json();
        
        set({
          files: result.files,
          totalCount: result.total,
          currentPage: result.page,
          hasNext: result.has_next,
          hasPrev: result.has_prev,
          isLoading: false
        });
        
      } catch (error) {
        set({ isLoading: false });
        get().addNotification('error', 'خطأ في جلب الملفات');
        console.error('خطأ في جلب الملفات:', error);
      }
    },
    
    refreshFiles: async () => {
      const { currentPage } = get();
      await get().fetchFiles(currentPage);
    }
  }))
);

export default useMediaStore;