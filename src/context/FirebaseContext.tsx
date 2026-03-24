import React, { createContext, useContext, useEffect, useState, ReactNode, useRef } from 'react';
import { auth, db, onAuthStateChanged, doc, getDoc, setDoc, FirebaseUser, signInAnonymously } from '../firebase';

interface FirebaseContextType {
  user: FirebaseUser | null;
  loading: boolean;
  isAuthReady: boolean;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const isFinishedRef = useRef(false);

  useEffect(() => {
    // Safety timeout to ensure the app eventually loads even if Firebase hangs
    const safetyTimeout = setTimeout(() => {
      if (!isFinishedRef.current) {
        console.warn('Firebase initialization timed out, forcing load state');
        isFinishedRef.current = true;
        setLoading(false);
        setIsAuthReady(true);
      }
    }, 10000);

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (isFinishedRef.current) return;
      
      let currentUser = firebaseUser;

      if (currentUser) {
        try {
          // Check if this is the admin session (Shamim)
          // We use a localStorage flag to persist admin status for the owner
          // Also check for the specific name if anonymous
          const isAdminSession = 
            localStorage.getItem('is_admin_session') === 'true' || 
            currentUser.email === 'shamimahmadahnaf@gmail.com';
          
          if (currentUser.email === 'shamimahmadahnaf@gmail.com') {
            localStorage.setItem('is_admin_session', 'true');
          }

          setUser(currentUser);
          
          // Ensure user document exists in Firestore
          const userRef = doc(db, 'users', currentUser.uid);
          const userSnap = await getDoc(userRef);
          
          if (!userSnap.exists()) {
            // If it's a new user, check if we should grant admin role
            // We'll also check for a special name "Shamim Ahmad Ahnaf" to bootstrap
            const isShamim = isAdminSession;
            
            await setDoc(userRef, {
              name: currentUser.displayName || (isShamim ? 'Shamim Ahmad Ahnaf' : `Guest ${currentUser.uid.slice(0, 4)}`),
              email: currentUser.email || (isShamim ? 'shamimahmadahnaf@gmail.com' : `guest_${currentUser.uid.slice(0, 8)}@example.com`),
              profilePic: currentUser.photoURL || (isShamim ? 'https://api.dicebear.com/7.x/avataaars/svg?seed=Shamim' : `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser.uid}`),
              role: isShamim ? 'admin' : 'user',
              createdAt: new Date().toISOString(),
              isOnline: true,
              lastSeen: new Date().toISOString()
            });
          } else {
            // If user exists, check if they are Shamim and update role if needed
            const userData = userSnap.data();
            if (isAdminSession && userData.role !== 'admin') {
              await setDoc(userRef, { role: 'admin' }, { merge: true });
            }
            
            // Update online status
            await setDoc(userRef, { 
              isOnline: true, 
              lastSeen: new Date().toISOString() 
            }, { merge: true });
          }
        } catch (err) {
          console.error('Firestore user initialization failed', err);
        }
      } else {
        setUser(null);
      }
      
      if (!isFinishedRef.current) {
        clearTimeout(safetyTimeout);
        isFinishedRef.current = true;
        setIsAuthReady(true);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <FirebaseContext.Provider value={{ user, loading, isAuthReady }}>
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
}
