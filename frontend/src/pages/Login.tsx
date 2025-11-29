import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, signInWithEmail, signInWithGoogle } from '../lib/firebase';
import { useTheme } from '../components/theme/ThemeProvider';
import { motion } from 'framer-motion';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isGoogleSigningIn, setIsGoogleSigningIn] = useState(false);
  const [activeTab, setActiveTab] = useState('signin');
  const navigate = useNavigate();
  const { theme } = useTheme();

  // Floating particles animation
  useEffect(() => {
    const particles = document.querySelectorAll('.floating-particle');
    particles.forEach((particle, index) => {
      const delay = Math.random() * 5;
      const duration = 10 + Math.random() * 10;
      (particle as HTMLElement).style.animationDelay = `${delay}s`;
      (particle as HTMLElement).style.animationDuration = `${duration}s`;
    });
  }, []);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setError(null);
      setIsSigningIn(true);
      
      if (!email || !password) {
        throw new Error("Please enter both email and password");
      }
      
      const user = await signInWithEmail(email, password);
      if (user) {
        // Clear any existing error
        setError(null);
        navigate('/ai-assistant');
      } else {
        throw new Error("Failed to get user information");
      }
    } catch (error: any) {
      console.error("Error signing in with email: ", error);
      
      // Handle specific error messages
      if (error.message.includes('invalid-credential')) {
        setError("Invalid email or password");
      } else if (error.message.includes('Invalid password')) {
        setError("Invalid password. If this is your first time, the account will be created automatically.");
      } else {
        setError(error.message || "Failed to sign in. Please check your credentials.");
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setError(null);
      setIsGoogleSigningIn(true);
      
      const user = await signInWithGoogle();
      if (user) {
        navigate('/ai-assistant');
      } else {
        throw new Error("Failed to get user information");
      }
    } catch (error: any) {
      console.error("Error signing in with Google: ", error);
      setError(error.message || "Failed to sign in with Google");
    } finally {
      setIsGoogleSigningIn(false);
    }
  };

  const handleLearnMore = () => {
    window.open('https://www.mosdac.gov.in/', '_blank');
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950">
      
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Floating geometric shapes */}
        <div className="floating-particle absolute top-20 left-10 w-2 h-2 bg-blue-500/20 rounded-full animate-float" />
        <div className="floating-particle absolute top-40 right-20 w-3 h-3 bg-purple-500/20 rounded-full animate-float" />
        <div className="floating-particle absolute bottom-32 left-1/4 w-1.5 h-1.5 bg-pink-500/20 rounded-full animate-float" />
        <div className="floating-particle absolute top-1/3 right-1/3 w-2.5 h-2.5 bg-cyan-500/20 rounded-full animate-float" />
        
        {/* Gradient mesh */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-900/10 via-purple-900/10 to-pink-900/10" />
        
        {/* Animated lines */}
        <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="50%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
          </defs>
          <path d="M0,100 Q150,50 300,100 T600,100" stroke="url(#lineGradient)" strokeWidth="2" fill="none" className="animate-pulse" />
          <path d="M100,200 Q250,150 400,200 T700,200" stroke="url(#lineGradient)" strokeWidth="1" fill="none" className="animate-pulse" style={{ animationDelay: '1s' }} />
        </svg>
      </div>

      {/* Main Container */}
      <div className="relative z-10 min-h-screen flex max-w-7xl mx-auto">
        
        {/* Left Panel - Hero Section */}
        <motion.div 
          className="flex-1 flex flex-col justify-center px-4 lg:px-16 xl:px-24"
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          {/* Logo */}
          <motion.div 
            className="mb-6"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="flex items-center space-x-2 mb-2">
              <div className="relative">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-sm">A</span>
                </div>
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl blur opacity-40 animate-pulse" />
              </div>
              <h1 className="text-xl font-bold text-white">
                ASTRO<span className="animate-pink-blue-gradient">IQ</span>
              </h1>
            </div>
          </motion.div>

          {/* Hero Content */}
          <motion.div
            className="max-w-lg"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 mb-4">
              <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-2 animate-pulse" />
              <span className="text-xs font-medium text-blue-300">🚀 Advanced Space Technology</span>
            </div>

            <h2 className="text-2xl lg:text-3xl font-bold leading-tight mb-3">
              <span className="text-white">Your Cosmic</span>
              <br />
              <span className="animate-pink-blue-gradient">AI ASSISTANT</span>
              <br />
              <span className="text-white">for MOSDAC Data</span>
            </h2>

            <p className="text-sm text-gray-300 mb-4 leading-relaxed">
              Unlock the mysteries of the universe with cutting-edge satellite data analysis powered by artificial intelligence.
            </p>

            {/* Feature Grid */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              {[
                { icon: "🛰️", title: "Real-time Satellite Data", desc: "Live feeds from ISRO missions" },
                { icon: "🤖", title: "AI-Powered Analysis", desc: "Advanced machine learning insights" },
                { icon: "🌍", title: "Global Coverage", desc: "Worldwide earth observation" },
                { icon: "📊", title: "Interactive Dashboards", desc: "Intuitive data visualization" }
              ].map((item, index) => (
                <motion.div
                  key={index}
                  className="p-2 rounded-lg bg-white/5 border border-white/10 backdrop-blur-sm hover:bg-white/10 transition-all duration-300"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                  whileHover={{ scale: 1.02, y: -2 }}
                >
                  <div className="flex items-start space-x-2">
                    <span className="text-lg">{item.icon}</span>
                    <div>
                      <h3 className="font-semibold text-white text-xs mb-0.5">{item.title}</h3>
                      <p className="text-xs text-gray-400">{item.desc}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* CTA Buttons */}
            <motion.div 
              className="flex flex-wrap gap-2"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 1 }}
            >
              <motion.button
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 text-sm"
                whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(59, 130, 246, 0.3)" }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/ai-assistant')}
              >
                🚀 Explore Universe
              </motion.button>
              <motion.button
                className="px-4 py-2 border border-white/20 text-white font-semibold rounded-lg hover:bg-white/10 transition-all duration-300 text-sm"
                whileHover={{ scale: 1.05, borderColor: "rgba(255, 255, 255, 0.4)" }}
                whileTap={{ scale: 0.95 }}
                onClick={handleLearnMore}
              >
                📚 Learn More
              </motion.button>
            </motion.div>
          </motion.div>
        </motion.div>
        
        {/* Right Panel - Login Card */}
        <div className="w-full max-w-md flex items-center justify-start p-4 lg:p-6 xl:pl-0">
          <motion.div 
            className="w-full max-w-sm bg-gradient-to-br from-black/40 via-black/30 to-black/40 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl p-6 relative overflow-hidden"
            initial={{ x: 50, opacity: 0, scale: 0.95 }}
            animate={{ x: 0, opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            whileHover={{ 
              boxShadow: "0 25px 50px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1)" 
            }}
          >
            {/* Card glow effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-purple-500/5 rounded-2xl" />
            <div className="relative z-10">
          {/* Tab Navigation */}
          <motion.div 
            className="flex bg-white/5 rounded-xl p-0.5 mb-6"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <button
              className={`flex-1 py-2 px-3 rounded-lg font-semibold transition-all duration-300 text-sm ${
                activeTab === 'signin' 
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' 
                  : 'text-gray-400 hover:text-white'
              }`}
              onClick={() => setActiveTab('signin')}
            >
              Sign In
            </button>
            <button
              className={`flex-1 py-2 px-3 rounded-lg font-semibold transition-all duration-300 text-sm ${
                activeTab === 'about' 
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' 
                  : 'text-gray-400 hover:text-white'
              }`}
              onClick={() => setActiveTab('about')}
            >
              About
            </button>
          </motion.div>

          {/* Tab Content */}
          {activeTab === 'signin' ? (
            <motion.div
              key="signin"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="mb-6 text-center">
                <h2 className="text-2xl font-bold text-white mb-2">Welcome Back</h2>
                <p className="text-gray-400 text-sm">Access your mission control dashboard</p>
              </div>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 mb-4"
                >
                  <div className="flex items-center space-x-2">
                    <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    <span className="text-xs font-medium">{error}</span>
                  </div>
                </motion.div>
              )}

              <form onSubmit={handleSignIn} className="space-y-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                >
                  <label htmlFor="email" className="block text-xs font-medium text-gray-300 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect width="20" height="16" x="2" y="4" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    </div>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      className="w-full pl-10 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all duration-300 text-sm"
                      placeholder="astronaut@mosdac.gov.in"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 }}
                >
                  <div className="flex justify-between items-center mb-1">
                    <label htmlFor="password" className="block text-xs font-medium text-gray-300">
                      Password
                    </label>
                    <a href="#" className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
                      Forgot password?
                    </a>
                  </div>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    </div>
                    <input
                      id="password"
                      type="password"
                      autoComplete="current-password"
                      className="w-full pl-10 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all duration-300 text-sm"
                      placeholder="Enter your secure password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </motion.div>
                
                <motion.button
                  type="submit"
                  whileHover={{ 
                    scale: 1.02, 
                    boxShadow: "0 20px 40px rgba(59, 130, 246, 0.3)"
                  }}
                  whileTap={{ scale: 0.98 }}
                  className={`w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-lg text-white font-semibold transition-all duration-300 shadow-lg text-sm ${isSigningIn ? 'opacity-80' : ''}`}
                  disabled={isSigningIn}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.3 }}
                >
                  {isSigningIn ? (
                    <div className="flex justify-center items-center">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Launching...
                    </div>
                  ) : (
                    "🚀 Launch Mission Control"
                  )}
                </motion.button>
              </form>
              
              <motion.div 
                className="my-4 relative"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.4 }}
              >
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-2 font-medium bg-slate-950 text-gray-400">
                    OR
                  </span>
                </div>
              </motion.div>
              
              <motion.button
                onClick={handleGoogleSignIn}
                whileHover={{ 
                  scale: 1.02, 
                  boxShadow: "0 10px 25px rgba(255, 255, 255, 0.1)"
                }}
                whileTap={{ scale: 0.98 }}
                className={`w-full flex items-center justify-center py-2.5 px-4 border border-white/10 rounded-lg font-semibold transition-all duration-300 text-white hover:bg-white/5 hover:border-white/20 text-sm ${isGoogleSigningIn ? 'opacity-80' : ''}`}
                disabled={isGoogleSigningIn}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.5 }}
              >
                {isGoogleSigningIn ? (
                  <div className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Connecting...
                  </div>
                ) : (
                  <>
                    <img
                      src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                      alt="Google"
                      className="w-4 h-4 mr-2"
                    />
                    Continue with Google
                  </>
                )}
              </motion.button>
              
              <motion.div 
                className="mt-4 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.6 }}
              >
                <p className="text-xs text-gray-400">
                  New to ASTRO IQ?{' '}
                  <a href="#" className="text-blue-400 hover:text-blue-300 transition-colors font-semibold">
                    Create Account
                  </a>
                </p>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="about"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-h-96 overflow-y-auto scrollbar-thin"
            >
              <div className="mb-4 text-center">
                <h2 className="text-xl font-bold text-white mb-1">About MOSDAC</h2>
                <p className="text-gray-400 text-xs">Meteorological & Oceanographic Satellite Data Archival Centre</p>
              </div>

              <div className="space-y-3 pr-2">
                <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                  <h3 className="text-sm font-semibold text-white mb-1.5">🛰️ Mission</h3>
                  <p className="text-gray-300 leading-relaxed text-xs">
                    MOSDAC serves as India's premier facility for archival, processing, and dissemination of 
                    meteorological and oceanographic satellite data from Indian and foreign satellites.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                  <h3 className="text-sm font-semibold text-white mb-1.5">🌍 Services</h3>
                  <ul className="text-gray-300 space-y-0.5 text-xs">
                    <li>• Real-time weather monitoring</li>
                    <li>• Ocean state analysis</li>
                    <li>• Climate research data</li>
                    <li>• Disaster management support</li>
                  </ul>
                </div>

                <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                  <h3 className="text-sm font-semibold text-white mb-1.5">🚀 Technology</h3>
                  <p className="text-gray-300 leading-relaxed text-xs">
                    Powered by advanced AI and machine learning algorithms, ASTRO IQ provides intelligent 
                    analysis and insights from vast satellite datasets.
                  </p>
                </div>

                <motion.button
                  onClick={handleLearnMore}
                  whileHover={{ 
                    scale: 1.02, 
                    boxShadow: "0 20px 40px rgba(59, 130, 246, 0.3)"
                  }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-lg text-white font-semibold transition-all duration-300 shadow-lg text-sm"
                >
                  🌐 Visit MOSDAC Website
                </motion.button>
              </div>
            </motion.div>
          )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Login; 