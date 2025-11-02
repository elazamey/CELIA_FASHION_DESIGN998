"""
مكون بطاقات المؤشرات الرئيسية (KPI)
يعرض المؤشرات الحيوية مع مؤشرات الأداء
"""

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../UI/Card';
import { Button } from '../UI/Button';
import { Badge } from '../UI/Badge';
import { 
  TrendingUpIcon, 
  TrendingDownIcon, 
  MinusIcon,
  ArrowUpIcon,
  ArrowDownIcon
} from '@heroicons/react/24/outline';

interface KPIData {
  id: string;
  title: string;
  value: number;
  previousValue?: number;
  unit?: string;
  format?: 'number' | 'currency' | 'percentage' | 'duration';
  trend?: 'up' | 'down' | 'stable';
  trendValue?: number;
  trendLabel?: string;
  color?: 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'gray';
  icon?: React.ReactNode;
  description?: string;
  target?: number;
  status?: 'good' | 'warning' | 'critical' | 'neutral';
  lastUpdated?: Date;
}

interface KPICardProps {
  data: KPIData;
  showTrend?: boolean;
  showTarget?: boolean;
  showChange?: boolean;
  interactive?: boolean;
  onClick?: (data: KPIData) => void;
  onRefresh?: (id: string) => void;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const KPICard: React.FC<KPICardProps> = ({
  data,
  showTrend = true,
  showTarget = false,
  showChange = true,
  interactive = true,
  onClick,
  onRefresh,
  size = 'md',
  className = ''
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [displayValue, setDisplayValue] = useState(0);

  // ألوان الحالة
  const colorStyles = {
    blue: {
      bg: 'bg-blue-50',
      icon: 'text-blue-600',
      text: 'text-blue-700',
      border: 'border-blue-200'
    },
    green: {
      bg: 'bg-green-50',
      icon: 'text-green-600',
      text: 'text-green-700',
      border: 'border-green-200'
    },
    red: {
      bg: 'bg-red-50',
      icon: 'text-red-600',
      text: 'text-red-700',
      border: 'border-red-200'
    },
    yellow: {
      bg: 'bg-yellow-50',
      icon: 'text-yellow-600',
      text: 'text-yellow-700',
      border: 'border-yellow-200'
    },
    purple: {
      bg: 'bg-purple-50',
      icon: 'text-purple-600',
      text: 'text-purple-700',
      border: 'border-purple-200'
    },
    gray: {
      bg: 'bg-gray-50',
      icon: 'text-gray-600',
      text: 'text-gray-700',
      border: 'border-gray-200'
    }
  };

  // ألوان الحجم
  const sizeStyles = {
    sm: {
      card: 'p-4',
      title: 'text-sm',
      value: 'text-xl',
      icon: 'w-6 h-6',
      spacing: 'space-y-2'
    },
    md: {
      card: 'p-6',
      title: 'text-base',
      value: 'text-2xl',
      icon: 'w-8 h-8',
      spacing: 'space-y-3'
    },
    lg: {
      card: 'p-8',
      title: 'text-lg',
      value: 'text-3xl',
      icon: 'w-10 h-10',
      spacing: 'space-y-4'
    }
  };

  // تنسيق القيمة
  const formatValue = (value: number, format?: string, unit?: string): string => {
    let formattedValue = '';
    
    switch (format) {
      case 'currency':
        formattedValue = new Intl.NumberFormat('ar-SA', {
          style: 'currency',
          currency: 'SAR',
          minimumFractionDigits: 0
        }).format(value);
        break;
      case 'percentage':
        formattedValue = `${value.toFixed(2)}%`;
        break;
      case 'duration':
        const hours = Math.floor(value / 3600);
        const minutes = Math.floor((value % 3600) / 60);
        if (hours > 0) {
          formattedValue = `${hours}س ${minutes}د`;
        } else {
          formattedValue = `${minutes}د`;
        }
        break;
      case 'number':
      default:
        formattedValue = value.toLocaleString('ar-SA');
        break;
    }
    
    return unit ? `${formattedValue} ${unit}` : formattedValue;
  };

  // حساب الاتجاه
  const getTrendIcon = () => {
    if (!showTrend || !data.trend) return null;

    switch (data.trend) {
      case 'up':
        return <TrendingUpIcon className="w-4 h-4 text-green-600" />;
      case 'down':
        return <TrendingDownIcon className="w-4 h-4 text-red-600" />;
      case 'stable':
        return <MinusIcon className="w-4 h-4 text-gray-600" />;
      default:
        return null;
    }
  };

  // حساب نسبة التغيير
  const getChangePercentage = (): number | null => {
    if (!showChange || !data.previousValue || data.previousValue === 0) return null;
    
    const change = ((data.value - data.previousValue) / data.previousValue) * 100;
    return change;
  };

  // حساب حالة الهدف
  const getTargetStatus = (): 'good' | 'warning' | 'critical' | 'neutral' => {
    if (!showTarget || !data.target) return data.status || 'neutral';

    const percentage = (data.value / data.target) * 100;
    
    if (percentage >= 100) return 'good';
    if (percentage >= 75) return 'warning';
    if (percentage >= 50) return 'critical';
    return 'neutral';
  };

  // مؤشر الهدف
  const TargetIndicator = () => {
    if (!showTarget || !data.target) return null;

    const percentage = Math.min((data.value / data.target) * 100, 100);
    const status = getTargetStatus();

    return (
      <div className="mt-3">
        <div className="flex justify-between items-center text-xs text-gray-600 mb-1">
          <span>الهدف</span>
          <span>{percentage.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-500 ${
              status === 'good' ? 'bg-green-500' :
              status === 'warning' ? 'bg-yellow-500' :
              status === 'critical' ? 'bg-red-500' : 'bg-gray-500'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  };

  // تأثير الحركة للقيمة
  useEffect(() => {
    if (data.value !== displayValue) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 600);
      
      // تحديث تدريجي للقيمة
      const steps = 20;
      const stepSize = (data.value - displayValue) / steps;
      let currentStep = 0;
      
      const interval = setInterval(() => {
        currentStep++;
        setDisplayValue(prev => prev + stepSize);
        
        if (currentStep >= steps) {
          clearInterval(interval);
          setDisplayValue(data.value);
        }
      }, 30);
      
      return () => {
        clearTimeout(timer);
        clearInterval(interval);
      };
    }
  }, [data.value]);

  const changePercentage = getChangePercentage();
  const currentColor = colorStyles[data.color || 'purple'];
  const currentSize = sizeStyles[size];

  return (
    <Card 
      className={`
        relative overflow-hidden transition-all duration-200 
        ${currentColor.bg} ${currentColor.border} border
        ${interactive ? 'cursor-pointer hover:shadow-md' : ''}
        ${isAnimating ? 'ring-2 ring-purple-300' : ''}
        ${className}
      `}
      onClick={() => interactive && onClick?.(data)}
    >
      <CardContent className={`${currentSize.card} ${currentSize.spacing}`}>
        {/* أيقونة المؤشر */}
        {data.icon && (
          <div className={`flex items-center justify-center w-12 h-12 rounded-full bg-white ${currentColor.icon} mb-3`}>
            <div className={currentSize.icon}>
              {data.icon}
            </div>
          </div>
        )}

        {/* عنوان المؤشر */}
        <div className="flex items-center justify-between">
          <h3 className={`${currentSize.title} font-medium text-gray-600`}>
            {data.title}
          </h3>
          
          {onRefresh && (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onRefresh(data.id);
              }}
              className="h-6 w-6 p-0"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </Button>
          )}
        </div>

        {/* القيمة الرئيسية */}
        <div className="space-y-2">
          <div className={`${currentSize.value} font-bold ${currentColor.text} transition-all duration-300 ${isAnimating ? 'scale-105' : ''}`}>
            {formatValue(displayValue, data.format, data.unit)}
          </div>

          {/* مؤشر الاتجاه والتغيير */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {getTrendIcon()}
              {showChange && changePercentage !== null && (
                <span className={`text-sm flex items-center ${
                  changePercentage > 0 ? 'text-green-600' : 
                  changePercentage < 0 ? 'text-red-600' : 'text-gray-600'
                }`}>
                  {changePercentage > 0 && <ArrowUpIcon className="w-3 h-3 ml-1" />}
                  {changePercentage < 0 && <ArrowDownIcon className="w-3 h-3 ml-1" />}
                  {Math.abs(changePercentage).toFixed(1)}%
                </span>
              )}
            </div>

            {data.trendLabel && (
              <Badge variant="outline" className="text-xs">
                {data.trendLabel}
              </Badge>
            )}
          </div>
        </div>

        {/* وصف المؤشر */}
        {data.description && (
          <p className="text-xs text-gray-500 mt-2">
            {data.description}
          </p>
        )}

        {/* مؤشر الهدف */}
        <TargetIndicator />

        {/* معلومات التحديث */}
        {data.lastUpdated && (
          <div className="absolute bottom-2 right-2 text-xs text-gray-400">
            آخر تحديث: {data.lastUpdated.toLocaleTimeString('ar-SA')}
          </div>
        )}

        {/* مؤشر الحالة */}
        {data.status && (
          <div className="absolute top-2 left-2">
            <div className={`w-2 h-2 rounded-full ${
              data.status === 'good' ? 'bg-green-500' :
              data.status === 'warning' ? 'bg-yellow-500' :
              data.status === 'critical' ? 'bg-red-500' : 'bg-gray-500'
            }`} />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default KPICard;