import React, { useRef, useEffect } from 'react';

interface DataPoint {
  [key: string]: any;
}

interface AdvancedChartProps {
  type: 'line' | 'bar' | 'pie' | 'doughnut' | 'area';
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
  showGrid?: boolean;
  showTooltip?: boolean;
  showLegend?: boolean;
  onClick?: (data: DataPoint) => void;
  className?: string;
}

const AdvancedChart: React.FC<AdvancedChartProps> = ({
  type,
  data,
  xKey,
  yKey,
  labelKey,
  valueKey,
  color = '#8B5CF6',
  colors = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#8B5A2B', '#6B7280'],
  height = 300,
  width,
  animated = true,
  showGrid = true,
  showTooltip = true,
  showLegend = true,
  onClick,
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

    // Chart rendering based on type
    switch (type) {
      case 'line':
        renderLineChart(ctx, canvasWidth, canvasHeight);
        break;
      case 'bar':
        renderBarChart(ctx, canvasWidth, canvasHeight);
        break;
      case 'pie':
      case 'doughnut':
        renderPieChart(ctx, canvasWidth, canvasHeight);
        break;
      case 'area':
        renderAreaChart(ctx, canvasWidth, canvasHeight);
        break;
    }
  }, [data, type, xKey, yKey, color, colors, height, width]);

  const renderLineChart = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    if (!xKey || !yKey || !data.length) return;

    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    // Find min/max values
    const values = data.map(d => d[yKey]);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const valueRange = maxValue - minValue || 1;

    // Draw grid
    if (showGrid) {
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 1;
      
      // Horizontal lines
      for (let i = 0; i <= 5; i++) {
        const y = padding + (chartHeight * i) / 5;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();
      }
    }

    // Draw axes
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    // Draw line
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();

    data.forEach((point, index) => {
      const x = padding + (chartWidth * index) / (data.length - 1);
      const y = height - padding - ((point[yKey] - minValue) / valueRange) * chartHeight;
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    // Draw points
    ctx.fillStyle = color;
    data.forEach((point, index) => {
      const x = padding + (chartWidth * index) / (data.length - 1);
      const y = height - padding - ((point[yKey] - minValue) / valueRange) * chartHeight;
      
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, 2 * Math.PI);
      ctx.fill();
    });

    // Draw labels
    ctx.fillStyle = '#6B7280';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';

    data.forEach((point, index) => {
      const x = padding + (chartWidth * index) / (data.length - 1);
      const y = height - padding + 20;
      
      const label = point[xKey].toString();
      ctx.fillText(label.length > 8 ? label.substring(0, 8) + '...' : label, x, y);
    });

    // Draw values
    ctx.fillStyle = '#374151';
    ctx.textAlign = 'right';
    
    for (let i = 0; i <= 5; i++) {
      const value = minValue + (valueRange * i) / 5;
      const y = height - padding - (chartHeight * i) / 5;
      ctx.fillText(value.toLocaleString('ar-SA'), padding - 10, y + 4);
    }
  };

  const renderBarChart = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    if (!xKey || !yKey || !data.length) return;

    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    // Find max value
    const maxValue = Math.max(...data.map(d => d[yKey]));
    const barWidth = chartWidth / data.length * 0.8;
    const barSpacing = chartWidth / data.length * 0.2;

    // Draw grid
    if (showGrid) {
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 1;
      
      for (let i = 0; i <= 5; i++) {
        const y = padding + (chartHeight * i) / 5;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();
      }
    }

    // Draw bars
    data.forEach((item, index) => {
      const x = padding + (barWidth + barSpacing) * index + barSpacing / 2;
      const barHeight = (item[yKey] / maxValue) * chartHeight;
      const y = height - padding - barHeight;

      ctx.fillStyle = colors[index % colors.length];
      ctx.fillRect(x, y, barWidth, barHeight);

      // Add animation effect
      if (animated) {
        ctx.fillStyle = colors[index % colors.length] + '80';
        ctx.fillRect(x, y, barWidth, barHeight / 2);
      }

      // Draw value on top
      ctx.fillStyle = '#374151';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(item[yKey].toLocaleString('ar-SA'), x + barWidth / 2, y - 5);

      // Draw label
      ctx.fillStyle = '#6B7280';
      const label = item[xKey].toString();
      ctx.fillText(label.length > 8 ? label.substring(0, 8) + '...' : label, x + barWidth / 2, height - padding + 20);
    });

    // Draw axes
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();
  };

  const renderPieChart = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    if (!labelKey || !valueKey || !data.length) return;

    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 40;
    const innerRadius = type === 'doughnut' ? radius * 0.5 : 0;

    // Calculate total
    const total = data.reduce((sum, item) => sum + item[valueKey], 0);

    let currentAngle = -Math.PI / 2;

    data.forEach((item, index) => {
      const sliceAngle = (item[valueKey] / total) * 2 * Math.PI;
      
      // Draw slice
      ctx.fillStyle = colors[index % colors.length];
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
      ctx.closePath();
      ctx.fill();

      // Draw inner hole for doughnut
      if (type === 'doughnut') {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, innerRadius, currentAngle + sliceAngle, currentAngle);
        ctx.closePath();
        ctx.fill();
      }

      // Draw percentage label
      const labelAngle = currentAngle + sliceAngle / 2;
      const labelRadius = innerRadius || radius * 0.7;
      const labelX = centerX + Math.cos(labelAngle) * labelRadius;
      const labelY = centerY + Math.sin(labelAngle) * labelRadius;

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const percentage = ((item[valueKey] / total) * 100).toFixed(1);
      ctx.fillText(percentage + '%', labelX, labelY);

      currentAngle += sliceAngle;
    });

    // Draw legend
    if (showLegend) {
      const legendX = width - 120;
      let legendY = 40;

      data.forEach((item, index) => {
        // Color box
        ctx.fillStyle = colors[index % colors.length];
        ctx.fillRect(legendX, legendY, 15, 15);

        // Label
        ctx.fillStyle = '#374151';
        ctx.font = '12px Arial';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        const label = item[labelKey].toString();
        const shortLabel = label.length > 12 ? label.substring(0, 12) + '...' : label;
        ctx.fillText(shortLabel, legendX + 20, legendY + 2);

        legendY += 25;
      });
    }
  };

  const renderAreaChart = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    if (!xKey || !yKey || !data.length) return;

    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    // Find min/max values
    const values = data.map(d => d[yKey]);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const valueRange = maxValue - minValue || 1;

    // Create gradient
    const gradient = ctx.createLinearGradient(0, padding, 0, height - padding);
    gradient.addColorStop(0, color + '40');
    gradient.addColorStop(1, color + '10');

    // Draw area
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(padding, height - padding);

    data.forEach((point, index) => {
      const x = padding + (chartWidth * index) / (data.length - 1);
      const y = height - padding - ((point[yKey] - minValue) / valueRange) * chartHeight;
      ctx.lineTo(x, y);
    });

    ctx.lineTo(width - padding, height - padding);
    ctx.closePath();
    ctx.fill();

    // Draw line on top
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();

    data.forEach((point, index) => {
      const x = padding + (chartWidth * index) / (data.length - 1);
      const y = height - padding - ((point[yKey] - minValue) / valueRange) * chartHeight;
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    // Draw grid
    if (showGrid) {
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 1;
      
      for (let i = 0; i <= 5; i++) {
        const y = padding + (chartHeight * i) / 5;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();
      }
    }

    // Draw axes
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();
  };

  return (
    <div ref={containerRef} className={`chart-container ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-pointer"
        style={{ height: `${height}px` }}
        onClick={(e) => {
          if (onClick && data.length > 0) {
            const rect = canvasRef.current?.getBoundingClientRect();
            if (rect) {
              const x = e.clientX - rect.left;
              // Simple click detection - could be enhanced
              const index = Math.floor((x / rect.width) * data.length);
              if (index >= 0 && index < data.length) {
                onClick(data[index]);
              }
            }
          }
        }}
      />
    </div>
  );
};

export default AdvancedChart;