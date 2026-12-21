import { useState, useEffect, useRef } from 'react';

export function useFilterLoading(depKey, delayMs = 320) {
  const [loading, setLoading] = useState(false);
  const isFirst = useRef(true);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    setLoading(true);
    const t = setTimeout(() => setLoading(false), delayMs);
    return () => clearTimeout(t);
  }, [depKey, delayMs]);

  return loading;
}
