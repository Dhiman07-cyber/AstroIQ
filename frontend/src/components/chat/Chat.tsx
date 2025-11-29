import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, MessageSquarePlus, X, Menu } from 'lucide-react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import { Button } from '../ui/Button';
import Sidebar from './Sidebar';
import { WelcomeMessage } from './WelcomeMessage';
import { auth } from '../../lib/firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useTheme } from '../theme/ThemeProvider';
import { 
  queryAIAssistant, 
  randomUUID, 
  chatStorage, 
  ChatMessage as LocalChatMessage,
  ChatHistory as LocalChatHistory,
  API_BASE_URL, 
  fetchFromAPI
} from '../../lib/utils';
import toast from 'react-hot-toast';
import { cn } from '../../lib/utils';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'bot';
  message: string;
  name?: string;
  timestamp: Date;
}

interface ChatHistory {
  id: string;
  title: string;
  timestamp: Date;
  preview: string;
}

export default function Chat() {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [user] = useAuthState(auth);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatHistory[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const { theme } = useTheme();
  const isDarkTheme = theme === 'dark';

  // Function to fill the input with a query from WelcomeMessage
  const handleFillInput = (message: string) => {
    setInputMessage(message);
  };

  
  // Scroll to bottom of messages
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Auto-scroll when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Add cleanup effect for loading state and request cancellation
  useEffect(() => {
    let isSubscribed = true;

    return () => {
      isSubscribed = false;
      setIsLoading(false);
      setLoadingChat(false);
    };
  }, []);

  // Load user name and check authentication
  useEffect(() => {
    const checkAuthStatus = () => {
      const firebaseUser = localStorage.getItem(`firebase:authUser:${import.meta.env.VITE_FIREBASE_API_KEY}:[DEFAULT]`);
      const localUser = localStorage.getItem('localUser');
      const currentUser = user || (firebaseUser ? JSON.parse(firebaseUser) : null) || (localUser ? JSON.parse(localUser) : null);
      
      if (currentUser?.displayName || currentUser?.email) {
        setIsAuthenticated(true);
        setUserName(currentUser.displayName || currentUser.email?.split('@')[0] || 'User');
      } else {
        setIsAuthenticated(false);
        setUserName('Guest');
      }
    };

    checkAuthStatus();

    // Listen for storage changes
    const handleStorageChange = () => {
      checkAuthStatus();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('localUserChanged', checkAuthStatus);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('localUserChanged', checkAuthStatus);
    };
  }, [user]);

  // Modified validateMessage to handle different formats and improve conciseness
  const validateMessage = (message: Message): Message => {
    if (typeof message.message === 'object' && message.message !== null) {
      // If message is a QueryResponse object, extract the answer
      const response = message.message as any;
      return {
        ...message,
        message: response.answer || 'Invalid message format'
      };
    }
    
    // Clean up verbose AI responses for simple queries
    if (message.role === 'assistant' && message.message) {
      let cleanedMessage = message.message;
      
      // Remove common verbose prefixes
      cleanedMessage = cleanedMessage
        .replace(/^I'll help you with that\.\s+/i, '')
        .replace(/^Here's the answer[:\.\s]+/i, '')
        .replace(/^Sure,\s+/i, '')
        .replace(/^Of course[!,\.\s]+/i, '')
        .replace(/^Certainly[!,\.\s]+/i, '');
      
      // If it's a very short query response, make it more concise
      if (message.message.length < 100) {
        cleanedMessage = cleanedMessage
          .replace(/^The answer is[:\.\s]+/i, '')
          .replace(/^In response to your query,\s+/i, '')
          .replace(/^Based on your question,\s+/i, '');
      }
      
      return {
        ...message,
        message: cleanedMessage
      };
    }
    
    return message;
  };

  // Load chat history (only for authenticated users)
  useEffect(() => {
    let isMounted = true;
    
    const loadChatHistory = () => {
      if (!isAuthenticated) {
        setLoadingChat(false);
        return;
      }

      setLoadingChat(true);
      try {
        const history = chatStorage.getAllChats();
        if (isMounted) {
          setChatHistory(history);
          
          // If there's a current chat, validate its messages
          if (currentChatId) {
            const currentMessages = chatStorage.getChatMessages(currentChatId);
            const validatedMessages = currentMessages.map(validateMessage);
            setMessages(validatedMessages);
            
            // Save back the validated messages if they were changed
            if (JSON.stringify(currentMessages) !== JSON.stringify(validatedMessages)) {
              chatStorage.saveChatMessages(currentChatId, validatedMessages);
            }
          }
        }
      } catch (e) {
        console.debug('Error loading chat history:', e);
      } finally {
        if (isMounted) {
          setLoadingChat(false);
        }
      }
    };

    loadChatHistory();
    
    // Monitor online status
    const handleOnlineStatus = () => {
      setIsOnline(navigator.onLine);
    };

    window.addEventListener('online', handleOnlineStatus);
    window.addEventListener('offline', handleOnlineStatus);
    
    // Listen for chat rename events
    const handleChatRenamed = (event: any) => {
      const { chatId, newTitle } = event.detail;
      setChatHistory(prev => {
        const updated = prev.map(chat => {
          if (chat.id === chatId) {
            return { ...chat, title: newTitle };
          }
          return chat;
        });
        chatStorage.updateChatTitle(chatId, newTitle);
        return updated;
      });
    };
    
    // Listen for new chat from logo click
    const handleNewChatFromLogo = () => {
      handleNewChat();
    };
    
    window.addEventListener('chatRenamed', handleChatRenamed);
    window.addEventListener('newChatFromLogo', handleNewChatFromLogo);
    
    return () => {
      isMounted = false;
      window.removeEventListener('online', handleOnlineStatus);
      window.removeEventListener('offline', handleOnlineStatus);
      window.removeEventListener('chatRenamed', handleChatRenamed);
      window.removeEventListener('newChatFromLogo', handleNewChatFromLogo);
    };
  }, [isAuthenticated]);



  const handleNewChat = () => {
    // Don't create a new chat immediately - wait for user's first message
    setCurrentChatId(null);
    setMessages([]);
    setIsMobileMenuOpen(false);
  };

  const updateChatInHistory = (chatId: string, updates: Partial<ChatHistory>) => {
    setChatHistory(prev => {
      const updated = prev.map(chat => {
        if (chat.id === chatId) {
          const updatedChat = { ...chat, ...updates };
          chatStorage.saveChat(updatedChat);
          return updatedChat;
        }
        return chat;
      });
      return updated;
    });
  };
  
  const handleLoadChat = async (chatId: string) => {
    setLoadingChat(true);
    try {
      const chat = chatStorage.getChat(chatId);
      if (chat) {
        // Set current chat ID immediately for UI highlighting
        setCurrentChatId(chatId);
        
        if (chat.messages && chat.messages.length > 0) {
          // Validate messages before setting them
          const validatedMessages = chat.messages.map(validateMessage);
          setMessages(validatedMessages);
          
          // Save back the validated messages if they were changed
          if (JSON.stringify(chat.messages) !== JSON.stringify(validatedMessages)) {
            chatStorage.saveChatMessages(chatId, validatedMessages);
          }
          
          // Update chat in history to ensure it's the most recent
          updateChatInHistory(chatId, { timestamp: new Date() });
          
          toast.success('Chat loaded successfully');
        } else {
          // Chat exists but no messages
          setMessages([]);
          console.warn('Chat exists but has no messages:', chatId);
        }
      } else {
        console.error('Chat not found:', chatId);
        toast.error('Failed to load chat: Chat not found');
      }
    } catch (error) {
      console.error('Error loading chat:', error);
      toast.error('Failed to load chat: ' + (error.message || 'Unknown error'));
    } finally {
      setLoadingChat(false);
      setIsMobileMenuOpen(false);
    }
  };

  const handleDeleteChat = async (chatId: string) => {
    try {
      chatStorage.deleteChat(chatId);
      setChatHistory(prev => prev.filter(chat => chat.id !== chatId));
      
      if (currentChatId === chatId) {
        setCurrentChatId(null);
        setMessages([]);
      }
      
      toast.success('Chat deleted successfully');
    } catch (error) {
      console.error('Error deleting chat:', error);
      toast.error('Failed to delete chat');
    }
  };

  const handleDeleteAll = async () => {
    try {
      chatStorage.deleteAllChats();
      setChatHistory([]);
      setMessages([]);
      setCurrentChatId(null);
      toast.success('All conversations deleted successfully');
    } catch (error) {
      console.error('Error deleting all chats:', error);
      toast.error('Failed to delete all chats');
    }
  };

  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return;

    let isSubscribed = true;
    setIsLoading(true);
    const messageId = randomUUID();
    const userMessage: Message = {
      id: messageId,
      role: 'user',
      message: content,
      name: userName || undefined,
      timestamp: new Date()
    };

    // Create a new chat only when user sends first message (authenticated users only)
    let chatId = currentChatId;
    if (!chatId && isAuthenticated) {
      chatId = randomUUID();
      const newChat: ChatHistory = {
        id: chatId,
        title: content.slice(0, 30) + (content.length > 30 ? '...' : ''),
        timestamp: new Date(),
        preview: content
      };
      setCurrentChatId(chatId);
      setChatHistory(prev => [newChat, ...prev]);
      chatStorage.saveChat(newChat);
    }

    // Update messages with user message
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    
    // Save the user message immediately (authenticated users only)
    if (chatId && isAuthenticated) {
      chatStorage.saveChatMessages(chatId, updatedMessages);
    }

    try {
      // Call AI Assistant
      const response = await queryAIAssistant(content);
      
      // Only update state if component is still mounted
      if (!isSubscribed) return;

      // Create bot message
      const botMessage: Message = {
        id: randomUUID(),
        role: 'assistant',
        message: response.answer,
        timestamp: new Date()
      };
      
      // Update messages with bot response
      const messagesWithResponse = [...updatedMessages, botMessage];
      setMessages(messagesWithResponse);
      
      // Save the complete conversation (authenticated users only)
      if (chatId && isAuthenticated) {
        chatStorage.saveChatMessages(chatId, messagesWithResponse);
        
        // Update chat preview in history
        updateChatInHistory(chatId, {
          preview: content,
          timestamp: new Date()
        });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      
      // Only update state if component is still mounted
      if (!isSubscribed) return;
      
      // Create error message
      const errorMessage: Message = {
        id: randomUUID(),
        role: 'assistant',
        message: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      };
      
      // Update messages with error message
      const messagesWithError = [...updatedMessages, errorMessage];
      setMessages(messagesWithError);
      
      // Save the conversation with error message (authenticated users only)
      if (chatId && isAuthenticated) {
        chatStorage.saveChatMessages(chatId, messagesWithError);
      }
      
      toast.error('Failed to send message: ' + (error.message || 'Unknown error'));
    } finally {
      // Only update state if component is still mounted
      if (isSubscribed) {
        setIsLoading(false);
      }
    }

    // Cleanup function to handle component unmounting during request
    return () => {
      isSubscribed = false;
    };
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Updated sidebar and main content animations
  const sidebarVariants = {
    open: { width: "18rem", opacity: 1, x: 0 },
    closed: { width: 0, opacity: 0, x: 0 },
  };

  // Add this function for enhanced animations
  const getMessageVariants = (isAssistant: boolean, isDarkTheme: boolean) => {
    return {
      initial: { 
        opacity: 0, 
        y: 20,
        x: isAssistant ? -10 : 10
      },
      animate: { 
        opacity: 1, 
        y: 0,
        x: 0,
        transition: {
          type: 'spring',
          damping: 12,
          stiffness: 100,
        }
      },
      exit: { 
        opacity: 0, 
        y: 10,
        transition: {
          duration: 0.2
        }
      }
    };
  };

  return (
    <div className={cn(
      "flex h-[calc(100vh-5rem)] w-full overflow-hidden",
      isDarkTheme ? "bg-[#111318] text-gray-100" : "premium-bg-primary text-gray-900"
    )}>
      {/* Mobile Sidebar - Only for authenticated users */}
      {isAuthenticated && (
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className={cn(
                "fixed inset-y-0 left-0 z-50 w-72 shadow-lg sidebar-container",
                isDarkTheme 
                  ? "bg-[#111318] border-r border-gray-800" 
                  : "premium-glass border-r border-gray-200/60"
              )}
            >
              <Sidebar
                chatHistory={chatHistory}
                currentChatId={currentChatId}
                onNewChat={handleNewChat}
                onLoadChat={handleLoadChat}
                onDeleteChat={handleDeleteChat}
                onDeleteAll={handleDeleteAll}
                isLoading={loadingChat}
                isMobileMenuOpen={isMobileMenuOpen}
                onCloseMobileMenu={() => setIsMobileMenuOpen(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Desktop Sidebar - Only for authenticated users */}
      {isAuthenticated && (
        <motion.div 
          className={cn(
            "hidden md:block border-r shadow-sm sidebar-container",
            isDarkTheme 
              ? "bg-[#111318] border-gray-800" 
              : "premium-glass border-gray-200/60"
          )}
          initial="open"
          animate={isSidebarOpen ? "open" : "closed"}
          variants={sidebarVariants}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          {isSidebarOpen && (
            <Sidebar
              chatHistory={chatHistory}
              currentChatId={currentChatId}
              onNewChat={handleNewChat}
              onLoadChat={handleLoadChat}
              onDeleteChat={handleDeleteChat}
              onDeleteAll={handleDeleteAll}
              isLoading={loadingChat}
            />
          )}
        </motion.div>
      )}

      {/* Main Chat Area with transition for width changes */}
      <div className="flex flex-1 flex-col chat-main-area transition-all duration-300 ease-in-out">
        {/* Mobile Header - Only show menu button for authenticated users */}
        {isAuthenticated && (
          <div className={cn(
            "md:hidden flex items-center justify-between p-4 border-b",
            isDarkTheme ? "border-gray-800 bg-gray-900/50" : "border-gray-200/60 premium-glass"
          )}>
            <Button 
              variant="ghost" 
              size="icon"
              className={cn(
                "hover:scale-105 transition-transform",
                isDarkTheme ? "text-gray-300 hover:text-white hover:bg-gray-800" : "text-gray-700 hover:text-gray-900 hover:bg-white/60"
              )}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <Button 
              variant={isDarkTheme ? "outline" : "primary"}
              size="sm" 
              className={cn(
                "flex items-center gap-2 px-3 transition-all",
                isDarkTheme 
                  ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white hover:from-indigo-700 hover:to-blue-700" 
                  : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl"
              )}
              onClick={handleNewChat}
            >
              <MessageSquarePlus className="h-4 w-4" />
              <span>New Chat</span>
            </Button>
          </div>
        )}
        
        {/* Desktop Header with sidebar toggle - Only for authenticated users */}
        {isAuthenticated && (
          <div className={cn(
            "hidden md:flex items-center p-2",
            isDarkTheme ? "" : ""
          )}>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "hover:scale-105 transition-transform",
                isDarkTheme 
                  ? "text-gray-300 hover:text-white hover:bg-gray-800"
                  : "text-gray-700 hover:text-gray-900 hover:bg-white/60"
              )}
              onClick={toggleSidebar}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        )}
        
        {/* Messages Container - Updated for better layout and styling */}
        <div className={cn(
          "flex-1 overflow-y-auto scrollbar-thin pb-20 pt-4",
        )}>
          {messages.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="min-h-full flex items-start justify-center py-4"
            >
              <WelcomeMessage onFillInput={handleFillInput} />
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="w-full max-w-4xl mx-auto" 
            >
              {messages.map((message, index) => (
                <div
                  key={message.id}
                  className={cn(
                    "py-8 px-4 md:px-8 transition-all duration-200"
                  )}
                >
                  <motion.div
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    variants={getMessageVariants(message.role === 'assistant', isDarkTheme)}
                    transition={{ 
                      duration: 0.4,
                      delay: index * 0.05,
                    }}
                    className="max-w-4xl mx-auto"
                  >
                    <ChatMessage
                      message={message.message}
                      role={message.role}
                      name={message.name}
                      timestamp={message.timestamp}
                      isLatest={index === messages.length - 1}
                    />
                  </motion.div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </motion.div>
          )}
        </div>

        {/* Removed container div around ChatInput since it handles its own styling now */}
        <ChatInput 
          onSendMessage={handleSendMessage} 
          isLoading={isLoading}
          initialMessage={inputMessage}
          onMessageChange={setInputMessage}
        />
      </div>
    </div>
  );
}