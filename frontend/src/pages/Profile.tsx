import { motion } from 'framer-motion';
import { User, Mail, Calendar, Edit2, Check } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { DatePicker } from '../components/ui/DatePicker';
import { avatarOptions } from '../data/avatars';
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, updateUserProfile, getUserProfile, UserProfile } from '../lib/firebase';
import { useTheme } from '../components/theme/ThemeProvider';

export default function Profile() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [profileData, setProfileData] = useState<{
    name: string;
    email: string;
    dob: Date | null;
    age: number | null;
    avatarId: string;
    isFirstTimeSetup: boolean;
  }>({
    name: '',
    email: '',
    dob: null,
    age: null,
    avatarId: 'avatar1',
    isFirstTimeSetup: true,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(profileData.name);

  useEffect(() => {
    // Get current user profile
    const fetchUserProfile = async () => {
      if (!auth.currentUser) {
        navigate('/login');
        return;
      }

      try {
        setIsLoading(true);
        const profile = await getUserProfile(auth.currentUser.uid);
        
        if (profile) {
          setProfileData({
            name: profile.name || auth.currentUser.displayName || '',
            email: profile.email || auth.currentUser.email || '',
            dob: null, // The new UserProfile interface doesn't include dob
            age: null, // The new UserProfile interface doesn't include age
            avatarId: profile.avatar ? getAvatarIdFromUrl(profile.avatar) : 'avatar1',
            isFirstTimeSetup: false,
          });
        } else {
          // First-time setup
          setProfileData({
            name: auth.currentUser.displayName || '',
            email: auth.currentUser.email || '',
            dob: null,
            age: null,
            avatarId: 'avatar1',
            isFirstTimeSetup: true,
          });
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
        
        // Special handling for offline errors
        if (!navigator.onLine) {
          console.log('You are offline. Profile data may not be up to date.');
          
          // Set basic profile with data we have access to from auth
          setProfileData({
            name: auth.currentUser.displayName || '',
            email: auth.currentUser.email || '',
            dob: null,
            age: null,
            avatarId: 'avatar1',
            isFirstTimeSetup: false, // Assume not first time to prevent showing setup UI when offline
          });
        } else {
          console.error('Failed to load profile data');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserProfile();
  }, [navigate]);

  // Online/offline monitoring logic with simpler implementation
  useEffect(() => {
    const handleOnlineStatus = () => {
      if (navigator.onLine && auth.currentUser) {
        console.log('You are back online!');
        getUserProfile(auth.currentUser.uid)
          .then(profile => {
            if (profile) {
              setProfileData({
                name: profile.name || auth.currentUser?.displayName || '',
                email: profile.email || auth.currentUser?.email || '',
                dob: null,
                age: null,
                avatarId: profile.avatar ? getAvatarIdFromUrl(profile.avatar) : 'avatar1',
                isFirstTimeSetup: false,
              });
            }
          })
          .catch(error => console.error('Error refetching user profile:', error));
      } else if (!navigator.onLine) {
        console.log('You are offline. Some features may be limited.');
      }
    };

    window.addEventListener('online', handleOnlineStatus);
    window.addEventListener('offline', handleOnlineStatus);

    // Initial check
    if (!navigator.onLine) {
      console.log('You are offline. Some features may be limited.');
    }

    return () => {
      window.removeEventListener('online', handleOnlineStatus);
      window.removeEventListener('offline', handleOnlineStatus);
    };
  }, []);

  const getAvatarIdFromUrl = (url: string): string => {
    // Extract avatar ID from URL or return default
    const match = url.match(/avatar(\d+)/);
    return match ? `avatar${match[1]}` : 'avatar1';
  };

  const calculateAge = (birthDate: Date): number => {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  const handleDateChange = (date: Date | null) => {
    if (!date) return;
    
    setProfileData(prev => ({
      ...prev,
      dob: date,
      age: date ? calculateAge(date) : null,
    }));
  };

  const handleAvatarSelect = (avatarId: string) => {
    setProfileData(prev => ({
      ...prev,
      avatarId,
    }));
  };

  const handleNameEdit = () => {
    setIsEditing(true);
    setTempName(profileData.name);
  };

  const handleNameSave = () => {
    if (tempName.trim()) {
      setProfileData(prev => ({
        ...prev,
        name: tempName.trim(),
      }));
      setIsEditing(false);
    }
  };

  const handleSaveChanges = async () => {
    if (!auth.currentUser) {
      console.error('You must be logged in to update your profile');
      navigate('/login');
      return;
    }

    try {
      setIsSaving(true);
      
      // Validate required fields for first-time setup
      if (profileData.isFirstTimeSetup) {
        if (!profileData.name.trim()) {
          console.error('Please enter your name');
          return;
        }
      }

      // Get the selected avatar URL
      const selectedAvatar = avatarOptions.find(a => a.id === profileData.avatarId);
      const avatarUrl = selectedAvatar?.url || '';
      
      // Create or update the user profile using the new API
      await updateUserProfile(
        auth.currentUser.uid, 
        {
          name: profileData.name,
          email: auth.currentUser.email || '',
          avatar: avatarUrl,
          role: 'user',
        }
      );
      
      setProfileData(prev => ({
        ...prev,
        isFirstTimeSetup: false,
      }));
      
      console.log('Profile updated successfully!');
      
      if (profileData.isFirstTimeSetup) {
        // Redirect to AI Assistant for first-time users
        navigate('/ai-assistant');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      console.error('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  // Memoize selected avatar to prevent unnecessary recalculations
  const selectedAvatar = useMemo(() => 
    avatarOptions.find(a => a.id === profileData.avatarId),
    [profileData.avatarId]
  );

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  // Simpler animation variants to improve performance
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.3 }
    }
  };

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="space-y-8"
      >
        <motion.div variants={itemVariants} className="flex items-center justify-between">
          <h1 className="text-2xl font-bold sm:text-3xl">Your Profile</h1>
          <Button 
            onClick={handleSaveChanges} 
            disabled={isSaving}
            className="flex items-center gap-2"
          >
            {isSaving ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Check size={16} />
                <span>Save Changes</span>
              </>
            )}
          </Button>
        </motion.div>

        <motion.div 
          variants={itemVariants}
          className="rounded-xl border bg-card p-6 shadow-sm"
        >
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            {/* Left Column - Avatar */}
            <div className="flex flex-col items-center space-y-6 md:col-span-4">
              <div className="relative">
                <img 
                  src={selectedAvatar?.url || '/images/avatars/avatar1.png'} 
                  alt="Profile Avatar" 
                  className="h-40 w-40 rounded-full border-4 border-primary object-cover shadow-lg"
                />
                <div className="absolute -bottom-2 -right-2 rounded-full bg-primary p-2 shadow-md">
                  <Edit2 size={18} className="text-white" />
                </div>
              </div>
              
              <div className="w-full">
                <h3 className="mb-4 text-center text-lg font-medium">Choose Your Avatar</h3>
                <div className="grid grid-cols-4 gap-3">
                  {avatarOptions.map((avatar) => (
                    <button
                      key={avatar.id}
                      onClick={() => handleAvatarSelect(avatar.id)}
                      className={`relative rounded-full border-2 p-1 transition-all hover:scale-105 ${
                        profileData.avatarId === avatar.id 
                          ? 'border-primary' 
                          : 'border-transparent'
                      }`}
                    >
                      <img 
                        src={avatar.url} 
                        alt={`Avatar ${avatar.id}`} 
                        className="h-12 w-12 rounded-full object-cover"
                      />
                      {profileData.avatarId === avatar.id && (
                        <div className="absolute -right-1 -top-1 rounded-full bg-primary p-1">
                          <Check size={10} className="text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column - User Details */}
            <div className="space-y-6 md:col-span-8">
              <div className="rounded-lg border bg-card/50 p-4 shadow-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User size={16} />
                  <span className="text-sm font-medium">Name</span>
                </div>
                
                {isEditing ? (
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      type="text"
                      autoComplete="name"
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      className="w-full rounded-md border bg-background px-3 py-2 text-lg focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                      autoFocus
                    />
                    <Button size="sm" variant="ghost" onClick={handleNameSave}>
                      <Check size={16} />
                    </Button>
                  </div>
                ) : (
                  <div className="mt-2 flex items-center justify-between">
                    <h3 className="text-xl font-medium">{profileData.name || 'Add your name'}</h3>
                    <Button size="sm" variant="ghost" onClick={handleNameEdit}>
                      <Edit2 size={16} />
                    </Button>
                  </div>
                )}
              </div>

              <div className="rounded-lg border bg-card/50 p-4 shadow-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail size={16} />
                  <span className="text-sm font-medium">Email</span>
                </div>
                <p className="mt-2 text-lg">{profileData.email || 'No email provided'}</p>
              </div>

              <div className="rounded-lg border bg-card/50 p-4 shadow-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar size={16} />
                  <span className="text-sm font-medium">Date of Birth</span>
                </div>
                <div className="relative mt-2 inline-block">
                  <DatePicker 
                    date={profileData.dob} 
                    setDate={handleDateChange}
                    className="w-full max-w-[240px]"
                  />
                  {profileData.age !== null && (
                    <p className="mt-2 text-sm text-muted-foreground">Age: {profileData.age} years</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
} 