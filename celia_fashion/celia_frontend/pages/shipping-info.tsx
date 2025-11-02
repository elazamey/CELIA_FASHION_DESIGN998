import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Truck, MapPin, Clock, Package, CreditCard, Info, Phone, Mail, Calendar } from 'lucide-react';

const ShippingInfo = () => {
  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50">
      <Head>
        <title>معلومات الشحن والتوصيل - Celia Fashion | توصيل سريع وآمن لجميع مناطق المملكة</title>
        <meta name="description" content="تعرفي على خدمات الشحن والتوصيل في متجر Celia Fashion. نوفر توصيل مجاني للطلبات فوق 300 ريال، وتوصيل سريع خلال 24-48 ساعة لجميع مناطق المملكة." />
        <meta name="keywords" content="الشحن, التوصيل, توصيل مجاني, الشحن السريع, مناطق التوصيل, Celia Fashion, أسعار الشحن" />
        <meta property="og:title" content="معلومات الشحن والتوصيل - Celia Fashion" />
        <meta property="og:description" content="توصيل مجاني للطلبات فوق 300 ريال وتوصيل سريع خلال 24-48 ساعة لجميع مناطق المملكة." />
        <meta property="og:type" content="website" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://celiaFashion.com/shipping-info" />
      </Head>

      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-400 py-16">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <Truck className="w-16 h-16 text-white mx-auto mb-6" />
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              معلومات الشحن والتوصيل
            </h1>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              نوفر خدمات شحن سريعة وآمنة مع توصيل مجاني للطلبات فوق 300 ريال لجميع مناطق المملكة
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Breadcrumb */}
        <nav className="mb-8">
          <ol className="flex space-x-2 text-sm text-gray-600">
            <li><Link href="/" className="hover:text-pink-600">الرئيسية</Link></li>
            <li className="before:content-['/'] before:mx-2">معلومات الشحن</li>
          </ol>
        </nav>

        <div className="max-w-4xl mx-auto">
          {/* Shipping Highlights */}
          <div className="grid md:grid-cols-4 gap-6 mb-12">
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 text-center">
              <Package className="w-12 h-12 text-blue-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">شحن مجاني</h3>
              <p className="text-gray-600">للطلبات فوق 300 ريال</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 text-center">
              <Clock className="w-12 h-12 text-blue-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">توصيل سريع</h3>
              <p className="text-gray-600">24-48 ساعة</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 text-center">
              <MapPin className="w-12 h-12 text-blue-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">تغطية شاملة</h3>
              <p className="text-gray-600">جميع مناطق المملكة</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 text-center">
              <Truck className="w-12 h-12 text-blue-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">تتبع مباشر</h3>
              <p className="text-gray-600">لحظة بلحظة</p>
            </div>
          </div>

          {/* Shipping Options */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
              <Truck className="w-8 h-8 text-blue-500 ml-3" />
              خيارات الشحن المتاحة
            </h2>
            
            <div className="space-y-6">
              <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 text-blue-600">
                  الشحن العادي (مجاني)
                </h3>
                <div className="grid md:grid-cols-3 gap-6">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">المدة</h4>
                    <p className="text-gray-600">2-3 أيام عمل</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">التكلفة</h4>
                    <p className="text-gray-600">مجاني للطلبات فوق 300 ريال</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">المناطق</h4>
                    <p className="text-gray-600">جميع مناطق المملكة</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 text-blue-600">
                  الشحن السريع
                </h3>
                <div className="grid md:grid-cols-3 gap-6">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">المدة</h4>
                    <p className="text-gray-600">24-48 ساعة</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">التكلفة</h4>
                    <p className="text-gray-600">25 ريال إضافي</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">المناطق</h4>
                    <p className="text-gray-600">المدن الكبرى</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 text-blue-600">
                  الشحن في نفس اليوم
                </h3>
                <div className="grid md:grid-cols-3 gap-6">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">المدة</h4>
                    <p className="text-gray-600">خلال 6 ساعات</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">التكلفة</h4>
                    <p className="text-gray-600">50 ريال</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">المناطق</h4>
                    <p className="text-gray-600">الرياض وجدة (فقط)</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Shipping Costs */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
              <CreditCard className="w-8 h-8 text-blue-500 ml-3" />
              أسعار الشحن
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold text-blue-600 mb-4">حسب قيمة الطلب</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between border-b border-gray-200 pb-2">
                      <span className="text-gray-700">أقل من 200 ريال</span>
                      <span className="font-semibold text-gray-800">25 ريال</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 pb-2">
                      <span className="text-gray-700">200 - 299 ريال</span>
                      <span className="font-semibold text-gray-800">15 ريال</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 pb-2">
                      <span className="text-gray-700">300 ريال فأكثر</span>
                      <span className="font-semibold text-emerald-600">مجاني</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-blue-600 mb-4">حسب المنطقة</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between border-b border-gray-200 pb-2">
                      <span className="text-gray-700">الرياض وجدة والدمام</span>
                      <span className="font-semibold text-gray-800">أسعار عادية</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 pb-2">
                      <span className="text-gray-700">باقي المدن الكبرى</span>
                      <span className="font-semibold text-gray-800">+ 10 ريال</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 pb-2">
                      <span className="text-gray-700">المناطق النائية</span>
                      <span className="font-semibold text-gray-800">+ 20 ريال</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                <p className="text-emerald-800 font-medium">
                  💡 نصيحة: اجمعي طلباتك لتحصلي على الشحن المجاني عند الوصول لـ 300 ريال!
                </p>
              </div>
            </div>
          </section>

          {/* Delivery Areas */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
              <MapPin className="w-8 h-8 text-blue-500 ml-3" />
              مناطق التوصيل
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="grid md:grid-cols-3 gap-8">
                <div>
                  <h3 className="text-lg font-semibold text-blue-600 mb-4">المنطقة الوسطى</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• الرياض</li>
                    <li>• القصيم</li>
                    <li>• حائل</li>
                    <li>• الأفلاج</li>
                    <li>• الخرج</li>
                    <li>• الزلفي</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-blue-600 mb-4">المنطقة الشرقية</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• الدمام</li>
                    <li>• الخبر</li>
                    <li>• الظهران</li>
                    <li>• الجبيل</li>
                    <li>• الأحساء</li>
                    <li>• القطيف</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-blue-600 mb-4">المنطقة الغربية</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• جدة</li>
                    <li>• مكة المكرمة</li>
                    <li>• المدينة المنورة</li>
                    <li>• الطائف</li>
                    <li>• ينبع</li>
                    <li>• رابغ</li>
                  </ul>
                </div>
              </div>
              
              <div className="mt-8 grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold text-blue-600 mb-4">المنطقة الجنوبية</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• أبها</li>
                    <li>• خميس مشيط</li>
                    <li>• نجران</li>
                    <li>• جازان</li>
                    <li>• بيشة</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-blue-600 mb-4">المنطقة الشمالية</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• تبوك</li>
                    <li>• الجوف</li>
                    <li>• عرعر</li>
                    <li>• طريف</li>
                    <li>• القريات</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Delivery Times */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
              <Clock className="w-8 h-8 text-blue-500 ml-3" />
              أوقات التوصيل
            </h2>
            
            <div className="space-y-6">
              <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 text-blue-600">
                  ساعات التوصيل
                </h3>
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-3">أيام الأسبوع</h4>
                    <ul className="space-y-2 text-gray-700">
                      <li>• السبت - الخميس: 9 صباحاً - 9 مساءً</li>
                      <li>• الجمعة: 2 ظهراً - 9 مساءً</li>
                      <li>• توصيل مرن حسب طلبك</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-3">فترات التوصيل</h4>
                    <ul className="space-y-2 text-gray-700">
                      <li>• الفترة الصباحية: 9 ص - 12 ظ</li>
                      <li>• فترة بعد الظهر: 12 ظ - 4 ع</li>
                      <li>• الفترة المسائية: 4 ع - 9 م</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 text-blue-600">
                  أوقات المعالجة
                </h3>
                <div className="grid md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                      <Package className="w-8 h-8 text-blue-600" />
                    </div>
                    <h4 className="font-semibold text-gray-800 mb-2">تأكيد الطلب</h4>
                    <p className="text-gray-600">خلال 30 دقيقة</p>
                  </div>
                  <div className="text-center">
                    <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                      <Clock className="w-8 h-8 text-blue-600" />
                    </div>
                    <h4 className="font-semibold text-gray-800 mb-2">التحضير</h4>
                    <p className="text-gray-600">2-6 ساعات</p>
                  </div>
                  <div className="text-center">
                    <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                      <Truck className="w-8 h-8 text-blue-600" />
                    </div>
                    <h4 className="font-semibold text-gray-800 mb-2">الشحن</h4>
                    <p className="text-gray-600">حسب الخيار المختار</p>
                  </div>
                  <div className="text-center">
                    <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                      <MapPin className="w-8 h-8 text-blue-600" />
                    </div>
                    <h4 className="font-semibold text-gray-800 mb-2">التسليم</h4>
                    <p className="text-gray-600">في الموعد المحدد</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Package Tracking */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              تتبع الطلبات
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold text-blue-600 mb-4">كيفية التتبع</h3>
                  <ul className="space-y-3 text-gray-700">
                    <li>• <strong>رقم التتبع:</strong> يُرسل عبر الرسائل النصية والبريد الإلكتروني</li>
                    <li>• <strong>تطبيق شركة الشحن:</strong> يمكن تحميل التطبيق لمتابعة دقيقة</li>
                    <li>• <strong>موقعنا الإلكتروني:</strong> قسم "تتبع الطلب" في حسابك</li>
                    <li>• <strong>الاتصال المباشر:</strong> خدمة عملاء 24/7</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-blue-600 mb-4">حالات التتبع</h3>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-blue-500 rounded-full ml-3"></div>
                      <span className="text-gray-700">تم تأكيد الطلب</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full ml-3"></div>
                      <span className="text-gray-700">قيد التحضير</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-orange-500 rounded-full ml-3"></div>
                      <span className="text-gray-700">تم الشحن</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-purple-500 rounded-full ml-3"></div>
                      <span className="text-gray-700">في الطريق إليك</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-emerald-500 rounded-full ml-3"></div>
                      <span className="text-gray-700">تم التسليم</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Special Services */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              خدمات مميزة
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-lg font-semibold text-blue-600 mb-3">تجربة قبل الشراء</h3>
                <p className="text-gray-700 mb-4">
                  في بعض المدن، نوفر خدمة التجربة قبل الشراء. يمكنك تجربة المنتج عند التسليم والدفع فقط للقطع التي تعجبك.
                </p>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>• متاح في الرياض وجدة</li>
                  <li>• للطلبات فوق 500 ريال</li>
                  <li>• رسوم إضافية 30 ريال</li>
                </ul>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-lg font-semibold text-blue-600 mb-3">التغليف الفاخر</h3>
                <p className="text-gray-700 mb-4">
                  نوفر خدمة التغليف الفاخر للهدايا والمناسبات الخاصة مع رسالة شخصية وشريطة أنيقة.
                </p>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>• تغليف هدايا مجاني</li>
                  <li>• رسالة شخصية</li>
                  <li>• تسليم في موعد محدد</li>
                </ul>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-lg font-semibold text-blue-600 mb-3">التوصيل للمكتب</h3>
                <p className="text-gray-700 mb-4">
                  يمكن تحديد عنوان مكتبك أو مقر عملك لاستلام الطلبات خلال ساعات الدوام الرسمي.
                </p>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>• تنسيق مسبق مع الاستقبال</li>
                  <li>• توصيل صامت ومهذب</li>
                  <li>• إشعار قبل الوصول</li>
                </ul>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-lg font-semibold text-blue-600 mb-3">التوصيل المجدول</h3>
                <p className="text-gray-700 mb-4">
                  احجزي موعد توصيل مناسب لك مع إمكانية تأجيل أو إعادة جدولة الموعد مجاناً.
                </p>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>• حجز موعد مسبق</li>
                  <li>• تأكيد قبل الموعد بساعة</li>
                  <li>• إعادة جدولة مجانية</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Important Notes */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
              <Info className="w-8 h-8 text-blue-500 ml-3" />
              ملاحظات مهمة
            </h2>
            
            <div className="space-y-6">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-yellow-800 mb-3">أيام العطل والإجازات</h3>
                <p className="text-yellow-700">
                  خلال الإجازات الرسمية والأعياد، قد تزيد مدة التوصيل يوم إضافي. سيتم إشعارك بأي تأخير محتمل عند تقديم الطلب.
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-blue-800 mb-3">الظروف الجوية</h3>
                <p className="text-blue-700">
                  في حالة الظروف الجوية السيئة (أمطار غزيرة، عواصف رملية)، قد يتم تأجيل التوصيل لضمان سلامة المندوبين والطلبات.
                </p>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-green-800 mb-3">إرشادات الاستلام</h3>
                <p className="text-green-700">
                  تأكدي من وجود شخص لاستلام الطلب في الموعد المحدد. في حالة عدم الوجود، سيتم ترك إشعار وإعادة جدولة التوصيل.
                </p>
              </div>
            </div>
          </section>

          {/* Contact Information */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              تواصل مع قسم الشحن
            </h2>
            
            <div className="bg-gradient-to-r from-blue-500 to-indigo-400 p-8 rounded-xl text-white">
              <p className="text-lg mb-6">
                لأي استفسارات حول الشحن أو تعديل عنوان التوصيل، تواصل معنا:
              </p>
              
              <div className="grid md:grid-cols-3 gap-6">
                <div className="flex items-center">
                  <Mail className="w-6 h-6 ml-3" />
                  <div>
                    <p className="font-semibold">البريد الإلكتروني</p>
                    <p>shipping@celiaFashion.com</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Phone className="w-6 h-6 ml-3" />
                  <div>
                    <p className="font-semibold">هاتف الشحن</p>
                    <p>+966 11 123 4567</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Clock className="w-6 h-6 ml-3" />
                  <div>
                    <p className="font-semibold">ساعات العمل</p>
                    <p>8 صباحاً - 10 مساءً (يومياً)</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="bg-gray-100 py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-6">
            <Link href="/privacy-policy" className="text-pink-600 hover:text-pink-800 font-medium">
              سياسة الخصوصية
            </Link>
            <Link href="/terms-conditions" className="text-pink-600 hover:text-pink-800 font-medium">
              شروط الاستخدام
            </Link>
            <Link href="/return-policy" className="text-pink-600 hover:text-pink-800 font-medium">
              سياسة الإرجاع
            </Link>
            <Link href="/contact" className="text-pink-600 hover:text-pink-800 font-medium">
              اتصل بنا
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShippingInfo;