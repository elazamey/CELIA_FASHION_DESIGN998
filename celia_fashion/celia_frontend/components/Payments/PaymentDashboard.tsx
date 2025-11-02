/**
 * واجهة المدفوعات المتعددة - Multi-Payment Gateway Interface
 * نظام دفع موحد مع دعم متعدد البوابات (Stripe, PayPal, STC Pay)
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  CreditCard, 
  Wallet, 
  Smartphone, 
  Building, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  DollarSign,
  Shield,
  RefreshCw,
  Settings,
  TrendingUp,
  Globe,
  Copy,
  ExternalLink
} from 'lucide-react';

interface PaymentMethod {
  id: string;
  type: 'card' | 'paypal' | 'stc_pay' | 'bank_transfer' | 'wallet';
  name: string;
  icon: React.ReactNode;
  is_available: boolean;
  fees: {
    percentage: number;
    fixed: number;
    currency: string;
  };
  supported_currencies: string[];
  features: string[];
  processing_time: string;
}

interface PaymentTransaction {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  payment_method: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'refunded';
  gateway_name: string;
  transaction_id: string;
  created_at: string;
  fees: number;
  net_amount: number;
}

interface PaymentAnalytics {
  total_transactions: number;
  successful_transactions: number;
  failed_transactions: number;
  total_volume: number;
  total_fees: number;
  success_rate: number;
  top_payment_methods: { method: string; count: number; percentage: number }[];
  daily_stats: { date: string; transactions: number; volume: number }[];
}

const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'stripe_card',
    type: 'card',
    name: 'البطاقات الائتمانية',
    icon: <CreditCard className="h-5 w-5" />,
    is_available: true,
    fees: { percentage: 2.9, fixed: 0.30, currency: 'USD' },
    supported_currencies: ['USD', 'SAR', 'EUR', 'GBP', 'AED'],
    features: ['Visa', 'Mastercard', 'American Express', 'أمان متقدم', 'حماية من الاحتيال'],
    processing_time: 'فوري'
  },
  {
    id: 'paypal',
    type: 'paypal',
    name: 'PayPal',
    icon: <Wallet className="h-5 w-5" />,
    is_available: true,
    fees: { percentage: 3.4, fixed: 0.30, currency: 'USD' },
    supported_currencies: ['USD', 'EUR', 'GBP', 'SAR', 'AED'],
    features: ['حساب PayPal', 'أمان عالي', 'حماية المشتري'],
    processing_time: 'فوري'
  },
  {
    id: 'stc_pay',
    type: 'stc_pay',
    name: 'STC Pay',
    icon: <Smartphone className="h-5 w-5" />,
    is_available: true,
    fees: { percentage: 2.5, fixed: 0, currency: 'SAR' },
    supported_currencies: ['SAR', 'AED'],
    features: ['محفظة رقمية سعودية', 'فوري', 'آمن'],
    processing_time: 'فوري'
  },
  {
    id: 'bank_transfer',
    type: 'bank_transfer',
    name: 'التحويل البنكي',
    icon: <Building className="h-5 w-5" />,
    is_available: true,
    fees: { percentage: 1.5, fixed: 5, currency: 'USD' },
    supported_currencies: ['USD', 'SAR', 'EUR', 'GBP', 'AED'],
    features: ['تحويل آمن', 'رسوم منخفضة', 'للعملاء الكبار'],
    processing_time: '1-3 أيام عمل'
  },
  {
    id: 'apple_pay',
    type: 'wallet',
    name: 'Apple Pay',
    icon: <Smartphone className="h-5 w-5" />,
    is_available: false,
    fees: { percentage: 2.9, fixed: 0.30, currency: 'USD' },
    supported_currencies: ['USD', 'EUR', 'GBP'],
    features: ['Touch ID', 'Face ID', 'آمن'],
    processing_time: 'فوري'
  }
];

const CURRENCIES = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: 'ر.س' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ' }
];

interface PaymentGatewayProps {
  amount: number;
  currency: string;
  onSuccess: (transactionId: string) => void;
  onError: (error: string) => void;
}

function PaymentGateway({ amount, currency, onSuccess, onError }: PaymentGatewayProps) {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentData, setPaymentData] = useState<any>({});

  const calculateFees = (method: PaymentMethod, amount: number) => {
    const percentageFee = (amount * method.fees.percentage) / 100;
    const fixedFee = method.fees.fixed;
    const totalFees = percentageFee + fixedFee;
    const netAmount = amount - totalFees;
    
    return {
      percentageFee,
      fixedFee,
      totalFees,
      netAmount
    };
  };

  const handlePayment = async () => {
    if (!selectedMethod) return;

    setIsProcessing(true);
    
    try {
      const response = await fetch('/api/payments/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payment_method: selectedMethod.type,
          amount: amount,
          currency: currency,
          payment_data: paymentData
        })
      });

      if (response.ok) {
        const result = await response.json();
        onSuccess(result.transaction_id);
      } else {
        throw new Error('فشل في معالجة الدفع');
      }
    } catch (error) {
      console.error('Payment error:', error);
      onError('فشل في معالجة الدفع');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!selectedMethod) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">اختر طريقة الدفع</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PAYMENT_METHODS.filter(method => method.is_available).map((method) => {
            const fees = calculateFees(method, amount);
            return (
              <Card 
                key={method.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSelectedMethod(method)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-blue-50 rounded-lg">
                      {method.icon}
                    </div>
                    <div>
                      <h4 className="font-semibold">{method.name}</h4>
                      <p className="text-sm text-gray-500">{method.processing_time}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>المبلغ:</span>
                      <span>{method.fees.currency} {amount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>الرسوم:</span>
                      <span>{method.fees.currency} {fees.totalFees.toFixed(2)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-semibold">
                      <span>الصافي:</span>
                      <span>{method.fees.currency} {fees.netAmount.toFixed(2)}</span>
                    </div>
                  </div>
                  
                  <div className="mt-3">
                    <div className="flex flex-wrap gap-1">
                      {method.features.slice(0, 2).map((feature, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">تفاصيل الدفع</h3>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setSelectedMethod(null)}
        >
          تغيير الطريقة
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-50 rounded-lg">
              {selectedMethod.icon}
            </div>
            <div>
              <h4 className="font-semibold">{selectedMethod.name}</h4>
              <p className="text-sm text-gray-500">{selectedMethod.processing_time}</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <span>المبلغ:</span>
              <span className="font-semibold">{currency} {amount.toFixed(2)}</span>
            </div>
            
            {(() => {
              const fees = calculateFees(selectedMethod, amount);
              return (
                <>
                  <div className="flex justify-between text-sm">
                    <span>رسوم النسبة ({selectedMethod.fees.percentage}%):</span>
                    <span>{currency} {fees.percentageFee.toFixed(2)}</span>
                  </div>
                  {selectedMethod.fees.fixed > 0 && (
                    <div className="flex justify-between text-sm">
                      <span>رسوم ثابتة:</span>
                      <span>{currency} {selectedMethod.fees.fixed.toFixed(2)}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between font-semibold text-lg">
                    <span>الصافي:</span>
                    <span className="text-green-600">{currency} {fees.netAmount.toFixed(2)}</span>
                  </div>
                </>
              );
            })()}
          </div>
        </CardContent>
      </Card>

      {/* Payment Form - This would be different for each payment method */}
      <Card>
        <CardContent className="p-4">
          <h4 className="font-semibold mb-4">معلومات البطاقة</h4>
          <div className="space-y-4">
            <div>
              <Label htmlFor="cardNumber">رقم البطاقة</Label>
              <Input
                id="cardNumber"
                placeholder="1234 5678 9012 3456"
                value={paymentData.cardNumber || ''}
                onChange={(e) => setPaymentData({...paymentData, cardNumber: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="expiry">تاريخ الانتهاء</Label>
                <Input
                  id="expiry"
                  placeholder="MM/YY"
                  value={paymentData.expiry || ''}
                  onChange={(e) => setPaymentData({...paymentData, expiry: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="cvv">CVV</Label>
                <Input
                  id="cvv"
                  placeholder="123"
                  value={paymentData.cvv || ''}
                  onChange={(e) => setPaymentData({...paymentData, cvv: e.target.value})}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="name">اسم حامل البطاقة</Label>
              <Input
                id="name"
                placeholder="الاسم كما يظهر على البطاقة"
                value={paymentData.name || ''}
                onChange={(e) => setPaymentData({...paymentData, name: e.target.value})}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>
          معلوماتك محمية بتشفير SSL 256-bit. لا نقوم بحفظ بيانات بطاقتك الائتمانية.
        </AlertDescription>
      </Alert>

      <Button
        onClick={handlePayment}
        disabled={isProcessing}
        className="w-full h-12 text-lg"
      >
        {isProcessing ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
            جاري المعالجة...
          </>
        ) : (
          <>
            <CheckCircle className="h-5 w-5 mr-2" />
            دفع {currency} {amount.toFixed(2)}
          </>
        )}
      </Button>
    </div>
  );
}

interface PaymentDashboardProps {
  userId?: string;
}

export default function PaymentDashboard({ userId }: PaymentDashboardProps) {
  const [analytics, setAnalytics] = useState<PaymentAnalytics | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<PaymentTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('methods');
  const [testAmount, setTestAmount] = useState(100);
  const [testCurrency, setTestCurrency] = useState('USD');

  useEffect(() => {
    loadAnalytics();
    loadRecentTransactions();
  }, [userId]);

  const loadAnalytics = async () => {
    try {
      const response = await fetch('/api/payments/analytics');
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
      } else {
        // Mock analytics data
        setAnalytics({
          total_transactions: 1250,
          successful_transactions: 1187,
          failed_transactions: 63,
          total_volume: 125000,
          total_fees: 3750,
          success_rate: 94.96,
          top_payment_methods: [
            { method: 'بطاقات الائتمان', count: 567, percentage: 45.4 },
            { method: 'PayPal', count: 412, percentage: 33.0 },
            { method: 'STC Pay', count: 208, percentage: 16.6 },
            { method: 'تحويل بنكي', count: 63, percentage: 5.0 }
          ],
          daily_stats: Array.from({ length: 30 }, (_, i) => ({
            date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            transactions: Math.floor(Math.random() * 50) + 10,
            volume: Math.floor(Math.random() * 5000) + 1000
          }))
        });
      }
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadRecentTransactions = async () => {
    try {
      const response = await fetch('/api/payments/user/history?limit=10');
      if (response.ok) {
        const data = await response.json();
        setRecentTransactions(data.transactions || []);
      } else {
        // Mock transactions
        setRecentTransactions([
          {
            id: 'txn_001',
            order_id: 'ORD_2025_001',
            amount: 299.99,
            currency: 'SAR',
            payment_method: 'card',
            status: 'completed',
            gateway_name: 'Stripe',
            transaction_id: 'ch_3M4N5O6P7Q8R',
            created_at: '2025-11-01T10:30:00Z',
            fees: 8.70,
            net_amount: 291.29
          },
          {
            id: 'txn_002',
            order_id: 'ORD_2025_002',
            amount: 150.00,
            currency: 'AED',
            payment_method: 'stc_pay',
            status: 'completed',
            gateway_name: 'STC Pay',
            transaction_id: 'stc_9X0Y1Z2A3B4C',
            created_at: '2025-11-01T14:15:00Z',
            fees: 3.75,
            net_amount: 146.25
          }
        ]);
      }
    } catch (error) {
      console.error('Error loading transactions:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusText = (status: string) => {
    const statusMap = {
      'completed': 'مكتمل',
      'failed': 'فشل',
      'pending': 'قيد الانتظار',
      'processing': 'قيد المعالجة',
      'cancelled': 'ملغي',
      'refunded': 'مسترد'
    };
    return statusMap[status as keyof typeof statusMap] || status;
  };

  const getMethodIcon = (method: string) => {
    const methodData = PAYMENT_METHODS.find(m => m.type === method);
    return methodData ? methodData.icon : <CreditCard className="h-4 w-4" />;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <DollarSign className="h-8 w-8 text-blue-600" />
            نظام المدفوعات
          </h1>
          <p className="text-gray-600 mt-2">
            إدارة المدفوعات والبوابات المالية
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => { loadAnalytics(); loadRecentTransactions(); }}>
            <RefreshCw className="h-4 w-4 mr-2" />
            تحديث
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            الإعدادات
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="methods">طرق الدفع</TabsTrigger>
          <TabsTrigger value="analytics">التحليلات</TabsTrigger>
          <TabsTrigger value="transactions">المعاملات</TabsTrigger>
          <TabsTrigger value="test">اختبار الدفع</TabsTrigger>
        </TabsList>

        <TabsContent value="methods" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {PAYMENT_METHODS.map((method) => (
              <Card key={method.id} className={method.is_available ? '' : 'opacity-50'}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-50 rounded-lg">
                        {method.icon}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{method.name}</CardTitle>
                        <p className="text-sm text-gray-500">{method.processing_time}</p>
                      </div>
                    </div>
                    <Badge className={method.is_available ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}>
                      {method.is_available ? 'متاح' : 'غير متاح'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>رسوم النسبة:</span>
                      <span>{method.fees.percentage}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>رسوم ثابتة:</span>
                      <span>{method.fees.currency} {method.fees.fixed}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>العملات المدعومة:</span>
                      <span>{method.supported_currencies.length} عملة</span>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-sm mb-2">المميزات:</h4>
                    <div className="flex flex-wrap gap-1">
                      {method.features.map((feature, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {analytics && (
            <>
              {/* Overview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">إجمالي المعاملات</p>
                        <p className="text-2xl font-bold">{analytics.total_transactions.toLocaleString()}</p>
                      </div>
                      <TrendingUp className="h-8 w-8 text-blue-500" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">معدل النجاح</p>
                        <p className="text-2xl font-bold text-green-600">{analytics.success_rate.toFixed(1)}%</p>
                      </div>
                      <CheckCircle className="h-8 w-8 text-green-500" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">إجمالي المبلغ</p>
                        <p className="text-2xl font-bold">$ {analytics.total_volume.toLocaleString()}</p>
                      </div>
                      <DollarSign className="h-8 w-8 text-green-500" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">إجمالي الرسوم</p>
                        <p className="text-2xl font-bold">$ {analytics.total_fees.toLocaleString()}</p>
                      </div>
                      <CreditCard className="h-8 w-8 text-purple-500" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Payment Methods Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle>توزيع طرق الدفع</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.top_payment_methods.map((method, index) => (
                      <div key={method.method} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-bold text-blue-600">
                            {index + 1}
                          </div>
                          <span className="font-medium">{method.method}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-gray-500">{method.count} معاملة</span>
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${method.percentage}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium">{method.percentage}%</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="transactions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>المعاملات الأخيرة</CardTitle>
            </CardHeader>
            <CardContent>
              {recentTransactions.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  لا توجد معاملات
                </div>
              ) : (
                <div className="space-y-4">
                  {recentTransactions.map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-gray-50 rounded-lg">
                          {getMethodIcon(transaction.payment_method)}
                        </div>
                        <div>
                          <p className="font-medium">{transaction.order_id}</p>
                          <p className="text-sm text-gray-500">
                            {transaction.gateway_name} • {new Date(transaction.created_at).toLocaleDateString('ar-SA')}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-semibold">{transaction.currency} {transaction.amount.toFixed(2)}</p>
                          <p className="text-sm text-gray-500">
                            صافي: {transaction.currency} {transaction.net_amount.toFixed(2)}
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {getStatusIcon(transaction.status)}
                          <span className="text-sm">{getStatusText(transaction.status)}</span>
                        </div>
                        
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => navigator.clipboard.writeText(transaction.transaction_id)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="test" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>اختبار نظام الدفع</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="testAmount">مبلغ الاختبار</Label>
                  <Input
                    id="testAmount"
                    type="number"
                    value={testAmount}
                    onChange={(e) => setTestAmount(parseFloat(e.target.value) || 100)}
                    min="1"
                  />
                </div>
                <div>
                  <Label htmlFor="testCurrency">العملة</Label>
                  <Select value={testCurrency} onValueChange={setTestCurrency}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((currency) => (
                        <SelectItem key={currency.code} value={currency.code}>
                          {currency.symbol} {currency.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <PaymentGateway
                amount={testAmount}
                currency={testCurrency}
                onSuccess={(transactionId) => {
                  alert(`تم الدفع بنجاح! معرف المعاملة: ${transactionId}`);
                  loadRecentTransactions();
                }}
                onError={(error) => {
                  alert(`فشل الدفع: ${error}`);
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}