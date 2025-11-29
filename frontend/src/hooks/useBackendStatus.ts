import { useState, useEffect, useCallback, useRef } from 'react';
import { API_BASE_URL } from '../lib/utils';

export type BackendStatus = 
  | 'checking' 
  | 'connected' 
  | 'disconnected' 
  | 'error' 
  | 'timeout' 
  | 'unreachable';

export interface BackendMetrics {
  cpu_usage?: number;
  memory_usage?: number;
  memory_available?: number;
  disk_usage?: number;
  uptime_percentage?: number;
  request_count?: number;
  active_connections?: number;
}

export interface StatusInfo {
  status: BackendStatus;
  message: string;
  lastChecked: Date | null;
  responseTime: number | null;
  endpoint: string;
  metrics?: BackendMetrics;
  environment?: string;
  localServerStatus?: 'checking' | 'connected' | 'offline';
  remoteServerStatus?: 'checking' | 'connected' | 'offline';
  serverType: 'Local' | 'Remote' | 'Unknown';
  totalRequests: number;
}

export const useBackendStatus = (checkInterval: number = 5000) => {
  const [shouldCheck, setShouldCheck] = useState(true);
  const totalRequestsRef = useRef(0);
  
  // Use refs to avoid stale closures
  const shouldCheckRef = useRef(true);
  
  const [statusInfo, setStatusInfo] = useState<StatusInfo>({
    status: 'checking',
    message: 'Checking backend connection...',
    lastChecked: null,
    responseTime: null,
    endpoint: API_BASE_URL,
    serverType: 'Unknown',
    totalRequests: 0
  });
  
  // Update refs when state changes
  useEffect(() => {
    shouldCheckRef.current = shouldCheck;
  }, [shouldCheck]);

  // Define multiple endpoints to try (local first, then remote)
  const endpoints = [
    'http://localhost:7860',  // Updated to match your backend port
    'http://localhost:8000',  // Fallback port
    'https://ndg07-astroiq.hf.space'
  ];


  const tryEndpoint = async (endpoint: string, controller: AbortController): Promise<{ success: boolean; response?: Response; error?: any }> => {
    try {
      const response = await fetch(`${endpoint}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-store',
        signal: controller.signal
      });
      return { success: response.ok, response };
    } catch (error) {
      return { success: false, error };
    }
  };

  const checkBackendStatus = useCallback(async (forceCheck = false) => {
    // Don't check if shouldCheck is false, unless it's a manual refresh
    if (!shouldCheckRef.current && !forceCheck) {
      return;
    }
    
    const startTime = Date.now();
    
    setStatusInfo(prev => ({ 
      ...prev, 
      status: 'checking',
      message: 'Checking backend connection...',
      localServerStatus: 'checking',
      remoteServerStatus: 'checking'
    }));

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    try {
      // Try local backend first (for development)
      let connectedEndpoint = null;
      let response = null;
      let responseTime = 0;
      let localStatus: 'checking' | 'connected' | 'offline' = 'offline';
      let remoteStatus: 'checking' | 'connected' | 'offline' = 'offline';

      for (const endpoint of endpoints) {
        const result = await tryEndpoint(endpoint, controller);
        responseTime = Date.now() - startTime;
        
        if (result.success && result.response) {
          connectedEndpoint = endpoint;
          response = result.response;
          
          // Update individual server status
          if (endpoint.includes('localhost')) {
            localStatus = 'connected';
          } else if (endpoint.includes('hf.space')) {
            remoteStatus = 'connected';
          }
          break;
        } else {
          // Mark as offline if failed
          if (endpoint.includes('localhost')) {
            localStatus = 'offline';
          } else if (endpoint.includes('hf.space')) {
            remoteStatus = 'offline';
          }
        }
      }

      clearTimeout(timeoutId);

      if (connectedEndpoint && response) {
        const data = await response.json().catch(() => ({}));
        const isLocal = connectedEndpoint.includes('localhost');
        
        setShouldCheck(true); // Keep checking when connected
        totalRequestsRef.current += 1;
        setStatusInfo({
          status: 'connected',
          message: `${isLocal ? 'Local' : 'Remote'} backend is running smoothly (${responseTime}ms)`,
          lastChecked: new Date(),
          responseTime,
          endpoint: connectedEndpoint,
          metrics: data.metrics || {},
          environment: isLocal ? 'Local Backend Server' : 'Remote Production',
          localServerStatus: localStatus,
          remoteServerStatus: remoteStatus,
          serverType: isLocal ? 'Local' : 'Remote',
          totalRequests: totalRequestsRef.current
        });
      } else {
        setShouldCheck(false); // Stop checking when disconnected
        setStatusInfo({
          status: 'unreachable',
          message: 'Backend not reachable. Click refresh to retry.',
          lastChecked: new Date(),
          responseTime: null,
          endpoint: endpoints[0], // Default to local
          localServerStatus: localStatus,
          remoteServerStatus: remoteStatus,
          serverType: 'Unknown',
          totalRequests: totalRequestsRef.current
        });
      }
    } catch (error: any) {
      clearTimeout(timeoutId);
      const responseTime = Date.now() - startTime;
      
      if (error.name === 'AbortError') {
        setShouldCheck(false); // Stop checking on timeout
        setStatusInfo({
          status: 'timeout',
          message: 'Connection timed out. Click refresh to retry.',
          lastChecked: new Date(),
          responseTime: null,
          endpoint: endpoints[0],
          localServerStatus: 'offline',
          remoteServerStatus: 'offline',
          serverType: 'Unknown',
          totalRequests: totalRequestsRef.current
        });
      } else {
        setShouldCheck(false); // Stop checking on error
        setStatusInfo({
          status: 'disconnected',
          message: `Connection failed. Click refresh to retry.`,
          lastChecked: new Date(),
          responseTime: responseTime > 100 ? responseTime : null,
          endpoint: endpoints[0],
          localServerStatus: 'offline',
          remoteServerStatus: 'offline',
          serverType: 'Unknown',
          totalRequests: totalRequestsRef.current
        });
      }
    }
  }, []);

  useEffect(() => {
    // Initial check
    checkBackendStatus();

    // Set up interval for periodic checks (checkBackendStatus checks shouldCheckRef internally)
    const interval = setInterval(() => {
      checkBackendStatus();
    }, checkInterval);

    // Cleanup
    return () => clearInterval(interval);
  }, [checkInterval, checkBackendStatus]);

  // Manual refresh function
  const manualRefresh = useCallback(() => {
    setShouldCheck(true); // Enable checking
    shouldCheckRef.current = true; // Update ref immediately
    checkBackendStatus(true); // Force check
  }, [checkBackendStatus]);

  return {
    ...statusInfo,
    refresh: manualRefresh
  };
};