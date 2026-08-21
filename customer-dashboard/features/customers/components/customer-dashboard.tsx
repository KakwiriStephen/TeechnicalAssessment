"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { CustomerForm } from "@/features/customers/components/customer-form";
import { OrderForm } from "@/features/customers/components/order-form";
import { CustomerDetailPanel } from "@/features/customers/components/customer-detail";
import { CustomerList } from "@/features/customers/components/customer-list";
import { CustomerPagination } from "@/features/customers/components/customer-pagination";
import { CustomerSearch } from "@/features/customers/components/customer-search";
import { useCustomerDetail } from "@/features/customers/hooks/use-customer-detail";
import { useCustomerMutations } from "@/features/customers/hooks/use-customer-mutations";
import { useCustomers } from "@/features/customers/hooks/use-customers";
import { useDebouncedValue } from "@/features/customers/hooks/use-debounced-value";
import {
  customerToFormValues,
  emptyCustomerForm,
  emptyOrderForm,
  fullName,
  orderToFormValues,
  type CustomerDetail,
  type CustomerFormValues,
  type CustomerListItem,
  type OrderFormValues,
  type OrderRecord,
} from "@/features/customers/types";
import {
  toCustomerRequest,
  toOrderRequest,
} from "@/features/customers/validation";

type CustomerDialog =
  | { type: "create" }
  | { type: "edit"; customer: CustomerListItem | CustomerDetail };

type OrderDialog = { type: "create" } | { type: "edit"; order: OrderRecord };

type ConfirmDialog =
  | { type: "customer"; id: string; name: string }
  | { type: "order"; id: string; customerId: string; title: string };

