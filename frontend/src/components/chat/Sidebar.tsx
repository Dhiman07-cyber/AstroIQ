import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trash2, 
  MessageSquarePlus, 
  Edit, 
  Save, 
  X, 
  PenSquare, 
  Search, 
  Menu, 
  MessageSquare,
  MoreVertical,
  AlertTriangle
} from 'lucide-react';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from '../ui/Button';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, updateConversationTitle } from '../../lib/firebase';
import { chatStorage } from '../../lib/utils';
import toast from 'react-hot-toast';
import { cn } from '../../lib/utils';

interface ChatHistory {
  id: string;
  title: string;
  timestamp: Date;
  preview: string;
}

interface SidebarProps {
  chatHistory: ChatHistory[];
  onLoadChat: (chatId: string) => void;
  onNewChat: () => void;
  onDeleteChat: (chatId: string) => void;
  onDeleteAll: () => void;
  currentChatId: string | null;
  isMobileMenuOpen?: boolean;
  onCloseMobileMenu?: () => void;
  isLoading?: boolean;
}

const Sidebar = ({
  chatHistory = [],
  onLoadChat,
  onNewChat,
  onDeleteChat,
  onDeleteAll,
  currentChatId,
  isMobileMenuOpen = false,
  onCloseMobileMenu = () => {},
  isLoading = false
}: SidebarProps) => {
  const [user] = useAuthState(auth);
  const [searchTerm, setSearchTerm] = useState('');
  const [editChatId, setEditChatId] = useState<string | null>(null);
  const [editChatTitle, setEditChatTitle] = useState('');
  const [isDeletingAll, setIsDeletingAll] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const { theme } = useTheme();
  const editInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isDarkTheme = theme === 'dark';
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Filter chat history by search term
  const filteredChatHistory = searchTerm.trim() === '' 
    ? chatHistory 
    : chatHistory.filter(chat => 
        chat.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        chat.preview.toLowerCase().includes(searchTerm.toLowerCase())
      );

  // Handle edit chat title
  const handleStartEdit = (chatId: string, currentTitle: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    setEditChatId(chatId);
    setEditChatTitle(currentTitle);
    setOpenMenuId(null);
    
    // Focus input after state update
    setTimeout(() => {
      editInputRef.current?.focus();
    }, 50);
  };

  // Handle save edited title
  const handleSaveTitle = async (chatId: string) => {
    if (editChatTitle.trim() === '') {
      toast.error('Title cannot be empty');
      return;
    }
    
    try {
      // Try to update in Firebase if user is authenticated
      if (user?.uid) {
        await updateConversationTitle(user.uid, chatId, editChatTitle);
      }
      
      // After successful Firebase update or if no Firebase, update locally
      const event = new CustomEvent('chatRenamed', { 
        detail: { chatId, newTitle: editChatTitle } 
      });
      window.dispatchEvent(event);
      
      // Update in localStorage
      chatStorage.updateChatTitle(chatId, editChatTitle);
      
      setEditChatId(null);
      toast.success('Chat title updated');
    } catch (error) {
      console.error('Error updating chat title:', error);
      toast.error('Failed to update chat title');
      // Reset the edit state on error
      setEditChatId(null);
      setEditChatTitle('');
    }
  };

  // Handle cancel edit
  const handleCancelEdit = () => {
    setEditChatId(null);
    setEditChatTitle('');
  };

  // Handle key press for edit input
  const handleEditKeyPress = (e: React.KeyboardEvent, chatId: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSaveTitle(chatId);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancelEdit();
    }
  };

  // Toggle chat menu
  const handleToggleMenu = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenMenuId(openMenuId === chatId ? null : chatId);
  };

  // Handle delete chat
  const handleDeleteChat = async (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenMenuId(null);
    
    try {
      await onDeleteChat(chatId);
      toast.success('Chat deleted successfully');
    } catch (error) {
      console.error('Error deleting chat:', error);
      toast.error('Failed to delete chat');
    }
  };

  // Show delete modal instead of direct deletion
  const handleShowDeleteModal = () => {
    setShowDeleteModal(true);
  };

  // Handle delete all chats with confirmation
  const handleDeleteAllChats = async () => {
    setShowDeleteModal(false);
    
    try {
      // Check if onDeleteAll is a function before calling it
      if (typeof onDeleteAll === 'function') {
        await onDeleteAll();
      } else {
        // Fallback if the function is not provided
        console.warn('onDeleteAll function is not provided');
        
        // Use chatStorage directly as fallback
        chatStorage.deleteAllChats();
        
        // Dispatch a custom event to notify the parent component
        window.dispatchEvent(new CustomEvent('allChatsDeleted'));
      }
    } catch (error) {
      console.error('Error deleting all chats:', error);
      toast.error('Failed to delete all chats');
    }
  };

  // Close edit mode when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        editInputRef.current && 
        e.target instanceof Node && 
        !editInputRef.current.contains(e.target)
      ) {
        handleCancelEdit();
      }
      
      if (
        menuRef.current && 
        e.target instanceof Node && 
        !menuRef.current.contains(e.target)
      ) {
        setOpenMenuId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <aside 
      className={cn(
        "flex h-full w-72 flex-col transition-all duration-300 sidebar-container",
        isDarkTheme 
          ? "bg-[#111318]" 
          : "premium-glass"
      )}
    >
      <div className={cn(
        "flex items-center justify-between border-b p-2",
        isDarkTheme 
          ? "border-gray-800/50 bg-gray-900/30" 
          : "border-gray-200/60 bg-white/50 backdrop-blur-sm"
      )}>
        <h2 className={cn(
          "text-base font-bold relative z-10",
          isDarkTheme 
            ? "text-white" 
            : "premium-text-primary"
        )}>
          Chat History
        </h2>
        {isMobileMenuOpen && (
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onCloseMobileMenu}
            className="md:hidden hover:bg-background/20"
          >
            <X size={14} />
          </Button>
        )}
      </div>
      
      <div className="flex flex-col h-full">
        <div className="p-2 space-y-2">
          {/* New Chat Button */}
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button 
              onClick={onNewChat}
              className={cn(
                "w-full justify-center gap-1.5 rounded-lg font-medium shadow-md transition-all duration-200 text-xs py-1.5",
                isDarkTheme 
                  ? "bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white hover:shadow-xl" 
                  : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white hover:shadow-xl hover:shadow-blue-500/25"
              )}
              disabled={isLoading}
            >
              <MessageSquarePlus size={14} />
              <span>New Chat</span>
            </Button>
          </motion.div>

          {/* Search Box */}
          <div className="relative">
            <div className="absolute inset-y-0 left-2 flex items-center pointer-events-none">
              <Search size={14} className={cn(
                "transition-colors",
                isDarkTheme ? "text-gray-400" : "text-blue-500"
              )} />
            </div>
            <input
              type="text"
              autoComplete="off"
              placeholder="Search chats..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={cn(
                "w-full py-1.5 pl-7 pr-2 rounded-lg transition-all duration-200 focus:outline-none focus:ring-1 text-xs",
                isDarkTheme 
                  ? "bg-gray-800/50 text-gray-200 placeholder:text-gray-500 border border-gray-700/50 focus:border-indigo-500 focus:ring-indigo-500/30" 
                  : "bg-white/80 text-gray-700 placeholder:text-gray-400 border border-gray-200 focus:border-blue-500 focus:ring-blue-500/30 shadow-sm"
              )}
            />
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto px-2 scrollbar-thin">
          <AnimatePresence>
            {filteredChatHistory.length > 0 ? (
              <div className="space-y-1 py-1">
                {filteredChatHistory.map((chat) => (
                  <motion.div
                    key={chat.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    whileHover={{ 
                      scale: 1.01, 
                      boxShadow: isDarkTheme ? "0 4px 12px rgba(0, 0, 0, 0.5)" : "0 4px 12px rgba(0, 0, 0, 0.1)" 
                    }}
                    layoutId={`chat-${chat.id}`}
                  >
                    <div
                      onClick={() => onLoadChat(chat.id)}
                      className={cn(
                        "flex items-center justify-between px-2 py-1.5 mx-1",
                        "cursor-pointer rounded-lg transition-all duration-200 group",
                        chat.id === currentChatId
                          ? isDarkTheme 
                            ? "bg-gradient-to-r from-indigo-600/20 to-blue-600/20 border border-indigo-500/30 shadow-lg"
                            : "bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 shadow-md"
                          : isDarkTheme 
                            ? "bg-gray-800/30 hover:bg-gray-700/50 border border-gray-700/30 hover:border-gray-600/50"
                            : "bg-white/60 hover:bg-white/90 border border-gray-200/60 hover:border-gray-300 hover:shadow-md",
                        "relative overflow-hidden backdrop-blur-sm"
                      )}
                    >
                      <div className="flex-1 min-w-0 mr-1">
                        {editChatId === chat.id ? (
                          <input
                            ref={editInputRef}
                            type="text"
                            autoComplete="off"
                            value={editChatTitle}
                            onChange={(e) => setEditChatTitle(e.target.value)}
                            onKeyDown={(e) => handleEditKeyPress(e, chat.id)}
                            className={cn(
                              "w-full px-1.5 py-0.5 text-xs rounded-md",
                              isDarkTheme
                                ? "bg-gray-700 text-white border-gray-600 focus:border-blue-500 focus:ring-blue-500"
                                : "bg-white text-gray-800 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                            )}
                            autoFocus
                          />
                        ) : (
                          <div className="space-y-1">
                            <h3
                              className={cn(
                                "text-xs font-semibold truncate transition-colors",
                                isDarkTheme
                                  ? chat.id === currentChatId
                                    ? "text-indigo-300"
                                    : "text-gray-100 group-hover:text-white"
                                  : chat.id === currentChatId
                                    ? "text-indigo-700"
                                    : "text-gray-800 group-hover:text-gray-900"
                              )}
                            >
                              {chat.title}
                            </h3>
                            <p
                              className={cn(
                                "text-xs truncate transition-colors mt-1",
                                isDarkTheme 
                                  ? chat.id === currentChatId
                                    ? "text-indigo-200/80"
                                    : "text-gray-400 group-hover:text-gray-300"
                                  : chat.id === currentChatId
                                    ? "text-indigo-600/80"
                                    : "text-gray-500 group-hover:text-gray-600"
                              )}
                            >
                              {chat.preview}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      {editChatId === chat.id ? (
                        <div className="flex items-center space-x-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className={cn(
                              "h-7 w-7",
                              isDarkTheme
                                ? "hover:bg-gray-700 text-blue-400"
                                : "hover:bg-blue-100 text-blue-600"
                            )}
                            onClick={() => handleSaveTitle(chat.id)}
                          >
                            <Save size={16} />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className={cn(
                              "h-7 w-7",
                              isDarkTheme
                                ? "hover:bg-gray-700 text-gray-400"
                                : "hover:bg-blue-100 text-gray-600"
                            )}
                            onClick={handleCancelEdit}
                          >
                            <X size={16} />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            size="icon"
                            variant="ghost"
                            className={cn(
                              "h-7 w-7",
                              isDarkTheme
                                ? "hover:bg-gray-700 text-gray-400"
                                : "hover:bg-blue-100 text-gray-600"
                            )}
                            onClick={(e) => handleStartEdit(chat.id, chat.title, e)}
                          >
                            <PenSquare size={16} />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className={cn(
                              "h-7 w-7",
                              isDarkTheme
                                ? "hover:bg-gray-700 text-red-400 hover:text-red-300"
                                : "hover:bg-red-100 text-red-600"
                            )}
                            onClick={(e) => handleDeleteChat(chat.id, e)}
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : searchTerm ? (
              <div className="py-8 text-center">
                <p className={isDarkTheme ? "text-gray-400" : "text-gray-600"}>
                  No chats found matching "{searchTerm}"
                </p>
              </div>
            ) : isLoading ? (
              <div className="py-8 text-center">
                <div className="loading-dots justify-center">
                  <div className="dot"></div>
                  <div className="dot"></div>
                  <div className="dot"></div>
                </div>
                <p className={isDarkTheme ? "text-gray-400 mt-2" : "text-gray-600 mt-2"}>
                  Loading your conversations...
                </p>
              </div>
            ) : (
              <div className="py-8 text-center">
                <MessageSquare className={cn(
                  "w-12 h-12 mx-auto mb-3 opacity-20",
                  isDarkTheme ? "text-gray-400" : "text-gray-600"
                )} />
                <p className={isDarkTheme ? "text-gray-400" : "text-gray-600"}>
                  No conversations yet
                </p>
                <p className={cn(
                  "text-sm mt-1",
                  isDarkTheme ? "text-gray-500" : "text-gray-500"
                )}>
                  Start a new chat to begin
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Delete All Button - Adjusted margin to push it up more */}
        <div className={cn(
          "p-2 mb-1",
          isDarkTheme ? "" : ""
        )}>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleShowDeleteModal}
            className="w-full btn-delete flex items-center justify-center gap-1.5 text-xs py-1.5"
            disabled={filteredChatHistory.length === 0}
          >
            <Trash2 size={14} />
            <span>Delete all conversations</span>
          </Button>
        </div>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-backdrop"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={cn(
                "rounded-premium p-6 max-w-sm w-full",
                isDarkTheme
                  ? "bg-gray-900 border border-gray-800"
                  : "bg-white shadow-xl"
              )}
            >
              <div className="flex items-center mb-4">
                <AlertTriangle className="text-red-500 mr-2" size={24} />
                <h3 className={cn(
                  "text-lg font-semibold",
                  isDarkTheme ? "text-white" : "text-gray-900"
                )}>
                  Delete All Conversations
                </h3>
              </div>
              
              <p className={isDarkTheme ? "text-gray-300 mb-4" : "text-gray-700 mb-4"}>
                Are you sure you want to delete all your conversations? This action cannot be undone.
              </p>
              
              <div className="flex justify-end gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteModal(false)}
                  className={cn(
                    "border",
                    isDarkTheme ? "border-gray-700 hover:bg-gray-800" : "border-gray-200 hover:bg-gray-100"
                  )}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDeleteAllChats}
                  className="btn-delete"
                >
                  Delete All
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
};

export default Sidebar; 