import React, { useState } from 'react';
import { Shield, Lock, Eye, Key, Smartphone, ChevronRight, CheckCircle2, User, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '../components/Header';

export default function PrivacySecurityScreen() {
  const [lastSeen, setLastSeen] = useState('Everyone');
  const [profilePhoto, setProfilePhoto] = useState('My Contacts');
  const [readReceipts, setReadReceipts] = useState('On');
  const [twoStep, setTwoStep] = useState('Off');
  
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const privacyOptions = {
    'Last Seen': ['Everyone', 'My Contacts', 'Nobody'],
    'Profile Photo': ['Everyone', 'My Contacts', 'Nobody'],
    'Read Receipts': ['On', 'Off'],
    'Two-Step Verification': ['On', 'Off'],
  };

  const handleOptionSelect = (title: string, value: string) => {
    if (title === 'Last Seen') setLastSeen(value);
    if (title === 'Profile Photo') setProfilePhoto(value);
    if (title === 'Read Receipts') setReadReceipts(value);
    if (title === 'Two-Step Verification') setTwoStep(value);
    setActiveModal(null);
  };

  const securityGroups = [
    {
      title: "Privacy",
      items: [
        { icon: <Eye className="w-5 h-5" />, title: "Last Seen", value: lastSeen, onClick: () => setActiveModal('Last Seen') },
        { icon: <User className="w-5 h-5" />, title: "Profile Photo", value: profilePhoto, onClick: () => setActiveModal('Profile Photo') },
        { icon: <Lock className="w-5 h-5" />, title: "Read Receipts", value: readReceipts, onClick: () => setActiveModal('Read Receipts') },
      ]
    },
    {
      title: "Security",
      items: [
        { icon: <Shield className="w-5 h-5" />, title: "Two-Step Verification", value: twoStep, onClick: () => setActiveModal('Two-Step Verification') },
        { icon: <Key className="w-5 h-5" />, title: "Change Password", value: "", onClick: () => alert('Change Password feature coming soon!') },
        { icon: <Smartphone className="w-5 h-5" />, title: "Active Sessions", value: "2 Devices", onClick: () => alert('Active Sessions: \n1. iPhone 15 Pro (Current)\n2. MacBook Pro M3') },
      ]
    }
  ];

  return (
    <div className="flex flex-col h-full bg-zinc-50 overflow-y-auto">
      <Header title="Privacy & Security" showBack />

      <div className="p-6 space-y-8">
        <div className="bg-primary/5 p-6 rounded-3xl border border-primary/10 flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-zinc-900">End-to-End Encrypted</h4>
            <p className="text-[10px] text-zinc-400 font-medium">Your messages and calls are secured.</p>
          </div>
        </div>

        {securityGroups.map((group, idx) => (
          <div key={idx} className="space-y-4">
            <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest px-2">{group.title}</h3>
            <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm overflow-hidden divide-y divide-zinc-50">
              {group.items.map((item, i) => (
                <button 
                  key={i} 
                  onClick={item.onClick}
                  className="w-full p-4 flex items-center justify-between hover:bg-zinc-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-400">
                      {item.icon}
                    </div>
                    <span className="text-sm font-bold text-zinc-900">{item.title}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.value && <span className="text-xs text-zinc-400 font-medium">{item.value}</span>}
                    <ChevronRight className="w-4 h-4 text-zinc-300" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className="p-4 bg-zinc-100/50 rounded-2xl">
          <p className="text-[10px] text-zinc-400 text-center leading-relaxed">
            SHAMIM CHAT uses state-of-the-art encryption to ensure your private conversations stay private. 
            We never share your data with third parties.
          </p>
        </div>
      </div>

      {/* Settings Modal */}
      <AnimatePresence>
        {activeModal && (
          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-0 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModal(null)}
              className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="relative w-full max-w-sm bg-white rounded-t-[32px] sm:rounded-[32px] p-6 shadow-2xl border border-zinc-100"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-display font-black text-zinc-900">{activeModal}</h3>
                <button onClick={() => setActiveModal(null)} className="p-2 hover:bg-zinc-50 rounded-full text-zinc-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-2">
                {(privacyOptions[activeModal as keyof typeof privacyOptions] || []).map((opt) => {
                  const currentValue = 
                    activeModal === 'Last Seen' ? lastSeen :
                    activeModal === 'Profile Photo' ? profilePhoto :
                    activeModal === 'Read Receipts' ? readReceipts :
                    activeModal === 'Two-Step Verification' ? twoStep : '';
                  
                  return (
                    <button 
                      key={opt}
                      onClick={() => handleOptionSelect(activeModal!, opt)}
                      className={`w-full p-4 rounded-2xl flex items-center justify-between transition-all ${currentValue === opt ? 'bg-primary/5 border-primary/10' : 'hover:bg-zinc-50 border-transparent'} border`}
                    >
                      <span className={`text-sm font-bold ${currentValue === opt ? 'text-primary' : 'text-zinc-900'}`}>{opt}</span>
                      {currentValue === opt && <Check className="w-4 h-4 text-primary" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
