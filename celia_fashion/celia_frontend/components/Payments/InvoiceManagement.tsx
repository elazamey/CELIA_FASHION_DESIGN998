/**
 * نظام الفواتير والائتمان - Invoice & Credit Management System
 * إدارة الفواتير وشروط الائتمان للعملاء الكبار
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, 
  Download, 
  Send, 
  Calendar, 
  DollarSign, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  User, 
  Building,
  CreditCard,
  TrendingUp,
  Plus,
  Edit,
  Eye,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  address?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  credit_limit: number;
  payment_terms: number; // days
  discount_percentage: number;
  is_active: boolean;
  total_orders: number;
  total_spent: number;
  outstanding_balance: number;
  last_order_date?: string;
  created_at: string;
}

interface Invoice {
  id: string;
  invoice_number: string;
  customer_id: string;
  customer: Customer;
  status: 'draft' | 'sent' | 'viewed' | 'paid' | 'overdue' | 'cancelled';
  issue_date: string;
  due_date: string;
  paid_date?: string;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  paid_amount: number;
  remaining_balance: number;
  currency: string;
  items: InvoiceItem[];
  notes?: string;
  terms?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  discount_percentage: number;
  line_total: number;
}

interface PaymentTerms {
  id: string;
  name: string;
  days: number;
  description: string;
  discount_percentage: number;
  is_active: boolean;
}

const SAMPLE_CUSTOMERS: Customer[] = [
  {
    id: 'cust_001',
    name: 'أحمد محمد العلي',
    email: 'ahmed.ali@company.com',
    phone: '+966501234567',
    company: 'شركة الأزياء المتقدمة',
    address: {
      street: 'شارع الملك فهد، حي العليا',
      city: 'الرياض',
      state: 'الرياض',
      zipCode: '12345',
      country: 'المملكة العربية السعودية'
    },
    credit_limit: 50000,
    payment_terms: 30,
    discount_percentage: 15,
    is_active: true,
    total_orders: 24,
    total_spent: 125000,
    outstanding_balance: 35000,
    last_order_date: '2025-10-15T10:30:00Z',
    created_at: '2024-01-15T00:00:00Z'
  },
  {
    id: 'cust_002',
    name: 'فاطمة أحمد النعيمي',
    email: 'fatima.naimi@enterprise.com',
    phone: '+971501234567',
    company: 'مؤسسة الأزياء الإماراتية',
    address: {
      street: 'شارع الشيخ زايد',
      city: 'دبي',
      state: 'دبي',
      zipCode: '54321',
      country: 'الإمارات العربية المتحدة'
    },
    credit_limit: 75000,
    payment_terms: 45,
    discount_percentage: 20,
    is_active: true,
    total_orders: 18,
    total_spent: 98000,
    outstanding_balance: 22000,
    last_order_date: '2025-10-28T14:20:00Z',
    created_at: '2024-03-20T00:00:00Z'
  }
];

const SAMPLE_INVOICES: Invoice[] = [
  {
    id: 'inv_001',
    invoice_number: 'INV-2025-001',
    customer_id: 'cust_001',
    customer: SAMPLE_CUSTOMERS[0],
    status: 'sent',
    issue_date: '2025-10-01T00:00:00Z',
    due_date: '2025-10-31T00:00:00Z',
    subtotal: 25000,
    tax_amount: 3750,
    discount_amount: 4312.50,
    total_amount: 24437.50,
    paid_amount: 0,
    remaining_balance: 24437.50,
    currency: 'SAR',
    items: [
      {
        id: 'item_001',
        description: 'فساتين سهرة فاخرة - مجموعةwinter 2025',
        quantity: 50,
        unit_price: 500,
        discount_percentage: 15,
        line_total: 21250
      }
    ],
    notes: 'شكراً لتعاملكم معنا',
    terms: 'الدفع خلال 30 يوم من تاريخ الفاتورة',
    created_by: 'admin',
    created_at: '2025-10-01T09:00:00Z',
    updated_at: '2025-10-01T09:00:00Z'
  },
  {
    id: 'inv_002',
    invoice_number: 'INV-2025-002',
    customer_id: 'cust_002',
    customer: SAMPLE_CUSTOMERS[1],
    status: 'paid',
    issue_date: '2025-09-15T00:00:00Z',
    due_date: '2025-10-30T00:00:00Z',
    paid_date: '2025-10-25T00:00:00Z',
    subtotal: 18000,
    tax_amount: 2700,
    discount_amount: 4140,
    total_amount: 16560,
    paid_amount: 16560,
    remaining_balance: 0,
    currency: 'AED',
    items: [
      {
        id: 'item_002',
        description: 'بدلات رجالية كلاسيكية',
        quantity: 30,
        unit_price: 600,
        discount_percentage: 20,
        line_total: 14400
      }
    ],
    terms: 'شروط الدفع: 45 يوم',
    created_by: 'admin',
    created_at: '2025-09-15T10:30:00Z',
    updated_at: '2025-10-25T15:45:00Z'
  }
];

const PAYMENT_TERMS_OPTIONS: PaymentTerms[] = [
  { id: 'net15', name: 'Net 15', days: 15, description: 'الدفع خلال 15 يوم', discount_percentage: 2, is_active: true },
  { id: 'net30', name: 'Net 30', days: 30, description: 'الدفع خلال 30 يوم', discount_percentage: 0, is_active: true },
  { id: 'net45', name: 'Net 45', days: 45, description: 'الدفع خلال 45 يوم', discount_percentage: 0, is_active: true },
  { id: 'net60', name: 'Net 60', days: 60, description: 'الدفع خلال 60 يوم', discount_percentage: 0, is_active: true },
  { id: '2_10_net30', name: '2/10 Net 30', days: 30, description: 'خصم 2% خلال 10 أيام، أو خلال 30 يوم', discount_percentage: 2, is_active: true }
];

export default function InvoiceManagement() {
  const [invoices, setInvoices] = useState<Invoice[]>(SAMPLE_INVOICES);
  const [customers, setCustomers] = useState<Customer[]>(SAMPLE_CUSTOMERS);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isCustomerDialogOpen, setIsCustomerDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('invoices');

  const getStatusColor = (status: string) => {
    const statusColors = {
      draft: 'bg-gray-100 text-gray-800',
      sent: 'bg-blue-100 text-blue-800',
      viewed: 'bg-yellow-100 text-yellow-800',
      paid: 'bg-green-100 text-green-800',
      overdue: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-800'
    };
    return statusColors[status as keyof typeof statusColors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status: string) => {
    const statusTexts = {
      draft: 'مسودة',
      sent: 'مرسلة',
      viewed: 'مطروحة',
      paid: 'مدفوعة',
      overdue: 'متأخرة',
      cancelled: 'ملغية'
    };
    return statusTexts[status as keyof typeof statusTexts] || status;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'overdue':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'sent':
      case 'viewed':
        return <Clock className="h-4 w-4 text-blue-500" />;
      default:
        return <FileText className="h-4 w-4 text-gray-500" />;
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    const symbols = { SAR: 'ر.س', AED: 'د.إ', USD: '$', EUR: '€', GBP: '£' };
    const symbol = symbols[currency as keyof typeof symbols] || currency;
    return `${symbol} ${amount.toFixed(2)}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const calculateDaysUntilDue = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleCreateInvoice = () => {
    setIsCreateDialogOpen(true);
  };

  const handleSendInvoice = async (invoiceId: string) => {
    try {
      const response = await fetch(`/api/invoices/${invoiceId}/send`, {
        method: 'POST'
      });
      
      if (response.ok) {
        setInvoices(invoices.map(inv => 
          inv.id === invoiceId 
            ? { ...inv, status: 'sent' as const }
            : inv
        ));
        alert('تم إرسال الفاتورة بنجاح');
      }
    } catch (error) {
      console.error('Error sending invoice:', error);
      alert('فشل في إرسال الفاتورة');
    }
  };

  const handleDownloadInvoice = (invoice: Invoice) => {
    // Generate PDF invoice
    const invoiceData = {
      invoice_number: invoice.invoice_number,
      customer: invoice.customer,
      items: invoice.items,
      totals: {
        subtotal: invoice.subtotal,
        tax: invoice.tax_amount,
        discount: invoice.discount_amount,
        total: invoice.total_amount
      },
      dates: {
        issue: invoice.issue_date,
        due: invoice.due_date
      }
    };
    
    // In a real app, this would generate and download a PDF
    console.log('Generating PDF for invoice:', invoiceData);
    alert(`جاري إنشاء PDF للفاتورة ${invoice.invoice_number}`);
  };

  const totalOutstanding = invoices
    .filter(inv => inv.status !== 'paid' && inv.status !== 'cancelled')
    .reduce((sum, inv) => sum + inv.remaining_balance, 0);

  const overdueInvoices = invoices.filter(inv => {
    return inv.status !== 'paid' && inv.status !== 'cancelled' && calculateDaysUntilDue(inv.due_date) < 0;
  });

  return (
    <div className="w-full max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <FileText className="h-8 w-8 text-blue-600" />
            إدارة الفواتير والائتمان
          </h1>
          <p className="text-gray-600 mt-2">
            إدارة الفواتير وشروط الائتمان للعملاء الكبار
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleCreateInvoice}>
                <Plus className="h-4 w-4 mr-2" />
                إنشاء فاتورة
              </Button>
            </DialogTrigger>
          </Dialog>
          <Dialog open={isCustomerDialogOpen} onOpenChange={setIsCustomerDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <User className="h-4 w-4 mr-2" />
                إضافة عميل
              </Button>
            </DialogTrigger>
          </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">إجمالي الفواتير</p>
                <p className="text-2xl font-bold">{invoices.length}</p>
              </div>
              <FileText className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">المبالغ المعلقة</p>
                <p className="text-2xl font-bold text-orange-600">
                  {formatCurrency(totalOutstanding, 'SAR')}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">فواتير متأخرة</p>
                <p className="text-2xl font-bold text-red-600">{overdueInvoices.length}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">إجمالي العملاء</p>
                <p className="text-2xl font-bold">{customers.length}</p>
              </div>
              <User className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="invoices">الفواتير</TabsTrigger>
          <TabsTrigger value="customers">العملاء</TabsTrigger>
          <TabsTrigger value="reports">التقارير</TabsTrigger>
        </TabsList>

        <TabsContent value="invoices" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>الفواتير</CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    تصدير
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>رقم الفاتورة</TableHead>
                    <TableHead>العميل</TableHead>
                    <TableHead>تاريخ الإصدار</TableHead>
                    <TableHead>تاريخ الاستحقاق</TableHead>
                    <TableHead>المبلغ</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell>
                        <div className="font-medium">{invoice.invoice_number}</div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{invoice.customer.name}</div>
                          <div className="text-sm text-gray-500">{invoice.customer.company}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{formatDate(invoice.issue_date)}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{formatDate(invoice.due_date)}</div>
                        {calculateDaysUntilDue(invoice.due_date) < 0 && (
                          <div className="text-xs text-red-600">
                            متأخرة {Math.abs(calculateDaysUntilDue(invoice.due_date))} يوم
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="font-semibold">
                          {formatCurrency(invoice.total_amount, invoice.currency)}
                        </div>
                        {invoice.remaining_balance > 0 && (
                          <div className="text-sm text-gray-500">
                            متبقي: {formatCurrency(invoice.remaining_balance, invoice.currency)}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(invoice.status)}
                          <Badge className={getStatusColor(invoice.status)}>
                            {getStatusText(invoice.status)}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedInvoice(invoice)}
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDownloadInvoice(invoice)}
                          >
                            <Download className="h-3 w-3" />
                          </Button>
                          {invoice.status === 'draft' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleSendInvoice(invoice.id)}
                            >
                              <Send className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="customers" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {customers.map((customer) => (
              <Card key={customer.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Building className="h-5 w-5" />
                        {customer.name}
                      </CardTitle>
                      {customer.company && (
                        <p className="text-sm text-gray-600">{customer.company}</p>
                      )}
                    </div>
                    <Badge className={customer.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}>
                      {customer.is_active ? 'نشط' : 'غير نشط'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <span>{customer.email}</span>
                    </div>
                    {customer.phone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <span>{customer.phone}</span>
                      </div>
                    )}
                    {customer.address && (
                      <div className="flex items-start gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                        <span>{customer.address.city}, {customer.address.country}</span>
                      </div>
                    )}
                  </div>
                  
                  <Separator />
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">حد الائتمان:</span>
                      <p className="font-semibold">{formatCurrency(customer.credit_limit, 'SAR')}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">شروط الدفع:</span>
                      <p className="font-semibold">{customer.payment_terms} يوم</p>
                    </div>
                    <div>
                      <span className="text-gray-600">الخصم:</span>
                      <p className="font-semibold">{customer.discount_percentage}%</p>
                    </div>
                    <div>
                      <span className="text-gray-600">الرصيد المعلق:</span>
                      <p className="font-semibold text-orange-600">
                        {formatCurrency(customer.outstanding_balance, 'SAR')}
                      </p>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex justify-between text-sm">
                    <div>
                      <span className="text-gray-600">إجمالي الطلبات:</span>
                      <p className="font-semibold">{customer.total_orders}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-gray-600">إجمالي الإنفاق:</span>
                      <p className="font-semibold">{formatCurrency(customer.total_spent, 'SAR')}</p>
                    </div>
                  </div>
                  
                  {customer.last_order_date && (
                    <div className="text-sm text-gray-600">
                      آخر طلب: {formatDate(customer.last_order_date)}
                    </div>
                  )}
                  
                  <div className="flex gap-2 pt-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      <Edit className="h-3 w-3 mr-1" />
                      تعديل
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      <FileText className="h-3 w-3 mr-1" />
                      فاتورة جديدة
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>تحليل الفواتير</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>فواتير مدفوعة</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div className="bg-green-500 h-2 rounded-full" style={{ width: '60%' }}></div>
                      </div>
                      <span className="text-sm font-medium">60%</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>فواتير معلقة</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '30%' }}></div>
                      </div>
                      <span className="text-sm font-medium">30%</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>فواتير متأخرة</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div className="bg-red-500 h-2 rounded-full" style={{ width: '10%' }}></div>
                      </div>
                      <span className="text-sm font-medium">10%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>أفضل العملاء</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {customers
                    .sort((a, b) => b.total_spent - a.total_spent)
                    .slice(0, 5)
                    .map((customer, index) => (
                      <div key={customer.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-bold text-blue-600">
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-medium text-sm">{customer.name}</p>
                            <p className="text-xs text-gray-500">{customer.company}</p>
                          </div>
                        </div>
                        <div className="text-sm font-semibold">
                          {formatCurrency(customer.total_spent, 'SAR')}
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Invoice Detail Modal */}
      {selectedInvoice && (
        <Dialog open={!!selectedInvoice} onOpenChange={() => setSelectedInvoice(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                الفاتورة {selectedInvoice.invoice_number}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Customer Info */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">معلومات العميل</h3>
                  <div className="space-y-1 text-sm">
                    <p><strong>الاسم:</strong> {selectedInvoice.customer.name}</p>
                    <p><strong>الشركة:</strong> {selectedInvoice.customer.company}</p>
                    <p><strong>البريد:</strong> {selectedInvoice.customer.email}</p>
                    {selectedInvoice.customer.phone && (
                      <p><strong>الهاتف:</strong> {selectedInvoice.customer.phone}</p>
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">تفاصيل الفاتورة</h3>
                  <div className="space-y-1 text-sm">
                    <p><strong>رقم الفاتورة:</strong> {selectedInvoice.invoice_number}</p>
                    <p><strong>تاريخ الإصدار:</strong> {formatDate(selectedInvoice.issue_date)}</p>
                    <p><strong>تاريخ الاستحقاق:</strong> {formatDate(selectedInvoice.due_date)}</p>
                    <p><strong>الحالة:</strong> 
                      <Badge className={`${getStatusColor(selectedInvoice.status)} ml-2`}>
                        {getStatusText(selectedInvoice.status)}
                      </Badge>
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Invoice Items */}
              <div>
                <h3 className="font-semibold mb-4">أصناف الفاتورة</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>الوصف</TableHead>
                      <TableHead className="text-center">الكمية</TableHead>
                      <TableHead className="text-right">سعر الوحدة</TableHead>
                      <TableHead className="text-center">الخصم</TableHead>
                      <TableHead className="text-right">المجموع</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedInvoice.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.description}</TableCell>
                        <TableCell className="text-center">{item.quantity}</TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(item.unit_price, selectedInvoice.currency)}
                        </TableCell>
                        <TableCell className="text-center">{item.discount_percentage}%</TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatCurrency(item.line_total, selectedInvoice.currency)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <Separator />

              {/* Invoice Totals */}
              <div className="flex justify-end">
                <div className="w-80 space-y-2">
                  <div className="flex justify-between">
                    <span>المجموع الفرعي:</span>
                    <span>{formatCurrency(selectedInvoice.subtotal, selectedInvoice.currency)}</span>
                  </div>
                  {selectedInvoice.discount_amount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>الخصم:</span>
                      <span>-{formatCurrency(selectedInvoice.discount_amount, selectedInvoice.currency)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>الضريبة:</span>
                    <span>{formatCurrency(selectedInvoice.tax_amount, selectedInvoice.currency)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>الإجمالي:</span>
                    <span>{formatCurrency(selectedInvoice.total_amount, selectedInvoice.currency)}</span>
                  </div>
                  {selectedInvoice.paid_amount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>المدفوع:</span>
                      <span>{formatCurrency(selectedInvoice.paid_amount, selectedInvoice.currency)}</span>
                    </div>
                  )}
                  {selectedInvoice.remaining_balance > 0 && (
                    <div className="flex justify-between text-red-600 font-semibold">
                      <span>المتبقي:</span>
                      <span>{formatCurrency(selectedInvoice.remaining_balance, selectedInvoice.currency)}</span>
                    </div>
                  )}
                </div>
              </div>

              {selectedInvoice.notes && (
                <>
                  <Separator />
                  <div>
                    <h3 className="font-semibold mb-2">ملاحظات</h3>
                    <p className="text-sm text-gray-600">{selectedInvoice.notes}</p>
                  </div>
                </>
              )}

              {selectedInvoice.terms && (
                <div>
                  <h3 className="font-semibold mb-2">الشروط والأحكام</h3>
                  <p className="text-sm text-gray-600">{selectedInvoice.terms}</p>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="outline" onClick={() => setSelectedInvoice(null)}>
                  إغلاق
                </Button>
                <Button onClick={() => handleDownloadInvoice(selectedInvoice)}>
                  <Download className="h-4 w-4 mr-2" />
                  تحميل PDF
                </Button>
                <Button onClick={() => handleSendInvoice(selectedInvoice.id)}>
                  <Send className="h-4 w-4 mr-2" />
                  إرسال
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}