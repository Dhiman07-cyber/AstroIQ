import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  browserLocalPersistence,
  browserSessionPersistence,
  indexedDBLocalPersistence,
  initializeAuth,
  signInWithEmailAndPassword as firebaseSignIn,
  createUserWithEmailAndPassword as firebaseCreateUser,
  signInWithPopup
} from 'firebase/auth';
import {
  getFirestore, 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  Timestamp,
  enableIndexedDbPersistence
} from 'firebase/firestore';
import { randomUUID } from './utils';

// Your web app's Firebase configuration
const firebaseConfig = {
  // Default development configuration - REPLACE THESE IN PRODUCTION
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "demo_api_key_replace_in_production",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "demo-project.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "demo-project",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "demo-project.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:123456789:web:abc123def456"
};

// Initialize Firebase
let app;
let auth;
let db;
let isFirebaseAvailable = false; // Set to false by default
let googleProvider;

// Collection references
let usersCollection;
let conversationsCollection;

try {
  // Check if we have valid Firebase config
  const hasValidConfig = Object.values(firebaseConfig).every(value => 
    value && !value.includes('demo') && !value.includes('xxx')
  );

  if (!hasValidConfig) {
    throw new Error('Invalid Firebase configuration');
  }

  // Initialize Firebase app
  app = initializeApp(firebaseConfig);
  
  // Initialize Firebase auth with IndexedDB persistence
  auth = getAuth(app);
  
  // Initialize Firestore
  db = getFirestore(app);
  
  // Initialize Google provider
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({
    prompt: 'select_account'
  });
  
  // Mark Firebase as available
  isFirebaseAvailable = true;
  console.debug("Firebase initialized successfully");
  
  // Enable offline persistence for Firestore
  enableIndexedDbPersistence(db, {
    synchronizeTabs: true
  }).catch((err) => {
    if (err.code === 'failed-precondition') {
      console.debug('Multiple tabs open, persistence can only be enabled in one tab at a time.');
    } else if (err.code === 'unimplemented') {
      console.debug('The current browser does not support offline persistence');
    }
  });
  
  // Initialize collections
  usersCollection = collection(db, 'users');
  conversationsCollection = collection(db, 'conversations');
} catch (error) {
  console.debug("Firebase initialization error:", error);
  console.debug("Running in local-only mode without Firebase");
  
  // Create mock implementations for offline mode
  auth = {
    currentUser: null,
    onAuthStateChanged: (callback) => {
      const storedUser = localStorage.getItem('localUser');
      if (storedUser) {
        callback(JSON.parse(storedUser));
      } else {
        callback(null);
      }
      
      const handleStorageChange = (event) => {
        if (event.key === 'localUser') {
          callback(event.newValue ? JSON.parse(event.newValue) : null);
        }
      };
      
      window.addEventListener('storage', handleStorageChange);
      window.addEventListener('localUserChanged', (e) => callback(e.detail));
      
      return () => {
        window.removeEventListener('storage', handleStorageChange);
        window.removeEventListener('localUserChanged', () => {});
      };
    },
    signOut: async () => {
      localStorage.removeItem('localUser');
      window.dispatchEvent(new CustomEvent('localUserChanged', { detail: null }));
      return Promise.resolve();
    }
  };
  
  // Create mock db object
  db = {};
}

// Create a mock auth system for when Firebase auth fails
const createLocalUser = (email, password) => {
  const userId = 'local-' + Math.random().toString(36).substring(2, 15);
  const user = {
    uid: userId,
    email: email,
    displayName: email.split('@')[0],
    photoURL: null,
    metadata: {
      creationTime: new Date().toISOString(),
      lastSignInTime: new Date().toISOString()
    }
  };
  
  // Store the user in localStorage
  localStorage.setItem('localUser', JSON.stringify(user));
  
  // Store credentials for "authentication"
  const users = JSON.parse(localStorage.getItem('localUsers') || '{}');
  users[email] = { password, userId };
  localStorage.setItem('localUsers', JSON.stringify(users));
  
  return user;
};

