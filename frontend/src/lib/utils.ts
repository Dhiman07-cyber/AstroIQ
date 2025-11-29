import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Polyfill for crypto.randomUUID()
export function randomUUID(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  
  // Fallback implementation based on RFC4122 version 4 UUID
  return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c =>
    (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16)
  );
}

// Define the API endpoints for the backend
const getApiBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  
  // For development, prioritize local backend if available
  if (import.meta.env.DEV) {
    // In development mode, use port 7860 (your backend's actual port)
    return 'http://localhost:7860';
  }
  
  // If environment variable exists, use the first URL if multiple are provided
  if (envUrl) {
    return envUrl.split(',')[0].trim();
  }
  
  // Fallback based on hostname
  return window.location.hostname === 'astroiq-mosdac.netlify.app' 
    ? 'https://ndg07-astroiq.hf.space' 
    : 'http://localhost:7860';
};

export const API_BASE_URL = getApiBaseUrl();

// Chat storage interfaces
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'bot';
  message: string;
  name?: string;
  timestamp: Date;
}

export interface ChatHistory {
  id: string;
  title: string;
  timestamp: Date;
  preview: string;
}

// Local storage utility functions for chat
export const chatStorage = {
  // Get all chats from localStorage
  getAllChats: (): ChatHistory[] => {
    try {
      const storedHistory = localStorage.getItem('chatHistory');
      if (storedHistory) {
        return JSON.parse(storedHistory);
      }
      return [];
    } catch (error) {
      console.error('Error getting chats from localStorage:', error);
      return [];
    }
  },

  // Get a specific chat by ID
  getChat: (chatId: string): { messages: ChatMessage[], id: string, title: string, timestamp: Date, preview: string } | null => {
    try {
      const chats = chatStorage.getAllChats();
      const chat = chats.find(c => c.id === chatId);
      
      if (chat) {
        const messages = chatStorage.getChatMessages(chatId);
        return { ...chat, messages };
      }
      return null;
    } catch (error) {
      console.error('Error getting chat from localStorage:', error);
      return null;
    }
  },

  // Get a specific chat's messages
  getChatMessages: (chatId: string): ChatMessage[] => {
    try {
      const storedChats = localStorage.getItem('localChats');
      if (storedChats) {
        const chatMap = JSON.parse(storedChats);
        const messages = chatMap[chatId] || [];
        
        // Convert date strings back to Date objects
        return messages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
      }
      return [];
    } catch (error) {
      console.error('Error getting chat messages from localStorage:', error);
      return [];
    }
  },

  // Save a new chat or update existing chat
  saveChat: (chat: ChatHistory): void => {
    try {
      const chats = chatStorage.getAllChats();
      const existingIndex = chats.findIndex(c => c.id === chat.id);
      
      if (existingIndex >= 0) {
        // Update existing chat
        chats[existingIndex] = chat;
      } else {
        // Add new chat
        chats.unshift(chat);
      }
      
      localStorage.setItem('chatHistory', JSON.stringify(chats));
    } catch (error) {
      console.error('Error saving chat to localStorage:', error);
    }
  },

  // Save messages for a chat
  saveChatMessages: (chatId: string, messages: ChatMessage[]): void => {
    try {
      // Ensure chatId is valid
      if (!chatId) {
        console.error('Invalid chatId provided to saveChatMessages');
        return;
      }
      
      const storedChats = JSON.parse(localStorage.getItem('localChats') || '{}');
      storedChats[chatId] = messages;
      localStorage.setItem('localChats', JSON.stringify(storedChats));
      
      // Also update the chat in chat history if it exists
      const chats = chatStorage.getAllChats();
      const chatIndex = chats.findIndex(c => c.id === chatId);
      
      if (chatIndex >= 0 && messages.length > 0) {
        // Update timestamp and preview
        const lastMessage = messages[messages.length - 1];
        chats[chatIndex].timestamp = new Date();
        chats[chatIndex].preview = lastMessage.message.slice(0, 30) + 
          (lastMessage.message.length > 30 ? '...' : '');
        
        localStorage.setItem('chatHistory', JSON.stringify(chats));
      }
    } catch (error) {
      console.error('Error saving chat messages to localStorage:', error);
    }
  },

  // Add a single message to a chat
  addMessageToChat: (chatId: string, message: ChatMessage): void => {
    try {
      const messages = chatStorage.getChatMessages(chatId);
      messages.push(message);
      chatStorage.saveChatMessages(chatId, messages);
    } catch (error) {
      console.error('Error adding message to chat in localStorage:', error);
    }
  },

  // Delete a chat
  deleteChat: (chatId: string): void => {
    try {
      // Remove from chat history
      const chats = chatStorage.getAllChats();
      const updatedChats = chats.filter(chat => chat.id !== chatId);
      localStorage.setItem('chatHistory', JSON.stringify(updatedChats));
      
      // Remove chat messages
      const storedChats = JSON.parse(localStorage.getItem('localChats') || '{}');
      delete storedChats[chatId];
      localStorage.setItem('localChats', JSON.stringify(storedChats));
    } catch (error) {
      console.error('Error deleting chat from localStorage:', error);
    }
  },

  // Delete all chats
  deleteAllChats: (): void => {
    try {
      localStorage.removeItem('chatHistory');
      localStorage.removeItem('localChats');
    } catch (error) {
      console.error('Error deleting all chats from localStorage:', error);
    }
  },

  // Update chat title
  updateChatTitle: (chatId: string, title: string): void => {
    try {
      const chats = chatStorage.getAllChats();
      const chat = chats.find(c => c.id === chatId);
      
      if (chat) {
        chat.title = title;
        localStorage.setItem('chatHistory', JSON.stringify(chats));
      }
    } catch (error) {
      console.error('Error updating chat title in localStorage:', error);
    }
  }
};

