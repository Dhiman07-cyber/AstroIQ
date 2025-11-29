import React from 'react';
import { motion } from 'framer-motion';
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Clock, 
  Wifi, 
  WifiOff,
  RefreshCw,
  Zap
} from 'lucide-react';
import { useTheme } from '../theme/ThemeProvider';
import { cn } from '../../lib/utils';
import { BackendStatus } from '../../hooks/useBackendStatus';

interface StatusCardProps {
  title: string;
  status: BackendStatus | 'online';
  message: string;
  lastChecked?: Date | null;
  responseTime?: number | null;
  endpoint?: string;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

const getStatusConfig = (status: BackendStatus | 'online', isDarkTheme: boolean) => {
  switch (status) {
    case 'connected':
      return {
        icon: CheckCircle,
        color: isDarkTheme ? 'text-green-400' : 'text-green-600',
        bgColor: isDarkTheme ? 'bg-green-500/10' : 'bg-green-50',
        borderColor: isDarkTheme ? 'border-green-500/20' : 'border-green-200',
        dotColor: 'bg-green-500 shadow-green-500/50 shadow-lg',
        pulseColor: 'bg-green-400'
      };
    case 'checking':
      return {
        icon: RefreshCw,
        color: isDarkTheme ? 'text-blue-400' : 'text-blue-600',
        bgColor: isDarkTheme ? 'bg-blue-500/10' : 'bg-blue-50',
        borderColor: isDarkTheme ? 'border-blue-500/20' : 'border-blue-200',
        dotColor: 'bg-blue-500',
        pulseColor: 'bg-blue-400'
      };
    case 'timeout':
      return {
        icon: Clock,
        color: isDarkTheme ? 'text-yellow-400' : 'text-yellow-600',
        bgColor: isDarkTheme ? 'bg-yellow-500/10' : 'bg-yellow-50',
        borderColor: isDarkTheme ? 'border-yellow-500/20' : 'border-yellow-200',
        dotColor: 'bg-yellow-500',
        pulseColor: 'bg-yellow-400'
      };
    case 'unreachable':
      return {
        icon: WifiOff,
        color: isDarkTheme ? 'text-red-400' : 'text-red-600',
        bgColor: isDarkTheme ? 'bg-red-500/10' : 'bg-red-50',
        borderColor: isDarkTheme ? 'border-red-500/20' : 'border-red-200',
        dotColor: 'bg-red-500',
        pulseColor: 'bg-red-400'
      };
    case 'error':
    case 'disconnected':
      return {
        icon: XCircle,
        color: isDarkTheme ? 'text-red-400' : 'text-red-600',
        bgColor: isDarkTheme ? 'bg-red-500/10' : 'bg-red-50',
        borderColor: isDarkTheme ? 'border-red-500/20' : 'border-red-200',
        dotColor: 'bg-red-500',
        pulseColor: 'bg-red-400'
      };
    case 'online':
    default:
      return {
        icon: Wifi,
        color: isDarkTheme ? 'text-green-400' : 'text-green-600',
        bgColor: isDarkTheme ? 'bg-green-500/10' : 'bg-green-50',
        borderColor: isDarkTheme ? 'border-green-500/20' : 'border-green-200',
        dotColor: 'bg-green-500',
        pulseColor: 'bg-green-400'
      };
  }
};

export const StatusCard: React.FC<StatusCardProps> = ({
  title,
  status,
  message,
  lastChecked,
  responseTime,
  endpoint,
  onRefresh,
  isRefreshing = false
}) => {
  const { theme } = useTheme();
  const isDarkTheme = theme === 'dark';
  const config = getStatusConfig(status, isDarkTheme);
  const Icon = config.icon;

  const formatLastChecked = (date: Date | null) => {
    if (!date) return '';
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "relative p-4 rounded-xl border transition-all duration-300 hover:shadow-lg",
        config.bgColor,
        config.borderColor,
        isDarkTheme ? "hover:bg-opacity-80" : "hover:shadow-xl"
      )}
    >
      {/* Status indicator with pulse animation */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <motion.div 
              className={cn("w-3 h-3 rounded-full", config.dotColor)}
              animate={status === 'checking' ? { scale: [1, 1.2, 1] } : {}}
              transition={{ duration: 1, repeat: status === 'checking' ? Infinity : 0 }}
            />
            {(status === 'connected' || status === 'checking') && (
              <div className={cn(
                "absolute inset-0 w-3 h-3 rounded-full animate-ping",
                config.pulseColor,
                "opacity-75"
              )} />
            )}
          </div>
          <h3 className={cn(
            "font-semibold text-sm",
            isDarkTheme ? "text-gray-200" : "text-gray-800"
          )}>
            {title}
          </h3>
        </div>
        
        {onRefresh && (
          <motion.button
            onClick={onRefresh}
            disabled={isRefreshing}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className={cn(
              "p-1 rounded-full transition-colors",
              isDarkTheme 
                ? "hover:bg-gray-700 text-gray-400 hover:text-gray-200" 
                : "hover:bg-gray-100 text-gray-500 hover:text-gray-700"
            )}
          >
            <RefreshCw className={cn(
              "w-4 h-4",
              isRefreshing && "animate-spin"
            )} />
          </motion.button>
        )}
      </div>

      {/* Status icon and message */}
      <div className="flex items-start gap-3">
        <Icon className={cn("w-5 h-5 mt-0.5 flex-shrink-0", config.color)} />
        <div className="flex-1 min-w-0">
          <p className={cn(
            "text-sm font-medium",
            config.color
          )}>
            {message}
          </p>
          
          {/* Additional info */}
          <div className="mt-2 space-y-1">
            {responseTime && (
              <div className="flex items-center gap-2">
                <Zap className="w-3 h-3 text-gray-400" />
                <span className={cn(
                  "text-xs",
                  isDarkTheme ? "text-gray-400" : "text-gray-500"
                )}>
                  Response: {responseTime}ms
                </span>
              </div>
            )}
            
            {lastChecked && (
              <div className="flex items-center gap-2">
                <Clock className="w-3 h-3 text-gray-400" />
                <span className={cn(
                  "text-xs",
                  isDarkTheme ? "text-gray-400" : "text-gray-500"
                )}>
                  Last checked: {formatLastChecked(lastChecked)}
                </span>
              </div>
            )}
            
            {endpoint && (
              <div className={cn(
                "text-xs font-mono truncate",
                isDarkTheme ? "text-gray-500" : "text-gray-400"
              )}>
                {endpoint}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};