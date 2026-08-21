"use client";

import { TextInput } from "@/components/ui/field";

type CustomerSearchProps = {
  value: string;
  onChange: (value: string) => void;
  isSearching: boolean;
};

export function CustomerSearch({ value, onChange, isSearching }: CustomerSearchProps) {
  return (
    <div className="relative">
      <label htmlFor="customer-search" className="sr-only">
        Search customers
      </label>
      <TextInput
        id="customer-search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search by name, email, or company"
        autoComplete="off"
      />
      {isSearching ? (
        <span className="absolute top-1/2 right-3 -translate-y-1/2 text-xs text-slate-500">
          Searching…
        </span>
      ) : null}
    </div>
  );
}