// API utility functions
export async function fetchFromAPI<T>(
  endpoint: string, 
  method: 'GET' | 'POST' = 'GET', 
  body?: any,
  timeoutMs: number = 30000  // Increased from 10000 to 30000
): Promise<T> {
  try {
    // Create an AbortController for timeout handling
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal
    });
    
    // Clear the timeout since the request completed
    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API error (${response.status}): ${errorText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API call failed:', error);
    if (error.name === 'AbortError') {
      throw new Error('Request timed out. The server might be unavailable.');
    }
    throw error;
  }
}

// Helper to query the AI assistant
export interface QueryResponse {
  answer: string;
  sources: string[];
  session_id: string;
}

export async function queryAIAssistant(
  query: string, 
  sessionId?: string, 
  userId?: string
): Promise<QueryResponse> {
  // Check if backend is locally available
  const backendAvailable = await isBackendAvailable();
  
  // If backend is not available, throw error
  if (!backendAvailable) {
    console.error('Backend not available');
    throw new Error('Backend service is not available');
  }
  
  try {
    const response = await fetchFromAPI<QueryResponse>('/api/query', 'POST', {
      query,
      session_id: sessionId,
      user_id: userId || 'anonymous',
    }, 60000); // Increased from 10000 to 60000 (1 minute)
    
    return response;
  } catch (error) {
    console.error('AI Assistant query failed:', error);
    // Throw the error instead of handling it here
    throw error;
  }
}

// Helper function to check if the backend is available
async function isBackendAvailable(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);  // Increased from 2000 to 5000
    
    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        method: 'GET',
        signal: controller.signal,
        // Add cache busting query parameter to avoid cached responses
        cache: 'no-store'
      });
      
      clearTimeout(timeoutId);
      return response.ok;
    } catch (error) {
      clearTimeout(timeoutId);
      // Suppress AbortError warnings as they're expected
      if (error.name !== 'AbortError') {
        console.debug('Backend health check failed:', error);
      }
      return false;
    }
  } catch (error) {
    // Catch any other errors
    console.debug('Backend availability check error:', error);
    return false;
  }
}

// API connection error handler
function handleAPIError(error: Error, sessionId?: string): QueryResponse {
  console.error('API connection error:', error);
  return {
    answer: 'Unable to connect to the AI service. Please check your connection and try again.',
    sources: [],
    session_id: sessionId || randomUUID()
  };
}