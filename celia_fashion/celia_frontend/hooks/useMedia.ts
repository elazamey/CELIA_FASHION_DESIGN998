/**
 * useMedia Hook - إدارة الوسائط المخصصة
 * Hook للتفاعل مع Media Store
 */

import { useEffect } from 'react';
import { useMediaStore } from '../lib/store/media';

export const useMedia = () => {
  const {
    files,
    folders,
    selectedFiles,
    currentFolder,
    currentView,
    filters,
    searchQuery,
    stats,
    totalCount,
    currentPage,
    hasNext,
    hasPrev,
    isLoading,
    isUploading,
    uploadProgress,
    notifications,
    viewer,
    
    // Actions
    setFiles,
    addFiles,
    removeFile,
    updateFile,
    selectFile,
    selectMultiple,
    deselectFile,
    clearSelection,
    selectAll,
    setFolders,
    setCurrentFolder,
    createFolder,
    deleteFolder,
    setFilters,
    clearFilters,
    setSearchQuery,
    setCurrentView,
    setCurrentPage,
    uploadFiles,
    uploadSingleFile,
    downloadFile,
    downloadMultiple,
    bulkOptimize,
    bulkDelete,
    bulkMove,
    optimizeFile,
    searchFiles,
    fetchStats,
    openViewer,
    closeViewer,
    navigateViewer,
    addNotification,
    removeNotification,
    fetchFiles,
    refreshFiles
  } = useMediaStore();

  // Auto-load files on mount
  useEffect(() => {
    if (files.length === 0) {
      fetchFiles();
    }
    if (!stats) {
      fetchStats();
    }
  }, []);

  return {
    // Data
    files,
    folders,
    selectedFiles,
    currentFolder,
    currentView,
    filters,
    searchQuery,
    stats,
    totalCount,
    currentPage,
    hasNext,
    hasPrev,
    isLoading,
    isUploading,
    uploadProgress,
    notifications,
    viewer,
    
    // Actions
    setFiles,
    addFiles,
    removeFile,
    updateFile,
    
    // Selection
    selectFile,
    selectMultiple,
    deselectFile,
    clearSelection,
    selectAll,
    
    // Folders
    setFolders,
    setCurrentFolder,
    createFolder,
    deleteFolder,
    
    // Filters
    setFilters,
    clearFilters,
    setSearchQuery,
    
    // View
    setCurrentView,
    setCurrentPage,
    
    // Upload
    uploadFiles,
    uploadSingleFile,
    
    // Download
    downloadFile,
    downloadMultiple,
    
    // Bulk operations
    bulkOptimize,
    bulkDelete,
    bulkMove,
    
    // Optimization
    optimizeFile,
    
    // Search
    searchFiles,
    
    // Stats
    fetchStats,
    
    // Viewer
    openViewer,
    closeViewer,
    navigateViewer,
    
    // Notifications
    addNotification,
    removeNotification,
    
    // Data management
    fetchFiles,
    refreshFiles
  };
};

export default useMedia;