export function CustomerDashboard() {
  const [searchInput, setSearchInput] = useState("");
  const search = useDebouncedValue(searchInput, 300);
  const [page, setPage] = useState(1);
  const [pageForSearch, setPageForSearch] = useState(search);

  if (search !== pageForSearch) {
    setPageForSearch(search);
    setPage(1);
  }

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [customerDialog, setCustomerDialog] = useState<CustomerDialog | null>(
    null,
  );
  const [orderDialog, setOrderDialog] = useState<OrderDialog | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialog | null>(
    null,
  );

  const list = useCustomers(search, page);
  const detail = useCustomerDetail(selectedId);
  const mutations = useCustomerMutations();

  const totalPages = list.data?.totalPages ?? 0;
  const effectivePage = totalPages > 0 && page > totalPages ? totalPages : page;

  if (effectivePage !== page) {
    setPage(effectivePage);
  }

  async function handleCustomerSubmit(values: CustomerFormValues) {
    const body = toCustomerRequest(values);
    if (customerDialog?.type === "edit") {
      await mutations.update(customerDialog.customer.id, body);
    } else {
      const created = await mutations.create(body);
      setSelectedId(created.id);
    }
    setCustomerDialog(null);
  }

  async function handleOrderSubmit(values: OrderFormValues) {
    if (!selectedId) {
      return;
    }
    const body = toOrderRequest(values);
    if (orderDialog?.type === "edit") {
      await mutations.updateOrder(selectedId, orderDialog.order.id, body);
    } else {
      await mutations.createOrder(selectedId, body);
    }
    setOrderDialog(null);
  }

  async function handleConfirmDelete() {
    if (!confirmDialog) {
      return;
    }
    if (confirmDialog.type === "customer") {
      await mutations.remove(confirmDialog.id);
      if (selectedId === confirmDialog.id) {
        setSelectedId(null);
      }
    } else {
      await mutations.removeOrder(confirmDialog.customerId, confirmDialog.id);
    }
    setConfirmDialog(null);
  }

  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6 py-5">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] text-teal-800 uppercase">
              Customer dashboard
            </p>
            <h1 className="text-2xl font-semibold text-slate-900">Customers</h1>
          </div>
          <Button onClick={() => setCustomerDialog({ type: "create" })}>
            New customer
          </Button>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 px-6 py-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(20rem,1fr)]">
        <section className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-4">
            <CustomerSearch
              value={searchInput}
              onChange={setSearchInput}
              isSearching={
                searchInput.trim() !== search.trim() || list.isValidating
              }
            />
          </div>
          <CustomerList
            customers={list.data?.items ?? []}
            selectedId={selectedId}
            isLoading={list.isLoading}
            error={list.error}
            hasSearch={search.length > 0}
            onRetry={list.retry}
            onSelect={setSelectedId}
          />
          <CustomerPagination
            page={list.data?.page ?? page}
            totalPages={list.data?.totalPages ?? 0}
            totalCount={list.data?.totalCount ?? 0}
            isDisabled={list.isLoading}
            onPageChange={setPage}
          />
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <CustomerDetailPanel
            customer={detail.data}
            isLoading={detail.isLoading}
            error={detail.error}
            onRetry={detail.retry}
            onEdit={() => {
              if (detail.data) {
                setCustomerDialog({ type: "edit", customer: detail.data });
              }
            }}
            onDelete={() => {
              if (detail.data) {
                setConfirmDialog({
                  type: "customer",
                  id: detail.data.id,
                  name: fullName(detail.data),
                });
              }
            }}
            onAddOrder={() => setOrderDialog({ type: "create" })}
            onEditOrder={(order) => setOrderDialog({ type: "edit", order })}
            onDeleteOrder={(order) =>
              setConfirmDialog({
                type: "order",
                id: order.id,
                customerId: order.customerId,
                title: order.title,
              })
            }
          />
        </section>
      </main>

      <Dialog
        open={customerDialog !== null}
        title={
          customerDialog?.type === "edit" ? "Edit customer" : "New customer"
        }
        onClose={() => setCustomerDialog(null)}
      >
        {customerDialog ? (
          <CustomerForm
            key={
              customerDialog.type === "edit"
                ? customerDialog.customer.id
                : "create"
            }
            initialValues={
              customerDialog.type === "edit"
                ? customerToFormValues(customerDialog.customer)
                : emptyCustomerForm()
            }
            submitLabel={
              customerDialog.type === "edit"
                ? "Save changes"
                : "Create customer"
            }
            isSaving={mutations.isSaving}
            error={mutations.error}
            fieldErrors={mutations.fieldErrors}
            onSubmit={handleCustomerSubmit}
            onCancel={() => setCustomerDialog(null)}
          />
        ) : null}
      </Dialog>

      <Dialog
        open={orderDialog !== null}
        title={orderDialog?.type === "edit" ? "Edit order" : "Add order"}
        onClose={() => setOrderDialog(null)}
      >
        {orderDialog ? (
          <OrderForm
            key={
              orderDialog.type === "edit"
                ? orderDialog.order.id
                : "create-order"
            }
            initialValues={
              orderDialog.type === "edit"
                ? orderToFormValues(orderDialog.order)
                : emptyOrderForm()
            }
            submitLabel={
              orderDialog.type === "edit" ? "Save order" : "Create order"
            }
            isSaving={mutations.isSaving}
            error={mutations.error}
            onSubmit={handleOrderSubmit}
            onCancel={() => setOrderDialog(null)}
          />
        ) : null}
      </Dialog>

      <Dialog
        open={confirmDialog !== null}
        title={
          confirmDialog?.type === "order" ? "Delete order" : "Delete customer"
        }
        onClose={() => setConfirmDialog(null)}
      >
        {confirmDialog ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-slate-600">
              {confirmDialog.type === "order"
                ? `Delete “${confirmDialog.title}”? This cannot be undone.`
                : `Delete ${confirmDialog.name}? Related orders will also be removed.`}
            </p>
            {mutations.error ? (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">
                {mutations.error}
              </p>
            ) : null}
            <div className="flex justify-end gap-2">
              <Button
                variant="secondary"
                onClick={() => setConfirmDialog(null)}
                disabled={mutations.isSaving}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => void handleConfirmDelete()}
                disabled={mutations.isSaving}
              >
                {mutations.isSaving ? "Deleting…" : "Delete"}
              </Button>
            </div>
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}
