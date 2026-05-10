import React, { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';
import { useAuthStore } from '../../store/useAuthStore';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setLoading } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          if (user.email === 'akahmed080@gmail.com') {
             setUser(user, 'admin');
             return;
          }

          const adminConfigDoc = await getDoc(doc(db, 'admins', 'config'));
          if (adminConfigDoc.exists()) {
             const emails = adminConfigDoc.data().emails || [];
             if (emails.includes(user.email || '')) {
                setUser(user, 'admin');
                return;
             }
          }

          const userDocRef = doc(db, 'users', user.uid);
          const userDoc = await getDoc(userDocRef);
          
          if (userDoc.exists()) {
            setUser(user, userDoc.data().role || 'user');
          } else {
            // Self-repair: Ensure user doc exists in Firestore
            await setDoc(userDocRef, {
              email: user.email,
              role: 'user',
              createdAt: serverTimestamp()
            });
            setUser(user, 'user');
          }
        } catch (error) {
          console.error("Error fetching user role:", error);
          setUser(user, 'user');
        }
      } else {
        setUser(null, null);
      }
    });

    return () => unsubscribe();
  }, [setUser]);

  return <>{children}</>;
}
