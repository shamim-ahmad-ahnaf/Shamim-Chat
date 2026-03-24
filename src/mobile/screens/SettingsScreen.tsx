import React, { useState } from 'react';
import { Bell, Moon, Globe, Shield, Smartphone, ChevronRight, Check, X, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '../components/Header';

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState('English');
  const [securityLock, setSecurityLock] = useState('Off');
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const languages = ['English', 'Bengali', 'Spanish', 'French', 'Arabic'];
  const securityOptions = ['Off', 'PIN', 'Fingerprint', 'Face ID'];

  const handleReset = () => {
    setNotifications(true);
    setDarkMode(false);
    setLanguage('English');
    setSecurityLock('Off');
    setShowResetConfirm(false);
    alert('All settings have been reset to default.');
  };

  const settingsGroups = [
    {
      title: "General",
      items: [
        { icon: <Bell className="w-5 h-5" />, title: "Notifications", type: "toggle", value: notifications, setter: setNotifications },
        { icon: <Moon className="w-5 h-5" />, title: "Dark Mode", type: "toggle", value: darkMode, setter: setDarkMode },
        { icon: <Globe className="w-5 h-5" />, title: "Language", type: "link", value: language, onClick: () => setShowLanguageModal(true) },
      ]
    },
    {
      title: "App Settings",
      items: [
        { icon: <Smartphone className="w-5 h-5" />, title: "Data Usage", type: "link", onClick: () => alert('Data Usage details coming soon!') },
        { icon: <Shield className="w-5 h-5" />, title: "Security Lock", type: "link", value: securityLock, onClick: () => setShowSecurityModal(true) },
      ]
    }
  ];

  return (
    <div className="flex flex-col h-full bg-zinc-50 overflow-y-auto">
      <Header title="Settings" showBack />

      <div className="p-6 space-y-8">
        {settingsGroups.map((group, idx) => (
          <div key={idx} className="space-y-4">
            <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest px-2">{group.title}</h3>
            <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm overflow-hidden divide-y divide-zinc-50">
              {group.items.map((item, i) => (
                <div 
                  key={i} 
                  className="p-4 flex items-center justify-between hover:bg-zinc-50 transition-colors cursor-pointer"
                  onClick={() => item.type === 'link' && item.onClick && item.onClick()}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-400">
                      {item.icon}
                    </div>
                    <span className="text-sm font-bold text-zinc-900">{item.title}</span>
                  </div>
                  
                  {item.type === 'toggle' ? (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        item.setter && item.setter(!item.value);
                      }}
                      className={`w-12 h-6 rounded-full transition-all relative ${item.value ? 'bg-primary' : 'bg-zinc-200'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${item.value ? 'left-7' : 'left-1'}`} />
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      {item.value && <span className="text-xs text-zinc-400 font-medium">{item.value}</span>}
                      <ChevronRight className="w-4 h-4 text-zinc-300" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="pt-4">
          <button 
            onClick={() => setShowResetConfirm(true)}
            className="w-full py-4 bg-white border border-red-100 text-red-500 rounded-2xl font-bold text-sm hover:bg-red-50 transition-colors"
          >
            Reset All Settings
          </button>
        </div>
      </div>

      {/* Language Modal */}
      <AnimatePresence>
        {showLanguageModal && (
          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-0 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLanguageModal(false)}
              className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="relative w-full max-w-sm bg-white rounded-t-[32px] sm:rounded-[32px] p-6 shadow-2xl border border-zinc-100"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-display font-black text-zinc-900">Select Language</h3>
                <button onClick={() => setShowLanguageModal(false)} className="p-2 hover:bg-zinc-50 rounded-full text-zinc-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-2">
                {languages.map((lang) => (
                  <button 
                    key={lang}
                    onClick={() => {
                      setLanguage(lang);
                      setShowLanguageModal(false);
                    }}
                    className={`w-full p-4 rounded-2xl flex items-center justify-between transition-all ${language === lang ? 'bg-primary/5 border-primary/10' : 'hover:bg-zinc-50 border-transparent'} border`}
                  >
                    <span className={`text-sm font-bold ${language === lang ? 'text-primary' : 'text-zinc-900'}`}>{lang}</span>
                    {language === lang && <Check className="w-4 h-4 text-primary" />}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Security Modal */}
      <AnimatePresence>
        {showSecurityModal && (
          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-0 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSecurityModal(false)}
              className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="relative w-full max-w-sm bg-white rounded-t-[32px] sm:rounded-[32px] p-6 shadow-2xl border border-zinc-100"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-display font-black text-zinc-900">Security Lock</h3>
                <button onClick={() => setShowSecurityModal(false)} className="p-2 hover:bg-zinc-50 rounded-full text-zinc-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-2">
                {securityOptions.map((opt) => (
                  <button 
                    key={opt}
                    onClick={() => {
                      setSecurityLock(opt);
                      setShowSecurityModal(false);
                    }}
                    className={`w-full p-4 rounded-2xl flex items-center justify-between transition-all ${securityLock === opt ? 'bg-primary/5 border-primary/10' : 'hover:bg-zinc-50 border-transparent'} border`}
                  >
                    <span className={`text-sm font-bold ${securityLock === opt ? 'text-primary' : 'text-zinc-900'}`}>{opt}</span>
                    {securityLock === opt && <Check className="w-4 h-4 text-primary" />}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reset Confirmation Modal */}
      <AnimatePresence>
        {showResetConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowResetConfirm(false)}
              className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-xs bg-white rounded-[32px] p-8 shadow-2xl border border-zinc-100 text-center"
            >
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-500 mx-auto mb-6">
                <RotateCcw className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-display font-black text-zinc-900 mb-2">Reset Settings?</h3>
              <p className="text-sm text-zinc-400 mb-8">This will restore all settings to their default values.</p>
              
              <div className="space-y-3">
                <button 
                  onClick={handleReset}
                  className="w-full py-4 bg-red-500 text-white rounded-2xl font-bold text-sm hover:bg-red-600 transition-colors"
                >
                  Yes, Reset All
                </button>
                <button 
                  onClick={() => setShowResetConfirm(false)}
                  className="w-full py-4 bg-zinc-100 text-zinc-900 rounded-2xl font-bold text-sm hover:bg-zinc-200 transition-colors"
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
