import React, { useState } from 'react';

interface ExportChartProps {
  data?: any[];
  format?: 'png' | 'jpg' | 'svg' | 'pdf';
  filename?: string;
  className?: string;
  showLabel?: boolean;
}

const ExportChart: React.FC<ExportChartProps> = ({
  data = [],
  format = 'png',
  filename = 'chart',
  className = '',
  showLabel = true
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const exportFormats = [
    { value: 'png', label: 'PNG', icon: '🖼️' },
    { value: 'jpg', label: 'JPG', icon: '📷' },
    { value: 'svg', label: 'SVG', icon: '🎨' },
    { value: 'pdf', label: 'PDF', icon: '📄' }
  ];

  const handleExport = async (selectedFormat: string) => {
    try {
      setIsExporting(true);
      setShowDropdown(false);

      // Simulate chart export
      const canvas = document.querySelector('canvas');
      if (!canvas && selectedFormat !== 'pdf') {
        throw new Error('Chart canvas not found');
      }

      let blob: Blob;

      switch (selectedFormat) {
        case 'png':
        case 'jpg':
          if (canvas) {
            blob = await new Promise((resolve) => {
              canvas.toBlob((blob) => resolve(blob!), selectedFormat === 'png' ? 'image/png' : 'image/jpeg');
            });
          } else {
            throw new Error('Canvas not available for image export');
          }
          break;

        case 'svg':
          // Create SVG export
          const svgContent = generateSVGFromData(data);
          blob = new Blob([svgContent], { type: 'image/svg+xml' });
          break;

        case 'pdf':
          // Generate PDF using browser's print functionality
          await generatePDFReport(data, filename);
          setIsExporting(false);
          return;

        default:
          throw new Error('Unsupported export format');
      }

      // Download the file
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${filename}.${selectedFormat}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

    } catch (error) {
      console.error('Export error:', error);
      alert('خطأ في تصدير الرسم البياني: ' + (error as Error).message);
    } finally {
      setIsExporting(false);
    }
  };

  const generateSVGFromData = (chartData: any[]): string => {
    if (!chartData.length) {
      return '<svg width="400" height="300"><text x="200" y="150" text-anchor="middle">لا توجد بيانات</text></svg>';
    }

    // Simple SVG generation based on data structure
    const width = 400;
    const height = 300;
    const padding = 40;
    
    const svgParts = [
      `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">`,
      `<rect width="${width}" height="${height}" fill="#ffffff" stroke="#e5e7eb"/>`,
      `<text x="${width/2}" y="20" text-anchor="middle" font-family="Arial" font-size="16" fill="#374151">${filename}</text>`
    ];

    // Add simple bars for each data point
    const maxValue = Math.max(...chartData.map(d => Object.values(d)[1] as number));
    const barWidth = (width - padding * 2) / chartData.length * 0.8;
    const spacing = (width - padding * 2) / chartData.length * 0.2;

    chartData.forEach((item, index) => {
      const values = Object.values(item);
      const value = values[1] as number;
      const barHeight = (value / maxValue) * (height - padding * 2);
      const x = padding + (barWidth + spacing) * index + spacing / 2;
      const y = height - padding - barHeight;

      svgParts.push(
        `<rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" fill="#8B5CF6" rx="2"/>`
      );
    });

    svgParts.push('</svg>');
    return svgParts.join('');
  };

  const generatePDFReport = async (chartData: any[], reportName: string) => {
    // Create a temporary div with chart data
    const reportDiv = document.createElement('div');
    reportDiv.innerHTML = `
      <div style="padding: 20px; font-family: Arial, sans-serif;">
        <h1 style="color: #374151; border-bottom: 2px solid #8B5CF6; padding-bottom: 10px;">
          تقرير ${reportName}
        </h1>
        <p style="color: #6B7280; margin-bottom: 20px;">تاريخ التقرير: ${new Date().toLocaleDateString('ar-SA')}</p>
        
        <div style="background: #F9FAFB; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <h3 style="color: #374151; margin-bottom: 10px;">ملخص البيانات</h3>
          <p style="color: #6B7280;">عدد السجلات: ${chartData.length}</p>
          ${chartData.length > 0 ? `
            <p style="color: #6B7280;">
              إجمالي القيم: ${chartData.reduce((sum, item) => {
                const values = Object.values(item);
                return sum + (values[1] as number || 0);
              }, 0).toLocaleString('ar-SA')}
            </p>
          ` : ''}
        </div>
        
        <div style="margin-top: 30px;">
          <h3 style="color: #374151; margin-bottom: 15px;">البيانات التفصيلية</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background: #F3F4F6;">
                ${Object.keys(chartData[0] || {}).map(key => 
                  `<th style="border: 1px solid #D1D5DB; padding: 8px; text-align: right; color: #374151;">${key}</th>`
                ).join('')}
              </tr>
            </thead>
            <tbody>
              ${chartData.map(item => 
                `<tr>
                  ${Object.values(item).map(value => 
                    `<td style="border: 1px solid #D1D5DB; padding: 8px; color: #6B7280;">${value}</td>`
                  ).join('')}
                </tr>`
              ).join('')}
            </tbody>
          </table>
        </div>
        
        <div style="margin-top: 40px; text-align: center; color: #9CA3AF; font-size: 12px;">
          تم إنشاء هذا التقرير بواسطة نظام تحليلات تشكيلى
        </div>
      </div>
    `;

    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>تقرير ${reportName}</title>
            <style>
              body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
              @media print {
                body { margin: 0; }
              }
            </style>
          </head>
          <body>
            ${reportDiv.innerHTML}
          </body>
        </html>
      `);
      printWindow.document.close();
      
      // Wait for content to load then print
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    }
  };

  const copyToClipboard = async () => {
    try {
      const canvas = document.querySelector('canvas');
      if (!canvas) {
        throw new Error('Chart canvas not found');
      }

      canvas.toBlob(async (blob) => {
        if (blob) {
          await navigator.clipboard.write([
            new ClipboardItem({ [blob.type]: blob })
          ]);
          alert('تم نسخ الرسم البياني إلى الحافظة');
        }
      });
    } catch (error) {
      console.error('Copy to clipboard error:', error);
      alert('خطأ في نسخ الرسم البياني');
    }
  };

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        disabled={isExporting}
        className="flex items-center space-x-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
        title="تصدير الرسم البياني"
      >
        {isExporting ? (
          <div className="w-4 h-4 border-2 border-gray-600 border-t-transparent rounded-full animate-spin"></div>
        ) : (
          <>
            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            {showLabel && <span className="text-sm text-gray-700">تصدير</span>}
          </>
        )}
      </button>

      {showDropdown && (
        <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="py-1">
            {exportFormats.map((formatOption) => (
              <button
                key={formatOption.value}
                onClick={() => handleExport(formatOption.value)}
                className="w-full px-4 py-2 text-right text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
              >
                <span>{formatOption.icon}</span>
                <span>تصدير كـ {formatOption.label}</span>
              </button>
            ))}
            <div className="border-t border-gray-100 my-1"></div>
            <button
              onClick={copyToClipboard}
              className="w-full px-4 py-2 text-right text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
            >
              <span>📋</span>
              <span>نسخ إلى الحافظة</span>
            </button>
          </div>
        </div>
      )}

      {/* Click outside to close dropdown */}
      {showDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowDropdown(false)}
        ></div>
      )}
    </div>
  );
};

export default ExportChart;