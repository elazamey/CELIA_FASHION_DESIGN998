"""
مكون التقارير المجدولة
يدير جدولة التقارير التلقائية وتصديرها
"""

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../UI/Card';
import { Button } from '../UI/Button';
import { Input } from '../UI/Input';
import { Label } from '../UI/Label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../UI/Select';
import { Textarea } from '../UI/Textarea';
import { Badge } from '../UI/Badge';
import { Switch } from '../UI/Switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../UI/Tabs';
import { 
  ClockIcon, 
  DocumentIcon, 
  PlusIcon, 
  TrashIcon,
  PlayIcon,
  PauseIcon,
  CalendarIcon,
  EnvelopeIcon,
  CogIcon
} from '@heroicons/react/24/outline';

interface ScheduledReport {
  id: string;
  name: string;
  type: 'sales' | 'products' | 'users' | 'revenue' | 'comprehensive';
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  format: 'pdf' | 'excel' | 'csv' | 'json';
  recipients: string[];
  isActive: boolean;
  lastRun?: Date;
  nextRun?: Date;
  createdAt: Date;
  description?: string;
  filters?: Record<string, any>;
  customSections?: string[];
}

interface ScheduledReportsProps {
  reports?: ScheduledReport[];
  onCreate?: (report: Omit<ScheduledReport, 'id' | 'createdAt' | 'lastRun' | 'nextRun'>) => void;
  onUpdate?: (id: string, report: Partial<ScheduledReport>) => void;
  onDelete?: (id: string) => void;
  onRunNow?: (id: string) => void;
  onToggle?: (id: string, isActive: boolean) => void;
}

