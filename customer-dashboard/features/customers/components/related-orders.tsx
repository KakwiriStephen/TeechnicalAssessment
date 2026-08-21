"use client";

import { OrderStatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/states/status";
import type { OrderRecord } from "@/features/customers/types";

type RelatedOrdersProps = {
  orders: OrderRecord[];
  onAdd: () => void;
  onEdit: (order: OrderRecord) => void;
  onDelete: (order: OrderRecord) => void;
};

function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function RelatedOrders({ orders, onAdd, onEdit, onDelete }: RelatedOrdersProps) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-slate-900">Related orders</h3>
        <Button size="sm" variant="secondary" onClick={onAdd}>
          Add order
        </Button>
      </div>
      {orders.length === 0 ? (
        <EmptyState
          title="No related records"
          description="This customer does not have any orders yet."
        />
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {orders.map((order) => (
            <li key={order.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium text-slate-900">{order.title}</p>
                <p className="text-xs text-slate-500">
                  {order.orderNumber} · {formatDate(order.orderedAt)} · {formatMoney(order.amount)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <OrderStatusBadge status={order.status} />
                <Button size="sm" variant="ghost" onClick={() => onEdit(order)}>
                  Edit
                </Button>
                <Button size="sm" variant="ghost" onClick={() => onDelete(order)}>
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
