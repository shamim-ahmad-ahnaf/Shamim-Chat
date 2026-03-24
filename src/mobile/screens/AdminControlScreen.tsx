import React, { useState, useEffect } from 'react';
import { Users, Shield, Bell, Database, ChevronRight, Search, Loader2, Trash2, Send, X, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '../components/Header';
import { db, collection, onSnapshot, query, deleteDoc, doc, addDoc } from '../../firebase';

export default function AdminControlScreen() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastContent, setBroadcastContent] = useState('');
  const [sendingBroadcast, setSendingBroadcast] = useState(false);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const [userToDelete, setUserToDelete] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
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
  }, []);

  const fetchLogs = () => {
    setLoadingLogs(true);
    // For now, we'll just show an empty list or mock logs if not implemented
    setLogs([]);
    setShowLogsModal(true);
    setLoadingLogs(false);
  };

  const handleDeleteUser = async (userId: string) => {
    setUserToDelete(userId);
  };

  const confirmDelete = async () => {
    if (!userToDelete) return;
    try {
      await deleteDoc(doc(db, 'users', userToDelete));
      setUserToDelete(null);
    } catch (err) {
      console.error('Failed to delete user', err);
      alert('Failed to delete user');
    }
  };

  const handleSendBroadcast = async () => {
    if (!broadcastContent.trim()) return;
    setSendingBroadcast(true);
    try {
      // In a real app, this might be a cloud function or a special collection
      // For now, we'll just add a message to a 'broadcasts' collection
      await addDoc(collection(db, 'broadcasts'), {
        content: broadcastContent,
        createdAt: new Date().toISOString()
      });
      alert('Broadcast sent successfully!');
      setShowBroadcastModal(false);
      setBroadcastContent('');
    } catch (err) {
      console.error('Failed to send broadcast', err);
      alert('Failed to send broadcast');
    } finally {
      setSendingBroadcast(false);
    }
  };

  const filteredUsers = Array.isArray(users) ? users.filter(u => 
    u.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  ) : [];

  return (
    <div className="flex flex-col h-full bg-zinc-50 overflow-y-auto">
      <Header title="Admin Control" showBack />

      <div className="p-6 space-y-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-3xl border border-zinc-100 shadow-sm">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-3">
              <Users className="w-5 h-5" />
            </div>
            <h4 className="text-2xl font-display font-black text-zinc-900">{Array.isArray(users) ? users.length : 0}</h4>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Total Users</p>
          </div>
          <div className="bg-white p-4 rounded-3xl border border-zinc-100 shadow-sm">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-3">
              <Shield className="w-5 h-5" />
            </div>
            <h4 className="text-2xl font-display font-black text-zinc-900">1</h4>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Active Admins</p>
          </div>
        </div>

        {/* User Management Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-zinc-900">User Management</h3>
            <button className="text-xs font-bold text-primary">View All</button>
          </div>

          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input 
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border border-zinc-100 rounded-2xl text-sm focus:ring-2 focus:ring-primary outline-none transition-all"
            />
          </div>

          <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm overflow-hidden divide-y divide-zinc-50">
            {loading ? (
              <div className="p-10 flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-primary animate-spin" />
              </div>
            ) : filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <div key={user.id} className="p-4 flex items-center justify-between hover:bg-zinc-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-zinc-100 rounded-full flex items-center justify-center text-zinc-400">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <h5 className="text-sm font-bold text-zinc-900">{user.name}</h5>
                      <p className="text-[10px] text-zinc-400 font-medium">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {user.email !== 'shamimahmadahnaf@gmail.com' && (
                      <button 
                        onClick={() => handleDeleteUser(user.id)}
                        className="p-2 text-red-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-10 text-center">
                <p className="text-xs text-zinc-400">No users found</p>
              </div>
            )}
          </div>
        </div>

        {/* System Settings */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-zinc-900">System Settings</h3>
          <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm overflow-hidden divide-y divide-zinc-50">
            <button 
              onClick={() => setShowBroadcastModal(true)}
              className="w-full p-4 flex items-center justify-between hover:bg-zinc-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500">
                  <Bell className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold text-zinc-900">Broadcast Message</span>
              </div>
              <ChevronRight className="w-5 h-5 text-zinc-200" />
            </button>
            <button 
              onClick={fetchLogs}
              className="w-full p-4 flex items-center justify-between hover:bg-zinc-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500">
                  <Database className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold text-zinc-900">System Logs</span>
              </div>
              {loadingLogs ? <Loader2 className="w-4 h-4 text-primary animate-spin" /> : <ChevronRight className="w-5 h-5 text-zinc-200" />}
            </button>
          </div>
        </div>
      </div>

      {/* Broadcast Modal */}
      <AnimatePresence>
        {showBroadcastModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowBroadcastModal(false)}
              className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-sm bg-white rounded-[32px] p-6 shadow-2xl border border-zinc-100"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-display font-black text-zinc-900">Broadcast Message</h3>
                <button onClick={() => setShowBroadcastModal(false)} className="p-2 hover:bg-zinc-50 rounded-full text-zinc-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <textarea 
                value={broadcastContent}
                onChange={(e) => setBroadcastContent(e.target.value)}
                placeholder="Type your message to all users..."
                className="w-full h-32 p-4 bg-zinc-50 border border-zinc-100 rounded-2xl text-sm focus:ring-2 focus:ring-primary outline-none resize-none mb-6"
              />

              <button 
                onClick={handleSendBroadcast}
                disabled={sendingBroadcast || !broadcastContent.trim()}
                className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-all disabled:opacity-50"
              >
                {sendingBroadcast ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Send to All Users
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Logs Modal */}
      <AnimatePresence>
        {showLogsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogsModal(false)}
              className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-sm bg-white rounded-[32px] p-6 shadow-2xl border border-zinc-100 flex flex-col max-h-[80vh]"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-display font-black text-zinc-900">System Logs</h3>
                <button onClick={() => setShowLogsModal(false)} className="p-2 hover:bg-zinc-50 rounded-full text-zinc-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                {logs.map((log) => (
                  <div key={log.id} className="p-3 bg-zinc-50 rounded-2xl border border-zinc-100">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-zinc-900">{log.action}</span>
                      <div className="flex items-center gap-1 text-[10px] text-zinc-400">
                        <Clock className="w-3 h-3" />
                        {new Date(log.time).toLocaleTimeString()}
                      </div>
                    </div>
                    <p className="text-[10px] text-zinc-400 font-medium">By: {log.user}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {userToDelete && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setUserToDelete(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-xs bg-white rounded-[32px] p-8 shadow-2xl text-center"
            >
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-500 mx-auto mb-6">
                <Trash2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-display font-black text-zinc-900 mb-2">Delete User?</h3>
              <p className="text-sm text-zinc-500 mb-8 leading-relaxed">
                This action cannot be undone. All user data will be permanently removed.
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={confirmDelete}
                  className="w-full py-4 bg-red-500 text-white rounded-2xl font-bold text-sm shadow-lg shadow-red-200 active:scale-95 transition-all"
                >
                  Yes, Delete User
                </button>
                <button 
                  onClick={() => setUserToDelete(null)}
                  className="w-full py-4 bg-zinc-100 text-zinc-500 rounded-2xl font-bold text-sm active:scale-95 transition-all"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
