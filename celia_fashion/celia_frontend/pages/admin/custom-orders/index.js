"""
صفحة إدارة الطلبات المخصصة
تدير طلبات المنتجات المخصصة وعروض الأسعار ومراحل الإنتاج
"""

import React, { useState, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  Button, 
  Badge,
  Tabs,
  Table,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Input,
  Select,
  Textarea,
  Progress,
  Alert,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Separator,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '../components/ui';
import { 
  Plus, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Edit, 
  Trash2, 
  MessageSquare, 
  FileText, 
  Package, 
  Truck, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  Users,
  Factory,
  DollarSign,
  Calendar,
  MapPin,
  Phone,
  Mail,
  FileImage,
  Upload,
  BarChart3,
  Settings,
  MoreHorizontal,
  RefreshCw,
  Send,
  ThumbsUp,
  ThumbsDown,
  Play,
  Pause,
  Square,
  ArrowUpDown,
  ExternalLink,
  Share2,
  Star
} from 'lucide-react';

interface CustomOrder {
  id: number;
  product_name: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  requested_quantity: number;
  status: 'draft' | 'rfq_submitted' | 'quote_generated' | 'quote_accepted' | 'production' | 'quality_check' | 'shipped' | 'delivered' | 'cancelled';
  priority: 'low' | 'standard' | 'high' | 'urgent' | 'express';
  budget_range_min?: number;
  budget_range_max?: number;
  complexity_level: 'simple' | 'medium' | 'complex' | 'advanced';
  deadline?: string;
  rush_order: boolean;
  created_at: string;
  updated_at: string;
  manufacturer_id?: number;
  manufacturer_name?: string;
  estimated_production_time?: number;
  total_quotes: number;
  accepted_quotes: number;
  design_files: any[];
  specifications: any[];
}

interface Quote {
  id: number;
  quote_number: string;
  manufacturer_name: string;
  manufacturer_rating: number;
  unit_price: number;
  total_amount: number;
  currency: string;
  status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired';
  estimated_production_days: number;
  delivery_date: string;
  created_at: string;
  valid_until: string;
}

const CustomOrdersPage = () => {
  const [orders, setOrders] = useState<CustomOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<CustomOrder | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [showCreateOrder, setShowCreateOrder] = useState(false);
  const [stats, setStats] = useState({
    total_orders: 0,
    active_orders: 0,
    completed_orders: 0,
    pending_quotes: 0,
    total_revenue: 0,
    average_completion_time: 0
  });

  // تحميل البيانات
  useEffect(() => {
    fetchOrders();
    fetchStats();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/custom-products/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      }
    } catch (error) {
      console.error('خطأ في جلب الطلبات:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/custom-products/analytics/summary', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('خطأ في جلب الإحصائيات:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      draft: { label: 'مسودة', color: 'bg-gray-100 text-gray-800' },
      rfq_submitted: { label: 'تم تقديم RFQ', color: 'bg-blue-100 text-blue-800' },
      quote_generated: { label: 'تم إنشاء عرض سعر', color: 'bg-yellow-100 text-yellow-800' },
      quote_accepted: { label: 'تم قبول العرض', color: 'bg-green-100 text-green-800' },
      production: { label: 'قيد الإنتاج', color: 'bg-purple-100 text-purple-800' },
      quality_check: { label: 'فحص الجودة', color: 'bg-indigo-100 text-indigo-800' },
      shipped: { label: 'تم الشحن', color: 'bg-orange-100 text-orange-800' },
      delivered: { label: 'تم التسليم', color: 'bg-green-100 text-green-800' },
      cancelled: { label: 'ملغي', color: 'bg-red-100 text-red-800' }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.draft;
    return (
      <Badge className={config.color}>
        {config.label}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string, rush_order: boolean) => {
    const priorityConfig = {
      low: { label: 'منخفض', color: 'bg-gray-100 text-gray-800' },
      standard: { label: 'عادي', color: 'bg-blue-100 text-blue-800' },
      high: { label: 'عالي', color: 'bg-yellow-100 text-yellow-800' },
      urgent: { label: 'عاجل', color: 'bg-red-100 text-red-800' },
      express: { label: 'سريع جداً', color: 'bg-red-100 text-red-800' }
    };

    const config = priorityConfig[priority as keyof typeof priorityConfig] || priorityConfig.standard;
    
    return (
      <div className="flex items-center gap-2">
        <Badge className={config.color}>
          {config.label}
        </Badge>
        {rush_order && (
          <Badge className="bg-red-100 text-red-800">
            <AlertTriangle className="w-3 h-3 mr-1" />
            عاجل
          </Badge>
        )}
      </div>
    );
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         order.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         order.customer_email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || order.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleOrderAction = async (orderId: number, action: string, data?: any) => {
    try {
      const response = await fetch(`/api/custom-products/${orderId}/${action}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: data ? JSON.stringify(data) : undefined
      });

      if (response.ok) {
        await fetchOrders();
        await fetchStats();
      }
    } catch (error) {
      console.error('خطأ في تنفيذ الإجراء:', error);
    }
  };

  const getStatusProgress = (status: string) => {
    const progressSteps = {
      draft: 10,
      rfq_submitted: 25,
      quote_generated: 50,
      quote_accepted: 60,
      production: 80,
      quality_check: 90,
      shipped: 95,
      delivered: 100,
      cancelled: 0
    };

    return progressSteps[status as keyof typeof progressSteps] || 0;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="w-8 h-8 animate-spin" />
        <span className="mr-2">جارٍ التحميل...</span>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/admin">لوحة الإدارة</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>الطلبات المخصصة</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">الطلبات المخصصة</h1>
          <p className="text-gray-600 mt-2">إدارة طلبات المنتجات المخصصة وعروض الأسعار</p>
        </div>
        <div className="flex items-center gap-4">
          <Button onClick={() => setShowCreateOrder(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" />
            طلب جديد
          </Button>
          <Button variant="outline" onClick={fetchOrders}>
            <RefreshCw className="w-4 h-4 mr-2" />
            تحديث
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Package className="w-8 h-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">إجمالي الطلبات</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total_orders}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Clock className="w-8 h-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">الطلبات النشطة</p>
                <p className="text-2xl font-bold text-gray-900">{stats.active_orders}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">مكتملة</p>
                <p className="text-2xl font-bold text-gray-900">{stats.completed_orders}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <MessageSquare className="w-8 h-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">عروض معلقة</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pending_quotes}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <DollarSign className="w-8 h-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">إجمالي الإيرادات</p>
                <p className="text-2xl font-bold text-gray-900">${stats.total_revenue.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Calendar className="w-8 h-8 text-indigo-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">متوسط وقت الإنجاز</p>
                <p className="text-2xl font-bold text-gray-900">{stats.average_completion_time} يوم</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="البحث في الطلبات..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="فلترة بالحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="draft">مسودة</SelectItem>
                <SelectItem value="rfq_submitted">تم تقديم RFQ</SelectItem>
                <SelectItem value="quote_generated">تم إنشاء عرض سعر</SelectItem>
                <SelectItem value="quote_accepted">تم قبول العرض</SelectItem>
                <SelectItem value="production">قيد الإنتاج</SelectItem>
                <SelectItem value="quality_check">فحص الجودة</SelectItem>
                <SelectItem value="shipped">تم الشحن</SelectItem>
                <SelectItem value="delivered">تم التسليم</SelectItem>
                <SelectItem value="cancelled">ملغي</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="فلترة بالأولوية" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الأولويات</SelectItem>
                <SelectItem value="low">منخفض</SelectItem>
                <SelectItem value="standard">عادي</SelectItem>
                <SelectItem value="high">عالي</SelectItem>
                <SelectItem value="urgent">عاجل</SelectItem>
                <SelectItem value="express">سريع جداً</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              تصدير
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الطلبات المخصصة</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <thead>
                <tr>
                  <th className="text-right">المنتج</th>
                  <th className="text-right">العميل</th>
                  <th className="text-right">الكمية</th>
                  <th className="text-right">الحالة</th>
                  <th className="text-right">الأولوية</th>
                  <th className="text-right">المصنّع</th>
                  <th className="text-right">التقدم</th>
                  <th className="text-right">تاريخ الإنشاء</th>
                  <th className="text-right">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td>
                      <div className="font-medium">{order.product_name}</div>
                      <div className="text-sm text-gray-500">
                        {order.complexity_level === 'simple' && 'بسيط'}
                        {order.complexity_level === 'medium' && 'متوسط'}
                        {order.complexity_level === 'complex' && 'معقد'}
                        {order.complexity_level === 'advanced' && 'متقدم'}
                      </div>
                    </td>
                    <td>
                      <div>
                        <div className="font-medium">{order.customer_name}</div>
                        <div className="text-sm text-gray-500">{order.customer_email}</div>
                        <div className="text-sm text-gray-500">{order.customer_phone}</div>
                      </div>
                    </td>
                    <td>
                      <div className="font-medium">{order.requested_quantity.toLocaleString()}</div>
                      {order.budget_range_min && order.budget_range_max && (
                        <div className="text-sm text-gray-500">
                          ${order.budget_range_min} - ${order.budget_range_max}
                        </div>
                      )}
                    </td>
                    <td>{getStatusBadge(order.status)}</td>
                    <td>{getPriorityBadge(order.priority, order.rush_order)}</td>
                    <td>
                      {order.manufacturer_name ? (
                        <div>
                          <div className="font-medium">{order.manufacturer_name}</div>
                          {order.estimated_production_time && (
                            <div className="text-sm text-gray-500">
                              {order.estimated_production_time} يوم
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400">لم يتم التعيين</span>
                      )}
                    </td>
                    <td>
                      <div className="w-full">
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span>{getStatusProgress(order.status)}%</span>
                        </div>
                        <Progress value={getStatusProgress(order.status)} className="h-2" />
                      </div>
                    </td>
                    <td>
                      <div className="text-sm">
                        {new Date(order.created_at).toLocaleDateString('ar-SA')}
                      </div>
                    </td>
                    <td>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => {
                            setSelectedOrder(order);
                            setShowOrderDetails(true);
                          }}>
                            <Eye className="mr-2 h-4 w-4" />
                            عرض التفاصيل
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            // فتح محرر المواصفات
                          }}>
                            <FileText className="mr-2 h-4 w-4" />
                            تحرير المواصفات
                          </DropdownMenuItem>
                          {order.status === 'draft' && (
                            <DropdownMenuItem onClick={() => handleOrderAction(order.id, 'submit-rfq')}>
                              <Send className="mr-2 h-4 w-4" />
                              تقديم RFQ
                            </DropdownMenuItem>
                          )}
                          {order.status === 'quote_accepted' && (
                            <DropdownMenuItem onClick={() => handleOrderAction(order.id, 'start-production')}>
                              <Play className="mr-2 h-4 w-4" />
                              بدء الإنتاج
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem>
                            <MessageSquare className="mr-2 h-4 w-4" />
                            إرسال رسالة
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Share2 className="mr-2 h-4 w-4" />
                            مشاركة
                          </DropdownMenuItem>
                          <Separator />
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="mr-2 h-4 w-4" />
                            حذف
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>

          {filteredOrders.length === 0 && (
            <div className="text-center py-12">
              <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد طلبات مخصصة</h3>
              <p className="text-gray-500 mb-4">ابدأ بإنشاء طلب جديد أو عدّل الفلاتر للبحث</p>
              <Button onClick={() => setShowCreateOrder(true)}>
                <Plus className="w-4 h-4 mr-2" />
                إنشاء طلب جديد
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Order Details Dialog */}
      {showOrderDetails && selectedOrder && (
        <Dialog open={showOrderDetails} onOpenChange={setShowOrderDetails}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>تفاصيل الطلب المخصص</DialogTitle>
            </DialogHeader>
            
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
                <TabsTrigger value="specifications">المواصفات</TabsTrigger>
                <TabsTrigger value="quotes">عروض الأسعار</TabsTrigger>
                <TabsTrigger value="production">الإنتاج</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold mb-3">معلومات المنتج</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">اسم المنتج:</span>
                        <span className="font-medium">{selectedOrder.product_name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">مستوى التعقيد:</span>
                        <span className="font-medium">{selectedOrder.complexity_level}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">الكمية المطلوبة:</span>
                        <span className="font-medium">{selectedOrder.requested_quantity.toLocaleString()}</span>
                      </div>
                      {selectedOrder.estimated_production_time && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">وقت الإنتاج المتوقع:</span>
                          <span className="font-medium">{selectedOrder.estimated_production_time} يوم</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold mb-3">معلومات العميل</h3>
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <Users className="w-4 h-4 mr-2 text-gray-400" />
                        <span>{selectedOrder.customer_name}</span>
                      </div>
                      <div className="flex items-center">
                        <Mail className="w-4 h-4 mr-2 text-gray-400" />
                        <span>{selectedOrder.customer_email}</span>
                      </div>
                      <div className="flex items-center">
                        <Phone className="w-4 h-4 mr-2 text-gray-400" />
                        <span>{selectedOrder.customer_phone}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">تقدم الإنتاج</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">التقدم الإجمالي</span>
                      <span className="text-sm font-medium">{getStatusProgress(selectedOrder.status)}%</span>
                    </div>
                    <Progress value={getStatusProgress(selectedOrder.status)} className="h-3" />
                  </div>
                </div>

                {selectedOrder.design_files && selectedOrder.design_files.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-3">ملفات التصميم</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {selectedOrder.design_files.map((file, index) => (
                        <div key={index} className="relative group">
                          <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                            <img 
                              src={file.url} 
                              alt={file.filename}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
                              <FileImage className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                          </div>
                          <p className="text-xs text-gray-600 mt-1 truncate">{file.filename}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="specifications" className="space-y-4">
                <div className="space-y-4">
                  {selectedOrder.specifications.map((spec, index) => (
                    <Card key={index}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">{spec.specification_name}</h4>
                            <p className="text-sm text-gray-600">{spec.specification_type}</p>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">{spec.value}</div>
                            {spec.unit && <div className="text-sm text-gray-500">{spec.unit}</div>}
                          </div>
                        </div>
                        {spec.description && (
                          <p className="text-sm text-gray-600 mt-2">{spec.description}</p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="quotes" className="space-y-4">
                <div className="text-center py-8 text-gray-500">
                  <MessageSquare className="w-12 h-12 mx-auto mb-4" />
                  <p>عروض الأسعار ستظهر هنا</p>
                </div>
              </TabsContent>
              
              <TabsContent value="production" className="space-y-4">
                <div className="text-center py-8 text-gray-500">
                  <Factory className="w-12 h-12 mx-auto mb-4" />
                  <p>مراحل الإنتاج ستظهر هنا</p>
                </div>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default CustomOrdersPage;