// Local sign-in function
const localSignIn = (email, password) => {
  const users = JSON.parse(localStorage.getItem('localUsers') || '{}');
  const userEntry = users[email];
  
  if (!userEntry) {
    // Auto-create account on first login attempt for better user experience
    console.debug('User not found locally, creating new account');
    return createLocalUser(email, password);
  }
  
  if (userEntry.password !== password) {
    throw new Error('Invalid password');
  }
  
  const storedUser = {
    uid: userEntry.userId,
    email: email,
    displayName: email.split('@')[0],
    photoURL: null,
    metadata: {
      creationTime: new Date().toISOString(),
      lastSignInTime: new Date().toISOString()
    }
  };
  
  localStorage.setItem('localUser', JSON.stringify(storedUser));
  return storedUser;
};

// Sign in with email
export const signInWithEmail = async (email: string, password: string) => {
  try {
    // Check if we have valid Firebase config
    const hasValidConfig = Object.values(firebaseConfig).every(value => 
      value && !value.includes('demo') && !value.includes('xxx')
    );

    // If Firebase is not available or config is invalid, use local auth
    if (!isFirebaseAvailable || !hasValidConfig) {
      console.debug('Using local auth mode');
      return localSignIn(email, password);
    }

    // Try Firebase auth
    try {
      const result = await firebaseSignIn(auth, email, password);
      return result.user;
    } catch (firebaseError) {
      console.debug('Firebase auth failed, falling back to local auth:', firebaseError);
      return localSignIn(email, password);
    }
  } catch (error) {
    console.error("Error signing in:", error);
    throw error; // Re-throw the error to be handled by the login component
  }
};

// Create user with email
export const createUserWithEmail = async (email: string, password: string) => {
  try {
    // Check if we have valid Firebase config
    const hasValidConfig = Object.values(firebaseConfig).every(value => 
      value && !value.includes('demo') && !value.includes('xxx')
    );

    // If Firebase is not available or config is invalid, use local auth
    if (!isFirebaseAvailable || !hasValidConfig) {
      console.debug('Using local auth mode for user creation');
      return createLocalUser(email, password);
    }

    // Try Firebase user creation
    try {
      const result = await firebaseCreateUser(auth, email, password);
      return result.user;
    } catch (firebaseError) {
      console.debug('Firebase user creation failed, falling back to local:', firebaseError);
      return createLocalUser(email, password);
    }
  } catch (error) {
    console.error("Error creating user:", error);
    throw error; // Re-throw the error to be handled by the signup component
  }
};

// Sign in with Google
export const signInWithGoogle = async () => {
  try {
    if (!isFirebaseAvailable || !googleProvider || !auth) {
      // Create a mock Google user for local testing
      const mockGoogleUser = {
        uid: 'local-' + Math.random().toString(36).substring(2, 15),
        email: `user${Math.floor(Math.random() * 1000)}@example.com`,
        displayName: 'Test User',
        photoURL: null,
        metadata: {
          creationTime: new Date().toISOString(),
          lastSignInTime: new Date().toISOString()
        }
      };
      
      // Store the user in localStorage
      localStorage.setItem('localUser', JSON.stringify(mockGoogleUser));
      window.dispatchEvent(new CustomEvent('localUserChanged', { detail: mockGoogleUser }));
      
      return mockGoogleUser;
    }

    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Error signing in with Google:", error);
    
    // Create a mock Google user as fallback
    const mockGoogleUser = {
      uid: 'local-' + Math.random().toString(36).substring(2, 15),
      email: `user${Math.floor(Math.random() * 1000)}@example.com`,
      displayName: 'Test User',
      photoURL: null,
      metadata: {
        creationTime: new Date().toISOString(),
        lastSignInTime: new Date().toISOString()
      }
    };
    
    // Store the user in localStorage
    localStorage.setItem('localUser', JSON.stringify(mockGoogleUser));
    window.dispatchEvent(new CustomEvent('localUserChanged', { detail: mockGoogleUser }));
    
    return mockGoogleUser;
  }
};

// User profile interface
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'user' | 'admin';
  lastActive: Date | null;
  createdAt: Date;
}

// Chat message interface
export interface ChatMessage {
  sender: string;
  message: string;
  name?: string;
  timestamp: Date | Timestamp;
}

// Conversation interface
export interface Conversation {
  id: string;
  userId: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date | Timestamp;
  updatedAt: Date | Timestamp;
  preview?: string;
}

