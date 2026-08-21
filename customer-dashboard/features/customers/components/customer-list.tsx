"use client";

import { CustomerStatusBadge } from "@/components/ui/badge";
import { EmptyState, ErrorState, LoadingState } from "@/components/states/status";
import { fullName, type CustomerListItem } from "@/features/customers/types";
import type { KeyboardEvent } from "react";

type CustomerListProps = {
  customers: CustomerListItem[];
  selectedId: string | null;
  isLoading: boolean;
  error: string | null;
  hasSearch: boolean;
  onRetry: () => void;
  onSelect: (id: string) => void;
};

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function CustomerList({
  customers,
  selectedId,
  isLoading,
  error,
  hasSearch,
  onRetry,
  onSelect,
}: CustomerListProps) {
  if (isLoading) {
    return <LoadingState label="Loading customers" />;
  }

  if (error) {
    return <ErrorState title="Could not load customers" message={error} onRetry={onRetry} />;
  }

  if (customers.length === 0) {
    return (
      <EmptyState
        title={hasSearch ? "No matching customers" : "No customers yet"}
        description={
          hasSearch
            ? "Try a different name, email, or company."
            : "Create a customer to get started."
        }
      />
    );
  }

  function onRowKeyDown(event: KeyboardEvent<HTMLTableRowElement>, id: string) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(id);
    }
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
          <tr>
            <th className="px-4 py-3 font-medium">Customer</th>
            <th className="px-4 py-3 font-medium">Company</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Orders</th>
            <th className="px-4 py-3 font-medium">Created</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((customer) => {
            const selected = customer.id === selectedId;
            return (
              <tr
                key={customer.id}
                tabIndex={0}
                aria-selected={selected}
                className={`cursor-pointer border-b border-slate-100 hover:bg-slate-50 ${selected ? "bg-teal-50" : ""}`}
                onClick={() => onSelect(customer.id)}
                onKeyDown={(event) => onRowKeyDown(event, customer.id)}
              >
                <td className="px-4 py-3">
                  <span className="flex flex-col">
                    <span className="font-medium text-slate-900">{fullName(customer)}</span>
                    <span className="text-xs text-slate-500">{customer.email}</span>
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-700">{customer.company ?? "—"}</td>
                <td className="px-4 py-3">
                  <CustomerStatusBadge status={customer.status} />
                </td>
                <td className="px-4 py-3 text-slate-700">{customer.orderCount}</td>
                <td className="px-4 py-3 text-slate-500">{formatDate(customer.createdAt)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
