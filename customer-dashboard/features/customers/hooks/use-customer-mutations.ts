"use client";

import { useState } from "react";
import {
  createCustomer,
  createOrder,
  deleteCustomer,
  deleteOrder,
  updateCustomer,
  updateOrder,
} from "@/features/customers/api";
import {
  invalidateLists,
  patchCustomer,
  patchOrderOnCustomer,
  removeCustomer,
  removeOrderFromCustomer,
} from "@/features/customers/cache";
import type { CustomerDetail, OrderRecord, UpsertCustomerRequest, UpsertOrderRequest } from "@/features/customers/types";
import { ApiError } from "@/lib/http";

type MutationState = {
  isSaving: boolean;
  error: string | null;
  fieldErrors: Readonly<Record<string, string>>;
};

const idleState: MutationState = {
  isSaving: false,
  error: null,
  fieldErrors: {},
};

export function useCustomerMutations() {
  const [state, setState] = useState<MutationState>(idleState);

  async function run<T>(action: () => Promise<T>): Promise<T> {
    setState({ isSaving: true, error: null, fieldErrors: {} });
    try {
      const result = await action();
      setState(idleState);
      return result;
    } catch (cause: unknown) {
      const error = cause instanceof ApiError
        ? cause
        : new ApiError(500, "Request failed", cause instanceof Error ? cause.message : "Something went wrong.");
      setState({
        isSaving: false,
        error: error.message,
        fieldErrors: error.fieldErrors,
      });
      throw error;
    }
  }

  return {
    ...state,
    clearError: () => setState((current) => ({ ...current, error: null, fieldErrors: {} })),
    create: (body: UpsertCustomerRequest) =>
      run(async () => {
        const created = await createCustomer(body);
        invalidateLists();
        patchCustomer(created);
        return created;
      }),
    update: (id: string, body: UpsertCustomerRequest) =>
      run(async () => {
        const updated = await updateCustomer(id, body);
        patchCustomer(updated);
        return updated;
      }),
    remove: (id: string) =>
      run(async () => {
        await deleteCustomer(id);
        removeCustomer(id);
        invalidateLists();
      }),
    createOrder: (customerId: string, body: UpsertOrderRequest) =>
      run(async () => {
        const order = await createOrder(customerId, body);
        patchOrderOnCustomer(customerId, order);
        return order;
      }),
    updateOrder: (customerId: string, orderId: string, body: UpsertOrderRequest) =>
      run(async () => {
        const order = await updateOrder(orderId, body);
        patchOrderOnCustomer(customerId, order);
        return order;
      }),
    removeOrder: (customerId: string, orderId: string) =>
      run(async () => {
        await deleteOrder(orderId);
        removeOrderFromCustomer(customerId, orderId);
      }),
  };
}

export type CustomerMutationHandlers = {
  create: (body: UpsertCustomerRequest) => Promise<CustomerDetail>;
  update: (id: string, body: UpsertCustomerRequest) => Promise<CustomerDetail>;
  remove: (id: string) => Promise<void>;
  createOrder: (customerId: string, body: UpsertOrderRequest) => Promise<OrderRecord>;
  updateOrder: (customerId: string, orderId: string, body: UpsertOrderRequest) => Promise<OrderRecord>;
  removeOrder: (customerId: string, orderId: string) => Promise<void>;
};
