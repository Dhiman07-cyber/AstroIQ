import React from 'react';
import { motion } from 'framer-motion';
import { 
  Globe, 
  Server, 
  Activity, 
  Wifi, 
  MemoryStick,
  Zap,
  Database,
  CheckCircle,
  RefreshCw,
  WifiOff,
  Layers,
  Gauge,
  Chrome,
  Signal,
  TrendingUp
} from 'lucide-react';
import { useTheme } from '../theme/ThemeProvider';
import { cn } from '../../lib/utils';
import { useFrontendStatus } from '../../hooks/useFrontendStatus';

interface PremiumStatusCardProps {
  title: string;
  type: 'frontend' | 'backend';
  status?: 'online' | 'connected' | 'checking' | 'offline' | 'disconnected' | 'error' | 'timeout' | 'unreachable';
  message?: string;
  responseTime?: number | null;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  serverType?: 'Local' | 'Remote' | 'Unknown';
  environment?: string;
  totalRequests?: number;
}

// Simple Metric Display Component for 2x2 Grid
const MetricDisplay: React.FC<{
  icon: React.ElementType;
  label: string;
  value: string | number;
  color: string;
  isDarkTheme: boolean;
}> = ({ icon: Icon, label, value, color, isDarkTheme }) => {
  return (
    <div className={cn(
      "flex flex-col items-center justify-center p-2.5 rounded-lg transition-all duration-200 text-center",
      isDarkTheme 
        ? "bg-slate-800/40 hover:bg-slate-800/60" 
        : "bg-white/60 hover:bg-white/90 border border-slate-200/50"
    )}>
      <Icon className={cn("w-4 h-4 mb-1.5", color)} />
      <span className={cn("text-[10px] font-medium mb-0.5", isDarkTheme ? "text-slate-400" : "text-slate-600")}>
        {label}
      </span>
      <span className={cn("text-sm font-bold font-mono", color)}>
        {value}
      </span>
    </div>
  );
};

