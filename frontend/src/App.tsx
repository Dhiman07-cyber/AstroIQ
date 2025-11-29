import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider, useTheme } from './components/theme/ThemeProvider';
import Layout from './components/layout/Layout';
import AIAssistant from './pages/AIAssistant';
import Login from './pages/Login';
import { useEffect, useState } from 'react';
import { auth, getUserProfile } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Toaster } from 'react-hot-toast';
import './index.css';

// Suppress React Router warnings
const originalConsoleWarn = console.warn;
console.warn = function(...args) {
  // Suppress React Router future flag warnings
  if (args[0] && typeof args[0] === 'string' && 
      (args[0].includes('React Router Future Flag Warning') || 
       args[0].includes('v7_startTransition') ||
       args[0].includes('v7_relativeSplatPath'))) {
    return;
  }
  originalConsoleWarn.apply(console, args);
};

// Browser router options for hash routing when needed
const routerOptions = {
  // Add future flags to opt-in to React Router v7 behavior
  future: {
    v7_startTransition: true,
    v7_relativeSplatPath: true
  }
};

// Firebase auth user key in localStorage
const AUTH_USER_KEY = `firebase:authUser:${import.meta.env.VITE_FIREBASE_API_KEY}:[DEFAULT]`;
const LOCAL_USER_KEY = 'localUser';

// Check if user is authenticated by checking localStorage directly
function isAuthenticated(): boolean {
  return !!(localStorage.getItem(AUTH_USER_KEY) || localStorage.getItem(LOCAL_USER_KEY));
}

// Force restore user from localStorage
function getUserFromLocalStorage(): User | null {
  try {
    const firebaseUser = localStorage.getItem(AUTH_USER_KEY);
    if (firebaseUser) {
      return JSON.parse(firebaseUser);
    }
    
    const localUser = localStorage.getItem(LOCAL_USER_KEY);
    if (localUser) {
      return JSON.parse(localUser);
    }
  } catch (e) {
    console.error("Error parsing stored user:", e);
  }
  return null;
}

// Theme-aware Toaster component
function ThemeAwareToaster() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  
  return (
    <Toaster 
      position="top-center" 
      toastOptions={{
        duration: 4000,
        style: {
          background: isDark ? '#333' : '#fff',
          color: isDark ? '#fff' : '#333',
          boxShadow: '0 3px 10px rgba(0, 0, 0, 0.1)',
          borderRadius: '8px',
          padding: '10px 15px',
        },
        success: {
          iconTheme: {
            primary: '#10b981',
            secondary: isDark ? '#333' : '#fff',
          },
        },
        error: {
          iconTheme: {
            primary: '#ef4444',
            secondary: isDark ? '#333' : '#fff',
          },
        }
      }} 
    />
  );
}

// Authenticated route component
const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const [user, setUser] = useState<User | null>(getUserFromLocalStorage());
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  
  // Enhanced authentication check
  useEffect(() => {
    // If we already have a user from localStorage, don't show loading state
    if (user) {
      setLoading(false);
      return;
    }
    
    // Check local storage first
    const storedUser = getUserFromLocalStorage();
    if (storedUser) {
      setUser(storedUser);
      setLoading(false);
      return;
    }

    // Only use Firebase auth if direct check fails
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        // Store Firebase auth user
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
        setUser(currentUser);
      } else {
        // Check localStorage again to handle page refreshes
        const persistedUser = getUserFromLocalStorage();
        if (persistedUser) {
          setUser(persistedUser);
        } else {
          setUser(null);
        }
      }
      setLoading(false);
    });

    // Handle local user auth events
    const handleLocalUserChange = (event: any) => {
      const user = event.detail;
      setUser(user);
      setLoading(false);
    };
    
    const handleStorageChange = () => {
      if (isAuthenticated()) {
        setUser(getUserFromLocalStorage());
      } else {
        setUser(null);
      }
    };
    
    window.addEventListener('localUserChanged', handleLocalUserChange);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      unsubscribe();
      window.removeEventListener('localUserChanged', handleLocalUserChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user && !isAuthenticated()) {
    // Store the current location for redirect after login
    sessionStorage.setItem('redirectAfterLogin', location.pathname);
    // Redirect to login page with return URL
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  return children;
};

function App() {
  useEffect(() => {
    // Add overflow handling
    document.body.classList.add('overflow-hidden');
    
    // Clean up function
    return () => {
      document.body.classList.remove('overflow-hidden');
    };
  }, []);

  return (
    <ThemeProvider defaultTheme="light" storageKey="astro-iq-theme">
      <BrowserRouter {...routerOptions}>
        <div className="h-screen overflow-hidden">
          <ThemeAwareToaster />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<Layout />}>
              <Route path="/" element={
                <Navigate to="/chat" replace />
              } />
              <Route path="/chat" element={<AIAssistant />} />
              <Route path="/ai-assistant" element={<AIAssistant />} />
            </Route>
          </Routes>
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App; 