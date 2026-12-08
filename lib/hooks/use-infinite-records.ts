"use client";
import { useCallback, useEffect, useRef, useState } from "react";

type Result<T> = { items: T[]; hasMore: boolean };
export function useInfiniteRecords<T extends { id: string }>(url: string, size = 12) {
  const [records, setRecords] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [retry, setRetry] = useState(0);
  const [offset, setOffset] = useState(0);

  const controller = useRef<AbortController | null>(null);
  useEffect(() => {
    const abort = new AbortController(); controller.current?.abort(); controller.current = abort;
    const request = async () => {
      setLoading(true); setError(false); setRecords([]); setOffset(0); setHasMore(false);
      try {
        const res = await fetch(`${url}${url.includes("?") ? "&" : "?"}paged=1&limit=${size}&offset=0`, { signal: abort.signal });
        if (!res.ok) throw new Error();
        const data: Result<T> = await res.json();
        if (abort.signal.aborted) return;
        setRecords(data.items); setOffset(data.items.length); setHasMore(data.hasMore);
      } catch { if (!abort.signal.aborted) setError(true); }
      finally { if (!abort.signal.aborted) setLoading(false); }
    };
    void request();
    return () => abort.abort();
  }, [url, size, retry]);
  const busy = useRef(false);
  const loadMore = useCallback(async () => {
    if (busy.current || loading || !hasMore) return;
    busy.current = true; setLoading(true); setError(false);
    const signal = controller.current?.signal;
    try {
      const res = await fetch(`${url}${url.includes("?") ? "&" : "?"}paged=1&limit=${size}&offset=${offset}`, { signal });
      if (!res.ok) throw new Error();
      const data: Result<T> = await res.json();
      if (signal?.aborted) return;
      setRecords(previous => [...previous, ...data.items.filter(item => !previous.some(existing => existing.id === item.id))]);
      setOffset(previous => previous + data.items.length); setHasMore(data.hasMore);
    } catch { if (!signal?.aborted) setError(true); }
    finally { busy.current = false; if (!signal?.aborted) setLoading(false); }
  }, [url, size, offset, loading, hasMore]);
  return { records, setRecords, loading, error, hasMore, loadMore, reload: useCallback(() => setRetry(value => value + 1), []) };
}
