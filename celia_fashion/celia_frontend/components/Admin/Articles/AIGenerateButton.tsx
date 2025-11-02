/**
 * AIGenerateButton - زر توليد محتوى ذكي
 * توليد محتوى تلقائي للمقال باستخدام الذكاء الاصطناعي
 */

import React, { useState } from 'react';
import {
  SparklesIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  LightBulbIcon,
  DocumentTextIcon,
  TagIcon
} from '@heroicons/react/24/outline';
import {
  ArticleSummary
} from '../../../types/article';

interface AIGenerateButtonProps {
  article: ArticleSummary;
  onGenerate?: (type: string, result: any) => void;
  onCancel?: () => void;
  variant?: 'button' | 'modal';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

type GenerationType = 'summary' | 'tags' | 'content' | 'seo' | 'keywords' | 'all';

interface GenerationOption {
  id: GenerationType;
  label: string;
  description: string;
  icon: React.ComponentType<any>;
  estimatedTime: string;
  color: string;
}

const generationOptions: GenerationOption[] = [
  {
    id: 'summary',
    label: 'مقتطف مقال',
    description: 'توليد مقتطف جذاب وملخص للمقال',
    icon: DocumentTextIcon,
    estimatedTime: '30 ثانية',
    color: 'blue'
  },
  {
    id: 'tags',
    label: 'علامات ذكية',
    description: 'اقتراح علامات ذات صلة بالمقال',
    icon: TagIcon,
    estimatedTime: '15 ثانية',
    color: 'green'
  },
  {
    id: 'keywords',
    label: 'كلمات مفتاحية',
    description: 'استخراج وتحسين الكلمات المفتاحية',
    icon: TagIcon,
    estimatedTime: '20 ثانية',
    color: 'purple'
  },
  {
    id: 'content',
    label: 'توسيع المحتوى',
    description: 'إضافة محتوى جديد مقترح للمقال',
    icon: DocumentTextIcon,
    estimatedTime: '60 ثانية',
    color: 'yellow'
  },
  {
    id: 'seo',
    label: 'تحسين SEO',
    description: 'توليد عنوان ووصف محسنين لمحركات البحث',
    icon: SparklesIcon,
    estimatedTime: '45 ثانية',
    color: 'indigo'
  },
  {
    id: 'all',
    label: 'تحسين شامل',
    description: 'تطبيق جميع التحسينات المذكورة أعلاه',
    icon: SparklesIcon,
    estimatedTime: '3 دقائق',
    color: 'pink'
  }
];

export const AIGenerateButton: React.FC<AIGenerateButtonProps> = ({
  article,
  onGenerate,
  onCancel,
  variant = 'button',
  size = 'md',
  className = ''
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [currentGeneration, setCurrentGeneration] = useState<GenerationType | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [generatedResults, setGeneratedResults] = useState<Record<GenerationType, any>>({});
  const [activeTab, setActiveTab] = useState<'select' | 'results'>('select');

  // مخططات الألوان
  const colorSchemes = {
    blue: {
      button: 'bg-blue-600 hover:bg-blue-700 text-white',
      modal: 'bg-blue-50 border-blue-200',
      icon: 'text-blue-600',
      text: 'text-blue-900'
    },
    green: {
      button: 'bg-green-600 hover:bg-green-700 text-white',
      modal: 'bg-green-50 border-green-200',
      icon: 'text-green-600',
      text: 'text-green-900'
    },
    purple: {
      button: 'bg-purple-600 hover:bg-purple-700 text-white',
      modal: 'bg-purple-50 border-purple-200',
      icon: 'text-purple-600',
      text: 'text-purple-900'
    },
    yellow: {
      button: 'bg-yellow-600 hover:bg-yellow-700 text-white',
      modal: 'bg-yellow-50 border-yellow-200',
      icon: 'text-yellow-600',
      text: 'text-yellow-900'
    },
    indigo: {
      button: 'bg-indigo-600 hover:bg-indigo-700 text-white',
      modal: 'bg-indigo-50 border-indigo-200',
      icon: 'text-indigo-600',
      text: 'text-indigo-900'
    },
    pink: {
      button: 'bg-pink-600 hover:bg-pink-700 text-white',
      modal: 'bg-pink-50 border-pink-200',
      icon: 'text-pink-600',
      text: 'text-pink-900'
    }
  };

  // محاكاة توليد المحتوى بالذكاء الاصطناعي
  const simulateAIGeneration = async (type: GenerationType): Promise<any> => {
    const delay = Math.random() * 2000 + 1000; // 1-3 ثواني
    
    await new Promise(resolve => setTimeout(resolve, delay));
    
    switch (type) {
      case 'summary':
        return {
          summary: `مقال شامل عن ${article.title} يهدف إلى تقديم معلومات قيمة ومفيدة للقراء المهتمين بالموضة والجمال. يتناول المقال نقاط مهمة وحلول عملية يمكن تطبيقها في الحياة اليومية.`,
          suggestion: 'يمكن استخدام هذا المقتطف كوصف للمقال في الصفحة الرئيسية'
        };
        
      case 'tags':
        return {
          tags: ['موضة', 'أسلوب', 'جمال', 'عناية', 'إكسسوارات', ...article.title.split(' ').slice(0, 2)],
          suggestion: 'العلامات المقترحة تساعد في تحسين ظهور المقال في البحث'
        };
        
      case 'keywords':
        return {
          keywords: ['موضة', 'جمال', 'أسلوب', 'عناية', 'إكسسوارات', 'موضة نسائية', 'جمال المرأة'],
          density: {
            primary: '2.5%',
            secondary: '1.8%'
          },
          suggestion: 'حافظ على كثافة كلمة مفتاحية طبيعية (1-3%)'
        };
        
      case 'content':
        return {
          additionalContent: `<h2>نصائح مهمة لـ ${article.title}</h2>
          <p>إليك بعض النصائح المفيدة التي يمكن تطبيقها:</p>
          <ul>
            <li>استخدم منتجات عالية الجودة</li>
            <li>اقرأ التعليمات بعناية</li>
            <li>استشر الخبراء عند الحاجة</li>
          </ul>
          <p>تذكر أن كل شخص فريد، لذا ما يناسب الآخرين قد لا يناسبك.</p>`,
          suggestion: 'يمكنك دمج هذا المحتوى مع النص الحالي أو استخدامه كقسم منفصل'
        };
        
      case 'seo':
        return {
          metaTitle: `${article.title} | دليل شامل من الخبراء`,
          metaDescription: `اكتشف كل ما تحتاج لمعرفته عن ${article.title}. نصائح وحلول عملية من خبراء الموضة والجمال. تعلم الآن واحصل على أفضل النتائج.`,
          suggestion: 'العنوان والوصف المحسنين يساعدان في تحسين ترتيب المقال في محركات البحث'
        };
        
      case 'all':
        return {
          summary: `مقال شامل عن ${article.title}`,
          tags: ['موضة', 'جمال', 'أسلوب'],
          keywords: ['موضة', 'جمال', 'أسلوب'],
          additionalContent: 'محتوى إضافي مقترح',
          seo: {
            metaTitle: `${article.title} | دليل شامل`,
            metaDescription: `وصف محسّن للـ SEO`
          },
          suggestion: 'تم تطبيق جميع التحسينات بنجاح'
        };
        
      default:
        return {};
    }
  };

  // معالجة التوليد
  const handleGenerate = async (type: GenerationType) => {
    setCurrentGeneration(type);
    setIsLoading(true);
    
    try {
      const result = await simulateAIGeneration(type);
      
      setGeneratedResults(prev => ({
        ...prev,
        [type]: result
      }));
      
      if (onGenerate) {
        onGenerate(type, result);
      }
      
      setActiveTab('results');
      
    } catch (error) {
      console.error('خطأ في توليد المحتوى:', error);
      alert('حدث خطأ أثناء توليد المحتوى');
    } finally {
      setIsLoading(false);
      setCurrentGeneration(null);
    }
  };

  // معالجة التطبيق
  const handleApply = (type: GenerationType, data: any) => {
    // هنا يمكن إضافة منطق تطبيق النتيجة على المقال
    console.log('تطبيق النتيجة:', type, data);
    
    // إغلاق المودال
    setShowModal(false);
    setActiveTab('select');
    
    // رسالة نجاح
    alert('تم تطبيق التوليد بنجاح!');
  };

  // الأحجام المختلفة للزر
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  if (variant === 'button') {
    return (
      <>
        <button
          onClick={() => setShowModal(true)}
          className={`
            inline-flex items-center font-medium rounded-lg transition-colors
            ${sizeClasses[size]}
            ${className}
            bg-gradient-to-r from-purple-600 to-pink-600 text-white
            hover:from-purple-700 hover:to-pink-700
            shadow-sm hover:shadow-md
          `}
        >
          <SparklesIcon className="w-4 h-4 ml-2" />
          ذكاء اصطناعي
        </button>

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
              
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <div className="flex items-center">
                  <SparklesIcon className="w-6 h-6 text-purple-600 ml-2" />
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">أدوات الذكاء الاصطناعي</h2>
                    <p className="text-sm text-gray-600">توليد وتحسين محتوى المقال</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                
                {/* معلومات المقال */}
                <div className="bg-gray-50 p-4 rounded-lg mb-6">
                  <h3 className="font-medium text-gray-900 mb-2">المقال المحدد:</h3>
                  <div className="flex items-start gap-3">
                    {article.featured_image && (
                      <img
                        src={article.featured_image}
                        alt={article.title}
                        className="w-16 h-16 rounded object-cover flex-shrink-0"
                      />
                    )}
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{article.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">
                        بواسطة: {article.author_name}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
                        <span>{article.view_count?.toLocaleString() || 0} مشاهدة</span>
                        <span>{article.word_count?.toLocaleString() || 0} كلمة</span>
                        <span>{article.is_published ? 'منشور' : 'مسودة'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200 mb-6">
                  <nav className="-mb-px flex space-x-8">
                    {[
                      { id: 'select', label: 'اختيار نوع التوليد' },
                      { id: 'results', label: 'النتائج' }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`py-2 px-1 border-b-2 font-medium text-sm ${
                          activeTab === tab.id
                            ? 'border-purple-500 text-purple-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </nav>
                </div>

                {/* اختيار نوع التوليد */}
                {activeTab === 'select' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {generationOptions.map((option) => {
                      const Icon = option.icon;
                      const colorScheme = colorSchemes[option.color as keyof typeof colorSchemes];
                      
                      return (
                        <div
                          key={option.id}
                          className={`border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md ${colorScheme.modal}`}
                          onClick={() => handleGenerate(option.id)}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`p-2 rounded-lg ${colorScheme.modal}`}>
                              <Icon className={`w-6 h-6 ${colorScheme.icon}`} />
                            </div>
                            <div className="flex-1">
                              <h4 className={`font-medium ${colorScheme.text}`}>
                                {option.label}
                              </h4>
                              <p className="text-sm text-gray-600 mt-1">
                                {option.description}
                              </p>
                              <div className="flex items-center justify-between mt-3">
                                <span className="text-xs text-gray-500">
                                  ⏱️ {option.estimatedTime}
                                </span>
                                {isLoading && currentGeneration === option.id && (
                                  <div className="flex items-center text-sm text-purple-600">
                                    <ArrowPathIcon className="w-4 h-4 animate-spin ml-1" />
                                    جاري التوليد...
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* النتائج */}
                {activeTab === 'results' && (
                  <div className="space-y-6">
                    {Object.entries(generatedResults).map(([type, data]) => {
                      const option = generationOptions.find(opt => opt.id === type);
                      
                      if (!option) return null;
                      
                      return (
                        <div key={type} className="bg-green-50 border border-green-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center">
                              <CheckCircleIcon className="w-5 h-5 text-green-600 ml-2" />
                              <h4 className="font-medium text-green-900">{option.label}</h4>
                            </div>
                            <button
                              onClick={() => handleApply(type as GenerationType, data)}
                              className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                            >
                              تطبيق
                            </button>
                          </div>
                          
                          <div className="bg-white p-3 rounded border text-sm">
                            <pre className="whitespace-pre-wrap text-gray-800">
                              {JSON.stringify(data, null, 2)}
                            </pre>
                          </div>
                          
                          {data.suggestion && (
                            <p className="text-sm text-green-700 mt-2 italic">
                              💡 {data.suggestion}
                            </p>
                          )}
                        </div>
                      );
                    })}
                    
                    {Object.keys(generatedResults).length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <LightBulbIcon className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                        <p>لا توجد نتائج بعد. اختر نوع التوليد لبدء العمل.</p>
                      </div>
                    )}
                  </div>
                )}

                {/* مؤشر التحميل */}
                {isLoading && currentGeneration && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-10">
                    <div className="bg-white rounded-lg p-6 text-center">
                      <ArrowPathIcon className="w-12 h-12 text-purple-600 animate-spin mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        جاري التوليد...
                      </h3>
                      <p className="text-gray-600">
                        يرجى الانتظار بينما نقوم بإعداد المحتوى الذكي
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // مودال مستقل
  return (
    <div className={className}>
      {/* المحتوى سيتم عرضه حسب variant */}
    </div>
  );
};

export default AIGenerateButton;