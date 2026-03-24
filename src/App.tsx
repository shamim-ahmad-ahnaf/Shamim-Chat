import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import RegisterScreen from './mobile/screens/RegisterScreen';
import ChatListScreen from './mobile/screens/ChatListScreen';
import ChatDetailScreen from './mobile/screens/ChatDetailScreen';
import ProfileScreen from './mobile/screens/ProfileScreen';
import AdminControlScreen from './mobile/screens/AdminControlScreen';
import SettingsScreen from './mobile/screens/SettingsScreen';
import PrivacySecurityScreen from './mobile/screens/PrivacySecurityScreen';
import MainLayout from './mobile/components/MainLayout';
import { FirebaseProvider, useFirebase } from './context/FirebaseContext';
import { SocketProvider } from './context/SocketContext';
import { ErrorBoundary } from './components/ErrorBoundary';

function AppRoutes() {
  const { user, loading } = useFirebase();

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Router>
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/register" element={!user ? <RegisterScreen /> : <Navigate to="/chats" replace />} />
            <Route path="/profile" element={user ? <ProfileScreen /> : <Navigate to="/register" replace />} />
            <Route path="/admin" element={user ? <AdminControlScreen /> : <Navigate to="/register" replace />} />
            <Route path="/settings" element={user ? <SettingsScreen /> : <Navigate to="/register" replace />} />
            <Route path="/privacy" element={user ? <PrivacySecurityScreen /> : <Navigate to="/register" replace />} />
            
            {/* Responsive Layout for Chats */}
            <Route path="/chats" element={
              user ? (
                <MainLayout>
                  <div className="hidden md:flex flex-1 items-center justify-center text-zinc-400">
                    <div className="text-center">
                      <div className="w-20 h-20 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                      </div>
                      <h2 className="text-lg font-bold text-zinc-900">Select a chat to start</h2>
                      <p className="text-sm">Choose from your existing conversations</p>
                    </div>
                  </div>
                </MainLayout>
              ) : <Navigate to="/register" replace />
            } />
            
            <Route path="/chat/:id" element={
              user ? (
                <MainLayout>
                  <ChatDetailScreen />
                </MainLayout>
              ) : <Navigate to="/register" replace />
            } />
            
            <Route path="/" element={<Navigate to="/chats" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </Router>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <SocketProvider>
          <AppRoutes />
        </SocketProvider>
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
