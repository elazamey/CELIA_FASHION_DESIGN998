import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Play, 
  Pause, 
  Calendar,
  User,
  FileText,
  MessageSquare,
  Package,
  Truck,
  Star,
  Timer,
  PauseCircle
} from 'lucide-react';

const ProductionTimeline = ({ 
  productionData,
  onStepAction,
  className = ""
}) => {
  const [selectedStep, setSelectedStep] = useState(null);
  const [viewMode, setViewMode] = useState('timeline'); // timeline, list, calendar

  // التحقق من صحة البيانات
  if (!productionData || !productionData.steps) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد بيانات إنتاج</h3>
          <p className="text-gray-600">لم يتم بدء عملية الإنتاج بعد</p>
        </CardContent>
      </Card>
    );
  }

  // تنسيق التاريخ
  const formatDate = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // حساب مدة المرحلة
  const getStepDuration = (step) => {
    if (!step.completedAt || !step.startedAt) return null;
    const duration = new Date(step.completedAt) - new Date(step.startedAt);
    const hours = Math.floor(duration / (1000 * 60 * 60));
    const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));
    return { hours, minutes };
  };

  // حساب التقدم الإجمالي
  const getOverallProgress = () => {
    const totalSteps = productionData.steps.length;
    const completedSteps = productionData.steps.filter(step => step.status === 'completed').length;
    return Math.round((completedSteps / totalSteps) * 100);
  };

  // حساب الوقت المتبقي
  const getTimeRemaining = () => {
    if (!productionData.estimatedCompletion || productionData.status === 'completed') {
      return null;
    }
    
    const now = new Date();
    const estimated = new Date(productionData.estimatedCompletion);
    const remaining = estimated - now;
    
    if (remaining <= 0) return { overdue: true, text: 'متأخر عن الموعد المحدد' };
    
    const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) {
      return { overdue: false, text: `${days} يوم و ${hours} ساعة متبقية` };
    } else {
      return { overdue: false, text: `${hours} ساعة متبقية` };
    }
  };

  // أيقونة المرحلة
  const getStepIcon = (step, index) => {
    const iconMap = {
      'تصميم': <FileText className="h-5 w-5" />,
      'قطع القماش': <Package className="h-5 w-5" />,
      'التصميم والطباعة': <Star className="h-5 w-5" />,
      'الخياطة': <User className="h-5 w-5" />,
      'التشطيب': <Timer className="h-5 w-5" />,
      'التعبئة': <Package className="h-5 w-5" />,
      'الشحن': <Truck className="h-5 w-5" />
    };

    if (step.status === 'completed') {
      return <CheckCircle className="h-5 w-5 text-green-600" />;
    } else if (step.status === 'in_progress') {
      return <Play className="h-5 w-5 text-blue-600" />;
    } else if (step.status === 'pending') {
      return <PauseCircle className="h-5 w-5 text-gray-400" />;
    }
    
    return iconMap[step.name] || <Clock className="h-5 w-5 text-gray-400" />;
  };

  // لون شارة الحالة
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-gray-100 text-gray-800';
      case 'blocked': return 'bg-red-100 text-red-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // نص حالة المرحلة
  const getStatusLabel = (status) => {
    switch (status) {
      case 'completed': return 'مكتمل';
      case 'in_progress': return 'قيد التنفيذ';
      case 'pending': return 'في الانتظار';
      case 'blocked': return 'محظور';
      case 'paused': return 'متوقف';
      default: return 'غير محدد';
    }
  };

  // المعالج للتغيير بين أوضاع العرض
  const renderTimelineView = () => (
    <div className="space-y-6">
      {/* شريط التقدم العام */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">التقدم العام</h3>
            <Badge variant="outline">{getOverallProgress()}% مكتمل</Badge>
          </div>
          <Progress value={getOverallProgress()} className="h-3 mb-4" />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {productionData.steps.filter(s => s.status === 'completed').length}
              </p>
              <p className="text-sm text-gray-600">مراحل مكتملة</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">
                {productionData.steps.filter(s => s.status === 'in_progress').length}
              </p>
              <p className="text-sm text-gray-600">مراحل قيد التنفيذ</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-600">
                {productionData.steps.filter(s => s.status === 'pending').length}
              </p>
              <p className="text-sm text-gray-600">مراحل متبقية</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* الخط الزمني */}
      <Card>
        <CardHeader>
          <CardTitle>مراحل الإنتاج</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {/* الخط العمودي */}
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200"></div>
            
            <div className="space-y-6">
              {productionData.steps.map((step, index) => (
                <div key={index} className="relative flex items-start space-x-4">
                  {/* الأيقونة */}
                  <div className={`relative z-10 flex items-center justify-center w-12 h-12 rounded-full border-4 ${
                    step.status === 'completed' ? 'bg-green-50 border-green-200' :
                    step.status === 'in_progress' ? 'bg-blue-50 border-blue-200' :
                    'bg-gray-50 border-gray-200'
                  }`}>
                    {getStepIcon(step, index)}
                  </div>

                  {/* محتوى المرحلة */}
                  <div className="flex-1 min-w-0">
                    <Card className={`transition-all ${selectedStep === index ? 'ring-2 ring-blue-500' : ''}`}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-lg">{step.name}</h4>
                          <Badge className={getStatusColor(step.status)}>
                            {getStatusLabel(step.status)}
                          </Badge>
                        </div>

                        {/* معلومات المرحلة */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                          {step.assignedTo && (
                            <div className="flex items-center space-x-2">
                              <User className="h-4 w-4" />
                              <span>المسؤول: {step.assignedTo}</span>
                            </div>
                          )}
                          {step.startedAt && (
                            <div className="flex items-center space-x-2">
                              <Play className="h-4 w-4" />
                              <span>بدأ: {formatDate(step.startedAt)}</span>
                            </div>
                          )}
                          {step.completedAt && (
                            <div className="flex items-center space-x-2">
                              <CheckCircle className="h-4 w-4" />
                              <span>اكتمل: {formatDate(step.completedAt)}</span>
                            </div>
                          )}
                          {step.estimatedDuration && (
                            <div className="flex items-center space-x-2">
                              <Timer className="h-4 w-4" />
                              <span>المدة المقدرة: {step.estimatedDuration} ساعة</span>
                            </div>
                          )}
                        </div>

                        {/* مدة المرحلة */}
                        {step.status === 'completed' && (() => {
                          const duration = getStepDuration(step);
                          return duration ? (
                            <div className="text-sm text-green-600 mb-3">
                              تم في {duration.hours} ساعة و {duration.minutes} دقيقة
                            </div>
                          ) : null;
                        })()}

                        {/* وصف المرحلة */}
                        {step.description && (
                          <p className="text-gray-700 mb-4">{step.description}</p>
                        )}

                        {/* متطلبات المرحلة */}
                        {step.requirements && step.requirements.length > 0 && (
                          <div className="mb-4">
                            <h5 className="font-medium mb-2">المتطلبات:</h5>
                            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                              {step.requirements.map((req, reqIndex) => (
                                <li key={reqIndex}>{req}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* أزرار الإجراءات */}
                        <div className="flex flex-wrap gap-2">
                          {step.status === 'pending' && (
                            <Button
                              size="sm"
                              onClick={() => onStepAction?.(index, 'start')}
                            >
                              <Play className="h-4 w-4 mr-2" />
                              بدء المرحلة
                            </Button>
                          )}
                          
                          {step.status === 'in_progress' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onStepAction?.(index, 'pause')}
                              >
                                <Pause className="h-4 w-4 mr-2" />
                                إيقاف مؤقت
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => onStepAction?.(index, 'complete')}
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                إتمام المرحلة
                              </Button>
                            </>
                          )}

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedStep(selectedStep === index ? null : index)}
                          >
                            <MessageSquare className="h-4 w-4 mr-2" />
                            إضافة تعليق
                          </Button>
                        </div>

                        {/* منطقة التعليقات */}
                        {selectedStep === index && (
                          <div className="mt-4 pt-4 border-t">
                            <textarea
                              className="w-full p-3 border border-gray-300 rounded-md resize-none"
                              rows={3}
                              placeholder="أضف تعليقاً أو ملاحظة لهذه المرحلة..."
                            />
                            <div className="flex justify-end space-x-2 mt-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedStep(null)}
                              >
                                إلغاء
                              </Button>
                              <Button size="sm">
                                إضافة التعليق
                              </Button>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  // عرض القائمة
  const renderListView = () => (
    <div className="space-y-4">
      {productionData.steps.map((step, index) => (
        <Card key={index}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {getStepIcon(step, index)}
                <div>
                  <h4 className="font-medium">{step.name}</h4>
                  <p className="text-sm text-gray-600">
                    {step.startedAt ? `بدأ في ${formatDate(step.startedAt)}` : 'لم يبدأ بعد'}
                  </p>
                </div>
              </div>
              <Badge className={getStatusColor(step.status)}>
                {getStatusLabel(step.status)}
              </Badge>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  // عرض التقويم
  const renderCalendarView = () => (
    <Card>
      <CardContent className="p-8 text-center">
        <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">عرض التقويم</h3>
        <p className="text-gray-600">سيتم إضافة عرض التقويم في التحديث القادم</p>
      </CardContent>
    </Card>
  );

  return (
    <div className={`space-y-6 ${className}`}>
      {/* رأس المعلومات العامة */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Clock className="h-5 w-5" />
              <span>تتبع الإنتاج</span>
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Button
                variant={viewMode === 'timeline' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('timeline')}
              >
                الخط الزمني
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                القائمة
              </Button>
              <Button
                variant={viewMode === 'calendar' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('calendar')}
              >
                التقويم
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-sm text-gray-600">المرحلة الحالية</p>
              <p className="font-semibold text-lg">
                {productionData.steps.find(s => s.status === 'in_progress')?.name || 'لا توجد'}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">الوقت المتبقي</p>
              <p className={`font-semibold text-lg ${
                getTimeRemaining()?.overdue ? 'text-red-600' : 'text-blue-600'
              }`}>
                {getTimeRemaining()?.text || 'غير محدد'}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">تاريخ الإكمال المقدر</p>
              <p className="font-semibold text-lg">
                {productionData.estimatedCompletion ? formatDate(productionData.estimatedCompletion) : 'غير محدد'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* المحتوى الرئيسي */}
      {viewMode === 'timeline' && renderTimelineView()}
      {viewMode === 'list' && renderListView()}
      {viewMode === 'calendar' && renderCalendarView()}
    </div>
  );
};

export default ProductionTimeline;