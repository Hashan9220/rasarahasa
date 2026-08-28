// utils/useStockCount.js
import { useEffect, useState } from 'react';
import { getStockCount } from './getStockCount';

const stockCache = new Map(); // avoid duplicate calls per itemId

export function useStockCount(itemId) {
  const [count, setCount] = useState(null);
  const [loading, setLoading] = useState(Boolean(itemId));
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    if (!itemId) {
      setLoading(false);
      setCount(null);
      return;
    }

    async function load() {
      try {
        setLoading(true);
        if (stockCache.has(itemId)) {
          if (alive) setCount(stockCache.get(itemId));
        } else {
          const c = await getStockCount(itemId);
          stockCache.set(itemId, c);
          if (alive) setCount(c);
        }
      } catch (e) {
        if (alive) setError(e);
      } finally {
        if (alive) setLoading(false);
      }
    }

    load();
    return () => { alive = false; };
  }, [itemId]);

  return { count, loading, error };
}