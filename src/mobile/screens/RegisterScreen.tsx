import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, User, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { auth, signInAnonymously, db, doc, setDoc } from '../../firebase';
import Logo from '../components/Logo';

export default function RegisterScreen() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnonymousLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const cred = await signInAnonymously(auth);
      const user = cred.user;
      
      const isShamim = name.trim().toLowerCase() === 'shamim ahmad ahnaf';
      if (isShamim) {
        localStorage.setItem('is_admin_session', 'true');
      }

      // Initialize user document with the entered name
      await setDoc(doc(db, 'users', user.uid), {
        name: name.trim(),
        email: isShamim ? 'shamimahmadahnaf@gmail.com' : `guest_${user.uid.slice(0, 8)}@example.com`,
        profilePic: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
        role: isShamim ? 'admin' : 'user',
        createdAt: new Date().toISOString(),
        isOnline: true,
        lastSeen: new Date().toISOString()
      });

      navigate('/chats');
    } catch (err: any) {
      console.error('Anonymous login error:', err);
      setError('Failed to start chat. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="flex flex-col h-full bg-white px-8 py-12 overflow-y-auto"
    >
      <div className="flex flex-col items-center mb-12">
        <div className="mb-6">
          <Logo className="w-20 h-20" />
        </div>
        <h1 className="text-3xl font-black text-zinc-900 mb-2">SHAMIM CHAT</h1>
        <p className="text-sm text-zinc-400 font-medium">Enter your name to start chatting</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-xs text-red-600 font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleAnonymousLogin} className="space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-2">Your Name</label>
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input 
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-zinc-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
              placeholder="e.g. John Doe"
              autoFocus
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:scale-100"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              Start Chatting
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </form>

      <div className="mt-auto pt-12 text-center text-xs text-zinc-400">
        <p>By entering, you agree to our terms and conditions.</p>
      </div>
    </motion.div>
  );
}
