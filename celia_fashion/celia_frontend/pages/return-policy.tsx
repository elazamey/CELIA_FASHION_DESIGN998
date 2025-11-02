import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { RotateCcw, Clock, CheckCircle, XCircle, Package, CreditCard, Phone, Mail, MapPin } from 'lucide-react';

const ReturnPolicy = () => {
  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50">
      <Head>
        <title>سياسة الإرجاع والاستبدال - Celia Fashion | إرجاع واستبدال سهل ومضمون</title>
        <meta name="description" content="تعرفي على سياسة الإرجاع والاستبدال في متجر Celia Fashion. نوفر إرجاع واستبدال مجاني خلال 14 يوم مع ضمان استرداد كامل للمبلغ أو استبدال فوري." />
        <meta name="keywords" content="سياسة الإرجاع, الاستبدال, استرداد المبلغ, إرجاع مجاني, Celia Fashion, ضمان الجودة" />
        <meta property="og:title" content="سياسة الإرجاع والاستبدال - Celia Fashion" />
        <meta property="og:description" content="إرجاع واستبدال مجاني خلال 14 يوم مع ضمان استرداد كامل للمبلغ في متجر Celia Fashion." />
        <meta property="og:type" content="website" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://celiaFashion.com/return-policy" />
      </Head>

      {/* Header Section */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-400 py-16">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <RotateCcw className="w-16 h-16 text-white mx-auto mb-6" />
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              سياسة الإرجاع والاستبدال
            </h1>
            <p className="text-xl text-emerald-100 max-w-3xl mx-auto">
              نضمن لك تجربة تسوق مريحة مع إمكانية الإرجاع والاستبدال المجاني خلال 14 يوم
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Breadcrumb */}
        <nav className="mb-8">
          <ol className="flex space-x-2 text-sm text-gray-600">
            <li><Link href="/" className="hover:text-pink-600">الرئيسية</Link></li>
            <li className="before:content-['/'] before:mx-2">سياسة الإرجاع والاستبدال</li>
          </ol>
        </nav>

        <div className="max-w-4xl mx-auto">
          {/* Policy Highlights */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 text-center">
              <Clock className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">14 يوم</h3>
              <p className="text-gray-600">فترة إرجاع مجانية</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 text-center">
              <CreditCard className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">استرداد كامل</h3>
              <p className="text-gray-600">للمبلغ المدفوع</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 text-center">
              <Package className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">شحن مجاني</h3>
              <p className="text-gray-600">للإرجاع والاستبدال</p>
            </div>
          </div>

          {/* Return Conditions */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
              <CheckCircle className="w-8 h-8 text-emerald-500 ml-3" />
              شروط الإرجاع والاستبدال
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6 mb-6">
                <p className="text-emerald-800 font-medium">
                  ✅ نحن ملتزمون بتقديم أفضل تجربة تسوق، لذلك نوفر سياسة إرجاع مرنة وسهلة
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold text-emerald-600 mb-4">المنتجات القابلة للإرجاع</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• جميع الملابس والأزياء النسائية</li>
                    <li>• الأحذية والحقائب</li>
                    <li>• الإكسسوارات والمجوهرات</li>
                    <li>• منتجات العناية والجمال المختومة</li>
                    <li>• الأوشحة والطرح</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-emerald-600 mb-4">شروط الإرجاع الأساسية</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• إرجاع خلال 14 يوم من تاريخ الاستلام</li>
                    <li>• المنتج في حالة جديدة تماماً</li>
                    <li>• الملصقات والتاجات الأصلية موجودة</li>
                    <li>• عدم استخدام أو تلف المنتج</li>
                    <li>• التغليف الأصلي محفوظ</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Non-Returnable Items */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
              <XCircle className="w-8 h-8 text-red-500 ml-3" />
              المنتجات غير القابلة للإرجاع
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
                <p className="text-red-800 font-medium">
                  ⚠️ لأسباب صحية وأمنية، بعض المنتجات غير قابلة للإرجاع أو الاستبدال
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold text-red-600 mb-4">منتجات العناية الشخصية</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• منتجات العناية بالبشرة المفتوحة</li>
                    <li>• مستحضرات التجميل المستخدمة</li>
                    <li>• منتجات العطور المفتوحة</li>
                    <li>• كريمات ولوشن الجسم المستخدمة</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-red-600 mb-4">منتجات مخصصة</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• الملابس المفصلة خصيصاً</li>
                    <li>• المنتجات المطرزة بالاسم</li>
                    <li>• التصاميم المخصصة للعميل</li>
                    <li>• المنتجات المعدلة أو المخيطة</li>
                  </ul>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-yellow-800">
                  <strong>ملاحظة:</strong> في حالة عيب في التصنيع أو خطأ في الطلب، يمكن إرجاع أو استبدال جميع المنتجات حتى لو كانت من الفئات المذكورة أعلاه.
                </p>
              </div>
            </div>
          </section>

          {/* Return Process */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              خطوات الإرجاع والاستبدال
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="grid md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="bg-emerald-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl font-bold text-emerald-600">1</span>
                  </div>
                  <h4 className="font-semibold text-gray-800 mb-2">طلب الإرجاع</h4>
                  <p className="text-gray-600 text-sm">تواصل معنا عبر الهاتف أو البريد الإلكتروني لطلب الإرجاع</p>
                </div>
                <div className="text-center">
                  <div className="bg-emerald-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl font-bold text-emerald-600">2</span>
                  </div>
                  <h4 className="font-semibold text-gray-800 mb-2">التحقق والموافقة</h4>
                  <p className="text-gray-600 text-sm">نراجع طلبك ونرسل تأكيد الموافقة مع تعليمات التعبئة</p>
                </div>
                <div className="text-center">
                  <div className="bg-emerald-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl font-bold text-emerald-600">3</span>
                  </div>
                  <h4 className="font-semibold text-gray-800 mb-2">إرسال المنتج</h4>
                  <p className="text-gray-600 text-sm">نرسل مندوب لاستلام المنتج من منزلك مجاناً</p>
                </div>
                <div className="text-center">
                  <div className="bg-emerald-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl font-bold text-emerald-600">4</span>
                  </div>
                  <h4 className="font-semibold text-gray-800 mb-2">المعالجة</h4>
                  <p className="text-gray-600 text-sm">نفحص المنتج ونعالج الاسترداد أو الاستبدال خلال 3-5 أيام</p>
                </div>
              </div>
            </div>
          </section>

          {/* Refund Information */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
              <CreditCard className="w-8 h-8 text-emerald-500 ml-3" />
              معلومات الاسترداد
            </h2>
            
            <div className="space-y-6">
              <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 text-emerald-600">
                  مواعيد الاسترداد
                </h3>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="border-r border-gray-200 pr-6">
                    <h4 className="font-semibold text-gray-800 mb-2">بطاقات الائتمان</h4>
                    <p className="text-gray-600">3-5 أيام عمل</p>
                  </div>
                  <div className="border-r border-gray-200 pr-6">
                    <h4 className="font-semibold text-gray-800 mb-2">مدى والبطاقات المحلية</h4>
                    <p className="text-gray-600">1-3 أيام عمل</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">الدفع عند الاستلام</h4>
                    <p className="text-gray-600">تحويل بنكي خلال 5-7 أيام</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-4 text-emerald-600">
                  أنواع الاسترداد
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-3">استرداد كامل</h4>
                    <ul className="space-y-2 text-gray-700">
                      <li>• منتج معيب أو تالف</li>
                      <li>• خطأ في الطلب من جانبنا</li>
                      <li>• المنتج لا يطابق الوصف</li>
                      <li>• إلغاء في الوقت المناسب</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-3">استرداد جزئي</h4>
                    <ul className="space-y-2 text-gray-700">
                      <li>• منتج مستخدم بشكل محدود</li>
                      <li>• نقص في الإكسسوارات</li>
                      <li>• تلف طفيف من العميل</li>
                      <li>• إرجاع بعد انتهاء المدة (حالات خاصة)</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Exchange Information */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              خدمة الاستبدال
            </h2>
            
            <div className="bg-white p-8 rounded-xl shadow-md border border-gray-100">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold text-emerald-600 mb-4">استبدال المقاس</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• مجاني لجميع الملابس</li>
                    <li>• يتم خلال 2-3 أيام عمل</li>
                    <li>• توصيل مجاني للمنتج الجديد</li>
                    <li>• إمكانية تجربة قبل تأكيد الاستبدال</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-emerald-600 mb-4">استبدال اللون</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• متاح حسب توفر المخزون</li>
                    <li>• نفس السعر أو دفع الفرق</li>
                    <li>• نفس نوع وموديل المنتج</li>
                    <li>• تأكيد التوفر قبل الاستبدال</li>
                  </ul>
                </div>
              </div>
              
              <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-3">خدمة الاستبدال السريع</h4>
                <p className="text-blue-700">
                  في المدن الرئيسية، نوفر خدمة استبدال في نفس اليوم للطلبات المؤكدة قبل الساعة 12 ظهراً. تواصل معنا لمعرفة إذا كانت منطقتك مشمولة بهذه الخدمة.
                </p>
              </div>
            </div>
          </section>

          {/* Quality Guarantee */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              ضمان الجودة
            </h2>
            
            <div className="bg-gradient-to-r from-emerald-500 to-teal-400 p-8 rounded-xl text-white">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center">
                  <CheckCircle className="w-12 h-12 mx-auto mb-4" />
                  <h4 className="font-semibold mb-2">ضمان الجودة</h4>
                  <p className="text-emerald-100">جميع منتجاتنا تخضع لفحص دقيق للجودة قبل الشحن</p>
                </div>
                <div className="text-center">
                  <Package className="w-12 h-12 mx-auto mb-4" />
                  <h4 className="font-semibold mb-2">تغليف آمن</h4>
                  <p className="text-emerald-100">نستخدم أفضل مواد التغليف لضمان وصول منتجك بحالة مثالية</p>
                </div>
                <div className="text-center">
                  <RotateCcw className="w-12 h-12 mx-auto mb-4" />
                  <h4 className="font-semibold mb-2">ضمان الرضا</h4>
                  <p className="text-emerald-100">رضاك هو أولويتنا، وإلا فإن المال يُرد بالكامل</p>
                </div>
              </div>
            </div>
          </section>

          {/* Special Cases */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              حالات خاصة
            </h2>
            
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-lg font-semibold text-emerald-600 mb-3">منتج تالف عند الوصول</h3>
                <p className="text-gray-700 mb-3">إذا وصل المنتج تالفاً أو معيباً:</p>
                <ul className="space-y-1 text-gray-700">
                  <li>• اتصل بنا فوراً (خلال 24 ساعة)</li>
                  <li>• التقط صور للمنتج والتلف</li>
                  <li>• لا تستخدم المنتج</li>
                  <li>• سنقوم بالاستبدال الفوري أو الاسترداد الكامل</li>
                </ul>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-lg font-semibold text-emerald-600 mb-3">خطأ في الطلب</h3>
                <p className="text-gray-700 mb-3">إذا أرسلنا منتجاً خاطئاً:</p>
                <ul className="space-y-1 text-gray-700">
                  <li>• استبدال فوري ومجاني</li>
                  <li>• نتحمل تكلفة الشحن بالكامل</li>
                  <li>• أولوية في المعالجة</li>
                  <li>• تعويض إضافي عن الإزعاج</li>
                </ul>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                <h3 className="text-lg font-semibold text-emerald-600 mb-3">حالات طارئة</h3>
                <p className="text-gray-700 mb-3">في الحالات الطارئة (زواج، مناسبات خاصة):</p>
                <ul className="space-y-1 text-gray-700">
                  <li>• معالجة سريعة خلال 24 ساعة</li>
                  <li>• توصيل سريع للبديل</li>
                  <li>• حلول مرنة حسب الحاجة</li>
                  <li>• دعم شخصي من مدير حساب</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Contact Information */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              تواصل مع قسم الإرجاع
            </h2>
            
            <div className="bg-gradient-to-r from-pink-500 to-rose-400 p-8 rounded-xl text-white">
              <p className="text-lg mb-6">
                لطلب إرجاع أو استبدال، أو إذا كان لديك أي استفسار، تواصل معنا:
              </p>
              
              <div className="grid md:grid-cols-3 gap-6">
                <div className="flex items-center">
                  <Mail className="w-6 h-6 ml-3" />
                  <div>
                    <p className="font-semibold">البريد الإلكتروني</p>
                    <p>returns@celiaFashion.com</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Phone className="w-6 h-6 ml-3" />
                  <div>
                    <p className="font-semibold">هاتف الإرجاع</p>
                    <p>+966 11 123 4567</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Clock className="w-6 h-6 ml-3" />
                  <div>
                    <p className="font-semibold">ساعات العمل</p>
                    <p>9 صباحاً - 9 مساءً (يومياً)</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Important Note */}
          <section className="mb-12">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-amber-800 mb-3">ملاحظة مهمة</h3>
              <p className="text-amber-700">
                نحن نسعى لجعل عملية الإرجاع والاستبدال سهلة ومريحة قدر الإمكان. إذا كان لديك أي ظروف خاصة أو طلبات غير عادية، فلا تترددي في التواصل معنا. فريق خدمة العملاء لدينا مدرب للتعامل مع كل حالة بمرونة وتفهم.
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
            <Link href="/terms-conditions" className="text-pink-600 hover:text-pink-800 font-medium">
              شروط الاستخدام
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

export default ReturnPolicy;