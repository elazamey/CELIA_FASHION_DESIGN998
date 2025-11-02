"""
Hook الأمان المتطور - Advanced Security Hook
===========================================
يوفر إدارة شاملة للحماية والمصادقة في الواجهة الأمامية
"""

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/router';

// Types
interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  twoFactorEnabled: boolean;
  isActive: boolean;
  lastLoginAt?: string;
  permissions?: string[];
}

interface Session {
  id: string;
  token: string;
  expiresAt: string;
  userId: string;
}

interface SecurityAlert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  timestamp: string;
  resolved: boolean;
  source?: string;
  affectedUser?: string;
}

interface SecurityEvent {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  source: string;
  details?: any;
}

interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  action: string;
  resource: string;
  details: any;
  ipAddress: string;
  userAgent: string;
  timestamp: string;
  status: 'success' | 'failed' | 'warning';
  severity: 'low' | 'medium' | 'high' | 'critical';
}

interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number;
  resetTime: Date;
}

interface SecuritySettings {
  twoFactorEnabled: boolean;
  passwordPolicy: {
    minLength: number;
    requireUppercase: boolean;
    requireLowercase: boolean;
    requireNumbers: boolean;
    requireSymbols: boolean;
    preventReuse: number;
    expiryDays: number;
  };
  sessionSettings: {
    maxSessionDuration: number;
    concurrentSessions: number;
    rememberMeDuration: number;
    sessionTimeoutWarning: number;
  };
  ipRestrictions: {
    enabled: boolean;
    allowedIPs: string[];
    blockedIPs: string[];
  };
  securityAlerts: {
    failedLogins: boolean;
    newDeviceLogins: boolean;
    passwordChanges: boolean;
    adminActions: boolean;
  };
}

interface TwoFactorSetup {
  secret: string;
  qrCode: string;
  backupCodes: string[];
}

interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

interface SecurityHookReturn {
  // User & Authentication
  user: User | null;
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Authentication Methods
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => Promise<void>;
  verify2FA: (token: string, backupCode?: string) => Promise<boolean>;
  refreshSession: () => Promise<boolean>;
  
  // Two-Factor Authentication
  setup2FA: () => Promise<TwoFactorSetup | null>;
  enable2FA: (secret: string, token: string, backupCodes: string[]) => Promise<boolean>;
  disable2FA: (password: string) => Promise<boolean>;
  
  // Password Management
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  requestPasswordReset: (email: string) => Promise<boolean>;
  resetPassword: (token: string, newPassword: string) => Promise<boolean>;
  
  // Session Management
  getActiveSessions: () => Promise<any[]>;
  terminateSession: (sessionId: string) => Promise<boolean>;
  terminateAllSessions: () => Promise<boolean>;
  
  // Security Monitoring
  securityAlerts: SecurityAlert[];
  securityEvents: SecurityEvent[];
  auditLogs: AuditLog[];
  rateLimitInfo: RateLimitInfo | null;
  refreshSecurityData: () => Promise<void>;
  
  // Security Actions
  resolveAlert: (alertId: string) => Promise<boolean>;
  blockIP: (ip: string) => Promise<boolean>;
  unblockIP: (ip: string) => Promise<boolean>;
  
  // Security Settings
  securitySettings: SecuritySettings | null;
  updateSecuritySettings: (settings: Partial<SecuritySettings>) => Promise<boolean>;
  
  // Utility Functions
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
  isSessionExpiring: () => boolean;
  getTimeUntilExpiry: () => number;
  
  // Real-time Monitoring
  enableRealTimeMonitoring: () => void;
  disableRealTimeMonitoring: () => void;
  isRealTimeEnabled: boolean;
}

