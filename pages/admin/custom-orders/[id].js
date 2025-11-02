import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, 
  Calendar, 
  User, 
  Package, 
  DollarSign, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Download,
  Send,
  MessageSquare,
  FileText,
  Palette,
  Ruler
} from 'lucide-react';

// مكونات مساعدة
const StatusBadge = ({ status }) => {
  const statusConfig = {
    pending: { color: 'bg-yellow-100 text-yellow-800', label: 'في الانتظار' },
    quoted: { color: 'bg-blue-100 text-blue-800', label: 'تم التسعير' },
    approved: { color: 'bg-green-100 text-green-800', label: 'موافق عليه' },
    in_production: { color: 'bg-purple-100 text-purple-800', label: 'قيد الإنتاج' },
    completed: { color: 'bg-green-100 text-green-800', label: 'مكتمل' },
    cancelled: { color: 'bg-red-100 text-red-800', label: 'ملغي' }
  };

  const config = statusConfig[status] || statusConfig.pending;

  return (
    <Badge className={config.color}>
      {config.label}
    </Badge>
  );
};

const CustomOrderDetail = () => {
  const router = useRouter();
  const { id } = router.query;
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('details');

  // محاكاة جلب بيانات الطلب
  useEffect(() => {
    if (id) {
      fetchOrderDetails();
    }
  }, [id]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      
      // محاكاة API call - استبدل هذا بالاستدعاء الفعلي
      const mockOrder = {
        id: id,
        customer_name: 'أحمد محمد',
        customer_email: 'ahmed@example.com',
        customer_phone: '+201234567890',
        status: 'in_production',
        created_at: '2024-01-15T10:30:00Z',
        updated_at: '2024-01-20T14:22:00Z',
        
        specification: {
          material: {
            name: 'قطن',
            basePrice: 50,
            moq: 100
          },
          color: {
            name: 'أزرق',
            hex: '#3B82F6'
          },
          sizeType: 'clothing',
          sizes: ['M', 'L', 'XL'],
          quantity: 150,
          quality: 'premium',
          specialRequirements: 'زرافات مطبوعة وشعار مخصص'
        },
        
        pricing: {
          basePrice: 7500,
          materialCost: 3000,
          productionCost: 2500,
          complexityFee: 1000,
          totalCost: 11500,
          currency: 'EGP'
        },
        
        quotes: [
          {
            id: 1,
            amount: 11500,
            currency: 'EGP',
            validUntil: '2024-01-25T23:59:59Z',
            status: 'approved',
            createdAt: '2024-01-16T09:00:00Z'
          }
        ],
        
        production: {
          currentStep: 'cutting',
          estimatedCompletion: '2024-01-28T16:00:00Z',
          steps: [
            { name: 'تصميم', status: 'completed', completedAt: '2024-01-16T12:00:00Z' },
            { name: 'قطع القماش', status: 'completed', completedAt: '2024-01-18T10:00:00Z' },
            { name: 'التصميم والطباعة', status: 'in_progress', startedAt: '2024-01-20T08:00:00Z' },
            { name: 'الخياطة', status: 'pending' },
            { name: 'التشطيب', status: 'pending' },
            { name: 'التعبئة', status: 'pending' }
          ]
        },
        
        files: [
          {
            id: 1,
            name: 'التصميم الأساسي.png',
            type: 'image/png',
            size: 1024000,
            url: '/api/files/design-basic.png',
            uploadedAt: '2024-01-15T11:00:00Z'
          },
          {
            id: 2,
            name: 'مخطط المقاسات.pdf',
            type: 'application/pdf',
            size: 512000,
            url: '/api/files/size-chart.pdf',
            uploadedAt: '2024-01-16T09:30:00Z'
          }
        ],
        
        notes: [
          {
            id: 1,
            author: 'فريق الإنتاج',
            content: 'تم استلام المواد الخام وجاهزة للبدء في عملية القطع',
            createdAt: '2024-01-18T14:30:00Z'
          },
          {
            id: 2,
            author: 'إدارة الجودة',
            content: 'تم فحص التصميم والموافقة على البدء في الطباعة',
            createdAt: '2024-01-20T11:15:00Z'
          }
        ]
      };
      
      setTimeout(() => {
        setOrder(mockOrder);
        setLoading(false);
      }, 1000);
      
    } catch (error) {
      console.error('خطأ في جلب تفاصيل الطلب:', error);
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: 'EGP'
    }).format(amount);
  };

  const getStepIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'in_progress': return <Clock className="h-4 w-4 text-blue-600" />;
      case 'pending': return <AlertCircle className="h-4 w-4 text-gray-400" />;
      default: return <AlertCircle className="h-4 w-4 text-gray-400" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">جاري تحميل تفاصيل الطلب...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">الطلب غير موجود</h2>
          <p className="text-gray-600">لم يتم العثور على الطلب المطلوب</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* رأس الصفحة */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>العودة</span>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              طلب منتج مخصص #{order.id}
            </h1>
            <p className="text-gray-600">
              تم الإنشاء في {formatDate(order.created_at)}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <StatusBadge status={order.status} />
          <Button className="flex items-center space-x-2">
            <MessageSquare className="h-4 w-4" />
            <span>إرسال رسالة</span>
          </Button>
        </div>
      </div>

      {/* معلومات العميل الأساسية */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <User className="h-5 w-5 text-gray-500" />
              <div>
                <p className="text-sm text-gray-600">العميل</p>
                <p className="font-semibold">{order.customer_name}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Package className="h-5 w-5 text-gray-500" />
              <div>
                <p className="text-sm text-gray-600">الكمية</p>
                <p className="font-semibold">{order.specification.quantity} قطعة</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <DollarSign className="h-5 w-5 text-gray-500" />
              <div>
                <p className="text-sm text-gray-600">إجمالي التكلفة</p>
                <p className="font-semibold">{formatCurrency(order.pricing.totalCost)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Calendar className="h-5 w-5 text-gray-500" />
              <div>
                <p className="text-sm text-gray-600">آخر تحديث</p>
                <p className="font-semibold">{formatDate(order.updated_at)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* تبويبات التفاصيل */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="details">التفاصيل</TabsTrigger>
          <TabsTrigger value="specification">المواصفات</TabsTrigger>
          <TabsTrigger value="quotes">عروض الأسعار</TabsTrigger>
          <TabsTrigger value="production">الإنتاج</TabsTrigger>
          <TabsTrigger value="files">الملفات</TabsTrigger>
        </TabsList>

        {/* تفاصيل الطلب */}
        <TabsContent value="details" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>معلومات العميل</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">الاسم</label>
                  <p className="text-base">{order.customer_name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">البريد الإلكتروني</label>
                  <p className="text-base">{order.customer_email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">رقم الهاتف</label>
                  <p className="text-base">{order.customer_phone}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>ملاحظات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.notes.map((note) => (
                  <div key={note.id} className="border-l-4 border-blue-500 pl-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{note.author}</span>
                      <span className="text-sm text-gray-500">
                        {formatDate(note.createdAt)}
                      </span>
                    </div>
                    <p className="text-gray-700">{note.content}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* المواصفات */}
        <TabsContent value="specification" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Package className="h-5 w-5" />
                <span>المواصفات</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* المادة */}
              <div>
                <label className="text-sm font-medium text-gray-600 flex items-center space-x-2 mb-2">
                  <Package className="h-4 w-4" />
                  <span>المادة</span>
                </label>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="font-medium">{order.specification.material.name}</p>
                  <p className="text-sm text-gray-600">
                    السعر الأساسي: {formatCurrency(order.specification.material.basePrice)}
                  </p>
                </div>
              </div>

              {/* اللون */}
              <div>
                <label className="text-sm font-medium text-gray-600 flex items-center space-x-2 mb-2">
                  <Palette className="h-4 w-4" />
                  <span>اللون</span>
                </label>
                <div className="flex items-center space-x-3">
                  <div
                    className="w-8 h-8 rounded-full border"
                    style={{ backgroundColor: order.specification.color.hex }}
                  />
                  <span className="font-medium">{order.specification.color.name}</span>
                </div>
              </div>

              {/* المقاسات */}
              <div>
                <label className="text-sm font-medium text-gray-600 flex items-center space-x-2 mb-2">
                  <Ruler className="h-4 w-4" />
                  <span>المقاسات</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {order.specification.sizes.map((size) => (
                    <Badge key={size} variant="outline">{size}</Badge>
                  ))}
                </div>
              </div>

              {/* الجودة */}
              <div>
                <label className="text-sm font-medium text-gray-600">جودة المنتج</label>
                <p className="font-medium">{order.specification.quality}</p>
              </div>

              {/* المتطلبات الخاصة */}
              {order.specification.specialRequirements && (
                <div>
                  <label className="text-sm font-medium text-gray-600">متطلبات خاصة</label>
                  <p className="text-gray-700">{order.specification.specialRequirements}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* التسعير */}
          <Card>
            <CardHeader>
              <CardTitle>تفاصيل التسعير</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span>السعر الأساسي</span>
                <span>{formatCurrency(order.pricing.basePrice)}</span>
              </div>
              <div className="flex justify-between">
                <span>تكلفة المواد</span>
                <span>{formatCurrency(order.pricing.materialCost)}</span>
              </div>
              <div className="flex justify-between">
                <span>تكلفة الإنتاج</span>
                <span>{formatCurrency(order.pricing.productionCost)}</span>
              </div>
              <div className="flex justify-between">
                <span>رسوم التعقيد</span>
                <span>{formatCurrency(order.pricing.complexityFee)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>الإجمالي</span>
                <span className="text-blue-600">{formatCurrency(order.pricing.totalCost)}</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* عروض الأسعار */}
        <TabsContent value="quotes" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>عروض الأسعار</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.quotes.map((quote) => (
                  <div key={quote.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">عرض السعر #{quote.id}</h4>
                      <StatusBadge status={quote.status} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">المبلغ:</span>
                        <p className="font-semibold">{formatCurrency(quote.amount)}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">صالح حتى:</span>
                        <p>{formatDate(quote.validUntil)}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">تاريخ الإنشاء:</span>
                        <p>{formatDate(quote.createdAt)}</p>
                      </div>
                    </div>
                    <div className="flex space-x-2 mt-4">
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        تحميل PDF
                      </Button>
                      {quote.status === 'pending' && (
                        <Button size="sm">
                          <Send className="h-4 w-4 mr-2" />
                          إرسال للعميل
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* الإنتاج */}
        <TabsContent value="production" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>مراحل الإنتاج</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.production.steps.map((step, index) => (
                  <div key={index} className="flex items-center space-x-4 p-3 border rounded-lg">
                    {getStepIcon(step.status)}
                    <div className="flex-1">
                      <h4 className="font-medium">{step.name}</h4>
                      {step.completedAt && (
                        <p className="text-sm text-gray-600">
                          تم الإتمام: {formatDate(step.completedAt)}
                        </p>
                      )}
                      {step.startedAt && !step.completedAt && (
                        <p className="text-sm text-blue-600">
                          بدأ في: {formatDate(step.startedAt)}
                        </p>
                      )}
                    </div>
                    <StatusBadge status={step.status} />
                  </div>
                ))}
              </div>
              
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <Clock className="h-5 w-5 text-blue-600" />
                  <span className="font-medium">التوقيت المقدر للإكمال</span>
                </div>
                <p className="text-blue-800">{formatDate(order.production.estimatedCompletion)}</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* الملفات */}
        <TabsContent value="files" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>الملفات المرفوعة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {order.files.map((file) => (
                  <div key={file.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-5 w-5 text-gray-500" />
                      <div>
                        <p className="font-medium">{file.name}</p>
                        <p className="text-sm text-gray-600">
                          {(file.size / 1024 / 1024).toFixed(2)} MB • تم الرفع في {formatDate(file.uploadedAt)}
                        </p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      تحميل
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CustomOrderDetail;