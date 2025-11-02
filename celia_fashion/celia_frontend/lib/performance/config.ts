// مدير التكوين والإعدادات العامة لنظام الأداء
import { PerformanceConfig, CWVThresholds } from './types';

export class PerformanceConfigManager {
  private static instance: PerformanceConfigManager;
  private config: PerformanceConfig;

  private constructor() {
    this.config = this.getDefaultConfig();
    this.loadConfig();
  }

  public static getInstance(): PerformanceConfigManager {
    if (!PerformanceConfigManager.instance) {
      PerformanceConfigManager.instance = new PerformanceConfigManager();
    }
    return PerformanceConfigManager.instance;
  }

  private getDefaultConfig(): PerformanceConfig {
    return {
      enabled: process.env.NODE_ENV === 'production',
      sampleRate: 1.0, // 100% من المستخدمين
      reportEndpoint: '/api/performance/report',
      thresholds: {
        lcp: {
          good: 2500,
          needsImprovement: 4000,
          poor: Infinity
        },
        fid: {
          good: 100,
          needsImprovement: 300,
          poor: Infinity
        },
        cls: {
          good: 0.1,
          needsImprovement: 0.25,
          poor: Infinity
        }
      },
      enableLogging: process.env.NODE_ENV !== 'production',
      enableStorage: true,
      cacheTimeout: 300000 // 5 minutes
    };
  }

  private loadConfig(): void {
    if (typeof window !== 'undefined' && this.config.enableStorage) {
      try {
        const stored = localStorage.getItem('celia-performance-config');
        if (stored) {
          const parsedConfig = JSON.parse(stored);
          this.config = { ...this.config, ...parsedConfig };
        }
      } catch (error) {
        console.warn('فشل في تحميل إعدادات الأداء:', error);
      }
    }
  }

  public saveConfig(config: Partial<PerformanceConfig>): void {
    this.config = { ...this.config, ...config };
    
    if (typeof window !== 'undefined' && this.config.enableStorage) {
      try {
        localStorage.setItem('celia-performance-config', JSON.stringify(this.config));
      } catch (error) {
        console.warn('فشل في حفظ إعدادات الأداء:', error);
      }
    }
  }

  public getConfig(): PerformanceConfig {
    return { ...this.config };
  }

  public updateThresholds(thresholds: Partial<CWVThresholds>): void {
    this.config.thresholds = { ...this.config.thresholds, ...thresholds };
    this.saveConfig(this.config);
  }

  public setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;
    this.saveConfig(this.config);
  }

  public setSampleRate(rate: number): void {
    this.config.sampleRate = Math.max(0, Math.min(1, rate));
    this.saveConfig(this.config);
  }

  public setReportEndpoint(endpoint: string): void {
    this.config.reportEndpoint = endpoint;
    this.saveConfig(this.config);
  }

  public setLogging(enabled: boolean): void {
    this.config.enableLogging = enabled;
    this.saveConfig(this.config);
  }

  public isEnabled(): boolean {
    return this.config.enabled;
  }

  public getThresholds(): CWVThresholds {
    return this.config.thresholds;
  }

  public getSampleRate(): number {
    return this.config.sampleRate;
  }

  public shouldSample(): boolean {
    return Math.random() < this.config.sampleRate;
  }

  public resetToDefaults(): void {
    this.config = this.getDefaultConfig();
    this.saveConfig(this.config);
  }

  // إعدادات خاصة بالموقع
  public getSiteSpecificConfig(): {
    imageOptimization: {
      enabled: boolean;
      quality: number;
      formats: string[];
    };
    codeSplitting: {
      enabled: boolean;
      threshold: number;
    };
    prefetching: {
      enabled: boolean;
      routes: string[];
    };
    caching: {
      enabled: boolean;
      maxAge: number;
      strategy: 'stale-while-revalidate' | 'cache-first' | 'network-first';
    };
  } {
    return {
      imageOptimization: {
        enabled: true,
        quality: 0.8,
        formats: ['webp', 'avif', 'jpeg']
      },
      codeSplitting: {
        enabled: true,
        threshold: 250 * 1024 // 250KB
      },
      prefetching: {
        enabled: true,
        routes: ['/products', '/articles', '/about', '/contact']
      },
      caching: {
        enabled: true,
        maxAge: 86400, // 24 hours
        strategy: 'stale-while-revalidate'
      }
    };
  }

  // إعدادات متقدمة للأداء
  public getAdvancedConfig(): {
    criticalCSS: {
      enabled: boolean;
      inlineSize: number;
    };
    lazyLoading: {
      images: boolean;
      components: boolean;
      thresholds: {
        images: number;
        components: number;
      };
    };
    compression: {
      enabled: boolean;
      algorithms: string[];
    };
    monitoring: {
      realUserMonitoring: boolean;
      performanceObserver: boolean;
      errorTracking: boolean;
    };
  } {
    return {
      criticalCSS: {
        enabled: true,
        inlineSize: 6144 // 6KB
      },
      lazyLoading: {
        images: true,
        components: true,
        thresholds: {
          images: 300, // 300px from viewport
          components: 500
        }
      },
      compression: {
        enabled: true,
        algorithms: ['gzip', 'brotli']
      },
      monitoring: {
        realUserMonitoring: true,
        performanceObserver: true,
        errorTracking: true
      }
    };
  }
}