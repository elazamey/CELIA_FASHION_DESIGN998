// مدير الأداء الرئيسي - يجمع مقاييس الأداء المختلفة
import { PerformanceMetrics, PerformanceConfig, ResourceTiming, ImageTiming } from './types';

export class PerformanceMonitor {
  private config: PerformanceConfig;
  private metrics: Partial<PerformanceMetrics> = {};
  private observers: PerformanceObserver[] = [];

  constructor(config: PerformanceConfig) {
    this.config = config;
    if (config.enabled) {
      this.init();
    }
  }

  private init(): void {
    // مراقبة Navigation Timing
    if (typeof window !== 'undefined') {
      this.measureNavigationTiming();
      this.measureResourceTiming();
      this.measureCoreWebVitals();
      this.measureMemoryUsage();
      this.measureConnectionInfo();
      this.measureImagesPerformance();
    }
  }

  private measureNavigationTiming(): void {
    if (typeof window !== 'undefined' && window.performance?.navigation) {
      const navigation = window.performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      if (navigation) {
        this.metrics.navigationStart = navigation.startTime;
        this.metrics.domContentLoaded = navigation.domContentLoadedEventEnd - navigation.startTime;
        this.metrics.loadComplete = navigation.loadEventEnd - navigation.startTime;
        this.metrics.ttfb = navigation.responseStart - navigation.requestStart;
      }
    }
  }

  private measureResourceTiming(): void {
    if (typeof window !== 'undefined' && window.performance?.getEntriesByType) {
      const resources = window.performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      
      this.metrics.resourceLoadTimes = resources.map(resource => ({
        name: resource.name,
        type: this.getResourceType(resource.name),
        duration: resource.duration,
        size: (resource as any).transferSize || 0,
        cached: (resource as any).transferSize === 0 && (resource as any).decodedBodySize > 0
      }));
    }
  }

  private getResourceType(url: string): 'script' | 'css' | 'image' | 'font' | 'other' {
    const extension = url.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'js': return 'script';
      case 'css': return 'css';
      case 'png':
      case 'jpg':
      case 'jpeg':
      case 'gif':
      case 'webp':
      case 'avif':
        return 'image';
      case 'woff':
      case 'woff2':
      case 'ttf':
        return 'font';
      default: return 'other';
    }
  }

  private measureCoreWebVitals(): void {
    // Largest Contentful Paint (LCP)
    if ('PerformanceObserver' in window) {
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1] as any;
        if (lastEntry) {
          this.metrics.lcp = lastEntry.startTime;
        }
      });
      
      try {
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        this.observers.push(lcpObserver);
      } catch (e) {
        console.warn('LCP observation not supported');
      }

      // First Input Delay (FID)
      const fidObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const fidEntry = entry as any;
          if (fidEntry) {
            this.metrics.fid = fidEntry.processingStart - fidEntry.startTime;
            break;
          }
        }
      });
      
      try {
        fidObserver.observe({ entryTypes: ['first-input'] });
        this.observers.push(fidObserver);
      } catch (e) {
        console.warn('FID observation not supported');
      }

      // Cumulative Layout Shift (CLS)
      let clsValue = 0;
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const clsEntry = entry as any;
          if (!clsEntry.hadRecentInput) {
            clsValue += clsEntry.value;
          }
        }
        this.metrics.cls = clsValue;
      });
      
      try {
        clsObserver.observe({ entryTypes: ['layout-shift'] });
        this.observers.push(clsObserver);
      } catch (e) {
        console.warn('CLS observation not supported');
      }

      // First Contentful Paint (FCP)
      const fcpObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.name === 'first-contentful-paint') {
            this.metrics.fcp = entry.startTime;
            break;
          }
        }
      });
      
      try {
        fcpObserver.observe({ entryTypes: ['paint'] });
        this.observers.push(fcpObserver);
      } catch (e) {
        console.warn('FCP observation not supported');
      }
    }
  }

  private measureMemoryUsage(): void {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      this.metrics.usedJSHeapSize = memory.usedJSHeapSize;
      this.metrics.totalJSHeapSize = memory.totalJSHeapSize;
      this.metrics.jsHeapSizeLimit = memory.jsHeapSizeLimit;
    }
  }

  private measureConnectionInfo(): void {
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      this.metrics.connectionType = connection.type || 'unknown';
      this.metrics.effectiveType = connection.effectiveType || 'unknown';
      this.metrics.downlink = connection.downlink || 0;
      this.metrics.rtt = connection.rtt || 0;
    }
  }

  private measureImagesPerformance(): void {
    const images = document.querySelectorAll('img');
    this.metrics.imageLoadTimes = Array.from(images).map(img => ({
      src: img.src,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
      loadedAt: Date.now(),
      format: this.getImageFormat(img.src),
      size: 0 // سيتم تحديثها عند اكتمال التحميل
    }));

    // تتبع تحميل الصور
    images.forEach(img => {
      img.addEventListener('load', () => {
        const timing = this.metrics.imageLoadTimes?.find(t => t.src === img.src);
        if (timing) {
          timing.loadedAt = Date.now();
        }
      });
    });
  }

  private getImageFormat(src: string): string {
    const extension = src.split('.').pop()?.toLowerCase() || '';
    return extension;
  }

  public getMetrics(): PerformanceMetrics {
    return {
      lcp: this.metrics.lcp || 0,
      fid: this.metrics.fid || 0,
      cls: this.metrics.cls || 0,
      fcp: this.metrics.fcp || 0,
      ttfb: this.metrics.ttfb || 0,
      navigationStart: this.metrics.navigationStart || 0,
      domContentLoaded: this.metrics.domContentLoaded || 0,
      loadComplete: this.metrics.loadComplete || 0,
      resourceLoadTimes: this.metrics.resourceLoadTimes || [],
      imageLoadTimes: this.metrics.imageLoadTimes || [],
      usedJSHeapSize: this.metrics.usedJSHeapSize || 0,
      totalJSHeapSize: this.metrics.totalJSHeapSize || 0,
      jsHeapSizeLimit: this.metrics.jsHeapSizeLimit || 0,
      connectionType: this.metrics.connectionType || 'unknown',
      effectiveType: this.metrics.effectiveType || 'unknown',
      downlink: this.metrics.downlink || 0,
      rtt: this.metrics.rtt || 0,
      timestamp: Date.now()
    };
  }

  public async reportMetrics(): Promise<void> {
    if (!this.config.enabled || !this.config.reportEndpoint) return;

    try {
      const metrics = this.getMetrics();
      await fetch(this.config.reportEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: window.location.href,
          userAgent: navigator.userAgent,
          metrics,
          timestamp: Date.now()
        })
      });
    } catch (error) {
      if (this.config.enableLogging) {
        console.error('Error reporting metrics:', error);
      }
    }
  }

  public destroy(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }
}