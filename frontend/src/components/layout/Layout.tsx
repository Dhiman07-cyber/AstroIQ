import React, { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LogOut,
  Menu,
  X,
  WifiOff,
  LogIn,
  User
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';
import { Logo, WifiIndicator } from '../ui/Logo';
import { ThemeToggle } from '../theme/ThemeToggle';
import ProfileDropdown from '../ui/ProfileDropdown';
import { auth } from '../../lib/firebase';
import toast from 'react-hot-toast';
import { useTheme } from '../theme/ThemeProvider';

// Define NetworkStatus component inline
const NetworkStatus = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [wasOffline, setWasOffline] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (wasOffline) {
        toast.success('You are back online!', {
          icon: '🌐',
          duration: 3000
        });
      }
      setWasOffline(false);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setWasOffline(true);
      toast.error('You seem to be offline. Please check your internet connection.', {
        icon: '📡',
        duration: 5000
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [wasOffline]);

  if (isOnline) {
    return <WifiIndicator />;
  }

  return (
    <div 
      className="relative"
      onMouseEnter={() => setShowTooltip(true)} 
      onMouseLeave={() => setShowTooltip(false)}
    >
      <div className="flex items-center gap-1 text-amber-500">
        <WifiOff className="h-5 w-5 animate-pulse" />
        <span className="hidden text-xs sm:inline">Offline</span>
      </div>
      {showTooltip && (
        <motion.div 
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute right-0 top-full mt-2 w-48 rounded-md bg-white p-2 text-center text-sm shadow-md dark:bg-gray-800 dark:text-gray-100 z-50 premium-glass"
        >
          You are offline
        </motion.div>
      )}
    </div>
  );
};

export default function Layout() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDarkTheme = theme === 'dark';

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    // Check authentication status
    const checkAuthStatus = () => {
      const firebaseUser = localStorage.getItem(`firebase:authUser:${import.meta.env.VITE_FIREBASE_API_KEY}:[DEFAULT]`);
      const localUser = localStorage.getItem('localUser');
      const user = auth.currentUser || (firebaseUser ? JSON.parse(firebaseUser) : null) || (localUser ? JSON.parse(localUser) : null);
      
      if (user?.displayName || user?.email) {
        setIsAuthenticated(true);
        setUserName(user.displayName || user.email?.split('@')[0] || null);
      } else {
        setIsAuthenticated(false);
        setUserName(null);
      }
    };

    // Initial check
    checkAuthStatus();

    // Listen for auth state changes
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setIsAuthenticated(true);
        setUserName(user.displayName || user.email?.split('@')[0] || null);
      } else {
        checkAuthStatus(); // Check localStorage for local users
      }
    });

    // Listen for storage changes (for local auth)
    const handleStorageChange = () => {
      checkAuthStatus();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('localUserChanged', checkAuthStatus);

    return () => {
      unsubscribe();
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('localUserChanged', checkAuthStatus);
    };
  }, []);

  return (
    <div className={cn(
      "flex min-h-screen w-full flex-col transition-all duration-300",
      isDarkTheme ? "bg-[#111318]" : "premium-bg-primary"
    )}>
      {/* Header */}
      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className={cn(
          "fixed top-0 z-50 w-full border-b backdrop-blur transition-all duration-300",
          isDarkTheme 
            ? "bg-[#111318]/80 supports-[backdrop-filter]:bg-[#111318]/60 border-gray-800" 
            : "premium-glass"
        )}
      >
        <div className="w-full flex h-12 items-center justify-between px-3 sm:px-4 lg:px-6">
          <div className="flex items-center gap-4">
            <Logo />
          </div>

          <div className="flex items-center gap-3">
            {/* Network status indicator */}
            <div className="flex items-center text-sm">
              <NetworkStatus />
            </div>

            <ThemeToggle />
            
            {isAuthenticated ? (
              // Authenticated user UI
              <>
                {userName && (
                  <span className="hidden text-sm font-medium md:block">
                    {userName}
                  </span>
                )}
                <div ref={profileRef} className="relative">
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "relative h-8 w-8 rounded-full transition-all hover:scale-105",
                      isDarkTheme ? "hover:bg-primary/10" : "hover:bg-blue-100"
                    )}
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                  >
                    <span className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full text-primary-foreground transition-all",
                      isDarkTheme ? "bg-primary" : "premium-bg-accent"
                    )}>
                      {userName?.charAt(0) || 'U'}
                    </span>
                  </Button>
                  <AnimatePresence>
                    {isProfileOpen && (
                      <ProfileDropdown
                        isOpen={isProfileOpen}
                        onClose={() => setIsProfileOpen(false)}
                      />
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              // Non-authenticated user UI
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
              >
                <Button
                  onClick={() => navigate('/login')}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all duration-200",
                    isDarkTheme 
                      ? "bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white hover:shadow-xl" 
                      : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white hover:shadow-xl hover:shadow-blue-500/25"
                  )}
                >
                  <LogIn className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign In</span>
                </Button>
              </motion.div>
            )}
          </div>
        </div>
      </motion.header>

      {/* Main content - Full width */}
      <main className={cn(
        "w-full flex-1 pt-12",
        isDarkTheme ? "bg-[#111318]" : "premium-bg-primary"
      )}>
        <Outlet />
      </main>
    </div>
  );
} 