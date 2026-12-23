import { useState, useEffect } from 'react';

export function useFilterLoading(depKey, delayMs = 950) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const wait = Math.max(delayMs, 950);
    const t = setTimeout(() => setLoading(false), wait);
    return () => clearTimeout(t);
  }, [depKey, delayMs]);

  return loading;
}