export const useSecurity = (): SecurityHookReturn => {
  const router = useRouter();
  
  // State
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Security Data
  const [securityAlerts, setSecurityAlerts] = useState<SecurityAlert[]>([]);
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [rateLimitInfo, setRateLimitInfo] = useState<RateLimitInfo | null>(null);
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings | null>(null);
  
  // Real-time monitoring
  const [isRealTimeEnabled, setIsRealTimeEnabled] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const sessionCheckInterval = useRef<NodeJS.Timeout | null>(null);
  
  // API Base URL
  const API_BASE = '/api';
  
  // Helper Functions
  const makeRequest = useCallback(async (
    endpoint: string,
    options: RequestInit = {}
  ): Promise<any> => {
    const token = session?.token;
    
    const defaultHeaders = {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
    
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
          ...defaultHeaders,
          ...options.headers
        }
      });
      
      // Handle rate limiting
      if (response.status === 429) {
        const rateLimitData = await response.json();
        setRateLimitInfo({
          limit: rateLimitData.rate_info?.limit || 0,
          remaining: rateLimitData.rate_info?.remaining || 0,
          reset: rateLimitData.rate_info?.reset || 0,
          resetTime: new Date(Date.now() + (rateLimitData.rate_info?.reset || 0) * 1000)
        });
        throw new Error('Rate limit exceeded');
      }
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Request failed');
      }
      
      return await response.json();
    } catch (err) {
      console.error(`API Error (${endpoint}):`, err);
      throw err;
    }
  }, [session?.token]);
  
  // Initialize authentication state
  useEffect(() => {
    initializeAuth();
  }, []);
  
  // Real-time monitoring
  useEffect(() => {
    if (isRealTimeEnabled && isAuthenticated) {
      enableRealTimeMonitoring();
    } else {
      disableRealTimeMonitoring();
    }
    
    return () => {
      disableRealTimeMonitoring();
    };
  }, [isRealTimeEnabled, isAuthenticated]);
  
  // Session monitoring
  useEffect(() => {
    if (isAuthenticated) {
      startSessionMonitoring();
    } else {
      stopSessionMonitoring();
    }
    
    return () => {
      stopSessionMonitoring();
    };
  }, [isAuthenticated, session]);
  
  const initializeAuth = useCallback(async () => {
    try {
      setIsLoading(true);
      const storedSession = localStorage.getItem('session');
      
      if (storedSession) {
        const parsedSession = JSON.parse(storedSession);
        setSession(parsedSession);
        
        // Validate session
        const isValid = await validateSession(parsedSession.token);
        if (isValid) {
          await fetchUserData(parsedSession.token);
        } else {
          // Clear invalid session
          localStorage.removeItem('session');
          setSession(null);
        }
      }
    } catch (err) {
      console.error('Auth initialization error:', err);
      localStorage.removeItem('session');
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const validateSession = useCallback(async (token: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE}/auth/validate`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.ok;
    } catch {
      return false;
    }
  }, [API_BASE]);
  
  const fetchUserData = useCallback(async (token: string) => {
    try {
      const response = await fetch(`${API_BASE}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const userData = await response.json();
        setUser(userData.user);
      }
    } catch (err) {
      console.error('Failed to fetch user data:', err);
    }
  }, [API_BASE]);
  
  // Authentication Methods
  const login = useCallback(async (credentials: LoginCredentials): Promise<boolean> => {
    try {
      setError(null);
      setIsLoading(true);
      
      const response = await makeRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
      });
      
      if (response.success) {
        if (response.requires2FA) {
          // Two-factor authentication required
          setError('2FA_REQUIRED');
          return false;
        }
        
        if (response.user && response.session) {
          setUser(response.user);
          setSession(response.session);
          
          // Store session
          localStorage.setItem('session', JSON.stringify(response.session));
          
          // Fetch initial security data
          await refreshSecurityData();
          
          return true;
        }
      }
      
      return false;
    } catch (err: any) {
      setError(err.message || 'Login failed');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [makeRequest]);
  
  const logout = useCallback(async (): Promise<void> => {
    try {
      if (session?.token) {
        await makeRequest('/auth/logout', {
          method: 'POST'
        });
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      // Clear local state
      setUser(null);
      setSession(null);
      localStorage.removeItem('session');
      setSecurityAlerts([]);
      setSecurityEvents([]);
      setAuditLogs([]);
      
      // Redirect to login
      router.push('/auth/login');
    }
  }, [session?.token, makeRequest, router]);
  
  const verify2FA = useCallback(async (token: string, backupCode?: string): Promise<boolean> => {
    if (!user) return false;
    
    try {
      setError(null);
      setIsLoading(true);
      
      const response = await makeRequest('/auth/verify-2fa', {
        method: 'POST',
        body: JSON.stringify({
          userId: user.id,
          token,
          backupCode
        })
      });
      
      if (response.success && response.user && response.session) {
        setUser(response.user);
        setSession(response.session);
        localStorage.setItem('session', JSON.stringify(response.session));
        
        await refreshSecurityData();
        return true;
      }
      
      return false;
    } catch (err: any) {
      setError(err.message || '2FA verification failed');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [user, makeRequest]);
  
  const refreshSession = useCallback(async (): Promise<boolean> => {
    if (!session?.token) return false;
    
    try {
      const response = await makeRequest('/auth/refresh', {
        method: 'POST'
      });
      
      if (response.success && response.session) {
        setSession(response.session);
        localStorage.setItem('session', JSON.stringify(response.session));
        return true;
      }
      
      return false;
    } catch (err) {
      console.error('Session refresh failed:', err);
      // Force logout on refresh failure
      await logout();
      return false;
    }
  }, [session?.token, makeRequest, logout]);
  
  // Two-Factor Authentication
  const setup2FA = useCallback(async (): Promise<TwoFactorSetup | null> => {
    try {
      const response = await makeRequest('/auth/setup-2fa', {
        method: 'POST'
      });
      
      if (response.success) {
        return {
          secret: response.secret,
          qrCode: response.qrCode,
          backupCodes: response.backupCodes
        };
      }
      
      return null;
    } catch (err) {
      console.error('2FA setup failed:', err);
      return null;
    }
  }, [makeRequest]);
  
  const enable2FA = useCallback(async (
    secret: string,
    token: string,
    backupCodes: string[]
  ): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const response = await makeRequest('/auth/enable-2fa', {
        method: 'POST',
        body: JSON.stringify({
          userId: user.id,
          secret,
          token,
          backupCodes
        })
      });
      
      if (response.success) {
        // Refresh user data to get updated 2FA status
        await fetchUserData(session?.token || '');
        return true;
      }
      
      return false;
    } catch (err) {
      console.error('2FA enable failed:', err);
      return false;
    }
  }, [user, makeRequest, session?.token, fetchUserData]);
  
  const disable2FA = useCallback(async (password: string): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const response = await makeRequest('/auth/disable-2fa', {
        method: 'POST',
        body: JSON.stringify({
          userId: user.id,
          password
        })
      });
      
      if (response.success) {
        await fetchUserData(session?.token || '');
        return true;
      }
      
      return false;
    } catch (err) {
      console.error('2FA disable failed:', err);
      return false;
    }
  }, [user, makeRequest, session?.token, fetchUserData]);
  
  // Password Management
  const changePassword = useCallback(async (
    currentPassword: string,
    newPassword: string
  ): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const response = await makeRequest('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          userId: user.id,
          currentPassword,
          newPassword
        })
      });
      
      if (response.success) {
        return true;
      }
      
      return false;
    } catch (err) {
      console.error('Password change failed:', err);
      return false;
    }
  }, [user, makeRequest]);
  
  const requestPasswordReset = useCallback(async (email: string): Promise<boolean> => {
    try {
      const response = await makeRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email })
      });
      
      return response.success;
    } catch (err) {
      console.error('Password reset request failed:', err);
      return false;
    }
  }, [makeRequest]);
  
  const resetPassword = useCallback(async (
    token: string,
    newPassword: string
  ): Promise<boolean> => {
    try {
      const response = await makeRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          token,
          newPassword
        })
      });
      
      return response.success;
    } catch (err) {
      console.error('Password reset failed:', err);
      return false;
    }
  }, [makeRequest]);
  
  // Session Management
  const getActiveSessions = useCallback(async (): Promise<any[]> => {
    try {
      const response = await makeRequest('/auth/sessions');
      return response.sessions || [];
    } catch (err) {
      console.error('Failed to fetch sessions:', err);
      return [];
    }
  }, [makeRequest]);
  
  const terminateSession = useCallback(async (sessionId: string): Promise<boolean> => {
    try {
      const response = await makeRequest(`/auth/sessions/${sessionId}`, {
        method: 'DELETE'
      });
      
      return response.success;
    } catch (err) {
      console.error('Failed to terminate session:', err);
      return false;
    }
  }, [makeRequest]);
  
  const terminateAllSessions = useCallback(async (): Promise<boolean> => {
    try {
      const response = await makeRequest('/auth/sessions/all', {
        method: 'DELETE'
      });
      
      return response.success;
    } catch (err) {
      console.error('Failed to terminate all sessions:', err);
      return false;
    }
  }, [makeRequest]);
  
  // Security Monitoring
  const refreshSecurityData = useCallback(async (): Promise<void> => {
    if (!isAuthenticated) return;
    
    try {
      // Fetch security alerts
      const alertsResponse = await makeRequest('/security/alerts');
      if (alertsResponse.success) {
        setSecurityAlerts(alertsResponse.alerts || []);
      }
      
      // Fetch recent security events
      const eventsResponse = await makeRequest('/security/events');
      if (eventsResponse.success) {
        setSecurityEvents(eventsResponse.events || []);
      }
      
      // Fetch audit logs
      const logsResponse = await makeRequest('/security/audit-logs');
      if (logsResponse.success) {
        setAuditLogs(logsResponse.logs || []);
      }
      
      // Fetch security settings
      const settingsResponse = await makeRequest('/security/settings');
      if (settingsResponse.success) {
        setSecuritySettings(settingsResponse.settings);
      }
    } catch (err) {
      console.error('Failed to refresh security data:', err);
    }
  }, [isAuthenticated, makeRequest]);
  
  const resolveAlert = useCallback(async (alertId: string): Promise<boolean> => {
    try {
      const response = await makeRequest(`/security/alerts/${alertId}/resolve`, {
        method: 'POST'
      });
      
      if (response.success) {
        setSecurityAlerts(prev => 
          prev.map(alert => 
            alert.id === alertId ? { ...alert, resolved: true } : alert
          )
        );
        return true;
      }
      
      return false;
    } catch (err) {
      console.error('Failed to resolve alert:', err);
      return false;
    }
  }, [makeRequest]);
  
  const blockIP = useCallback(async (ip: string): Promise<boolean> => {
    try {
      const response = await makeRequest('/security/block-ip', {
        method: 'POST',
        body: JSON.stringify({ ip })
      });
      
      if (response.success) {
        await refreshSecurityData();
        return true;
      }
      
      return false;
    } catch (err) {
      console.error('Failed to block IP:', err);
      return false;
    }
  }, [makeRequest, refreshSecurityData]);
  
  const unblockIP = useCallback(async (ip: string): Promise<boolean> => {
    try {
      const response = await makeRequest('/security/unblock-ip', {
        method: 'POST',
        body: JSON.stringify({ ip })
      });
      
      if (response.success) {
        await refreshSecurityData();
        return true;
      }
      
      return false;
    } catch (err) {
      console.error('Failed to unblock IP:', err);
      return false;
    }
  }, [makeRequest, refreshSecurityData]);
  
  // Security Settings
  const updateSecuritySettings = useCallback(async (
    settings: Partial<SecuritySettings>
  ): Promise<boolean> => {
    try {
      const response = await makeRequest('/security/settings', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      
      if (response.success) {
        setSecuritySettings(response.settings);
        return true;
      }
      
      return false;
    } catch (err) {
      console.error('Failed to update security settings:', err);
      return false;
    }
  }, [makeRequest]);
  
  // Utility Functions
  const hasPermission = useCallback((permission: string): boolean => {
    return user?.permissions?.includes(permission) || false;
  }, [user?.permissions]);
  
  const hasRole = useCallback((role: string): boolean => {
    return user?.role === role;
  }, [user?.role]);
  
  const isSessionExpiring = useCallback((): boolean => {
    if (!session?.expiresAt) return false;
    
    const expiryTime = new Date(session.expiresAt);
    const now = new Date();
    const timeUntilExpiry = expiryTime.getTime() - now.getTime();
    
    // Consider session expiring if less than 5 minutes remaining
    return timeUntilExpiry < 5 * 60 * 1000;
  }, [session?.expiresAt]);
  
  const getTimeUntilExpiry = useCallback((): number => {
    if (!session?.expiresAt) return 0;
    
    const expiryTime = new Date(session.expiresAt);
    const now = new Date();
    return Math.max(0, expiryTime.getTime() - now.getTime());
  }, [session?.expiresAt]);
  
  // Real-time Monitoring
  const enableRealTimeMonitoring = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }
    
    const eventSource = new EventSource('/api/security/stream', {
      withCredentials: true
    });
    
    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        switch (data.type) {
          case 'security_alert':
            setSecurityAlerts(prev => [data.alert, ...prev]);
            break;
          case 'security_event':
            setSecurityEvents(prev => [data.event, ...prev]);
            break;
          case 'audit_log':
            setAuditLogs(prev => [data.log, ...prev]);
            break;
          case 'session_expired':
            logout();
            break;
        }
      } catch (err) {
        console.error('Real-time event parsing error:', err);
      }
    };
    
    eventSource.onerror = (err) => {
      console.error('Real-time connection error:', err);
      // Attempt to reconnect after 5 seconds
      setTimeout(() => {
        if (isRealTimeEnabled) {
          enableRealTimeMonitoring();
        }
      }, 5000);
    };
    
    eventSourceRef.current = eventSource;
    setIsRealTimeEnabled(true);
  }, [logout]);
  
  const disableRealTimeMonitoring = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    setIsRealTimeEnabled(false);
  }, []);
  
  // Session Monitoring
  const startSessionMonitoring = useCallback(() => {
    // Check session validity every minute
    sessionCheckInterval.current = setInterval(async () => {
      if (isSessionExpiring()) {
        // Try to refresh session
        const refreshed = await refreshSession();
        if (!refreshed) {
          await logout();
        }
      }
    }, 60 * 1000); // 1 minute
  }, [isSessionExpiring, refreshSession, logout]);
  
  const stopSessionMonitoring = useCallback(() => {
    if (sessionCheckInterval.current) {
      clearInterval(sessionCheckInterval.current);
      sessionCheckInterval.current = null;
    }
  }, []);
  
  return {
    // User & Authentication
    user,
    session,
    isAuthenticated: !!user && !!session,
    isLoading,
    error,
    
    // Authentication Methods
    login,
    logout,
    verify2FA,
    refreshSession,
    
    // Two-Factor Authentication
    setup2FA,
    enable2FA,
    disable2FA,
    
    // Password Management
    changePassword,
    requestPasswordReset,
    resetPassword,
    
    // Session Management
    getActiveSessions,
    terminateSession,
    terminateAllSessions,
    
    // Security Monitoring
    securityAlerts,
    securityEvents,
    auditLogs,
    rateLimitInfo,
    refreshSecurityData,
    
    // Security Actions
    resolveAlert,
    blockIP,
    unblockIP,
    
    // Security Settings
    securitySettings,
    updateSecuritySettings,
    
    // Utility Functions
    hasPermission,
    hasRole,
    isSessionExpiring,
    getTimeUntilExpiry,
    
    // Real-time Monitoring
    enableRealTimeMonitoring,
    disableRealTimeMonitoring,
    isRealTimeEnabled
  };
};

// Hook للإعدادات الأمنية فقط
export const useSecuritySettings = () => {
  const { securitySettings, updateSecuritySettings } = useSecurity();
  
  return {
    settings: securitySettings,
    updateSettings: updateSecuritySettings,
    isLoading: !securitySettings
  };
};

// Hook لتنبيهات الأمان فقط
export const useSecurityAlerts = () => {
  const { securityAlerts, resolveAlert } = useSecurity();
  
  return {
    alerts: securityAlerts,
    resolveAlert,
    criticalAlerts: securityAlerts.filter(alert => 
      alert.type === 'critical' && !alert.resolved
    ),
    unresolvedAlerts: securityAlerts.filter(alert => !alert.resolved)
  };
};

// Hook لسجلات التدقيق فقط
export const useAuditLogs = () => {
  const { auditLogs } = useSecurity();
  
  return {
    logs: auditLogs,
    userActions: auditLogs.filter(log => 
      ['CREATE', 'UPDATE', 'DELETE'].includes(log.action)
    ),
    securityEvents: auditLogs.filter(log => 
      ['LOGIN_FAILED', 'SUSPICIOUS_ACTIVITY', 'ACCESS_DENIED'].includes(log.action)
    )
  };
};