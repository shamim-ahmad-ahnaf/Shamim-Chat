import React from 'react';
import { useLocation, Navigate } from 'react-router-dom';
import ChatListScreen from '../screens/ChatListScreen';

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const location = useLocation();
  const isChatDetail = location.pathname.startsWith('/chat/');

  return (
    <div className="flex h-screen w-full bg-white overflow-hidden">
      {/* Desktop Sidebar / Mobile Chat List */}
      <div className={`
        ${isChatDetail ? 'hidden md:flex' : 'flex'} 
        w-full md:w-[350px] lg:w-[400px] border-r border-zinc-100 flex-col
      `}>
        <ChatListScreen />
      </div>

      {/* Desktop Main Content / Mobile Chat Detail */}
      <div className={`
        ${isChatDetail ? 'flex' : 'hidden md:flex'} 
        flex-1 flex-col relative bg-zinc-50
      `}>
        {children || (
          <div className="flex-1 flex items-center justify-center text-zinc-400">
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
        )}
      </div>
    </div>
  );
}
