import { useEffect, useRef, useState } from "react";
import { listHotels } from "../api/hotelApi";

/**
 * Fetches hotels for the given query params object and keeps
 * loading / error / data state in sync. Ignores out-of-order
 * responses from rapidly changing filters.
 */
export function useHotels(params) {
  const [data, setData] = useState({ hotels: [], count: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const requestId = useRef(0);

  useEffect(() => {
    const thisRequest = ++requestId.current;
    setLoading(true);
    setError(null);

    listHotels(params)
      .then((res) => {
        if (thisRequest !== requestId.current) return; // stale response
        setData({ hotels: res.data || [], count: res.count ?? (res.data || []).length });
      })
      .catch((err) => {
        if (thisRequest !== requestId.current) return;
        setError(err.message);
        setData({ hotels: [], count: 0 });
      })
      .finally(() => {
        if (thisRequest === requestId.current) setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(params)]);

  return { hotels: data.hotels, count: data.count, loading, error };
}
