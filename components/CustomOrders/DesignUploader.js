import React, { useState, useRef, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Upload, X, FileText, Image, AlertCircle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

// أنواع الملفات المدعومة
const SUPPORTED_TYPES = {
  images: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  documents: ['application/pdf', 'text/plain'],
  designs: ['application/zip', 'application/x-rar-compressed']
};

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_FILES = 10;

const DesignUploader = ({ 
  onFilesChange, 
  initialFiles = [],
  className = "",
  customProductId = null
}) => {
  const [files, setFiles] = useState(initialFiles);
  const [uploadProgress, setUploadProgress] = useState({});
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  // التحقق من نوع الملف
  const isValidFileType = (file) => {
    return Object.values(SUPPORTED_TYPES).flat().includes(file.type);
  };

  // التحقق من حجم الملف
  const isValidFileSize = (file) => {
    return file.size <= MAX_FILE_SIZE;
  };

  // معالجة رفع الملفات
  const handleFiles = useCallback(async (newFiles) => {
    const validFiles = [];
    const errors = [];

    // التحقق من عدد الملفات
    if (files.length + newFiles.length > MAX_FILES) {
      toast.error(`يمكن رفع حد أقصى ${MAX_FILES} ملفات`);
      return;
    }

    // التحقق من صحة كل ملف
    for (const file of newFiles) {
      if (!isValidFileType(file)) {
        errors.push(`نوع الملف غير مدعوم: ${file.name}`);
        continue;
      }
      
      if (!isValidFileSize(file)) {
        errors.push(`حجم الملف كبير جداً: ${file.name} (حد أقصى 10MB)`);
        continue;
      }

      validFiles.push({
        file,
        id: Date.now() + Math.random(),
        name: file.name,
        size: file.size,
        type: file.type,
        status: 'pending',
        preview: null,
        uploadProgress: 0
      });
    }

    // عرض الأخطاء
    errors.forEach(error => toast.error(error));

    if (validFiles.length === 0) return;

    // معاينة الصور
    const filesWithPreview = await Promise.all(
      validFiles.map(async (fileItem) => {
        if (fileItem.type.startsWith('image/')) {
          return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
              resolve({
                ...fileItem,
                preview: e.target.result
              });
            };
            reader.readAsDataURL(fileItem.file);
          });
        }
        return fileItem;
      })
    );

    const updatedFiles = [...files, ...filesWithPreview];
    setFiles(updatedFiles);
    onFilesChange?.(updatedFiles);

    // رفع الملفات إذا كان هناك customProductId
    if (customProductId) {
      await uploadFiles(filesWithPreview);
    }
  }, [files, customProductId, onFilesChange]);

  // رفع الملفات إلى الخادم
  const uploadFiles = async (filesToUpload) => {
    for (const fileItem of filesToUpload) {
      try {
        // تحديث حالة الرفع
        setUploadProgress(prev => ({ ...prev, [fileItem.id]: 0 }));

        const formData = new FormData();
        formData.append('file', fileItem.file);

        // محاكاة رفع الملف مع تتبع التقدم
        await simulateFileUpload(fileItem.id);

        // إذا كان هناك endpoint للرفع الفعلي، استخدمه هنا
        // const response = await fetch(`/api/custom-products/${customProductId}/upload`, {
        //   method: 'POST',
        //   body: formData,
        //   headers: {
        //     'Authorization': `Bearer ${getToken()}`
        //   }
        // });

        // تحديث حالة الملف
        setFiles(prev => prev.map(f => 
          f.id === fileItem.id 
            ? { ...f, status: 'uploaded' }
            : f
        ));

        toast.success(`تم رفع الملف: ${fileItem.name}`);

      } catch (error) {
        console.error('خطأ في رفع الملف:', error);
        
        // تحديث حالة الخطأ
        setFiles(prev => prev.map(f => 
          f.id === fileItem.id 
            ? { ...f, status: 'error', error: error.message }
            : f
        ));

        toast.error(`فشل رفع الملف: ${fileItem.name}`);
      }
    }
  };

  // محاكاة رفع الملف لتتبع التقدم
  const simulateFileUpload = (fileId) => {
    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 15;
        
        setUploadProgress(prev => ({ ...prev, [fileId]: Math.min(progress, 100) }));
        setFiles(prev => prev.map(f => 
          f.id === fileId 
            ? { ...f, uploadProgress: Math.min(progress, 100) }
            : f
        ));

        if (progress >= 100) {
          clearInterval(interval);
          setTimeout(resolve, 500); // تأخير قصير قبل الإتمام
        }
      }, 200);
    });
  };

  // التعامل مع السحب والإفلات
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    handleFiles(droppedFiles);
  };

  // فتح اختيار الملف
  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    handleFiles(selectedFiles);
    e.target.value = ''; // إعادة تعيين input
  };

  // حذف ملف
  const removeFile = (fileId) => {
    const updatedFiles = files.filter(f => f.id !== fileId);
    setFiles(updatedFiles);
    onFilesChange?.(updatedFiles);
    
    // إزالة من قائمة التقدم
    setUploadProgress(prev => {
      const newProgress = { ...prev };
      delete newProgress[fileId];
      return newProgress;
    });

    toast.success('تم حذف الملف');
  };

  // تنسيق حجم الملف
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // أيقونة نوع الملف
  const getFileIcon = (type) => {
    if (type.startsWith('image/')) return <Image className="h-5 w-5" />;
    if (type === 'application/pdf') return <FileText className="h-5 w-5" />;
    return <FileText className="h-5 w-5" />;
  };

  // لون شارة الحالة
  const getStatusColor = (status) => {
    switch (status) {
      case 'uploaded': return 'bg-green-100 text-green-800';
      case 'error': return 'bg-red-100 text-red-800';
      case 'uploading': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* منطقة الرفع */}
      <Card
        className={`relative border-2 border-dashed transition-colors ${
          isDragOver 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <CardContent className="p-8 text-center">
          <div className="flex flex-col items-center space-y-4">
            <Upload className="h-12 w-12 text-gray-400" />
            <div>
              <h3 className="text-lg font-medium text-gray-900">
                ارفع ملفات التصاميم
              </h3>
              <p className="text-gray-600 mt-1">
                اسحب الملفات هنا أو انقر للاختيار
              </p>
            </div>
            
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <span>أنواع مدعومة: JPG, PNG, PDF, ZIP</span>
              <span>•</span>
              <span>حد أقصى: {MAX_FILES} ملفات</span>
              <span>•</span>
              <span>حجم كل ملف: {formatFileSize(MAX_FILE_SIZE)}</span>
            </div>

            <Button 
              onClick={() => fileInputRef.current?.click()}
              className="mt-4"
            >
              اختيار الملفات
            </Button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".jpg,.jpeg,.png,.gif,.webp,.pdf,.txt,.zip,.rar"
            onChange={handleFileSelect}
            className="hidden"
          />
        </CardContent>
      </Card>

      {/* قائمة الملفات المرفوعة */}
      {files.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <h4 className="font-medium mb-3">الملفات المرفوعة ({files.length})</h4>
            <div className="space-y-3">
              {files.map((fileItem) => (
                <div key={fileItem.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                  {/* معاينة الصورة */}
                  {fileItem.preview ? (
                    <img
                      src={fileItem.preview}
                      alt={fileItem.name}
                      className="w-12 h-12 object-cover rounded"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                      {getFileIcon(fileItem.type)}
                    </div>
                  )}

                  {/* معلومات الملف */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {fileItem.name}
                      </p>
                      <Badge className={getStatusColor(fileItem.status)}>
                        {fileItem.status === 'pending' && 'في الانتظار'}
                        {fileItem.status === 'uploading' && 'قيد الرفع'}
                        {fileItem.status === 'uploaded' && 'تم الرفع'}
                        {fileItem.status === 'error' && 'خطأ'}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <span>{formatFileSize(fileItem.size)}</span>
                      <span>•</span>
                      <span>{fileItem.type}</span>
                    </div>

                    {/* شريط التقدم */}
                    {fileItem.status === 'uploading' && (
                      <div className="mt-2">
                        <Progress 
                          value={uploadProgress[fileItem.id] || 0} 
                          className="h-2"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          {Math.round(uploadProgress[fileItem.id] || 0)}%
                        </p>
                      </div>
                    )}

                    {/* رسالة الخطأ */}
                    {fileItem.status === 'error' && fileItem.error && (
                      <div className="flex items-center space-x-1 text-red-600 text-xs mt-1">
                        <AlertCircle className="h-3 w-3" />
                        <span>{fileItem.error}</span>
                      </div>
                    )}

                    {/* رسالة النجاح */}
                    {fileItem.status === 'uploaded' && (
                      <div className="flex items-center space-x-1 text-green-600 text-xs mt-1">
                        <CheckCircle className="h-3 w-3" />
                        <span>تم الرفع بنجاح</span>
                      </div>
                    )}
                  </div>

                  {/* زر الحذف */}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(fileItem.id)}
                    disabled={fileItem.status === 'uploading'}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DesignUploader;