// Hook لإدارة التسويق الذكي - CELIA FASHION
import { useState, useEffect, useCallback } from 'react'

// أنواع البيانات
export interface MarketingAIStatus {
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

export interface CampaignData {
  campaign_id: string
  campaign_name: string
  campaign_type: string
  status: string
  target_reach: number
  engagement_rate: number
  created_at: string
}

export interface AnalyticsData {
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
  generated_at: string
}

export interface ContentGenerationRequest {
  type: 'instagram_post' | 'product_description' | 'hashtags'
  product?: {
    name: string
    category: string
    price: number
    description: string
  }
  category?: string
  style?: string
}

export interface EmailCampaignRequest {
  type: 'welcome' | 'abandoned_cart' | 'newsletter'
  target_segment?: string
  schedule_at?: string
}

export interface PromotionRequest {
  type: 'seasonal' | 'flash' | 'personalized'
  customer?: any
  target_category?: string
}

// Hook الرئيسي
export const useMarketingAI = () => {
  // حالات البيانات
  const [aiStatus, setAiStatus] = useState<MarketingAIStatus | null>(null)
  const [activeCampaigns, setActiveCampaigns] = useState<CampaignData[]>([])
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [generatedContent, setGeneratedContent] = useState<any>(null)
  
  // حالات التحميل والأخطاء
  const [loading, setLoading] = useState(false)
  const [systemLoading, setSystemLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // مساعد لمعالجة الطلبات
  const apiRequest = useCallback(async (url: string, options: RequestInit = {}) => {
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      
      if (!data.success && data.error) {
        throw new Error(data.error)
      }

      return data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'حدث خطأ غير معروف'
      setError(errorMessage)
      throw err
    }
  }, [])

  // جلب حالة نظام التسويق الذكي
  const fetchAIStatus = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const data = await apiRequest('/api/marketing/ai/status')
      setAiStatus(data)
      
      return data
    } catch (err) {
      console.error('خطأ في جلب حالة النظام:', err)
    } finally {
      setLoading(false)
    }
  }, [apiRequest])

  // جلب الحملات النشطة
  const fetchActiveCampaigns = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const data = await apiRequest('/api/marketing/ai/campaigns/active')
      setActiveCampaigns(data.active_campaigns || [])
      
      return data
    } catch (err) {
      console.error('خطأ في جلب الحملات:', err)
    } finally {
      setLoading(false)
    }
  }, [apiRequest])

  // جلب تحليلات التسويق
  const fetchAnalytics = useCallback(async (period: 'daily' | 'weekly' | 'monthly' = 'daily') => {
    try {
      setLoading(true)
      setError(null)
      
      const data = await apiRequest(`/api/marketing/ai/analytics/dashboard?period=${period}`)
      setAnalytics(data)
      
      return data
    } catch (err) {
      console.error('خطأ في جلب التحليلات:', err)
    } finally {
      setLoading(false)
    }
  }, [apiRequest])

  // تشغيل/إيقاف النظام
  const toggleSystem = useCallback(async (action: 'start' | 'stop' | 'restart') => {
    try {
      setSystemLoading(true)
      setError(null)
      
      const data = await apiRequest(`/api/marketing/ai/system/toggle?action=${action}`, {
        method: 'POST'
      })
      
      // تحديث الحالة بعد العملية
      await fetchAIStatus()
      
      return data
    } catch (err) {
      console.error('خطأ في تغيير حالة النظام:', err)
      throw err
    } finally {
      setSystemLoading(false)
    }
  }, [apiRequest, fetchAIStatus])

  // تهيئة النظام
  const initializeSystem = useCallback(async () => {
    try {
      setSystemLoading(true)
      setError(null)
      
      const data = await apiRequest('/api/marketing/ai/initialize', {
        method: 'POST'
      })
      
      // تحديث الحالة بعد التهيئة
      setTimeout(() => fetchAIStatus(), 2000)
      
      return data
    } catch (err) {
      console.error('خطأ في تهيئة النظام:', err)
      throw err
    } finally {
      setSystemLoading(false)
    }
  }, [apiRequest, fetchAIStatus])

  // تشغيل المهام اليومية
  const runDailyAutomation = useCallback(async () => {
    try {
      setSystemLoading(true)
      setError(null)
      
      const data = await apiRequest('/api/marketing/ai/daily-automation', {
        method: 'POST'
      })
      
      // تحديث الحالة
      setTimeout(() => fetchAIStatus(), 1000)
      
      return data
    } catch (err) {
      console.error('خطأ في تشغيل المهام اليومية:', err)
      throw err
    } finally {
      setSystemLoading(false)
    }
  }, [apiRequest, fetchAIStatus])

  // توليد محتوى بالذكاء الاصطناعي
  const generateContent = useCallback(async (request: ContentGenerationRequest) => {
    try {
      setSystemLoading(true)
      setError(null)
      
      const data = await apiRequest('/api/marketing/ai/content/generate', {
        method: 'POST',
        body: JSON.stringify(request)
      })
      
      setGeneratedContent(data.content)
      return data
    } catch (err) {
      console.error('خطأ في توليد المحتوى:', err)
      throw err
    } finally {
      setSystemLoading(false)
    }
  }, [apiRequest])

  // إنشاء حملة بريد إلكتروني
  const createEmailCampaign = useCallback(async (request: EmailCampaignRequest) => {
    try {
      setSystemLoading(true)
      setError(null)
      
      const data = await apiRequest('/api/marketing/ai/email/campaign', {
        method: 'POST',
        body: JSON.stringify(request)
      })
      
      // تحديث الحملات
      await fetchActiveCampaigns()
      
      return data
    } catch (err) {
      console.error('خطأ في إنشاء حملة البريد الإلكتروني:', err)
      throw err
    } finally {
      setSystemLoading(false)
    }
  }, [apiRequest, fetchActiveCampaigns])

  // توليد عرض ترويجي ذكي
  const generatePromotion = useCallback(async (request: PromotionRequest) => {
    try {
      setSystemLoading(true)
      setError(null)
      
      const data = await apiRequest('/api/marketing/ai/promotions/generate', {
        method: 'POST',
        body: JSON.stringify(request)
      })
      
      return data
    } catch (err) {
      console.error('خطأ في توليد العرض الترويجي:', err)
      throw err
    } finally {
      setSystemLoading(false)
    }
  }, [apiRequest])

  // الحصول على جدولة وسائل التواصل الاجتماعي
  const getSocialSchedule = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const data = await apiRequest('/api/marketing/ai/social/schedule')
      
      return data
    } catch (err) {
      console.error('خطأ في جلب جدولة المنشورات:', err)
      throw err
    } finally {
      setLoading(false)
    }
  }, [apiRequest])

  // الحصول على تحليل SEO
  const getSEOAnalysis = useCallback(async (pageType: 'product' | 'category' | 'article' = 'product') => {
    try {
      setLoading(true)
      setError(null)
      
      const data = await apiRequest(`/api/marketing/ai/seo/analysis?page_type=${pageType}`)
      
      return data
    } catch (err) {
      console.error('خطأ في تحليل SEO:', err)
      throw err
    } finally {
      setLoading(false)
    }
  }, [apiRequest])

  // الحصول على حالة برنامج الولاء
  const getLoyaltyStatus = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const data = await apiRequest('/api/marketing/ai/loyalty/status')
      
      return data
    } catch (err) {
      console.error('خطأ في جلب حالة برنامج الولاء:', err)
      throw err
    } finally {
      setLoading(false)
    }
  }, [apiRequest])

  // تحديث البيانات عند تحميل الـ hook
  useEffect(() => {
    fetchAIStatus()
    fetchActiveCampaigns()
    fetchAnalytics()
  }, [fetchAIStatus, fetchActiveCampaigns, fetchAnalytics])

  // دالة مساعدة لتنظيف الأخطاء
  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // دالة مساعدة لتحديث جميع البيانات
  const refreshAllData = useCallback(async () => {
    try {
      setLoading(true)
      await Promise.all([
        fetchAIStatus(),
        fetchActiveCampaigns(),
        fetchAnalytics()
      ])
    } catch (err) {
      console.error('خطأ في تحديث البيانات:', err)
    } finally {
      setLoading(false)
    }
  }, [fetchAIStatus, fetchActiveCampaigns, fetchAnalytics])

  return {
    // البيانات
    aiStatus,
    activeCampaigns,
    analytics,
    generatedContent,
    
    // حالات التحميل والأخطاء
    loading,
    systemLoading,
    error,
    
    // وظائف النظام
    fetchAIStatus,
    fetchActiveCampaigns,
    fetchAnalytics,
    toggleSystem,
    initializeSystem,
    runDailyAutomation,
    
    // وظائف المحتوى والحملات
    generateContent,
    createEmailCampaign,
    generatePromotion,
    getSocialSchedule,
    getSEOAnalysis,
    getLoyaltyStatus,
    
    // وظائف مساعدة
    clearError,
    refreshAllData,
    
    // حالات النظام المساعدة
    isSystemActive: aiStatus?.ai_system_active || false,
    totalCampaigns: activeCampaigns.length,
    hasError: error !== null
  }
}

export default useMarketingAI