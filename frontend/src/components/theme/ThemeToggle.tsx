import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { Button } from '../ui/Button';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';
import { useState } from 'react';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const isDark = theme === 'dark';
  const [showTooltip, setShowTooltip] = useState(false);

  const nextTheme = isDark ? 'light' : 'dark';
  const tooltipText = `Switch to ${nextTheme} mode`;

  return (
    <div 
      className="relative"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme(nextTheme)}
        className={cn(
          "relative overflow-hidden transition-all",
          isDark 
            ? "hover:bg-primary/20" 
            : "hover:bg-blue-100"
        )}
      >
      <div className="relative h-5 w-5">
        <motion.div
          initial={false}
          animate={{ 
            rotate: isDark ? 45 : 0,
            opacity: isDark ? 0 : 1,
            scale: isDark ? 0.2 : 1,
          }}
          transition={{ duration: 0.4, type: "spring", stiffness: 100 }}
          className="absolute inset-0"
        >
          <Sun className="h-5 w-5" aria-hidden="true" />
        </motion.div>
        
        <motion.div
          initial={false}
          animate={{ 
            rotate: isDark ? 0 : -45, 
            opacity: isDark ? 1 : 0,
            scale: isDark ? 1 : 0.2,
          }}
          transition={{ duration: 0.4, type: "spring", stiffness: 100 }}
          className="absolute inset-0"
        >
          <Moon className="h-5 w-5" aria-hidden="true" />
        </motion.div>
      </div>
      
        <span className="sr-only">{tooltipText}</span>
        
        <motion.div
          className={cn(
            "absolute inset-0 rounded-full opacity-30",
            isDark ? "bg-primary/20" : "bg-blue-100"
          )}
          initial={false}
          animate={{ 
            scale: 1.5,
            opacity: 0,
          }}
          transition={{ 
            duration: 1,
            type: "spring",
            stiffness: 80,
            repeat: 0,
            repeatType: "mirror",
          }}
          key={theme} // This forces the animation to restart on theme change
        />
      </Button>

      {/* Tooltip */}
      {showTooltip && (
        <motion.div
          initial={{ opacity: 0, y: 5, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 5, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className={cn(
            "absolute right-0 top-full mt-2 z-50 rounded-md px-3 py-2 text-sm font-medium shadow-lg",
            "whitespace-nowrap pointer-events-none",
            isDark 
              ? "bg-gray-800 text-gray-100 border border-gray-700" 
              : "bg-white text-gray-900 border border-gray-200"
          )}
        >
          {tooltipText}
          {/* Arrow */}
          <div 
            className={cn(
              "absolute -top-1 right-3 h-2 w-2 rotate-45",
              isDark ? "bg-gray-800 border-l border-t border-gray-700" : "bg-white border-l border-t border-gray-200"
            )}
          />
        </motion.div>
      )}
    </div>
  );
} 