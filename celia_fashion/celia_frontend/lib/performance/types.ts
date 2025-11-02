// أنواع البيانات لنظام مراقبة الأداء
export interface PerformanceMetrics {
  // Core Web Vitals
  lcp: number; // Largest Contentful Paint
  fid: number; // First Input Delay
  cls: number; // Cumulative Layout Shift
  fcp: number; // First Contentful Paint
  ttfb: number; // Time to First Byte
  
  // Navigation Timing
  navigationStart: number;
  domContentLoaded: number;
  loadComplete: number;
  
  // Resource Timing
  resourceLoadTimes: ResourceTiming[];
  imageLoadTimes: ImageTiming[];
  
  // Memory Usage
  usedJSHeapSize: number;
  totalJSHeapSize: number;
  jsHeapSizeLimit: number;
  
  // Connection
  connectionType: string;
  effectiveType: string;
  downlink: number;
  rtt: number;
  
  // Timestamp
  timestamp: number;
}

export interface ResourceTiming {
  name: string;
  type: 'script' | 'css' | 'image' | 'font' | 'other';
  duration: number;
  size: number;
  cached: boolean;
}

export interface ImageTiming {
  src: string;
  naturalWidth: number;
  naturalHeight: number;
  loadedAt: number;
  format: string;
  size: number;
}

export interface CWVThresholds {
  lcp: {
    good: number;
    needsImprovement: number;
    poor: number;
  };
  fid: {
    good: number;
    needsImprovement: number;
    poor: number;
  };
  cls: {
    good: number;
    needsImprovement: number;
    poor: number;
  };
}

export interface PerformanceConfig {
  enabled: boolean;
  sampleRate: number;
  reportEndpoint?: string;
  thresholds: CWVThresholds;
  enableLogging: boolean;
  enableStorage: boolean;
  cacheTimeout: number;
}

export interface PerformanceReport {
  url: string;
  userAgent: string;
  timestamp: number;
  metrics: PerformanceMetrics;
  issues: PerformanceIssue[];
  recommendations: string[];
}

export interface PerformanceIssue {
  type: 'warning' | 'error';
  metric: string;
  value: number;
  threshold: number;
  description: string;
  impact: 'high' | 'medium' | 'low';
  solution: string;
}

export interface OptimizationSuggestion {
  category: 'images' | 'css' | 'javascript' | 'fonts' | 'caching' | 'database';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  effort: 'high' | 'medium' | 'low';
  priority: number;
  implementation: string[];
}