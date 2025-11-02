"""
مكون الرسوم البيانية المتقدمة
يدعم أنواع مختلفة من الرسوم البيانية التفاعلية
"""

import React, { useEffect, useRef, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
  Filler,
  TooltipItem
} from 'chart.js';
import { Line, Bar, Doughnut, Pie, Radar, PolarArea } from 'react-chartjs-2';
import { Card, CardContent, CardHeader, CardTitle } from '../UI/Card';
import { Button } from '../UI/Button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../UI/Select';

// تسجيل مكونات Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
  Filler
);

interface AdvancedChartProps {
  type: 'line' | 'bar' | 'doughnut' | 'pie' | 'radar' | 'polarArea';
  data: any[];
  xKey: string;
  yKey: string;
  labelKey?: string;
  valueKey?: string;
  color?: string;
  colors?: string[];
  height?: number;
  title?: string;
  subtitle?: string;
  interactive?: boolean;
  animated?: boolean;
  showLegend?: boolean;
  showGrid?: boolean;
  customOptions?: any;
  onDataPointClick?: (data: any, index: number) => void;
  onExport?: (format: 'png' | 'svg' | 'pdf') => void;
}

const AdvancedChart: React.FC<AdvancedChartProps> = ({
  type,
  data,
  xKey,
  yKey,
  labelKey,
  valueKey,
  color = '#8B5CF6',
  colors = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5A2B', '#EC4899', '#6B7280'],
  height = 400,
  title,
  subtitle,
  interactive = true,
  animated = true,
  showLegend = true,
  showGrid = true,
  customOptions = {},
  onDataPointClick,
  onExport
}) => {
  const chartRef = useRef<any>(null);
  const [selectedType, setSelectedType] = useState(type);
  const [isLoading, setIsLoading] = useState(false);
  const [chartData, setChartData] = useState<any>(null);

  // إعداد البيانات
  useEffect(() => {
    if (!data || data.length === 0) return;

    let processedData: any = {};

    switch (selectedType) {
      case 'line':
      case 'bar':
        processedData = {
          labels: data.map(item => item[xKey]),
          datasets: [
            {
              label: labelKey || yKey,
              data: data.map(item => item[yKey]),
              backgroundColor: selectedType === 'bar' ? color : `${color}33`,
              borderColor: color,
              borderWidth: 2,
              fill: selectedType === 'line' && animated,
              tension: 0.4,
              pointBackgroundColor: color,
              pointBorderColor: '#fff',
              pointBorderWidth: 2,
              pointRadius: 4,
              pointHoverRadius: 6,
            }
          ]
        };
        break;

      case 'doughnut':
      case 'pie':
        processedData = {
          labels: data.map(item => item[xKey] || item[labelKey]),
          datasets: [
            {
              data: data.map(item => item[yKey] || item[valueKey]),
              backgroundColor: colors.slice(0, data.length),
              borderColor: '#fff',
              borderWidth: 2,
              hoverOffset: 4
            }
          ]
        };
        break;

      case 'radar':
        processedData = {
          labels: data.map(item => item[xKey] || item[labelKey]),
          datasets: [
            {
              label: labelKey || 'القيم',
              data: data.map(item => item[yKey] || item[valueKey]),
              backgroundColor: `${color}33`,
              borderColor: color,
              borderWidth: 2,
              pointBackgroundColor: color,
              pointBorderColor: '#fff',
              pointBorderWidth: 2,
              pointRadius: 4
            }
          ]
        };
        break;

      case 'polarArea':
        processedData = {
          labels: data.map(item => item[xKey] || item[labelKey]),
          datasets: [
            {
              data: data.map(item => item[yKey] || item[valueKey]),
              backgroundColor: colors.slice(0, data.length).map(c => `${c}66`),
              borderColor: colors.slice(0, data.length),
              borderWidth: 1
            }
          ]
        };
        break;
    }

    setChartData(processedData);
  }, [data, selectedType, xKey, yKey, labelKey, valueKey, color, colors, animated]);

  // إعدادات مخصصة للمخطط
  const baseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: showLegend,
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            family: 'Cairo, sans-serif',
            size: 12
          }
        }
      },
      title: {
        display: !!title,
        text: title,
        font: {
          family: 'Cairo, sans-serif',
          size: 16,
          weight: 'bold'
        },
        color: '#1f2937'
      },
      tooltip: {
        enabled: interactive,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: color,
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function(context: TooltipItem<any>) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            label += typeof context.parsed.y !== 'undefined' 
              ? context.parsed.y.toLocaleString('ar-SA')
              : context.parsed.toLocaleString('ar-SA');
            return label;
          }
        }
      }
    },
    scales: (selectedType === 'doughnut' || selectedType === 'pie' || selectedType === 'polarArea') ? {} : {
      x: {
        display: true,
        grid: {
          display: showGrid,
          color: 'rgba(0, 0, 0, 0.1)'
        },
        ticks: {
          font: {
            family: 'Cairo, sans-serif',
            size: 11
          },
          maxRotation: 45
        }
      },
      y: {
        display: true,
        grid: {
          display: showGrid,
          color: 'rgba(0, 0, 0, 0.1)'
        },
        ticks: {
          font: {
            family: 'Cairo, sans-serif',
            size: 11
          },
          callback: function(value: any) {
            return typeof value === 'number' 
              ? value.toLocaleString('ar-SA')
              : value;
          }
        }
      }
    },
    interaction: {
      intersect: false,
      mode: 'index' as const
    },
    animation: {
      duration: animated ? 1000 : 0,
      easing: 'easeOutQuart'
    },
    ...customOptions
  };

  // أنواع المخططات المتاحة
  const chartTypes = [
    { value: 'line', label: 'خطي' },
    { value: 'bar', label: 'أعمدة' },
    { value: 'doughnut', label: 'دائرية مفرغة' },
    { value: 'pie', label: 'دائرية' },
    { value: 'radar', label: 'رادار' },
    { value: 'polarArea', label: 'قطبية' }
  ];

  // تصدير المخطط
  const handleExport = async (format: 'png' | 'svg' | 'pdf') => {
    if (!chartRef.current || !onExport) return;

    setIsLoading(true);
    try {
      if (format === 'png') {
        const canvas = chartRef.current.canvas;
        const url = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `chart-${Date.now()}.png`;
        link.href = url;
        link.click();
      }
      
      onExport(format);
    } catch (error) {
      console.error('خطأ في التصدير:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // النقر على نقطة بيانات
  const handleDataPointClick = (event: any, elements: any) => {
    if (!onDataPointClick || elements.length === 0) return;
    
    const dataIndex = elements[0].index;
    onDataPointClick(data[dataIndex], dataIndex);
  };

  if (!chartData) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-gray-500">لا توجد بيانات لعرضها</div>
        </CardContent>
      </Card>
    );
  }

  const ChartComponent = () => {
    const chartProps = {
      ref: chartRef,
      data: chartData,
      options: baseOptions,
      onClick: handleDataPointClick,
      height: height
    };

    switch (selectedType) {
      case 'line':
        return <Line {...chartProps} />;
      case 'bar':
        return <Bar {...chartProps} />;
      case 'doughnut':
        return <Doughnut {...chartProps} />;
      case 'pie':
        return <Pie {...chartProps} />;
      case 'radar':
        return <Radar {...chartProps} />;
      case 'polarArea':
        return <PolarArea {...chartProps} />;
      default:
        return <Line {...chartProps} />;
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            {title && (
              <CardTitle className="text-lg font-semibold text-gray-900">
                {title}
              </CardTitle>
            )}
            {subtitle && (
              <p className="text-sm text-gray-500">{subtitle}</p>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            {/* نوع المخطط */}
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {chartTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* أزرار التصدير */}
            <div className="flex space-x-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleExport('png')}
                disabled={isLoading}
                title="تصدير PNG"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </Button>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div style={{ height: `${height}px`, position: 'relative' }}>
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            </div>
          ) : (
            <ChartComponent />
          )}
        </div>

        {/* معلومات إضافية */}
        <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
          <div>
            عدد النقاط: {data.length}
          </div>
          <div>
            آخر تحديث: {new Date().toLocaleTimeString('ar-SA')}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AdvancedChart;