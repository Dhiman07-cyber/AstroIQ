import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Clock, 
  Wifi, 
  WifiOff,
  RefreshCw,
  Zap,
  Globe,
  Server,
  Activity,
  TrendingUp,
  Eye,
  MemoryStick
} from 'lucide-react';
import { useTheme } from '../theme/ThemeProvider';
import { cn } from '../../lib/utils';
import { BackendStatus } from '../../hooks/useBackendStatus';
import { useFrontendStatus } from '../../hooks/useFrontendStatus';

interface BackendMetrics {
  cpu_usage?: number;
  memory_usage?: number;
  memory_available?: number;
  disk_usage?: number;
  uptime_percentage?: number;
  request_count?: number;
  response_time_avg?: number;
  active_connections?: number;
  error_rate?: number;
  throughput?: number;
  cache_hit_rate?: number;
}

interface EnhancedStatusCardProps {
  title: string;
  type: 'frontend' | 'backend';
  status?: BackendStatus | 'online';
  message?: string;
  lastChecked?: Date | null;
  responseTime?: number | null;
  endpoint?: string;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  metrics?: BackendMetrics;
  environment?: string;
  localServerStatus?: 'checking' | 'connected' | 'offline';
  remoteServerStatus?: 'checking' | 'connected' | 'offline';
  requestCount?: number;
  connectionCount?: number;
  uptime?: string;
}

