// الفهرس الرئيسي لنظام مراقبة وتحسين الأداء
export * from './types';
export * from './monitor';
export * from './analyzer';
export * from './optimizer';
export * from './config';

import { PerformanceMonitor } from './monitor';
import { PerformanceAnalyzer } from './analyzer';
import { AssetOptimizer } from './optimizer';
import { PerformanceConfigManager } from './config';
import { PerformanceMetrics, PerformanceConfig, OptimizationSuggestion } from './types';

// فئة رئيسية لإدارة جميع عمليات الأداء
export class PerformanceManager {
  private monitor: PerformanceMonitor;
  private analyzer: PerformanceAnalyzer;
  private configManager: PerformanceConfigManager;
  private initialized = false;

  constructor(config?: Partial<PerformanceConfig>) {
    this.configManager = PerformanceConfigManager.getInstance();
    
    if (config) {
      this.configManager.saveConfig(config);
    }

    this.monitor = new PerformanceMonitor(this.configManager.getConfig());
    this.analyzer = new PerformanceAnalyzer(this.configManager.getConfig().thresholds);
  }

  public async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      // بدء مراقبة الأداء
      this.monitor = new PerformanceMonitor(this.configManager.getConfig());
      
      // تحسين الأصول
      AssetOptimizer.monitorResourceLoading();

      this.initialized = true;
      
      if (this.configManager.getConfig().enableLogging) {
        console.log('🚀 تم تفعيل نظام مراقبة الأداء');
      }
    } catch (error) {
      console.error('فشل في تفعيل نظام مراقبة الأداء:', error);
    }
  }

  public async collectMetrics(): Promise<PerformanceMetrics> {
    if (!this.initialized) {
      await this.initialize();
    }

    return this.monitor.getMetrics();
  }

  public async analyzeCurrentPage(): Promise<{
    metrics: PerformanceMetrics;
    score: number;
    grade: string;
    level: string;
    issues: any[];
    suggestions: OptimizationSuggestion[];
  }> {
    const metrics = await this.collectMetrics();
    const analysis = this.analyzer.analyzeMetrics(metrics);

    return {
      metrics,
      score: analysis.score,
      grade: this.analyzer.getGrade(analysis.score),
      level: this.analyzer.getPerformanceLevel(analysis.score),
      issues: analysis.issues,
      suggestions: analysis.suggestions
    };
  }

  public async optimizeImages(files: File[]): Promise<Blob[]> {
    const siteConfig = this.configManager.getSiteSpecificConfig();
    const results: Blob[] = [];

    for (const file of files) {
      try {
        const compressed = await AssetOptimizer.compressImage(file, {
          quality: siteConfig.imageOptimization.quality,
          format: 'webp'
        });
        results.push(compressed);
      } catch (error) {
        console.error(`فشل في ضغط الصورة ${file.name}:`, error);
        results.push(file); // إرجاع الملف الأصلي في حالة الفشل
      }
    }

    return results;
  }

  public async preloadCriticalResources(): Promise<void> {
    // تحميل الخطوط الحرجة
    await AssetOptimizer.preloadFonts('Inter, sans-serif');
    
    // تحسين CSS الحرج (سيتم تنفيذه عبر webpack)
    if (typeof window !== 'undefined') {
      // تطبيق تحسينات JavaScript
      const criticalScripts = document.querySelectorAll('script[priority="high"]');
      for (const script of criticalScripts) {
        const src = script.getAttribute('src');
        if (src) {
          try {
            await fetch(src, { priority: 'high' });
          } catch (error) {
            console.warn(`فشل في تحميل script حرج: ${src}`, error);
          }
        }
      }
    }
  }

  public async generatePerformanceReport(): Promise<{
    timestamp: number;
    url: string;
    userAgent: string;
    analysis: Awaited<ReturnType<typeof this.analyzeCurrentPage>>;
    recommendations: string[];
    timestampString: string;
  }> {
    const analysis = await this.analyzeCurrentPage();
    const timestamp = Date.now();
    
    const recommendations = [
      ...analysis.suggestions
        .filter(s => s.impact === 'high')
        .map(s => s.title),
      ...analysis.issues
        .filter(i => i.impact === 'high')
        .map(i => i.solution)
    ];

    return {
      timestamp,
      url: typeof window !== 'undefined' ? window.location.href : '',
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
      analysis,
      recommendations,
      timestampString: new Date(timestamp).toLocaleString('ar-SA')
    };
  }

  public async sendReportToServer(): Promise<void> {
    if (!this.configManager.isEnabled()) return;

    const report = await this.generatePerformanceReport();
    const config = this.configManager.getConfig();

    if (config.reportEndpoint) {
      try {
        await fetch(config.reportEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(report)
        });
      } catch (error) {
        console.error('فشل في إرسال تقرير الأداء:', error);
      }
    }
  }

  public destroy(): void {
    this.monitor.destroy();
    this.initialized = false;
  }

  // إعدادات سريعة
  public setThresholds(thresholds: any): void {
    this.configManager.updateThresholds(thresholds);
    this.analyzer = new PerformanceAnalyzer(this.configManager.getConfig().thresholds);
  }

  public enableDebugging(): void {
    this.configManager.setLogging(true);
    this.configManager.setEnabled(true);
  }

  public disableMonitoring(): void {
    this.configManager.setEnabled(false);
    this.destroy();
  }

  public getConfig(): PerformanceConfig {
    return this.configManager.getConfig();
  }
}

// إنشاء مثيل عام للنظام
export const performanceManager = new PerformanceManager();

// Hook للاستخدام في React Components
export const usePerformance = () => {
  return {
    manager: performanceManager,
    config: performanceManager.getConfig(),
    analyze: () => performanceManager.analyzeCurrentPage(),
    collectMetrics: () => performanceManager.collectMetrics(),
    generateReport: () => performanceManager.generatePerformanceReport()
  };
};