"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, SelectInput, TextInput } from "@/components/ui/field";
import { CUSTOMER_STATUSES, type CustomerFormValues } from "@/features/customers/types";
import { hasFieldErrors, validateCustomerForm, type FieldErrors } from "@/features/customers/validation";

type CustomerFormProps = {
  initialValues: CustomerFormValues;
  submitLabel: string;
  isSaving: boolean;
  error: string | null;
  fieldErrors: Readonly<Record<string, string>>;
  onSubmit: (values: CustomerFormValues) => Promise<void>;
  onCancel: () => void;
};

export function CustomerForm({
  initialValues,
  submitLabel,
  isSaving,
  error,
  fieldErrors,
  onSubmit,
  onCancel,
}: CustomerFormProps) {
  const [values, setValues] = useState<CustomerFormValues>(initialValues);
  const [localErrors, setLocalErrors] = useState<FieldErrors<keyof CustomerFormValues>>({});

  function update<K extends keyof CustomerFormValues>(key: K, value: CustomerFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateCustomerForm(values);
    setLocalErrors(nextErrors);
    if (hasFieldErrors(nextErrors)) {
      return;
    }
    await onSubmit(values);
  }

  const errors = { ...localErrors, ...fieldErrors };

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
      {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</p> : null}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="First name" htmlFor="firstName" error={errors.firstName}>
          <TextInput
            id="firstName"
            value={values.firstName}
            error={Boolean(errors.firstName)}
            onChange={(event) => update("firstName", event.target.value)}
          />
        </Field>
        <Field label="Last name" htmlFor="lastName" error={errors.lastName}>
          <TextInput
            id="lastName"
            value={values.lastName}
            error={Boolean(errors.lastName)}
            onChange={(event) => update("lastName", event.target.value)}
          />
        </Field>
      </div>
      <Field label="Email" htmlFor="email" error={errors.email}>
        <TextInput
          id="email"
          type="email"
          value={values.email}
          error={Boolean(errors.email)}
          onChange={(event) => update("email", event.target.value)}
        />
      </Field>
      <Field label="Phone" htmlFor="phone" error={errors.phone}>
        <TextInput
          id="phone"
          value={values.phone}
          error={Boolean(errors.phone)}
          onChange={(event) => update("phone", event.target.value)}
        />
      </Field>
      <Field label="Company" htmlFor="company" error={errors.company}>
        <TextInput
          id="company"
          value={values.company}
          error={Boolean(errors.company)}
          onChange={(event) => update("company", event.target.value)}
        />
      </Field>
      <Field label="Status" htmlFor="status" error={errors.status}>
        <SelectInput
          id="status"
          value={values.status}
          onChange={(event) => update("status", event.target.value === "Inactive" ? "Inactive" : "Active")}
        >
          {CUSTOMER_STATUSES.map((status) => (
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
