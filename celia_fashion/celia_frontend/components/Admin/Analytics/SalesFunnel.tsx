import React, { useRef, useEffect } from 'react';

interface FunnelDataPoint {
  stage: string;
  value: number;
  percentage: number;
}

interface SalesFunnelProps {
  data: FunnelDataPoint[];
  stageKey: string;
  valueKey: string;
  height?: number;
  width?: number;
  animated?: boolean;
  showLabels?: boolean;
  showPercentages?: boolean;
  showValues?: boolean;
  color?: string;
  colors?: string[];
  onStageClick?: (stage: string, data: FunnelDataPoint) => void;
  className?: string;
}

const SalesFunnel: React.FC<SalesFunnelProps> = ({
  data,
  stageKey,
  valueKey,
  height = 400,
  width,
  animated = true,
  showLabels = true,
  showPercentages = true,
  showValues = true,
  color = '#8B5CF6',
  colors = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444'],
  onStageClick,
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

    renderFunnel(ctx, canvasWidth, canvasHeight);
  }, [data, stageKey, valueKey, height, width, animated, colors]);

  const renderFunnel = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    if (!data.length) return;

    const padding = 60;
    const funnelHeight = height - padding * 2;
    const stageHeight = funnelHeight / data.length;
    const centerX = width / 2;
    
    // Calculate max value for scaling
    const maxValue = Math.max(...data.map(d => d[valueKey]));
    const minWidth = width * 0.3;
    const maxWidth = width * 0.8;

    let previousWidth = maxWidth;

    data.forEach((stage, index) => {
      const stageY = padding + index * stageHeight;
      const currentWidth = (stage[valueKey] / maxValue) * maxWidth;
      const stageColor = colors[index % colors.length];
      
      // Create trapezoid for funnel stage
      const topWidth = index === 0 ? maxWidth : previousWidth;
      const bottomWidth = currentWidth;
      const topY = stageY;
      const bottomY = stageY + stageHeight * 0.9;

      // Draw funnel stage
      ctx.fillStyle = stageColor;
      ctx.beginPath();
      
      if (index === 0) {
        // First stage (rectangle)
        ctx.moveTo(centerX - topWidth / 2, topY);
        ctx.lineTo(centerX + topWidth / 2, topY);
        ctx.lineTo(centerX + bottomWidth / 2, bottomY);
        ctx.lineTo(centerX - bottomWidth / 2, bottomY);
      } else {
        // Trapezoid for middle stages
        const prevStage = data[index - 1];
        const prevBottomWidth = (prevStage[valueKey] / maxValue) * maxWidth;
        
        ctx.moveTo(centerX - prevBottomWidth / 2, topY);
        ctx.lineTo(centerX + prevBottomWidth / 2, topY);
        ctx.lineTo(centerX + bottomWidth / 2, bottomY);
        ctx.lineTo(centerX - bottomWidth / 2, bottomY);
      }
      
      ctx.closePath();
      ctx.fill();

      // Add gradient effect
      const gradient = ctx.createLinearGradient(0, topY, 0, bottomY);
      gradient.addColorStop(0, stageColor + '80');
      gradient.addColorStop(1, stageColor + 'FF');
      
      ctx.fillStyle = gradient;
      ctx.fill();

      // Add border
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Add animation effect
      if (animated && index > 0) {
        ctx.fillStyle = stageColor + '60';
        ctx.fillRect(
          centerX - bottomWidth / 2 + 5,
          topY + 5,
          bottomWidth - 10,
          stageHeight * 0.3
        );
      }

      // Draw labels and values
      if (showLabels || showPercentages || showValues) {
        const textY = topY + stageHeight / 2;
        
        // Main label
        if (showLabels) {
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 14px Arial';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
          ctx.shadowBlur = 4;
          ctx.fillText(stage[stageKey], centerX, textY - 8);
          ctx.shadowBlur = 0;
        }

        // Value and percentage
        if (showValues || showPercentages) {
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '12px Arial';
          ctx.textAlign = 'center';
          
          let valueText = '';
          if (showValues) {
            valueText += stage[valueKey].toLocaleString('ar-SA');
          }
          if (showPercentages) {
            valueText += showValues ? ' (' + stage.percentage.toFixed(1) + '%)' : stage.percentage.toFixed(1) + '%';
          }
          
          ctx.fillText(valueText, centerX, textY + 8);
        }
      }

      // Add conversion rate arrow
      if (index > 0) {
        const prevStage = data[index - 1];
        const conversionRate = (stage[valueKey] / prevStage[valueKey]) * 100;
        
        // Draw arrow
        const arrowY = topY - 10;
        const arrowX = centerX + previousWidth / 2 + 20;
        
        ctx.strokeStyle = conversionRate > 70 ? '#10B981' : conversionRate > 40 ? '#F59E0B' : '#EF4444';
        ctx.lineWidth = 2;
        ctx.fillStyle = ctx.strokeStyle;
        
        // Arrow line
        ctx.beginPath();
        ctx.moveTo(arrowX - 30, arrowY);
        ctx.lineTo(arrowX, arrowY);
        ctx.stroke();
        
        // Arrow head
        ctx.beginPath();
        ctx.moveTo(arrowX, arrowY);
        ctx.lineTo(arrowX - 5, arrowY - 3);
        ctx.lineTo(arrowX - 5, arrowY + 3);
        ctx.closePath();
        ctx.fill();
        
        // Conversion rate text
        ctx.fillStyle = ctx.strokeStyle;
        ctx.font = 'bold 11px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(conversionRate.toFixed(1) + '%', arrowX + 5, arrowY + 4);
      }

      previousWidth = currentWidth;
    });

    // Draw summary statistics
    drawSummaryStats(ctx, width, height, data);
  };

  const drawSummaryStats = (ctx: CanvasRenderingContext2D, width: number, height: number, data: FunnelDataPoint[]) => {
    const statsY = height - 40;
    const statsWidth = width - 120;
    const statWidth = statsWidth / 3;
    
    // Overall conversion rate
    const overallConversion = data.length > 1 ? 
      (data[data.length - 1][valueKey] / data[0][valueKey]) * 100 : 100;
    
    // Average conversion rate
    let avgConversion = 0;
    if (data.length > 1) {
      let sum = 0;
      for (let i = 1; i < data.length; i++) {
        sum += (data[i][valueKey] / data[i - 1][valueKey]) * 100;
      }
      avgConversion = sum / (data.length - 1);
    }

    // Total value
    const totalValue = data.reduce((sum, stage) => sum + stage[valueKey], 0);

    // Draw statistics background
    ctx.fillStyle = '#F9FAFB';
    ctx.fillRect(60, statsY, statsWidth, 30);
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 1;
    ctx.strokeRect(60, statsY, statsWidth, 30);

    // Draw statistics
    ctx.fillStyle = '#374151';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';

    // Overall conversion
    ctx.fillText('معدل التحويل الإجمالي', 60 + statWidth / 2, statsY + 12);
    ctx.fillStyle = overallConversion > 10 ? '#10B981' : '#EF4444';
    ctx.fillText(overallConversion.toFixed(1) + '%', 60 + statWidth / 2, statsY + 24);

    // Average conversion
    ctx.fillStyle = '#374151';
    ctx.fillText('متوسط معدل التحويل', 60 + statWidth + statWidth / 2, statsY + 12);
    ctx.fillStyle = avgConversion > 50 ? '#10B981' : '#F59E0B';
    ctx.fillText(avgConversion.toFixed(1) + '%', 60 + statWidth + statWidth / 2, statsY + 24);

    // Total value
    ctx.fillStyle = '#374151';
    ctx.fillText('إجمالي القيمة', 60 + statWidth * 2 + statWidth / 2, statsY + 12);
    ctx.fillStyle = '#8B5CF6';
    ctx.fillText(totalValue.toLocaleString('ar-SA'), 60 + statWidth * 2 + statWidth / 2, statsY + 24);
  };

  return (
    <div ref={containerRef} className={`sales-funnel ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-pointer"
        style={{ height: `${height}px` }}
        onClick={(e) => {
          if (!onStageClick || !data.length) return;
          
          const rect = canvasRef.current?.getBoundingClientRect();
          if (rect) {
            const y = e.clientY - rect.top;
            const stageHeight = (height - 120) / data.length;
            const stageIndex = Math.floor((y - 60) / stageHeight);
            
            if (stageIndex >= 0 && stageIndex < data.length) {
              onStageClick(data[stageIndex][stageKey], data[stageIndex]);
            }
          }
        }}
      />
      
      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-2">
        {data.map((stage, index) => (
          <div key={index} className="flex items-center space-x-2">
            <div 
              className="w-4 h-4 rounded"
              style={{ backgroundColor: colors[index % colors.length] }}
            ></div>
            <span className="text-sm text-gray-700">{stage[stageKey]}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SalesFunnel;