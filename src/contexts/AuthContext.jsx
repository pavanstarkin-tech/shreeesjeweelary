import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { ref, get, set, update } from 'firebase/database';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null); // 'admin' or 'user'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        const isAdminEmail = user.email && user.email.toLowerCase().includes('admin');
        const storedRole = localStorage.getItem(`role_${user.uid}`);
        let role = storedRole || (isAdminEmail ? 'admin' : 'user');

        try {
          const userRef = ref(db, `users/${user.uid}`);
          const snapshot = await get(userRef);
          if (snapshot.exists() && snapshot.val()?.role) {
            role = snapshot.val().role;
          } else {
            // Save user to Realtime DB so they show in Admin Panel Registered Users
            await set(userRef, {
              email: user.email || 'user@example.com',
              role: role,
              createdAt: new Date().toISOString()
            });
          }
        } catch (error) {
          console.warn("Could not sync user role to Realtime DB:", error);
        }

        localStorage.setItem(`role_${user.uid}`, role);
        setUserRole(role);
      } else {
        setUserRole(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const setRoleOverride = (role) => {
    setUserRole(role);
    if (currentUser) {
      localStorage.setItem(`role_${currentUser.uid}`, role);
    }
  };

  const value = {
    currentUser,
    userRole,
    setUserRole: setRoleOverride
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
