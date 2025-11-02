/**
 * صفحة إدارة المدفوعات - Payment Management Admin Page
 * واجهة إدارية شاملة لإدارة المدفوعات والفواتير
 */

import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  DollarSign, 
  CreditCard, 
  FileText, 
  BarChart3, 
  Settings, 
  TrendingUp, 
  Users,
  AlertCircle,
  CheckCircle,
  Clock,
  Wallet,
  Smartphone
} from 'lucide-react';

// Import components
import { PaymentDashboard, InvoiceManagement } from '@/components/Payments';

export default function AdminPaymentsPage() {
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data for overview dashboard
  const paymentStats = {
    totalTransactions: 1250,
    totalRevenue: 125000,
    successRate: 94.5,
    pendingPayments: 23,
    averageTransaction: 100,
    totalFees: 3750,
    activeCustomers: 456,
    monthlyGrowth: 15.8
  };

  const recentTransactions = [
    {
      id: 'TXN001',
      customerName: 'أحمد محمد العلي',
      amount: 299.99,
      currency: 'SAR',
      method: 'card',
      status: 'completed',
      gateway: 'Stripe',
      date: '2025-11-01T10:30:00Z',
      fees: 8.70
    },
    {
      id: 'TXN002',
      customerName: 'فاطمة أحمد النعيمي',
      amount: 150.00,
      currency: 'AED',
      method: 'stc_pay',
      status: 'completed',
      gateway: 'STC Pay',
      date: '2025-11-01T14:15:00Z',
      fees: 3.75
    },
    {
      id: 'TXN003',
      customerName: 'سارة محمد القحطاني',
      amount: 450.00,
      currency: 'USD',
      method: 'paypal',
      status: 'pending',
      gateway: 'PayPal',
      date: '2025-11-01T16:45:00Z',
      fees: 15.30
    }
  ];

  const paymentMethods = [
    { name: 'البطاقات الائتمانية', percentage: 45.4, count: 567, icon: CreditCard, color: 'text-blue-500' },
    { name: 'PayPal', percentage: 33.0, count: 412, icon: Wallet, color: 'text-blue-600' },
    { name: 'STC Pay', percentage: 16.6, count: 208, icon: Smartphone, color: 'text-green-500' },
    { name: 'تحويل بنكي', percentage: 5.0, count: 63, icon: FileText, color: 'text-purple-500' }
  ];

  const topCustomers = [
    { name: 'شركة الأزياء المتقدمة', spent: 125000, orders: 24, avatar: '🏢' },
    { name: 'مؤسسة الأزياء الإماراتية', spent: 98000, orders: 18, avatar: '🏬' },
    { name: 'محلات أناقة الخليج', spent: 75000, orders: 15, avatar: '🏪' }
  ];

  const getStatusInfo = (status: string) => {
    const statusMap = {
      'completed': { label: 'مكتمل', color: 'bg-green-100 text-green-800', icon: CheckCircle },
      'pending': { label: 'قيد الانتظار', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      'failed': { label: 'فشل', color: 'bg-red-100 text-red-800', icon: AlertCircle },
      'processing': { label: 'قيد المعالجة', color: 'bg-blue-100 text-blue-800', icon: Clock }
    };
    return statusMap[status as keyof typeof statusMap] || { label: status, color: 'bg-gray-100 text-gray-800', icon: Clock };
  };

  const getMethodIcon = (method: string) => {
    const methodMap = {
      'card': CreditCard,
      'paypal': Wallet,
      'stc_pay': Smartphone,
      'bank_transfer': FileText
    };
    return methodMap[method as keyof typeof methodMap] || CreditCard;
  };

  const formatCurrency = (amount: number, currency: string) => {
    const symbols = { SAR: 'ر.س', AED: 'د.إ', USD: '$', EUR: '€', GBP: '£' };
    const symbol = symbols[currency as keyof typeof symbols] || currency;
    return `${symbol} ${amount.toFixed(2)}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <DollarSign className="h-8 w-8 text-blue-600" />
            إدارة المدفوعات والائتمان
          </h1>
          <p className="text-gray-600 mt-2">
            إدارة شاملة للمدفوعات والفواتير وشروط الائتمان
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <BarChart3 className="h-4 w-4 mr-2" />
            التقارير المالية
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            إعدادات الدفع
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
          <TabsTrigger value="payments">بوابات الدفع</TabsTrigger>
          <TabsTrigger value="invoices">الفواتير</TabsTrigger>
          <TabsTrigger value="customers">العملاء</TabsTrigger>
          <TabsTrigger value="analytics">التحليلات</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">إجمالي المعاملات</p>
                    <p className="text-2xl font-bold">{paymentStats.totalTransactions.toLocaleString()}</p>
                    <p className="text-xs text-green-600 flex items-center gap-1">
                      <TrendingUp className="h-3 w-3" />
                      +{paymentStats.monthlyGrowth}% هذا الشهر
                    </p>
                  </div>
                  <CreditCard className="h-8 w-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">إجمالي الإيرادات</p>
                    <p className="text-2xl font-bold">{formatCurrency(paymentStats.totalRevenue, 'USD')}</p>
                    <p className="text-xs text-gray-500">بعد خصم الرسوم</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">معدل النجاح</p>
                    <p className="text-2xl font-bold text-green-600">{paymentStats.successRate}%</p>
                    <p className="text-xs text-gray-500">من المعاملات</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">المدفوعات المعلقة</p>
                    <p className="text-2xl font-bold text-orange-600">{paymentStats.pendingPayments}</p>
                    <p className="text-xs text-gray-500">تحتاج متابعة</p>
                  </div>
                  <Clock className="h-8 w-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Transactions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  المعاملات الأخيرة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentTransactions.map((transaction) => {
                    const statusInfo = getStatusInfo(transaction.status);
                    const MethodIcon = getMethodIcon(transaction.method);
                    
                    return (
                      <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-gray-50 rounded-lg">
                            <MethodIcon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-medium">{transaction.customerName}</p>
                            <p className="text-sm text-gray-600">{transaction.gateway}</p>
                            <p className="text-xs text-gray-500">{formatDate(transaction.date)}</p>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <p className="font-semibold">{formatCurrency(transaction.amount, transaction.currency)}</p>
                          <div className="flex items-center gap-2">
                            <Badge className={`${statusInfo.color} text-xs`}>
                              {statusInfo.label}
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-500">
                            رسوم: {formatCurrency(transaction.fees, transaction.currency)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Payment Methods Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5" />
                  توزيع طرق الدفع
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {paymentMethods.map((method, index) => {
                    const MethodIcon = method.icon;
                    
                    return (
                      <div key={method.name} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <MethodIcon className={`h-5 w-5 ${method.color}`} />
                          <span className="font-medium">{method.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${method.percentage}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium">{method.percentage}%</span>
                          </div>
                          <span className="text-sm text-gray-500 w-16 text-right">
                            {method.count} معاملة
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Top Customers */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                أفضل العملاء
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {topCustomers.map((customer, index) => (
                  <div key={customer.name} className="p-4 border rounded-lg">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="text-2xl">{customer.avatar}</div>
                      <div>
                        <h4 className="font-semibold">{customer.name}</h4>
                        <p className="text-sm text-gray-600">{customer.orders} طلب</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-green-600">
                        {formatCurrency(customer.spent, 'SAR')}
                      </p>
                      <p className="text-sm text-gray-500">إجمالي الإنفاق</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>الإجراءات السريعة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Button 
                  className="h-20 flex-col gap-2"
                  onClick={() => setActiveTab('payments')}
                >
                  <CreditCard className="h-6 w-6" />
                  <span>بوابات الدفع</span>
                </Button>
                <Button 
                  className="h-20 flex-col gap-2"
                  onClick={() => setActiveTab('invoices')}
                >
                  <FileText className="h-6 w-6" />
                  <span>إدارة الفواتير</span>
                </Button>
                <Button 
                  className="h-20 flex-col gap-2"
                  onClick={() => setActiveTab('customers')}
                >
                  <Users className="h-6 w-6" />
                  <span>العملاء</span>
                </Button>
                <Button className="h-20 flex-col gap-2">
                  <BarChart3 className="h-6 w-6" />
                  <span>التقارير</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <PaymentDashboard />
        </TabsContent>

        <TabsContent value="invoices">
          <InvoiceManagement />
        </TabsContent>

        <TabsContent value="customers" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>إدارة العملاء والائتمان</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-gray-500">
                <Users className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-semibold mb-2">قريباً</h3>
                <p>سيتم إضافة إدارة شاملة للعملاء والائتمان قريباً</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>تحليلات المدفوعات المتقدمة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-gray-500">
                <BarChart3 className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-semibold mb-2">قريباً</h3>
                <p>سيتم إضافة تحليلات متقدمة للمدفوعات قريباً</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}