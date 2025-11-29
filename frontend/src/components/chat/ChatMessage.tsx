import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../theme/ThemeProvider';
import { cn } from '../../lib/utils';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, vs } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface ChatMessageProps {
  message: string;
  role: 'user' | 'assistant' | 'bot';
  name?: string;
  timestamp?: Date;
  isLatest?: boolean;
}

// Function to clean Markdown content from unwanted syntax
const cleanMarkdown = (content: string): string => {
  // Remove markdown headers (###) and bold (**) patterns that might be part of the API response
  return content
    .replace(/^###\s+/gm, '') // Remove header syntax at the beginning of lines
    .replace(/\*\*(.*?)\*\*/g, '$1'); // Remove bold syntax
};

export default function ChatMessage({ 
  message, 
  role, 
  name, 
  timestamp, 
  isLatest 
}: ChatMessageProps) {
  const { theme } = useTheme();
  const isDarkTheme = theme === 'dark';
  const isUser = role === 'user';
  
  // Format timestamp
  const formattedTime = timestamp 
    ? new Date(timestamp).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
      })
    : '';

  // Animation variants for messages
  const messageVariants = {
    hidden: { 
      opacity: 0,
      y: 20,
      scale: 0.95
    },
    visible: { 
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 300, 
        damping: 30,
        duration: 0.4 
      }
    }
  };

  // Clean the message content
  const cleanedMessage = cleanMarkdown(message);

  return (
    <motion.div
      className="w-full"
      initial="hidden"
      animate="visible"
      variants={messageVariants}
      layout
    >
      <div className={cn(
        "flex w-full",
        isUser ? "justify-end" : "justify-start"
      )}>
        <div className={cn(
          "flex flex-col rounded-2xl p-5 chat-bubble-animation w-fit transition-all duration-200",
          isUser 
            ? "max-w-[95%] md:max-w-[90%] lg:max-w-[85%]" // Much wider for user messages
            : "max-w-[95%] md:max-w-[90%] lg:max-w-[85%]", // Much wider for bot messages to match chatbox
          isUser 
            ? isDarkTheme
              ? "bg-transparent border-2 border-indigo-500/60 shadow-lg"
              : "bg-transparent border-2 border-blue-500 shadow-lg"
            : isDarkTheme 
              ? "bg-transparent border-2 border-gray-600/80 shadow-lg"
              : "bg-transparent border-2 border-gray-300 shadow-md"
        )}>
          {/* Message header with name and time */}
          <div className="flex justify-between items-center mb-3 min-w-0">
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className={cn(
                "w-2 h-2 rounded-full",
                isUser
                  ? isDarkTheme
                    ? "bg-indigo-400"
                    : "bg-blue-500"
                  : isDarkTheme
                    ? "bg-blue-400"
                    : "bg-blue-500"
              )} />
              <span className={cn(
                "text-sm font-semibold",
                isUser
                  ? isDarkTheme
                    ? "text-indigo-300"
                    : "text-blue-600"
                  : isDarkTheme
                    ? "text-blue-300"
                    : "text-blue-600"
              )}>
                {isUser ? name || 'You' : 'AstroIQ'}
              </span>
            </div>
            
            {timestamp && (
              <span className={cn(
                "text-xs ml-4 flex-shrink-0",
                isDarkTheme ? "text-gray-400" : "text-gray-500"
              )}>
                {formattedTime}
              </span>
            )}
          </div>
          
          {/* Message content with enhanced markdown rendering */}
          <div className={cn(
            "prose prose-sm max-w-none",
            isDarkTheme 
              ? "prose-invert text-gray-100"
              : "text-gray-800",
            "prose-headings:font-semibold prose-h1:text-lg prose-h2:text-base prose-h3:text-sm",
            "prose-a:text-blue-500 prose-a:underline prose-a:hover:text-blue-600",
            "prose-pre:p-0 prose-pre:my-2 prose-pre:bg-transparent"
          )}>
            <ReactMarkdown
              rehypePlugins={[rehypeRaw, rehypeSanitize]}
              components={{
                code({node, inline, className, children, ...props}) {
                  const match = /language-(\w+)/.exec(className || '')
                  const language = match ? match[1] : '';
                  return !inline ? (
                    <SyntaxHighlighter
                      style={isDarkTheme ? vscDarkPlus : vs}
                      language={language || 'text'}
                      PreTag="div"
                      className="rounded-md text-sm"
                      {...props}
                    >
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  ) : (
                    <code className={cn(
                      "px-1 py-0.5 rounded",
                      isDarkTheme ? "bg-gray-700" : "bg-gray-100"
                    )} {...props}>
                      {children}
                    </code>
                  )
                }
              }}
            >
              {cleanedMessage}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </motion.div>
  );
} 