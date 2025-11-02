/**
 * ArticleStatsCard - بطاقة إحصائيات المقالات
 * عرض إحصائيات سريعة بصرياً مع ألوان وأيقونات مختلفة
 */

import React from 'react';
import {
  ArrowUpIcon,
  ArrowDownIcon,
  MinusIcon,
  EyeIcon,
  HeartIcon,
  ChatBubbleLeftIcon,
  DocumentTextIcon,
  CalendarIcon,
  ClockIcon,
  TagIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

interface ArticleStatsCardProps {
  title: string;
  value: number | string;
  icon?: string;
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'gray' | 'indigo';
  trend?: {
    value: number;
    period: string;
    isPositive?: boolean;
  };
  subtitle?: string;
  onClick?: () => void;
  className?: string;
  loading?: boolean;
}

export const ArticleStatsCard: React.FC<ArticleStatsCardProps> = ({
  title,
  value,
  icon,
  color = 'blue',
  trend,
  subtitle,
  onClick,
  className = '',
  loading = false
}) => {
  
  // مخططات الألوان
  const colorSchemes = {
    blue: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      icon: 'text-blue-600',
      iconBg: 'bg-blue-100',
      text: 'text-blue-900',
      value: 'text-blue-600'
    },
    green: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      icon: 'text-green-600',
      iconBg: 'bg-green-100',
      text: 'text-green-900',
      value: 'text-green-600'
    },
    yellow: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      icon: 'text-yellow-600',
      iconBg: 'bg-yellow-100',
      text: 'text-yellow-900',
      value: 'text-yellow-600'
    },
    red: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      icon: 'text-red-600',
      iconBg: 'bg-red-100',
      text: 'text-red-900',
      value: 'text-red-600'
    },
    purple: {
      bg: 'bg-purple-50',
      border: 'border-purple-200',
      icon: 'text-purple-600',
      iconBg: 'bg-purple-100',
      text: 'text-purple-900',
      value: 'text-purple-600'
    },
    gray: {
      bg: 'bg-gray-50',
      border: 'border-gray-200',
      icon: 'text-gray-600',
      iconBg: 'bg-gray-100',
      text: 'text-gray-900',
      value: 'text-gray-600'
    },
    indigo: {
      bg: 'bg-indigo-50',
      border: 'border-indigo-200',
      icon: 'text-indigo-600',
      iconBg: 'bg-indigo-100',
      text: 'text-indigo-900',
      value: 'text-indigo-600'
    }
  };

  // رموز الأيقونات المختلفة
  const getIcon = (iconName: string) => {
    const iconMap = {
      '👁️': EyeIcon,
      '❤️': HeartSolidIcon,
      '💬': ChatBubbleLeftIcon,
      '📝': DocumentTextIcon,
      '📅': CalendarIcon,
      '⏰': ClockIcon,
      '🏷️': TagIcon,
      '↗️': ArrowUpIcon,
      '↘️': ArrowDownIcon,
      '➖': MinusIcon
    };

    const IconComponent = iconMap[iconName as keyof typeof iconMap];
    return IconComponent ? <IconComponent className="w-6 h-6" /> : <span className="text-2xl">{iconName}</span>;
  };

  // تنسيق القيم
  const formatValue = (val: number | string) => {
    if (typeof val === 'number') {
      if (val >= 1000000) {
        return (val / 1000000).toFixed(1) + 'م';
      } else if (val >= 1000) {
        return (val / 1000).toFixed(1) + 'ك';
      }
      return val.toLocaleString('ar-SA');
    }
    return val;
  };

  const currentScheme = colorSchemes[color];

  // إذا كان في حالة التحميل
  if (loading) {
    return (
      <div className={`${currentScheme.bg} ${currentScheme.border} border rounded-lg p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="flex items-center justify-between mb-4">
            <div className="h-4 bg-gray-200 rounded w-24"></div>
            <div className={`${currentScheme.iconBg} rounded-full p-2`}>
              <div className="w-6 h-6 bg-gray-300 rounded"></div>
            </div>
          </div>
          <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
          <div className="h-3 bg-gray-200 rounded w-20"></div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`
        ${currentScheme.bg} ${currentScheme.border} border rounded-lg p-6 
        transition-all duration-200 hover:shadow-md cursor-pointer
        ${onClick ? 'hover:scale-105' : ''}
        ${className}
      `}
      onClick={onClick}
    >
      
      {/* Header مع العنوان والأيقونة */}
      <div className="flex items-center justify-between mb-4">
        <h3 className={`text-sm font-medium ${currentScheme.text} opacity-80`}>
          {title}
        </h3>
        <div className={`${currentScheme.iconBg} rounded-full p-2`}>
          {icon ? (
            <div className={currentScheme.icon}>
              {getIcon(icon)}
            </div>
          ) : (
            <div className={`w-6 h-6 ${currentScheme.icon} flex items-center justify-center`}>
              <span className="text-lg">📊</span>
            </div>
          )}
        </div>
      </div>

      {/* القيمة الرئيسية */}
      <div className="mb-2">
        <p className={`text-3xl font-bold ${currentScheme.value}`}>
          {formatValue(value)}
        </p>
      </div>

      {/* العنوان الفرعي والاتجاه */}
      <div className="flex items-center justify-between">
        {subtitle && (
          <span className={`text-sm ${currentScheme.text} opacity-60`}>
            {subtitle}
          </span>
        )}
        
        {trend && (
          <div className="flex items-center">
            <div className={`flex items-center text-sm ${
              trend.isPositive === true ? 'text-green-600' :
              trend.isPositive === false ? 'text-red-600' :
              'text-gray-600'
            }`}>
              {trend.isPositive === true && <ArrowUpIcon className="w-4 h-4 ml-1" />}
              {trend.isPositive === false && <ArrowDownIcon className="w-4 h-4 ml-1" />}
              {trend.isPositive === undefined && <MinusIcon className="w-4 h-4 ml-1" />}
              <span className="font-medium">
                {Math.abs(trend.value)}%
              </span>
            </div>
            {trend.period && (
              <span className="text-xs text-gray-500 mr-1">
                {trend.period}
              </span>
            )}
          </div>
        )}
      </div>

      {/* مؤشر مرئي إضافي */}
      {trend && (
        <div className="mt-3">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                trend.isPositive === true ? 'bg-green-500' :
                trend.isPositive === false ? 'bg-red-500' :
                'bg-gray-400'
              }`}
              style={{ width: `${Math.min(Math.abs(trend.value), 100)}%` }}
            ></div>
          </div>
        </div>
      )}
    </div>
  );
};

