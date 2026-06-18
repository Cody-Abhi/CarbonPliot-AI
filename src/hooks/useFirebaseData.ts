import { useState, useEffect } from 'react';
import { collection, query, limit, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';

export interface FirebaseState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  isEmpty: boolean;
}

/**
 * Custom hook to fetch the list of public profiles for the leaderboard with real-time sync
 */
export function useCommunityProfiles() {
  const [state, setState] = useState<FirebaseState<any[]>>({
    data: [],
    loading: true,
    error: null,
    isEmpty: false,
  });

  useEffect(() => {
    let unsubscribeSnapshot: (() => void) | null = null;

    const unsubscribeAuth = auth.onAuthStateChanged((firebaseUser) => {
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
        unsubscribeSnapshot = null;
      }

      if (firebaseUser) {
        setState(prev => ({ ...prev, loading: true, error: null }));
        const profilesRef = collection(db, 'profiles');
        const q = query(profilesRef, limit(100));

        unsubscribeSnapshot = onSnapshot(q, (querySnapshot) => {
          const loaded: any[] = [];
          querySnapshot.forEach((docSnapshot) => {
            loaded.push({
              id: docSnapshot.id,
              ...docSnapshot.data(),
            });
          });

          setState({
            data: loaded,
            loading: false,
            error: null,
            isEmpty: loaded.length === 0,
          });
        }, (err: any) => {
          console.error("Error subscribing to community profiles from Firestore:", err);
          setState({
            data: [],
            loading: false,
            error: err?.message || String(err),
            isEmpty: true,
          });
        });
      } else {
        // Safe fallback for Offline/Guest preview sessions: no queries executed
        setState({
          data: [],
          loading: false,
          error: null,
          isEmpty: true,
        });
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeSnapshot) {
        (unsubscribeSnapshot as () => void)();
      }
    };
  }, []);

  return state;
}

/**
 * Custom hook to load any user's personal subcollections with real-time sync
 */
export function useUserSubcollection<T>(subcollectionName: 'logs' | 'missions' | 'badges') {
  const [state, setState] = useState<FirebaseState<T[]>>({
    data: [],
    loading: true,
    error: null,
    isEmpty: false,
  });

  useEffect(() => {
    let unsubscribeSnapshot: (() => void) | null = null;

    const unsubscribeAuth = auth.onAuthStateChanged((firebaseUser) => {
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
        unsubscribeSnapshot = null;
      }

      if (firebaseUser) {
        setState(prev => ({ ...prev, loading: true, error: null }));
        const colRef = collection(db, 'users', firebaseUser.uid, subcollectionName);

        unsubscribeSnapshot = onSnapshot(colRef, (querySnapshot) => {
          const loaded: T[] = [];
          querySnapshot.forEach((docSnapshot) => {
            loaded.push(docSnapshot.data() as T);
          });

          setState({
            data: loaded,
            loading: false,
            error: null,
            isEmpty: loaded.length === 0,
          });
        }, (err: any) => {
          console.error(`Error subscribing to personal subcollection ${subcollectionName}:`, err);
          setState({
            data: [],
            loading: false,
            error: err?.message || String(err),
            isEmpty: true,
          });
        });
      } else {
        setState({
          data: [],
          loading: false,
          error: "User is not authenticated.",
          isEmpty: true,
        });
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeSnapshot) {
        (unsubscribeSnapshot as () => void)();
      }
    };
  }, [subcollectionName]);

  return state;
}
