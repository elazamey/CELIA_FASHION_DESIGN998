import React, { useState } from 'react';
import Head from 'next/head';
import { Phone, MessageCircle, Mail, Clock, MapPin, Star, Send, HelpCircle, ShoppingBag, Truck, RotateCcw, User, CreditCard, Heart } from 'lucide-react';

export default function CustomerService() {
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    category: '',
    message: '',
    orderNumber: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const contactMethods = [
    {
      icon: Phone,
      title: 'الهاتف',
      description: 'تحدثي معنا مباشرة',
      contact: '+966 50 123 4567',
      availability: '9 ص - 11 م',
      response: 'رد فوري',
      action: 'اتصلي الآن',
      href: 'tel:+966501234567',
      color: 'from-blue-500 to-blue-600',
      available: true
    },
    {
      icon: MessageCircle,
      title: 'واتساب',
      description: 'دردشة سريعة وسهلة',
      contact: '+966 50 123 4567',
      availability: '24/7',
      response: 'خلال دقائق',
      action: 'تواصلي عبر واتساب',
      href: 'https://wa.me/966501234567',
      color: 'from-green-500 to-green-600',
      available: true
    },
    {
      icon: Mail,
      title: 'البريد الإلكتروني',
      description: 'للاستفسارات التفصيلية',
      contact: 'support@celiafashion.com',
      availability: 'دائماً',
      response: 'خلال 4 ساعات',
      action: 'أرسلي رسالة',
      href: 'mailto:support@celiafashion.com',
      color: 'from-purple-500 to-purple-600',
      available: true
    },
    {
      icon: MessageCircle,
      title: 'الدردشة المباشرة',
      description: 'دعم فوري أونلاين',
      contact: 'على الموقع',
      availability: '9 ص - 11 م',
      response: 'خلال ثوانِ',
      action: 'ابدئي الدردشة',
      href: '#chat',
      color: 'from-pink-500 to-orange-400',
      available: false
    }
  ];

  const supportCategories = [
    {
      icon: ShoppingBag,
      title: 'استفسارات الطلبات',
      description: 'تتبع الطلبات، التعديل، الإلغاء',
      topics: ['حالة الطلب', 'تعديل الطلب', 'إلغاء الطلب', 'تأخير التوصيل']
    },
    {
      icon: CreditCard,
      title: 'الدفع والفواتير',
      description: 'طرق الدفع، المبالغ المستردة',
      topics: ['مشاكل الدفع', 'استرداد المبالغ', 'الفواتير', 'كوبونات الخصم']
    },
    {
      icon: Truck,
      title: 'الشحن والتوصيل',
      description: 'أوقات التوصيل، العناوين، التكاليف',
      topics: ['تأخير الشحن', 'تغيير العنوان', 'رسوم الشحن', 'مواعيد التوصيل']
    },
    {
      icon: RotateCcw,
      title: 'الإرجاع والاستبدال',
      description: 'سياسة الإرجاع، طلبات الاستبدال',
      topics: ['كيفية الإرجاع', 'حالة الإرجاع', 'الاستبدال', 'شروط الإرجاع']
    },
    {
      icon: User,
      title: 'الحساب والعضوية',
      description: 'إدارة الحساب، كلمة المرور',
      topics: ['نسيت كلمة المرور', 'تحديث البيانات', 'حذف الحساب', 'نقاط الولاء']
    },
    {
      icon: HelpCircle,
      title: 'استفسارات عامة',
      description: 'المنتجات، المقاسات، التوفر',
      topics: ['دليل المقاسات', 'توفر المنتجات', 'معلومات الشركة', 'الفروع']
    }
  ];

  const workingHours = [
    { day: 'الأحد - الخميس', hours: '9:00 ص - 11:00 م', phone: true, chat: true },
    { day: 'الجمعة', hours: '2:00 م - 11:00 م', phone: true, chat: true },
    { day: 'السبت', hours: '2:00 م - 11:00 م', phone: true, chat: true },
    { day: 'واتساب', hours: '24 ساعة / 7 أيام', phone: false, chat: false }
  ];

  const testimonials = [
    {
      name: 'نورا أحمد',
      rating: 5,
      comment: 'خدمة عملاء ممتازة! تم حل مشكلتي خلال دقائق عبر الواتساب',
      date: '2025-01-25'
    },
    {
      name: 'ريم محمد',
      rating: 5,
      comment: 'فريق محترف ومتعاون، ساعدوني في اختيار المقاس المناسب',
      date: '2025-01-20'
    },
    {
      name: 'هيا سالم',
      rating: 5,
      comment: 'سرعة في الرد واهتمام حقيقي بحل المشاكل. أنصح بالتعامل معهم',
      date: '2025-01-18'
    }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
    }, 2000);
  };

  const handleInputChange = (field, value) => {
    setContactForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <>
      <Head>
        <title>خدمة العملاء - Celia Fashion</title>
        <meta name="description" content="مركز خدمة العملاء في Celia Fashion. تواصلي معنا عبر الهاتف، واتساب، البريد الإلكتروني أو الدردشة المباشرة. فريق دعم متخصص جاهز لمساعدتك 24/7." />
        <meta name="keywords" content="خدمة العملاء, دعم العملاء, تواصل معنا, سيليا فاشن, customer service, support" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href="https://celiafashion.com/customer-service" />
        
        {/* Open Graph */}
        <meta property="og:title" content="خدمة العملاء - Celia Fashion" />
        <meta property="og:description" content="مركز خدمة العملاء في Celia Fashion - دعم متخصص 24/7" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://celiafashion.com/customer-service" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="خدمة العملاء - Celia Fashion" />
        <meta name="twitter:description" content="مركز خدمة العملاء في Celia Fashion - دعم متخصص 24/7" />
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
                <li className="text-gray-600">خدمة العملاء</li>
              </ol>
            </nav>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-pink-500 to-orange-400 rounded-full mb-6">
              <Heart className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">خدمة العملاء</h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              نحن هنا لمساعدتك! فريق دعم متخصص جاهز للإجابة على جميع استفساراتك وحل مشاكلك بسرعة وفعالية
            </p>
          </div>

          {/* Contact Methods */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {contactMethods.map((method, index) => {
              const Icon = method.icon;
              return (
                <div key={index} className="bg-white rounded-2xl shadow-lg p-6 border border-pink-100 text-center relative overflow-hidden">
                  {!method.available && (
                    <div className="absolute top-4 left-4 bg-orange-500 text-white text-xs px-2 py-1 rounded-full">
                      قريباً
                    </div>
                  )}
                  
                  <div className={`inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r ${method.color} rounded-full mb-4`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{method.title}</h3>
                  <p className="text-gray-600 text-sm mb-3">{method.description}</p>
                  <p className="font-semibold text-gray-800 mb-2">{method.contact}</p>
                  
                  <div className="text-sm text-gray-500 mb-4">
                    <p>متاح: {method.availability}</p>
                    <p>الرد: {method.response}</p>
                  </div>
                  
                  <a
                    href={method.href}
                    className={`inline-block w-full px-4 py-3 bg-gradient-to-r ${method.color} text-white rounded-lg font-semibold transition-all hover:shadow-lg ${!method.available ? 'opacity-50 pointer-events-none' : ''}`}
                  >
                    {method.action}
                  </a>
                </div>
              );
            })}
          </div>

          {/* Support Categories */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-12 border border-pink-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">كيف يمكننا مساعدتك؟</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {supportCategories.map((category, index) => {
                const Icon = category.icon;
                return (
                  <div key={index} className="p-6 bg-pink-50 rounded-xl hover:bg-pink-100 transition-colors">
                    <div className="flex items-center mb-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-orange-400 rounded-lg flex items-center justify-center ml-3">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">{category.title}</h3>
                        <p className="text-gray-600 text-sm">{category.description}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {category.topics.map((topic, topicIndex) => (
                        <div key={topicIndex} className="text-sm text-gray-700 flex items-center">
                          <span className="w-2 h-2 bg-pink-400 rounded-full ml-2"></span>
                          {topic}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 mb-12">
            {/* Contact Form */}
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-pink-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">أرسلي لنا رسالة</h2>
              
              {submitted ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">تم إرسال رسالتك بنجاح!</h3>
                  <p className="text-gray-600 mb-4">سنتواصل معك خلال 4 ساعات على البريد الإلكتروني المُدخل</p>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setContactForm({
                        name: '', email: '', phone: '', subject: '', category: '', message: '', orderNumber: ''
                      });
                    }}
                    className="text-pink-600 hover:text-pink-800 font-semibold"
                  >
                    إرسال رسالة أخرى
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">الاسم الكامل *</label>
                      <input
                        type="text"
                        required
                        value={contactForm.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        className="w-full px-4 py-3 border border-pink-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-right"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">البريد الإلكتروني *</label>
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className="w-full px-4 py-3 border border-pink-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-right"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">رقم الهاتف</label>
                      <input
                        type="tel"
                        value={contactForm.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className="w-full px-4 py-3 border border-pink-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-right"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">رقم الطلب (اختياري)</label>
                      <input
                        type="text"
                        placeholder="مثال: CEL-2025-001234"
                        value={contactForm.orderNumber}
                        onChange={(e) => handleInputChange('orderNumber', e.target.value)}
                        className="w-full px-4 py-3 border border-pink-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-right"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">فئة الاستفسار *</label>
                    <select
                      required
                      value={contactForm.category}
                      onChange={(e) => handleInputChange('category', e.target.value)}
                      className="w-full px-4 py-3 border border-pink-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-right"
                    >
                      <option value="">اختاري الفئة المناسبة</option>
                      <option value="orders">استفسارات الطلبات</option>
                      <option value="payment">الدفع والفواتير</option>
                      <option value="shipping">الشحن والتوصيل</option>
                      <option value="returns">الإرجاع والاستبدال</option>
                      <option value="account">الحساب والعضوية</option>
                      <option value="general">استفسارات عامة</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">موضوع الرسالة *</label>
                    <input
                      type="text"
                      required
                      value={contactForm.subject}
                      onChange={(e) => handleInputChange('subject', e.target.value)}
                      className="w-full px-4 py-3 border border-pink-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-right"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">تفاصيل الرسالة *</label>
                    <textarea
                      required
                      rows={6}
                      value={contactForm.message}
                      onChange={(e) => handleInputChange('message', e.target.value)}
                      className="w-full px-4 py-3 border border-pink-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-right resize-none"
                      placeholder="اكتبي تفاصيل استفسارك أو مشكلتك بوضوح..."
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-pink-500 to-orange-400 text-white font-semibold py-4 rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        جارٍ الإرسال...
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5 ml-2" />
                        إرسال الرسالة
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* Working Hours & Info */}
            <div className="space-y-6">
              {/* Working Hours */}
              <div className="bg-white rounded-2xl shadow-lg p-8 border border-pink-100">
                <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                  <Clock className="w-6 h-6 ml-3 text-pink-500" />
                  ساعات العمل
                </h3>
                <div className="space-y-4">
                  {workingHours.map((schedule, index) => (
                    <div key={index} className="flex justify-between items-center p-4 bg-pink-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-800">{schedule.day}</p>
                        <p className="text-sm text-gray-600">{schedule.hours}</p>
                      </div>
                      <div className="flex space-x-2 space-x-reverse">
                        {schedule.phone && <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">هاتف</span>}
                        {schedule.chat && <span className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded">دردشة</span>}
                        {!schedule.phone && !schedule.chat && <span className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded">واتساب</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Location */}
              <div className="bg-white rounded-2xl shadow-lg p-8 border border-pink-100">
                <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                  <MapPin className="w-6 h-6 ml-3 text-pink-500" />
                  مقر الشركة الرئيسي
                </h3>
                <div className="text-gray-700 space-y-3">
                  <p className="font-semibold">Celia Fashion</p>
                  <p>الرياض، المملكة العربية السعودية</p>
                  <p>حي الملك فهد، طريق الملك عبدالعزيز</p>
                  <p>مبنى الأعمال التجارية، الطابق الثالث</p>
                  <p className="text-sm text-gray-600">الرمز البريدي: 12345</p>
                </div>
              </div>
            </div>
          </div>

          {/* Customer Testimonials */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-pink-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">آراء عميلاتنا في خدمة العملاء</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {testimonials.map((testimonial, index) => (
                <div key={index} className="p-6 bg-pink-50 rounded-xl">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-orange-400 rounded-full flex items-center justify-center text-white font-bold ml-3">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">{testimonial.name}</h4>
                      <div className="flex items-center">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-700 text-sm leading-relaxed mb-3">{testimonial.comment}</p>
                  <p className="text-xs text-gray-500">{new Date(testimonial.date).toLocaleDateString('ar-SA')}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="bg-gradient-to-r from-pink-500 to-orange-400 rounded-2xl p-8 text-center text-white">
            <h3 className="text-2xl font-bold mb-4">روابط مفيدة</h3>
            <p className="text-lg mb-6 opacity-90">
              مصادر إضافية قد تساعدك في العثور على إجابات سريعة
            </p>
            <div className="grid md:grid-cols-4 gap-4">
              {[
                { title: 'الأسئلة الشائعة', href: '/help', icon: '❓' },
                { title: 'تتبع الطلب', href: '/track-order', icon: '📦' },
                { title: 'دليل المقاسات', href: '/size-guide', icon: '📏' },
                { title: 'سياسة الإرجاع', href: '/return-policy', icon: '↩️' }
              ].map((link, index) => (
                <a
                  key={index}
                  href={link.href}
                  className="block p-4 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-all"
                >
                  <span className="text-2xl block mb-2">{link.icon}</span>
                  <span className="font-semibold">{link.title}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}