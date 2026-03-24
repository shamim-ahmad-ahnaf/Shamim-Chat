import React, { useState, useEffect } from 'react';
import { Search, LogOut, User, Loader2, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { motion } from 'framer-motion';
import { auth, db, collection, onSnapshot, query, where, doc, updateDoc } from '../../firebase';
import { useFirebase } from '../../context/FirebaseContext';

export default function ChatListScreen() {
  const navigate = useNavigate();
  const { user: currentUser } = useFirebase();
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      // If for some reason we don't have a user yet, don't hang the loader indefinitely
      const timer = setTimeout(() => setLoading(false), 2000);
      return () => clearTimeout(timer);
    }

    // Listen for all users except current user
    // Using uid for exclusion is more reliable than email for anonymous users
    const q = query(collection(db, 'users'), where('__name__', '!=', currentUser.uid));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUsers(usersList);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching users:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const formatLastSeen = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return date.toLocaleDateString();
  };

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col h-full bg-white relative"
    >
      <Header 
        title="SHAMIM CHAT" 
        showLogo
        subtitle={`${users.length} people available`}
        actions={
          <div className="flex items-center gap-1">
            <button 
              onClick={() => navigate('/profile')}
              className="p-2 hover:bg-zinc-50 rounded-full transition-colors text-zinc-500"
            >
              <User className="w-5 h-5" />
            </button>
          </div>
        }
      />

      <div className="px-4 py-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search messages..."
            className="w-full pl-10 pr-4 py-2.5 bg-zinc-100 border-none rounded-2xl text-sm focus:ring-2 focus:ring-primary outline-none transition-all"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center p-8">
            <Loader2 className="w-6 h-6 text-primary animate-spin" />
          </div>
        ) : filteredUsers.length > 0 ? (
          filteredUsers.map((u) => {
            return (
              <div
                key={u.id}
                onClick={() => navigate(`/chat/${u.id}`)}
                className="px-4 py-4 flex items-center gap-4 cursor-pointer hover:bg-zinc-50 transition-all border-b border-zinc-50 active:bg-zinc-100"
              >
                <div className="relative">
                  <img
                    src={u.profilePic || `https://picsum.photos/seed/${u.name}/100/100`}
                    alt={u.name}
                    className="w-14 h-14 rounded-full object-cover border border-zinc-100 shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                  {u.isOnline && (
                    <div className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full shadow-sm" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-bold text-zinc-900 truncate">{u.name}</h3>
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${u.isOnline ? 'text-emerald-500' : 'text-zinc-400'}`}>
                      {u.isOnline ? 'Online' : u.lastSeen ? `Last seen ${formatLastSeen(u.lastSeen)}` : 'Offline'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-zinc-500 truncate font-medium flex-1 mr-2">
                      {u.bio || 'Available'}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center p-8 text-zinc-400 text-sm">
            No users found
          </div>
        )}
      </div>

      <button 
        onClick={() => alert('Search for users to start a chat!')}
        className="absolute bottom-6 right-6 w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-lg hover:bg-primary-dark transition-all active:scale-90"
      >
        <Plus className="w-6 h-6" />
      </button>
    </motion.div>
  );
}
