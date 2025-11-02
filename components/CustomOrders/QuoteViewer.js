import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  DollarSign, 
  Download, 
  Send, 
  Check, 
  X, 
  Calendar, 
  FileText,
  Clock,
  AlertCircle,
  MessageSquare
} from 'lucide-react';
import { toast } from 'sonner';

const QuoteViewer = ({ 
  quotes = [], 
  onQuoteAction,
  customerInfo = null,
  className = ""
}) => {
  const [selectedQuote, setSelectedQuote] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  // تنسيق العملة
  const formatCurrency = (amount, currency = 'EGP') => {
    return new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  // تنسيق التاريخ
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // لون حالة العرض
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // نص حالة العرض
  const getStatusLabel = (status) => {
    switch (status) {
      case 'pending': return 'في الانتظار';
      case 'approved': return 'موافق عليه';
      case 'rejected': return 'مرفوض';
      case 'expired': return 'منتهي الصلاحية';
      default: return 'غير محدد';
    }
  };

  // أيقونة الحالة
  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'approved': return <Check className="h-4 w-4" />;
      case 'rejected': return <X className="h-4 w-4" />;
      case 'expired': return <AlertCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  // التحقق من انتهاء الصلاحية
  const isExpired = (validUntil) => {
    return new Date(validUntil) < new Date();
  };

  // معالجة الموافقة على العرض
  const handleApprove = async (quote) => {
    setActionLoading(true);
    try {
      await onQuoteAction?.(quote.id, 'approve');
      toast.success('تم الموافقة على عرض السعر بنجاح');
    } catch (error) {
      toast.error('فشل في الموافقة على عرض السعر');
    } finally {
      setActionLoading(false);
    }
  };

  // معالجة رفض العرض
  const handleReject = async () => {
    if (!rejectReason.trim()) {
      toast.error('يرجى إدخال سبب الرفض');
      return;
    }

    setActionLoading(true);
    try {
      await onQuoteAction?.(selectedQuote.id, 'reject', { reason: rejectReason });
      toast.success('تم رفض عرض السعر');
      setSelectedQuote(null);
      setRejectReason('');
    } catch (error) {
      toast.error('فشل في رفض عرض السعر');
    } finally {
      setActionLoading(false);
    }
  };

  // تنسيق تفاصيل العرض
  const formatQuoteDetails = (quote) => {
    return {
      materialCost: quote.breakdown?.materialCost || 0,
      laborCost: quote.breakdown?.laborCost || 0,
      overheadCost: quote.breakdown?.overheadCost || 0,
      profitMargin: quote.breakdown?.profitMargin || 0,
      shippingCost: quote.breakdown?.shippingCost || 0,
      taxAmount: quote.breakdown?.taxAmount || 0,
      discounts: quote.breakdown?.discounts || 0
    };
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* عنوان القسم */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center space-x-2">
          <DollarSign className="h-5 w-5" />
          <span>عروض الأسعار</span>
          <Badge variant="outline">{quotes.length}</Badge>
        </h3>
      </div>

      {/* قائمة العروض */}
      <div className="space-y-4">
        {quotes.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد عروض أسعار</h3>
              <p className="text-gray-600">لم يتم إنشاء أي عروض أسعار بعد لهذا الطلب</p>
            </CardContent>
          </Card>
        ) : (
          quotes.map((quote) => {
            const details = formatQuoteDetails(quote);
            const expired = isExpired(quote.validUntil);
            
            return (
              <Card key={quote.id} className={`transition-all ${expired ? 'opacity-75' : ''}`}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center space-x-2">
                      <span>عرض سعر #{quote.id}</span>
                      {getStatusIcon(quote.status)}
                    </CardTitle>
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(quote.status)}>
                        {getStatusLabel(quote.status)}
                      </Badge>
                      {expired && (
                        <Badge className="bg-gray-100 text-gray-800">
                          منتهي الصلاحية
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div>
                      <p className="text-sm text-gray-600">إجمالي المبلغ</p>
                      <p className="text-2xl font-bold text-green-600">
                        {formatCurrency(quote.amount, quote.currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">صالح حتى</p>
                      <p className="font-medium">
                        {formatDate(quote.validUntil)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">تاريخ الإنشاء</p>
                      <p className="font-medium">
                        {formatDate(quote.createdAt)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">مدة الصلاحية</p>
                      <p className="font-medium">
                        {Math.ceil((new Date(quote.validUntil) - new Date(quote.createdAt)) / (1000 * 60 * 60 * 24))} يوم
                      </p>
                    </div>
                  </div>

                  {/* تفاصيل التكلفة */}
                  <Card className="mb-6">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">تفاصيل التكلفة</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="space-y-2 text-sm">
                        {details.materialCost > 0 && (
                          <div className="flex justify-between">
                            <span>تكلفة المواد</span>
                            <span>{formatCurrency(details.materialCost)}</span>
                          </div>
                        )}
                        {details.laborCost > 0 && (
                          <div className="flex justify-between">
                            <span>تكلفة العمالة</span>
                            <span>{formatCurrency(details.laborCost)}</span>
                          </div>
                        )}
                        {details.overheadCost > 0 && (
                          <div className="flex justify-between">
                            <span>التكاليف العامة</span>
                            <span>{formatCurrency(details.overheadCost)}</span>
                          </div>
                        )}
                        {details.shippingCost > 0 && (
                          <div className="flex justify-between">
                            <span>تكلفة الشحن</span>
                            <span>{formatCurrency(details.shippingCost)}</span>
                          </div>
                        )}
                        {details.taxAmount > 0 && (
                          <div className="flex justify-between">
                            <span>الضرائب</span>
                            <span>{formatCurrency(details.taxAmount)}</span>
                          </div>
                        )}
                        {details.discounts > 0 && (
                          <div className="flex justify-between text-green-600">
                            <span>الخصومات</span>
                            <span>-{formatCurrency(details.discounts)}</span>
                          </div>
                        )}
                        {details.profitMargin > 0 && (
                          <div className="flex justify-between">
                            <span>هامش الربح</span>
                            <span>{formatCurrency(details.profitMargin)}</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* ملاحظات إضافية */}
                  {quote.notes && (
                    <div className="mb-6">
                      <h4 className="font-medium mb-2">ملاحظات إضافية</h4>
                      <p className="text-gray-700 bg-gray-50 p-3 rounded">
                        {quote.notes}
                      </p>
                    </div>
                  )}

                  {/* شروط وأحكام */}
                  {quote.terms && quote.terms.length > 0 && (
                    <div className="mb-6">
                      <h4 className="font-medium mb-2">الشروط والأحكام</h4>
                      <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                        {quote.terms.map((term, index) => (
                          <li key={index}>{term}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* معلومات المصنع */}
                  {quote.manufacturer && (
                    <div className="mb-6">
                      <h4 className="font-medium mb-2">معلومات المصنع</h4>
                      <div className="bg-blue-50 p-3 rounded">
                        <p className="font-medium">{quote.manufacturer.name}</p>
                        <p className="text-sm text-gray-600">{quote.manufacturer.email}</p>
                        <p className="text-sm text-gray-600">{quote.manufacturer.phone}</p>
                      </div>
                    </div>
                  )}

                  {/* أزرار الإجراءات */}
                  <div className="flex flex-wrap gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center space-x-2"
                    >
                      <Download className="h-4 w-4" />
                      <span>تحميل PDF</span>
                    </Button>

                    {quote.status === 'pending' && !expired && (
                      <>
                        <Button
                          onClick={() => handleApprove(quote)}
                          disabled={actionLoading}
                          className="flex items-center space-x-2"
                        >
                          <Check className="h-4 w-4" />
                          <span>موافقة</span>
                        </Button>
                        
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="destructive"
                              disabled={actionLoading}
                              className="flex items-center space-x-2"
                              onClick={() => setSelectedQuote(quote)}
                            >
                              <X className="h-4 w-4" />
                              <span>رفض</span>
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>رفض عرض السعر</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label htmlFor="reject-reason">
                                  سبب الرفض (إجباري)
                                </Label>
                                <Textarea
                                  id="reject-reason"
                                  placeholder="يرجى توضيح سبب رفض عرض السعر..."
                                  value={rejectReason}
                                  onChange={(e) => setRejectReason(e.target.value)}
                                  rows={4}
                                />
                              </div>
                              <div className="flex justify-end space-x-2">
                                <Button
                                  variant="outline"
                                  onClick={() => {
                                    setSelectedQuote(null);
                                    setRejectReason('');
                                  }}
                                >
                                  إلغاء
                                </Button>
                                <Button
                                  variant="destructive"
                                  onClick={handleReject}
                                  disabled={actionLoading || !rejectReason.trim()}
                                >
                                  تأكيد الرفض
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>

                        <Button
                          variant="outline"
                          className="flex items-center space-x-2"
                        >
                          <MessageSquare className="h-4 w-4" />
                          <span>طلب تعديل</span>
                        </Button>
                      </>
                    )}

                    {quote.status === 'approved' && (
                      <Badge className="bg-green-100 text-green-800 px-3 py-1">
                        تم الموافقة
                      </Badge>
                    )}
                  </div>

                  {/* معلومات انتهاء الصلاحية */}
                  {expired && quote.status === 'pending' && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded flex items-center space-x-2">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <span className="text-red-800 text-sm">
                        انتهت صلاحية هذا العرض. يمكن طلب عرض جديد.
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};

export default QuoteViewer;