// Animated Metric Value Component with smooth transitions
const AnimatedValue: React.FC<{ value: string | number; className?: string }> = ({ value, className }) => {
  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={value}
        initial={{ opacity: 0, y: -10, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.8 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className={className}
      >
        {value}
      </motion.span>
    </AnimatePresence>
  );
};

// Premium Metric Card Component
interface MetricCardProps {
  icon: React.ElementType;
  label: string;
  value: string | number;
  color: string;
  isDarkTheme: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({ icon: Icon, label, value, color, isDarkTheme }) => {
  return (
    <motion.div 
      className={cn(
        "relative p-2 rounded-lg transition-all duration-300 cursor-pointer shadow-sm overflow-hidden group",
        isDarkTheme 
          ? "bg-gradient-to-br from-slate-800/50 via-slate-800/40 to-slate-900/50 hover:from-slate-800/70 hover:via-slate-800/60 hover:to-slate-900/70 border border-slate-700/50 hover:border-slate-600/70" 
          : "bg-gradient-to-br from-white via-slate-50/90 to-gray-50 hover:from-white hover:via-blue-50/40 hover:to-indigo-50/30 border border-slate-300/70 hover:border-blue-400/60 shadow-slate-200/60"
      )}
      whileHover={{ scale: 1.03, y: -2 }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Shimmer effect on hover */}
      <motion.div
        className={cn(
          "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500",
          isDarkTheme 
            ? "bg-gradient-to-r from-transparent via-slate-700/10 to-transparent"
            : "bg-gradient-to-r from-transparent via-blue-100/30 to-transparent"
        )}
        animate={{
          x: ['-100%', '100%']
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          repeatDelay: 2
        }}
      />
      
      {/* Glow effect */}
      <div className={cn(
        "absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm",
        isDarkTheme ? "bg-gradient-to-br from-emerald-500/5 to-blue-500/5" : "bg-gradient-to-br from-blue-500/5 to-indigo-500/5"
      )} />

      <div className="relative z-10">
        <div className="flex items-center gap-1.5 mb-1">
          <motion.div
            whileHover={{ rotate: [0, -10, 10, -10, 0], scale: 1.1 }}
            transition={{ duration: 0.5 }}
          >
            <Icon className={cn("w-3.5 h-3.5", color)} />
          </motion.div>
          <span className={cn("font-semibold text-[10px]", isDarkTheme ? "text-slate-300" : "text-slate-700")}>
            {label}
          </span>
        </div>
        <AnimatedValue 
          value={value} 
          className={cn("font-mono text-sm font-bold block", color)}
        />
      </div>
    </motion.div>
  );
};

const getStatusConfig = (status: BackendStatus | 'online', isDarkTheme: boolean, type: 'frontend' | 'backend') => {
  const baseConfig = {
    connected: {
      icon: CheckCircle,
      color: isDarkTheme ? 'text-emerald-300' : 'text-emerald-700',
      dotColor: 'bg-emerald-500',
      pulseColor: 'bg-emerald-400',
      label: 'Connected',
      gradientFrom: isDarkTheme ? 'from-emerald-500/20' : 'from-emerald-100',
      gradientTo: isDarkTheme ? 'to-emerald-600/30' : 'to-emerald-200',
      shadowColor: isDarkTheme ? 'shadow-emerald-500/20' : 'shadow-emerald-200/50',
      borderHover: isDarkTheme ? 'hover:border-emerald-500/40' : 'hover:border-emerald-400/60',
      bgHover: isDarkTheme ? 'hover:shadow-emerald-500/15' : 'hover:shadow-emerald-500/20'
    },
    checking: {
      icon: RefreshCw,
      color: isDarkTheme ? 'text-blue-300' : 'text-blue-700',
      dotColor: 'bg-blue-500',
      pulseColor: 'bg-blue-400',
      label: 'Checking...',
      gradientFrom: isDarkTheme ? 'from-blue-500/20' : 'from-blue-100',
      gradientTo: isDarkTheme ? 'to-blue-600/30' : 'to-blue-200',
      shadowColor: isDarkTheme ? 'shadow-blue-500/20' : 'shadow-blue-200/50',
      borderHover: isDarkTheme ? 'hover:border-blue-500/40' : 'hover:border-blue-400/60',
      bgHover: isDarkTheme ? 'hover:shadow-blue-500/15' : 'hover:shadow-blue-500/20'
    },
    timeout: {
      icon: Clock,
      color: isDarkTheme ? 'text-amber-300' : 'text-amber-700',
      dotColor: 'bg-amber-500',
      pulseColor: 'bg-amber-400',
      label: 'Timeout',
      gradientFrom: isDarkTheme ? 'from-amber-500/20' : 'from-amber-100',
      gradientTo: isDarkTheme ? 'to-amber-600/30' : 'to-amber-200',
      shadowColor: isDarkTheme ? 'shadow-amber-500/20' : 'shadow-amber-200/50',
      borderHover: isDarkTheme ? 'hover:border-amber-500/40' : 'hover:border-amber-400/60',
      bgHover: isDarkTheme ? 'hover:shadow-amber-500/15' : 'hover:shadow-amber-500/20'
    },
    unreachable: {
      icon: WifiOff,
      color: isDarkTheme ? 'text-red-300' : 'text-red-700',
      dotColor: 'bg-red-500',
      pulseColor: 'bg-red-400',
      label: 'Unreachable',
      gradientFrom: isDarkTheme ? 'from-red-500/20' : 'from-red-100',
      gradientTo: isDarkTheme ? 'to-red-600/30' : 'to-red-200',
      shadowColor: isDarkTheme ? 'shadow-red-500/20' : 'shadow-red-200/50',
      borderHover: isDarkTheme ? 'hover:border-red-500/40' : 'hover:border-red-400/60',
      bgHover: isDarkTheme ? 'hover:shadow-red-500/15' : 'hover:shadow-red-500/20'
    },
    error: {
      icon: XCircle,
      color: isDarkTheme ? 'text-red-300' : 'text-red-700',
      dotColor: 'bg-red-500',
      pulseColor: 'bg-red-400',
      label: 'Disconnected',
      gradientFrom: isDarkTheme ? 'from-red-500/20' : 'from-red-100',
      gradientTo: isDarkTheme ? 'to-red-600/30' : 'to-red-200',
      shadowColor: isDarkTheme ? 'shadow-red-500/20' : 'shadow-red-200/50',
      borderHover: isDarkTheme ? 'hover:border-red-500/40' : 'hover:border-red-400/60',
      bgHover: isDarkTheme ? 'hover:shadow-red-500/15' : 'hover:shadow-red-500/20'
    }
  };

  // Get the appropriate config
  let config = baseConfig.error; // default to error state
  if (status === 'connected' || status === 'online') config = baseConfig.connected;
  else if (status === 'checking') config = baseConfig.checking;
  else if (status === 'timeout') config = baseConfig.timeout;
  else if (status === 'unreachable') config = baseConfig.unreachable;
  else if (status === 'error' || status === 'disconnected') config = baseConfig.error;

  // Add base styling
  return {
    ...config,
    bgColor: isDarkTheme 
      ? 'bg-gradient-to-br from-slate-800/40 via-slate-800/30 to-slate-900/40' 
      : 'bg-gradient-to-br from-white via-slate-50/80 to-gray-50/90',
    borderColor: isDarkTheme ? 'border-slate-700/40' : 'border-slate-300/70',
    typeGradient: type === 'frontend' 
      ? (isDarkTheme ? 'from-blue-600/5 via-indigo-600/5 to-purple-600/5' : 'from-blue-500/8 via-indigo-500/8 to-purple-500/8')
      : (isDarkTheme ? 'from-emerald-600/5 via-green-600/5 to-teal-600/5' : 'from-emerald-500/8 via-green-500/8 to-teal-500/8')
  };
};

export const EnhancedStatusCard: React.FC<EnhancedStatusCardProps> = ({
  title,
  type,
  status = type === 'frontend' ? 'online' : 'checking',
  message,
  lastChecked,
  responseTime,
  endpoint,
  onRefresh,
  isRefreshing = false,
  metrics,
  environment,
  localServerStatus = 'offline',
  remoteServerStatus = 'offline',
  requestCount = 0,
  connectionCount = 0,
  uptime = '0s'
}) => {
  const { theme } = useTheme();
  const isDarkTheme = theme === 'dark';
  const config = getStatusConfig(status, isDarkTheme, type);
  const Icon = config.icon;
  
  const frontendStatus = useFrontendStatus();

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

  const getPerformanceLevel = (responseTime: number | null | undefined) => {
    if (!responseTime) return null;
    if (responseTime < 200) return { level: 'Excellent', color: 'text-green-500' };
    if (responseTime < 500) return { level: 'Good', color: 'text-yellow-500' };
    if (responseTime < 1000) return { level: 'Fair', color: 'text-orange-500' };
    return { level: 'Poor', color: 'text-red-500' };
  };

  const performance = getPerformanceLevel(responseTime);

  // Determine which servers are running based on endpoint and status
  const isLocalRunning = status === 'connected' && endpoint?.includes('localhost');
  const isRemoteRunning = status === 'connected' && endpoint?.includes('hf.space');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        duration: 0.6, 
        ease: [0.25, 0.46, 0.45, 0.94],
        type: "spring",
        stiffness: 300,
        damping: 20
      }}
      className={cn(
        "relative p-4 rounded-xl border transition-all duration-500 group overflow-hidden enhanced-status-card shadow-lg",
        isDarkTheme
          ? "bg-gradient-to-br from-slate-800/60 via-slate-800/50 to-slate-900/60 backdrop-blur-xl border-slate-700/60 hover:border-slate-600/80 shadow-slate-900/50"
          : type === 'frontend'
          ? "bg-gradient-to-br from-blue-50/90 via-white/95 to-indigo-50/90 backdrop-blur-xl border-blue-200/70 hover:border-blue-400/80 shadow-blue-200/40"
          : "bg-gradient-to-br from-emerald-50/90 via-white/95 to-green-50/90 backdrop-blur-xl border-emerald-200/70 hover:border-emerald-400/80 shadow-emerald-200/40",
        "hover:shadow-2xl",
        isDarkTheme 
          ? "hover:shadow-emerald-500/10" 
          : type === 'frontend' 
          ? "hover:shadow-blue-500/25" 
          : "hover:shadow-emerald-500/25"
      )}
      whileHover={{ 
        y: -4, 
        scale: 1.01,
        transition: { duration: 0.3, ease: "easeOut" }
      }}
    >
      {/* Premium background gradient overlay */}
      <div className={cn(
        "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500",
        `bg-gradient-to-br ${config.typeGradient}`
      )} />
      
      {/* Animated border glow */}
      <div className={cn(
        "absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500",
        isDarkTheme 
          ? "shadow-[inset_0_1px_0_0_rgba(148,163,184,0.1)]"
          : "shadow-[inset_0_1px_0_0_rgba(148,163,184,0.2)]"
      )} />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            {/* Enhanced status indicator with glow */}
            <motion.div 
              className={cn("w-3 h-3 rounded-full shadow-lg", config.dotColor)}
              animate={status === 'checking' ? { 
                scale: [1, 1.2, 1],
                rotate: [0, 180, 360]
              } : {}}
              transition={{ 
                duration: status === 'checking' ? 1.5 : 0, 
                repeat: status === 'checking' ? Infinity : 0 
              }}
            />
            {(status === 'connected' || status === 'online' || status === 'checking') && (
              <>
                <motion.div 
                  className={cn(
                    "absolute inset-0 w-3 h-3 rounded-full",
                    config.pulseColor,
                    "opacity-60"
                  )}
                  animate={{ 
                    scale: [1, 1.8, 1],
                    opacity: [0.6, 0, 0.6]
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
                {/* Additional glow layer */}
                <motion.div 
                  className={cn(
                    "absolute inset-0 w-3 h-3 rounded-full blur-sm",
                    config.dotColor,
                    "opacity-40"
                  )}
                  animate={{ 
                    scale: [1, 1.4, 1],
                    opacity: [0.4, 0.1, 0.4]
                  }}
                  transition={{ 
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              </>
            )}
          </div>
          <div>
            <h3 className={cn(
              "font-bold text-base flex items-center gap-2 bg-gradient-to-r bg-clip-text text-transparent",
              isDarkTheme 
                ? "from-slate-200 via-slate-100 to-slate-200" 
                : "from-slate-900 via-slate-800 to-slate-900"
            )}>
              <motion.div
                whileHover={{ 
                  scale: 1.1, 
                  rotate: type === 'frontend' ? 5 : -5,
                  transition: { duration: 0.3, type: "spring", stiffness: 300 }
                }}
                className={cn(
                  "p-1.5 rounded-lg shadow-md relative overflow-hidden",
                  `bg-gradient-to-br ${config.gradientFrom} ${config.gradientTo}`,
                  config.shadowColor
                )}
              >
                {/* Icon glow effect */}
                <div className={cn(
                  "absolute inset-0 rounded-lg opacity-50 blur-md",
                  `bg-gradient-to-br ${config.gradientFrom} ${config.gradientTo}`
                )} />
                {type === 'frontend' ? 
                  <Globe className={cn("w-4 h-4 relative z-10", config.color)} /> : 
                  <Server className={cn("w-4 h-4 relative z-10", config.color)} />
                }
              </motion.div>
              {title}
            </h3>
            <motion.p 
              className={cn("text-xs font-semibold", config.color)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              {config.label}
            </motion.p>
          </div>
        </div>
        
        {onRefresh && (
          <motion.button
            onClick={onRefresh}
            disabled={isRefreshing}
            whileHover={{ scale: 1.15, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            className={cn(
              "p-2 rounded-lg transition-all duration-300 shadow-md",
              isDarkTheme 
                ? "hover:bg-slate-700/60 text-slate-400 hover:text-emerald-300 bg-slate-800/40 hover:shadow-emerald-500/20" 
                : "hover:bg-white text-slate-500 hover:text-blue-600 bg-white/60 hover:shadow-blue-500/30"
            )}
          >
            <RefreshCw className={cn(
              "w-4 h-4",
              isRefreshing && "animate-spin"
            )} />
          </motion.button>
        )}
      </div>

      {/* Status Message */}
      <div className="relative z-10 mb-3">
        <motion.div 
          className={cn(
            "flex items-start gap-2 p-2.5 rounded-lg transition-all duration-300 shadow-sm",
            isDarkTheme 
              ? "bg-gradient-to-r from-slate-800/40 to-slate-800/30 hover:from-slate-800/60 hover:to-slate-800/50 border border-slate-700/40" 
              : "bg-gradient-to-r from-white/80 to-slate-50/70 hover:from-white hover:to-white border border-slate-300/60 hover:border-slate-400/80 shadow-slate-200/50"
          )}
          whileHover={{ scale: 1.01, x: 2 }}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <motion.div
            animate={status === 'checking' ? { rotate: 360 } : {}}
            transition={{ duration: 2, repeat: status === 'checking' ? Infinity : 0, ease: "linear" }}
          >
            <Icon className={cn("w-4 h-4 flex-shrink-0", config.color)} />
          </motion.div>
          <p className={cn("text-xs font-medium", config.color)}>
            {message || config.label}
          </p>
        </motion.div>
      </div>

      {/* Analytics Grid */}
      <div className="relative z-10">
        {/* Frontend Analytics - Premium Compact Metrics */}
        {type === 'frontend' && (
          <div className="grid grid-cols-2 gap-2">
            <MetricCard 
              icon={MemoryStick}
              label="Memory"
              value={frontendStatus.memoryUsage > 0 ? `${frontendStatus.memoryUsage}MB` : 'N/A'}
              color={config.color}
              isDarkTheme={isDarkTheme}
            />
            <MetricCard 
              icon={Activity}
              label="CPU"
              value={`${frontendStatus.cpuUsage}%`}
              color={config.color}
              isDarkTheme={isDarkTheme}
            />
            <MetricCard 
              icon={Clock}
              label="Session"
              value={frontendStatus.sessionDuration}
              color={config.color}
              isDarkTheme={isDarkTheme}
            />
            <MetricCard 
              icon={Wifi}
              label="Speed"
              value={frontendStatus.networkSpeed !== 'unknown' ? frontendStatus.networkSpeed : 'N/A'}
              color={config.color}
              isDarkTheme={isDarkTheme}
            />
          </div>
        )}

        {/* Backend Analytics - Compact & Dynamic Metrics */}
        {type === 'backend' && status === 'connected' && (
          <div className="space-y-1.5">
            {/* Server Info Banner */}
            <motion.div 
              className={cn(
                "relative p-2 rounded-lg transition-all duration-300 shadow-sm overflow-hidden group",
                isDarkTheme 
                  ? "bg-gradient-to-r from-slate-800/50 via-slate-800/40 to-slate-800/50 hover:from-slate-800/70 hover:via-slate-800/60 hover:to-slate-800/70 border border-slate-700/50 hover:border-emerald-500/30" 
                  : "bg-gradient-to-r from-white/90 via-blue-50/30 to-white/90 hover:from-white hover:via-blue-50/50 hover:to-white border border-slate-300/70 hover:border-emerald-400/60 shadow-slate-200/60"
              )}
              whileHover={{ scale: 1.01, y: -1 }}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              {/* Subtle shimmer effect */}
              <motion.div
                className={cn(
                  "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500",
                  isDarkTheme 
                    ? "bg-gradient-to-r from-transparent via-emerald-500/5 to-transparent"
                    : "bg-gradient-to-r from-transparent via-emerald-400/10 to-transparent"
                )}
                animate={{
                  x: ['-100%', '100%']
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  repeatDelay: 3
                }}
              />

              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <motion.div
                    animate={{ 
                      scale: [1, 1.1, 1],
                    }}
                    transition={{ 
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    <CheckCircle className={cn("w-3.5 h-3.5", config.color)} />
                  </motion.div>
                  <div>
                    <h4 className={cn("font-semibold text-[11px]", config.color)}>
                      {isLocalRunning ? 'Local Server' : isRemoteRunning ? 'Remote Server' : 'Server'}
                    </h4>
                    {environment && (
                      <p className={cn("text-[9px] font-medium", isDarkTheme ? "text-slate-400" : "text-slate-600")}>
                        {environment}
                      </p>
                    )}
                  </div>
                </div>
                {responseTime && (
                  <motion.div 
                    className={cn(
                      "flex items-center gap-1 px-2 py-1 rounded-md",
                      isDarkTheme ? "bg-slate-900/40" : "bg-white/60"
                    )}
                    whileHover={{ scale: 1.05 }}
                  >
                    <Zap className={cn("w-3 h-3", config.color)} />
                    <AnimatedValue 
                      value={`${responseTime}ms`}
                      className={cn("font-mono text-[10px] font-bold", config.color)}
                    />
                  </motion.div>
                )}
              </div>
            </motion.div>

            {/* Dynamic Metrics Grid */}
            <div className="grid grid-cols-2 gap-2">
              <MetricCard 
                icon={Zap}
                label="Avg Response"
                value={responseTime ? `${responseTime}ms` : 'N/A'}
                color={config.color}
                isDarkTheme={isDarkTheme}
              />
              <MetricCard 
                icon={TrendingUp}
                label="Requests"
                value={requestCount}
                color={config.color}
                isDarkTheme={isDarkTheme}
              />
              <MetricCard 
                icon={Wifi}
                label="Connections"
                value={connectionCount}
                color={config.color}
                isDarkTheme={isDarkTheme}
              />
              <MetricCard 
                icon={Clock}
                label="Uptime"
                value={uptime}
                color={config.color}
                isDarkTheme={isDarkTheme}
              />
            </div>
          </div>
        )}

        {/* Backend Analytics - When Disconnected */}
        {type === 'backend' && status !== 'connected' && (
          <motion.div 
            className={cn(
              "p-2 rounded-md transition-all duration-300 shadow-sm",
              isDarkTheme 
                ? "bg-slate-800/40 hover:bg-slate-800/60 border border-slate-700/40" 
                : "bg-white/90 hover:bg-white border border-slate-300/70 hover:border-slate-400/90 shadow-slate-200/60"
            )}
          >
            <div className="flex items-center gap-2 mb-2">
              <motion.div
                animate={{ 
                  scale: [1, 1.05, 1],
                  rotate: status === 'checking' ? [0, 360] : [0]
                }}
                transition={{ 
                  duration: status === 'checking' ? 2 : 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <Icon className={cn("w-4 h-4", config.color)} />
              </motion.div>
              <div>
                <h4 className={cn("font-medium text-xs", config.color)}>
                  Backend Servers Status
                </h4>
                <p className={cn("text-xs", isDarkTheme ? "text-slate-400" : "text-slate-600")}>
                  {status === 'checking' && 'Connecting to servers...'}
                  {status === 'unreachable' && 'Local Server is not running'}
                  {status === 'disconnected' && 'Local Server is not running'}
                  {status === 'timeout' && 'Connection timed out'}
                  {status === 'error' && 'Server error occurred'}
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <div className={cn(
                "p-2 rounded-md border",
                isDarkTheme ? "bg-slate-700/30 border-slate-600/30" : "bg-slate-100/50 border-slate-200/50"
              )}>
                <div className="flex items-center gap-1.5 mb-1">
                  <Server className={cn("w-3 h-3", isDarkTheme ? "text-slate-400" : "text-slate-600")} />
                  <span className={cn("text-xs font-medium", isDarkTheme ? "text-slate-400" : "text-slate-600")}>
                    Local
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className={cn("w-1.5 h-1.5 rounded-full", 
                    localServerStatus === 'checking' ? "bg-blue-500 animate-pulse" : 
                    localServerStatus === 'connected' ? "bg-green-500" : "bg-red-500"
                  )} />
                  <span className={cn("text-xs font-mono",
                    localServerStatus === 'checking' 
                      ? (isDarkTheme ? "text-blue-400" : "text-blue-600")
                      : localServerStatus === 'connected'
                      ? (isDarkTheme ? "text-green-400" : "text-green-600")
                      : (isDarkTheme ? "text-red-400" : "text-red-600")
                  )}>
                    {localServerStatus === 'checking' ? 'Checking...' : 
                     localServerStatus === 'connected' ? 'Online' : 'Offline'}
                  </span>
                </div>
                <p className={cn("text-xs mt-0.5", isDarkTheme ? "text-slate-500" : "text-slate-500")}>
                  :8000
                </p>
              </div>
              
              <div className={cn(
                "p-2 rounded-md border",
                isDarkTheme ? "bg-slate-700/30 border-slate-600/30" : "bg-slate-100/50 border-slate-200/50"
              )}>
                <div className="flex items-center gap-1.5 mb-1">
                  <Globe className={cn("w-3 h-3", isDarkTheme ? "text-slate-400" : "text-slate-600")} />
                  <span className={cn("text-xs font-medium", isDarkTheme ? "text-slate-400" : "text-slate-600")}>
                    Remote
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className={cn("w-1.5 h-1.5 rounded-full", 
                    remoteServerStatus === 'checking' ? "bg-blue-500 animate-pulse" : 
                    remoteServerStatus === 'connected' ? "bg-green-500" : "bg-red-500"
                  )} />
                  <span className={cn("text-xs font-mono",
                    remoteServerStatus === 'checking' 
                      ? (isDarkTheme ? "text-blue-400" : "text-blue-600")
                      : remoteServerStatus === 'connected'
                      ? (isDarkTheme ? "text-green-400" : "text-green-600")
                      : (isDarkTheme ? "text-red-400" : "text-red-600")
                  )}>
                    {remoteServerStatus === 'checking' ? 'Checking...' : 
                     remoteServerStatus === 'connected' ? 'Online' : 'Offline'}
                  </span>
                </div>
                <p className={cn("text-xs mt-0.5", isDarkTheme ? "text-slate-500" : "text-slate-500")}>
                  Hugging Face
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </div>

    </motion.div>
  );
};