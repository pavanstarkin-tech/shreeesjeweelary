import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../firebase';
import { ref, get } from 'firebase/database';
import { DEFAULT_SETTINGS } from '../data/defaultProducts';

const SettingsContext = createContext();

export function useSettings() {
  return useContext(SettingsContext);
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const snapshot = await get(ref(db, 'settings'));
        if (snapshot.exists()) {
          setSettings(snapshot.val());
        }
      } catch (error) {
        console.warn("Could not fetch settings from Firebase, using default settings:", error);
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
