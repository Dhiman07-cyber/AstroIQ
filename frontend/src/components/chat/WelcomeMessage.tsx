import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Satellite, Database, MessageCircle } from 'lucide-react';
import { useTheme } from '../theme/ThemeProvider';
import { cn } from '../../lib/utils';
import { useBackendStatus } from '../../hooks/useBackendStatus';
import { PremiumStatusCard } from '../ui/PremiumStatusCard';

interface WelcomeMessageProps {
  onFillInput?: (message: string) => void;
}

export const WelcomeMessage: React.FC<WelcomeMessageProps> = ({ onFillInput }) => {
  const { theme } = useTheme();
  const isDarkTheme = theme === 'dark';
  const backendStatus = useBackendStatus(5000); // Auto-refresh every 5 seconds

  // Function to handle topic click - fills input instead of sending
  const handleTopicClick = (topic: string) => {
    if (onFillInput) {
      onFillInput(topic);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    }
  };

  return (
    <motion.div 
      className="flex flex-col items-center justify-start w-full px-4 py-3 text-center welcome-message-container"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="max-w-4xl w-full space-y-3">
        {/* Compact Hero Section */}
        <motion.div variants={itemVariants} className="space-y-1.5">
          <div className="relative inline-block">
            <motion.h1 
              className={cn(
                "text-xl md:text-2xl lg:text-3xl font-bold",
                isDarkTheme 
                  ? "bg-gradient-to-r from-purple-600 via-pink-600 to-purple-800 bg-clip-text text-transparent"
                  : "text-slate-800"
              )}
              style={!isDarkTheme ? {
                background: 'linear-gradient(135deg, #1e40af 0%, #3730a3 50%, #581c87 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              } : undefined}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              Welcome to MOSDAC AI Assistant
            </motion.h1>
            <motion.div
              className="absolute -top-1 -right-4"
              animate={{ 
                y: [0, -8, 0],
                rotate: [0, 360],
                scale: [1, 1.15, 1]
              }}
              transition={{ 
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <motion.div
                className="relative"
                animate={{
                  opacity: [0.7, 1, 0.7]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <Sparkles className={cn(
                  "w-4 h-4 md:w-5 md:h-5 drop-shadow-lg",
                  isDarkTheme ? "text-purple-400" : "text-purple-600"
                )} />
                {/* Glow effect */}
                <motion.div
                  className={cn(
                    "absolute inset-0 blur-md opacity-50",
                    isDarkTheme ? "text-purple-400" : "text-purple-500"
                  )}
                  animate={{
                    scale: [1, 1.5, 1],
                    opacity: [0.3, 0.6, 0.3]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  <Sparkles className="w-4 h-4 md:w-5 md:h-5" />
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
          
          <motion.p 
            className={cn(
              "text-xs md:text-sm max-w-xl mx-auto leading-relaxed",
              isDarkTheme ? "text-gray-400" : "text-gray-600"
            )}
            variants={itemVariants}
          >
            Your intelligent guide to satellite data from the{' '}
            <span className="font-medium bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              Meteorological & Oceanographic Satellite Data Archival Centre
            </span>
          </motion.p>
        </motion.div>

        {/* Enhanced System Status */}
        <motion.div variants={itemVariants} className="space-y-2">
          <div className="flex items-center justify-center gap-1.5">
            <Database className="w-4 h-4 text-gray-500" />
            <h2 className={cn(
              "text-sm font-semibold",
              isDarkTheme ? "text-gray-300" : "text-gray-700"
            )}>
              System Status
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <PremiumStatusCard
              title="Frontend Application"
              type="frontend"
              status="online"
              message="Application is running smoothly"
            />
            
            <PremiumStatusCard
              title="Backend API"
              type="backend"
              status={backendStatus.status}
              message={backendStatus.message}
              responseTime={backendStatus.responseTime}
              onRefresh={backendStatus.refresh}
              isRefreshing={backendStatus.status === 'checking'}
              serverType={backendStatus.serverType}
              environment={backendStatus.environment}
              totalRequests={backendStatus.totalRequests}
            />
          </div>
        </motion.div>

        {/* Enhanced Feature Grid with Premium Effects */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-3 compact-grid">
          {/* Try asking about - Enhanced with premium styling */}
          <motion.div 
            className={cn(
              "relative p-3 rounded-lg border transition-all duration-300 group compact-card overflow-hidden shadow-sm",
              isDarkTheme 
                ? "bg-gradient-to-br from-slate-800/40 via-slate-800/30 to-slate-900/40 border-slate-700/40 hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/10" 
                : "bg-gradient-to-br from-white via-blue-50/60 to-indigo-50/80 border-blue-300/60 hover:border-blue-500/80 backdrop-blur-md hover:shadow-lg hover:shadow-blue-500/25 shadow-blue-100/50"
            )}
            whileHover={{ 
              y: -2, 
              scale: 1.01,
              transition: { duration: 0.2, ease: "easeOut" }
            }}
            whileTap={{ scale: 0.99 }}
          >
            {/* Premium background gradient overlay */}
            <div className={cn(
              "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500",
              isDarkTheme 
                ? "bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-indigo-600/5"
                : "bg-gradient-to-br from-blue-500/8 via-indigo-500/8 to-purple-500/8"
            )} />
            
            {/* Animated border glow */}
            <div className={cn(
              "absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500",
              isDarkTheme 
                ? "shadow-[inset_0_1px_0_0_rgba(59,130,246,0.1)]"
                : "shadow-[inset_0_1px_0_0_rgba(59,130,246,0.2)]"
            )} />

            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <motion.div 
                  className={cn(
                    "p-1.5 rounded-lg shadow-sm",
                    isDarkTheme 
                      ? "bg-gradient-to-br from-blue-500/20 to-blue-600/30 shadow-blue-500/20" 
                      : "bg-gradient-to-br from-blue-100 to-blue-200 shadow-blue-200/50"
                  )}
                  whileHover={{ 
                    scale: 1.05, 
                    rotate: 3,
                    transition: { duration: 0.2 }
                  }}
                >
                  <MessageCircle className={cn(
                    "w-4 h-4",
                    isDarkTheme ? "text-blue-300" : "text-blue-700"
                  )} />
                </motion.div>
                <h3 className={cn(
                  "font-semibold text-sm bg-gradient-to-r bg-clip-text text-transparent",
                  isDarkTheme 
                    ? "from-blue-300 to-blue-100" 
                    : "from-blue-700 to-indigo-700"
                )}>
                  Try asking about:
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  "Rainfall data for North East India",
                  "Sea surface temperature trends", 
                  "INSAT-3D satellite capabilities",
                  "Oceansat data products",
                  "Cyclone tracking and prediction",
                  "Monsoon pattern analysis",
                  "Ocean current data",
                  "Weather forecasting models"
                ].map((item, index) => (
                  <motion.div 
                    key={index}
                    className={cn(
                      "flex items-center gap-1.5 text-xs p-1.5 rounded-md transition-all duration-300 cursor-pointer group/item border",
                      isDarkTheme 
                        ? "hover:bg-blue-500/15 hover:text-blue-300 text-gray-400 border-blue-500/20 hover:border-blue-400/40" 
                        : "hover:bg-blue-100/80 hover:text-blue-800 text-gray-600 border-blue-200/50 hover:border-blue-400/60"
                    )}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 + index * 0.1 }}
                    whileHover={{ 
                      scale: 1.02,
                      y: -1,
                      transition: { duration: 0.2 } 
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleTopicClick(item)}
                  >
                    <motion.div 
                      className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 flex-shrink-0 shadow-sm"
                      animate={{ 
                        scale: [1, 1.2, 1],
                        rotate: [0, 180, 360]
                      }}
                      transition={{ 
                        duration: 3 + index * 0.5,
                        repeat: Infinity,
                        delay: index * 0.2
                      }}
                    />
                    <span className={cn(
                      "text-left font-medium transition-colors duration-200 group-hover/item:font-semibold leading-tight text-xs",
                      isDarkTheme ? "group-hover/item:text-blue-200" : "group-hover/item:text-blue-900"
                    )}>
                      {item}
                    </span>
                    <motion.span 
                      className={cn(
                        "ml-auto text-xs opacity-0 group-hover/item:opacity-100 transition-opacity duration-200",
                        isDarkTheme ? "text-blue-400" : "text-blue-600"
                      )}
                      initial={{ x: -5 }}
                      animate={{ x: 0 }}
                    >
                      →
                    </motion.span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Available data sources - Enhanced with premium styling */}
          <motion.div 
            className={cn(
              "relative p-3 rounded-lg border transition-all duration-300 group compact-card overflow-hidden shadow-sm",
              isDarkTheme 
                ? "bg-gradient-to-br from-slate-800/40 via-emerald-900/10 to-slate-900/40 border-slate-700/40 hover:border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/10" 
                : "bg-gradient-to-br from-white via-emerald-50/60 to-green-50/80 border-emerald-300/60 hover:border-emerald-500/80 backdrop-blur-md hover:shadow-lg hover:shadow-emerald-500/25 shadow-emerald-100/50"
            )}
            whileHover={{ 
              y: -2, 
              scale: 1.01,
              transition: { duration: 0.2, ease: "easeOut" }
            }}
            whileTap={{ scale: 0.99 }}
          >
            {/* Premium background gradient overlay */}
            <div className={cn(
              "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500",
              isDarkTheme 
                ? "bg-gradient-to-br from-emerald-600/5 via-green-600/5 to-teal-600/5"
                : "bg-gradient-to-br from-emerald-500/8 via-green-500/8 to-teal-500/8"
            )} />
            
            {/* Animated border glow */}
            <div className={cn(
              "absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500",
              isDarkTheme 
                ? "shadow-[inset_0_1px_0_0_rgba(16,185,129,0.1)]"
                : "shadow-[inset_0_1px_0_0_rgba(16,185,129,0.2)]"
            )} />

            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <motion.div 
                  className={cn(
                    "p-1.5 rounded-lg shadow-sm",
                    isDarkTheme 
                      ? "bg-gradient-to-br from-emerald-500/20 to-emerald-600/30 shadow-emerald-500/20" 
                      : "bg-gradient-to-br from-emerald-100 to-emerald-200 shadow-emerald-200/50"
                  )}
                  whileHover={{ 
                    scale: 1.05, 
                    rotate: -3,
                    transition: { duration: 0.2 }
                  }}
                >
                  <Satellite className={cn(
                    "w-4 h-4",
                    isDarkTheme ? "text-emerald-300" : "text-emerald-700"
                  )} />
                </motion.div>
                <h3 className={cn(
                  "font-semibold text-sm bg-gradient-to-r bg-clip-text text-transparent",
                  isDarkTheme 
                    ? "from-emerald-300 to-emerald-100" 
                    : "from-emerald-700 to-green-700"
                )}>
                  Available data sources:
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-1">
                {[
                  "INSAT Series data",
                  "Oceansat Series data",
                  "RISAT Series data", 
                  "Megha-Tropiques data",
                  "SCATSAT-1 data",
                  "CARTOSAT data",
                  "RESOURCESAT data",
                  "GISAT-1 data"
                ].map((item, index) => (
                  <motion.div 
                    key={index}
                    className={cn(
                      "flex items-center gap-1 text-xs p-1 rounded-md transition-all duration-300 cursor-pointer group/item",
                      isDarkTheme 
                        ? "hover:bg-emerald-500/15 hover:text-emerald-300 text-gray-400" 
                        : "hover:bg-emerald-100/80 hover:text-emerald-800 text-gray-600"
                    )}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + index * 0.05 }}
                    whileHover={{ 
                      x: 2, 
                      scale: 1.01,
                      transition: { duration: 0.2 } 
                    }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleTopicClick(`Tell me about ${item}`)}
                  >
                    <motion.div 
                      className="w-1 h-1 rounded-full bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 flex-shrink-0 shadow-sm"
                      animate={{ 
                        scale: [1, 1.3, 1],
                        rotate: [0, -180, -360]
                      }}
                      transition={{ 
                        duration: 5,
                        repeat: Infinity,
                        delay: index * 0.2
                      }}
                    />
                    <span className={cn(
                      "text-left font-medium transition-colors duration-200 group-hover/item:font-semibold text-xs",
                      isDarkTheme ? "group-hover/item:text-emerald-200" : "group-hover/item:text-emerald-900"
                    )}>
                      {item}
                    </span>
                    <motion.span 
                      className={cn(
                        "ml-auto text-xs opacity-0 group-hover/item:opacity-100 transition-opacity duration-200",
                        isDarkTheme ? "text-emerald-400" : "text-emerald-600"
                      )}
                      initial={{ x: -10 }}
                      animate={{ x: 0 }}
                    >
                      →
                    </motion.span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Premium Call to Action with Enhanced Effects */}
        <motion.div 
          variants={itemVariants}
          className={cn(
            "relative p-4 rounded-lg border transition-all duration-300 group overflow-hidden shadow-sm",
            isDarkTheme 
              ? "bg-gradient-to-br from-slate-800/30 via-purple-900/10 to-slate-900/30 border-slate-700/40 hover:border-purple-500/40 hover:shadow-lg hover:shadow-purple-500/10" 
              : "bg-gradient-to-br from-white via-purple-50/60 to-indigo-50/80 border-purple-300/60 hover:border-purple-500/80 backdrop-blur-md hover:shadow-lg hover:shadow-purple-500/25 shadow-purple-100/50"
          )}
          whileHover={{ 
            y: -2, 
            scale: 1.01,
            transition: { duration: 0.3, ease: "easeOut" }
          }}
        >
          {/* Animated background patterns */}
          <div className={cn(
            "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700",
            isDarkTheme 
              ? "bg-gradient-to-br from-purple-600/8 via-pink-600/5 to-indigo-600/8"
              : "bg-gradient-to-br from-purple-500/10 via-pink-500/8 to-indigo-500/10"
          )} />
          
          {/* Floating particles effect */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className={cn(
                  "absolute w-1 h-1 rounded-full opacity-20",
                  isDarkTheme ? "bg-purple-400" : "bg-purple-500"
                )}
                style={{
                  left: `${20 + i * 15}%`,
                  top: `${30 + (i % 2) * 40}%`,
                }}
                animate={{
                  y: [-10, 10, -10],
                  x: [-5, 5, -5],
                  opacity: [0.2, 0.6, 0.2],
                }}
                transition={{
                  duration: 3 + i * 0.5,
                  repeat: Infinity,
                  delay: i * 0.3,
                }}
              />
            ))}
          </div>

          <div className="relative z-10">
            <motion.div 
              className="flex items-center justify-center gap-2 mb-3"
              animate={{ 
                scale: [1, 1.01, 1],
              }}
              transition={{ 
                duration: 4,
                repeat: Infinity,
                repeatType: "reverse"
              }}
            >
              <motion.span 
                className="text-lg"
                animate={{ 
                  rotate: [0, 10, -10, 0],
                  scale: [1, 1.05, 1]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
              >
                🚀
              </motion.span>
              <p className={cn(
                "text-sm font-semibold bg-gradient-to-r bg-clip-text text-transparent",
                isDarkTheme 
                  ? "from-purple-300 via-pink-300 to-indigo-300" 
                  : "from-purple-700 via-pink-600 to-indigo-700"
              )}>
                Start a conversation by typing your query below
              </p>
            </motion.div>
            
            {/* Enhanced sign in prompt */}
            <motion.div 
              className={cn(
                "mt-2 pt-2 border-t border-dashed relative",
                isDarkTheme ? "border-purple-500/20" : "border-purple-400/30"
              )}
              variants={itemVariants}
            >
              {/* Glowing line effect */}
              <div className={cn(
                "absolute top-0 left-1/2 transform -translate-x-1/2 w-12 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500",
                isDarkTheme 
                  ? "bg-gradient-to-r from-transparent via-purple-400 to-transparent shadow-purple-400/50 shadow-sm"
                  : "bg-gradient-to-r from-transparent via-purple-500 to-transparent shadow-purple-500/50 shadow-sm"
              )} />
              
              <motion.div 
                className="flex items-center justify-center gap-1.5"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              >
                <motion.span 
                  className="text-sm"
                  animate={{ 
                    rotate: [0, 15, -15, 0]
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    repeatType: "reverse"
                  }}
                >
                  💡
                </motion.span>
                <p className={cn(
                  "text-xs text-center font-medium",
                  isDarkTheme 
                    ? "text-purple-300/80" 
                    : "text-purple-700/80"
                )}>
                  Sign in to save your chat history and access it across devices
                </p>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};