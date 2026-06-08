import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';

const CompareContext = createContext(null);

const STORAGE_KEY = 'compare';

function getStored() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

export const CompareProvider = ({ children }) => {
  const [items, setItems] = useState(getStored);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event('compare-change'));
  }, [items]);

  const add = useCallback((product) => {
    setItems((prev) => {
      if (prev.some((i) => i.id === product.id)) return prev;
      if (prev.length >= 4) return prev; // макс 4 товара
      return [...prev, product];
    });
  }, []);

  const remove = useCallback((id) => setItems((prev) => prev.filter((i) => i.id !== id)), []);

  const clear = useCallback(() => setItems([]), []);

  const isCompared = useCallback((id) => items.some((i) => i.id === id), [items]);

  const value = useMemo(() => ({ items, add, remove, clear, isCompared }), [items, add, remove, clear, isCompared]);

  return (
    <CompareContext.Provider value={value}>
      {children}
    </CompareContext.Provider>
  );
};

export const useCompare = () => {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used within CompareProvider');
  return ctx;
};