// Get user profile
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    // Handle local auth case
    if (!isFirebaseAvailable || userId.startsWith('local-')) {
      const localUser = localStorage.getItem('localUser');
      if (!localUser) return null;
      
      const user = JSON.parse(localUser);
      const localProfile = localStorage.getItem(`userProfile_${userId}`);
      
      if (localProfile) {
        return JSON.parse(localProfile);
      }
      
      // Create a default profile for local users
      const defaultProfile: UserProfile = {
        id: userId,
        name: user.displayName || user.email.split('@')[0],
        email: user.email,
        role: 'user',
        lastActive: new Date(),
        createdAt: new Date(),
        avatar: user.photoURL || undefined
      };
      
      // Store the profile locally
      localStorage.setItem(`userProfile_${userId}`, JSON.stringify(defaultProfile));
      return defaultProfile;
    }
    
    // Handle Firebase case
    if (!db) {
      console.error('Firestore not initialized');
      return null;
    }
    
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (!userDoc.exists()) {
      console.log('No profile found for user:', userId);
      return null;
    }
    
    const data = userDoc.data();
    return {
      id: userDoc.id,
      name: data.name,
      email: data.email,
      avatar: data.avatar,
      role: data.role || 'user',
      lastActive: data.lastActive?.toDate() || null,
      createdAt: data.createdAt?.toDate() || new Date()
    };
  } catch (error) {
    console.error('Error getting user profile:', error);
    
    // If Firebase fails, try to get local profile
    const localProfile = localStorage.getItem(`userProfile_${userId}`);
    if (localProfile) {
      return JSON.parse(localProfile);
    }
    
    return null;
  }
}

// Create or update user profile
export async function updateUserProfile(userId: string, profile: Partial<UserProfile>): Promise<void> {
  try {
    // Handle local auth case
    if (!isFirebaseAvailable || userId.startsWith('local-')) {
      const localProfile = localStorage.getItem(`userProfile_${userId}`);
      let existingProfile: UserProfile;
      
      if (localProfile) {
        existingProfile = JSON.parse(localProfile);
      } else {
        // Create default profile if none exists
        existingProfile = {
          id: userId,
          name: 'User',
          email: 'user@example.com',
          role: 'user',
          lastActive: new Date(),
          createdAt: new Date()
        };
      }
      
      // Update profile with new values
      const updatedProfile = {
        ...existingProfile,
        ...profile,
        lastActive: new Date() // Always update lastActive
      };
      
      localStorage.setItem(`userProfile_${userId}`, JSON.stringify(updatedProfile));
      return;
    }
    
    // Handle Firebase case
    if (!db) {
      console.error('Firestore not initialized');
      return;
    }
    
    const userRef = doc(db, 'users', userId);
    const updateData = {
      ...profile,
      lastActive: serverTimestamp() // Always update lastActive
    };
    
    await updateDoc(userRef, updateData);
  } catch (error) {
    console.error('Error updating user profile:', error);
    
    // If Firebase fails, update local profile
    const localProfile = localStorage.getItem(`userProfile_${userId}`);
    let existingProfile: UserProfile;
    
    if (localProfile) {
      existingProfile = JSON.parse(localProfile);
    } else {
      // Create default profile if none exists
      existingProfile = {
        id: userId,
        name: 'User',
        email: 'user@example.com',
        role: 'user',
        lastActive: new Date(),
        createdAt: new Date()
      };
    }
    
    // Update profile with new values
    const updatedProfile = {
      ...existingProfile,
      ...profile,
      lastActive: new Date() // Always update lastActive
    };
    
    localStorage.setItem(`userProfile_${userId}`, JSON.stringify(updatedProfile));
  }
}

// Backward compatibility function for createUserProfile
export async function createUserProfile(user: any, name: string, dob?: string): Promise<void> {
  try {
    // Handle local auth case
    if (!isFirebaseAvailable || user.uid.startsWith('local-')) {
      const profile: UserProfile = {
        id: user.uid,
        name: name || user.displayName || user.email.split('@')[0],
        email: user.email,
        role: 'user',
        lastActive: new Date(),
        createdAt: new Date(),
        avatar: user.photoURL || undefined
      };
      
      // Store the profile locally
      localStorage.setItem(`userProfile_${user.uid}`, JSON.stringify(profile));
      return;
    }
    
    // Handle Firebase case
    if (!db) {
      console.error('Firestore not initialized');
      return;
    }
    
    const userProfile = {
      name: name || user.displayName || user.email.split('@')[0],
      email: user.email,
      avatar: user.photoURL || null,
      role: 'user',
      lastActive: serverTimestamp(),
      createdAt: serverTimestamp(),
      dob: dob || null
    };
    
    await setDoc(doc(db, 'users', user.uid), userProfile);
  } catch (error) {
    console.error('Error creating user profile:', error);
    
    // If Firebase fails, create local profile
    const profile: UserProfile = {
      id: user.uid,
      name: name || user.displayName || user.email.split('@')[0],
      email: user.email,
      role: 'user',
      lastActive: new Date(),
      createdAt: new Date(),
      avatar: user.photoURL || undefined
    };
    
    localStorage.setItem(`userProfile_${user.uid}`, JSON.stringify(profile));
  }
}

