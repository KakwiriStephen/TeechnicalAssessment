"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { fetchCustomer } from "@/features/customers/api";
import {
  expireDetail,
  getCacheGeneration,
  getCachedDetail,
  getFreshDetail,
  setCachedDetail,
  subscribeToCustomerCache,
} from "@/features/customers/cache";
import type { CustomerDetail } from "@/features/customers/types";
import { isAbortError } from "@/lib/http";

type UseCustomerDetailResult = {
  data: CustomerDetail | undefined;
  error: string | null;
  isLoading: boolean;
  retry: () => void;
};

export function useCustomerDetail(customerId: string | null): UseCustomerDetailResult {
  useSyncExternalStore(subscribeToCustomerCache, getCacheGeneration, getCacheGeneration);

  const data = customerId ? getCachedDetail(customerId) : undefined;
  const fresh = customerId ? getFreshDetail(customerId) : true;
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const error = customerId !== null && errorKey === customerId ? errorMessage : null;

  useEffect(() => {
    if (customerId === null || fresh) {
      return;
    }

    const controller = new AbortController();

    fetchCustomer(customerId, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) {
          return;
        }
        setCachedDetail(result);
        setErrorKey(null);
        setErrorMessage(null);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted || isAbortError(cause)) {
          return;
        }
        setErrorKey(customerId);
        setErrorMessage(cause instanceof Error ? cause.message : "Unable to load customer details.");
      });

    return () => {
      controller.abort();
    };
  }, [customerId, retryCount, fresh]);

  return {
    data,
    error,
    isLoading: customerId !== null && data === undefined && error === null && !fresh,
    retry: () => {
      if (customerId) {
        expireDetail(customerId);
      }
      setErrorKey(null);
      setErrorMessage(null);
      setRetryCount((count) => count + 1);
    },
  };
}
