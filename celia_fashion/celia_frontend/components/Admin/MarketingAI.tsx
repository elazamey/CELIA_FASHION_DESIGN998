// مكونات إدارة التسويق الذكي المتقدمة - CELIA FASHION
import React, { useState, useEffect } from 'react'
import { Line, Doughnut, Bar } from 'react-chartjs-2'
import useMarketingAI from '../../hooks/useMarketingAI'

// مكون إحصائيات سريعة
export const QuickStats: React.FC = () => {
  const { aiStatus, activeCampaigns, loading } = useMarketingAI()

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-8 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    )
  }

  const stats = [
    {
      title: 'حالة النظام',
      value: aiStatus?.ai_system_active ? 'نشط' : 'متوقف',
      color: aiStatus?.ai_system_active ? 'text-green-600' : 'text-red-600',
      bgColor: aiStatus?.ai_system_active ? 'bg-green-50' : 'bg-red-50',
      icon: aiStatus?.ai_system_active ? '✅' : '🔴'
    },
    {
      title: 'الحملات النشطة',
      value: activeCampaigns.length.toString(),
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      icon: '🚀'
    },
    {
      title: 'المهام المكتملة',
      value: aiStatus?.daily_tasks_completed?.toString() || '0',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      icon: '📋'
    },
    {
      title: 'الأنظمة الفعالة',
      value: Object.values(aiStatus?.subsystems || {}).filter(s => s === 'active').length.toString(),
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      icon: '⚙️'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, index) => (
        <div key={index} className={`${stat.bgColor} rounded-lg border p-6 transition-all hover:shadow-md`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{stat.title}</p>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
            <span className="text-3xl">{stat.icon}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

// مكون أزرار التحكم السريع
export const QuickActions: React.FC = () => {
  const { 
    toggleSystem, 
    runDailyAutomation, 
    initializeSystem, 
    systemLoading, 
    aiStatus,
    refreshAllData 
  } = useMarketingAI()

  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const handleAction = async (action: string, actionFn: () => Promise<any>) => {
    try {
      setActionLoading(action)
      await actionFn()
      await refreshAllData()
      
      // إظهار رسالة نجاح
      const messages: { [key: string]: string } = {
        'start': 'تم تشغيل النظام بنجاح',
        'stop': 'تم إيقاف النظام بنجاح',
        'restart': 'تم إعادة تشغيل النظام بنجاح',
        'daily': 'تم بدء تشغيل المهام اليومية',
        'initialize': 'تم تهيئة النظام بنجاح'
      }
      
      if (messages[action]) {
        // يمكن استخدام مكتبة Toast هنا
        alert(messages[action])
      }
    } catch (error) {
      console.error(`خطأ في ${action}:`, error)
      alert(`حدث خطأ في ${action}`)
    } finally {
      setActionLoading(null)
    }
  }

  const actions = [
    {
      id: 'start',
      label: '🟢 تشغيل النظام',
      action: () => toggleSystem('start'),
      disabled: systemLoading || aiStatus?.ai_system_active,
      className: 'bg-green-500 hover:bg-green-600 text-white'
    },
    {
      id: 'stop', 
      label: '🔴 إيقاف النظام',
      action: () => toggleSystem('stop'),
      disabled: systemLoading || !aiStatus?.ai_system_active,
      className: 'bg-red-500 hover:bg-red-600 text-white'
    },
    {
      id: 'restart',
      label: '🔄 إعادة التشغيل',
      action: () => toggleSystem('restart'),
      disabled: systemLoading,
      className: 'bg-orange-500 hover:bg-orange-600 text-white'
    },
    {
      id: 'daily',
      label: '⚡ المهام اليومية',
      action: runDailyAutomation,
      disabled: systemLoading || !aiStatus?.ai_system_active,
      className: 'bg-purple-500 hover:bg-purple-600 text-white'
    },
    {
      id: 'initialize',
      label: '🔧 تهيئة النظام',
      action: initializeSystem,
      disabled: systemLoading,
      className: 'bg-blue-500 hover:bg-blue-600 text-white'
    },
    {
      id: 'refresh',
      label: '🔄 تحديث البيانات',
      action: refreshAllData,
      disabled: systemLoading,
      className: 'bg-gray-500 hover:bg-gray-600 text-white'
    }
  ]

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4">🎛️ لوحة التحكم السريع</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {actions.map((action) => (
          <button
            key={action.id}
            onClick={() => handleAction(action.id, action.action)}
            disabled={action.disabled || actionLoading === action.id}
            className={`
              ${action.className} 
              disabled:opacity-50 disabled:cursor-not-allowed 
              font-medium py-3 px-4 rounded-lg transition-all duration-200 
              transform hover:scale-105 disabled:hover:scale-100
              text-sm lg:text-base
            `}
          >
            {actionLoading === action.id ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                جاري...
              </div>
            ) : (
              action.label
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

// مكون مولد المحتوى المتقدم
export const AdvancedContentGenerator: React.FC = () => {
  const { generateContent, generatedContent, systemLoading } = useMarketingAI()
  const [contentType, setContentType] = useState('instagram_post')
  const [productData, setProductData] = useState({
    name: 'فستان سهرة فاخر',
    category: 'فساتين',
    price: 299,
    description: 'فستان سهرة أنيق بتصميم عصري'
  })
  const [showResults, setShowResults] = useState(false)

  const handleGenerate = async () => {
    try {
      await generateContent({
        type: contentType as any,
        product: productData,
        category: productData.category,
        style: 'elegant'
      })
      setShowResults(true)
    } catch (error) {
      console.error('خطأ في توليد المحتوى:', error)
      alert('حدث خطأ في توليد المحتوى')
    }
  }

  const contentTypes = [
    { value: 'instagram_post', label: '📸 منشور إنستجرام', description: 'منشور تفاعلي مع وصف وهاشتاقات' },
    { value: 'product_description', label: '📝 وصف منتج', description: 'وصف تسويقي محسن للـ SEO' },
    { value: 'hashtags', label: '#️⃣ هاشتاقات', description: 'هاشتاقات مستهدفة وفعالة' }
  ]

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800">🎨 مولد المحتوى الذكي</h3>
        <div className="text-sm text-gray-500">بواسطة الذكاء الاصطناعي</div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* إعدادات التوليد */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">نوع المحتوى</label>
            <div className="space-y-2">
              {contentTypes.map((type) => (
                <label key={type.value} className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="contentType"
                    value={type.value}
                    checked={contentType === type.value}
                    onChange={(e) => setContentType(e.target.value)}
                    className="text-pink-500 focus:ring-pink-500"
                  />
                  <div className="mr-3">
                    <div className="font-medium text-gray-900">{type.label}</div>
                    <div className="text-sm text-gray-500">{type.description}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">اسم المنتج</label>
              <input
                type="text"
                value={productData.name}
                onChange={(e) => setProductData({ ...productData, name: e.target.value })}
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">الفئة</label>
              <select
                value={productData.category}
                onChange={(e) => setProductData({ ...productData, category: e.target.value })}
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              >
                <option value="فساتين">فساتين</option>
                <option value="بلوزات">بلوزات</option>
                <option value="تنانير">تنانير</option>
                <option value="أحذية">أحذية</option>
                <option value="إكسسوارات">إكسسوارات</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">السعر (ريال)</label>
              <input
                type="number"
                value={productData.price}
                onChange={(e) => setProductData({ ...productData, price: parseInt(e.target.value) })}
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">وصف مختصر</label>
            <textarea
              value={productData.description}
              onChange={(e) => setProductData({ ...productData, description: e.target.value })}
              rows={3}
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={systemLoading}
            className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 disabled:hover:scale-100"
          >
            {systemLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                جاري التوليد...
              </div>
            ) : (
              '✨ توليد المحتوى'
            )}
          </button>
        </div>

        {/* نتائج التوليد */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-gray-800">النتائج</h4>
            {generatedContent && (
              <button
                onClick={() => setShowResults(!showResults)}
                className="text-sm text-pink-600 hover:text-pink-800"
              >
                {showResults ? 'إخفاء' : 'إظهار'}
              </button>
            )}
          </div>

          {showResults && generatedContent ? (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 max-h-96 overflow-y-auto">
              <div className="space-y-3">
                {contentType === 'instagram_post' && typeof generatedContent === 'object' && (
                  <>
                    <div>
                      <h5 className="font-medium text-gray-800 mb-2">📝 النص:</h5>
                      <p className="text-gray-700 whitespace-pre-wrap">{generatedContent.text}</p>
                    </div>
                    {generatedContent.hashtags && (
                      <div>
                        <h5 className="font-medium text-gray-800 mb-2">#️⃣ الهاشتاقات:</h5>
                        <p className="text-blue-600">{generatedContent.hashtags}</p>
                      </div>
                    )}
                    {generatedContent.call_to_action && (
                      <div>
                        <h5 className="font-medium text-gray-800 mb-2">📢 دعوة للعمل:</h5>
                        <p className="text-purple-600 font-medium">{generatedContent.call_to_action}</p>
                      </div>
                    )}
                  </>
                )}
                
                {contentType !== 'instagram_post' && (
                  <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                    {typeof generatedContent === 'string' 
                      ? generatedContent 
                      : JSON.stringify(generatedContent, null, 2)
                    }
                  </pre>
                )}

                <div className="flex justify-end space-x-2 space-x-reverse pt-4 border-t">
                  <button
                    onClick={() => navigator.clipboard.writeText(
                      typeof generatedContent === 'string' 
                        ? generatedContent 
                        : JSON.stringify(generatedContent, null, 2)
                    )}
                    className="bg-gray-500 hover:bg-gray-600 text-white text-sm font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    📋 نسخ
                  </button>
                  <button
                    onClick={() => setShowResults(false)}
                    className="bg-pink-500 hover:bg-pink-600 text-white text-sm font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    ✨ توليد جديد
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <div className="text-6xl mb-4">🎨</div>
              <p className="text-gray-500 mb-2">لم يتم توليد محتوى بعد</p>
              <p className="text-sm text-gray-400">اختر نوع المحتوى واضغط على "توليد المحتوى"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// مكون الحملات النشطة المحسن
export const ActiveCampaignsGrid: React.FC = () => {
  const { activeCampaigns, loading, fetchActiveCampaigns } = useMarketingAI()

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-4">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800">🚀 الحملات النشطة</h3>
        <button 
          onClick={fetchActiveCampaigns}
          className="bg-pink-500 hover:bg-pink-600 text-white text-sm font-medium py-2 px-4 rounded-lg transition-colors"
        >
          🔄 تحديث
        </button>
      </div>

      {activeCampaigns.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeCampaigns.map((campaign, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <h4 className="font-bold text-gray-800 text-sm">{campaign.campaign_name}</h4>
                <div className={`inline-block px-2 py-1 rounded-full text-xs font-bold ${
                  campaign.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {campaign.status === 'active' ? 'نشطة' : 'مجدولة'}
                </div>
              </div>
              
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>النوع:</span>
                  <span className="font-medium">{campaign.campaign_type}</span>
                </div>
                <div className="flex justify-between">
                  <span>الوصول:</span>
                  <span className="font-medium">{campaign.target_reach.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>التفاعل:</span>
                  <span className="font-medium text-blue-600">{campaign.engagement_rate}%</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">
                    تم الإنشاء: {new Date(campaign.created_at).toLocaleDateString('ar')}
                  </span>
                  <button className="text-pink-600 hover:text-pink-800 text-xs font-medium">
                    عرض التفاصيل
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🎯</div>
          <h4 className="text-lg font-medium text-gray-800 mb-2">لا توجد حملات نشطة</h4>
          <p className="text-gray-500 mb-6">ابدأ بإنشاء حملة تسويقية جديدة لجذب المزيد من العملاء</p>
          <button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105">
            ✨ إنشاء حملة جديدة
          </button>
        </div>
      )}
    </div>
  )
}

export default {
  QuickStats,
  QuickActions,
  AdvancedContentGenerator,
  ActiveCampaignsGrid
}