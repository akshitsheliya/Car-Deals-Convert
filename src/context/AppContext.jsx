import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getVariant } from '../data/cars';
import { useLockBodyScroll } from '../utils/useLockBodyScroll';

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
  const [toastMsg, setToastMsg] = useState(null);
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [leadModal, setLeadModal] = useState(null);
  const [imageViewer, setImageViewer] = useState(null);

  useLockBodyScroll(cityModalOpen || Boolean(leadModal) || Boolean(imageViewer));

  const showToast = useCallback((msg) => {
    setToastMsg({ text: msg, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2800);
    return () => clearTimeout(t);
  }, [toastMsg]);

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

  const openImageViewer = useCallback((images, index = 0, title = '', model = null, initialCat = null) => {
    if (!images || !images.length) return;
    setImageViewer({ images, index, title, model, initialCat });
  }, []);

  const closeImageViewer = useCallback(() => {
    setImageViewer(null);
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
