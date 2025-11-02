import React, { useState, useMemo } from 'react';
import Head from 'next/head';
import { Search, ChevronDown, ChevronUp, ShoppingBag, CreditCard, Truck, RotateCcw, User, HelpCircle, Phone, MessageCircle, Mail, Clock } from 'lucide-react';

export default function Help() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [expandedItems, setExpandedItems] = useState({});

  const categories = [
    { id: 'all', name: 'جميع الأسئلة', icon: HelpCircle },
    { id: 'orders', name: 'الطلبات', icon: ShoppingBag },
    { id: 'payment', name: 'الدفع', icon: CreditCard },
    { id: 'shipping', name: 'الشحن', icon: Truck },
    { id: 'returns', name: 'المرتجعات', icon: RotateCcw },
    { id: 'account', name: 'الحساب', icon: User }
  ];

  const faqs = [
    // Orders FAQs
    {
      id: 1,
      category: 'orders',
      question: 'كيف يمكنني تتبع طلبي؟',
      answer: 'يمكنك تتبع طلبك بعدة طرق: 1) من خلال حسابك على الموقع في قسم "طلباتي" 2) عبر رابط التتبع المُرسل في البريد الإلكتروني 3) من خلال صفحة تتبع الطلبات باستخدام رقم الطلب. ستتلقين تحديثات فورية عبر الرسائل النصية والبريد الإلكتروني عند كل مرحلة من مراحل الشحن.'
    },
    {
      id: 2,
      category: 'orders',
      question: 'هل يمكنني تعديل أو إلغاء طلبي؟',
      answer: 'يمكن تعديل أو إلغاء الطلب خلال ساعة واحدة من تأكيد الطلب. بعد ذلك يدخل الطلب في مرحلة التحضير ولا يمكن تعديله. للتعديل أو الإلغاء، تواصلي معنا فوراً عبر الواتساب أو خدمة العملاء.'
    },
    {
      id: 3,
      category: 'orders',
      question: 'ما هو الحد الأدنى للطلب؟',
      answer: 'لا يوجد حد أدنى للطلب! يمكنك طلب قطعة واحدة فقط. ولكن للحصول على الشحن المجاني، يجب أن يكون مجموع الطلب 300 ريال أو أكثر.'
    },
    {
      id: 4,
      category: 'orders',
      question: 'كم من الوقت يستغرق تحضير الطلب؟',
      answer: 'يتم تحضير الطلبات خلال 24-48 ساعة من تأكيد الطلب والدفع. الطلبات المُستلمة قبل الساعة 2 ظهراً تُحضر في نفس اليوم، والطلبات بعد ذلك تُحضر في اليوم التالي.'
    },

    // Payment FAQs
    {
      id: 5,
      category: 'payment',
      question: 'ما هي طرق الدفع المتاحة؟',
      answer: 'نقبل جميع طرق الدفع الآمنة: الفيزا، الماستركارد، مدى، أبل باي، STC Pay، أورانج مني، والدفع عند الاستلام. جميع المعاملات آمنة ومشفرة بأعلى معايير الأمان.'
    },
    {
      id: 6,
      category: 'payment',
      question: 'هل الدفع عند الاستلام متاح؟',
      answer: 'نعم، خدمة الدفع عند الاستلام متاحة لجميع مناطق المملكة مقابل رسوم 15 ريال إضافية. يمكنك الدفع نقداً أو بالبطاقة للمندوب عند استلام الطلب.'
    },
    {
      id: 7,
      category: 'payment',
      question: 'هل معلومات البطاقة الائتمانية آمنة؟',
      answer: 'نعم، جميع معلومات الدفع محمية بتشفير SSL 256-bit وننتمي لمعايير PCI DSS. لا نحتفظ بتفاصيل بطاقتك الائتمانية على خوادمنا، وجميع المعاملات تتم عبر بوابات دفع آمنة معتمدة.'
    },
    {
      id: 8,
      category: 'payment',
      question: 'متى يتم خصم المبلغ من حسابي؟',
      answer: 'يتم خصم المبلغ فوراً عند تأكيد الطلب وإتمام عملية الدفع. في حالة إلغاء الطلب، سيتم إرجاع المبلغ خلال 3-5 أيام عمل حسب سياسة البنك.'
    },

    // Shipping FAQs
    {
      id: 9,
      category: 'shipping',
      question: 'كم تكلفة الشحن؟',
      answer: 'الشحن مجاني للطلبات فوق 300 ريال لجميع مناطق المملكة. للطلبات أقل من 300 ريال: الشحن العادي 25 ريال، والشحن السريع 30 ريال. نقدم أيضاً خدمة التوصيل في نفس اليوم للرياض وجدة بـ 50 ريال.'
    },
    {
      id: 10,
      category: 'shipping',
      question: 'كم يستغرق وصول الطلب؟',
      answer: 'أوقات التوصيل حسب المنطقة: الرياض وجدة والدمام (24-48 ساعة)، باقي المدن الرئيسية (2-3 أيام)، المناطق النائية (3-5 أيام). يمكن الاختيار بين التوصيل العادي أو السريع حسب الحاجة.'
    },
    {
      id: 11,
      category: 'shipping',
      question: 'هل يمكن التوصيل لصندوق بريد؟',
      answer: 'لا نوصل لصناديق البريد لضمان وصول الطلب بأمان. نحتاج عنوان منزل أو مكتب صحيح مع رقم هاتف للتواصل مع المستلم قبل التوصيل.'
    },
    {
      id: 12,
      category: 'shipping',
      question: 'ماذا لو لم أكن موجودة وقت التوصيل؟',
      answer: 'سيتواصل المندوب معك قبل الوصول بـ 30 دقيقة. إذا لم تكوني متاحة، سيتم جدولة موعد آخر مناسب. بعد 3 محاولات توصيل فاشلة، سيتم إعادة الطلب ولن نتحمل تكلفة الشحن الإضافية.'
    },

    // Returns FAQs
    {
      id: 13,
      category: 'returns',
      question: 'ما هي مدة الإرجاع المسموحة؟',
      answer: 'يمكن إرجاع المنتجات خلال 14 يوم من تاريخ الاستلام. الإرجاع مجاني تماماً وسنقوم بجدولة موعد لاستلام المنتج من المنزل أو يمكن إرساله لأي فرع من فروعنا.'
    },
    {
      id: 14,
      category: 'returns',
      question: 'ما هي شروط الإرجاع؟',
      answer: 'يجب أن تكون المنتجات بحالتها الأصلية مع العلامات والتغليف. لا نقبل إرجاع الملابس الداخلية، المنتجات المخصصة، أو المنتجات المستخدمة أو المتضررة بفعل العميل.'
    },
    {
      id: 15,
      category: 'returns',
      question: 'كيف أبدأ عملية الإرجاع؟',
      answer: 'ادخلي على حسابك واختاري "طلب إرجاع" أو تواصلي معنا. اختاري المنتجات وسبب الإرجاع. سنرسل لك رقم إرجاع وموعد استلام. استرداد المبلغ يتم خلال 3-5 أيام من استلام المنتج.'
    },
    {
      id: 16,
      category: 'returns',
      question: 'هل يمكن استبدال المقاس؟',
      answer: 'نعم، يمكن استبدال المقاس مجاناً خلال 14 يوم. استخدمي خدمة "تبديل المقاس" في حسابك أو تواصلي معنا. سنستلم القطعة القديمة ونرسل المقاس الجديد، والفرق في السعر (إن وجد) يُحسب أو يُرد.'
    },

    // Account FAQs
    {
      id: 17,
      category: 'account',
      question: 'كيف أنشئ حساب جديد؟',
      answer: 'اضغطي على "إنشاء حساب" واملئي البيانات المطلوبة: الاسم، البريد الإلكتروني، رقم الهاتف، وكلمة المرور. ستتلقين رسالة تأكيد على البريد الإلكتروني لتفعيل الحساب.'
    },
    {
      id: 18,
      category: 'account',
      question: 'نسيت كلمة المرور، ماذا أفعل؟',
      answer: 'اضغطي على "نسيت كلمة المرور" في صفحة تسجيل الدخول. أدخلي البريد الإلكتروني وستتلقين رابط إعادة تعيين كلمة المرور. الرابط صالح لمدة 24 ساعة فقط.'
    },
    {
      id: 19,
      category: 'account',
      question: 'كيف أحدث معلومات حسابي؟',
      answer: 'ادخلي على حسابك واختاري "الملف الشخصي". يمكن تحديث الاسم، البريد الإلكتروني، رقم الهاتف، العناوين، وكلمة المرور. احفظي التغييرات وستتلقين تأكيد.'
    },
    {
      id: 20,
      category: 'account',
      question: 'هل يمكن حذف حسابي؟',
      answer: 'نعم، يمكن حذف الحساب نهائياً. تواصلي مع خدمة العملاء لطلب حذف الحساب. سيتم حذف جميع البيانات الشخصية خلال 30 يوم (عدا البيانات المطلوبة قانونياً للاحتفاظ بها).'
    }
  ];

  const contactMethods = [
    {
      icon: Phone,
      title: 'الهاتف',
      description: 'خدمة العملاء 24/7',
      contact: '+966 50 123 4567',
      action: 'اتصلي الآن',
      href: 'tel:+966501234567',
      color: 'bg-blue-500 hover:bg-blue-600'
    },
    {
      icon: MessageCircle,
      title: 'واتساب',
      description: 'رد فوري وسريع',
      contact: '+966 50 123 4567',
      action: 'تواصلي عبر واتساب',
      href: 'https://wa.me/966501234567',
      color: 'bg-green-500 hover:bg-green-600'
    },
    {
      icon: Mail,
      title: 'البريد الإلكتروني',
      description: 'للاستفسارات التفصيلية',
      contact: 'support@celiafashion.com',
      action: 'أرسلي رسالة',
      href: 'mailto:support@celiafashion.com',
      color: 'bg-purple-500 hover:bg-purple-600'
    }
  ];

  const quickActions = [
    { title: 'تتبع الطلب', href: '/track-order', icon: '📦' },
    { title: 'دليل المقاسات', href: '/size-guide', icon: '📏' },
    { title: 'سياسة الإرجاع', href: '/return-policy', icon: '↩️' },
    { title: 'معلومات الشحن', href: '/shipping-info', icon: '🚚' },
    { title: 'خدمة العملاء', href: '/customer-service', icon: '💬' },
    { title: 'حسابي', href: '/account', icon: '👤' }
  ];

  const filteredFaqs = useMemo(() => {
    return faqs.filter(faq => {
      const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
      const matchesSearch = faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchTerm]);

  const toggleExpanded = (id) => {
    setExpandedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <>
      <Head>
        <title>المساعدة والأسئلة الشائعة - Celia Fashion</title>
        <meta name="description" content="مركز المساعدة والدعم في Celia Fashion. اعثري على إجابات للأسئلة الشائعة حول الطلبات، الدفع، الشحن، المرتجعات وخدمة العملاء." />
        <meta name="keywords" content="مساعدة, دعم العملاء, أسئلة شائعة, خدمة العملاء, سيليا فاشن, help, FAQ" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href="https://celiafashion.com/help" />
        
        {/* Open Graph */}
        <meta property="og:title" content="المساعدة والأسئلة الشائعة - Celia Fashion" />
        <meta property="og:description" content="مركز المساعدة والدعم في Celia Fashion" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://celiafashion.com/help" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="المساعدة والأسئلة الشائعة - Celia Fashion" />
        <meta name="twitter:description" content="مركز المساعدة والدعم في Celia Fashion" />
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
                <li className="text-gray-600">المساعدة والدعم</li>
              </ol>
            </nav>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-pink-500 to-orange-400 rounded-full mb-6">
              <HelpCircle className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">كيف يمكننا مساعدتك؟</h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              مركز المساعدة والدعم لجميع استفساراتك. اعثري على إجابات سريعة أو تواصلي معنا مباشرة
            </p>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-12 border border-pink-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">إجراءات سريعة</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {quickActions.map((action, index) => (
                <a
                  key={index}
                  href={action.href}
                  className="flex flex-col items-center p-4 rounded-lg bg-pink-50 hover:bg-pink-100 transition-colors group"
                >
                  <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">
                    {action.icon}
                  </span>
                  <span className="text-sm font-semibold text-gray-800 text-center">
                    {action.title}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Search and Filters */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-pink-100">
            {/* Search Bar */}
            <div className="relative mb-6">
              <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="ابحثي في الأسئلة الشائعة..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pr-12 pl-4 py-4 border border-pink-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-right"
              />
            </div>

            {/* Category Filters */}
            <div className="flex flex-wrap gap-3">
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <button
                    key={category.id}
                    onClick={() => setActiveCategory(category.id)}
                    className={`flex items-center px-4 py-2 rounded-lg font-semibold transition-all ${
                      activeCategory === category.id
                        ? 'bg-gradient-to-r from-pink-500 to-orange-400 text-white shadow-lg'
                        : 'bg-pink-50 text-pink-600 hover:bg-pink-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 ml-2" />
                    {category.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* FAQ List */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-12 border border-pink-100">
            <div className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                الأسئلة الشائعة ({filteredFaqs.length})
              </h2>
              
              {filteredFaqs.length === 0 ? (
                <div className="text-center py-12">
                  <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">لم نجد نتائج</h3>
                  <p className="text-gray-500">جربي البحث بكلمات أخرى أو تصفحي الفئات المختلفة</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredFaqs.map((faq) => (
                    <div
                      key={faq.id}
                      className="border border-pink-100 rounded-lg overflow-hidden"
                    >
                      <button
                        onClick={() => toggleExpanded(faq.id)}
                        className="w-full text-right p-6 bg-pink-25 hover:bg-pink-50 transition-colors flex items-center justify-between"
                      >
                        <span className="font-semibold text-gray-800 text-lg">
                          {faq.question}
                        </span>
                        {expandedItems[faq.id] ? (
                          <ChevronUp className="w-5 h-5 text-pink-500 flex-shrink-0" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-pink-500 flex-shrink-0" />
                        )}
                      </button>
                      
                      {expandedItems[faq.id] && (
                        <div className="p-6 bg-white border-t border-pink-100">
                          <p className="text-gray-700 leading-relaxed">
                            {faq.answer}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Contact Methods */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-pink-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">طرق التواصل</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {contactMethods.map((method, index) => {
                const Icon = method.icon;
                return (
                  <div key={index} className="text-center">
                    <div className={`inline-flex items-center justify-center w-16 h-16 ${method.color} rounded-full mb-4`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{method.title}</h3>
                    <p className="text-gray-600 mb-2">{method.description}</p>
                    <p className="font-semibold text-gray-800 mb-4">{method.contact}</p>
                    <a
                      href={method.href}
                      className={`inline-block px-6 py-3 ${method.color} text-white rounded-lg font-semibold transition-colors`}
                    >
                      {method.action}
                    </a>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Working Hours */}
          <div className="bg-gradient-to-r from-pink-500 to-orange-400 rounded-2xl p-8 text-center text-white">
            <Clock className="w-12 h-12 mx-auto mb-4" />
            <h3 className="text-2xl font-bold mb-4">ساعات العمل</h3>
            <div className="grid md:grid-cols-2 gap-6 text-lg">
              <div>
                <h4 className="font-bold mb-2">خدمة العملاء الهاتفية</h4>
                <p className="opacity-90">الأحد - الخميس: 9:00 ص - 11:00 م</p>
                <p className="opacity-90">الجمعة - السبت: 2:00 م - 11:00 م</p>
              </div>
              <div>
                <h4 className="font-bold mb-2">الدعم عبر الواتساب</h4>
                <p className="opacity-90">24 ساعة / 7 أيام في الأسبوع</p>
                <p className="opacity-90">رد فوري خلال دقائق</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}