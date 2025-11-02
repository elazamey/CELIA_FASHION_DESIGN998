import React, { useState } from 'react';
import Head from 'next/head';
import { motion } from 'framer-motion';
import {
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  ClockIcon,
  ChatBubbleLeftRightIcon,
  TruckIcon,
  CreditCardIcon,
  UserGroupIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

// مكونات التخطيط
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';

// أنواع البيانات
interface ContactForm {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  category: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
  category?: string;
}

// بيانات معلومات الاتصال
const contactInfo = [
  {
    icon: PhoneIcon,
    title: "اتصلي بنا",
    details: [
      "+966 50 123 4567",
      "+966 11 456 7890"
    ],
    description: "نحن متاحون من السبت إلى الخميس، من 9 صباحاً إلى 9 مساءً"
  },
  {
    icon: EnvelopeIcon,
    title: "راسلينا",
    details: [
      "info@celiafashion.com",
      "support@celiafashion.com"
    ],
    description: "نجيب على رسائلك خلال 24 ساعة"
  },
  {
    icon: MapPinIcon,
    title: "زوري متجرنا",
    details: [
      "طريق الملك فهد، الرياض",
      "المملكة العربية السعودية"
    ],
    description: "مفتوح يومياً من 10 صباحاً إلى 10 مساءً"
  }
];

// أقسام خدمة العملاء
const customerServiceDepartments = [
  {
    icon: ChatBubbleLeftRightIcon,
    title: "الاستفسارات العامة",
    description: "أسئلة حول المنتجات، الأسعار، والتوفر",
    email: "info@celiafashion.com",
    color: "from-pink-500 to-rose-500"
  },
  {
    icon: TruckIcon,
    title: "الشحن والتوصيل",
    description: "تتبع الطلبات، مواعيد التسليم، وأماكن الشحن",
    email: "shipping@celiafashion.com",
    color: "from-blue-500 to-cyan-500"
  },
  {
    icon: CreditCardIcon,
    title: "المدفوعات والفواتير",
    description: "مشاكل الدفع، استرداد الأموال، والفواتير",
    email: "billing@celiafashion.com",
    color: "from-green-500 to-emerald-500"
  },
  {
    icon: UserGroupIcon,
    title: "الشكاوى والاقتراحات",
    description: "ملاحظاتك وآرائك مهمة لتطوير خدماتنا",
    email: "feedback@celiafashion.com",
    color: "from-purple-500 to-indigo-500"
  }
];

// ساعات العمل
const workingHours = [
  { day: "السبت - الأربعاء", hours: "9:00 ص - 9:00 م" },
  { day: "الخميس", hours: "9:00 ص - 6:00 م" },
  { day: "الجمعة", hours: "مغلق" }
];

// فئات الموضوعات
const subjectCategories = [
  { value: "general", label: "استفسار عام" },
  { value: "product", label: "سؤال عن المنتج" },
  { value: "order", label: "متابعة الطلب" },
  { value: "shipping", label: "الشحن والتوصيل" },
  { value: "payment", label: "المدفوعات" },
  { value: "return", label: "الإرجاع والاستبدال" },
  { value: "complaint", label: "شكوى" },
  { value: "suggestion", label: "اقتراح" }
];

export default function ContactPage() {
  const [form, setForm] = useState<ContactForm>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    category: ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // التحقق من صحة البيانات
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!form.name.trim()) {
      newErrors.name = 'الاسم الكامل مطلوب';
    } else if (form.name.trim().length < 2) {
      newErrors.name = 'الاسم يجب أن يكون أكثر من حرفين';
    }

    if (!form.email.trim()) {
      newErrors.email = 'البريد الإلكتروني مطلوب';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'البريد الإلكتروني غير صحيح';
    }

    if (!form.phone.trim()) {
      newErrors.phone = 'رقم الهاتف مطلوب';
    } else if (!/^[+]?[0-9\s-]{10,}$/.test(form.phone)) {
      newErrors.phone = 'رقم الهاتف غير صحيح';
    }

    if (!form.category) {
      newErrors.category = 'يرجى اختيار فئة الموضوع';
    }

    if (!form.subject.trim()) {
      newErrors.subject = 'موضوع الرسالة مطلوب';
    } else if (form.subject.trim().length < 5) {
      newErrors.subject = 'الموضوع يجب أن يكون أكثر من 5 أحرف';
    }

    if (!form.message.trim()) {
      newErrors.message = 'نص الرسالة مطلوب';
    } else if (form.message.trim().length < 20) {
      newErrors.message = 'الرسالة يجب أن تكون أكثر من 20 حرف';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // تحديث حقول النموذج
  const handleInputChange = (
    field: keyof ContactForm,
    value: string
  ) => {
    setForm(prev => ({ ...prev, [field]: value }));
    
    // إزالة رسالة الخطأ عند البدء في الكتابة
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  // إرسال النموذج
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      // محاكاة إرسال الرسالة إلى الخادم
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // في الواقع، هنا ستتم عملية إرسال الرسالة إلى Backend
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      if (response.ok) {
        setIsSubmitted(true);
        setForm({
          name: '',
          email: '',
          phone: '',
          subject: '',
          message: '',
          category: ''
        });
      } else {
        throw new Error('فشل في إرسال الرسالة');
      }
    } catch (error) {
      console.error('خطأ في إرسال الرسالة:', error);
      // يمكن إضافة معالجة أخطاء أكثر تطوراً هنا
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>تواصلي معنا - سيليا فاشن | خدمة عملاء متميزة 24/7</title>
        <meta 
          name="description" 
          content="تواصلي مع فريق خدمة العملاء في سيليا فاشن. نحن هنا للإجابة على استفساراتك ومساعدتك في اختيار أجمل الأزياء. خدمة عملاء سريعة ومتميزة." 
        />
        <meta name="keywords" content="تواصل، خدمة عملاء، سيليا فاشن، استفسارات، مساعدة، دعم عملاء" />
        <link rel="canonical" href="https://celiafashion.com/contact" />
        
        {/* Open Graph */}
        <meta property="og:title" content="تواصلي معنا - سيليا فاشن | خدمة عملاء متميزة" />
        <meta property="og:description" content="تواصلي مع فريق خدمة العملاء في سيليا فاشن. نحن هنا للإجابة على استفساراتك." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://celiafashion.com/contact" />
        <meta property="og:image" content="https://celiafashion.com/images/contact/hero.jpg" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="تواصلي معنا - سيليا فاشن" />
        <meta name="twitter:description" content="خدمة عملاء متميزة لجميع استفساراتك في سيليا فاشن" />
        <meta name="twitter:image" content="https://celiafashion.com/images/contact/hero.jpg" />
      </Head>

      <Header />

      <main className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-purple-900">
        
        {/* Hero Section */}
        <section className="relative pt-20 pb-16 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-pink-600/10 to-purple-600/10 dark:from-pink-400/20 dark:to-purple-400/20" />
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="text-center">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
              >
                <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 dark:from-pink-400 dark:to-purple-400 bg-clip-text text-transparent mb-6">
                  تواصلي معنا
                </h1>
                <p className="text-xl md:text-2xl text-gray-700 dark:text-gray-200 max-w-3xl mx-auto leading-relaxed">
                  نحن هنا لمساعدتك في كل خطوة من رحلة التسوق. تواصلي معنا وسنجيب على جميع استفساراتك
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* معلومات الاتصال السريعة */}
        <section className="py-16 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-3 gap-8">
              {contactInfo.map((info, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full flex items-center justify-center mb-6">
                    <info.icon className="w-8 h-8 text-white" />
                  </div>
                  
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                    {info.title}
                  </h3>
                  
                  <div className="space-y-2 mb-4">
                    {info.details.map((detail, idx) => (
                      <p key={idx} className="text-lg font-medium text-pink-600 dark:text-pink-400">
                        {detail}
                      </p>
                    ))}
                  </div>
                  
                  <p className="text-gray-600 dark:text-gray-400">
                    {info.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* نموذج الاتصال والمعلومات */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-16">
              
              {/* نموذج الاتصال */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl"
              >
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
                  أرسلي لنا رسالة
                </h2>

                {isSubmitted ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircleIcon className="w-8 h-8 text-green-600 dark:text-green-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                      تم إرسال رسالتك بنجاح!
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                      شكراً لتواصلك معنا. سنتواصل معك خلال 24 ساعة.
                    </p>
                    <button
                      onClick={() => setIsSubmitted(false)}
                      className="bg-pink-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-pink-700 transition-colors duration-300"
                    >
                      إرسال رسالة أخرى
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    
                    {/* الاسم */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                        الاسم الكامل *
                      </label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        className={`w-full px-4 py-3 rounded-lg border ${
                          errors.name 
                            ? 'border-red-500 focus:border-red-500' 
                            : 'border-gray-300 dark:border-gray-600 focus:border-pink-500'
                        } focus:outline-none focus:ring-2 focus:ring-pink-500/20 dark:bg-gray-700 dark:text-white transition-colors duration-300`}
                        placeholder="اكتبي اسمك الكامل"
                      />
                      {errors.name && (
                        <p className="text-red-500 text-sm mt-1 flex items-center">
                          <ExclamationTriangleIcon className="w-4 h-4 ml-1" />
                          {errors.name}
                        </p>
                      )}
                    </div>

                    {/* البريد الإلكتروني */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                        البريد الإلكتروني *
                      </label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className={`w-full px-4 py-3 rounded-lg border ${
                          errors.email 
                            ? 'border-red-500 focus:border-red-500' 
                            : 'border-gray-300 dark:border-gray-600 focus:border-pink-500'
                        } focus:outline-none focus:ring-2 focus:ring-pink-500/20 dark:bg-gray-700 dark:text-white transition-colors duration-300`}
                        placeholder="example@email.com"
                      />
                      {errors.email && (
                        <p className="text-red-500 text-sm mt-1 flex items-center">
                          <ExclamationTriangleIcon className="w-4 h-4 ml-1" />
                          {errors.email}
                        </p>
                      )}
                    </div>

                    {/* رقم الهاتف */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                        رقم الهاتف *
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className={`w-full px-4 py-3 rounded-lg border ${
                          errors.phone 
                            ? 'border-red-500 focus:border-red-500' 
                            : 'border-gray-300 dark:border-gray-600 focus:border-pink-500'
                        } focus:outline-none focus:ring-2 focus:ring-pink-500/20 dark:bg-gray-700 dark:text-white transition-colors duration-300`}
                        placeholder="+966 50 123 4567"
                      />
                      {errors.phone && (
                        <p className="text-red-500 text-sm mt-1 flex items-center">
                          <ExclamationTriangleIcon className="w-4 h-4 ml-1" />
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    {/* فئة الموضوع */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                        فئة الموضوع *
                      </label>
                      <select
                        value={form.category}
                        onChange={(e) => handleInputChange('category', e.target.value)}
                        className={`w-full px-4 py-3 rounded-lg border ${
                          errors.category 
                            ? 'border-red-500 focus:border-red-500' 
                            : 'border-gray-300 dark:border-gray-600 focus:border-pink-500'
                        } focus:outline-none focus:ring-2 focus:ring-pink-500/20 dark:bg-gray-700 dark:text-white transition-colors duration-300`}
                      >
                        <option value="">اختاري فئة الموضوع</option>
                        {subjectCategories.map((category) => (
                          <option key={category.value} value={category.value}>
                            {category.label}
                          </option>
                        ))}
                      </select>
                      {errors.category && (
                        <p className="text-red-500 text-sm mt-1 flex items-center">
                          <ExclamationTriangleIcon className="w-4 h-4 ml-1" />
                          {errors.category}
                        </p>
                      )}
                    </div>

                    {/* موضوع الرسالة */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                        موضوع الرسالة *
                      </label>
                      <input
                        type="text"
                        value={form.subject}
                        onChange={(e) => handleInputChange('subject', e.target.value)}
                        className={`w-full px-4 py-3 rounded-lg border ${
                          errors.subject 
                            ? 'border-red-500 focus:border-red-500' 
                            : 'border-gray-300 dark:border-gray-600 focus:border-pink-500'
                        } focus:outline-none focus:ring-2 focus:ring-pink-500/20 dark:bg-gray-700 dark:text-white transition-colors duration-300`}
                        placeholder="ما موضوع رسالتك؟"
                      />
                      {errors.subject && (
                        <p className="text-red-500 text-sm mt-1 flex items-center">
                          <ExclamationTriangleIcon className="w-4 h-4 ml-1" />
                          {errors.subject}
                        </p>
                      )}
                    </div>

                    {/* نص الرسالة */}
                    <div>
                      <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                        نص الرسالة *
                      </label>
                      <textarea
                        rows={5}
                        value={form.message}
                        onChange={(e) => handleInputChange('message', e.target.value)}
                        className={`w-full px-4 py-3 rounded-lg border ${
                          errors.message 
                            ? 'border-red-500 focus:border-red-500' 
                            : 'border-gray-300 dark:border-gray-600 focus:border-pink-500'
                        } focus:outline-none focus:ring-2 focus:ring-pink-500/20 dark:bg-gray-700 dark:text-white transition-colors duration-300 resize-none`}
                        placeholder="اكتبي رسالتك هنا... حاولي أن تكوني مفصلة قدر الإمكان لنتمكن من مساعدتك بشكل أفضل"
                      />
                      {errors.message && (
                        <p className="text-red-500 text-sm mt-1 flex items-center">
                          <ExclamationTriangleIcon className="w-4 h-4 ml-1" />
                          {errors.message}
                        </p>
                      )}
                      <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                        {form.message.length}/500 حرف
                      </p>
                    </div>

                    {/* زر الإرسال */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-4 rounded-lg font-bold text-lg hover:from-pink-700 hover:to-purple-700 focus:outline-none focus:ring-4 focus:ring-pink-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                    >
                      {isSubmitting ? (
                        <div className="flex items-center justify-center">
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin ml-2"></div>
                          جاري الإرسال...
                        </div>
                      ) : (
                        'إرسال الرسالة'
                      )}
                    </button>

                  </form>
                )}
              </motion.div>

              {/* معلومات إضافية */}
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="space-y-8"
              >
                
                {/* ساعات العمل */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg">
                  <div className="flex items-center mb-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center ml-4">
                      <ClockIcon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                      ساعات العمل
                    </h3>
                  </div>
                  
                  <div className="space-y-3">
                    {workingHours.map((schedule, index) => (
                      <div key={index} className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-700 last:border-b-0">
                        <span className="text-gray-700 dark:text-gray-300 font-medium">
                          {schedule.day}
                        </span>
                        <span className="text-pink-600 dark:text-pink-400 font-bold">
                          {schedule.hours}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* خريطة الموقع */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                    موقعنا
                  </h3>
                  <div className="aspect-video rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-700">
                    {/* هنا يمكن إضافة خريطة Google Maps */}
                    <div className="w-full h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
                      <div className="text-center">
                        <MapPinIcon className="w-12 h-12 mx-auto mb-4" />
                        <p className="font-medium">خريطة الموقع</p>
                        <p className="text-sm">طريق الملك فهد، الرياض</p>
                      </div>
                    </div>
                  </div>
                </div>

              </motion.div>
            </div>
          </div>
        </section>

        {/* أقسام خدمة العملاء */}
        <section className="py-20 bg-gray-50 dark:bg-gray-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4"
              >
                أقسام خدمة العملاء
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto"
              >
                فريق متخصص لكل نوع من الاستفسارات لضمان حصولك على أفضل خدمة ممكنة
              </motion.p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {customerServiceDepartments.map((department, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <div className={`w-16 h-16 bg-gradient-to-br ${department.color} rounded-full flex items-center justify-center mb-6`}>
                    <department.icon className="w-8 h-8 text-white" />
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                    {department.title}
                  </h3>
                  
                  <p className="text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                    {department.description}
                  </p>
                  
                  <a
                    href={`mailto:${department.email}`}
                    className="inline-flex items-center text-pink-600 dark:text-pink-400 font-medium hover:text-pink-700 dark:hover:text-pink-300 transition-colors duration-300"
                  >
                    <EnvelopeIcon className="w-5 h-5 ml-2" />
                    {department.email}
                  </a>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ سريعة */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4"
              >
                أسئلة شائعة
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-xl text-gray-600 dark:text-gray-400"
              >
                إجابات سريعة لأكثر الأسئلة شيوعاً
              </motion.p>
            </div>

            <div className="space-y-6">
              {[
                {
                  question: "كم تستغرق عملية الشحن؟",
                  answer: "نقوم بالشحن خلال 24-48 ساعة من تأكيد الطلب، والتوصيل يستغرق 2-5 أيام عمل حسب المنطقة."
                },
                {
                  question: "هل يمكنني إرجاع أو استبدال المنتج؟",
                  answer: "نعم، يمكنك الإرجاع أو الاستبدال خلال 14 يوم من تاريخ الاستلام، بشرط أن يكون المنتج في حالته الأصلية."
                },
                {
                  question: "ما هي طرق الدفع المتاحة؟",
                  answer: "نقبل الدفع عبر البطاقات الائتمانية، مدى، STC Pay، وخدمة الدفع عند الاستلام."
                },
                {
                  question: "هل تتوفر خدمة العملاء باللغة الإنجليزية؟",
                  answer: "نعم، نوفر خدمة العملاء باللغتين العربية والإنجليزية لراحة جميع عملائنا."
                }
              ].map((faq, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg"
                >
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
                    {faq.question}
                  </h4>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                    {faq.answer}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}