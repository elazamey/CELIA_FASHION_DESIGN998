import React, { useState } from 'react';
import Head from 'next/head';
import { Search, Package, Truck, CheckCircle, Clock, MapPin, Phone, RefreshCw, User, Calendar, CreditCard } from 'lucide-react';

export default function TrackOrder() {
  const [trackingData, setTrackingData] = useState({
    orderNumber: '',
    email: ''
  });
  const [trackingResult, setTrackingResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Mock tracking data for demonstration
  const mockOrder = {
    orderNumber: 'CEL-2025-001234',
    status: 'out_for_delivery',
    orderDate: '2025-01-28',
    estimatedDelivery: '2025-01-30',
    customerName: 'أمل محمد',
    customerPhone: '+966 50 123 4567',
    shippingAddress: 'الرياض، حي النرجس، شارع الأمير فيصل بن بندر، مبنى 123، شقة 45',
    paymentMethod: 'بطاقة ائتمانية',
    orderTotal: 850,
    shippingCost: 0,
    courier: {
      name: 'أحمد السالم',
      phone: '+966 55 987 6543',
      company: 'شركة التوصيل السريع'
    },
    items: [
      {
        id: 1,
        name: 'عباءة أنيقة بتطريز ذهبي',
        size: 'M',
        color: 'أسود',
        price: 450,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=150&h=150&fit=crop'
      },
      {
        id: 2,
        name: 'فستان سهرة راقي',
        size: 'L',
        color: 'أزرق داكن',
        price: 400,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1566479179817-9b6f8e04a9aa?w=150&h=150&fit=crop'
      }
    ],
    timeline: [
      {
        status: 'confirmed',
        title: 'تم تأكيد الطلب',
        description: 'تم استلام طلبك وتأكيد الدفع بنجاح',
        timestamp: '2025-01-28 14:30',
        completed: true
      },
      {
        status: 'processing',
        title: 'قيد التحضير',
        description: 'يتم تحضير منتجاتك بعناية فائقة',
        timestamp: '2025-01-28 16:00',
        completed: true
      },
      {
        status: 'shipped',
        title: 'تم الشحن',
        description: 'تم شحن طلبك من المستودع',
        timestamp: '2025-01-29 09:15',
        completed: true
      },
      {
        status: 'out_for_delivery',
        title: 'في الطريق للتوصيل',
        description: 'طلبك في طريقه إليك مع مندوب التوصيل',
        timestamp: '2025-01-30 10:30',
        completed: true,
        current: true
      },
      {
        status: 'delivered',
        title: 'تم التسليم',
        description: 'تم تسليم طلبك بنجاح',
        timestamp: 'متوقع اليوم قبل 6:00 م',
        completed: false
      }
    ]
  };

  const handleTrackOrder = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setTrackingResult(null);

    // Simulate API call
    setTimeout(() => {
      if (trackingData.orderNumber.includes('CEL-') || trackingData.email.includes('@')) {
        setTrackingResult(mockOrder);
      } else {
        setError('رقم الطلب أو البريد الإلكتروني غير صحيح. يرجى التحقق والمحاولة مرة أخرى.');
      }
      setIsLoading(false);
    }, 1500);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="w-6 h-6" />;
      case 'processing':
        return <Package className="w-6 h-6" />;
      case 'shipped':
        return <Truck className="w-6 h-6" />;
      case 'out_for_delivery':
        return <MapPin className="w-6 h-6" />;
      case 'delivered':
        return <CheckCircle className="w-6 h-6" />;
      default:
        return <Clock className="w-6 h-6" />;
    }
  };

  const getStatusColor = (completed, current) => {
    if (completed && current) return 'bg-blue-500 text-white border-blue-500';
    if (completed) return 'bg-green-500 text-white border-green-500';
    return 'bg-gray-200 text-gray-400 border-gray-200';
  };

  const quickTrackingTips = [
    {
      icon: '📱',
      title: 'احفظي رقم الطلب',
      description: 'ستجدينه في رسالة التأكيد عبر البريد الإلكتروني أو الرسائل النصية'
    },
    {
      icon: '🔔',
      title: 'فعلي الإشعارات',
      description: 'ستتلقين تحديثات فورية عند كل مرحلة من مراحل الشحن'
    },
    {
      icon: '📞',
      title: 'تواصلي مع المندوب',
      description: 'سيتصل بك المندوب قبل الوصول بـ 30 دقيقة لتأكيد الموعد'
    }
  ];

  return (
    <>
      <Head>
        <title>تتبع الطلب - Celia Fashion</title>
        <meta name="description" content="تتبعي طلبك خطوة بخطوة في Celia Fashion. اعرفي حالة طلبك الحالية ووقت التوصيل المتوقع مع تفاصيل شاملة عن رحلة طلبك." />
        <meta name="keywords" content="تتبع الطلب, حالة الطلب, تتبع الشحن, توصيل, سيليا فاشن, track order" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href="https://celiafashion.com/track-order" />
        
        {/* Open Graph */}
        <meta property="og:title" content="تتبع الطلب - Celia Fashion" />
        <meta property="og:description" content="تتبعي طلبك خطوة بخطوة في Celia Fashion" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://celiafashion.com/track-order" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="تتبع الطلب - Celia Fashion" />
        <meta name="twitter:description" content="تتبعي طلبك خطوة بخطوة في Celia Fashion" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-orange-50" dir="rtl" lang="ar">
        {/* Breadcrumb Navigation */}
        <div className="bg-white shadow-sm border-b border-pink-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <nav className="text-sm">
              <ol className="list-none p-0 inline-flex space-x-2 space-x-reverse">
                <li className="flex items-center">
                  <a href="/" className="text-pink-600 hover:text-pink-800 transition-colors">الرئيسية</a>
                  <span className="mx-2 text-gray-400">←</span>
                </li>
                <li className="text-gray-600">تتبع الطلب</li>
              </ol>
            </nav>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-pink-500 to-orange-400 rounded-full mb-6">
              <Search className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">تتبع طلبك</h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              أدخلي رقم الطلب أو البريد الإلكتروني لمعرفة حالة طلبك والوقت المتوقع للتوصيل
            </p>
          </div>

          {/* Tracking Form */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-pink-100">
            <form onSubmit={handleTrackOrder} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    رقم الطلب
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: CEL-2025-001234"
                    value={trackingData.orderNumber}
                    onChange={(e) => setTrackingData({...trackingData, orderNumber: e.target.value})}
                    className="w-full px-4 py-3 border border-pink-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-right"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    البريد الإلكتروني
                  </label>
                  <input
                    type="email"
                    placeholder="البريد الإلكتروني المستخدم في الطلب"
                    value={trackingData.email}
                    onChange={(e) => setTrackingData({...trackingData, email: e.target.value})}
                    className="w-full px-4 py-3 border border-pink-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-right"
                  />
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || (!trackingData.orderNumber && !trackingData.email)}
                className="w-full bg-gradient-to-r from-pink-500 to-orange-400 text-white font-semibold py-4 rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-5 h-5 ml-2 animate-spin" />
                    جارٍ البحث...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5 ml-2" />
                    تتبع الطلب
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Quick Tips */}
          {!trackingResult && (
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-pink-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">نصائح سريعة للتتبع</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {quickTrackingTips.map((tip, index) => (
                  <div key={index} className="text-center p-4 bg-pink-50 rounded-lg">
                    <span className="text-4xl mb-3 block">{tip.icon}</span>
                    <h3 className="font-bold text-gray-800 mb-2">{tip.title}</h3>
                    <p className="text-gray-600 text-sm">{tip.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tracking Results */}
          {trackingResult && (
            <div className="space-y-8">
              {/* Order Summary */}
              <div className="bg-white rounded-2xl shadow-lg p-8 border border-pink-100">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      طلب رقم: {trackingResult.orderNumber}
                    </h2>
                    <p className="text-gray-600">
                      تاريخ الطلب: {new Date(trackingResult.orderDate).toLocaleDateString('ar-SA')}
                    </p>
                  </div>
                  <div className="mt-4 lg:mt-0">
                    <div className="text-center lg:text-left">
                      <p className="text-sm text-gray-600">التوصيل المتوقع</p>
                      <p className="text-xl font-bold text-green-600">
                        {new Date(trackingResult.estimatedDelivery).toLocaleDateString('ar-SA')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Current Status Banner */}
                {trackingResult.status === 'out_for_delivery' && (
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-lg mb-6">
                    <div className="flex items-center">
                      <Truck className="w-8 h-8 ml-3" />
                      <div>
                        <h3 className="text-xl font-bold">طلبك في الطريق إليك!</h3>
                        <p className="mt-1">المندوب: {trackingResult.courier.name} - {trackingResult.courier.phone}</p>
                        <p className="text-sm opacity-90">سيتصل بك قبل الوصول بـ 30 دقيقة</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Order Timeline */}
              <div className="bg-white rounded-2xl shadow-lg p-8 border border-pink-100">
                <h3 className="text-2xl font-bold text-gray-900 mb-8">تتبع حالة الطلب</h3>
                <div className="space-y-6">
                  {trackingResult.timeline.map((step, index) => (
                    <div key={index} className="flex items-start">
                      <div className={`flex-shrink-0 w-12 h-12 rounded-full border-2 flex items-center justify-center ${getStatusColor(step.completed, step.current)}`}>
                        {getStatusIcon(step.status)}
                      </div>
                      <div className="mr-4 flex-1">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                          <div>
                            <h4 className={`text-lg font-semibold ${step.completed ? 'text-gray-900' : 'text-gray-400'}`}>
                              {step.title}
                            </h4>
                            <p className={`text-sm ${step.completed ? 'text-gray-600' : 'text-gray-400'}`}>
                              {step.description}
                            </p>
                          </div>
                          <div className="mt-2 lg:mt-0">
                            <span className={`text-sm ${step.completed ? 'text-gray-500' : 'text-gray-400'}`}>
                              {step.timestamp}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Details */}
              <div className="grid lg:grid-cols-2 gap-8">
                {/* Items */}
                <div className="bg-white rounded-2xl shadow-lg p-8 border border-pink-100">
                  <h3 className="text-xl font-bold text-gray-900 mb-6">منتجات الطلب</h3>
                  <div className="space-y-4">
                    {trackingResult.items.map((item) => (
                      <div key={item.id} className="flex items-center space-x-4 space-x-reverse p-4 bg-pink-50 rounded-lg">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900">{item.name}</h4>
                          <p className="text-sm text-gray-600">
                            المقاس: {item.size} | اللون: {item.color}
                          </p>
                          <p className="text-sm text-gray-600">الكمية: {item.quantity}</p>
                        </div>
                        <div className="text-left">
                          <p className="font-bold text-pink-600">{item.price} ريال</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-pink-100 mt-6 pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-gray-900">المجموع:</span>
                      <span className="text-xl font-bold text-pink-600">
                        {trackingResult.orderTotal} ريال
                      </span>
                    </div>
                  </div>
                </div>

                {/* Delivery & Payment Info */}
                <div className="space-y-6">
                  {/* Shipping Address */}
                  <div className="bg-white rounded-2xl shadow-lg p-6 border border-pink-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                      <MapPin className="w-5 h-5 ml-2 text-pink-500" />
                      عنوان التوصيل
                    </h3>
                    <div className="text-gray-700">
                      <p className="font-semibold">{trackingResult.customerName}</p>
                      <p className="text-sm mt-1">{trackingResult.shippingAddress}</p>
                      <p className="text-sm mt-1">{trackingResult.customerPhone}</p>
                    </div>
                  </div>

                  {/* Payment Info */}
                  <div className="bg-white rounded-2xl shadow-lg p-6 border border-pink-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                      <CreditCard className="w-5 h-5 ml-2 text-pink-500" />
                      معلومات الدفع
                    </h3>
                    <div className="text-gray-700">
                      <p>طريقة الدفع: {trackingResult.paymentMethod}</p>
                      <p className="text-sm text-green-600 mt-1">✅ تم الدفع بنجاح</p>
                    </div>
                  </div>

                  {/* Contact Support */}
                  <div className="bg-gradient-to-r from-pink-500 to-orange-400 rounded-2xl p-6 text-white">
                    <h3 className="text-lg font-bold mb-3 flex items-center">
                      <Phone className="w-5 h-5 ml-2" />
                      هل تحتاجين مساعدة؟
                    </h3>
                    <p className="text-sm opacity-90 mb-4">
                      تواصلي معنا إذا كان لديك أي استفسار حول طلبك
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <a
                        href="https://wa.me/966501234567"
                        className="inline-flex items-center justify-center px-4 py-2 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors"
                      >
                        💬 واتساب
                      </a>
                      <a
                        href="tel:+966501234567"
                        className="inline-flex items-center justify-center px-4 py-2 bg-white text-pink-600 rounded-lg font-semibold hover:bg-pink-50 transition-colors"
                      >
                        📞 اتصلي بنا
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Alternative Access Methods */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-pink-100 text-center">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">طرق أخرى للتتبع</h3>
            <p className="text-gray-600 mb-6">
              يمكنك أيضاً تتبع طلبك من خلال الطرق التالية
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/account"
                className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-pink-500 to-orange-400 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
              >
                <User className="w-5 h-5 ml-2" />
                من خلال حسابي
              </a>
              <a
                href="/help"
                className="inline-flex items-center justify-center px-6 py-3 bg-gray-100 text-gray-800 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
              >
                <HelpCircle className="w-5 h-5 ml-2" />
                المساعدة والدعم
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}