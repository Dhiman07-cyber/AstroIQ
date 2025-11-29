import React, { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading?: boolean;
  initialMessage?: string;
  onMessageChange?: (message: string) => void;
}

export default function ChatInput({ onSendMessage, isLoading = false, initialMessage = '', onMessageChange }: ChatInputProps) {
  const [message, setMessage] = useState(initialMessage);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const { theme } = useTheme();
  const isDarkTheme = theme === 'dark';

  // Sync external message changes
  useEffect(() => {
    setMessage(initialMessage);
  }, [initialMessage]);
  
  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (message.trim() && !isLoading) {
      onSendMessage(message);
      setMessage('');
      onMessageChange?.('');
      
      // Reset text area height
      if (textAreaRef.current) {
        textAreaRef.current.style.height = 'auto';
      }
    }
  };
  
  // Auto-adjust textarea height
  useEffect(() => {
    const textArea = textAreaRef.current;
    if (textArea) {
      textArea.style.height = 'auto';
      textArea.style.height = `${Math.min(textArea.scrollHeight, 200)}px`;
    }
  }, [message]);
  
  return (
    <motion.div
      className="sticky bottom-0 w-full px-3 py-2 z-10"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="relative max-w-3xl w-full mx-auto">
        <form 
          onSubmit={handleSubmit}
          className="flex items-start gap-2"
        >
          <div className="flex-1">
            <textarea
              ref={textAreaRef}
              autoComplete="off"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                onMessageChange?.(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder="Ask anything..."
              className={cn(
                "w-full py-3 px-4 resize-none rounded-xl text-sm",
                "min-h-[44px] max-h-[160px] outline-none transition-all duration-200",
                isDarkTheme 
                  ? "bg-transparent text-gray-100 placeholder:text-gray-400 border border-gray-600/80 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 shadow-lg backdrop-blur-sm" 
                  : "bg-transparent text-gray-700 border border-gray-300 placeholder:text-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 shadow-md backdrop-blur-sm",
              )}
              disabled={isLoading}
            />
          </div>
          
          {/* Send button positioned outside the textarea */}
          <motion.div
            className="flex-shrink-0 mt-0.5"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Button 
              type="submit"
              disabled={!message.trim() || isLoading}
              className={cn(
                "h-11 w-11 rounded-lg flex items-center justify-center transition-all duration-200 shadow-md",
                isDarkTheme 
                  ? "bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white hover:shadow-lg" 
                  : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white hover:shadow-lg hover:shadow-blue-500/25",
                isLoading && "opacity-50 cursor-not-allowed",
                !message.trim() && "opacity-60"
              )}
            >
              <Send className={cn(
                "transition-transform duration-200",
                message.trim() ? "h-4 w-4" : "h-3.5 w-3.5"
              )} />
            </Button>
          </motion.div>
        </form>
      </div>
    </motion.div>
  );
} 