const ScheduledReports: React.FC<ScheduledReportsProps> = ({
  reports = [],
  onCreate,
  onUpdate,
  onDelete,
  onRunNow,
  onToggle
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [editingReport, setEditingReport] = useState<ScheduledReport | null>(null);
  const [newReport, setNewReport] = useState<Partial<ScheduledReport>>({
    name: '',
    type: 'comprehensive',
    frequency: 'weekly',
    format: 'pdf',
    recipients: [''],
    isActive: true,
    description: '',
    filters: {},
    customSections: []
  });

  // أنواع التقارير
  const reportTypes = [
    { value: 'sales', label: 'تقرير المبيعات', icon: '💰' },
    { value: 'products', label: 'تقرير المنتجات', icon: '📦' },
    { value: 'users', label: 'تقرير المستخدمين', icon: '👥' },
    { value: 'revenue', label: 'تقرير الإيرادات', icon: '📊' },
    { value: 'comprehensive', label: 'التقرير الشامل', icon: '📋' }
  ];

  // تكرار الجدولة
  const frequencies = [
    { value: 'daily', label: 'يومي', description: 'كل يوم في الساعة 9 صباحاً' },
    { value: 'weekly', label: 'أسبوعي', description: 'كل يوم اثنين في الساعة 10 صباحاً' },
    { value: 'monthly', label: 'شهري', description: 'أول يوم من كل شهر في الساعة 11 صباحاً' },
    { value: 'quarterly', label: 'ربع سنوي', description: 'أول يوم من كل ربع سنة' }
  ];

  // التنسيقات
  const formats = [
    { value: 'pdf', label: 'PDF', description: 'مناسب للطباعة والعرض' },
    { value: 'excel', label: 'Excel', description: 'مناسب للتحليل والجداول' },
    { value: 'csv', label: 'CSV', description: 'مناسب للاستيراد في برامج أخرى' },
    { value: 'json', label: 'JSON', description: 'مناسب للتكامل التقني' }
  ];

  // إضافة مستلم جديد
  const addRecipient = () => {
    setNewReport(prev => ({
      ...prev,
      recipients: [...(prev.recipients || []), '']
    }));
  };

  // حذف مستلم
  const removeRecipient = (index: number) => {
    setNewReport(prev => ({
      ...prev,
      recipients: prev.recipients?.filter((_, i) => i !== index) || []
    }));
  };

  // تحديث مستلم
  const updateRecipient = (index: number, email: string) => {
    setNewReport(prev => ({
      ...prev,
      recipients: prev.recipients?.map((recipient, i) => 
        i === index ? email : recipient
      ) || []
    }));
  };

  // حفظ التقرير
  const handleSave = () => {
    if (!newReport.name || !newReport.recipients?.length) return;

    if (editingReport) {
      onUpdate?.(editingReport.id, newReport);
    } else {
      onCreate?.(newReport as Omit<ScheduledReport, 'id' | 'createdAt' | 'lastRun' | 'nextRun'>);
    }

    resetForm();
  };

  // إعادة تعيين النموذج
  const resetForm = () => {
    setNewReport({
      name: '',
      type: 'comprehensive',
      frequency: 'weekly',
      format: 'pdf',
      recipients: [''],
      isActive: true,
      description: '',
      filters: {},
      customSections: []
    });
    setIsCreating(false);
    setEditingReport(null);
  };

  // حساب موعد التشغيل التالي
  const getNextRunDate = (frequency: string): Date => {
    const now = new Date();
    switch (frequency) {
      case 'daily':
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(9, 0, 0, 0);
        return tomorrow;
      
      case 'weekly':
        const nextMonday = new Date(now);
        const daysUntilMonday = (8 - now.getDay()) % 7;
        nextMonday.setDate(now.getDate() + daysUntilMonday);
        nextMonday.setHours(10, 0, 0, 0);
        return nextMonday;
      
      case 'monthly':
        const nextMonth = new Date(now);
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        nextMonth.setDate(1);
        nextMonth.setHours(11, 0, 0, 0);
        return nextMonth;
      
      case 'quarterly':
        const nextQuarter = new Date(now);
        nextQuarter.setMonth(nextQuarter.getMonth() + 3);
        nextQuarter.setDate(1);
        nextQuarter.setHours(11, 0, 0, 0);
        return nextQuarter;
      
      default:
        return now;
    }
  };

  // تنسيق التاريخ
  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // أيقونة التقرير
  const getReportIcon = (type: string) => {
    const reportType = reportTypes.find(rt => rt.value === type);
    return reportType?.icon || '📋';
  };

  // لون حالة التقرير
  const getStatusColor = (report: ScheduledReport) => {
    if (!report.isActive) return 'gray';
    if (report.nextRun && report.nextRun > new Date()) return 'green';
    return 'yellow';
  };

  return (
    <div className="space-y-6">
      {/* رأس الصفحة */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">التقارير المجدولة</h2>
          <p className="text-gray-600 mt-1">إدارة التقارير التلقائية والتصدير المجدول</p>
        </div>
        
        <Button 
          onClick={() => setIsCreating(true)}
          className="flex items-center space-x-2"
        >
          <PlusIcon className="w-5 h-5" />
          <span>إنشاء تقرير جديد</span>
        </Button>
      </div>

      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active">التقارير النشطة</TabsTrigger>
          <TabsTrigger value="inactive">التقارير المتوقفة</TabsTrigger>
          <TabsTrigger value="history">سجل التشغيل</TabsTrigger>
        </TabsList>

        {/* التقارير النشطة */}
        <TabsContent value="active" className="space-y-4">
          <div className="grid gap-4">
            {reports.filter(r => r.isActive).map((report) => (
              <Card key={report.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="text-2xl">{getReportIcon(report.type)}</div>
                      <div>
                        <CardTitle className="text-lg">{report.name}</CardTitle>
                        <p className="text-sm text-gray-600">{report.description}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Badge 
                        variant="outline" 
                        className={`${
                          getStatusColor(report) === 'green' ? 'bg-green-50 text-green-700' :
                          getStatusColor(report) === 'yellow' ? 'bg-yellow-50 text-yellow-700' :
                          'bg-gray-50 text-gray-700'
                        }`}
                      >
                        {getStatusColor(report) === 'green' ? 'نشط' : 'ينتظر'}
                      </Badge>
                      
                      <Switch
                        checked={report.isActive}
                        onCheckedChange={(checked) => onToggle?.(report.id, checked)}
                      />
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-xs text-gray-500">التكرار</Label>
                      <div className="flex items-center space-x-2 mt-1">
                        <ClockIcon className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium">
                          {frequencies.find(f => f.value === report.frequency)?.label}
                        </span>
                      </div>
                    </div>
                    
                    <div>
                      <Label className="text-xs text-gray-500">التنسيق</Label>
                      <div className="flex items-center space-x-2 mt-1">
                        <DocumentIcon className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium">
                          {formats.find(f => f.value === report.format)?.label}
                        </span>
                      </div>
                    </div>
                    
                    <div>
                      <Label className="text-xs text-gray-500">التشغيل التالي</Label>
                      <div className="flex items-center space-x-2 mt-1">
                        <CalendarIcon className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium">
                          {report.nextRun ? formatDate(report.nextRun) : 'غير محدد'}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-4 pt-4 border-t">
                    <div className="flex items-center space-x-2">
                      <EnvelopeIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {report.recipients.length} مستلم
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onRunNow?.(report.id)}
                      >
                        <PlayIcon className="w-4 h-4 ml-1" />
                        تشغيل الآن
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingReport(report)}
                      >
                        <CogIcon className="w-4 h-4 ml-1" />
                        تحرير
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onDelete?.(report.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <TrashIcon className="w-4 h-4 ml-1" />
                        حذف
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {reports.filter(r => r.isActive).length === 0 && (
              <Card>
                <CardContent className="flex items-center justify-center h-32">
                  <p className="text-gray-500">لا توجد تقارير مجدولة نشطة</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* التقارير المتوقفة */}
        <TabsContent value="inactive" className="space-y-4">
          <div className="grid gap-4">
            {reports.filter(r => !r.isActive).map((report) => (
              <Card key={report.id} className="opacity-60">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="text-2xl">{getReportIcon(report.type)}</div>
                      <div>
                        <CardTitle className="text-lg">{report.name}</CardTitle>
                        <p className="text-sm text-gray-600">{report.description}</p>
                      </div>
                    </div>
                    
                    <Badge variant="outline" className="bg-gray-50 text-gray-700">
                      متوقف
                    </Badge>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* سجل التشغيل */}
        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>سجل تشغيل التقارير</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500">سيتم عرض سجل تشغيل التقارير هنا</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* نموذج إنشاء/تحرير التقرير */}
      {(isCreating || editingReport) && (
        <Card className="border-2 border-purple-200">
          <CardHeader>
            <CardTitle>
              {editingReport ? 'تحرير التقرير المجدول' : 'إنشاء تقرير مجدول جديد'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* معلومات أساسية */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">اسم التقرير</Label>
                  <Input
                    id="name"
                    value={newReport.name}
                    onChange={(e) => setNewReport(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="مثال: تقرير المبيعات الأسبوعي"
                  />
                </div>

                <div>
                  <Label htmlFor="type">نوع التقرير</Label>
                  <Select 
                    value={newReport.type} 
                    onValueChange={(value) => setNewReport(prev => ({ ...prev, type: value as any }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {reportTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.icon} {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="frequency">تكرار التشغيل</Label>
                  <Select 
                    value={newReport.frequency} 
                    onValueChange={(value) => setNewReport(prev => ({ ...prev, frequency: value as any }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {frequencies.map((freq) => (
                        <SelectItem key={freq.value} value={freq.value}>
                          {freq.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500 mt-1">
                    {frequencies.find(f => f.value === newReport.frequency)?.description}
                  </p>
                </div>

                <div>
                  <Label htmlFor="format">تنسيق التقرير</Label>
                  <Select 
                    value={newReport.format} 
                    onValueChange={(value) => setNewReport(prev => ({ ...prev, format: value as any }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {formats.map((format) => (
                        <SelectItem key={format.value} value={format.value}>
                          {format.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500 mt-1">
                    {formats.find(f => f.value === newReport.format)?.description}
                  </p>
                </div>
              </div>

              {/* المستلمون */}
              <div className="space-y-4">
                <div>
                  <Label>البريد الإلكتروني للمستلمين</Label>
                  <div className="space-y-2">
                    {newReport.recipients?.map((email, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <Input
                          type="email"
                          value={email}
                          onChange={(e) => updateRecipient(index, e.target.value)}
                          placeholder="email@domain.com"
                        />
                        {newReport.recipients!.length > 1 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removeRecipient(index)}
                            className="text-red-600"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button variant="outline" onClick={addRecipient} className="w-full">
                      <PlusIcon className="w-4 h-4 ml-1" />
                      إضافة مستلم
                    </Button>
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">الوصف (اختياري)</Label>
                  <Textarea
                    id="description"
                    value={newReport.description}
                    onChange={(e) => setNewReport(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="وصف موجز عن هذا التقرير..."
                    rows={3}
                  />
                </div>
              </div>
            </div>

            {/* أزرار الحفظ */}
            <div className="flex items-center justify-end space-x-4 pt-4 border-t">
              <Button variant="outline" onClick={resetForm}>
                إلغاء
              </Button>
              <Button onClick={handleSave}>
                {editingReport ? 'حفظ التغييرات' : 'إنشاء التقرير'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ScheduledReports;