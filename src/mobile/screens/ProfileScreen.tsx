import React, { useState, useEffect } from 'react';
import { User, Shield, LogOut, ChevronRight, Settings, Loader2, Camera, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { auth, db, doc, getDoc, setDoc, updateDoc } from '../../firebase';
import { useFirebase } from '../../context/FirebaseContext';
import Header from '../components/Header';

export default function ProfileScreen() {
  const navigate = useNavigate();
  const { user: currentUser } = useFirebase();
  const [userData, setUserData] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Form state
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [profilePic, setProfilePic] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      if (!currentUser) {
        setLoading(false);
        return;
      }

      try {
        const userRef = doc(db, 'users', currentUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const data = userSnap.data();
          setUserData(data);
          setName(data.name || '');
          setBio(data.bio || '');
          setProfilePic(data.profilePic || '');
        }
      } catch (err) {
        console.error('Failed to fetch profile', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [currentUser]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (limit to 5MB for processing)
      if (file.size > 5 * 1024 * 1024) {
        alert('File is too large. Please select an image under 5MB.');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          // Create a canvas to resize the image
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Max dimensions for profile pic
          const MAX_SIZE = 400;
          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            }
          } else {
            if (height > MAX_SIZE) {
              width *= MAX_SIZE / height;
              height = MAX_SIZE;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          // Convert to compressed base64
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
          setProfilePic(compressedBase64);
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!currentUser) return;
    setSaving(true);
    try {
      const userRef = doc(db, 'users', currentUser.uid);
      
      const updateData: any = {
        name: name.trim(),
        bio: bio.trim(),
      };

      if (profilePic) {
        updateData.profilePic = profilePic;
      }

      await setDoc(userRef, updateData, { merge: true });

      setUserData({ ...userData, ...updateData });
      setIsEditing(false);
      alert('Profile saved successfully!');
    } catch (err) {
      console.error('Failed to update profile', err);
      alert('Failed to save profile. The image might be too large or there was a connection issue.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    if (currentUser) {
      const userRef = doc(db, 'users', currentUser.uid);
      await updateDoc(userRef, { 
        isOnline: false, 
        lastSeen: new Date().toISOString() 
      });
    }
    await auth.signOut();
    navigate('/register');
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-white p-6 text-center">
        <User className="w-16 h-16 text-zinc-200 mb-4" />
        <h2 className="text-xl font-bold text-zinc-900 mb-2">Profile Not Found</h2>
        <p className="text-sm text-zinc-500 mb-6">We couldn't load your profile information.</p>
        <button 
          onClick={() => navigate('/chats')}
          className="px-6 py-3 bg-primary text-white rounded-2xl font-bold"
        >
          Back to Chats
        </button>
      </div>
    );
  }

  const isAdmin = userData?.role === 'admin';

  return (
    <div className="flex flex-col h-full bg-zinc-50 overflow-y-auto">
      <Header 
        title="Profile" 
        showBack 
        actions={
          !isEditing ? (
            <button 
              onClick={() => setIsEditing(true)}
              className="text-xs font-bold text-primary px-4 py-2 hover:bg-primary/5 rounded-xl transition-colors"
            >
              Edit
            </button>
          ) : null
        }
      />

      <div className="p-6 space-y-6">
        {/* User Info Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-zinc-100 flex flex-col items-center text-center">
          <div className="relative mb-4 group">
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary overflow-hidden border-2 border-white shadow-md">
              {profilePic ? (
                <img src={profilePic} alt={name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <User className="w-12 h-12" />
              )}
            </div>
            {isEditing && (
              <label className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <Camera className="w-6 h-6 text-white" />
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleFileChange}
                />
              </label>
            )}
            {isAdmin && !isEditing && (
              <div className="absolute -bottom-1 -right-1 bg-emerald-500 p-1.5 rounded-full border-4 border-white">
                <Shield className="w-4 h-4 text-white" />
              </div>
            )}
          </div>

          {isEditing ? (
            <div className="w-full space-y-4">
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-2">Display Name</label>
                <input 
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-zinc-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary outline-none"
                  placeholder="Your Name"
                />
              </div>
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-2">Bio</label>
                <textarea 
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-4 py-3 bg-zinc-50 border-none rounded-2xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none min-h-[100px] resize-none"
                  placeholder="Tell us about yourself..."
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => setIsEditing(false)}
                  className="flex-1 py-3 bg-zinc-100 text-zinc-600 rounded-2xl font-bold text-sm hover:bg-zinc-200 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 py-3 bg-primary text-white rounded-2xl font-bold text-sm hover:bg-primary-dark transition-colors flex items-center justify-center gap-2"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  Save Changes
                </button>
              </div>
            </div>
          ) : (
            <>
              <h2 className="text-xl font-display font-black text-zinc-900">{userData.name || 'User'}</h2>
              <p className="text-sm text-zinc-400 font-medium mb-2">{userData.email}</p>
              {userData.bio && (
                <p className="text-sm text-zinc-500 font-medium max-w-[250px] leading-relaxed italic">
                  "{userData.bio}"
                </p>
              )}
              
              <div className="mt-4 flex gap-2">
                {isAdmin && (
                  <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-emerald-100 text-emerald-600">
                    Super Admin
                  </span>
                )}
                <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-zinc-100 text-zinc-400">
                  Free Member
                </span>
              </div>
            </>
          )}
        </div>

        {/* Menu Items */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-zinc-100 divide-y divide-zinc-50">
          <button 
            onClick={() => navigate('/settings')}
            className="w-full p-6 flex items-center justify-between hover:bg-zinc-50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-400">
                <Settings className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-zinc-900">Settings</span>
            </div>
            <ChevronRight className="w-5 h-5 text-zinc-200" />
          </button>

          <button 
            onClick={() => navigate('/privacy')}
            className="w-full p-6 flex items-center justify-between hover:bg-zinc-50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-400">
                <Shield className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-zinc-900">Privacy & Security</span>
            </div>
            <ChevronRight className="w-5 h-5 text-zinc-200" />
          </button>

          {isAdmin && (
            <button 
              onClick={() => navigate('/admin')}
              className="w-full p-6 flex items-center justify-between hover:bg-zinc-50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                  <Shield className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold text-zinc-900">Admin Control</span>
              </div>
              <ChevronRight className="w-5 h-5 text-zinc-200" />
            </button>
          )}
        </div>

        <p className="text-center text-[10px] text-zinc-300 uppercase tracking-widest font-bold">
          Version 1.0.0 • SHAMIM CHAT
        </p>
      </div>
    </div>
  );
}
