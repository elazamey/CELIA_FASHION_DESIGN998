import React, { useRef, useEffect, useState } from 'react';

interface HeatMapData {
  [key: string]: any;
}

interface HeatMapProps {
  data: HeatMapData[];
  xKey?: string;
  yKey?: string;
  valueKey: string;
  height?: number;
  width?: number;
  animated?: boolean;
  colorScale?: 'blue' | 'red' | 'green' | 'purple' | 'custom';
  customColors?: string[];
  showValues?: boolean;
  showLegend?: boolean;
  interactive?: boolean;
  onCellClick?: (data: HeatMapData, row: number, col: number) => void;
  onCellHover?: (data: HeatMapData, row: number, col: number) => void;
  className?: string;
}

const HeatMap: React.FC<HeatMapProps> = ({
  data,
  xKey,
  yKey,
  valueKey,
  height = 400,
  width,
  animated = true,
  colorScale = 'blue',
  customColors,
  showValues = true,
  showLegend = true,
  interactive = true,
  onCellClick,
  onCellHover,
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number } | null>(null);
  const [tooltip, setTooltip] = useState<{ visible: boolean; x: number; y: number; content: string }>({
    visible: false,
    x: 0,
    y: 0,
    content: ''
  });

  // Default color scales
  const colorScales = {
    blue: ['#EBF8FF', '#BEE3F8', '#90CDF4', '#63B3ED', '#4299E1', '#3182CE', '#2B6CB0', '#2C5282'],
    red: ['#FED7D7', '#FEB2B2', '#FC8181', '#F56565', '#E53E3E', '#C53030', '#9B2C2C', '#742A2A'],
    green: ['#C6F6D5', '#9AE6B4', '#68D391', '#48BB78', '#38A169', '#2F855A', '#276749', '#22543D'],
    purple: ['#E9D8FD', '#D6BCFA', '#B794F6', '#9F7AEA', '#805AD5', '#6B46C1', '#553C9A', '#44337A'],
    custom: customColors || ['#EBF8FF', '#8B5CF6']
  };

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

    renderHeatMap(ctx, canvasWidth, canvasHeight);
  }, [data, xKey, yKey, valueKey, height, width, colorScale, customColors]);

  const renderHeatMap = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    if (!data.length) return;

    const padding = 80;
    const legendHeight = showLegend ? 60 : 0;
    const chartHeight = height - padding - legendHeight;
    const chartWidth = width - padding * 2;

    // Process data to create matrix
    const matrixData = processDataForHeatMap(data, xKey, yKey, valueKey);
    if (!matrixData) return;

    const rows = matrixData.rows;
    const cols = matrixData.cols;
    const cellWidth = chartWidth / cols;
    const cellHeight = chartHeight / rows;

    // Find min/max values for color scaling
    const values = matrixData.data.flat().filter(v => v !== null);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const valueRange = maxValue - minValue || 1;

    // Get color scale
    const colors = colorScales[colorScale];

    // Draw cells
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const value = matrixData.data[row][col];
        if (value === null) continue;

        const x = padding + col * cellWidth;
        const y = padding + row * cellHeight;

        // Calculate color intensity
        const normalizedValue = (value - minValue) / valueRange;
        const colorIndex = Math.floor(normalizedValue * (colors.length - 1));
        const color = colors[Math.min(colorIndex, colors.length - 1)];

        // Draw cell with animation
        if (animated) {
          // Draw base color
          ctx.fillStyle = color;
          ctx.fillRect(x, y, cellWidth, cellHeight);

          // Add animation overlay
          ctx.fillStyle = color + '40';
          ctx.fillRect(x, y, cellWidth, cellHeight * 0.6);

          // Add subtle border
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, cellWidth, cellHeight);
        } else {
          ctx.fillStyle = color;
          ctx.fillRect(x, y, cellWidth, cellHeight);
        }

        // Draw value
        if (showValues) {
          ctx.fillStyle = normalizedValue > 0.5 ? '#FFFFFF' : '#1A202C';
          ctx.font = 'bold 11px Arial';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(
            value.toLocaleString('ar-SA'),
            x + cellWidth / 2,
            y + cellHeight / 2
          );
        }

        // Draw hover effect
        if (hoveredCell && hoveredCell.row === row && hoveredCell.col === col) {
          ctx.strokeStyle = '#2D3748';
          ctx.lineWidth = 3;
          ctx.strokeRect(x, y, cellWidth, cellHeight);
        }
      }
    }

    // Draw labels
    drawLabels(ctx, padding, chartWidth, chartHeight, rows, cols, matrixData.rowLabels, matrixData.colLabels);

    // Draw legend
    if (showLegend) {
      drawLegend(ctx, width, height - legendHeight + 20, colors, minValue, maxValue);
    }
  };

  const processDataForHeatMap = (data: HeatMapData[], xKey?: string, yKey?: string, valueKey?: string) => {
    if (!valueKey) return null;

    if (xKey && yKey) {
      // Matrix format with row and column labels
      const rowLabels = [...new Set(data.map(d => d[yKey]))];
      const colLabels = [...new Set(data.map(d => d[xKey]))];
      
      const rows = rowLabels.length;
      const cols = colLabels.length;
      const matrix: (number | null)[][] = Array(rows).fill(null).map(() => Array(cols).fill(null));

      data.forEach(item => {
        const rowIndex = rowLabels.indexOf(item[yKey]);
        const colIndex = colLabels.indexOf(item[xKey]);
        if (rowIndex !== -1 && colIndex !== -1) {
          matrix[rowIndex][colIndex] = item[valueKey];
        }
      });

      return {
        data: matrix,
        rows,
        cols,
        rowLabels,
        colLabels
      };
    } else {
      // Simple array format - single row heatmap
      const values = data.map(d => d[valueKey]);
      const rows = 1;
      const cols = values.length;
      const matrix: (number | null)[][] = [values];

      return {
        data: matrix,
        rows,
        cols,
        rowLabels: ['القيم'],
        colLabels: data.map((_, index) => `العمود ${index + 1}`)
      };
    }
  };

  const drawLabels = (
    ctx: CanvasRenderingContext2D,
    padding: number,
    chartWidth: number,
    chartHeight: number,
    rows: number,
    cols: number,
    rowLabels: string[],
    colLabels: string[]
  ) => {
    const cellWidth = chartWidth / cols;
    const cellHeight = chartHeight / rows;

    // Draw row labels (Y-axis)
    ctx.fillStyle = '#374151';
    ctx.font = '12px Arial';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    for (let row = 0; row < rows; row++) {
      const y = padding + row * cellHeight + cellHeight / 2;
      const label = rowLabels[row] || `الصف ${row + 1}`;
      ctx.fillText(label.length > 10 ? label.substring(0, 10) + '...' : label, padding - 10, y);
    }

    // Draw column labels (X-axis)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    for (let col = 0; col < cols; col++) {
      const x = padding + col * cellWidth + cellWidth / 2;
      const label = colLabels[col] || `العمود ${col + 1}`;
      ctx.fillText(label.length > 8 ? label.substring(0, 8) + '...' : label, x, padding - 30);
    }

    // Draw axis titles
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    
    // Y-axis title
    ctx.save();
    ctx.translate(20, padding + chartHeight / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('الصفوف', 0, 0);
    ctx.restore();

    // X-axis title
    ctx.fillText('الأعمدة', padding + chartWidth / 2, padding - 50);
  };

  const drawLegend = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    colors: string[],
    minValue: number,
    maxValue: number
  ) => {
    const legendWidth = 200;
    const legendHeight = 20;
    const startX = x - legendWidth - 20;
    
    // Draw gradient
    const gradient = ctx.createLinearGradient(startX, y, startX + legendWidth, y);
    colors.forEach((color, index) => {
      gradient.addColorStop(index / (colors.length - 1), color);
    });

    ctx.fillStyle = gradient;
    ctx.fillRect(startX, y, legendWidth, legendHeight);

    // Draw border
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 1;
    ctx.strokeRect(startX, y, legendWidth, legendHeight);

    // Draw labels
    ctx.fillStyle = '#374151';
    ctx.font = '11px Arial';
    ctx.textAlign = 'center';
    
    ctx.fillText(minValue.toLocaleString('ar-SA'), startX, y + legendHeight + 15);
    ctx.fillText(maxValue.toLocaleString('ar-SA'), startX + legendWidth, y + legendHeight + 15);
    ctx.fillText('القيمة', startX + legendWidth / 2, y + legendHeight + 15);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!interactive || !data.length || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const padding = 80;
    const legendHeight = showLegend ? 60 : 0;
    const chartHeight = height - padding - legendHeight;
    const chartWidth = width - (rect?.width || 600) + padding * 2;

    if (y >= padding && y <= padding + chartHeight && x >= padding && x <= padding + chartWidth) {
      // Process data to get matrix info
      const matrixData = processDataForHeatMap(data, xKey, yKey, valueKey);
      if (!matrixData) return;

      const cellWidth = chartWidth / matrixData.cols;
      const cellHeight = chartHeight / matrixData.rows;

      const col = Math.floor((x - padding) / cellWidth);
      const row = Math.floor((y - padding) / cellHeight);

      if (row >= 0 && row < matrixData.rows && col >= 0 && col < matrixData.cols) {
        const cellValue = matrixData.data[row]?.[col];
        if (cellValue !== null && cellValue !== undefined) {
          setHoveredCell({ row, col });
          
          const rowLabel = matrixData.rowLabels[row] || `الصف ${row + 1}`;
          const colLabel = matrixData.colLabels[col] || `العمود ${col + 1}`;
          
          setTooltip({
            visible: true,
            x: e.clientX,
            y: e.clientY - 10,
            content: `${rowLabel} - ${colLabel}: ${cellValue.toLocaleString('ar-SA')}`
          });

          if (onCellHover) {
            onCellHover(data[0], row, col);
          }
        }
      }
    } else {
      setHoveredCell(null);
      setTooltip(prev => ({ ...prev, visible: false }));
    }
  };

  const handleMouseLeave = () => {
    setHoveredCell(null);
    setTooltip(prev => ({ ...prev, visible: false }));
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!interactive || !onCellClick || hoveredCell === null) return;

    const matrixData = processDataForHeatMap(data, xKey, yKey, valueKey);
    if (!matrixData) return;

    const cellValue = matrixData.data[hoveredCell.row]?.[hoveredCell.col];
    if (cellValue !== null && cellValue !== undefined) {
      onCellClick(data[0], hoveredCell.row, hoveredCell.col);
    }
  };

  return (
    <div ref={containerRef} className={`heatmap-container ${className} relative`}>
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-pointer"
        style={{ height: `${height}px` }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
      />
      
      {/* Tooltip */}
      {tooltip.visible && (
        <div
          className="absolute bg-gray-800 text-white px-2 py-1 rounded text-xs pointer-events-none z-10"
          style={{
            left: tooltip.x,
            top: tooltip.y,
            transform: 'translateX(-50%) translateY(-100%)'
          }}
        >
          {tooltip.content}
        </div>
      )}
    </div>
  );
};

export default HeatMap;