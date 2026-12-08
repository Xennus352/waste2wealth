"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export type PaginationResult<T> = {
  items: T[];
  loading: boolean;
  error: boolean;
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
  hasMore: boolean;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  reload: () => void;
};

export function usePagination<T extends { id: string }>(
  url: string,
  initialPageSize = 12
): PaginationResult<T> {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [retry, setRetry] = useState(0);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    const abort = new AbortController();
    controller.current?.abort();
    controller.current = abort;

    const request = async () => {
      setLoading(true);
      setError(false);
      try {
        const params = new URLSearchParams();
        params.set("paged", "1");
        params.set("page", String(page));
        params.set("pageSize", String(pageSize));
        const res = await fetch(`${url}${url.includes("?") ? "&" : "?"}${params}`, { signal: abort.signal });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (abort.signal.aborted) return;
        setItems(data.items);
        setTotalPages(data.totalPages || 0);
        setTotalItems(data.totalItems || 0);
      } catch {
        if (!abort.signal.aborted) setError(true);
      } finally {
        if (!abort.signal.aborted) setLoading(false);
      }
    };
    void request();
    return () => abort.abort();
  }, [url, page, pageSize, retry]);

  const setPageSafe = useCallback((newPage: number) => {
    setPage(Math.max(1, Math.min(newPage, totalPages || 1)));
  }, [totalPages]);

  const setPageSizeSafe = useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setPage(1);
  }, []);

  const reload = useCallback(() => {
    setRetry(value => value + 1);
  }, []);

  return {
    items,
    loading,
    error,
    page,
    pageSize,
    totalPages,
    totalItems,
    hasMore: page < totalPages,
    setPage: setPageSafe,
    setPageSize: setPageSizeSafe,
    reload,
  };
}