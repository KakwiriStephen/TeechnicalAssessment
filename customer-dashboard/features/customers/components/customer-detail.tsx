"use client";

import { CustomerStatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState } from "@/components/states/status";
import { RelatedOrders } from "@/features/customers/components/related-orders";
import { fullName, type CustomerDetail, type OrderRecord } from "@/features/customers/types";

type CustomerDetailPanelProps = {
  customer: CustomerDetail | undefined;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onAddOrder: () => void;
  onEditOrder: (order: OrderRecord) => void;
  onDeleteOrder: (order: OrderRecord) => void;
};

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function CustomerDetailPanel({
  customer,
  isLoading,
  error,
  onRetry,
  onEdit,
  onDelete,
  onAddOrder,
  onEditOrder,
  onDeleteOrder,
}: CustomerDetailPanelProps) {
  if (isLoading) {
    return <LoadingState label="Loading customer details" />;
  }

  if (error) {
    return <ErrorState title="Could not load details" message={error} onRetry={onRetry} />;
  }

  if (!customer) {
    return (
      <EmptyState
        title="Select a customer"
        description="Choose a row to view contact details and related orders."
      />
    );
  }

  return (
    <div className="flex flex-col gap-6 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">{fullName(customer)}</h2>
          <p className="text-sm text-slate-600">{customer.email}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={onEdit}>
            Edit
          </Button>
          <Button variant="danger" size="sm" onClick={onDelete}>
            Delete
          </Button>
        </div>
      </div>
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DetailItem label="Company" value={customer.company ?? "—"} />
        <DetailItem label="Phone" value={customer.phone ?? "—"} />
        <div>
          <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">Status</dt>
          <dd className="mt-1">
            <CustomerStatusBadge status={customer.status} />
          </dd>
        </div>
        <DetailItem label="Updated" value={formatDateTime(customer.updatedAt)} />
      </dl>
      <RelatedOrders
        orders={customer.orders}
        onAdd={onAddOrder}
        onEdit={onEditOrder}
        onDelete={onDeleteOrder}
      />
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</dt>
      <dd className="mt-1 text-sm text-slate-900">{value}</dd>
    </div>
  );
}
