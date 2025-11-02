import React from 'react';
import {
  TrendingUp,
  Clock,
  Filter,
  Search,
  BarChart3,
  Target,
  Zap,
  Calendar,
  Eye,
  Download,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { useSearchStore } from '../../store/search';
import { SearchResult } from '../../utils/search';
import { cn } from '../../utils/search';

interface SearchStatsProps {
  className?: string;
  showCharts?: boolean;
  showRecommendations?: boolean;
  compact?: boolean;
  onRefresh?: () => void;
  onExport?: () => void;
}

interface StatItem {
  label: string;
  value: string | number;
  change?: string;
  changeType?: 'increase' | 'decrease' | 'neutral';
  icon: React.ReactNode;
  color: string;
}

const SearchStats: React.FC<SearchStatsProps> = ({
  className,
  showCharts = true,
  showRecommendations = true,
  compact = false,
  onRefresh,
  onExport
}) => {
  const {
    results,
    totalResults,
    isLoading,
    searchTime,
    resultsCount,
    currentOptions,
    searchHistory,
    recentSearches,
    activeFilters
  } = useSearchStore();

  // حساب الإحصائيات الأساسية
  const stats: StatItem[] = [
    {
      label: 'إجمالي النتائج',
      value: totalResults.toLocaleString('ar-SA'),
      icon: <Search className="h-5 w-5" />,
      color: 'blue'
    },
    {
      label: 'نتائج العرض',
      value: resultsCount.toLocaleString('ar-SA'),
      icon: <Eye className="h-5 w-5" />,
      color: 'green'
    },
    {
      label: 'زمن البحث',
      value: `${searchTime}ms`,
      icon: <Clock className="h-5 w-5" />,
      color: 'yellow'
    },
    {
      label: 'الفلاتر المطبقة',
      value: Object.keys(activeFilters).length,
      icon: <Filter className="h-5 w-5" />,
      color: 'purple'
    }
  ];

  // حساب معدل نجاح البحث
  const successRate = totalResults > 0 ? (resultsCount / totalResults) * 100 : 0;

  // تحليل أداء البحث
  const performanceAnalysis = {
    isFast: searchTime < 500,
    isGoodResult: resultsCount > 0,
    hasFilters: Object.keys(activeFilters).length > 0,
    isSpecific: currentOptions.query.length > 0,
    suggestionCount: resultsCount > 100 ? 'many' : resultsCount > 10 ? 'medium' : 'few'
  };

  // التوصيات
  const recommendations = React.useMemo(() => {
    const recs: { type: 'success' | 'warning' | 'info'; message: string; action?: string }[] = [];
    
    if (isLoading) {
      recs.push({
        type: 'info',
        message: 'جاري البحث في قاعدة البيانات...',
      });
    }
    
    if (!isLoading && resultsCount === 0) {
      recs.push({
        type: 'warning',
        message: 'لا توجد نتائج للبحث الحالي',
        action: 'جرب تغيير كلمات البحث أو الفلاتر'
      });
    }
    
    if (performanceAnalysis.isFast && performanceAnalysis.isGoodResult) {
      recs.push({
        type: 'success',
        message: 'نتائج سريعة وفعالة!'
      });
    } else if (!performanceAnalysis.isFast) {
      recs.push({
        type: 'warning',
        message: 'يمكن تحسين أداء البحث',
        action: 'إضافة فلاتر أكثر تحديداً'
      });
    }
    
    if (resultsCount > 1000) {
      recs.push({
        type: 'info',
        message: 'الكثير من النتائج قد يؤثر على الأداء',
        action: 'استخدم فلاتر أكثر تحديداً'
      });
    }
    
    if (recentSearches.length > 0) {
      recs.push({
        type: 'info',
        message: `تم إجراء ${recentSearches.length} عمليات بحث حديثة`,
        action: 'استخدم البحثات المحفوظة'
      });
    }
    
    return recs;
  }, [isLoading, resultsCount, performanceAnalysis, recentSearches.length]);

  // معلومات إضافية
  const additionalStats = [
    {
      label: 'معدل النجاح',
      value: `${successRate.toFixed(1)}%`,
      icon: <Target className="h-4 w-4" />
    },
    {
      label: 'البحثات الأخيرة',
      value: searchHistory.length,
      icon: <Calendar className="h-4 w-4" />
    },
    {
      label: 'نوع البحث',
      value: currentOptions.type,
      icon: <BarChart3 className="h-4 w-4" />
    },
    {
      label: 'ترتيب',
      value: currentOptions.sortOrder === 'asc' ? 'تصاعدي' : 'تنازلي',
      icon: <TrendingUp className="h-4 w-4" />
    }
  ];

  // تنسيق الحالة
  const getStatusIcon = (type: 'success' | 'warning' | 'info') => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'info':
        return <XCircle className="h-4 w-4 text-blue-500" />;
    }
  };

  const getStatusColor = (type: 'success' | 'warning' | 'info') => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'info':
        return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'bg-blue-100 text-blue-600',
      green: 'bg-green-100 text-green-600',
      yellow: 'bg-yellow-100 text-yellow-600',
      purple: 'bg-purple-100 text-purple-600',
      red: 'bg-red-100 text-red-600',
      gray: 'bg-gray-100 text-gray-600'
    };
    return colors[color as keyof typeof colors] || colors.gray;
  };

  if (compact) {
    return (
      <div className={cn('bg-white border border-gray-200 rounded-lg p-4', className)}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">إحصائيات البحث</h3>
          <div className="flex items-center space-x-2">
            {onRefresh && (
              <button
                onClick={onRefresh}
                className="p-1 text-gray-600 hover:text-gray-800 transition-colors"
                title="تحديث الإحصائيات"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            )}
            {onExport && (
              <button
                onClick={onExport}
                className="p-1 text-gray-600 hover:text-gray-800 transition-colors"
                title="تصدير الإحصائيات"
              >
                <Download className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {stats.slice(0, 4).map((stat, index) => (
            <div key={index} className="text-center">
              <div className={cn('w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-1', getColorClasses(stat.color))}>
                {stat.icon}
              </div>
              <div className="text-lg font-bold text-gray-900">{stat.value}</div>
              <div className="text-xs text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('bg-white border border-gray-200 rounded-lg', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <BarChart3 className="h-5 w-5 text-gray-600" />
          <h3 className="font-semibold text-gray-900">إحصائيات البحث</h3>
        </div>
        
        <div className="flex items-center space-x-2">
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className={cn(
                'flex items-center space-x-1 px-3 py-1 text-sm transition-colors',
                isLoading 
                  ? 'text-gray-400 cursor-not-allowed' 
                  : 'text-gray-600 hover:text-gray-800'
              )}
            >
              <RefreshCw className={cn('h-4 w-4', isLoading && 'animate-spin')} />
              <span>تحديث</span>
            </button>
          )}
          
          {onExport && (
            <button
              onClick={onExport}
              className="flex items-center space-x-1 px-3 py-1 text-sm text-gray-600 hover:text-gray-800 transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>تصدير</span>
            </button>
          )}
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* الإحصائيات الرئيسية */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">الإحصائيات الرئيسية</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <div className={cn('w-8 h-8 rounded-full flex items-center justify-center', getColorClasses(stat.color))}>
                    {stat.icon}
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
                {stat.change && (
                  <div className={cn(
                    'text-xs mt-1',
                    stat.changeType === 'increase' ? 'text-green-600' : 
                    stat.changeType === 'decrease' ? 'text-red-600' : 'text-gray-600'
                  )}>
                    {stat.change}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* معلومات إضافية */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">تفاصيل البحث</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {additionalStats.map((stat, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 text-gray-500">
                    {stat.icon}
                  </div>
                  <span className="text-sm text-gray-700">{stat.label}</span>
                </div>
                <span className="text-sm font-medium text-gray-900">{stat.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* تحليل الأداء */}
        {showCharts && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">تحليل الأداء</h4>
            <div className="space-y-3">
              {/* شريط النجاح */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600">معدل النجاح</span>
                  <span className="text-sm font-medium">{successRate.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(successRate, 100)}%` }}
                  ></div>
                </div>
              </div>

              {/* مؤشرات الأداء */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">سرعة البحث</span>
                    <div className="flex items-center space-x-1">
                      {performanceAnalysis.isFast ? (
                        <Zap className="h-4 w-4 text-green-500" />
                      ) : (
                        <Clock className="h-4 w-4 text-yellow-500" />
                      )}
                      <span className={performanceAnalysis.isFast ? 'text-green-600' : 'text-yellow-600'}>
                        {performanceAnalysis.isFast ? 'سريع' : 'بطيء'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">عدد النتائج</span>
                    <div className="flex items-center space-x-1">
                      {performanceAnalysis.isGoodResult ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                      <span className={performanceAnalysis.isGoodResult ? 'text-green-600' : 'text-red-600'}>
                        {performanceAnalysis.isGoodResult ? 'جيد' : 'لا يوجد'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">تحديد البحث</span>
                    <div className="flex items-center space-x-1">
                      {performanceAnalysis.hasFilters ? (
                        <Filter className="h-4 w-4 text-blue-500" />
                      ) : (
                        <Filter className="h-4 w-4 text-gray-400" />
                      )}
                      <span className={performanceAnalysis.hasFilters ? 'text-blue-600' : 'text-gray-400'}>
                        {performanceAnalysis.hasFilters ? 'محدد' : 'عام'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">الاستعلام</span>
                    <div className="flex items-center space-x-1">
                      {performanceAnalysis.isSpecific ? (
                        <Target className="h-4 w-4 text-purple-500" />
                      ) : (
                        <Search className="h-4 w-4 text-gray-400" />
                      )}
                      <span className={performanceAnalysis.isSpecific ? 'text-purple-600' : 'text-gray-400'}>
                        {performanceAnalysis.isSpecific ? 'محدد' : 'عام'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* التوصيات */}
        {showRecommendations && recommendations.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">التوصيات</h4>
            <div className="space-y-2">
              {recommendations.map((rec, index) => (
                <div 
                  key={index} 
                  className={cn(
                    'flex items-start space-x-2 p-3 rounded-lg border',
                    getStatusColor(rec.type)
                  )}
                >
                  {getStatusIcon(rec.type)}
                  <div className="flex-1">
                    <p className="text-sm">{rec.message}</p>
                    {rec.action && (
                      <p className="text-xs mt-1 opacity-75">{rec.action}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* معلومات إضافية */}
        {currentOptions.query && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">استعلام البحث</h4>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center space-x-2 mb-2">
                <Search className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">النص المبحوث:</span>
              </div>
              <p className="text-sm text-gray-900 font-mono bg-white px-2 py-1 rounded border">
                {currentOptions.query}
              </p>
            </div>
          </div>
        )}

        {/* تاريخ البحث */}
        {searchHistory.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">البحثات الأخيرة</h4>
            <div className="space-y-2">
              {searchHistory.slice(0, 5).map((search, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span className="text-sm text-gray-700">{search.query || 'بحث بدون نص'}</span>
                  <span className="text-xs text-gray-500">
                    {new Intl.DateTimeFormat('ar-SA', {
                      hour: '2-digit',
                      minute: '2-digit'
                    }).format(new Date())}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchStats;