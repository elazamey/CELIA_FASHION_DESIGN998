// محلل الأداء والمشاكل - يحلل المقاييس ويقدم توصيات
import { 
  PerformanceMetrics, 
  PerformanceIssue, 
  OptimizationSuggestion, 
  CWVThresholds 
} from './types';

export class PerformanceAnalyzer {
  private thresholds: CWVThresholds;

  constructor(thresholds: CWVThresholds) {
    this.thresholds = thresholds;
  }

  public analyzeMetrics(metrics: PerformanceMetrics): {
    issues: PerformanceIssue[];
    suggestions: OptimizationSuggestion[];
    score: number;
  } {
    const issues = this.findIssues(metrics);
    const suggestions = this.generateSuggestions(metrics, issues);
    const score = this.calculateScore(metrics, issues);

    return {
      issues,
      suggestions,
      score
    };
  }

  private findIssues(metrics: PerformanceMetrics): PerformanceIssue[] {
    const issues: PerformanceIssue[] = [];

    // تحليل LCP
    if (metrics.lcp > this.thresholds.lcp.needsImprovement) {
      issues.push({
        type: metrics.lcp > this.thresholds.lcp.poor ? 'error' : 'warning',
        metric: 'LCP',
        value: metrics.lcp,
        threshold: this.thresholds.lcp.needsImprovement,
        description: `Largest Contentful Paint is ${Math.round(metrics.lcp)}ms`,
        impact: metrics.lcp > this.thresholds.lcp.poor ? 'high' : 'medium',
        solution: 'تحسين حجم الصور الكبيرة وتحسين وقت التحميل'
      });
    }

    // تحليل FID
    if (metrics.fid > this.thresholds.fid.needsImprovement) {
      issues.push({
        type: metrics.fid > this.thresholds.fid.poor ? 'error' : 'warning',
        metric: 'FID',
        value: metrics.fid,
        threshold: this.thresholds.fid.needsImprovement,
        description: `First Input Delay is ${Math.round(metrics.fid)}ms`,
        impact: metrics.fid > this.thresholds.fid.poor ? 'high' : 'medium',
        solution: 'تقليل JavaScript وتحسين التفاعل'
      });
    }

    // تحليل CLS
    if (metrics.cls > this.thresholds.cls.needsImprovement) {
      issues.push({
        type: metrics.cls > this.thresholds.cls.poor ? 'error' : 'warning',
        metric: 'CLS',
        value: metrics.cls,
        threshold: this.thresholds.cls.needsImprovement,
        description: `Cumulative Layout Shift is ${metrics.cls.toFixed(3)}`,
        impact: metrics.cls > this.thresholds.cls.poor ? 'high' : 'medium',
        solution: 'تحسين ثبات التخطيط وحفظ المساحات للصور'
      });
    }

    // تحليل FCP
    if (metrics.fcp > 2000) {
      issues.push({
        type: 'warning',
        metric: 'FCP',
        value: metrics.fcp,
        threshold: 2000,
        description: `First Contentful Paint is ${Math.round(metrics.fcp)}ms`,
        impact: 'medium',
        solution: 'تحسين CSS الحرج وتقليل JavaScript الأولي'
      });
    }

    // تحليل TTFB
    if (metrics.ttfb > 800) {
      issues.push({
        type: 'warning',
        metric: 'TTFB',
        value: metrics.ttfb,
        threshold: 800,
        description: `Time to First Byte is ${Math.round(metrics.ttfb)}ms`,
        impact: 'medium',
        solution: 'تحسين استجابة الخادم وتحسين CDN'
      });
    }

    // تحليل استخدام الذاكرة
    if (metrics.usedJSHeapSize > 50 * 1024 * 1024) { // 50MB
      issues.push({
        type: 'warning',
        metric: 'Memory',
        value: metrics.usedJSHeapSize,
        threshold: 50 * 1024 * 1024,
        description: `High memory usage: ${Math.round(metrics.usedJSHeapSize / 1024 / 1024)}MB`,
        impact: 'medium',
        solution: 'تحسين إدارة الذاكرة وإزالة التسريبات'
      });
    }

    // تحليل الموارد
    const largeResources = metrics.resourceLoadTimes?.filter(r => r.size > 500 * 1024) || [];
    if (largeResources.length > 0) {
      issues.push({
        type: 'warning',
        metric: 'Resources',
        value: largeResources.length,
        threshold: 0,
        description: `Found ${largeResources.length} large resources (>500KB)`,
        impact: 'high',
        solution: 'ضغط الملفات الكبيرة أو تقسيمها'
      });
    }

    return issues;
  }

  private generateSuggestions(metrics: PerformanceMetrics, issues: PerformanceIssue[]): OptimizationSuggestion[] {
    const suggestions: OptimizationSuggestion[] = [];

    // توصيات للصور
    if (issues.some(i => i.metric === 'LCP')) {
      suggestions.push({
        category: 'images',
        title: 'تحسين الصور الكبيرة',
        description: 'ضغط الصور الكبيرة واستخدام تنسيقات حديثة مثل WebP أو AVIF',
        impact: 'high',
        effort: 'medium',
        priority: 1,
        implementation: [
          'تحويل الصور إلى WebP أو AVIF',
          'استخدام Next.js Image component',
          'تحديد أبعاد الصور بوضوح',
          'استخدام lazy loading للصور غير المرئية'
        ]
      });
    }

    // توصيات للخطوط
    suggestions.push({
      category: 'fonts',
      title: 'تحسين تحميل الخطوط',
      description: 'تحسين استراتيجية عرض الخطوط وتقليل التحميل',
      impact: 'medium',
      effort: 'low',
      priority: 2,
      implementation: [
        'استخدام font-display: swap',
        'تحميل الخطوط بشكل preemptive',
        'تقليل عدد الخطوط المستخدمة',
        'استخدام font subsetting'
      ]
    });

    // توصيات CSS
    if (issues.some(i => i.metric === 'FCP')) {
      suggestions.push({
        category: 'css',
        title: 'تحسين CSS الحرج',
        description: 'إدخال CSS الحرج وتقليل حجم CSS',
        impact: 'high',
        effort: 'medium',
        priority: 1,
        implementation: [
          'استخراج CSS الحرج',
          'حذف CSS غير المستخدم',
          'ضغط CSS',
          'استخدام CSS modules'
        ]
      });
    }

    // توصيات JavaScript
    if (issues.some(i => i.metric === 'FID')) {
      suggestions.push({
        category: 'javascript',
        title: 'تحسين JavaScript',
        description: 'تقليل حجم JavaScript وتحسين التحميل',
        impact: 'high',
        effort: 'medium',
        priority: 1,
        implementation: [
          'تطبيق Code Splitting',
          'إزالة Dead Code (Tree Shaking)',
          'ضغط JavaScript',
          'تحميل JavaScript بشكل lazy'
        ]
      });
    }

    // توصيات التخزين المؤقت
    suggestions.push({
      category: 'caching',
      title: 'تحسين التخزين المؤقت',
      description: 'تحسين استراتيجيات التخزين المؤقت للصفحات والموارد',
      impact: 'high',
      effort: 'medium',
      priority: 2,
      implementation: [
        'تعيين Cache-Control headers',
        'استخدام Service Worker',
        'تحسين CDN caching',
        'ضغط Response headers'
      ]
    });

    // توصيات قاعدة البيانات
    const slowResources = metrics.resourceLoadTimes?.filter(r => r.duration > 2000) || [];
    if (slowResources.length > 0) {
      suggestions.push({
        category: 'database',
        title: 'تحسين استعلامات قاعدة البيانات',
        description: 'تحسين أداء استعلامات API وقاعدة البيانات',
        impact: 'high',
        effort: 'high',
        priority: 1,
        implementation: [
          'إضافة فهارس قاعدة البيانات',
          'تحسين استعلامات SQL',
          'استخدام Response caching',
          'تحسين API response times'
        ]
      });
    }

    return suggestions.sort((a, b) => b.priority - a.priority);
  }

  private calculateScore(metrics: PerformanceMetrics, issues: PerformanceIssue[]): number {
    let score = 100;

    // خصم النقاط بناءً على المشاكل
    issues.forEach(issue => {
      switch (issue.impact) {
        case 'high':
          score -= issue.type === 'error' ? 20 : 10;
          break;
        case 'medium':
          score -= issue.type === 'error' ? 15 : 7;
          break;
        case 'low':
          score -= issue.type === 'error' ? 10 : 5;
          break;
      }
    });

    // خصم إضافي بناءً على المقاييس
    if (metrics.lcp > this.thresholds.lcp.good) score -= 10;
    if (metrics.fid > this.thresholds.fid.good) score -= 10;
    if (metrics.cls > this.thresholds.cls.good) score -= 10;
    if (metrics.ttfb > 600) score -= 5;

    return Math.max(0, score);
  }

  public getGrade(score: number): string {
    if (score >= 90) return 'A+';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B';
    if (score >= 60) return 'C';
    if (score >= 50) return 'D';
    return 'F';
  }

  public getPerformanceLevel(score: number): string {
    if (score >= 90) return 'ممتاز';
    if (score >= 80) return 'جيد جداً';
    if (score >= 70) return 'جيد';
    if (score >= 60) return 'مقبول';
    return 'يحتاج تحسين';
  }
}