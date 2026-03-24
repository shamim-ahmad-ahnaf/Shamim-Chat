import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useFirebase } from './FirebaseContext';
import { db, doc, updateDoc } from '../firebase';

interface SocketContextType {
  socket: Socket | null;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { user } = useFirebase();
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const newSocket = io(window.location.origin);
    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  useEffect(() => {
    if (socket && user) {
      socket.emit('user_online', user.uid);

      // Update Firestore when other users' status changes
      socket.on('user_status_change', async (data: { userId: string, isOnline: boolean, lastSeen?: string }) => {
        try {
          const userRef = doc(db, 'users', data.userId);
          await updateDoc(userRef, {
            isOnline: data.isOnline,
            ...(data.lastSeen && { lastSeen: data.lastSeen })
          });
        } catch (err) {
          console.error('Failed to update user status from socket', err);
        }
      });
    }

    return () => {
      if (socket) {
        socket.off('user_status_change');
      }
    };
  }, [socket, user]);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
}
