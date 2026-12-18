import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS } from '../data/translations';
import { getClinics } from '../services/clinicService';
import { getFavoritesSync, saveFavoritesSync } from '../services/bookingService';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('smilecare_theme') || 'dark';
    } catch {
      return 'dark';
    }
  });

  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('smilecare_lang') || 'en';
    } catch {
      return 'en';
    }
  });

  const [clinics, setClinics] = useState([]);
  const [clinicsLoading, setClinicsLoading] = useState(true);
  const [favorites, setFavorites] = useState(() => getFavoritesSync());
  const [toasts, setToasts] = useState([]);
  const [focusedClinicId, setFocusedClinicId] = useState(null);
  const [selectedClinicModal, setSelectedClinicModal] = useState(null);
  const [directoryFilterPreset, setDirectoryFilterPreset] = useState({
    area: 'All',
    service: 'All',
    searchQuery: '',
  });

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('smilecare_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang === 'kn' ? 'kn' : 'en';
    try {
      localStorage.setItem('smilecare_lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const refreshClinics = useCallback(async () => {
    setClinicsLoading(true);
    const data = await getClinics();
    setClinics(data);
    setClinicsLoading(false);
  }, []);

  useEffect(() => {
    refreshClinics();
  }, [refreshClinics]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleFavorite = useCallback(
    (clinicId, clinicName) => {
      setFavorites((prev) => {
        const exists = prev.includes(clinicId);
        const next = exists ? prev.filter((id) => id !== clinicId) : [...prev, clinicId];
        saveFavoritesSync(next);
        addToast(
          exists
            ? `Removed ${clinicName || 'clinic'} from saved clinics`
            : `Saved ${clinicName || 'clinic'} to favorites`,
          exists ? 'info' : 'success'
        );
        return next;
      });
    },
    [addToast]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === 'en' ? 'kn' : 'en'));
  }, []);

  const scrollToSection = useCallback((sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const focusClinicOnMap = useCallback(
    (clinicId) => {
      setFocusedClinicId(clinicId);
      scrollToSection('map');
    },
    [scrollToSection]
  );

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        lang,
        setLang,
        toggleLang,
        t,
        clinics,
        clinicsLoading,
        refreshClinics,
        favorites,
        toggleFavorite,
        toasts,
        addToast,
        removeToast,
        focusedClinicId,
        setFocusedClinicId,
        focusClinicOnMap,
        selectedClinicModal,
        setSelectedClinicModal,
        directoryFilterPreset,
        setDirectoryFilterPreset,
        scrollToSection,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
