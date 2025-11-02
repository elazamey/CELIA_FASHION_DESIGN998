import React from 'react';
import Head from 'next/head';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  SparklesIcon,
  HeartIcon,
  TrophyIcon,
  GlobeAltIcon,
  StarIcon,
  CheckBadgeIcon,
  UsersIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';

// مكونات التخطيط
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';

// بيانات الفريق
interface TeamMember {
  id: number;
  name: string;
  role: string;
  bio: string;
  image: string;
  linkedin?: string;
  instagram?: string;
}

const teamMembers: TeamMember[] = [
  {
    id: 1,
    name: "سيليا أحمد",
    role: "المديرة التنفيذية والمؤسسة",
    bio: "خبيرة في عالم الموضة مع أكثر من 15 عاماً من الخبرة في تصميم الأزياء الراقية",
    image: "/images/team/celia.jpg"
  },
  {
    id: 2,
    name: "ليلى محمد",
    role: "مديرة التصميم",
    bio: "مصممة مبدعة متخصصة في الأزياء العصرية والكلاسيكية مع لمسة شرقية أصيلة",
    image: "/images/team/layla.jpg"
  },
  {
    id: 3,
    name: "أمينة حسن",
    role: "مديرة خدمة العملاء",
    bio: "متخصصة في تجربة العملاء وضمان تقديم أفضل خدمة في كل مرحلة من مراحل التسوق",
    image: "/images/team/amina.jpg"
  },
  {
    id: 4,
    name: "زينب علي",
    role: "مديرة المبيعات",
    bio: "خبيرة في استراتيجيات المبيعات وبناء علاقات طويلة الأمد مع العملاء",
    image: "/images/team/zeinab.jpg"
  }
];

// بيانات القيم
const values = [
  {
    icon: SparklesIcon,
    title: "الأناقة والجمال",
    description: "نؤمن بأن كل امرأة تستحق أن تشعر بالجمال والثقة في كل لحظة"
  },
  {
    icon: HeartIcon,
    title: "الشغف والإبداع",
    description: "نصمم كل قطعة بحب وشغف لتعكس روح الأنوثة العربية الأصيلة"
  },
  {
    icon: ShieldCheckIcon,
    title: "الجودة العالية",
    description: "نستخدم أفضل الخامات والتقنيات لضمان منتجات تدوم طويلاً"
  },
  {
    icon: UsersIcon,
    title: "خدمة العملاء",
    description: "رضا عملائنا هو أولويتنا القصوى ونسعى لتقديم تجربة تسوق مميزة"
  }
];

// بيانات الإنجازات
const achievements = [
  {
    icon: TrophyIcon,
    title: "جائزة أفضل علامة تجارية 2023",
    description: "حصلنا على جائزة أفضل علامة تجارية للأزياء النسائية على مستوى المنطقة"
  },
  {
    icon: GlobeAltIcon,
    title: "انتشار عالمي",
    description: "نصل إلى أكثر من 25 دولة حول العالم بشحن سريع وموثوق"
  },
  {
    icon: StarIcon,
    title: "تقييم 4.9/5",
    description: "حصلنا على تقييم عالي من أكثر من 50,000 عميلة راضية"
  },
  {
    icon: CheckBadgeIcon,
    title: "شهادة الجودة الدولية",
    description: "معتمدون من أفضل المؤسسات العالمية لضمان الجودة والاستدامة"
  }
];

// إحصائيات سريعة
const stats = [
  { number: "50,000+", label: "عميلة سعيدة" },
  { number: "1,200+", label: "تصميم فريد" },
  { number: "25+", label: "دولة نصل إليها" },
  { number: "99%", label: "معدل رضا العملاء" }
];

