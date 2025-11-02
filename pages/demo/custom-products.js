import React, { useState } from 'react';
import { 
  SpecificationBuilder, 
  DesignUploader, 
  QuoteViewer, 
  ProductionTimeline 
} from '@/components';
import { Card, Button, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui';
import { Plus, Eye, Edit } from 'lucide-react';

// صفحة تجريبية لاستخدام جميع المكونات معاً
const CustomProductDemo = () => {
  const [specification, setSpecification] = useState(null);
  const [files, setFiles] = useState([]);
  const [activeDemoTab, setActiveDemoTab] = useState('builder');

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          عرض توضيحي - نظام المنتجات المخصصة
        </h1>
        <p className="text-gray-600">
          تجربة جميع مكونات النظام التفاعلية
        </p>
      </div>

      <Tabs value={activeDemoTab} onValueChange={setActiveDemoTab}>
        <TabsList className="grid w-full grid-cols-5 mb-8">
          <TabsTrigger value="builder">منشئ المواصفات</TabsTrigger>
          <TabsTrigger value="uploader">رفع الملفات</TabsTrigger>
          <TabsTrigger value="quotes">عروض الأسعار</TabsTrigger>
          <TabsTrigger value="production">جدول الإنتاج</TabsTrigger>
          <TabsTrigger value="integrated">التكامل الشامل</TabsTrigger>
        </TabsList>

        <TabsContent value="builder" className="space-y-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-semibold mb-2">SpecificationBuilder</h2>
            <p className="text-gray-600">منشئ المواصفات التفاعلي مع معاينة مباشرة</p>
          </div>
          <SpecificationBuilder
            onSpecificationChange={setSpecification}
            initialSpecification={specification}
          />
        </TabsContent>

        <TabsContent value="uploader" className="space-y-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-semibold mb-2">DesignUploader</h2>
            <p className="text-gray-600">نظام رفع الملفات مع معاينة وتتبع التقدم</p>
          </div>
          <DesignUploader
            onFilesChange={setFiles}
            initialFiles={files}
          />
        </TabsContent>

        <TabsContent value="quotes" className="space-y-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-semibold mb-2">QuoteViewer</h2>
            <p className="text-gray-600">عارض عروض الأسعار مع نظام الموافقة</p>
          </div>
          <QuoteViewer
            quotes={[
              {
                id: 1,
                amount: 11500,
                currency: 'EGP',
                status: 'pending',
                createdAt: new Date().toISOString(),
                validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                breakdown: {
                  materialCost: 3000,
                  laborCost: 2500,
                  overheadCost: 1000,
                  profitMargin: 2000,
                  taxAmount: 1500
                },
                notes: 'عرض شامل يشمل جميع التكاليف',
                manufacturer: {
                  name: 'شركة الإنتاج المتقدم',
                  email: 'info@advanced.com',
                  phone: '+201234567890'
                }
              }
            ]}
            customerInfo={{ name: 'عميل تجريبي', email: 'demo@example.com' }}
          />
        </TabsContent>

        <TabsContent value="production" className="space-y-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-semibold mb-2">ProductionTimeline</h2>
            <p className="text-gray-600">الجدول الزمني للإنتاج مع تتبع المراحل</p>
          </div>
          <ProductionTimeline
            productionData={{
              currentStep: 'printing',
              estimatedCompletion: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
              status: 'in_progress',
              steps: [
                { 
                  name: 'تصميم', 
                  status: 'completed', 
                  completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
                  assignedTo: 'فريق التصميم'
                },
                { 
                  name: 'قطع القماش', 
                  status: 'completed', 
                  completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                  assignedTo: 'قسم القطع'
                },
                { 
                  name: 'التصميم والطباعة', 
                  status: 'in_progress', 
                  startedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                  assignedTo: 'قسم الطباعة',
                  estimatedDuration: 8
                },
                { name: 'الخياطة', status: 'pending' },
                { name: 'التشطيب', status: 'pending' },
                { name: 'التعبئة', status: 'pending' }
              ]
            }}
          />
        </TabsContent>

        <TabsContent value="integrated" className="space-y-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-semibold mb-2">التكامل الشامل</h2>
            <p className="text-gray-600">جميع المكونات تعمل معاً في واجهة موحدة</p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">1. تحديد المواصفات</h3>
              <SpecificationBuilder
                onSpecificationChange={setSpecification}
                initialSpecification={specification}
              />
            </div>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">2. رفع التصاميم</h3>
                <DesignUploader
                  onFilesChange={setFiles}
                  initialFiles={files}
                />
              </div>
              
              {specification && (
                <Card>
                  <div className="p-4">
                    <h3 className="text-lg font-semibold mb-3">ملخص الطلب</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>المادة:</span>
                        <span className="font-medium">{specification.material || 'غير محدد'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>اللون:</span>
                        <span className="font-medium">{specification.color || 'غير محدد'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>الكمية:</span>
                        <span className="font-medium">{specification.quantity || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>السعر المقدر:</span>
                        <span className="font-medium text-green-600">
                          {(specification.estimatedPrice || 0).toLocaleString()} ج.م
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>عدد الملفات:</span>
                        <span className="font-medium">{files.length}</span>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2 mt-4">
                      <Button size="sm" className="flex-1">
                        <Eye className="h-4 w-4 mr-2" />
                        معاينة
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        <Edit className="h-4 w-4 mr-2" />
                        تعديل
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        <Plus className="h-4 w-4 mr-2" />
                        إرسال
                      </Button>
                    </div>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CustomProductDemo;