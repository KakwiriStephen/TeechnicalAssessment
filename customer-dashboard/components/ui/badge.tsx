import type { CustomerStatus, OrderStatus } from "@/features/customers/types";

const customerStatusClass: Record<CustomerStatus, string> = {
  Active: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Inactive: "bg-slate-100 text-slate-700 ring-slate-200",
};

const orderStatusClass: Record<OrderStatus, string> = {
  Pending: "bg-amber-50 text-amber-800 ring-amber-200",
  Fulfilled: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Cancelled: "bg-rose-50 text-rose-800 ring-rose-200",
};

export function CustomerStatusBadge({ status }: { status: CustomerStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${customerStatusClass[status]}`}>
      {status}
    </span>
  );
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${orderStatusClass[status]}`}>
      {status}
    </span>
  );
}
