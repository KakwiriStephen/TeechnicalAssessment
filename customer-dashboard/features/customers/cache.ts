import type { CustomerDetail, CustomerListItem, PagedCustomers } from "@/features/customers/types";

const LIST_TTL_MS = 30_000;
const DETAIL_TTL_MS = 60_000;

type CacheEntry<T> = {
  data: T;
  cachedAt: number;
};

const listCache = new Map<string, CacheEntry<PagedCustomers>>();
const detailCache = new Map<string, CacheEntry<CustomerDetail>>();
const inflightLists = new Map<string, Promise<PagedCustomers>>();
const inflightDetails = new Map<string, Promise<CustomerDetail>>();
const listeners = new Set<() => void>();
let cacheGeneration = 0;

function isFresh(cachedAt: number, ttlMs: number): boolean {
  return Date.now() - cachedAt < ttlMs;
}

function notify(): void {
  cacheGeneration += 1;
  listeners.forEach((listener) => listener());
}

export function getCacheGeneration(): number {
  return cacheGeneration;
}

export function subscribeToCustomerCache(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getCachedList(key: string): PagedCustomers | undefined {
  const entry = listCache.get(key);
  return entry?.data;
}

export function getFreshList(key: string): PagedCustomers | undefined {
  const entry = listCache.get(key);
  if (!entry || !isFresh(entry.cachedAt, LIST_TTL_MS)) {
    return undefined;
  }
  return entry.data;
}

export function setCachedList(key: string, data: PagedCustomers): void {
  listCache.set(key, { data, cachedAt: Date.now() });
  notify();
}

export function getCachedDetail(id: string): CustomerDetail | undefined {
  return detailCache.get(id)?.data;
}

export function getFreshDetail(id: string): CustomerDetail | undefined {
  const entry = detailCache.get(id);
  if (!entry || !isFresh(entry.cachedAt, DETAIL_TTL_MS)) {
    return undefined;
  }
  return entry.data;
}

export function setCachedDetail(detail: CustomerDetail): void {
  detailCache.set(detail.id, { data: detail, cachedAt: Date.now() });
  notify();
}

export function getInflightList(key: string): Promise<PagedCustomers> | undefined {
  return inflightLists.get(key);
}

export function setInflightList(key: string, request: Promise<PagedCustomers>): Promise<PagedCustomers> {
  inflightLists.set(key, request);
  notify();
  return request.finally(() => {
    inflightLists.delete(key);
    notify();
  });
}

export function getInflightDetail(id: string): Promise<CustomerDetail> | undefined {
  return inflightDetails.get(id);
}

export function setInflightDetail(id: string, request: Promise<CustomerDetail>): Promise<CustomerDetail> {
  inflightDetails.set(id, request);
  notify();
  return request.finally(() => {
    inflightDetails.delete(id);
    notify();
  });
}

export function expireList(key: string): void {
  const entry = listCache.get(key);
  if (entry) {
    listCache.set(key, { ...entry, cachedAt: 0 });
  }
}

export function expireDetail(id: string): void {
  const entry = detailCache.get(id);
  if (entry) {
    detailCache.set(id, { ...entry, cachedAt: 0 });
  }
}

export function invalidateLists(): void {
  listCache.clear();
  notify();
}

function toListItem(detail: CustomerDetail): CustomerListItem {
  return {
    id: detail.id,
    firstName: detail.firstName,
    lastName: detail.lastName,
    email: detail.email,
    phone: detail.phone,
    company: detail.company,
    status: detail.status,
    createdAt: detail.createdAt,
    orderCount: detail.orders.length,
  };
}

export function patchCustomer(detail: CustomerDetail): void {
  setCachedDetail(detail);
  const listItem = toListItem(detail);

  for (const [key, entry] of listCache) {
    const items = entry.data.items.map((item) => (item.id === detail.id ? listItem : item));
    listCache.set(key, {
      ...entry,
      data: { ...entry.data, items },
    });
  }

  notify();
}

export function removeCustomer(id: string): void {
  detailCache.delete(id);

  for (const [key, entry] of listCache) {
    const items = entry.data.items.filter((item) => item.id !== id);
    if (items.length === entry.data.items.length) {
      continue;
    }

    listCache.set(key, {
      ...entry,
      data: {
        ...entry.data,
        items,
        totalCount: Math.max(0, entry.data.totalCount - 1),
        totalPages: entry.data.pageSize === 0
          ? 0
          : Math.ceil(Math.max(0, entry.data.totalCount - 1) / entry.data.pageSize),
      },
    });
  }

  notify();
}

export function patchOrderOnCustomer(customerId: string, order: CustomerDetail["orders"][number]): void {
  const detail = detailCache.get(customerId)?.data;
  if (!detail) {
    return;
  }

  const existingIndex = detail.orders.findIndex((item) => item.id === order.id);
  const orders =
    existingIndex === -1
      ? [order, ...detail.orders]
      : detail.orders.map((item) => (item.id === order.id ? order : item));

  patchCustomer({ ...detail, orders });
}

export function removeOrderFromCustomer(customerId: string, orderId: string): void {
  const detail = detailCache.get(customerId)?.data;
  if (!detail) {
    return;
  }

  patchCustomer({
    ...detail,
    orders: detail.orders.filter((order) => order.id !== orderId),
  });
}