// Update last active timestamp
export async function updateLastActive(userId: string): Promise<void> {
  if (!isFirebaseAvailable) {
    // Update local storage last active time
    const storedProfile = localStorage.getItem('userProfile');
    if (storedProfile) {
      const profile = JSON.parse(storedProfile);
      profile.lastActive = new Date();
      localStorage.setItem('userProfile', JSON.stringify(profile));
    }
    return;
  }
  
  try {
    await updateDoc(doc(db, 'users', userId), {
      lastActive: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating last active timestamp:', error);
    // Fall back to local storage
    return updateLastActive(userId);
  }
}

// Get all conversations for a user
export async function getConversations(userId: string): Promise<Conversation[]> {
  if (!isFirebaseAvailable) {
    // Get conversations from local storage
    try {
      const storedHistory = localStorage.getItem('chatHistory');
      if (storedHistory) {
        const history = JSON.parse(storedHistory);
        const storedChats = localStorage.getItem('localChats') || '{}';
        const chatMap = JSON.parse(storedChats);
        
        return history.map((chat: any) => ({
          id: chat.id,
          userId: userId,
          title: chat.title,
          messages: chatMap[chat.id] || [],
          createdAt: new Date(chat.timestamp),
          updatedAt: new Date(chat.timestamp),
          preview: chat.preview
        }));
      }
      return [];
    } catch (e) {
      console.error('Error getting conversations from local storage:', e);
      return [];
    }
  }
  
  try {
    const conversationsQuery = query(
      collection(db, 'conversations'),
      where('userId', '==', userId),
      orderBy('updatedAt', 'desc')
    );
    
    const querySnapshot = await getDocs(conversationsQuery);
    const conversations: Conversation[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      // Safely convert timestamps to dates, handling null/undefined values
      const safeToDate = (timestamp: any) => {
        if (!timestamp) return new Date(); // Default to current date if missing
        return timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      };
      
      const safeMessages = data.messages ? data.messages.map((msg: any) => ({
        ...msg,
        timestamp: msg.timestamp ? safeToDate(msg.timestamp) : new Date()
      })) : [];
      
      conversations.push({
        id: doc.id,
        userId: data.userId,
        title: data.title || 'Untitled Conversation',
        messages: safeMessages,
        createdAt: safeToDate(data.createdAt),
        updatedAt: safeToDate(data.updatedAt),
        preview: data.preview || ''
      });
    });
    
    return conversations;
  } catch (error) {
    console.error('Error getting conversations:', error);
    // Fall back to local storage
    try {
      return getConversations(userId);
    } catch (e) {
      console.error('Complete fallback failure:', e);
      return []; // Return empty array as last resort
    }
  }
}

// Get a specific conversation
export async function getConversation(userId: string, conversationId: string): Promise<Conversation | null> {
  if (!isFirebaseAvailable) {
    // Get conversation from local storage
    try {
      const storedHistory = localStorage.getItem('chatHistory');
      if (storedHistory) {
        const history = JSON.parse(storedHistory);
        const chat = history.find((c: any) => c.id === conversationId);
        
        if (chat) {
          const storedChats = localStorage.getItem('localChats') || '{}';
          const chatMap = JSON.parse(storedChats);
          
          return {
            id: chat.id,
            userId: userId,
            title: chat.title,
            messages: chatMap[chat.id] || [],
            createdAt: new Date(chat.timestamp),
            updatedAt: new Date(chat.timestamp),
            preview: chat.preview
          };
        }
      }
      return null;
    } catch (e) {
      console.error('Error getting conversation from local storage:', e);
      return null;
    }
  }
  
  try {
    const conversationDoc = await getDoc(doc(db, 'conversations', conversationId));
    
    if (conversationDoc.exists()) {
      const data = conversationDoc.data();
      
      // Verify this conversation belongs to the user
      if (data.userId !== userId) {
        console.error('Unauthorized access to conversation');
        return null;
      }
      
      // Safely convert timestamps to dates, handling null/undefined values
      const safeToDate = (timestamp: any) => {
        if (!timestamp) return new Date(); // Default to current date if missing
        return timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      };
      
      const safeMessages = data.messages ? data.messages.map((msg: any) => ({
        ...msg,
        timestamp: msg.timestamp ? safeToDate(msg.timestamp) : new Date()
      })) : [];
      
      return {
        id: conversationDoc.id,
        userId: data.userId,
        title: data.title || 'Untitled Conversation',
        messages: safeMessages,
        createdAt: safeToDate(data.createdAt),
        updatedAt: safeToDate(data.updatedAt),
        preview: data.preview || ''
      };
    }
    
    return null;
  } catch (error) {
    console.error('Error getting conversation:', error);
    // Fall back to local storage
    try {
      return getConversation(userId, conversationId);
    } catch (e) {
      console.error('Complete fallback failure:', e);
      return null;
    }
  }
}

// Create a new conversation
export async function createConversation(
  userId: string,
  title: string,
  firstMessage: ChatMessage
): Promise<Conversation> {
  const conversationId = randomUUID();
  const now = new Date();
  
  if (!isFirebaseAvailable) {
    // Create conversation in local storage
    try {
      // Create the conversation object
      const newConversation = {
        id: conversationId,
        userId,
        title,
        messages: [firstMessage],
        createdAt: now,
        updatedAt: now,
        preview: firstMessage.message.substring(0, 60) + (firstMessage.message.length > 60 ? '...' : '')
      };
      
      // Update chat history
      const storedHistory = localStorage.getItem('chatHistory') || '[]';
      const history = JSON.parse(storedHistory);
      
      history.unshift({
        id: conversationId,
        title,
        timestamp: now,
        preview: firstMessage.message.substring(0, 60) + (firstMessage.message.length > 60 ? '...' : '')
      });
      
      localStorage.setItem('chatHistory', JSON.stringify(history));
      
      // Store messages
      const storedChats = localStorage.getItem('localChats') || '{}';
      const chatMap = JSON.parse(storedChats);
      
      chatMap[conversationId] = [firstMessage];
      localStorage.setItem('localChats', JSON.stringify(chatMap));
      
      return newConversation;
    } catch (e) {
      console.error('Error creating conversation in local storage:', e);
      throw e;
    }
  }
  
  try {
    const newConversation = {
      userId,
      title,
      messages: [
        {
          ...firstMessage,
          timestamp: firstMessage.timestamp instanceof Date ? 
            Timestamp.fromDate(firstMessage.timestamp) : 
            firstMessage.timestamp
        }
      ],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      preview: firstMessage.message.substring(0, 60) + (firstMessage.message.length > 60 ? '...' : '')
    };
    
    const docRef = await addDoc(collection(db, 'conversations'), newConversation);
    
    return {
      id: docRef.id,
      userId,
      title,
      messages: [firstMessage],
      createdAt: now,
      updatedAt: now,
      preview: firstMessage.message.substring(0, 60) + (firstMessage.message.length > 60 ? '...' : '')
    };
  } catch (error) {
    console.error('Error creating conversation:', error);
    // Fall back to local storage
    return createConversation(userId, title, firstMessage);
  }
}

// Add a message to a conversation
export async function addMessageToConversation(
  userId: string,
  conversationId: string,
  message: ChatMessage
): Promise<void> {
  if (!isFirebaseAvailable) {
    // Handle offline mode
    const conversations = JSON.parse(localStorage.getItem('conversations') || '{}');
    if (!conversations[conversationId]) {
      throw new Error('Conversation not found');
    }
    
    conversations[conversationId].messages.push(message);
    conversations[conversationId].updatedAt = new Date();
    localStorage.setItem('conversations', JSON.stringify(conversations));
    return;
  }

  try {
    const conversationRef = doc(db, 'conversations', conversationId);
    const conversationDoc = await getDoc(conversationRef);

    if (!conversationDoc.exists()) {
      throw new Error('Conversation not found');
    }

    const conversationData = conversationDoc.data();
    if (conversationData.userId !== userId) {
      throw new Error('Unauthorized access to conversation');
    }

    // Update the conversation with the new message
    await updateDoc(conversationRef, {
      messages: [...conversationData.messages, message],
      updatedAt: serverTimestamp(),
      preview: message.message.substring(0, 100) // Update preview with latest message
    });
  } catch (error) {
    console.error('Error adding message to conversation:', error);
    throw error;
  }
}

// Update conversation title
export async function updateConversationTitle(
  userId: string,
  conversationId: string,
  title: string
): Promise<void> {
  // Try Firebase first if available
  if (isFirebaseAvailable) {
    try {
      const conversationRef = doc(db, 'conversations', conversationId);
      const conversationDoc = await getDoc(conversationRef);
      
      if (!conversationDoc.exists()) {
        throw new Error('Conversation not found');
      }
      
      const data = conversationDoc.data();
      
      // Verify this conversation belongs to the user
      if (data.userId !== userId) {
        throw new Error('Unauthorized access to conversation');
      }
      
      await updateDoc(conversationRef, { 
        title,
        updatedAt: serverTimestamp()
      });
      
      return; // Success! Exit early
    } catch (error) {
      console.debug('Firebase update failed, falling back to local storage:', error);
      // Continue to local storage fallback
    }
  }
  
  // Local storage fallback
  await updateTitleInLocalStorage(conversationId, title);
}

// Helper function for local storage updates
async function updateTitleInLocalStorage(conversationId: string, title: string): Promise<void> {
  try {
    const storedHistory = localStorage.getItem('chatHistory') || '[]';
    const history = JSON.parse(storedHistory);
    
    const updatedHistory = history.map((chat: any) => {
      if (chat.id === conversationId) {
        return {
          ...chat,
          title
        };
      }
      return chat;
    });
    
    localStorage.setItem('chatHistory', JSON.stringify(updatedHistory));
  } catch (e) {
    console.error('Error updating conversation title in local storage:', e);
    throw e;
  }
}

// Delete a conversation
export async function deleteConversation(userId: string, conversationId: string): Promise<void> {
  if (!isFirebaseAvailable) {
    // Delete conversation from local storage
    try {
      // Remove from chat history
      const storedHistory = localStorage.getItem('chatHistory') || '[]';
      const history = JSON.parse(storedHistory);
      
      const updatedHistory = history.filter((chat: any) => chat.id !== conversationId);
      localStorage.setItem('chatHistory', JSON.stringify(updatedHistory));
      
      // Remove from local chats
      const storedChats = localStorage.getItem('localChats') || '{}';
      const chatMap = JSON.parse(storedChats);
      
      delete chatMap[conversationId];
      localStorage.setItem('localChats', JSON.stringify(chatMap));
      
      return;
    } catch (e) {
      console.error('Error deleting conversation from local storage:', e);
      throw e;
    }
  }
  
  try {
    const conversationRef = doc(db, 'conversations', conversationId);
    const conversationDoc = await getDoc(conversationRef);
    
    if (!conversationDoc.exists()) {
      throw new Error('Conversation not found');
    }
    
    const data = conversationDoc.data();
    
    // Verify this conversation belongs to the user
    if (data.userId !== userId) {
      throw new Error('Unauthorized access to conversation');
    }
    
    await deleteDoc(conversationRef);
  } catch (error) {
    console.error('Error deleting conversation:', error);
    // Fall back to local storage
    return deleteConversation(userId, conversationId);
  }
}

// Delete all conversations for a user
export async function deleteAllConversations(userId: string): Promise<void> {
  if (!isFirebaseAvailable) {
    // Delete all conversations from local storage
    localStorage.removeItem('chatHistory');
    localStorage.removeItem('localChats');
    return;
  }
  
  try {
    const conversationsQuery = query(
      collection(db, 'conversations'),
      where('userId', '==', userId)
    );
    
    const querySnapshot = await getDocs(conversationsQuery);
    
    // Delete each conversation
    const deletePromises = querySnapshot.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(deletePromises);
  } catch (error) {
    console.error('Error deleting all conversations:', error);
    // Fall back to local storage
    return deleteAllConversations(userId);
  }
}

export { app, auth, db, googleProvider }; 