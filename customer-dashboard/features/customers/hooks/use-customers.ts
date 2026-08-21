"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { fetchCustomers, listCacheKey } from "@/features/customers/api";
import {
  expireList,
  getCacheGeneration,
  getCachedList,
  getFreshList,
  setCachedList,
  subscribeToCustomerCache,
} from "@/features/customers/cache";
import type { PagedCustomers } from "@/features/customers/types";
import { isAbortError } from "@/lib/http";

const PAGE_SIZE = 10;

type UseCustomersResult = {
  data: PagedCustomers | undefined;
  error: string | null;
  isLoading: boolean;
  isValidating: boolean;
  retry: () => void;
};

export function useCustomers(search: string, page: number): UseCustomersResult {
  const trimmedSearch = search.trim();
  const cacheKey = listCacheKey({ search: trimmedSearch, page, pageSize: PAGE_SIZE });
  useSyncExternalStore(subscribeToCustomerCache, getCacheGeneration, getCacheGeneration);

  const data = getCachedList(cacheKey);
  const fresh = getFreshList(cacheKey);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const error = errorKey === cacheKey ? errorMessage : null;

  useEffect(() => {
    if (fresh) {
      return;
    }

    const controller = new AbortController();

    fetchCustomers(
      { search: trimmedSearch, page, pageSize: PAGE_SIZE },
      controller.signal,
    )
      .then((result) => {
        if (controller.signal.aborted) {
          return;
        }
        setCachedList(cacheKey, result);
        setErrorKey(null);
        setErrorMessage(null);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted || isAbortError(cause)) {
          return;
        }
        setErrorKey(cacheKey);
        setErrorMessage(cause instanceof Error ? cause.message : "Unable to load customers.");
      });

    return () => {
      controller.abort();
    };
  }, [cacheKey, retryCount, fresh, trimmedSearch, page]);

  return {
    data,
    error,
    isLoading: data === undefined && error === null && !fresh,
    isValidating: data !== undefined && !fresh,
    retry: () => {
      expireList(cacheKey);
      setErrorKey(null);
      setErrorMessage(null);
      setRetryCount((count) => count + 1);
    },
  };
}

export { PAGE_SIZE };
