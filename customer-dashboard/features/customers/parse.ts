import {
  CUSTOMER_STATUSES,
  ORDER_STATUSES,
  type CustomerDetail,
  type CustomerListItem,
  type CustomerStatus,
  type OrderRecord,
  type OrderStatus,
  type PagedCustomers,
} from "@/features/customers/types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`Invalid API payload: ${field} must be a string.`);
  }
  return value;
}

function asNullableString(value: unknown, field: string): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value !== "string") {
    throw new Error(`Invalid API payload: ${field} must be a string or null.`);
  }
  return value;
}

function asNumber(value: unknown, field: string): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  throw new Error(`Invalid API payload: ${field} must be a number.`);
}

function asInteger(value: unknown, field: string): number {
  const parsed = asNumber(value, field);
  if (!Number.isInteger(parsed)) {
    throw new Error(`Invalid API payload: ${field} must be an integer.`);
  }
  return parsed;
}

function isCustomerStatus(value: unknown): value is CustomerStatus {
  return typeof value === "string" && (CUSTOMER_STATUSES as readonly string[]).includes(value);
}

function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && (ORDER_STATUSES as readonly string[]).includes(value);
}

export function parseCustomerListItem(value: unknown): CustomerListItem {
  if (!isRecord(value)) {
    throw new Error("Invalid API payload: customer list item must be an object.");
  }

  const status = value.status;
  if (!isCustomerStatus(status)) {
    throw new Error("Invalid API payload: customer status is not recognized.");
  }

  return {
    id: asString(value.id, "id"),
    firstName: asString(value.firstName, "firstName"),
    lastName: asString(value.lastName, "lastName"),
    email: asString(value.email, "email"),
    phone: asNullableString(value.phone, "phone"),
    company: asNullableString(value.company, "company"),
    status,
    createdAt: asString(value.createdAt, "createdAt"),
    orderCount: asInteger(value.orderCount, "orderCount"),
  };
}

export function parseOrderRecord(value: unknown): OrderRecord {
  if (!isRecord(value)) {
    throw new Error("Invalid API payload: order must be an object.");
  }

  const status = value.status;
  if (!isOrderStatus(status)) {
    throw new Error("Invalid API payload: order status is not recognized.");
  }

  return {
    id: asString(value.id, "id"),
    customerId: asString(value.customerId, "customerId"),
    orderNumber: asString(value.orderNumber, "orderNumber"),
    title: asString(value.title, "title"),
    amount: asNumber(value.amount, "amount"),
    status,
    orderedAt: asString(value.orderedAt, "orderedAt"),
  };
}

export function parseCustomerDetail(value: unknown): CustomerDetail {
  const listItem = parseCustomerListItem({
    ...(isRecord(value) ? value : {}),
    orderCount: isRecord(value) && "orderCount" in value ? value.orderCount : 0,
  });

  if (!isRecord(value) || !Array.isArray(value.orders)) {
    throw new Error("Invalid API payload: customer detail must include orders.");
  }

  return {
    id: listItem.id,
    firstName: listItem.firstName,
    lastName: listItem.lastName,
    email: listItem.email,
    phone: listItem.phone,
    company: listItem.company,
    status: listItem.status,
    createdAt: listItem.createdAt,
    updatedAt: asString(value.updatedAt, "updatedAt"),
    orders: value.orders.map(parseOrderRecord),
  };
}

export function parsePagedCustomers(value: unknown): PagedCustomers {
  if (!isRecord(value) || !Array.isArray(value.items)) {
    throw new Error("Invalid API payload: paged customers must include items.");
  }

  const pageSize = asInteger(value.pageSize, "pageSize");
  const totalCount = asInteger(value.totalCount, "totalCount");
  const totalPages =
    typeof value.totalPages === "number"
      ? asInteger(value.totalPages, "totalPages")
      : pageSize === 0
        ? 0
        : Math.ceil(totalCount / pageSize);

  return {
    items: value.items.map(parseCustomerListItem),
    page: asInteger(value.page, "page"),
    pageSize,
    totalCount,
    totalPages,
  };
}
