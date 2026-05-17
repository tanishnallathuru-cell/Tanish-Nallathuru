import { useState, useEffect } from 'react';
import { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { UserProfile } from '../types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      if (u) {
        // Setup snapshot listener
        unsubscribeProfile = onSnapshot(doc(db, 'users', u.uid), async (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data();
            const profileData: UserProfile = {
              uid: data.uid,
              displayName: data.displayName || 'User',
              email: data.email || '',
              photoURL: data.photoURL || '',
              goals: data.goals || {
                steps: 10000,
                calories: 2000,
                sleepHours: 8,
                water: 2000
              },
              subscriptionStatus: data.subscriptionStatus || 'free',
              trialStartDate: data.trialStartDate || new Date().toISOString(),
              points: data.points || 0,
              isAdmin: data.email === 'tanishnallathuru@gmail.com'
            };
            setProfile(profileData);
          } else {
            // Initialize profile if it doesn't exist
            const newProfile: UserProfile = {
              uid: u.uid,
              displayName: u.displayName || 'User',
              email: u.email || '',
              photoURL: u.photoURL || '',
              goals: {
                steps: 10000,
                calories: 2000,
                sleepHours: 8,
                water: 2000
              },
              subscriptionStatus: 'free',
              trialStartDate: new Date().toISOString(),
              points: 0,
              isAdmin: u.email === 'tanishnallathuru@gmail.com'
            };
            await setDoc(doc(db, 'users', u.uid), newProfile);
            // No need to manually setProfile, onSnapshot will fire
          }
          setLoading(false);
        });
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  return { user, profile, loading, loginWithGoogle, logout };
}