export const PremiumStatusCard: React.FC<PremiumStatusCardProps> = ({
  title,
  type,
  status = 'checking',
  message,
  responseTime,
  onRefresh,
  isRefreshing = false,
  serverType = 'Unknown',
  environment = 'Unknown',
  totalRequests = 0
}) => {
  const { theme } = useTheme();
  const isDarkTheme = theme === 'dark';
  const frontendStatus = useFrontendStatus();

  const isOnline = status === 'online' || status === 'connected';
  const isChecking = status === 'checking';
  const isOffline = !isOnline && !isChecking;
  
  const statusColor = isOnline 
    ? (isDarkTheme ? 'text-emerald-400' : 'text-emerald-600')
    : isChecking
    ? (isDarkTheme ? 'text-blue-400' : 'text-blue-600')
    : (isDarkTheme ? 'text-red-400' : 'text-red-600');

  const StatusIcon = isOnline ? CheckCircle : isChecking ? RefreshCw : WifiOff;
  
  const statusText = isOnline ? 'Online' : isChecking ? 'Checking...' : 'Offline';
  
  // Get custom message for backend unreachable state
  const getDisplayMessage = () => {
    if (type === 'backend' && (status === 'unreachable' || status === 'timeout' || status === 'disconnected' || status === 'error')) {
      return 'Backend server is unreachable. Kindly try refreshing after sometime';
    }
    return message;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "relative p-3 rounded-lg border transition-all duration-300",
        isDarkTheme
          ? "bg-gradient-to-br from-slate-800/80 via-slate-850/70 to-slate-900/80 border-slate-700/50"
          : type === 'frontend'
          ? "bg-gradient-to-br from-blue-50/80 via-white to-indigo-50/80 border-blue-200/60 shadow-blue-100/50"
          : "bg-gradient-to-br from-emerald-50/80 via-white to-green-50/80 border-emerald-200/60 shadow-emerald-100/50",
        "hover:shadow-lg"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          {/* Icon */}
          <div className={cn(
            "p-1.5 rounded-lg",
            isDarkTheme
              ? "bg-slate-700/50"
              : type === 'frontend'
              ? "bg-blue-100/80"
              : "bg-emerald-100/80"
          )}>
            {type === 'frontend' ? (
              <Globe className={cn("w-4 h-4", isDarkTheme ? "text-blue-400" : "text-blue-600")} />
            ) : (
              <Server className={cn("w-4 h-4", isDarkTheme ? "text-emerald-400" : "text-emerald-600")} />
            )}
          </div>
          
          {/* Title */}
          <div>
            <h3 className={cn(
              "text-sm font-bold",
              isDarkTheme ? "text-slate-200" : "text-slate-800"
            )}>
              {title}
            </h3>
            <div className="flex items-center gap-1.5 mt-0.5">
              <StatusIcon className={cn("w-3 h-3", statusColor, isChecking && "animate-spin")} />
              <span className={cn("text-[10px] font-medium", statusColor)}>
                {statusText}
              </span>
            </div>
          </div>
        </div>

        {/* Refresh Button */}
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className={cn(
              "p-1.5 rounded-lg transition-all duration-200",
              isDarkTheme
                ? "hover:bg-slate-700/50 text-slate-400 hover:text-slate-200"
                : "hover:bg-slate-100 text-slate-600 hover:text-slate-900",
              isRefreshing && "animate-spin"
            )}
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Message - Enhanced with Premium Gradients */}
      {getDisplayMessage() && (
        <div className={cn(
          "mb-2.5 p-2.5 rounded-lg text-[10px] font-medium relative overflow-hidden backdrop-blur-sm",
          isDarkTheme
            ? type === 'frontend'
              ? "bg-gradient-to-r from-blue-900/20 via-indigo-900/20 to-blue-900/20 text-blue-200 border border-blue-700/30 shadow-blue-900/20"
              : "bg-gradient-to-r from-emerald-900/20 via-green-900/20 to-emerald-900/20 text-emerald-200 border border-emerald-700/30 shadow-emerald-900/20"
            : type === 'frontend'
            ? "bg-gradient-to-r from-blue-50 via-indigo-50 to-blue-50 text-blue-700 border border-blue-200/60 shadow-sm shadow-blue-100/50"
            : "bg-gradient-to-r from-emerald-50 via-green-50 to-emerald-50 text-emerald-700 border border-emerald-200/60 shadow-sm shadow-emerald-100/50"
        )}>
          {/* Subtle shine effect */}
          <div className={cn(
            "absolute inset-0 opacity-30",
            isDarkTheme 
              ? "bg-gradient-to-r from-transparent via-white/5 to-transparent"
              : "bg-gradient-to-r from-transparent via-white/40 to-transparent"
          )} />
          <span className="relative z-10">{getDisplayMessage()}</span>
        </div>
      )}

      {/* Metrics - 2x2 Grid */}
      <div className="grid grid-cols-2 gap-1.5">
        {type === 'frontend' ? (
          <>
            <MetricDisplay
              icon={MemoryStick}
              label="Memory"
              value={frontendStatus.memoryUsage > 0 ? `${frontendStatus.memoryUsage}MB` : 'N/A'}
              color={isDarkTheme ? "text-blue-400" : "text-blue-600"}
              isDarkTheme={isDarkTheme}
            />
            <MetricDisplay
              icon={Activity}
              label="CPU Usage"
              value={`${frontendStatus.cpuUsage}%`}
              color={isDarkTheme ? "text-blue-400" : "text-blue-600"}
              isDarkTheme={isDarkTheme}
            />
            <MetricDisplay
              icon={Wifi}
              label="Network"
              value={frontendStatus.networkSpeed !== 'unknown' ? frontendStatus.networkSpeed : 'N/A'}
              color={isDarkTheme ? "text-blue-400" : "text-blue-600"}
              isDarkTheme={isDarkTheme}
            />
            <MetricDisplay
              icon={Chrome}
              label="Browser"
              value={frontendStatus.browserInfo}
              color={isDarkTheme ? "text-blue-400" : "text-blue-600"}
              isDarkTheme={isDarkTheme}
            />
          </>
        ) : (
          <>
            <MetricDisplay
              icon={Zap}
              label="Latency"
              value={responseTime ? `${responseTime}ms` : 'N/A'}
              color={isDarkTheme ? "text-emerald-400" : "text-emerald-600"}
              isDarkTheme={isDarkTheme}
            />
            <MetricDisplay
              icon={Signal}
              label="API Status"
              value={isOnline ? 'Available' : 'Unavailable'}
              color={isDarkTheme ? "text-emerald-400" : "text-emerald-600"}
              isDarkTheme={isDarkTheme}
            />
            <MetricDisplay
              icon={Layers}
              label="Environment"
              value={environment}
              color={isDarkTheme ? "text-emerald-400" : "text-emerald-600"}
              isDarkTheme={isDarkTheme}
            />
            <MetricDisplay
              icon={TrendingUp}
              label="Requests"
              value={totalRequests}
              color={isDarkTheme ? "text-emerald-400" : "text-emerald-600"}
              isDarkTheme={isDarkTheme}
            />
          </>
        )}
      </div>
    </motion.div>
  );
};
