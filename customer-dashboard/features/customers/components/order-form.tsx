"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, SelectInput, TextInput } from "@/components/ui/field";
import { ORDER_STATUSES, type OrderFormValues } from "@/features/customers/types";
import { hasFieldErrors, validateOrderForm, type FieldErrors } from "@/features/customers/validation";

type OrderFormProps = {
  initialValues: OrderFormValues;
  submitLabel: string;
  isSaving: boolean;
  error: string | null;
  onSubmit: (values: OrderFormValues) => Promise<void>;
  onCancel: () => void;
};

export function OrderForm({
  initialValues,
  submitLabel,
  isSaving,
  error,
  onSubmit,
  onCancel,
}: OrderFormProps) {
  const [values, setValues] = useState<OrderFormValues>(initialValues);
  const [localErrors, setLocalErrors] = useState<FieldErrors<keyof OrderFormValues>>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateOrderForm(values);
    setLocalErrors(nextErrors);
    if (hasFieldErrors(nextErrors)) {
      return;
    }
    await onSubmit(values);
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
      {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</p> : null}
      <Field label="Title" htmlFor="order-title" error={localErrors.title}>
        <TextInput
          id="order-title"
          value={values.title}
          error={Boolean(localErrors.title)}
          onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))}
        />
      </Field>
      <Field label="Amount" htmlFor="order-amount" error={localErrors.amount}>
        <TextInput
          id="order-amount"
          inputMode="decimal"
          value={values.amount}
          error={Boolean(localErrors.amount)}
          onChange={(event) => setValues((current) => ({ ...current, amount: event.target.value }))}
        />
      </Field>
      <Field label="Status" htmlFor="order-status" error={localErrors.status}>
        <SelectInput
          id="order-status"
          value={values.status}
          onChange={(event) => {
            const next = ORDER_STATUSES.find((status) => status === event.target.value);
            if (next) {
              setValues((current) => ({ ...current, status: next }));
            }
          }}
        >
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </SelectInput>
      </Field>
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