export default function AboutPage() {
  return (
    <>
      <Head>
        <title>عن سيليا فاشن - قصتنا ورؤيتنا | CELIA FASHION</title>
        <meta 
          name="description" 
          content="تعرفي على قصة سيليا فاشن، رؤيتنا في عالم الموضة النسائية، وقيمنا في تقديم أجمل التصاميم العصرية والكلاسيكية للمرأة العربية المعاصرة." 
        />
        <meta name="keywords" content="سيليا فاشن، عن الشركة، قصتنا، رؤيتنا، أزياء نسائية، موضة عربية" />
        <link rel="canonical" href="https://celiafashion.com/about" />
        
        {/* Open Graph */}
        <meta property="og:title" content="عن سيليا فاشن - قصتنا ورؤيتنا | CELIA FASHION" />
        <meta property="og:description" content="تعرفي على قصة سيليا فاشن، رؤيتنا في عالم الموضة النسائية، وقيمنا في تقديم أجمل التصاميل." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://celiafashion.com/about" />
        <meta property="og:image" content="https://celiafashion.com/images/about/hero.jpg" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="عن سيليا فاشن - قصتنا ورؤيتنا" />
        <meta name="twitter:description" content="تعرفي على قصة سيليا فاشن ورؤيتنا في عالم الموضة النسائية" />
        <meta name="twitter:image" content="https://celiafashion.com/images/about/hero.jpg" />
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
                className="mb-8"
              >
                <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 dark:from-pink-400 dark:to-purple-400 bg-clip-text text-transparent mb-6">
                  عن سيليا فاشن
                </h1>
                <p className="text-xl md:text-2xl text-gray-700 dark:text-gray-200 max-w-3xl mx-auto leading-relaxed">
                  رحلتنا في عالم الموضة بدأت من حلم بسيط... أن تشعر كل امرأة بالجمال والثقة في كل لحظة
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, delay: 0.3 }}
                className="relative w-full max-w-4xl mx-auto h-64 md:h-96 rounded-2xl overflow-hidden shadow-2xl"
              >
                <Image
                  src="/images/about/hero.jpg"
                  alt="سيليا فاشن - عن الشركة"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
              </motion.div>
            </div>
          </div>
        </section>

        {/* إحصائيات سريعة */}
        <section className="py-16 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="text-center"
                >
                  <div className="text-3xl md:text-4xl font-bold text-pink-600 dark:text-pink-400 mb-2">
                    {stat.number}
                  </div>
                  <div className="text-gray-700 dark:text-gray-300 font-medium">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* قصتنا */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
              >
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">
                  قصتنا
                </h2>
                <div className="space-y-6 text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
                  <p>
                    بدأت قصة سيليا فاشن عام 2010 كحلم بسيط لمصممة شابة تؤمن بأن الموضة يجب أن تكون 
                    متاحة لكل امرأة، بغض النظر عن عمرها أو حجمها أو ميزانيتها.
                  </p>
                  <p>
                    انطلقنا من ورشة صغيرة في قلب المدينة، واليوم نفخر بكوننا واحدة من أبرز العلامات 
                    التجارية للأزياء النسائية في المنطقة، نخدم عملاءنا في أكثر من 25 دولة حول العالم.
                  </p>
                  <p>
                    رؤيتنا بسيطة ولكنها قوية: أن نمكن كل امرأة من التعبير عن شخصيتها الفريدة من خلال 
                    أزياء عصرية تجمع بين الأناقة الكلاسيكية واللمسة العربية الأصيلة.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="relative"
              >
                <div className="relative h-80 md:h-96 rounded-2xl overflow-hidden shadow-2xl">
                  <Image
                    src="/images/about/story.jpg"
                    alt="قصة سيليا فاشن"
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full blur-2xl opacity-60" />
              </motion.div>
            </div>
          </div>
        </section>

        {/* رؤيتنا ورسالتنا */}
        <section className="py-20 bg-gradient-to-r from-pink-100 to-purple-100 dark:from-gray-800 dark:to-gray-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4"
              >
                رؤيتنا ورسالتنا
              </motion.h2>
            </div>

            <div className="grid md:grid-cols-2 gap-12">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full flex items-center justify-center mb-6">
                  <SparklesIcon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  رؤيتنا
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  أن نكون العلامة التجارية الأولى للأزياء النسائية في المنطقة، نلهم المرأة العربية 
                  لتعبر عن شخصيتها الفريدة بثقة وأناقة، ونقدم لها تجربة تسوق استثنائية تجمع بين 
                  الجودة العالية والتصاميم العصرية بأسعار مناسبة.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-6">
                  <HeartIcon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  رسالتنا
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  نسعى لتمكين كل امرأة من خلال تقديم أزياء عصرية تعكس روح الأنوثة العربية الأصيلة، 
                  مع التزامنا بأعلى معايير الجودة والاستدامة، وتقديم خدمة عملاء متميزة تجعل تجربة 
                  التسوق معنا لا تُنسى.
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* قيمنا */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4"
              >
                قيمنا الأساسية
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto"
              >
                القيم التي تحركنا وتوجه كل قراراتنا في رحلتنا لتقديم الأفضل لعملائنا
              </motion.p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map((value, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-purple-500 rounded-lg flex items-center justify-center mb-4">
                    <value.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                    {value.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                    {value.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* فريق العمل */}
        <section className="py-20 bg-gray-50 dark:bg-gray-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4"
              >
                فريقنا المبدع
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto"
              >
                تعرفي على الخبراء والخبيرات الذين يقفون خلف نجاح سيليا فاشن
              </motion.p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {teamMembers.map((member, index) => (
                <motion.div
                  key={member.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <div className="relative w-32 h-32 mx-auto mb-6">
                    <Image
                      src={member.image}
                      alt={member.name}
                      fill
                      className="object-cover rounded-full"
                    />
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-pink-500/20 to-purple-500/20" />
                  </div>
                  
                  <div className="text-center">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                      {member.name}
                    </h3>
                    <p className="text-pink-600 dark:text-pink-400 font-medium mb-3">
                      {member.role}
                    </p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                      {member.bio}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* إنجازاتنا */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4"
              >
                إنجازاتنا وجوائزنا
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto"
              >
                نفخر بالإنجازات التي حققناها بفضل ثقة عملائنا وتفاني فريقنا
              </motion.p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {achievements.map((achievement, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300"
                >
                  <div className="flex items-start space-x-4 rtl:space-x-reverse">
                    <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <achievement.icon className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                        {achievement.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                        {achievement.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* دعوة للعمل */}
        <section className="py-20 bg-gradient-to-r from-pink-600 to-purple-600 dark:from-pink-500 dark:to-purple-500">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                كوني جزءاً من عائلة سيليا فاشن
              </h2>
              <p className="text-xl text-pink-100 mb-8 leading-relaxed">
                انضمي إلى آلاف النساء اللواتي اخترن سيليا فاشن لتكون رفيقتهن في رحلة الأناقة والجمال
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button className="bg-white text-pink-600 px-8 py-3 rounded-lg font-bold hover:bg-pink-50 transition-colors duration-300">
                  تسوقي الآن
                </button>
                <button className="border-2 border-white text-white px-8 py-3 rounded-lg font-bold hover:bg-white hover:text-pink-600 transition-colors duration-300">
                  تواصلي معنا
                </button>
              </div>
            </motion.div>
          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}