// صفحة إدارة نظام التسويق الذكي - CELIA FASHION
import React, { useState, useEffect } from 'react'
import { NextPage } from 'next'
import Head from 'next/head'
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  Title, 
  Tooltip, 
  Legend,
  ArcElement,
  BarElement 
} from 'chart.js'
import { Line, Doughnut, Bar } from 'react-chartjs-2'

// تسجيل مكونات Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement
)

interface MarketingAIStatus {
  ai_system_active: boolean
  subsystems: {
    content_generator: string
    social_automation: string
    email_marketing: string
    seo_optimizer: string
    loyalty_program: string
    analytics_dashboard: string
    promotion_generator: string
  }
  last_update: string
  daily_tasks_completed: number
  campaigns_running: number
}

interface CampaignData {
  campaign_id: string
  campaign_name: string
  campaign_type: string
  status: string
  target_reach: number
  engagement_rate: number
  created_at: string
}

interface AnalyticsData {
  period: string
  report: {
    total_revenue: number
    conversion_rate: number
    customer_acquisition_cost: number
    email_open_rate: number
    social_engagement: number
    seo_traffic: number
  }
  insights: string[]
}

const MarketingAIAdminPage: NextPage = () => {
  // حالات الواجهة
  const [aiStatus, setAiStatus] = useState<MarketingAIStatus | null>(null)
  const [activeCampaigns, setActiveCampaigns] = useState<CampaignData[]>([])
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [systemLoading, setSystemLoading] = useState(false)
  const [selectedPeriod, setSelectedPeriod] = useState('daily')
  const [showContentGenerator, setShowContentGenerator] = useState(false)
  const [contentType, setContentType] = useState('instagram_post')
  const [generatedContent, setGeneratedContent] = useState('')

  // جلب البيانات عند تحميل الصفحة
  useEffect(() => {
    fetchAIStatus()
    fetchActiveCampaigns() 
    fetchAnalytics()
  }, [])

  // جلب حالة نظام التسويق الذكي
  const fetchAIStatus = async () => {
    try {
      const response = await fetch('/api/marketing/ai/status')
      const data = await response.json()
      if (data.success) {
        setAiStatus(data)
      }
    } catch (error) {
      console.error('خطأ في جلب حالة النظام:', error)
    }
  }

  // جلب الحملات النشطة
  const fetchActiveCampaigns = async () => {
    try {
      const response = await fetch('/api/marketing/ai/campaigns/active')
      const data = await response.json()
      if (data.success) {
        setActiveCampaigns(data.active_campaigns || [])
      }
    } catch (error) {
      console.error('خطأ في جلب الحملات:', error)
    }
  }

  // جلب تحليلات التسويق
  const fetchAnalytics = async () => {
    try {
      const response = await fetch(`/api/marketing/ai/analytics/dashboard?period=${selectedPeriod}`)
      const data = await response.json()
      if (data.success) {
        setAnalytics(data)
      }
    } catch (error) {
      console.error('خطأ في جلب التحليلات:', error)
    } finally {
      setLoading(false)
    }
  }

  // تشغيل/إيقاف النظام
  const toggleSystem = async (action: 'start' | 'stop' | 'restart') => {
    setSystemLoading(true)
    try {
      const response = await fetch(`/api/marketing/ai/system/toggle?action=${action}`, {
        method: 'POST'
      })
      const data = await response.json()
      if (data.success) {
        await fetchAIStatus()
        alert(`تم ${action === 'start' ? 'تشغيل' : action === 'stop' ? 'إيقاف' : 'إعادة تشغيل'} النظام بنجاح`)
      }
    } catch (error) {
      console.error('خطأ في تغيير حالة النظام:', error)
      alert('حدث خطأ في العملية')
    } finally {
      setSystemLoading(false)
    }
  }

  // تشغيل المهام اليومية
  const runDailyAutomation = async () => {
    setSystemLoading(true)
    try {
      const response = await fetch('/api/marketing/ai/daily-automation', {
        method: 'POST'
      })
      const data = await response.json()
      if (data.success) {
        alert('تم بدء تشغيل المهام اليومية')
        await fetchAIStatus()
      }
    } catch (error) {
      console.error('خطأ في تشغيل المهام اليومية:', error)
      alert('حدث خطأ في تشغيل المهام اليومية')
    } finally {
      setSystemLoading(false)
    }
  }

  // توليد محتوى بالذكاء الاصطناعي
  const generateContent = async () => {
    setSystemLoading(true)
    try {
      const response = await fetch('/api/marketing/ai/content/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          type: contentType,
          product: {
            name: 'فستان سهرة فاخر',
            category: 'فساتين',
            price: 299,
            description: 'فستان سهرة أنيق بتصميم عصري'
          }
        })
      })
      const data = await response.json()
      if (data.success) {
        setGeneratedContent(JSON.stringify(data.content, null, 2))
      }
    } catch (error) {
      console.error('خطأ في توليد المحتوى:', error)
      alert('حدث خطأ في توليد المحتوى')
    } finally {
      setSystemLoading(false)
    }
  }

  // بيانات المخططات
  const systemStatusChart = {
    labels: Object.keys(aiStatus?.subsystems || {}),
    datasets: [{
      data: Object.values(aiStatus?.subsystems || {}).map(status => 
        status === 'active' ? 1 : 0
      ),
      backgroundColor: [
        '#FF6B9D', '#FFC107', '#4CAF50', '#2196F3', 
        '#9C27B0', '#FF5722', '#795548'
      ],
      borderWidth: 2,
      borderColor: '#fff'
    }]
  }

  const performanceChart = analytics ? {
    labels: ['الإيرادات', 'معدل التحويل', 'تكلفة الاكتساب', 'فتح البريد', 'التفاعل الاجتماعي', 'زوار SEO'],
    datasets: [{
      label: 'الأداء',
      data: [
        analytics.report.total_revenue,
        analytics.report.conversion_rate,
        analytics.report.customer_acquisition_cost,
        analytics.report.email_open_rate,
        analytics.report.social_engagement,
        analytics.report.seo_traffic
      ],
      backgroundColor: 'rgba(255, 107, 157, 0.2)',
      borderColor: '#FF6B9D',
      borderWidth: 2,
      fill: true
    }]
  } : null

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">جاري تحميل لوحة تحكم التسويق الذكي...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>إدارة التسويق الذكي - CELIA FASHION</title>
        <meta name="description" content="لوحة تحكم نظام التسويق الذكي" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-6" dir="rtl">
        {/* العنوان الرئيسي */}
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              🤖 نظام التسويق الذكي
            </h1>
            <p className="text-gray-600">
              لوحة تحكم شاملة لإدارة التسويق بالذكاء الاصطناعي
            </p>
          </div>

          {/* حالة النظام */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-pink-100">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-500">حالة النظام</h3>
                  <p className={`text-2xl font-bold ${aiStatus?.ai_system_active ? 'text-green-600' : 'text-red-600'}`}>
                    {aiStatus?.ai_system_active ? 'نشط' : 'متوقف'}
                  </p>
                </div>
                <div className={`w-12 h-12 rounded-full ${aiStatus?.ai_system_active ? 'bg-green-100' : 'bg-red-100'} flex items-center justify-center`}>
                  <span className="text-2xl">
                    {aiStatus?.ai_system_active ? '✅' : '🔴'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-pink-100">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-500">المهام المكتملة</h3>
                  <p className="text-2xl font-bold text-blue-600">
                    {aiStatus?.daily_tasks_completed || 0}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-2xl">📋</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-pink-100">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-500">الحملات النشطة</h3>
                  <p className="text-2xl font-bold text-purple-600">
                    {aiStatus?.campaigns_running || 0}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                  <span className="text-2xl">🚀</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-pink-100">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-500">آخر تحديث</h3>
                  <p className="text-sm font-medium text-gray-700">
                    {aiStatus?.last_update || 'غير معروف'}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center">
                  <span className="text-2xl">⏰</span>
                </div>
              </div>
            </div>
          </div>

          {/* أزرار التحكم */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-pink-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4">🎛️ لوحة التحكم</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                onClick={() => toggleSystem('start')}
                disabled={systemLoading || aiStatus?.ai_system_active}
                className="bg-green-500 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                🟢 تشغيل النظام
              </button>
              
              <button
                onClick={() => toggleSystem('stop')}
                disabled={systemLoading || !aiStatus?.ai_system_active}
                className="bg-red-500 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                🔴 إيقاف النظام
              </button>
              
              <button
                onClick={() => toggleSystem('restart')}
                disabled={systemLoading}
                className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                🔄 إعادة التشغيل
              </button>
              
              <button
                onClick={runDailyAutomation}
                disabled={systemLoading || !aiStatus?.ai_system_active}
                className="bg-purple-500 hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                ⚡ تشغيل المهام اليومية
              </button>
            </div>
          </div>

          {/* إحصائيات الأنظمة الفرعية */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-pink-100">
              <h2 className="text-xl font-bold text-gray-800 mb-4">📊 حالة الأنظمة الفرعية</h2>
              {aiStatus && (
                <div className="h-64">
                  <Doughnut 
                    data={systemStatusChart}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'bottom'
                        }
                      }
                    }}
                  />
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-pink-100">
              <h2 className="text-xl font-bold text-gray-800 mb-4">📈 الأداء العام</h2>
              {performanceChart && (
                <div className="h-64">
                  <Line 
                    data={performanceChart}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          display: false
                        }
                      },
                      scales: {
                        y: {
                          beginAtZero: true
                        }
                      }
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* مولد المحتوى الذكي */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-pink-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">🎨 مولد المحتوى الذكي</h2>
              <button
                onClick={() => setShowContentGenerator(!showContentGenerator)}
                className="bg-pink-500 hover:bg-pink-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
              >
                {showContentGenerator ? 'إخفاء' : 'إظهار'}
              </button>
            </div>
            
            {showContentGenerator && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <select
                    value={contentType}
                    onChange={(e) => setContentType(e.target.value)}
                    className="border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  >
                    <option value="instagram_post">منشور إنستجرام</option>
                    <option value="product_description">وصف منتج</option>
                    <option value="hashtags">هاشتاقات</option>
                  </select>
                  
                  <button
                    onClick={generateContent}
                    disabled={systemLoading}
                    className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-lg transition-colors"
                  >
                    {systemLoading ? 'جاري التوليد...' : '✨ توليد المحتوى'}
                  </button>
                </div>
                
                {generatedContent && (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h3 className="font-bold text-gray-800 mb-2">المحتوى المولد:</h3>
                    <pre className="text-sm text-gray-700 whitespace-pre-wrap">{generatedContent}</pre>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* الحملات النشطة */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-pink-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4">🚀 الحملات النشطة</h2>
            {activeCampaigns.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeCampaigns.map((campaign, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <h3 className="font-bold text-gray-800 mb-2">{campaign.campaign_name}</h3>
                    <p className="text-sm text-gray-600 mb-2">النوع: {campaign.campaign_type}</p>
                    <p className="text-sm text-gray-600 mb-2">الوصول: {campaign.target_reach.toLocaleString()}</p>
                    <p className="text-sm text-gray-600">التفاعل: {campaign.engagement_rate}%</p>
                    <div className={`inline-block px-2 py-1 rounded-full text-xs font-bold mt-2 ${
                      campaign.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {campaign.status === 'active' ? 'نشطة' : 'مجدولة'}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">لا توجد حملات نشطة حالياً</p>
                <button 
                  onClick={fetchActiveCampaigns}
                  className="bg-pink-500 hover:bg-pink-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                >
                  تحديث
                </button>
              </div>
            )}
          </div>

          {/* الرؤى الذكية */}
          {analytics?.insights && analytics.insights.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6 border border-pink-100">
              <h2 className="text-xl font-bold text-gray-800 mb-4">💡 الرؤى الذكية</h2>
              <div className="space-y-3">
                {analytics.insights.map((insight, index) => (
                  <div key={index} className="flex items-start space-x-3 space-x-reverse">
                    <span className="text-yellow-500 text-xl">💡</span>
                    <p className="text-gray-700">{insight}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default MarketingAIAdminPage