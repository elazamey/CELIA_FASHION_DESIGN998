/**
 * AIArticleTools - أدوات الذكاء الاصطناعي للمقالات
 * توليد محتوى تلقائي، تحسين SEO، اقتراح كلمات مفتاحية، تحليل الأداء
 */

import React, { useState, useEffect } from 'react';
import {
  SparklesIcon,
  LightBulbIcon,
  ChartBarIcon,
  TagIcon,
  DocumentTextIcon,
  BeakerIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import {
  Article,
  ArticleFormData,
  ArticleAnalytics,
  ArticleAINotification
} from '../../../types/article';
import { useArticleAnalytics } from '../../../hooks/useArticles';

interface AIArticleToolsProps {
  article?: Article;
  formData: ArticleFormData;
  onFormDataUpdate: (field: keyof ArticleFormData, value: any) => void;
}

interface AIGenerationRequest {
  type: 'summary' | 'tags' | 'seo' | 'content' | 'keywords';
  prompt?: string;
  options?: Record<string, any>;
}

export const AIArticleTools: React.FC<AIArticleToolsProps> = ({
  article,
  formData,
  onFormDataUpdate
}) => {
  const [activeTab, setActiveTab] = useState<'generate' | 'optimize' | 'analyze' | 'insights'>('generate');
  const [isLoading, setIsLoading] = useState(false);
  const [generations, setGenerations] = useState<Record<string, any>>({});
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [analysis, setAnalysis] = useState<any>(null);

  const { analytics, updateAnalytics } = useArticleAnalytics();

  // حالة توليد المحتوى
  const [generateState, setGenerateState] = useState({
    contentType: 'summary',
    tone: 'professional',
    length: 'medium',
    keywords: '',
    language: 'ar'
  });

  // حالة تحسين SEO
  const [seoState, setSeoState] = useState({
    targetKeywords: '',
    competitorUrls: '',
    improveTitle: true,
    improveDescription: true,
    addInternalLinks: true
  });

  // معالجة توليد المحتوى بالذكاء الاصطناعي
  const handleAIGenerate = async (request: AIGenerationRequest) => {
    setIsLoading(true);
    
    try {
      // محاكاة استدعاء API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      switch (request.type) {
        case 'summary':
          const summary = `هذا مقال ${formData.title} يهدف إلى ${formData.excerpt || 'تقديم معلومات قيمة للقارئ'}.`;
          setGenerations(prev => ({ ...prev, summary }));
          break;
          
        case 'tags':
          const suggestedTags = [
            'موضة',
            'أسلوب',
            'جمال',
            'عناية',
            ...formData.title.split(' ').slice(0, 3)
          ];
          setGenerations(prev => ({ ...prev, tags: suggestedTags }));
          onFormDataUpdate('tags', suggestedTags);
          break;
          
        case 'seo':
          const seoData = {
            metaTitle: `${formData.title} | دليل شامل 2024`,
            metaDescription: `اكتشف ${formData.title} مع نصائح وحلول عملية من experts. تعلم كل ما تحتاج لمعرفته في هذا الدليل المفصل.`,
            keywords: [...formData.tags, 'موضة', 'دليل', '2024']
          };
          setGenerations(prev => ({ ...prev, seo: seoData }));
          onFormDataUpdate('meta_title', seoData.metaTitle);
          onFormDataUpdate('meta_description', seoData.metaDescription);
          onFormDataUpdate('meta_keywords', seoData.keywords);
          break;
          
        case 'content':
          const aiContent = `<h2>مقدمة عن ${formData.title}</h2><p>هذا محتوى مولد بالذكاء الاصطناعي يمكن تطويره وتخصيصه حسب احتياجاتك.</p><h2>نصائح مهمة</h2><ul><li>نصيحة 1</li><li>نصيحة 2</li><li>نصيحة 3</li></ul>`;
          setGenerations(prev => ({ ...prev, content: aiContent }));
          onFormDataUpdate('content', formData.content + '\n\n' + aiContent);
          break;
          
        case 'keywords':
          const keywords = extractKeywordsFromContent(formData.content);
          setGenerations(prev => ({ ...prev, keywords }));
          onFormDataUpdate('meta_keywords', keywords);
          break;
      }
      
      // إضافة اقتراحات
      setSuggestions([
        `تم ${request.type === 'summary' ? 'توليد الملخص' : 
               request.type === 'tags' ? 'اقتراح العلامات' :
               request.type === 'seo' ? 'تحسين SEO' :
               request.type === 'content' ? 'توليد المحتوى' :
               'استخراج الكلمات المفتاحية'} بنجاح`,
        'يمكنك تعديل النتيجة حسب احتياجاتك',
        'يُنصح بمراجعة المحتوى قبل النشر'
      ]);
      
    } catch (error) {
      console.error('خطأ في توليد المحتوى:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // استخراج الكلمات المفتاحية من المحتوى
  const extractKeywordsFromContent = (content: string): string[] => {
    const words = content.split(/\s+/);
    const commonWords = ['في', 'من', 'على', 'إلى', 'عن', 'مع', 'أن', 'هذا', 'هذه', 'كان', 'لدي', 'ما', 'لا', 'يكون'];
    
    const wordFreq: Record<string, number> = {};
    
    words.forEach(word => {
      const cleanWord = word.replace(/[^\w]/g, '');
      if (cleanWord.length > 3 && !commonWords.includes(cleanWord)) {
        wordFreq[cleanWord] = (wordFreq[cleanWord] || 0) + 1;
      }
    });
    
    return Object.entries(wordFreq)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([word]) => word);
  };

  // تحسين SEO
  const optimizeSEO = async () => {
    setIsLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const seoAnalysis = {
        score: Math.floor(Math.random() * 30) + 70, // 70-100
        suggestions: [
          'تحسين طول العنوان',
          'إضافة الكلمات المفتاحية في النص',
          'تحسين الوصف التعريفي',
          'إضافة روابط داخلية'
        ],
        readabilityScore: Math.floor(Math.random() * 20) + 80,
        keywordDensity: {
          primary: Math.random() * 2 + 1,
          secondary: Math.random() * 1.5 + 0.5
        }
      };
      
      setAnalysis(seoAnalysis);
      
    } catch (error) {
      console.error('خطأ في تحليل SEO:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // تحليل الأداء
  const analyzePerformance = async () => {
    setIsLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const performanceData = {
        predictedViews: Math.floor(Math.random() * 5000) + 1000,
        estimatedReadingTime: Math.floor(formData.content.split(/\s+/).length / 200),
        engagementScore: Math.floor(Math.random() * 30) + 70,
        seoPotential: Math.floor(Math.random() * 25) + 75,
        recommendations: [
          'إضافة صور لجذب المزيد من المشاهدات',
          'كتابة عنوان أكثر جاذبية',
          'تحسين الكلمات المفتاحية',
          'إضافة call-to-action في نهاية المقال'
        ]
      };
      
      setAnalysis(performanceData);
      
    } catch (error) {
      console.error('خطأ في تحليل الأداء:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // معالجة تطبيق الاقتراحات
  const applySuggestion = (suggestion: string, type: string) => {
    switch (type) {
      case 'summary':
        onFormDataUpdate('excerpt', suggestion);
        break;
      case 'tags':
        const tags = suggestion.split(',').map(tag => tag.trim());
        onFormDataUpdate('tags', tags);
        break;
      case 'seo-title':
        onFormDataUpdate('meta_title', suggestion);
        break;
      case 'seo-description':
        onFormDataUpdate('meta_description', suggestion);
        break;
    }
  };

  const tabs = [
    { id: 'generate', label: 'توليد', icon: SparklesIcon },
    { id: 'optimize', label: 'تحسين', icon: BeakerIcon },
    { id: 'analyze', label: 'تحليل', icon: ChartBarIcon },
    { id: 'insights', label: 'رؤى', icon: LightBulbIcon },
  ] as const;

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-lg">
        <div className="flex items-center">
          <SparklesIcon className="w-8 h-8 ml-3" />
          <div>
            <h2 className="text-xl font-bold">أدوات الذكاء الاصطناعي</h2>
            <p className="text-purple-100">قم بتوليد وتحسين وتحليل مقالك باستخدام الذكاء الاصطناعي</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-5 h-5 ml-2" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        
        {/* Generate Tab */}
        {activeTab === 'generate' && (
          <div className="space-y-6">
            
            {/* توليد الملخص */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <DocumentTextIcon className="w-5 h-5 ml-2" />
                توليد مقتطف مقال
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    نبرة المحتوى
                  </label>
                  <select
                    value={generateState.tone}
                    onChange={(e) => setGenerateState(prev => ({ ...prev, tone: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="professional">مهنية</option>
                    <option value="casual">ودودة</option>
                    <option value="academic">أكاديمية</option>
                    <option value="creative">إبداعية</option>
                  </select>
                </div>
                
                <button
                  onClick={() => handleAIGenerate({ type: 'summary' })}
                  disabled={isLoading || !formData.title}
                  className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center"
                >
                  {isLoading ? (
                    <ArrowPathIcon className="w-5 h-5 ml-2 animate-spin" />
                  ) : (
                    <SparklesIcon className="w-5 h-5 ml-2" />
                  )}
                  توليد مقتطف
                </button>
              </div>
              
              {generations.summary && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h4 className="font-medium text-green-800 mb-2">المقترح:</h4>
                  <p className="text-green-700 mb-3">{generations.summary}</p>
                  <button
                    onClick={() => applySuggestion(generations.summary, 'summary')}
                    className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                  >
                    تطبيق
                  </button>
                </div>
              )}
            </div>

            {/* توليد العلامات */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <TagIcon className="w-5 h-5 ml-2" />
                اقتراح العلامات
              </h3>
              
              <button
                onClick={() => handleAIGenerate({ type: 'tags' })}
                disabled={isLoading}
                className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center"
              >
                {isLoading ? (
                  <ArrowPathIcon className="w-5 h-5 ml-2 animate-spin" />
                ) : (
                  <TagIcon className="w-5 h-5 ml-2" />
                )}
                توليد علامات ذكية
              </button>
              
              {generations.tags && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h4 className="font-medium text-green-800 mb-2">العلامات المقترحة:</h4>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {generations.tags.map((tag: string, index: number) => (
                      <span key={index} className="px-2 py-1 bg-green-100 text-green-800 text-sm rounded">
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => applySuggestion(generations.tags.join(', '), 'tags')}
                    className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                  >
                    تطبيق الكل
                  </button>
                </div>
              )}
            </div>

            {/* تحسين SEO */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <SparklesIcon className="w-5 h-5 ml-2" />
                تحسين SEO
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    الكلمات المفتاحية المستهدفة
                  </label>
                  <input
                    type="text"
                    value={generateState.keywords}
                    onChange={(e) => setGenerateState(prev => ({ ...prev, keywords: e.target.value }))}
                    placeholder="مثال: مكياج، عناية، جمال"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
                
                <button
                  onClick={() => handleAIGenerate({ type: 'seo' })}
                  disabled={isLoading || !formData.title}
                  className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center"
                >
                  {isLoading ? (
                    <ArrowPathIcon className="w-5 h-5 ml-2 animate-spin" />
                  ) : (
                    <SparklesIcon className="w-5 h-5 ml-2" />
                  )}
                  تحسين عنوان ووصف SEO
                </button>
              </div>
              
              {generations.seo && (
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-3">
                  <h4 className="font-medium text-blue-800">تحسينات SEO المقترحة:</h4>
                  
                  <div>
                    <label className="block text-sm font-medium text-blue-700 mb-1">عنوان SEO:</label>
                    <p className="text-blue-600 text-sm mb-2">{generations.seo.metaTitle}</p>
                    <button
                      onClick={() => applySuggestion(generations.seo.metaTitle, 'seo-title')}
                      className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                    >
                      تطبيق
                    </button>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-blue-700 mb-1">وصف SEO:</label>
                    <p className="text-blue-600 text-sm mb-2">{generations.seo.metaDescription}</p>
                    <button
                      onClick={() => applySuggestion(generations.seo.metaDescription, 'seo-description')}
                      className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                    >
                      تطبيق
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Optimize Tab */}
        {activeTab === 'optimize' && (
          <div className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <BeakerIcon className="w-5 h-5 ml-2" />
                تحليل وتحسين SEO
              </h3>
              
              <button
                onClick={optimizeSEO}
                disabled={isLoading || !formData.content}
                className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center"
              >
                {isLoading ? (
                  <ArrowPathIcon className="w-5 h-5 ml-2 animate-spin" />
                ) : (
                  <BeakerIcon className="w-5 h-5 ml-2" />
                )}
                تحليل SEO الحالي
              </button>
              
              {analysis && (
                <div className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-green-600">{analysis.score}%</div>
                      <div className="text-sm text-green-700">نقاط SEO</div>
                    </div>
                    
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-blue-600">{analysis.readabilityScore}%</div>
                      <div className="text-sm text-blue-700">سهولة القراءة</div>
                    </div>
                    
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-purple-600">{analysis.keywordDensity?.primary?.toFixed(1)}%</div>
                      <div className="text-sm text-purple-700">كثافة الكلمات المفتاحية</div>
                    </div>
                  </div>
                  
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h4 className="font-medium text-yellow-800 mb-2 flex items-center">
                      <LightBulbIcon className="w-5 h-5 ml-2" />
                      اقتراحات للتحسين:
                    </h4>
                    <ul className="text-sm text-yellow-700 space-y-1">
                      {analysis.suggestions?.map((suggestion: string, index: number) => (
                        <li key={index}>• {suggestion}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Analyze Tab */}
        {activeTab === 'analyze' && (
          <div className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <ChartBarIcon className="w-5 h-5 ml-2" />
                تحليل الأداء المتوقع
              </h3>
              
              <button
                onClick={analyzePerformance}
                disabled={isLoading || !formData.title || !formData.content}
                className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center"
              >
                {isLoading ? (
                  <ArrowPathIcon className="w-5 h-5 ml-2 animate-spin" />
                ) : (
                  <ChartBarIcon className="w-5 h-5 ml-2" />
                )}
                تحليل الأداء
              </button>
              
              {analysis && (
                <div className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <h4 className="font-medium text-purple-800 mb-2">الأداء المتوقع</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-purple-700">المشاهدات المتوقعة:</span>
                          <span className="font-semibold text-purple-900">{analysis.predictedViews?.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-purple-700">وقت القراءة:</span>
                          <span className="font-semibold text-purple-900">{analysis.estimatedReadingTime} دقيقة</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-purple-700">نقاط التفاعل:</span>
                          <span className="font-semibold text-purple-900">{analysis.engagementScore}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-purple-700">إمكانيات SEO:</span>
                          <span className="font-semibold text-purple-900">{analysis.seoPotential}%</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h4 className="font-medium text-blue-800 mb-2">تحليل المحتوى</h4>
                      <div className="space-y-2 text-sm text-blue-700">
                        <div>• الطول: {formData.content.split(/\s+/).length} كلمة</div>
                        <div>• الفقرات: {formData.content.split('\n').filter(p => p.trim()).length}</div>
                        <div>• العلامات: {formData.tags?.length || 0} علامة</div>
                        <div>• الصورة المميزة: {formData.featured_image ? '✅ متوفرة' : '❌ مفقودة'}</div>
                      </div>
                    </div>
                  </div>
                  
                  {analysis.recommendations && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <h4 className="font-medium text-green-800 mb-2 flex items-center">
                        <InformationCircleIcon className="w-5 h-5 ml-2" />
                        توصيات لتحسين الأداء:
                      </h4>
                      <ul className="text-sm text-green-700 space-y-1">
                        {analysis.recommendations.map((rec: string, index: number) => (
                          <li key={index}>• {rec}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Insights Tab */}
        {activeTab === 'insights' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-indigo-900 mb-4 flex items-center">
                <LightBulbIcon className="w-5 h-5 ml-2" />
                رؤى ذكية للمقال
              </h3>
              
              <div className="space-y-4">
                
                {/* تحليل المحتوى */}
                <div className="bg-white border border-indigo-200 rounded-lg p-4">
                  <h4 className="font-medium text-indigo-800 mb-2">تحليل المحتوى</h4>
                  <div className="text-sm text-indigo-700 space-y-1">
                    <div>• جودة المحتوى: {formData.content.length > 500 ? 'ممتازة' : formData.content.length > 200 ? 'جيدة' : 'تحتاج تحسين'}</div>
                    <div>• هيكل المقال: {formData.content.includes('<h2>') || formData.content.includes('##') ? 'منظم' : 'يحتاج تنظيم'}</div>
                    <div>• الكلمات المفتاحية: {formData.tags?.length || 0} علامة مستخدمة</div>
                    <div>• الصورة المميزة: {formData.featured_image ? 'متوفرة' : 'مفقودة'}</div>
                  </div>
                </div>
                
                {/* نصائح للتحسين */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h4 className="font-medium text-yellow-800 mb-2 flex items-center">
                    <ExclamationTriangleIcon className="w-5 h-5 ml-2" />
                    نصائح للتحسين:
                  </h4>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    {!formData.featured_image && <li>• أضف صورة مميزة لجذب المزيد من المشاهدات</li>}
                    {formData.content.length < 500 && <li>• زد طول المحتوى لتحسين SEO</li>}
                    {!formData.meta_description && <li>• أضف وصف SEO لتحسين الظهور في محركات البحث</li>}
                    {(!formData.tags || formData.tags.length < 3) && <li>• أضف علامات أكثر لتحسين التصنيف</li>}
                  </ul>
                </div>
                
                {/* اقتراحات AI */}
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <h4 className="font-medium text-purple-800 mb-2 flex items-center">
                    <SparklesIcon className="w-5 h-5 ml-2" />
                    اقتراحات الذكاء الاصطناعي:
                  </h4>
                  <div className="text-sm text-purple-700 space-y-2">
                    <div className="flex items-center justify-between">
                      <span>تحليل الكلمات المفتاحية</span>
                      <button
                        onClick={() => handleAIGenerate({ type: 'keywords' })}
                        className="px-3 py-1 bg-purple-600 text-white text-xs rounded hover:bg-purple-700"
                        disabled={isLoading}
                      >
                        تنفيذ
                      </button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span>تحسين العنوان</span>
                      <button
                        onClick={() => handleAIGenerate({ type: 'seo' })}
                        className="px-3 py-1 bg-purple-600 text-white text-xs rounded hover:bg-purple-700"
                        disabled={isLoading}
                      >
                        تنفيذ
                      </button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span>تحليل الأداء المتوقع</span>
                      <button
                        onClick={analyzePerformance}
                        className="px-3 py-1 bg-purple-600 text-white text-xs rounded hover:bg-purple-700"
                        disabled={isLoading}
                      >
                        تنفيذ
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center mb-2">
            <CheckCircleIcon className="w-5 h-5 text-green-600 ml-2" />
            <h4 className="font-medium text-green-800">تم بنجاح:</h4>
          </div>
          <ul className="text-sm text-green-700 space-y-1">
            {suggestions.map((suggestion, index) => (
              <li key={index}>• {suggestion}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AIArticleTools;