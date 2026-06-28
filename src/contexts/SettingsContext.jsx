import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../firebase';
import { ref, get } from 'firebase/database';

const SettingsContext = createContext();

export function useSettings() {
  return useContext(SettingsContext);
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({
    goldRate22k: 0,
    goldRate24k: 0,
    contact: {
      phone: '',
      email: '',
      address: ''
    },
    whatsapp: {
      enabled: false,
      number: ''
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const snapshot = await get(ref(db, 'settings'));
        if (snapshot.exists()) {
          setSettings(snapshot.val());
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, setSettings }}>
      {!loading && children}
    </SettingsContext.Provider>
  );
}
