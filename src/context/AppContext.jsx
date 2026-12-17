import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getVariant } from '../data/cars';

const AppContext = createContext(null);

const storeGet = (key, fallback) => {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? JSON.parse(val) : fallback;
  } catch {
    return fallback;
  }
};

const storeSet = (key, val) => {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage quota errors
  }
};

export const MAX_COMPARE = 4;

export function AppProvider({ children }) {
  const [city, setCityState] = useState(() => storeGet('c1_city', 'Hyderabad'));
  const [favs, setFavs] = useState(() => new Set(storeGet('c1_favs', [])));
  const [compare, setCompareState] = useState(() =>
    storeGet('c1_cmp', []).filter((id) => Boolean(getVariant(id))).slice(0, MAX_COMPARE)
  );
  const [theme, setThemeState] = useState(() => {
    try {
      return localStorage.getItem('c1_theme') || 'dark';
    } catch {
      return 'dark';
    }
  });
  const [toastMsg, setToastMsg] = useState(null);
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [leadModal, setLeadModal] = useState(null); // { title: string, subtitle?: string } | null
  const [imageViewer, setImageViewer] = useState(null); // { images: [{ src, part?, cat?, credit? }], index: number, title?: string } | null

  const showToast = useCallback((msg) => {
    setToastMsg({ text: msg, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2800);
    return () => clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light' || theme === 'dark') {
      root.setAttribute('data-theme', theme);
    } else {
      root.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem('c1_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const setCity = useCallback(
    (newCity) => {
      setCityState(newCity);
      storeSet('c1_city', newCity);
      setCityModalOpen(false);
      showToast(`City set to ${newCity}`);
    },
    [showToast]
  );

  const toggleFav = useCallback(
    (modelId, modelName) => {
      setFavs((prev) => {
        const next = new Set(prev);
        if (next.has(modelId)) {
          next.delete(modelId);
          showToast(`Removed ${modelName || 'car'} from saved`);
        } else {
          next.add(modelId);
          showToast(`Saved ${modelName || 'car'}`);
        }
        storeSet('c1_favs', [...next]);
        return next;
      });
    },
    [showToast]
  );

  const setCompare = useCallback((ids) => {
    const next = [...new Set(ids)].filter((id) => Boolean(getVariant(id))).slice(0, MAX_COMPARE);
    setCompareState(next);
    storeSet('c1_cmp', next);
  }, []);

  const toggleCompare = useCallback(
    (variantId, label) => {
      if (compare.includes(variantId)) {
        setCompare(compare.filter((id) => id !== variantId));
        return;
      }
      if (compare.length >= MAX_COMPARE) {
        showToast(`You can compare up to ${MAX_COMPARE} cars`);
        return;
      }
      setCompare([...compare, variantId]);
      if (label) showToast(`${label} added to compare`);
    },
    [compare, setCompare, showToast]
  );

  const openLead = useCallback((title, subtitle = '') => {
    setLeadModal({ title, subtitle });
  }, []);

  const openImageViewer = useCallback((images, index = 0, title = '') => {
    if (!images || !images.length) return;
    setImageViewer({ images, index, title });
  }, []);

  const closeImageViewer = useCallback(() => {
    setImageViewer(null);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  return (
    <AppContext.Provider
      value={{
        city,
        setCity,
        favs,
        toggleFav,
        compare,
        setCompare,
        toggleCompare,
        theme,
        toggleTheme,
        toastMsg,
        showToast,
        cityModalOpen,
        setCityModalOpen,
        leadModal,
        setLeadModal,
        openLead,
        imageViewer,
        openImageViewer,
        closeImageViewer,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
