import React, { useState } from 'react';
import Head from 'next/head';
import { Ruler, Users, HelpCircle, Shirt, Gauge, Calculator } from 'lucide-react';

export default function SizeGuide() {
  const [activeTab, setActiveTab] = useState('dresses');

  const sizeCharts = {
    dresses: {
      title: 'العباءات والفساتين',
      measurements: ['الصدر', 'الخصر', 'الأرداف', 'الطول'],
      sizes: [
        { size: 'XS', saudi: '34', chest: '80-84', waist: '60-64', hips: '86-90', length: '140-145' },
        { size: 'S', saudi: '36', chest: '84-88', waist: '64-68', hips: '90-94', length: '145-150' },
        { size: 'M', saudi: '38', chest: '88-92', waist: '68-72', hips: '94-98', length: '150-155' },
        { size: 'L', saudi: '40', chest: '92-96', waist: '72-76', hips: '98-102', length: '155-160' },
        { size: 'XL', saudi: '42', chest: '96-100', waist: '76-80', hips: '102-106', length: '160-165' },
        { size: 'XXL', saudi: '44', chest: '100-104', waist: '80-84', hips: '106-110', length: '165-170' }
      ]
    },
    tops: {
      title: 'القمصان والبلوزات',
      measurements: ['الصدر', 'الخصر', 'طول الكم', 'طول القميص'],
      sizes: [
        { size: 'XS', saudi: '34', chest: '80-84', waist: '60-64', sleeve: '58-60', length: '60-65' },
        { size: 'S', saudi: '36', chest: '84-88', waist: '64-68', sleeve: '60-62', length: '65-70' },
        { size: 'M', saudi: '38', chest: '88-92', waist: '68-72', sleeve: '62-64', length: '70-75' },
        { size: 'L', saudi: '40', chest: '92-96', waist: '72-76', sleeve: '64-66', length: '75-80' },
        { size: 'XL', saudi: '42', chest: '96-100', waist: '76-80', sleeve: '66-68', length: '80-85' },
        { size: 'XXL', saudi: '44', chest: '100-104', waist: '80-84', sleeve: '68-70', length: '85-90' }
      ]
    },
    pants: {
      title: 'البناطيل والتنانير',
      measurements: ['الخصر', 'الأرداف', 'الفخذ', 'الطول'],
      sizes: [
        { size: 'XS', saudi: '34', waist: '60-64', hips: '86-90', thigh: '50-54', length: '100-105' },
        { size: 'S', saudi: '36', waist: '64-68', hips: '90-94', thigh: '54-58', length: '105-110' },
        { size: 'M', saudi: '38', waist: '68-72', hips: '94-98', thigh: '58-62', length: '110-115' },
        { size: 'L', saudi: '40', waist: '72-76', hips: '98-102', thigh: '62-66', length: '115-120' },
        { size: 'XL', saudi: '42', waist: '76-80', hips: '102-106', thigh: '66-70', length: '120-125' },
        { size: 'XXL', saudi: '44', waist: '80-84', hips: '106-110', thigh: '70-74', length: '125-130' }
      ]
    }
  };

  const measurementTips = [
    {
      icon: <Ruler className="w-6 h-6" />,
      title: 'استخدمي شريط القياس المرن',
      description: 'تأكدي من استخدام شريط قياس مرن وأن يكون مستقيماً أثناء القياس'
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: 'اطلبي المساعدة',
      description: 'من الأفضل أن يساعدك شخص آخر في أخذ القياسات للحصول على نتائج دقيقة'
    },
    {
      icon: <Shirt className="w-6 h-6" />,
      title: 'ارتدي ملابس مناسبة',
      description: 'ارتدي ملابس داخلية مناسبة أو ملابس ضيقة أثناء أخذ القياسات'
    },
    {
      icon: <Gauge className="w-6 h-6" />,
      title: 'لا تشدي أو ترخي الشريط',
      description: 'يجب أن يكون شريط القياس مريحاً، لا مشدوداً جداً ولا مرتخياً'
    }
  ];

  const measurementSteps = [
    {
      area: 'محيط الصدر',
      instruction: 'ضعي شريط القياس حول أوسع جزء من الصدر، مروراً بالظهر وتحت الإبطين',
      tip: 'تنفسي بشكل طبيعي أثناء القياس'
    },
    {
      area: 'محيط الخصر',
      instruction: 'ضعي شريط القياس حول أضيق جزء من الخصر، عادة فوق السرة بقليل',
      tip: 'قفي بشكل مستقيم ولا تشفطي بطنك'
    },
    {
      area: 'محيط الأرداف',
      instruction: 'ضعي شريط القياس حول أوسع جزء من الأرداف والمؤخرة',
      tip: 'تأكدي أن قدميك متقاربتان أثناء القياس'
    },
    {
      area: 'طول الجسم',
      instruction: 'قيسي من أعلى الكتف حتى النقطة المرغوبة (الكاحل للفساتين الطويلة)',
      tip: 'قفي بوضعية مستقيمة وانظري للأمام'
    }
  ];

  const internationalSizes = [
    { region: 'السعودية/الخليج', xs: '34', s: '36', m: '38', l: '40', xl: '42', xxl: '44' },
    { region: 'أوروبا', xs: '32', s: '34', m: '36', l: '38', xl: '40', xxl: '42' },
    { region: 'أمريكا', xs: '0-2', s: '4-6', m: '8-10', l: '12-14', xl: '16-18', xxl: '20-22' },
    { region: 'المملكة المتحدة', xs: '4-6', s: '8-10', m: '12-14', l: '16-18', xl: '20-22', xxl: '24-26' }
  ];

  return (
    <>
      <Head>
        <title>دليل المقاسات - Celia Fashion</title>
        <meta name="description" content="دليل شامل لاختيار المقاس المناسب في Celia Fashion. تعرفي على جداول المقاسات وطريقة أخذ القياسات الصحيحة للعباءات والفساتين والملابس النسائية." />
        <meta name="keywords" content="دليل المقاسات, جدول المقاسات, قياس الملابس, مقاسات العباءات, مقاسات الفساتين, سيليا فاشن" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href="https://celiafashion.com/size-guide" />
        
        {/* Open Graph */}
        <meta property="og:title" content="دليل المقاسات - Celia Fashion" />
        <meta property="og:description" content="دليل شامل لاختيار المقاس المناسب في Celia Fashion" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://celiafashion.com/size-guide" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="دليل المقاسات - Celia Fashion" />
        <meta name="twitter:description" content="دليل شامل لاختيار المقاس المناسب" />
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
                <li className="text-gray-600">دليل المقاسات</li>
              </ol>
            </nav>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-pink-500 to-orange-400 rounded-full mb-6">
              <Ruler className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">دليل المقاسات</h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              اختاري المقاس المناسب لك باستخدام دليلنا الشامل. نساعدك في الحصول على القياس المثالي لجميع قطع الملابس
            </p>
          </div>

          {/* Quick Size Converter */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-12 border border-pink-100">
            <div className="flex items-center mb-6">
              <Calculator className="w-8 h-8 text-pink-500 ml-3" />
              <h2 className="text-2xl font-bold text-gray-900">محول المقاسات العالمي</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gradient-to-r from-pink-50 to-orange-50">
                    <th className="border border-pink-200 px-4 py-3 text-right">المنطقة</th>
                    <th className="border border-pink-200 px-4 py-3 text-center">XS</th>
                    <th className="border border-pink-200 px-4 py-3 text-center">S</th>
                    <th className="border border-pink-200 px-4 py-3 text-center">M</th>
                    <th className="border border-pink-200 px-4 py-3 text-center">L</th>
                    <th className="border border-pink-200 px-4 py-3 text-center">XL</th>
                    <th className="border border-pink-200 px-4 py-3 text-center">XXL</th>
                  </tr>
                </thead>
                <tbody>
                  {internationalSizes.map((region, index) => (
                    <tr key={index} className="hover:bg-pink-25 transition-colors">
                      <td className="border border-pink-200 px-4 py-3 font-semibold text-gray-800">{region.region}</td>
                      <td className="border border-pink-200 px-4 py-3 text-center">{region.xs}</td>
                      <td className="border border-pink-200 px-4 py-3 text-center">{region.s}</td>
                      <td className="border border-pink-200 px-4 py-3 text-center">{region.m}</td>
                      <td className="border border-pink-200 px-4 py-3 text-center">{region.l}</td>
                      <td className="border border-pink-200 px-4 py-3 text-center">{region.xl}</td>
                      <td className="border border-pink-200 px-4 py-3 text-center">{region.xxl}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Size Charts Tabs */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-12 border border-pink-100">
            <div className="border-b border-pink-100">
              <nav className="flex space-x-4 space-x-reverse p-6">
                {Object.entries(sizeCharts).map(([key, chart]) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key)}
                    className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                      activeTab === key
                        ? 'bg-gradient-to-r from-pink-500 to-orange-400 text-white shadow-lg'
                        : 'bg-pink-50 text-pink-600 hover:bg-pink-100'
                    }`}
                  >
                    {chart.title}
                  </button>
                ))}
              </nav>
            </div>

            <div className="p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">{sizeCharts[activeTab].title}</h3>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gradient-to-r from-pink-50 to-orange-50">
                      <th className="border border-pink-200 px-4 py-3 text-center">المقاس العالمي</th>
                      <th className="border border-pink-200 px-4 py-3 text-center">المقاس السعودي</th>
                      {sizeCharts[activeTab].measurements.map((measurement, index) => (
                        <th key={index} className="border border-pink-200 px-4 py-3 text-center">{measurement} (سم)</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sizeCharts[activeTab].sizes.map((sizeData, index) => (
                      <tr key={index} className="hover:bg-pink-25 transition-colors">
                        <td className="border border-pink-200 px-4 py-3 text-center font-bold text-pink-600">
                          {sizeData.size}
                        </td>
                        <td className="border border-pink-200 px-4 py-3 text-center font-semibold">
                          {sizeData.saudi}
                        </td>
                        <td className="border border-pink-200 px-4 py-3 text-center">{sizeData.chest || sizeData.waist}</td>
                        <td className="border border-pink-200 px-4 py-3 text-center">{sizeData.waist || sizeData.hips}</td>
                        <td className="border border-pink-200 px-4 py-3 text-center">{sizeData.hips || sizeData.thigh || sizeData.sleeve}</td>
                        <td className="border border-pink-200 px-4 py-3 text-center">{sizeData.length}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Measurement Guide */}
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* How to Measure */}
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-pink-100">
              <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                <HelpCircle className="w-8 h-8 text-pink-500 ml-3" />
                كيفية أخذ القياسات
              </h3>
              <div className="space-y-6">
                {measurementSteps.map((step, index) => (
                  <div key={index} className="border-r-4 border-pink-400 pr-4">
                    <h4 className="font-bold text-gray-800 mb-2">{step.area}</h4>
                    <p className="text-gray-600 mb-2">{step.instruction}</p>
                    <p className="text-sm text-pink-600 font-semibold">💡 {step.tip}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Measurement Tips */}
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-pink-100">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">نصائح مهمة للقياس</h3>
              <div className="space-y-4">
                {measurementTips.map((tip, index) => (
                  <div key={index} className="flex items-start space-x-4 space-x-reverse p-4 bg-pink-50 rounded-lg">
                    <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-pink-500 to-orange-400 rounded-full flex items-center justify-center text-white">
                      {tip.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800 mb-1">{tip.title}</h4>
                      <p className="text-gray-600 text-sm">{tip.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Need Help Section */}
          <div className="bg-gradient-to-r from-pink-500 to-orange-400 rounded-2xl p-8 text-center text-white mb-8">
            <h3 className="text-2xl font-bold mb-4">هل تحتاجين مساعدة في اختيار المقاس؟</h3>
            <p className="text-lg mb-6 opacity-90">
              فريق خدمة العملاء جاهز لمساعدتك في اختيار المقاس المثالي
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/customer-service"
                className="inline-flex items-center justify-center px-6 py-3 bg-white text-pink-600 rounded-lg font-semibold hover:bg-pink-50 transition-colors"
              >
                📞 تواصلي معنا
              </a>
              <a
                href="https://wa.me/966501234567"
                className="inline-flex items-center justify-center px-6 py-3 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors"
              >
                💬 واتساب
              </a>
            </div>
          </div>

          {/* Contact Section */}
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center border border-pink-100">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">لم تجدي ما تبحثين عنه؟</h3>
            <p className="text-gray-600 mb-6">
              تواصلي مع فريق دعم العملاء للحصول على استشارة شخصية حول المقاسات
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="mailto:support@celiafashion.com"
                className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-pink-500 to-orange-400 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
              >
                ✉️ البريد الإلكتروني
              </a>
              <a
                href="tel:+966501234567"
                className="inline-flex items-center justify-center px-6 py-3 bg-gray-100 text-gray-800 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
              >
                📱 +966 50 123 4567
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}