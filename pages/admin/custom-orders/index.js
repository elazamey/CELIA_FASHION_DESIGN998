import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Edit, 
  Trash2,
  Package,
  DollarSign,
  Clock,
  Users,
  TrendingUp,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

// استيراد المكونات الجديدة
import { SpecificationBuilder } from '@/components/SpecBuilder';
import { DesignUploader, QuoteViewer, ProductionTimeline } from '@/components/CustomOrders';

// بيانات وهمية للاختبار
const mockOrders = [
  {
    id: 1,
    customer_name: 'أحمد محمد',
    customer_email: 'ahmed@example.com',
    status: 'in_production',
    total_cost: 11500,
    quantity: 150,
    created_at: '2024-01-15T10:30:00Z',
    specification: { material: 'قطن', color: 'أزرق' },
    production_progress: 60
  },
  {
    id: 2,
    customer_name: 'فاطمة علي',
    customer_email: 'fatima@example.com',
    status: 'quoted',
    total_cost: 8500,
    quantity: 100,
    created_at: '2024-01-16T14:20:00Z',
    specification: { material: 'حرير', color: 'أحمر' },
    production_progress: 0
  },
  {
    id: 3,
    customer_name: 'محمد سعد',
    customer_email: 'mohamed@example.com',
    status: 'completed',
    total_cost: 20000,
    quantity: 300,
    created_at: '2024-01-10T09:15:00Z',
    specification: { material: 'بوليستر', color: 'أخضر' },
    production_progress: 100
  }
];

const CustomOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('orders');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newOrderSpecification, setNewOrderSpecification] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState([]);

  useEffect(() => {
    // محاكاة جلب البيانات
    setTimeout(() => {
      setOrders(mockOrders);
      setFilteredOrders(mockOrders);
      setLoading(false);
    }, 1000);
  }, []);

  useEffect(() => {
    // فلترة الطلبات
    let filtered = orders;

    if (searchTerm) {
      filtered = filtered.filter(order => 
        order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customer_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.id.toString().includes(searchTerm)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(order => order.status === statusFilter);
    }

    setFilteredOrders(filtered);
  }, [orders, searchTerm, statusFilter]);

  const handleSpecificationChange = (specification) => {
    setNewOrderSpecification(specification);
  };

  const handleFilesChange = (files) => {
    setUploadedFiles(files);
  };

  const createNewOrder = () => {
    if (!newOrderSpecification) {
      alert('يرجى إكمال المواصفات أولاً');
      return;
    }

    // محاكاة إنشاء طلب جديد
    const newOrder = {
      id: Date.now(),
      customer_name: 'عميل جديد',
      customer_email: 'new@example.com',
      status: 'pending',
      total_cost: newOrderSpecification.estimatedPrice || 0,
      quantity: newOrderSpecification.quantity,
      created_at: new Date().toISOString(),
      specification: newOrderSpecification,
      production_progress: 0
    };

    setOrders([newOrder, ...orders]);
    setActiveTab('orders');
    setNewOrderSpecification(null);
    setUploadedFiles([]);
    
    alert('تم إنشاء طلب جديد بنجاح');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: 'EGP'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ar-EG');
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      quoted: 'bg-blue-100 text-blue-800',
      approved: 'bg-green-100 text-green-800',
      in_production: 'bg-purple-100 text-purple-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'في الانتظار',
      quoted: 'تم التسعير',
      approved: 'موافق عليه',
      in_production: 'قيد الإنتاج',
      completed: 'مكتمل',
      cancelled: 'ملغي'
    };
    return labels[status] || status;
  };

  // حساب الإحصائيات
  const statistics = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    inProduction: orders.filter(o => o.status === 'in_production').length,
    completed: orders.filter(o => o.status === 'completed').length,
    totalRevenue: orders.reduce((sum, o) => sum + o.total_cost, 0),
    averageOrderValue: orders.length > 0 ? orders.reduce((sum, o) => sum + o.total_cost, 0) / orders.length : 0
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">جاري تحميل الطلبات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* رأس الصفحة */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            إدارة الطلبات المخصصة
          </h1>
          <p className="text-gray-600">
            إدارة ومراقبة جميع طلبات المنتجات المخصصة
          </p>
        </div>
        <Button
          onClick={() => setActiveTab('create')}
          className="flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>طلب جديد</span>
        </Button>
      </div>

      {/* الإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">إجمالي الطلبات</p>
                <p className="text-2xl font-bold">{statistics.total}</p>
              </div>
              <Package className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">قيد الإنتاج</p>
                <p className="text-2xl font-bold text-purple-600">{statistics.inProduction}</p>
              </div>
              <Clock className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">مكتمل</p>
                <p className="text-2xl font-bold text-green-600">{statistics.completed}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">إجمالي الإيرادات</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(statistics.totalRevenue)}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* التبويبات الرئيسية */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="orders">الطلبات</TabsTrigger>
          <TabsTrigger value="create">طلب جديد</TabsTrigger>
          <TabsTrigger value="quotes">عروض الأسعار</TabsTrigger>
          <TabsTrigger value="production">الإنتاج</TabsTrigger>
        </TabsList>

        {/* تبويب الطلبات */}
        <TabsContent value="orders" className="space-y-6">
          {/* البحث والفلترة */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="البحث بالاسم أو البريد الإلكتروني أو رقم الطلب..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">جميع الحالات</option>
                    <option value="pending">في الانتظار</option>
                    <option value="quoted">تم التسعير</option>
                    <option value="approved">موافق عليه</option>
                    <option value="in_production">قيد الإنتاج</option>
                    <option value="completed">مكتمل</option>
                  </select>
                  <Button variant="outline">
                    <Filter className="h-4 w-4 mr-2" />
                    فلترة
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* قائمة الطلبات */}
          <div className="space-y-4">
            {filteredOrders.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد طلبات</h3>
                  <p className="text-gray-600">لم يتم العثور على أي طلبات تطابق معايير البحث</p>
                </CardContent>
              </Card>
            ) : (
              filteredOrders.map((order) => (
                <Card key={order.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div>
                          <h3 className="text-lg font-semibold">
                            طلب #{order.id} - {order.customer_name}
                          </h3>
                          <p className="text-gray-600">{order.customer_email}</p>
                        </div>
                        <Badge className={getStatusColor(order.status)}>
                          {getStatusLabel(order.status)}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-2" />
                          عرض
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4 mr-2" />
                          تعديل
                        </Button>
                        <Button variant="outline" size="sm">
                          <Download className="h-4 w-4 mr-2" />
                          تصدير
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">الكمية:</span>
                        <p className="font-medium">{order.quantity} قطعة</p>
                      </div>
                      <div>
                        <span className="text-gray-600">إجمالي التكلفة:</span>
                        <p className="font-medium text-green-600">
                          {formatCurrency(order.total_cost)}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-600">تاريخ الإنشاء:</span>
                        <p className="font-medium">{formatDate(order.created_at)}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">المادة:</span>
                        <p className="font-medium">{order.specification.material}</p>
                      </div>
                    </div>

                    {order.status === 'in_production' && (
                      <div className="mt-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-gray-600">تقدم الإنتاج</span>
                          <span className="text-sm font-medium">{order.production_progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all"
                            style={{ width: `${order.production_progress}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* تبويب إنشاء طلب جديد */}
        <TabsContent value="create" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* منشئ المواصفات */}
            <div>
              <h3 className="text-lg font-semibold mb-4">تحديد المواصفات</h3>
              <SpecificationBuilder
                onSpecificationChange={handleSpecificationChange}
                initialSpecification={newOrderSpecification}
              />
            </div>

            {/* رفع الملفات وعرض التقدير */}
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">رفع ملفات التصاميم</h3>
                <DesignUploader
                  onFilesChange={handleFilesChange}
                  uploadedFiles={uploadedFiles}
                  customProductId={null}
                />
              </div>

              {/* معلومات الطلب */}
              {newOrderSpecification && (
                <Card>
                  <CardHeader>
                    <CardTitle>معلومات الطلب</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span>المادة:</span>
                        <span className="font-medium">{newOrderSpecification.material}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>اللون:</span>
                        <span className="font-medium">{newOrderSpecification.color}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>الكمية:</span>
                        <span className="font-medium">{newOrderSpecification.quantity}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>المقاسات:</span>
                        <span className="font-medium">
                          {newOrderSpecification.sizes?.join(', ') || 'غير محدد'}
                        </span>
                      </div>
                      <hr />
                      <div className="flex justify-between text-lg font-bold">
                        <span>السعر المقدر:</span>
                        <span className="text-blue-600">
                          {formatCurrency(newOrderSpecification.estimatedPrice || 0)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Button
                onClick={createNewOrder}
                className="w-full"
                disabled={!newOrderSpecification}
              >
                <Plus className="h-4 w-4 mr-2" />
                إنشاء الطلب
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* تبويب عروض الأسعار */}
        <TabsContent value="quotes" className="space-y-6">
          <QuoteViewer
            quotes={[
              {
                id: 1,
                amount: 11500,
                currency: 'EGP',
                status: 'approved',
                createdAt: '2024-01-16T09:00:00Z',
                validUntil: '2024-01-25T23:59:59Z',
                breakdown: {
                  materialCost: 3000,
                  laborCost: 2500,
                  profitMargin: 2000,
                  taxAmount: 1500
                },
                notes: 'عرض سعر شامل يشمل جميع التكاليف'
              }
            ]}
            customerInfo={{ name: 'أحمد محمد', email: 'ahmed@example.com' }}
          />
        </TabsContent>

        {/* تبويب الإنتاج */}
        <TabsContent value="production" className="space-y-6">
          <ProductionTimeline
            productionData={{
              currentStep: 'cutting',
              estimatedCompletion: '2024-01-28T16:00:00Z',
              status: 'in_progress',
              steps: [
                { 
                  name: 'تصميم', 
                  status: 'completed', 
                  completedAt: '2024-01-16T12:00:00Z',
                  assignedTo: 'فريق التصميم'
                },
                { 
                  name: 'قطع القماش', 
                  status: 'completed', 
                  completedAt: '2024-01-18T10:00:00Z',
                  assignedTo: 'قسم القطع'
                },
                { 
                  name: 'التصميم والطباعة', 
                  status: 'in_progress', 
                  startedAt: '2024-01-20T08:00:00Z',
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
      </Tabs>
    </div>
  );
};

export default CustomOrdersPage;