export const CUSTOMER_STATUSES = ["Active", "Inactive"] as const;
export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number];

export const ORDER_STATUSES = ["Pending", "Fulfilled", "Cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type CustomerListItem = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  company: string | null;
  status: CustomerStatus;
  createdAt: string;
  orderCount: number;
};

export type OrderRecord = {
  id: string;
  customerId: string;
  orderNumber: string;
  title: string;
  amount: number;
  status: OrderStatus;
  orderedAt: string;
};

export type CustomerDetail = Omit<CustomerListItem, "orderCount"> & {
  updatedAt: string;
  orders: OrderRecord[];
};

export type PagedCustomers = {
  items: CustomerListItem[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

export type CustomerListParams = {
  search: string;
  page: number;
  pageSize: number;
};

export type CustomerFormValues = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  status: CustomerStatus;
};

export type OrderFormValues = {
  title: string;
  amount: string;
  status: OrderStatus;
};

export type UpsertCustomerRequest = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  company: string | null;
  status: CustomerStatus;
};

export type UpsertOrderRequest = {
  title: string;
  amount: number;
  status: OrderStatus;
};

export function fullName(customer: Pick<CustomerListItem, "firstName" | "lastName">): string {
  return `${customer.firstName} ${customer.lastName}`.trim();
}

export function emptyCustomerForm(): CustomerFormValues {
  return {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "",
    status: "Active",
  };
}

export function customerToFormValues(customer: CustomerListItem | CustomerDetail): CustomerFormValues {
  return {
    firstName: customer.firstName,
    lastName: customer.lastName,
    email: customer.email,
    phone: customer.phone ?? "",
    company: customer.company ?? "",
    status: customer.status,
  };
}

export function emptyOrderForm(): OrderFormValues {
  return {
    title: "",
    amount: "",
    status: "Pending",
  };
}

export function orderToFormValues(order: OrderRecord): OrderFormValues {
  return {
    title: order.title,
    amount: order.amount.toFixed(2),
    status: order.status,
  };
}
