import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Shield, User, Lock, Eye, FileText, Phone, Mail, MapPin } from 'lucide-react';

const PrivacyPolicy = () => {
  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50">
      <Head>
        <title>سياسة الخصوصية - Celia Fashion | حماية بياناتك في مقدمة أولوياتنا</title>
        <meta name="description" content="اطلعي على سياسة الخصوصية الشاملة لمتجر Celia Fashion. نحن ملتزمون بحماية خصوصيتك وأمان بياناتك الشخصية وفقاً لأعلى معايير الأمان الدولية." />
        <meta name="keywords" content="سياسة الخصوصية, حماية البيانات, أمان المعلومات, خصوصية العملاء, Celia Fashion, متجر أزياء نسائية" />
        <meta property="og:title" content="سياسة الخصوصية - Celia Fashion" />
        <meta property="og:description" content="نحن في Celia Fashion ملتزمون بحماية خصوصيتك وأمان بياناتك. اطلعي على سياستنا الشاملة لحماية البيانات." />
        <meta property="og:type" content="website" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://celiaFashion.com/privacy-policy" />
      </Head>

      {/* Header Section */}
      <div className="bg-gradient-to-r from-pink-500 to-rose-400 py-16">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <Shield className="w-16 h-16 text-white mx-auto mb-6" />
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              سياسة الخصوصية
            </h1>
            <p className="text-xl text-pink-100 max-w-3xl mx-auto">
              نحن في Celia Fashion ملتزمون بحماية خصوصيتك وأمان بياناتك الشخصية وفقاً لأعلى معايير الأمان الدولية
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Breadcrumb */}
        <nav className="mb-8">
          <ol className="flex space-x-2 text-sm text-gray-600">
            <li><Link href="/" className="hover:text-pink-600">الرئيسية</Link></li>
            <li className="before:content-['/'] before:mx-2">سياسة الخصوصية</li>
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
              <Eye className="w-8 h-8 text-pink-500 ml-3" />
              مقدمة
            </h2>
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <p className="text-gray-700 leading-relaxed mb-4">
                مرحباً بك في متجر Celia Fashion للأزياء النسائية الراقية. نحن نقدر ثقتك بنا ونلتزم بحماية خصوصيتك وأمان معلوماتك الشخصية. تحدد هذه السياسة كيفية جمعنا واستخدامنا وحمايتنا وتبادلنا لمعلوماتك الشخصية عند استخدامك لموقعنا الإلكتروني وخدماتنا.
              </p>
              <p className="text-gray-700 leading-relaxed">
                من خلال استخدام موقعنا الإلكتروني أو خدماتنا، فإنك توافق على جمع واستخدام معلوماتك وفقاً لهذه السياسة. إذا لم توافق على أي جزء من هذه السياسة، فنرجو عدم استخدام موقعنا أو خدماتنا.
              </p>
            </div>
          </section>

          {/* Information We Collect */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
              <User className="w-8 h-8 text-pink-500 ml-3" />
              المعلومات التي نجمعها
            </h2>
            
            <div className="space-y-6">
              <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 text-pink-600">
                  1. المعلومات الشخصية
                </h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>الاسم الكامل</li>
                  <li>عنوان البريد الإلكتروني</li>
                  <li>رقم الهاتف المحمول</li>
                  <li>عنوان التسليم والفوترة</li>
                  <li>تاريخ الميلاد (اختياري)</li>
                  <li>الجنس (اختياري)</li>
                </ul>
              </div>

              <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 text-pink-600">
                  2. معلومات الدفع
                </h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>تفاصيل بطاقة الائتمان أو الخصم (مشفرة وآمنة)</li>
                  <li>تاريخ انتهاء البطاقة</li>
                  <li>عنوان الفوترة</li>
                  <li>تاريخ ووقت المعاملات</li>
                </ul>
              </div>

              <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 text-pink-600">
                  3. معلومات الاستخدام
                </h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>عنوان IP الخاص بك</li>
                  <li>نوع المتصفح ونسخته</li>
                  <li>نظام التشغيل</li>
                  <li>الصفحات التي تزورها على موقعنا</li>
                  <li>الوقت المستغرق في كل صفحة</li>
                  <li>مصدر الزيارة (محرك البحث، موقع آخر، إلخ)</li>
                </ul>
              </div>

              <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 text-pink-600">
                  4. ملفات تعريف الارتباط (Cookies)
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  نستخدم ملفات تعريف الارتباط لتحسين تجربة التسوق الخاصة بك، وحفظ تفضيلاتك، وتحليل حركة المرور على الموقع. يمكنك تعطيل ملفات تعريف الارتباط من إعدادات متصفحك، ولكن قد يؤثر ذلك على بعض وظائف الموقع.
                </p>
              </div>
            </div>
          </section>

          {/* How We Use Information */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
              <Lock className="w-8 h-8 text-pink-500 ml-3" />
              كيف نستخدم معلوماتك
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-pink-600 mb-4">أغراض أساسية</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• معالجة وتنفيذ طلباتك</li>
                    <li>• تأكيد وتتبع الشحنات</li>
                    <li>• معالجة المدفوعات والمبالغ المستردة</li>
                    <li>• تقديم خدمة العملاء والدعم الفني</li>
                    <li>• إرسال تأكيدات وتحديثات الطلبات</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-pink-600 mb-4">أغراض تحسين الخدمة</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• تخصيص تجربة التسوق</li>
                    <li>• إرسال عروض وخصومات مخصصة</li>
                    <li>• تحليل اتجاهات التسوق والسلوك</li>
                    <li>• تحسين منتجاتنا وخدماتنا</li>
                    <li>• منع الاحتيال والأنشطة المشبوهة</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Information Sharing */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              مشاركة المعلومات
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="bg-rose-50 border border-rose-200 rounded-lg p-4 mb-6">
                <p className="text-rose-800 font-medium">
                  🔒 نحن لا نبيع أو نؤجر أو نتاجر بمعلوماتك الشخصية لأطراف ثالثة لأغراض تسويقية.
                </p>
              </div>
              
              <h3 className="text-lg font-semibold text-pink-600 mb-4">نشارك معلوماتك فقط في الحالات التالية:</h3>
              <ul className="space-y-3 text-gray-700">
                <li>• <strong>مقدمي الخدمات الموثوقين:</strong> شركات الشحن، بوابات الدفع، خدمات التحليلات</li>
                <li>• <strong>المتطلبات القانونية:</strong> عند الطلب من السلطات القانونية أو المحاكم</li>
                <li>• <strong>حماية الحقوق:</strong> لحماية حقوقنا القانونية أو سلامة عملائنا</li>
                <li>• <strong>عمليات الأعمال:</strong> في حالة اندماج أو بيع أو تحويل أصول الشركة</li>
                <li>• <strong>الموافقة الصريحة:</strong> عندما تمنحين موافقة صريحة لمشاركة معلومات محددة</li>
              </ul>
            </div>
          </section>

          {/* Data Security */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              أمان البيانات
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold text-pink-600 mb-4">تدابير الحماية التقنية</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• تشفير SSL/TLS لجميع البيانات</li>
                    <li>• خوادم آمنة ومحمية</li>
                    <li>• تحديثات أمنية منتظمة</li>
                    <li>• مراقبة أمنية على مدار الساعة</li>
                    <li>• نسخ احتياطية مشفرة</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-pink-600 mb-4">تدابير الحماية الإدارية</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• وصول محدود للموظفين المعتمدين</li>
                    <li>• تدريب منتظم على أمان البيانات</li>
                    <li>• اتفاقيات سرية مع جميع الموظفين</li>
                    <li>• مراجعات أمنية دورية</li>
                    <li>• سياسات صارمة لإدارة البيانات</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Your Rights */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              حقوقك
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="border-r-4 border-pink-500 pr-4">
                    <h4 className="font-semibold text-gray-800">الوصول والتصحيح</h4>
                    <p className="text-gray-600">يحق لك الاطلاع على معلوماتك الشخصية وتصحيح أي أخطاء</p>
                  </div>
                  <div className="border-r-4 border-pink-500 pr-4">
                    <h4 className="font-semibold text-gray-800">الحذف</h4>
                    <p className="text-gray-600">يمكنك طلب حذف معلوماتك (مع مراعاة المتطلبات القانونية)</p>
                  </div>
                  <div className="border-r-4 border-pink-500 pr-4">
                    <h4 className="font-semibold text-gray-800">المحمولية</h4>
                    <p className="text-gray-600">يحق لك الحصول على نسخة من بياناتك بصيغة قابلة للقراءة</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="border-r-4 border-pink-500 pr-4">
                    <h4 className="font-semibold text-gray-800">إلغاء الاشتراك</h4>
                    <p className="text-gray-600">يمكنك إلغاء الاشتراك من الرسائل التسويقية في أي وقت</p>
                  </div>
                  <div className="border-r-4 border-pink-500 pr-4">
                    <h4 className="font-semibold text-gray-800">تقييد المعالجة</h4>
                    <p className="text-gray-600">يمكنك طلب تقييد كيفية استخدام معلوماتك</p>
                  </div>
                  <div className="border-r-4 border-pink-500 pr-4">
                    <h4 className="font-semibold text-gray-800">الاعتراض</h4>
                    <p className="text-gray-600">يحق لك الاعتراض على معالجة معلوماتك لأغراض تسويقية</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Data Retention */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              الاحتفاظ بالبيانات
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <p className="text-gray-700 leading-relaxed mb-6">
                نحتفظ بمعلوماتك الشخصية فقط طالما كان ذلك ضرورياً لتحقيق الأغراض المحددة في هذه السياسة أو كما هو مطلوب بموجب القانون.
              </p>
              
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="bg-pink-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <User className="w-8 h-8 text-pink-600" />
                  </div>
                  <h4 className="font-semibold text-gray-800 mb-2">معلومات الحساب</h4>
                  <p className="text-gray-600">طالما كان حسابك نشطاً أو حسب الحاجة لتقديم الخدمات</p>
                </div>
                <div className="text-center">
                  <div className="bg-pink-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8 text-pink-600" />
                  </div>
                  <h4 className="font-semibold text-gray-800 mb-2">معلومات المعاملات</h4>
                  <p className="text-gray-600">7 سنوات أو حسب المتطلبات المحاسبية والقانونية</p>
                </div>
                <div className="text-center">
                  <div className="bg-pink-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <Eye className="w-8 h-8 text-pink-600" />
                  </div>
                  <h4 className="font-semibold text-gray-800 mb-2">بيانات الاستخدام</h4>
                  <p className="text-gray-600">سنتان من تاريخ آخر نشاط أو زيارة للموقع</p>
                </div>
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
                إذا كان لديك أي أسئلة حول سياسة الخصوصية أو كيفية تعاملنا مع معلوماتك، فلا تترددي في التواصل معنا:
              </p>
              
              <div className="grid md:grid-cols-3 gap-6">
                <div className="flex items-center">
                  <Mail className="w-6 h-6 ml-3" />
                  <div>
                    <p className="font-semibold">البريد الإلكتروني</p>
                    <p>privacy@celiaFashion.com</p>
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

          {/* Updates */}
          <section className="mb-12">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-amber-800 mb-3">تحديثات السياسة</h3>
              <p className="text-amber-700">
                قد نحدث هذه السياسة من وقت لآخر. سيتم إشعارك بأي تغييرات جوهرية عبر البريد الإلكتروني أو إشعار على الموقع. ننصحك بمراجعة هذه الصفحة بانتظام للبقاء على اطلاع بأحدث ممارساتنا.
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="bg-gray-100 py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-6">
            <Link href="/terms-conditions" className="text-pink-600 hover:text-pink-800 font-medium">
              شروط الاستخدام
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

export default PrivacyPolicy;