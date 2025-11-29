import React, { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../../lib/firebase';
import { signOut } from 'firebase/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from 'next-themes';
import { cn } from '../../lib/utils';

// Auth-related keys in localStorage to clear on logout
const AUTH_KEYS = [
  `firebase:authUser:${import.meta.env.VITE_FIREBASE_API_KEY}:[DEFAULT]`, 
  'localUser',
  'chatHistory',
  'userName'
];

interface ProfileDropdownProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ProfileDropdown({ isOpen, onClose }: ProfileDropdownProps) {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDarkTheme = theme === 'dark';
  const [isLoading, setIsLoading] = useState(false);
  
  const handleSignOut = async () => {
    setIsLoading(true);
    try {
      // Add a longer delay for smoother UX
      await new Promise(resolve => setTimeout(resolve, 1800));
      
      // Try to sign out from Firebase
      try {
        await signOut(auth);
        console.log('Signed out from Firebase successfully');
      } catch (error) {
        console.error('Error signing out from Firebase:', error);
        // Continue with local storage cleanup even if Firebase signout fails
      }
      
      // Clear all auth-related localStorage items to ensure complete logout
      AUTH_KEYS.forEach(key => {
        try {
          localStorage.removeItem(key);
        } catch (e) {
          console.error(`Failed to remove ${key} from localStorage:`, e);
        }
      });
      
      // Clear any session storage items if present
      try {
        sessionStorage.clear();
      } catch (e) {
        console.error('Failed to clear sessionStorage:', e);
      }
      
      // Dispatch event to notify components about logout
      window.dispatchEvent(new Event('storage'));
      
      console.log('Logout completed successfully');
      navigate('/login');
    } catch (error) {
      console.error('Error during signout process:', error);
      // Force navigation to login page even if there was an error
      navigate('/login');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  // Menu variants for animation
  const menuVariants = {
    hidden: { opacity: 0, scale: 0.9, y: -10 },
    visible: { 
      opacity: 1, 
      scale: 1, 
      y: 0,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 20,
      }
    },
    exit: { 
      opacity: 0, 
      scale: 0.9, 
      y: -10,
      transition: { 
        duration: 0.2 
      }
    }
  };

  // Enhanced button animation variants with ripple effect
  const buttonVariants = {
    idle: { scale: 1 },
    hover: { 
      scale: 1.02,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 10
      }
    },
    tap: { 
      scale: 0.98,
      transition: { 
        type: "spring",
        stiffness: 400,
        damping: 10
      }
    }
  };

  // Loading spinner animation
  const spinTransition = {
    repeat: Infinity,
    duration: 1.5,
    ease: "easeInOut"
  };

  // Ripple animation variants
  const rippleVariants = {
    initial: {
      opacity: 0.5,
      scale: 0.1,
    },
    animate: {
      opacity: 0,
      scale: 2,
    }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      exit="exit"
      variants={menuVariants}
      className={cn(
        "absolute right-0 top-12 z-50 min-w-[200px] overflow-hidden rounded-xl border shadow-lg",
        isDarkTheme 
          ? "bg-gray-900/80 backdrop-blur-xl border-gray-700/50 border-opacity-40 shadow-inner shadow-blue-900/10"
          : "bg-white/90 backdrop-blur-md border-gray-200/50 shadow-xl shadow-blue-100/20"
      )}
    >
      <div className={cn(
        "p-3",
        isDarkTheme 
          ? "bg-gradient-to-b from-gray-800/50 to-transparent"
          : "bg-gradient-to-b from-blue-50/50 to-transparent"
      )}>
        <motion.button
          variants={buttonVariants}
          initial="idle"
          whileHover="hover"
          whileTap="tap"
          disabled={isLoading}
          onClick={() => {
            handleSignOut();
            onClose();
          }}
          className={cn(
            "group relative flex w-[160px] mx-auto select-none items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-300",
            isDarkTheme
              ? "bg-gradient-to-r from-red-800/30 via-red-700/30 to-red-800/30 hover:from-red-700/50 hover:via-red-600/50 hover:to-red-700/50 text-white/90 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_2px_8px_-2px_rgba(0,0,0,0.3)] hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_3px_12px_-2px_rgba(239,68,68,0.4)] backdrop-blur-sm before:absolute before:inset-0 before:rounded-lg before:bg-gradient-to-b before:from-white/5 before:to-transparent before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100"
              : "bg-gradient-to-r from-red-500/70 via-red-600/70 to-red-500/70 hover:from-red-500/80 hover:via-red-600/80 hover:to-red-500/80 text-white/95 shadow-[0_2px_8px_-2px_rgba(239,68,68,0.3)] hover:shadow-[0_3px_16px_-2px_rgba(239,68,68,0.4),inset_0_1px_1px_rgba(255,255,255,0.3)] backdrop-blur-md before:absolute before:inset-0 before:rounded-lg before:bg-gradient-to-b before:from-white/10 before:to-transparent before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100",
            isLoading && "opacity-90 cursor-not-allowed"
          )}
        >
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading"
                className="absolute inset-0 flex items-center justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="relative">
                  {/* Outer spinner */}
                  <motion.div 
                    className="absolute inset-0 w-5 h-5 border-2 border-white/30 rounded-full"
                  />
                  {/* Inner spinner */}
                  <motion.div 
                    className="w-5 h-5 border-2 border-white rounded-full border-t-transparent"
                    animate={{ rotate: 360 }}
                    transition={spinTransition}
                  />
                </div>
                {/* Ripple effect */}
                <motion.div
                  className="absolute inset-0 rounded-lg bg-white/10"
                  initial="initial"
                  animate="animate"
                  variants={rippleVariants}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              </motion.div>
            ) : (
              <motion.div
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
        >
                <LogOut className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
                <span className="transition-transform duration-300 group-hover:translate-x-0.5">Sign out</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </motion.div>
  );
} 