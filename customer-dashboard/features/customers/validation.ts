import type { CustomerFormValues, OrderFormValues } from "@/features/customers/types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+\d][\d\s().-]{6,}$/;

export type FieldErrors<T extends string> = Partial<Record<T, string>>;

export function hasFieldErrors<T extends string>(errors: FieldErrors<T>): boolean {
  return Object.values(errors).some((message) => typeof message === "string" && message.length > 0);
}

export function validateCustomerForm(values: CustomerFormValues): FieldErrors<keyof CustomerFormValues> {
  const errors: FieldErrors<keyof CustomerFormValues> = {};

  if (values.firstName.trim().length === 0) {
    errors.firstName = "First name is required.";
  } else if (values.firstName.trim().length > 100) {
    errors.firstName = "First name must be 100 characters or fewer.";
  }

  if (values.lastName.trim().length === 0) {
    errors.lastName = "Last name is required.";
  } else if (values.lastName.trim().length > 100) {
    errors.lastName = "Last name must be 100 characters or fewer.";
  }

  if (values.email.trim().length === 0) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  const phone = values.phone.trim();
  if (phone.length > 0 && !PHONE_PATTERN.test(phone)) {
    errors.phone = "Enter a valid phone number.";
  }

  if (values.company.trim().length > 200) {
    errors.company = "Company must be 200 characters or fewer.";
  }

  return errors;
}

export function validateOrderForm(values: OrderFormValues): FieldErrors<keyof OrderFormValues> {
  const errors: FieldErrors<keyof OrderFormValues> = {};

  if (values.title.trim().length === 0) {
    errors.title = "Title is required.";
  } else if (values.title.trim().length > 200) {
    errors.title = "Title must be 200 characters or fewer.";
  }

  const amount = Number(values.amount);
  if (values.amount.trim().length === 0) {
    errors.amount = "Amount is required.";
  } else if (!Number.isFinite(amount) || amount <= 0) {
    errors.amount = "Amount must be greater than 0.";
  } else if (amount > 1_000_000) {
    errors.amount = "Amount must be 1,000,000 or less.";
  }

  return errors;
}

export function toCustomerRequest(values: CustomerFormValues) {
  const phone = values.phone.trim();
  const company = values.company.trim();

  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: values.email.trim().toLowerCase(),
    phone: phone.length > 0 ? phone : null,
    company: company.length > 0 ? company : null,
    status: values.status,
  };
}

export function toOrderRequest(values: OrderFormValues) {
  return {
    title: values.title.trim(),
    amount: Number(Number(values.amount).toFixed(2)),
    status: values.status,
  };
}