// مكون لبطاقات الإحصائيات المتخصصة
export const ArticleViewStatsCard: React.FC<{
  views: number;
  trend?: { value: number; period: string; isPositive?: boolean };
}> = ({ views, trend }) => (
  <ArticleStatsCard
    title="إجمالي المشاهدات"
    value={views}
    icon="👁️"
    color="blue"
    trend={trend}
    subtitle="مشاهدة"
  />
);

export const ArticleLikesStatsCard: React.FC<{
  likes: number;
  trend?: { value: number; period: string; isPositive?: boolean };
}> = ({ likes, trend }) => (
  <ArticleStatsCard
    title="الإعجابات"
    value={likes}
    icon="❤️"
    color="red"
    trend={trend}
    subtitle="إعجاب"
  />
);

export const ArticleCommentsStatsCard: React.FC<{
  comments: number;
  trend?: { value: number; period: string; isPositive?: boolean };
}> = ({ comments, trend }) => (
  <ArticleStatsCard
    title="التعليقات"
    value={comments}
    icon="💬"
    color="green"
    trend={trend}
    subtitle="تعليق"
  />
);

export const ArticleEngagementCard: React.FC<{
  engagementRate: number;
  trend?: { value: number; period: string; isPositive?: boolean };
}> = ({ engagementRate, trend }) => (
  <ArticleStatsCard
    title="معدل التفاعل"
    value={`${engagementRate}%`}
    icon="📊"
    color="purple"
    trend={trend}
    subtitle="تفاعل"
  />
);

export const ArticleReadingTimeCard: React.FC<{
  averageTime: number;
  trend?: { value: number; period: string; isPositive?: boolean };
}> = ({ averageTime, trend }) => (
  <ArticleStatsCard
    title="متوسط وقت القراءة"
    value={`${averageTime} د`}
    icon="⏰"
    color="indigo"
    trend={trend}
    subtitle="دقيقة"
  />
);

export const ArticlePublishedCountCard: React.FC<{
  publishedCount: number;
  trend?: { value: number; period: string; isPositive?: boolean };
}> = ({ publishedCount, trend }) => (
  <ArticleStatsCard
    title="المقالات المنشورة"
    value={publishedCount}
    icon="✅"
    color="green"
    trend={trend}
    subtitle="مقال"
  />
);

export const ArticleDraftCountCard: React.FC<{
  draftCount: number;
  trend?: { value: number; period: string; isPositive?: boolean };
}> = ({ draftCount, trend }) => (
  <ArticleStatsCard
    title="المقالات المسودة"
    value={draftCount}
    icon="📝"
    color="yellow"
    trend={trend}
    subtitle="مقال"
  />
);

export const ArticleScheduledCountCard: React.FC<{
  scheduledCount: number;
  trend?: { value: number; period: string; isPositive?: boolean };
}> = ({ scheduledCount, trend }) => (
  <ArticleStatsCard
    title="المقالات المجدولة"
    value={scheduledCount}
    icon="📅"
    color="purple"
    trend={trend}
    subtitle="مقال"
  />
);

// مكون لإحصائيات عامة مع رسوم بيانية
export const ArticleStatsOverview: React.FC<{
  data: {
    totalArticles: number;
    published: number;
    drafts: number;
    scheduled: number;
    totalViews: number;
    totalLikes: number;
    totalComments: number;
    avgEngagement: number;
  };
  className?: string;
}> = ({ data, className = '' }) => (
  <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 ${className}`}>
    <ArticleStatsCard
      title="إجمالي المقالات"
      value={data.totalArticles}
      icon="📝"
      color="blue"
      subtitle="مقال"
    />
    
    <ArticleStatsCard
      title="منشور"
      value={data.published}
      icon="✅"
      color="green"
      subtitle="مقال"
    />
    
    <ArticleStatsCard
      title="مسودة"
      value={data.drafts}
      icon="📝"
      color="yellow"
      subtitle="مقال"
    />
    
    <ArticleStatsCard
      title="مجدول"
      value={data.scheduled}
      icon="📅"
      color="purple"
      subtitle="مقال"
    />
    
    <ArticleStatsCard
      title="إجمالي المشاهدات"
      value={data.totalViews}
      icon="👁️"
      color="blue"
      subtitle="مشاهدة"
    />
    
    <ArticleStatsCard
      title="إجمالي الإعجابات"
      value={data.totalLikes}
      icon="❤️"
      color="red"
      subtitle="إعجاب"
    />
    
    <ArticleStatsCard
      title="إجمالي التعليقات"
      value={data.totalComments}
      icon="💬"
      color="green"
      subtitle="تعليق"
    />
    
    <ArticleStatsCard
      title="متوسط التفاعل"
      value={`${data.avgEngagement}%`}
      icon="📊"
      color="purple"
      subtitle="تفاعل"
    />
  </div>
);

export default ArticleStatsCard;