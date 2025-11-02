import React, { useState } from 'react';

interface PDFReportGeneratorProps {
  data?: any;
  type?: 'sales' | 'traffic' | 'users' | 'products' | 'articles' | 'analytics';
  filename?: string;
  className?: string;
  showLabel?: boolean;
}

const PDFReportGenerator: React.FC<PDFReportGeneratorProps> = ({
  data,
  type = 'analytics',
  filename = 'report',
  className = '',
  showLabel = true
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showOptions, setShowOptions] = useState(false);

  const reportTypes = {
    sales: {
      title: 'تقرير المبيعات',
      icon: '💰',
      sections: ['ملخص المبيعات', 'اتجاه المبيعات', 'أفضل المنتجات', 'المبيعات حسب المنطقة']
    },
    traffic: {
      title: 'تقرير الزيارات',
      icon: '👥',
      sections: ['إحصائيات الزيارات', 'مصادر الزيارات', 'سلوك المستخدمين', 'البيانات التقنية']
    },
    users: {
      title: 'تقرير المستخدمين',
      icon: '👤',
      sections: ['إحصائيات المستخدمين', 'الديموغرافيا', 'شرائح المستخدمين', 'التفاعل مع الموقع']
    },
    products: {
      title: 'تقرير المنتجات',
      icon: '📦',
      sections: ['أداء المنتجات', 'المخزون', 'التقييمات', 'الاتجاهات الموسمية']
    },
    articles: {
      title: 'تقرير المقالات',
      icon: '📝',
      sections: ['أداء المقالات', 'التفاعل', 'مصادر الزيارات', 'تحسين محركات البحث']
    },
    analytics: {
      title: 'تقرير التحليلات',
      icon: '📊',
      sections: ['مؤشرات الأداء', 'المبيعات', 'الزيارات', 'المستخدمين']
    }
  };

  const currentReport = reportTypes[type];

  const generatePDF = async (options: {
    includeCharts: boolean;
    includeTables: boolean;
    includeSummary: boolean;
    dateRange: string;
  }) => {
    try {
      setIsGenerating(true);
      setShowOptions(false);

      // Create PDF content
      const pdfContent = createPDFContent(data, currentReport, options);
      
      // Create and download PDF using browser's print functionality
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html dir="rtl" lang="ar">
          <head>
            <meta charset="UTF-8">
            <title>${currentReport.title}</title>
            <style>
              @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;600;700&display=swap');
              
              * { margin: 0; padding: 0; box-sizing: border-box; }
              
              body {
                font-family: 'Noto Sans Arabic', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.6;
                color: #1a1a1a;
                background: white;
              }
              
              .container {
                max-width: 210mm;
                margin: 0 auto;
                padding: 20mm;
              }
              
              .header {
                text-align: center;
                border-bottom: 3px solid #8B5CF6;
                padding-bottom: 20px;
                margin-bottom: 30px;
              }
              
              .header h1 {
                color: #374151;
                font-size: 28px;
                font-weight: 700;
                margin-bottom: 10px;
              }
              
              .header .subtitle {
                color: #6B7280;
                font-size: 16px;
              }
              
              .meta-info {
                background: #F9FAFB;
                padding: 15px;
                border-radius: 8px;
                margin-bottom: 25px;
                border-right: 4px solid #8B5CF6;
              }
              
              .meta-info p {
                color: #374151;
                font-size: 14px;
                margin-bottom: 5px;
              }
              
              .section {
                margin-bottom: 30px;
                page-break-inside: avoid;
              }
              
              .section h2 {
                color: #374151;
                font-size: 20px;
                font-weight: 600;
                margin-bottom: 15px;
                border-bottom: 2px solid #E5E7EB;
                padding-bottom: 8px;
              }
              
              .metric-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 15px;
                margin-bottom: 20px;
              }
              
              .metric-card {
                background: white;
                padding: 20px;
                border-radius: 8px;
                border: 1px solid #E5E7EB;
                text-align: center;
              }
              
              .metric-value {
                font-size: 24px;
                font-weight: 700;
                color: #8B5CF6;
                margin-bottom: 5px;
              }
              
              .metric-label {
                color: #6B7280;
                font-size: 14px;
              }
              
              .chart-placeholder {
                background: #F3F4F6;
                height: 200px;
                border-radius: 8px;
                display: flex;
                align-items: center;
                justify-content: center;
                color: #9CA3AF;
                font-size: 14px;
                margin-bottom: 15px;
              }
              
              table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 20px;
                font-size: 14px;
              }
              
              th {
                background: #F9FAFB;
                color: #374151;
                font-weight: 600;
                padding: 12px;
                text-align: right;
                border: 1px solid #E5E7EB;
              }
              
              td {
                padding: 10px 12px;
                border: 1px solid #E5E7EB;
                color: #374151;
              }
              
              tr:nth-child(even) {
                background: #F9FAFB;
              }
              
              .footer {
                margin-top: 40px;
                text-align: center;
                color: #9CA3AF;
                font-size: 12px;
                border-top: 1px solid #E5E7EB;
                padding-top: 20px;
              }
              
              @media print {
                body { margin: 0; }
                .container { padding: 15mm; }
                .section { page-break-inside: avoid; }
              }
            </style>
          </head>
          <body>
            <div class="container">
              ${pdfContent}
            </div>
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

    } catch (error) {
      console.error('PDF generation error:', error);
      alert('خطأ في إنشاء تقرير PDF: ' + (error as Error).message);
    } finally {
      setIsGenerating(false);
    }
  };

  const createPDFContent = (reportData: any, report: any, options: any) => {
    let content = `
      <div class="header">
        <h1>${report.icon} ${report.title}</h1>
        <div class="subtitle">تقرير شامل للأداء والإحصائيات</div>
      </div>
      
      <div class="meta-info">
        <p><strong>تاريخ التقرير:</strong> ${new Date().toLocaleDateString('ar-SA')}</p>
        <p><strong>الفترة الزمنية:</strong> ${options.dateRange}</p>
        <p><strong>نوع التقرير:</strong> ${report.title}</p>
        <p><strong>المولد:</strong> نظام تحليلات تشكيلى</p>
      </div>
    `;

    // Add summary section if requested
    if (options.includeSummary) {
      content += `
        <div class="section">
          <h2>📋 ملخص تنفيذي</h2>
          <p style="color: #374151; margin-bottom: 15px;">
            يقدم هذا التقرير نظرة شاملة على أداء ${report.title.toLowerCase()} للفترة المحددة. 
            يتضمن التقرير تحليلاً مفصلاً للمؤشرات الرئيسية والاتجاهات المهمة.
          </p>
        </div>
      `;
    }

    // Add metrics section
    content += `
      <div class="section">
        <h2>📊 المؤشرات الرئيسية</h2>
        <div class="metric-grid">
    `;

    // Add sample metrics based on report type
    const sampleMetrics = getMetricsByType(reportData, type);
    sampleMetrics.forEach((metric: any) => {
      content += `
        <div class="metric-card">
          <div class="metric-value">${metric.value}</div>
          <div class="metric-label">${metric.label}</div>
        </div>
      `;
    });

    content += `
        </div>
      </div>
    `;

    // Add charts section if requested
    if (options.includeCharts) {
      content += `
        <div class="section">
          <h2>📈 الرسوم البيانية</h2>
          <div class="chart-placeholder">
            سيتم إدراج الرسوم البيانية هنا
          </div>
        </div>
      `;
    }

    // Add tables section if requested
    if (options.includeTables && reportData) {
      content += `
        <div class="section">
          <h2>📋 البيانات التفصيلية</h2>
          ${createTablesByType(reportData, type)}
        </div>
      `;
    }

    // Add recommendations section
    content += `
      <div class="section">
        <h2>💡 التوصيات</h2>
        <ul style="color: #374151; padding-right: 20px;">
          <li style="margin-bottom: 8px;">متابعة المؤشرات الرئيسية بانتظام لضمان تحقيق الأهداف</li>
          <li style="margin-bottom: 8px;">تحليل الاتجاهات الموسمية لتحسين التخطيط</li>
          <li style="margin-bottom: 8px;">تطبيق التحسينات المقترحة بناءً على البيانات</li>
          <li style="margin-bottom: 8px;">مراجعة دورية لاستراتيجية العمل</li>
        </ul>
      </div>
      
      <div class="footer">
        <p>تم إنشاء هذا التقرير بواسطة نظام تحليلات تشكيلى</p>
        <p>© 2024 جميع الحقوق محفوظة</p>
      </div>
    `;

    return content;
  };

  const getMetricsByType = (data: any, type: string) => {
    const metrics = {
      sales: [
        { label: 'إجمالي المبيعات', value: '245,680 ر.س' },
        { label: 'عدد الطلبات', value: '1,234' },
        { label: 'متوسط قيمة الطلب', value: '199 ر.س' },
        { label: 'معدل النمو', value: '+12.5%' }
      ],
      traffic: [
        { label: 'إجمالي الزوار', value: '45,678' },
        { label: 'الزوار الفريدون', value: '38,234' },
        { label: 'معدل الارتداد', value: '23.4%' },
        { label: 'متوسط وقت الجلسة', value: '4:32 دقيقة' }
      ],
      users: [
        { label: 'إجمالي المستخدمين', value: '15,432' },
        { label: 'مستخدمون نشطون', value: '8,765' },
        { label: 'مستخدمون جدد', value: '1,234' },
        { label: 'معدل النمو', value: '+8.7%' }
      ],
      products: [
        { label: 'إجمالي المنتجات', value: '2,456' },
        { label: 'منتجات نشطة', value: '2,123' },
        { label: 'معدل دوران المخزون', value: '4.2' },
        { label: 'معدل الإرجاع', value: '2.1%' }
      ],
      articles: [
        { label: 'إجمالي المقالات', value: '456' },
        { label: 'مقالات منشورة', value: '423' },
        { label: 'متوسط المشاهدات', value: '1,234' },
        { label: 'معدل التفاعل', value: '8.5%' }
      ],
      analytics: [
        { label: 'المبيعات اليومية', value: '12,345 ر.س' },
        { label: 'الزيارات اليومية', value: '2,456' },
        { label: 'معدل التحويل', value: '3.2%' },
        { label: 'معدل النمو', value: '+15.8%' }
      ]
    };

    return metrics[type as keyof typeof metrics] || metrics.analytics;
  };

  const createTablesByType = (data: any, type: string) => {
    // This would create actual data tables based on the report type and data
    return `
      <table>
        <thead>
          <tr>
            <th>العنصر</th>
            <th>القيمة</th>
            <th>التغيير</th>
            <th>النسبة</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>العنصر الأول</td>
            <td>1,234</td>
            <td style="color: #10B981;">+5.2%</td>
            <td>25.0%</td>
          </tr>
          <tr>
            <td>العنصر الثاني</td>
            <td>987</td>
            <td style="color: #EF4444;">-2.1%</td>
            <td>20.0%</td>
          </tr>
          <tr>
            <td>العنصر الثالث</td>
            <td>756</td>
            <td style="color: #10B981;">+8.3%</td>
            <td>15.0%</td>
          </tr>
        </tbody>
      </table>
    `;
  };

  const quickGenerate = () => {
    generatePDF({
      includeCharts: true,
      includeTables: true,
      includeSummary: true,
      dateRange: 'آخر 30 يوم'
    });
  };

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setShowOptions(!showOptions)}
        disabled={isGenerating}
        className="flex items-center space-x-2 px-3 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-colors disabled:opacity-50"
        title="إنشاء تقرير PDF"
      >
        {isGenerating ? (
          <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        ) : (
          <>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            {showLabel && <span className="text-sm">PDF</span>}
          </>
        )}
      </button>

      {showOptions && (
        <div className="absolute top-full right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">خيارات تقرير PDF</h3>
            
            <div className="space-y-3">
              <label className="flex items-center space-x-2">
                <input type="checkbox" defaultChecked className="rounded border-gray-300" />
                <span className="text-sm text-gray-700">تضمين الملخص التنفيذي</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input type="checkbox" defaultChecked className="rounded border-gray-300" />
                <span className="text-sm text-gray-700">تضمين الرسوم البيانية</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input type="checkbox" defaultChecked className="rounded border-gray-300" />
                <span className="text-sm text-gray-700">تضمين الجداول التفصيلية</span>
              </label>
              
              <div>
                <label className="text-sm text-gray-700 mb-1 block">الفترة الزمنية</label>
                <select className="w-full text-sm border border-gray-300 rounded px-2 py-1">
                  <option>آخر 7 أيام</option>
                  <option>آخر 30 يوم</option>
                  <option>آخر 3 أشهر</option>
                  <option>آخر سنة</option>
                </select>
              </div>
            </div>
            
            <div className="flex space-x-2 mt-4">
              <button
                onClick={quickGenerate}
                className="flex-1 px-3 py-2 bg-red-600 text-white text-sm rounded hover:bg-red-700"
              >
                إنشاء سريعا
              </button>
              <button
                onClick={() => setShowOptions(false)}
                className="px-3 py-2 bg-gray-200 text-gray-700 text-sm rounded hover:bg-gray-300"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {showOptions && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowOptions(false)}
        ></div>
      )}
    </div>
  );
};

export default PDFReportGenerator;