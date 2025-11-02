import React, { useRef, useEffect } from 'react';

interface DataPoint {
  [key: string]: any;
}

interface PerformanceChartProps {
  type: 'line' | 'bar' | 'pie' | 'doughnut' | 'radar' | 'scatter';
  data: DataPoint[];
  xKey?: string;
  yKey?: string;
  labelKey?: string;
  valueKey?: string;
  color?: string;
  colors?: string[];
  height?: number;
  width?: number;
  animated?: boolean;
  threshold?: number;
  showTarget?: boolean;
  targetValue?: number;
  onPointClick?: (data: DataPoint) => void;
  className?: string;
}

const PerformanceChart: React.FC<PerformanceChartProps> = ({
  type,
  data,
  xKey,
  yKey,
  labelKey,
  valueKey,
  color = '#10B981',
  colors = ['#10B981', '#F59E0B', '#EF4444', '#3B82F6', '#8B5CF6', '#EC4899'],
  height = 300,
  width,
  animated = true,
  threshold,
  showTarget = false,
  targetValue,
  onPointClick,
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !data.length) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const rect = containerRef.current?.getBoundingClientRect();
    const canvasWidth = width || (rect?.width || 600);
    const canvasHeight = height;
    
    canvas.width = canvasWidth * window.devicePixelRatio;
    canvas.height = canvasHeight * window.devicePixelRatio;
    canvas.style.width = canvasWidth + 'px';
    canvas.style.height = canvasHeight + 'px';
    
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    // Clear canvas
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // Chart rendering
    switch (type) {
      case 'radar':
        renderRadarChart(ctx, canvasWidth, canvasHeight);
        break;
      case 'scatter':
        renderScatterChart(ctx, canvasWidth, canvasHeight);
        break;
      default:
        renderStandardChart(ctx, canvasWidth, canvasHeight);
    }
  }, [data, type, xKey, yKey, color, colors, height, width]);

  const renderStandardChart = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    if (!xKey || !yKey || !data.length) return;

    const padding = 60;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    // Find min/max values
    const values = data.map(d => d[yKey]);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const valueRange = maxValue - minValue || 1;

    // Set dynamic scaling
    const paddingRange = valueRange * 0.1;
    const scaledMin = minValue - paddingRange;
    const scaledMax = maxValue + paddingRange;
    const scaledRange = scaledMax - scaledMin;

    // Draw grid
    ctx.strokeStyle = '#F3F4F6';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= 10; i++) {
      const y = padding + (chartHeight * i) / 10;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }

    // Draw target line
    if (showTarget && targetValue) {
      const targetY = height - padding - ((targetValue - scaledMin) / scaledRange) * chartHeight;
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(padding, targetY);
      ctx.lineTo(width - padding, targetY);
      ctx.stroke();
      ctx.setLineDash([]);
      
      // Target label
      ctx.fillStyle = '#EF4444';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'right';
      ctx.fillText(`الهدف: ${targetValue.toLocaleString('ar-SA')}`, width - padding - 10, targetY - 5);
    }

    // Draw threshold line
    if (threshold) {
      const thresholdY = height - padding - ((threshold - scaledMin) / scaledRange) * chartHeight;
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(padding, thresholdY);
      ctx.lineTo(width - padding, thresholdY);
      ctx.stroke();
      ctx.setLineDash([]);
      
      // Threshold label
      ctx.fillStyle = '#F59E0B';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'right';
      ctx.fillText(`الحد الأدنى: ${threshold.toLocaleString('ar-SA')}`, width - padding - 10, thresholdY - 5);
    }

    // Draw axes
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    // Draw performance line
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();

    data.forEach((point, index) => {
      const x = padding + (chartWidth * index) / (data.length - 1);
      const y = height - padding - ((point[yKey] - scaledMin) / scaledRange) * chartHeight;
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    // Draw points with color coding
    data.forEach((point, index) => {
      const x = padding + (chartWidth * index) / (data.length - 1);
      const y = height - padding - ((point[yKey] - scaledMin) / scaledRange) * chartHeight;
      
      // Determine color based on performance
      let pointColor = color;
      if (threshold && point[yKey] < threshold) {
        pointColor = '#EF4444'; // Red for below threshold
      } else if (showTarget && targetValue && point[yKey] >= targetValue) {
        pointColor = '#10B981'; // Green for above target
      } else if (point[yKey] >= scaledMin + (scaledRange * 0.7)) {
        pointColor = '#10B981'; // Green for good performance
      } else if (point[yKey] >= scaledMin + (scaledRange * 0.4)) {
        pointColor = '#F59E0B'; // Yellow for medium performance
      } else {
        pointColor = '#EF4444'; // Red for poor performance
      }
      
      // Draw point
      ctx.fillStyle = pointColor;
      ctx.beginPath();
      ctx.arc(x, y, animated ? 0 : 6, 0, 2 * Math.PI);
      ctx.fill();
      
      // Add glow effect for high performance
      if (point[yKey] >= (showTarget ? targetValue : scaledMax * 0.8)) {
        ctx.shadowColor = pointColor;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 2 * Math.PI);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    });

    // Draw labels
    ctx.fillStyle = '#6B7280';
    ctx.font = '11px Arial';
    ctx.textAlign = 'center';

    const skipLabel = Math.ceil(data.length / 8); // Show max 8 labels
    data.forEach((point, index) => {
      if (index % skipLabel === 0) {
        const x = padding + (chartWidth * index) / (data.length - 1);
        const y = height - padding + 15;
        
        const label = point[xKey].toString();
        ctx.fillText(label.length > 6 ? label.substring(0, 6) + '...' : label, x, y);
      }
    });

    // Draw y-axis values
    ctx.fillStyle = '#374151';
    ctx.textAlign = 'right';
    
    for (let i = 0; i <= 5; i++) {
      const value = scaledMin + (scaledRange * i) / 5;
      const y = height - padding - (chartHeight * i) / 5;
      ctx.fillText(value.toLocaleString('ar-SA', { maximumFractionDigits: 1 }), padding - 10, y + 4);
    }
  };

  const renderRadarChart = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    if (!labelKey || !valueKey || !data.length) return;

    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 60;

    const maxValue = Math.max(...data.map(d => d[valueKey]));
    const angleStep = (2 * Math.PI) / data.length;

    // Draw grid circles
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 1;
    
    for (let i = 1; i <= 5; i++) {
      const gridRadius = (radius * i) / 5;
      ctx.beginPath();
      ctx.arc(centerX, centerY, gridRadius, 0, 2 * Math.PI);
      ctx.stroke();
    }

    // Draw grid lines
    for (let i = 0; i < data.length; i++) {
      const angle = angleStep * i - Math.PI / 2;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.stroke();
    }

    // Draw data polygon
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.fillStyle = color + '20';
    ctx.beginPath();

    data.forEach((item, index) => {
      const angle = angleStep * index - Math.PI / 2;
      const value = (item[valueKey] / maxValue) * radius;
      const x = centerX + Math.cos(angle) * value;
      const y = centerY + Math.sin(angle) * value;
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Draw points
    data.forEach((item, index) => {
      const angle = angleStep * index - Math.PI / 2;
      const value = (item[valueKey] / maxValue) * radius;
      const x = centerX + Math.cos(angle) * value;
      const y = centerY + Math.sin(angle) * value;
      
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 2 * Math.PI);
      ctx.fill();
    });

    // Draw labels
    ctx.fillStyle = '#374151';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    data.forEach((item, index) => {
      const angle = angleStep * index - Math.PI / 2;
      const labelRadius = radius + 30;
      const x = centerX + Math.cos(angle) * labelRadius;
      const y = centerY + Math.sin(angle) * labelRadius;
      
      const label = item[labelKey].toString();
      ctx.fillText(label.length > 8 ? label.substring(0, 8) + '...' : label, x, y);
    });
  };

  const renderScatterChart = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    if (!xKey || !yKey || !data.length) return;

    const padding = 60;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    // Find ranges
    const xValues = data.map(d => d[xKey]);
    const yValues = data.map(d => d[yKey]);
    const xMin = Math.min(...xValues);
    const xMax = Math.max(...xValues);
    const yMin = Math.min(...yValues);
    const yMax = Math.max(...yValues);

    // Draw grid
    ctx.strokeStyle = '#F3F4F6';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= 10; i++) {
      const x = padding + (chartWidth * i) / 10;
      const y = padding + (chartHeight * i) / 10;
      
      // Vertical lines
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, height - padding);
      ctx.stroke();
      
      // Horizontal lines
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }

    // Draw axes
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    // Draw points
    data.forEach((point, index) => {
      const x = padding + ((point[xKey] - xMin) / (xMax - xMin || 1)) * chartWidth;
      const y = height - padding - ((point[yKey] - yMin) / (yMax - yMin || 1)) * chartHeight;
      
      // Size based on value
      const size = 8 + (point[yKey] / yMax) * 12;
      
      ctx.fillStyle = colors[index % colors.length];
      ctx.beginPath();
      ctx.arc(x, y, size / 2, 0, 2 * Math.PI);
      ctx.fill();
    });

    // Draw trend line if applicable
    if (data.length > 1) {
      const x1 = padding;
      const x2 = width - padding;
      const slope = (yMax - yMin) / (xMax - xMin || 1);
      const y1 = height - padding - ((0 - yMin) / (yMax - yMin || 1)) * chartHeight;
      const y2 = height - padding - (((xMax - xMin) * slope - yMin) / (yMax - yMin || 1)) * chartHeight;
      
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  };

  return (
    <div ref={containerRef} className={`performance-chart ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-pointer"
        style={{ height: `${height}px` }}
        onClick={(e) => {
          if (onPointClick && data.length > 0) {
            const rect = canvasRef.current?.getBoundingClientRect();
            if (rect) {
              const x = e.clientX - rect.left;
              const index = Math.floor((x / rect.width) * data.length);
              if (index >= 0 && index < data.length) {
                onPointClick(data[index]);
              }
            }
          }
        }}
      />
    </div>
  );
};

export default PerformanceChart;