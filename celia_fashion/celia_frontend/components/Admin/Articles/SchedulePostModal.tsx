/**
 * SchedulePostModal - مودال جدولة النشر
 * جدولة نشر المقالات في تاريخ ووقت محدد
 */

import React, { useState, useEffect } from 'react';
import {
  XMarkIcon,
  CalendarIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';
import {
  ArticleSummary
} from '../../../types/article';

interface SchedulePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  articles: ArticleSummary[]; // يمكن جدولة مقال واحد أو عدة مقالات
  onSchedule?: (scheduleData: any) => void;
  mode?: 'single' | 'bulk';
}

export const SchedulePostModal: React.FC<SchedulePostModalProps> = ({
  isOpen,
  onClose,
  articles,
  onSchedule,
  mode = 'single'
}) => {
  const [scheduleData, setScheduleData] = useState({
    publishDate: '',
    publishTime: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    notifications: {
      email: true,
      sms: false,
      push: true
    },
    socialMedia: {
      facebook: false,
      twitter: false,
      instagram: false,
      linkedin: false
    },
    seoOptimization: true,
    sendReview: true
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [estimatedReach, setEstimatedReach] = useState(0);

  const articleCount = articles.length;
  const primaryArticle = articles[0];

  // حساب الوقت المقترح للنشر
  const getSuggestedTime = () => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0); // 10:00 صباحاً
    
    return {
      date: tomorrow.toISOString().split('T')[0],
      time: '10:00'
    };
  };

  // الحصول على المناطق الزمنية الشائعة
  const timezones = [
    { value: 'Asia/Riyadh', label: 'الرياض (UTC+3)' },
    { value: 'Asia/Dubai', label: 'دبي (UTC+4)' },
    { value: 'Africa/Cairo', label: 'القاهرة (UTC+2)' },
    { value: 'Europe/London', label: 'لندن (UTC+0)' },
    { value: 'America/New_York', label: 'نيويورك (UTC-5)' },
    { value: 'Asia/Tokyo', label: 'طوكيو (UTC+9)' }
  ];

  // الحصول على أفضل الأوقات للنشر
  const getBestPostingTimes = () => {
    return [
      { time: '09:00', label: '9:00 صباحاً - بداية اليوم', engagement: 85 },
      { time: '12:00', label: '12:00 ظهراً - استراحة الغداء', engagement: 92 },
      { time: '15:00', label: '3:00 عصراً - بعد الظهر', engagement: 78 },
      { time: '20:00', label: '8:00 مساءً - المساء', engagement: 95 },
      { time: '21:00', label: '9:00 مساءً - وقت الذروة', engagement: 98 }
    ];
  };

  // حساب الجمهور المتوقع
  const calculateEstimatedReach = () => {
    const baseReach = 1000; // الجمهور الأساسي
    
    // تأثير عدد المقالات
    const articleMultiplier = Math.min(articleCount * 0.8, 3);
    
    // تأثير التوقيت
    const hour = parseInt(scheduleData.publishTime.split(':')[0]);
    let timeMultiplier = 1;
    
    if (hour >= 18 && hour <= 22) {
      timeMultiplier = 1.5; // أوقات الذروة
    } else if (hour >= 9 && hour <= 17) {
      timeMultiplier = 1.2; // أوقات جيدة
    } else {
      timeMultiplier = 0.8; // أوقات ضعيفة
    }
    
    // تأثير أيام الأسبوع
    const dayOfWeek = new Date(scheduleData.publishDate).getDay();
    let dayMultiplier = 1;
    
    if (dayOfWeek === 5 || dayOfWeek === 6) { // الجمعة والسبت
      dayMultiplier = 1.3;
    } else if (dayOfWeek === 1) { // الاثنين
      dayMultiplier = 0.9;
    }
    
    const estimated = Math.floor(baseReach * articleMultiplier * timeMultiplier * dayMultiplier);
    setEstimatedReach(estimated);
  };

  // تحديث البيانات
  useEffect(() => {
    if (scheduleData.publishDate && scheduleData.publishTime) {
      calculateEstimatedReach();
    }
  }, [scheduleData.publishDate, scheduleData.publishTime, articleCount]);

  // التحقق من صحة البيانات
  const validateScheduleData = (): boolean => {
    const errors: Record<string, string> = {};
    
    if (!scheduleData.publishDate) {
      errors.publishDate = 'تاريخ النشر مطلوب';
    } else {
      const selectedDate = new Date(scheduleData.publishDate);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      
      if (selectedDate < now) {
        errors.publishDate = 'لا يمكن جدولة النشر في تاريخ سابق';
      }
    }
    
    if (!scheduleData.publishTime) {
      errors.publishTime = 'وقت النشر مطلوب';
    }
    
    // التحقق من أن التاريخ والوقت في المستقبل
    if (scheduleData.publishDate && scheduleData.publishTime) {
      const scheduledDateTime = new Date(`${scheduleData.publishDate}T${scheduleData.publishTime}`);
      const now = new Date();
      
      if (scheduledDateTime <= now) {
        errors.publishDateTime = 'يجب أن يكون تاريخ ووقت النشر في المستقبل';
      }
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // معالجة الجدولة
  const handleSchedule = async () => {
    if (!validateScheduleData()) return;

    setIsLoading(true);
    
    try {
      const finalScheduleData = {
        ...scheduleData,
        articles: articles.map(article => article.id),
        estimatedReach,
        scheduledAt: `${scheduleData.publishDate}T${scheduleData.publishTime}`,
        timezone: scheduleData.timezone,
        createdAt: new Date().toISOString()
      };
      
      // محاكاة استدعاء API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log('جدولة النشر:', finalScheduleData);
      
      if (onSchedule) {
        onSchedule(finalScheduleData);
      }
      
      onClose();
      
    } catch (error) {
      console.error('خطأ في جدولة النشر:', error);
      alert('حدث خطأ أثناء جدولة النشر');
    } finally {
      setIsLoading(false);
    }
  };

  // معالجة إغلاق المودال
  const handleClose = () => {
    const suggested = getSuggestedTime();
    setScheduleData({
      publishDate: suggested.date,
      publishTime: suggested.time,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      notifications: {
        email: true,
        sms: false,
        push: true
      },
      socialMedia: {
        facebook: false,
        twitter: false,
        instagram: false,
        linkedin: false
      },
      seoOptimization: true,
      sendReview: true
    });
    setValidationErrors({});
    onClose();
  };

  if (!isOpen || articles.length === 0) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <CalendarIcon className="w-6 h-6 text-blue-600 ml-2" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {mode === 'single' ? 'جدولة النشر' : `جدولة ${articleCount} مقال`}
              </h2>
              <p className="text-sm text-gray-600">حدد التاريخ والوقت للنشر</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          
          {/* معاينة المقالات */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-3">
              {mode === 'single' ? 'المقال المجدول:' : `المقالات المجدولة (${articleCount}):`}
            </h4>
            <div className="space-y-2">
              {articles.slice(0, 3).map((article) => (
                <div key={article.id} className="flex items-center gap-3">
                  {article.featured_image && (
                    <img
                      src={article.featured_image}
                      alt={article.title}
                      className="w-10 h-10 rounded object-cover"
                    />
                  )}
                  <div className="flex-1">
                    <h5 className="font-medium text-blue-800 truncate">{article.title}</h5>
                    <p className="text-sm text-blue-600">{article.author_name}</p>
                  </div>
                </div>
              ))}
              {articleCount > 3 && (
                <p className="text-sm text-blue-600">و {articleCount - 3} مقال آخر...</p>
              )}
            </div>
          </div>

          {/* تاريخ ووقت النشر */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* التاريخ */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                تاريخ النشر *
              </label>
              <input
                type="date"
                value={scheduleData.publishDate}
                onChange={(e) => setScheduleData(prev => ({ ...prev, publishDate: e.target.value }))}
                min={new Date().toISOString().split('T')[0]}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  validationErrors.publishDate ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {validationErrors.publishDate && (
                <p className="text-red-500 text-sm mt-1">{validationErrors.publishDate}</p>
              )}
            </div>

            {/* الوقت */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                وقت النشر *
              </label>
              <input
                type="time"
                value={scheduleData.publishTime}
                onChange={(e) => setScheduleData(prev => ({ ...prev, publishTime: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  validationErrors.publishTime ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {validationErrors.publishTime && (
                <p className="text-red-500 text-sm mt-1">{validationErrors.publishTime}</p>
              )}
            </div>
          </div>

          {/* المنطقة الزمنية */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              المنطقة الزمنية
            </label>
            <select
              value={scheduleData.timezone}
              onChange={(e) => setScheduleData(prev => ({ ...prev, timezone: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {timezones.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>

          {/* أوقات مقترحة */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
              <ClockIcon className="w-4 h-4 ml-1" />
              أفضل أوقات النشر المقترحة:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {getBestPostingTimes().map((timeSlot) => (
                <button
                  key={timeSlot.time}
                  onClick={() => setScheduleData(prev => ({ ...prev, publishTime: timeSlot.time }))}
                  className={`text-right p-2 rounded border text-sm transition-colors ${
                    scheduleData.publishTime === timeSlot.time
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="font-medium">{timeSlot.label}</div>
                  <div className="text-xs text-gray-500">
                    معدل التفاعل المتوقع: {timeSlot.engagement}%
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* الإعدادات المتقدمة */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-gray-700">الإعدادات المتقدمة:</h4>
            
            {/* الإشعارات */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                إشعارات النشر:
              </label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={scheduleData.notifications.email}
                    onChange={(e) => setScheduleData(prev => ({
                      ...prev,
                      notifications: { ...prev.notifications, email: e.target.checked }
                    }))}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="mr-2 text-sm text-gray-700">إشعار عبر البريد الإلكتروني</span>
                </label>
                
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={scheduleData.notifications.push}
                    onChange={(e) => setScheduleData(prev => ({
                      ...prev,
                      notifications: { ...prev.notifications, push: e.target.checked }
                    }))}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="mr-2 text-sm text-gray-700">إشعار فوري</span>
                </label>
              </div>
            </div>

            {/* تحسين SEO */}
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={scheduleData.seoOptimization}
                onChange={(e) => setScheduleData(prev => ({ ...prev, seoOptimization: e.target.checked }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="mr-2 text-sm text-gray-700">تحسين SEO تلقائي عند النشر</span>
            </label>

            {/* مراجعة قبل النشر */}
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={scheduleData.sendReview}
                onChange={(e) => setScheduleData(prev => ({ ...prev, sendReview: e.target.checked }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="mr-2 text-sm text-gray-700">إرسال للمراجعة قبل النشر</span>
            </label>
          </div>

          {/* التوقعات */}
          {estimatedReach > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-medium text-green-900 mb-2 flex items-center">
                <GlobeAltIcon className="w-5 h-5 ml-2" />
                التوقعات:
              </h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-green-700">الجمهور المتوقع:</span>
                  <span className="mr-2 font-semibold text-green-900">
                    {estimatedReach.toLocaleString()} شخص
                  </span>
                </div>
                <div>
                  <span className="text-green-700">وقت النشر المحلي:</span>
                  <span className="mr-2 font-semibold text-green-900">
                    {scheduleData.publishTime}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* أخطاء التحقق */}
          {Object.keys(validationErrors).length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex">
                <ExclamationTriangleIcon className="w-5 h-5 text-red-600 ml-2 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-medium text-red-900 mb-1">يرجى إصلاح الأخطاء:</h4>
                  <ul className="text-sm text-red-800 space-y-1">
                    {Object.values(validationErrors).map((error, index) => (
                      <li key={index}>• {error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
          <button
            onClick={handleClose}
            disabled={isLoading}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            إلغاء
          </button>
          
          <button
            onClick={handleSchedule}
            disabled={isLoading || Object.keys(validationErrors).length > 0}
            className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <ArrowPathIcon className="w-5 h-5 ml-2 animate-spin" />
                جاري الجدولة...
              </>
            ) : (
              <>
                <CalendarIcon className="w-5 h-5 ml-2" />
                جدولة النشر
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SchedulePostModal;