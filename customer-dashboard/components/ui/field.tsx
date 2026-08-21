import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

type FieldProps = {
  label: string;
  error?: string;
  htmlFor: string;
  children: ReactNode;
};

export function Field({ label, error, htmlFor, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-slate-700" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error ? <span className="text-sm text-rose-700">{error}</span> : null}
    </div>
  );
}

const controlClass =
  "h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 disabled:bg-slate-50";

export function TextInput({
  error,
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { error?: boolean }) {
  return (
    <input
      className={`${controlClass} ${error ? "border-rose-500 focus:border-rose-600 focus:ring-rose-600/20" : ""} ${className}`}
      {...props}
    />
  );
}

export function SelectInput({
  error,
  className = "",
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { error?: boolean }) {
  return (
    <select
      className={`appearance-auto ${controlClass} ${error ? "border-rose-500 focus:border-rose-600 focus:ring-rose-600/20" : ""} ${className}`}
      {...props}
    />
  );
}

export function TextArea({
  error,
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: boolean }) {
  return (
    <textarea
      className={`min-h-24 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 ${error ? "border-rose-500 focus:border-rose-600 focus:ring-rose-600/20" : ""} ${className}`}
      {...props}
    />
  );
}
