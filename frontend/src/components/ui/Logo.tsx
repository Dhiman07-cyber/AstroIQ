import { motion } from 'framer-motion';
import { Wifi } from 'lucide-react';
import { useState, useEffect } from 'react';

export function Logo() {
  const handleLogoClick = () => {
    // Dispatch a custom event to trigger new chat
    const event = new CustomEvent('newChatFromLogo');
    window.dispatchEvent(event);
  };

  return (
    <motion.div 
      className="flex items-center gap-2 cursor-pointer select-none"
      onClick={handleLogoClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.1 }}
    >
      <div className="relative h-6 w-6">
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-primary/50"
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute inset-1 rounded-full bg-primary"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
      <span className="text-lg font-bold tracking-tight hover:text-primary/80 transition-colors">
        ASTRO
        <span className="text-primary">IQ</span>
      </span>
    </motion.div>
  );
}

export function WifiIndicator() {
  const [showTooltip, setShowTooltip] = useState(false);
  const [ping, setPing] = useState<number | null>(null);
  const [connectionQuality, setConnectionQuality] = useState<'excellent' | 'good' | 'fair' | 'poor'>('good');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  
  // Function to measure ping with multiple endpoints for better accuracy
  const measurePing = async () => {
    if (!navigator.onLine) {
      setPing(null);
      setConnectionQuality('poor');
      return;
    }

    try {
      const endpoints = [
        'https://www.google.com/favicon.ico',
        'https://cdn.jsdelivr.net/npm/ping@0.4.4/package.json',
        'https://httpbin.org/status/200'
      ];
      
      // Use the first available endpoint
      let pingTime = null;
      
      for (const endpoint of endpoints) {
        try {
          const start = performance.now();
          await fetch(endpoint, { 
            mode: 'no-cors',
            cache: 'no-cache',
            signal: AbortSignal.timeout(5000) // 5 second timeout
          });
          const end = performance.now();
          pingTime = Math.round(end - start);
          break;
        } catch (error) {
          continue; // Try next endpoint
        }
      }
      
      if (pingTime !== null) {
        setPing(pingTime);
        setLastUpdate(new Date());
        
        // Determine connection quality based on ping
        if (pingTime < 50) setConnectionQuality('excellent');
        else if (pingTime < 150) setConnectionQuality('good');
        else if (pingTime < 300) setConnectionQuality('fair');
        else setConnectionQuality('poor');
      } else {
        throw new Error('All endpoints failed');
      }
      
    } catch (error) {
      setPing(null);
      setConnectionQuality('poor');
      setLastUpdate(new Date());
    }
  };

  // Real-time ping measurement every 3 seconds
  useEffect(() => {
    // Initial measurement
    measurePing();
    
    // Set up real-time interval (every 3 seconds)
    const interval = setInterval(measurePing, 3000);
    
    // Listen for online/offline events
    const handleOnline = () => {
      setIsOnline(true);
      measurePing(); // Immediate measurement when back online
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      setPing(null);
      setConnectionQuality('poor');
    };
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const getWifiColor = () => {
    switch (connectionQuality) {
      case 'excellent': return 'text-green-500';
      case 'good': return 'text-blue-500';
      case 'fair': return 'text-yellow-500';
      case 'poor': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getSignalStrength = () => {
    switch (connectionQuality) {
      case 'excellent': return 4;
      case 'good': return 3;
      case 'fair': return 2;
      case 'poor': return 1;
      default: return 0;
    }
  };
  
  return (
    <div className="relative">
      <motion.div 
        className="cursor-pointer flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-200 hover:bg-slate-100 dark:hover:bg-slate-800" 
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {/* Wifi Icon with pulse effect */}
        <motion.div
          className="relative"
          animate={{ 
            scale: connectionQuality === 'excellent' ? [1, 1.05, 1] : 1,
            rotate: !isOnline ? [0, 360] : 0
          }}
          transition={{ 
            scale: {
              duration: 2,
              repeat: connectionQuality === 'excellent' ? Infinity : 0
            },
            rotate: {
              duration: 2,
              repeat: !isOnline ? Infinity : 0,
              ease: "linear"
            }
          }}
        >
          {/* Pulse ring effect for excellent connection */}
          {connectionQuality === 'excellent' && isOnline && (
            <motion.div
              className={`absolute inset-0 rounded-full ${getWifiColor()} opacity-30`}
              animate={{ scale: [1, 1.5], opacity: [0.3, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          )}
          <Wifi className={`h-5 w-5 ${getWifiColor()} ${!isOnline ? 'opacity-50' : ''} relative z-10`} />
        </motion.div>
        
        {/* Ping display with gradient background */}
        {ping !== null && isOnline && (
          <motion.div
            className={`flex items-center gap-1 px-2 py-0.5 rounded-md bg-gradient-to-r ${
              connectionQuality === 'excellent' 
                ? 'from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20' 
                : connectionQuality === 'good' 
                ? 'from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20'
                : connectionQuality === 'fair'
                ? 'from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20'
                : 'from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20'
            }`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            key={ping}
            transition={{ duration: 0.3 }}
          >
            <motion.span 
              className={`text-xs font-bold font-mono ${getWifiColor()}`}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              {ping}
            </motion.span>
            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">ms</span>
          </motion.div>
        )}
        
        {/* Offline indicator */}
        {!isOnline && (
          <motion.span 
            className="text-xs font-semibold px-2 py-0.5 rounded-md bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400"
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            Offline
          </motion.span>
        )}
        
        {/* Enhanced signal strength bars */}
        <div className="flex items-end gap-0.5 h-4">
          {[1, 2, 3, 4].map((bar) => (
            <motion.div
              key={bar}
              className={`w-1 rounded-full bg-current transition-all duration-300 shadow-sm ${
                bar <= getSignalStrength() ? getWifiColor() : 'text-gray-300 dark:text-gray-600'
              }`}
              style={{ height: `${bar * 25}%` }}
              animate={{ 
                opacity: bar <= getSignalStrength() ? 1 : 0.3,
                scaleY: bar <= getSignalStrength() ? 1 : 0.5
              }}
              transition={{ delay: bar * 0.05 }}
            />
          ))}
        </div>
      </motion.div>
      
      {showTooltip && (
        <motion.div 
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute right-0 top-full mt-2 w-56 rounded-lg bg-white p-3 text-sm shadow-lg dark:bg-gray-800 dark:text-gray-100 z-50 premium-glass border"
        >
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-medium">Connection Status</span>
              <span className={`capitalize font-semibold ${getWifiColor()}`}>
                {connectionQuality}
              </span>
            </div>
            
            {ping !== null && (
              <div className="flex justify-between items-center">
                <span>Ping</span>
                <span className={`font-mono ${getWifiColor()}`}>
                  {ping}ms
                </span>
              </div>
            )}
            
            <div className="flex justify-between items-center">
              <span>Signal Strength</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4].map((bar) => (
                  <div
                    key={bar}
                    className={`w-2 h-3 ${
                      bar <= getSignalStrength() ? getWifiColor() : 'bg-gray-300'
                    }`}
                    style={{ height: `${4 + bar * 2}px` }}
                  />
                ))}
              </div>
            </div>
            
            <div className="text-xs text-gray-500 dark:text-gray-400 pt-1 border-t">
              <div className="flex justify-between items-center">
                <span>Real-time updates</span>
                {lastUpdate && (
                  <span className="font-mono">
                    {lastUpdate.toLocaleTimeString([], { 
                      hour12: false, 
                      hour: '2-digit', 
                      minute: '2-digit', 
                      second: '2-digit' 
                    })}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 mt-1">
                <motion.div 
                  className="w-2 h-2 bg-green-500 rounded-full"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
                <span>Updates every 3 seconds</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
} 