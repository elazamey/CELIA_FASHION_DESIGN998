// مكون React لعرض مراقبة الأداء والمقاييس
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { performanceManager, usePerformance } from '@/lib/performance';
import { 
  ChartBarIcon, 
  ClockIcon, 
  DevicePhoneMobileIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';

interface PerformanceMonitorProps {
  showRealTime?: boolean;
  compact?: boolean;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

const PerformanceMonitor: React.FC<PerformanceMonitorProps> = ({
  showRealTime = false,
  compact = false,
  autoRefresh = false,
  refreshInterval = 30000 // 30 seconds
}) => {
  const { analyze, generateReport } = usePerformance();
  const [metrics, setMetrics] = useState<any>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const loadMetrics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await analyze();
      setMetrics(result.metrics);
      setAnalysis(result);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطأ في تحميل المقاييس');
    } finally {
      setLoading(false);
    }
  }, [analyze]);

  useEffect(() => {
    loadMetrics();
    
    if (autoRefresh) {
      const interval = setInterval(loadMetrics, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [loadMetrics, autoRefresh, refreshInterval]);

  const getMetricColor = (value: number, thresholds: any) => {
    if (value <= thresholds.good) return 'text-green-600';
    if (value <= thresholds.needsImprovement) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A+': case 'A': return 'text-green-600';
      case 'B': case 'C': return 'text-yellow-600';
      default: return 'text-red-600';
    }
  };

  const formatTime = (ms: number) => {
    return `${Math.round(ms)}ms`;
  };

  const formatBytes = (bytes: number) => {
    const sizes = ['بايت', 'كيلوبايت', 'ميجابايت'];
    if (bytes === 0) return '0 بايت';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  if (compact) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-gray-900">أداء الصفحة</h3>
          <div className="flex items-center space-x-2">
            {analysis && (
              <span className={`text-lg font-bold ${getGradeColor(analysis.grade)}`}>
                {analysis.grade}
              </span>
            )}
            <button
              onClick={loadMetrics}
              disabled={loading}
              className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
            >
              <ArrowPathIcon className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
        
        {analysis && (
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="text-center">
                <div className={`font-medium ${getMetricColor(analysis.metrics.lcp, analysis.thresholds?.lcp)}`}>
                  {formatTime(analysis.metrics.lcp)}
                </div>
                <div className="text-gray-500">LCP</div>
              </div>
              <div className="text-center">
                <div className={`font-medium ${getMetricColor(analysis.metrics.fid, analysis.thresholds?.fid)}`}>
                  {formatTime(analysis.metrics.fid)}
                </div>
                <div className="text-gray-500">FID</div>
              </div>
              <div className="text-center">
                <div className={`font-medium ${getMetricColor(analysis.metrics.cls, analysis.thresholds?.cls)}`}>
                  {analysis.metrics.cls.toFixed(3)}
                </div>
                <div className="text-gray-500">CLS</div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <ChartBarIcon className="h-6 w-6 text-blue-600 ml-2" />
            <h2 className="text-xl font-bold text-gray-900">مراقب الأداء</h2>
          </div>
          
          <div className="flex items-center space-x-3">
            <span className="text-sm text-gray-500">
              آخر تحديث: {lastUpdated.toLocaleTimeString('ar-SA')}
            </span>
            <button
              onClick={loadMetrics}
              disabled={loading}
              className="px-3 py-1 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center"
            >
              <ArrowPathIcon className={`h-4 w-4 ml-1 ${loading ? 'animate-spin' : ''}`} />
              تحديث
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center">
            <XCircleIcon className="h-5 w-5 text-red-400 ml-2" />
            <span className="text-red-800 text-sm">{error}</span>
          </div>
        )}

        {loading && !metrics && (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="mr-3 text-gray-600">جاري تحميل مقاييس الأداء...</span>
          </div>
        )}

        {analysis && (
          <div className="space-y-6">
            {/* النتيجة الإجمالية */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">النتيجة الإجمالية</h3>
                  <p className="text-gray-600">{analysis.level}</p>
                </div>
                <div className="text-right">
                  <div className={`text-3xl font-bold ${getGradeColor(analysis.grade)}`}>
                    {analysis.grade}
                  </div>
                  <div className="text-sm text-gray-600">
                    {analysis.score}/100
                  </div>
                </div>
              </div>
            </div>

            {/* Core Web Vitals */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Core Web Vitals</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">LCP</span>
                    <span className="text-xs text-gray-500">Largest Contentful Paint</span>
                  </div>
                  <div className={`text-2xl font-bold ${getMetricColor(analysis.metrics.lcp, analysis.thresholds?.lcp)}`}>
                    {formatTime(analysis.metrics.lcp)}
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">FID</span>
                    <span className="text-xs text-gray-500">First Input Delay</span>
                  </div>
                  <div className={`text-2xl font-bold ${getMetricColor(analysis.metrics.fid, analysis.thresholds?.fid)}`}>
                    {formatTime(analysis.metrics.fid)}
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">CLS</span>
                    <span className="text-xs text-gray-500">Cumulative Layout Shift</span>
                  </div>
                  <div className={`text-2xl font-bold ${getMetricColor(analysis.metrics.cls, analysis.thresholds?.cls)}`}>
                    {analysis.metrics.cls.toFixed(3)}
                  </div>
                </div>
              </div>
            </div>

            {/* مقاييس إضافية */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">مقاييس إضافية</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center">
                    <ClockIcon className="h-5 w-5 text-gray-400 ml-2" />
                    <span className="text-sm text-gray-600">FCP</span>
                  </div>
                  <div className="text-lg font-semibold mt-1">{formatTime(analysis.metrics.fcp)}</div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center">
                    <DevicePhoneMobileIcon className="h-5 w-5 text-gray-400 ml-2" />
                    <span className="text-sm text-gray-600">TTFB</span>
                  </div>
                  <div className="text-lg font-semibold mt-1">{formatTime(analysis.metrics.ttfb)}</div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center">
                    <span className="text-sm text-gray-600">الذاكرة</span>
                  </div>
                  <div className="text-lg font-semibold mt-1">
                    {formatBytes(analysis.metrics.usedJSHeapSize)}
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center">
                    <span className="text-sm text-gray-600">الاتصال</span>
                  </div>
                  <div className="text-lg font-semibold mt-1">{analysis.metrics.effectiveType}</div>
                </div>
              </div>
            </div>

            {/* المشاكل */}
            {analysis.issues && analysis.issues.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">المشاكل المكتشفة</h3>
                <div className="space-y-3">
                  {analysis.issues.map((issue: any, index: number) => (
                    <div key={index} className="border rounded-lg p-3 flex items-start">
                      <ExclamationTriangleIcon className={`h-5 w-5 ml-2 mt-0.5 ${
                        issue.type === 'error' ? 'text-red-500' : 'text-yellow-500'
                      }`} />
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{issue.metric}</div>
                        <div className="text-sm text-gray-600 mt-1">{issue.description}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          <span className="font-medium">الحل:</span> {issue.solution}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* التوصيات */}
            {analysis.suggestions && analysis.suggestions.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">توصيات التحسين</h3>
                <div className="space-y-3">
                  {analysis.suggestions.slice(0, 5).map((suggestion: any, index: number) => (
                    <div key={index} className="border rounded-lg p-3 flex items-start">
                      <CheckCircleIcon className="h-5 w-5 text-green-500 ml-2 mt-0.5" />
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{suggestion.title}</div>
                        <div className="text-sm text-gray-600 mt-1">{suggestion.description}</div>
                        <div className="flex items-center mt-2 text-xs">
                          <span className={`px-2 py-1 rounded-full ${
                            suggestion.impact === 'high' ? 'bg-red-100 text-red-800' :
                            suggestion.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            تأثير {suggestion.impact === 'high' ? 'عالي' : suggestion.impact === 'medium' ? 'متوسط' : 'منخفض'}
                          </span>
                          <span className="mr-2 px-2 py-1 bg-gray-100 text-gray-800 rounded-full">
                            الجهد {suggestion.effort === 'high' ? 'عالي' : suggestion.effort === 'medium' ? 'متوسط' : 'منخفض'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PerformanceMonitor;