import { apiRequest } from "@/lib/http";
import { parseCustomerDetail, parseOrderRecord, parsePagedCustomers } from "@/features/customers/parse";
import type {
  CustomerDetail,
  CustomerListParams,
  OrderRecord,
  PagedCustomers,
  UpsertCustomerRequest,
  UpsertOrderRequest,
} from "@/features/customers/types";

function toSearchParams(params: CustomerListParams): string {
  const searchParams = new URLSearchParams({
    page: String(params.page),
    pageSize: String(params.pageSize),
  });

  const search = params.search.trim();
  if (search.length > 0) {
    searchParams.set("search", search);
  }

  return searchParams.toString();
}

export function listCacheKey(params: CustomerListParams): string {
  return `customers:list:${params.search.trim().toLowerCase()}:${params.page}:${params.pageSize}`;
}

export async function fetchCustomers(
  params: CustomerListParams,
  signal?: AbortSignal,
): Promise<PagedCustomers> {
  const payload = await apiRequest<unknown>(`/api/customers?${toSearchParams(params)}`, { signal });
  return parsePagedCustomers(payload);
}

export async function fetchCustomer(id: string, signal?: AbortSignal): Promise<CustomerDetail> {
  const payload = await apiRequest<unknown>(`/api/customers/${id}`, { signal });
  return parseCustomerDetail(payload);
}

export async function createCustomer(body: UpsertCustomerRequest): Promise<CustomerDetail> {
  const payload = await apiRequest<unknown>("/api/customers", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return parseCustomerDetail(payload);
}

export async function updateCustomer(id: string, body: UpsertCustomerRequest): Promise<CustomerDetail> {
  const payload = await apiRequest<unknown>(`/api/customers/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return parseCustomerDetail(payload);
}

export async function deleteCustomer(id: string): Promise<void> {
  await apiRequest<undefined>(`/api/customers/${id}`, { method: "DELETE" });
}

export async function createOrder(customerId: string, body: UpsertOrderRequest): Promise<OrderRecord> {
  const payload = await apiRequest<unknown>(`/api/customers/${customerId}/orders`, {
    method: "POST",
    body: JSON.stringify(body),
  });
  return parseOrderRecord(payload);
}

export async function updateOrder(id: string, body: UpsertOrderRequest): Promise<OrderRecord> {
  const payload = await apiRequest<unknown>(`/api/orders/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return parseOrderRecord(payload);
}

export async function deleteOrder(id: string): Promise<void> {
  await apiRequest<undefined>(`/api/orders/${id}`, { method: "DELETE" });
}
