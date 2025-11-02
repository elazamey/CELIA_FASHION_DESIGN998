/**
 * صفحة إدارة الوسائط - Admin
 * واجهة شاملة لرفع وإدارة الوسائط
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CloudArrowUpIcon,
  PhotoIcon,
  VideoCameraIcon,
  MusicalNoteIcon,
  DocumentIcon,
  FolderIcon,
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
  Squares2X2Icon,
  ListBulletIcon,
  ChartBarIcon,
  Cog6ToothIcon
} from '@heroicons/react/24/outline';

import { useMedia } from '../../hooks/useMedia';
import {
  MediaUploader,
  MediaGrid,
  MediaFilters,
  MediaViewer,
  ImageCompressor,
  BulkActions
} from '../../components/Admin/Media';

const MediaManagementPage: React.FC = () => {
  const {
    files,
    selectedFiles,
    currentView,
    filters,
    searchQuery,
    isLoading,
    uploadProgress,
    notifications,
    viewer,
    
    fetchFiles,
    setCurrentView,
    setFilters,
    setSearchQuery,
    bulkDelete,
    openViewer,
    closeViewer,
    addNotification
  } = useMedia();

  const [activeTab, setActiveTab] = useState<'upload' | 'library' | 'optimize' | 'stats'>('library');
  const [selectedForOptimization, setSelectedForOptimization] = useState<number[]>([]);

  // Auto-load files
  useEffect(() => {
    fetchFiles();
  }, []);

  // Handle bulk delete
  const handleBulkDelete = async () => {
    if (selectedFiles.length === 0) {
      addNotification('warning', 'يرجى تحديد ملفات للحذف');
      return;
    }

    if (window.confirm(`هل أنت متأكد من حذف ${selectedFiles.length} ملف؟`)) {
      try {
        await bulkDelete(selectedFiles);
        addNotification('success', `تم حذف ${selectedFiles.length} ملف بنجاح`);
      } catch (error) {
        addNotification('error', 'فشل في حذف الملفات');
      }
    }
  };

  // Handle file selection for optimization
  const handleFileSelectForOptimization = (fileId: number, selected: boolean) => {
    setSelectedForOptimization(prev => 
      selected 
        ? [...prev, fileId]
        : prev.filter(id => id !== fileId)
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="text-3xl font-bold text-gray-900">إدارة الوسائط</h1>
              <p className="mt-2 text-gray-600">
                رفع وإدارة الصور والفيديوهات بكفاءة عالية
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              {selectedFiles.length > 0 && (
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  onClick={handleBulkDelete}
                  className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  حذف المحدد ({selectedFiles.length})
                </motion.button>
              )}
            </div>
          </motion.div>
        </div>

        {/* Tabs Navigation */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'library', name: 'مكتبة الوسائط', icon: FolderIcon },
                { id: 'upload', name: 'رفع ملفات', icon: CloudArrowUpIcon },
                { id: 'optimize', name: 'التحسين', icon: AdjustmentsHorizontalIcon },
                { id: 'stats', name: 'الإحصائيات', icon: ChartBarIcon }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`
                      flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors
                      ${activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }
                    `}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{tab.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'library' && (
            <motion.div
              key="library"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Search and Filters */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="البحث في الملفات..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    
                    <MediaFilters 
                      filters={filters}
                      onFiltersChange={setFilters}
                    />
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setCurrentView('grid')}
                      className={`p-2 rounded-lg ${currentView === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      <Squares2X2Icon className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => setCurrentView('list')}
                      className={`p-2 rounded-lg ${currentView === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      <ListBulletIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Media Grid */}
              <div className="bg-white rounded-lg shadow-sm">
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : (
                  <MediaGrid
                    onFileSelect={(file) => openViewer(file)}
                    onFileDelete={(file) => {
                      // Handle individual file delete
                    }}
                    showActions={true}
                    selectable={true}
                    multiSelect={true}
                  />
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'upload' && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">رفع ملفات جديدة</h2>
                
                <MediaUploader
                  maxFiles={20}
                  maxSize={100} // 100MB
                  acceptedTypes={['image/*', 'video/*', 'audio/*']}
                  autoOptimize={true}
                  createThumbnails={true}
                  showPreview={true}
                  onUploadComplete={(files) => {
                    addNotification('success', `تم رفع ${files.length} ملف بنجاح`);
                  }}
                  onUploadError={(error) => {
                    addNotification('error', error);
                  }}
                />
              </div>
            </motion.div>
          )}

          {activeTab === 'optimize' && (
            <motion.div
              key="optimize"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">تحسين الصور</h2>
                
                {files.filter(f => f.file_type === 'image').length === 0 ? (
                  <div className="text-center py-12">
                    <PhotoIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">لا توجد صور لتحسينها</p>
                  </div>
                ) : (
                  <ImageCompressor
                    files={files.filter(f => f.file_type === 'image')}
                    onComplete={(results) => {
                      addNotification('success', `تم تحسين ${results.length} صورة`);
                    }}
                    onError={(error) => {
                      addNotification('error', error);
                    }}
                  />
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'stats' && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">إحصائيات الوسائط</h2>
                
                {/* Stats will be populated from the stats object */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-blue-50 rounded-lg p-6">
                    <div className="flex items-center">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <PhotoIcon className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="mr-4">
                        <p className="text-sm font-medium text-blue-600">إجمالي الملفات</p>
                        <p className="text-2xl font-bold text-blue-900">{files.length}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-green-50 rounded-lg p-6">
                    <div className="flex items-center">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <VideoCameraIcon className="h-6 w-6 text-green-600" />
                      </div>
                      <div className="mr-4">
                        <p className="text-sm font-medium text-green-600">الصور</p>
                        <p className="text-2xl font-bold text-green-900">
                          {files.filter(f => f.file_type === 'image').length}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-purple-50 rounded-lg p-6">
                    <div className="flex items-center">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <DocumentIcon className="h-6 w-6 text-purple-600" />
                      </div>
                      <div className="mr-4">
                        <p className="text-sm font-medium text-purple-600">الفيديوهات</p>
                        <p className="text-2xl font-bold text-purple-900">
                          {files.filter(f => f.file_type === 'video').length}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-orange-50 rounded-lg p-6">
                    <div className="flex items-center">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <MusicalNoteIcon className="h-6 w-6 text-orange-600" />
                      </div>
                      <div className="mr-4">
                        <p className="text-sm font-medium text-orange-600">الملفات الصوتية</p>
                        <p className="text-2xl font-bold text-orange-900">
                          {files.filter(f => f.file_type === 'audio').length}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Notifications */}
        <AnimatePresence>
          {notifications.map((notification) => (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              className={`
                fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 max-w-sm
                ${notification.type === 'success' ? 'bg-green-50 border border-green-200' :
                  notification.type === 'error' ? 'bg-red-50 border border-red-200' :
                  notification.type === 'warning' ? 'bg-yellow-50 border border-yellow-200' :
                  'bg-blue-50 border border-blue-200'}
              `}
            >
              <div className="flex items-center">
                <div className={`
                  p-2 rounded-full mr-3
                  ${notification.type === 'success' ? 'bg-green-100' :
                    notification.type === 'error' ? 'bg-red-100' :
                    notification.type === 'warning' ? 'bg-yellow-100' :
                    'bg-blue-100'}
                `}>
                  {notification.type === 'success' && (
                    <svg className="h-4 w-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  )}
                  {notification.type === 'error' && (
                    <svg className="h-4 w-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  )}
                  {notification.type === 'warning' && (
                    <svg className="h-4 w-4 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  )}
                  {notification.type === 'info' && (
                    <svg className="h-4 w-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                <div className="flex-1">
                  <p className={`
                    text-sm font-medium
                    ${notification.type === 'success' ? 'text-green-800' :
                      notification.type === 'error' ? 'text-red-800' :
                      notification.type === 'warning' ? 'text-yellow-800' :
                      'text-blue-800'}
                  `}>
                    {notification.message}
                  </p>
                </div>
                <button
                  onClick={() => {/* Remove notification */}}
                  className="mr-2 text-gray-400 hover:text-gray-600"
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Media Viewer Modal */}
        {viewer.isOpen && (
          <MediaViewer
            file={viewer.currentFile!}
            files={viewer.files}
            isOpen={viewer.isOpen}
            onClose={closeViewer}
            onNext={() => {/* Navigate next */}}
            onPrev={() => {/* Navigate prev */}}
            currentIndex={viewer.currentIndex}
            total={viewer.files.length}
          />
        )}
      </div>
    </div>
  );
};

export default MediaManagementPage;