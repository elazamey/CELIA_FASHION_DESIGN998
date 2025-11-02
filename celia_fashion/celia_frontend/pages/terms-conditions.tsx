import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { FileText, Scale, Users, ShoppingBag, AlertTriangle, Phone, Mail, MapPin } from 'lucide-react';

const TermsConditions = () => {
  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50">
      <Head>
        <title>شروط الاستخدام - Celia Fashion | الأحكام والشروط القانونية</title>
        <meta name="description" content="اطلعي على شروط وأحكام استخدام متجر Celia Fashion للأزياء النسائية. تعرفي على حقوقك وواجباتك عند التسوق معنا وضمانات الخدمة المقدمة." />
        <meta name="keywords" content="شروط الاستخدام, الأحكام والشروط, قوانين المتجر, حقوق المستخدم, Celia Fashion, متجر أزياء نسائية" />
        <meta property="og:title" content="شروط الاستخدام - Celia Fashion" />
        <meta property="og:description" content="اطلعي على شروط وأحكام استخدام متجر Celia Fashion. حقوقك وواجباتك عند التسوق معنا." />
        <meta property="og:type" content="website" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://celiaFashion.com/terms-conditions" />
      </Head>

      {/* Header Section */}
      <div className="bg-gradient-to-r from-pink-500 to-rose-400 py-16">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <Scale className="w-16 h-16 text-white mx-auto mb-6" />
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              شروط الاستخدام
            </h1>
            <p className="text-xl text-pink-100 max-w-3xl mx-auto">
              الأحكام والشروط التي تحكم استخدامك لموقع ومتجر Celia Fashion للأزياء النسائية الراقية
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Breadcrumb */}
        <nav className="mb-8">
          <ol className="flex space-x-2 text-sm text-gray-600">
            <li><Link href="/" className="hover:text-pink-600">الرئيسية</Link></li>
            <li className="before:content-['/'] before:mx-2">شروط الاستخدام</li>
          </ol>
        </nav>

        <div className="max-w-4xl mx-auto">
          {/* Last Updated */}
          <div className="bg-pink-50 border border-pink-200 rounded-lg p-4 mb-8">
            <p className="text-sm text-pink-800">
              <FileText className="w-4 h-4 inline ml-2" />
              آخر تحديث: 1 نوفمبر 2025
            </p>
          </div>

          {/* Introduction */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
              <FileText className="w-8 h-8 text-pink-500 ml-3" />
              مقدمة
            </h2>
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <p className="text-gray-700 leading-relaxed mb-4">
                مرحباً بك في متجر Celia Fashion للأزياء النسائية الراقية. هذه الشروط والأحكام ("الشروط") تحكم استخدامك لموقعنا الإلكتروني وخدماتنا. باستخدامك للموقع أو تقديم طلب شراء، فإنك توافق على الالتزام بهذه الشروط.
              </p>
              <p className="text-gray-700 leading-relaxed">
                يرجى قراءة هذه الشروط بعناية قبل استخدام موقعنا. إذا لم توافق على أي جزء من هذه الشروط، فنرجو عدم استخدام موقعنا أو خدماتنا.
              </p>
            </div>
          </section>

          {/* Acceptance of Terms */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
              <Users className="w-8 h-8 text-pink-500 ml-3" />
              قبول الشروط
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
                <p className="text-blue-800 font-medium">
                  باستخدامك لموقع Celia Fashion أو تقديم أي طلب شراء، فإنك تؤكد أنك:
                </p>
              </div>
              
              <ul className="space-y-3 text-gray-700">
                <li>• <strong>بالغة قانونياً:</strong> تبلغين من العمر 18 عاماً أو أكثر، أو تحت إشراف ولي أمر</li>
                <li>• <strong>الأهلية القانونية:</strong> لديك الأهلية القانونية لإبرام العقود</li>
                <li>• <strong>معلومات صحيحة:</strong> تقدمين معلومات صحيحة ودقيقة</li>
                <li>• <strong>الالتزام بالقوانين:</strong> تلتزمين بجميع القوانين المحلية والدولية المعمول بها</li>
                <li>• <strong>استخدام مشروع:</strong> تستخدمين الموقع للأغراض المشروعة فقط</li>
              </ul>
            </div>
          </section>

          {/* Account Registration */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              تسجيل الحساب
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold text-pink-600 mb-4">مسؤولياتك</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• تقديم معلومات صحيحة ومحدثة</li>
                    <li>• الحفاظ على سرية كلمة المرور</li>
                    <li>• إشعارنا فوراً بأي استخدام غير مصرح به</li>
                    <li>• تحديث معلوماتك عند تغييرها</li>
                    <li>• عدم مشاركة حسابك مع آخرين</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-pink-600 mb-4">حقوقنا</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• تعليق أو إلغاء الحسابات المخالفة</li>
                    <li>• طلب معلومات إضافية للتحقق</li>
                    <li>• رفض تسجيل حسابات جديدة</li>
                    <li>• مراقبة النشاط المشبوه</li>
                    <li>• تطبيق إجراءات أمنية إضافية</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Products and Services */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
              <ShoppingBag className="w-8 h-8 text-pink-500 ml-3" />
              المنتجات والخدمات
            </h2>
            
            <div className="space-y-6">
              <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 text-pink-600">
                  1. وصف المنتجات
                </h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>نسعى لتقديم أوصاف دقيقة وصور واضحة لجميع منتجاتنا</li>
                  <li>قد تختلف الألوان قليلاً حسب إعدادات الشاشة</li>
                  <li>جميع المقاسات هي تقريبية وقد تختلف بهامش بسيط</li>
                  <li>نحتفظ بالحق في تحديث أوصاف المنتجات دون إشعار مسبق</li>
                </ul>
              </div>

              <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 text-pink-600">
                  2. التوفر والأسعار
                </h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>جميع الأسعار معروضة بالريال السعودي وتشمل ضريبة القيمة المضافة</li>
                  <li>نحتفظ بالحق في تغيير الأسعار دون إشعار مسبق</li>
                  <li>توفر المنتجات عرضة للتغيير حسب المخزون</li>
                  <li>في حالة عدم التوفر بعد الطلب، سيتم إشعارك وإعادة المبلغ كاملاً</li>
                </ul>
              </div>

              <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 text-pink-600">
                  3. طرق الدفع المقبولة
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <ul className="space-y-2 text-gray-700">
                    <li>• بطاقات الائتمان (فيزا، ماستركارد)</li>
                    <li>• مدى (البطاقات المحلية)</li>
                    <li>• التحويل البنكي</li>
                  </ul>
                  <ul className="space-y-2 text-gray-700">
                    <li>• الدفع عند الاستلام (في مناطق محددة)</li>
                    <li>• محافظ إلكترونية مختارة</li>
                    <li>• تقسيط مع البنوك الشريكة</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Orders and Payments */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              الطلبات والمدفوعات
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-semibold text-pink-600 mb-3">تأكيد الطلب</h4>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li>• مراجعة تفاصيل الطلب</li>
                    <li>• تأكيد عنوان التسليم</li>
                    <li>• اختيار طريقة الدفع</li>
                    <li>• إتمام عملية الدفع</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-pink-600 mb-3">معالجة الطلب</h4>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li>• تأكيد الطلب خلال 24 ساعة</li>
                    <li>• تحضير وتغليف المنتجات</li>
                    <li>• تحديد موعد التسليم</li>
                    <li>• إرسال رقم التتبع</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-pink-600 mb-3">التسليم والاستلام</h4>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li>• تسليم في الموعد المحدد</li>
                    <li>• فحص المنتجات عند الاستلام</li>
                    <li>• التوقيع على إيصال الاستلام</li>
                    <li>• الإبلاغ عن أي مشاكل فوراً</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* User Responsibilities */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              مسؤوليات المستخدم
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-semibold text-red-800 mb-3 flex items-center">
                  <AlertTriangle className="w-5 h-5 ml-2" />
                  الاستخدامات المحظورة
                </h3>
                <p className="text-red-700">يُمنع استخدام موقعنا للأغراض التالية:</p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-semibold text-gray-800 mb-3">أنشطة محظورة</h4>
                  <ul className="space-y-2 text-gray-700">
                    <li>• انتهاك القوانين المحلية أو الدولية</li>
                    <li>• محاولة اختراق أو تعطيل الموقع</li>
                    <li>• استخدام برامج ضارة أو فيروسات</li>
                    <li>• تقديم معلومات كاذبة أو مضللة</li>
                    <li>• انتهاك حقوق الملكية الفكرية</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-3">سلوك غير مقبول</h4>
                  <ul className="space-y-2 text-gray-700">
                    <li>• التحرش أو الإساءة للآخرين</li>
                    <li>• نشر محتوى غير لائق أو مسيء</li>
                    <li>• استخدام الموقع لأغراض تجارية أخرى</li>
                    <li>• محاولة الوصول لحسابات أخرى</li>
                    <li>• إرسال رسائل غير مرغوب فيها</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Intellectual Property */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              حقوق الملكية الفكرية
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold text-pink-600 mb-4">محتوى محمي</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• شعار وهوية Celia Fashion</li>
                    <li>• صور وأوصاف المنتجات</li>
                    <li>• تصميم وتخطيط الموقع</li>
                    <li>• النصوص والمحتوى المكتوب</li>
                    <li>• كافة العلامات التجارية</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-pink-600 mb-4">استخدام مسموح</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• التصفح والتسوق الشخصي</li>
                    <li>• طباعة صفحات للاستخدام الشخصي</li>
                    <li>• مشاركة روابط المنتجات</li>
                    <li>• كتابة تقييمات صادقة</li>
                    <li>• استخدام وسائل التواصل بشكل معقول</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Limitation of Liability */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              تحديد المسؤولية
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
                <p className="text-yellow-800 font-medium">
                  ⚖️ نحن نسعى لتقديم أفضل خدمة ممكنة، ولكن هناك حدود لمسؤوليتنا القانونية:
                </p>
              </div>
              
              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-gray-800 mb-3">ما نضمنه</h4>
                  <ul className="space-y-2 text-gray-700">
                    <li>• جودة المنتجات كما هو موصوف</li>
                    <li>• التسليم في المواعيد المتفق عليها</li>
                    <li>• خدمة عملاء متجاوبة ومفيدة</li>
                    <li>• حماية معلوماتك الشخصية</li>
                    <li>• الالتزام بسياسات الإرجاع والاستبدال</li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-semibold text-gray-800 mb-3">ما لا نتحمل مسؤوليته</h4>
                  <ul className="space-y-2 text-gray-700">
                    <li>• أضرار غير مباشرة أو تبعية</li>
                    <li>• فقدان الأرباح أو الفرص التجارية</li>
                    <li>• تأخير الشحن بسبب ظروف خارجة عن إرادتنا</li>
                    <li>• أعطال تقنية مؤقتة في الموقع</li>
                    <li>• قرارات شخصية خاطئة في الشراء</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Termination */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              إنهاء الخدمة
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold text-pink-600 mb-4">أسباب الإنهاء</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• انتهاك شروط الاستخدام</li>
                    <li>• نشاط احتيالي أو مشبوه</li>
                    <li>• عدم الدفع المتكرر</li>
                    <li>• إساءة استخدام الخدمة</li>
                    <li>• طلب من العميل نفسه</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-pink-600 mb-4">إجراءات الإنهاء</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• إشعار مسبق (عند الإمكان)</li>
                    <li>• إنهاء الطلبات المعلقة</li>
                    <li>• استرداد المبالغ المستحقة</li>
                    <li>• حذف البيانات الشخصية (عند الطلب)</li>
                    <li>• إمكانية الاستئناف في بعض الحالات</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Governing Law */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              القانون الحاكم
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="text-center">
                <Scale className="w-16 h-16 text-pink-500 mx-auto mb-6" />
                <h3 className="text-xl font-semibold text-gray-800 mb-4">
                  النظام القانوني السعودي
                </h3>
                <p className="text-gray-700 leading-relaxed max-w-2xl mx-auto">
                  تخضع هذه الشروط والأحكام وتفسر وفقاً لقوانين المملكة العربية السعودية. أي نزاع قانوني يتم حله من خلال المحاكم المختصة في المملكة العربية السعودية. نسعى دائماً لحل أي خلافات ودياً قبل اللجوء للمحاكم.
                </p>
              </div>
            </div>
          </section>

          {/* Contact Information */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              تواصل معنا
            </h2>
            
            <div className="bg-gradient-to-r from-pink-500 to-rose-400 p-8 rounded-xl text-white">
              <p className="text-lg mb-6">
                إذا كان لديك أي أسئلة حول شروط الاستخدام أو تحتاجين لتوضيح أي نقطة، فلا تترددي في التواصل معنا:
              </p>
              
              <div className="grid md:grid-cols-3 gap-6">
                <div className="flex items-center">
                  <Mail className="w-6 h-6 ml-3" />
                  <div>
                    <p className="font-semibold">البريد الإلكتروني</p>
                    <p>legal@celiaFashion.com</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Phone className="w-6 h-6 ml-3" />
                  <div>
                    <p className="font-semibold">الهاتف</p>
                    <p>+966 11 123 4567</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <MapPin className="w-6 h-6 ml-3" />
                  <div>
                    <p className="font-semibold">العنوان</p>
                    <p>الرياض، المملكة العربية السعودية</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Changes to Terms */}
          <section className="mb-12">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-amber-800 mb-3">تعديل الشروط</h3>
              <p className="text-amber-700">
                نحتفظ بالحق في تعديل هذه الشروط والأحكام في أي وقت. سيتم إشعارك بأي تغييرات جوهرية عبر البريد الإلكتروني أو إشعار على الموقع. استمرار استخدامك للموقع بعد التعديلات يعني موافقتك على الشروط الجديدة.
              </p>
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
            <Link href="/return-policy" className="text-pink-600 hover:text-pink-800 font-medium">
              سياسة الإرجاع
            </Link>
            <Link href="/shipping-info" className="text-pink-600 hover:text-pink-800 font-medium">
              معلومات الشحن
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

export default TermsConditions;