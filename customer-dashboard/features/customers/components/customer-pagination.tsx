"use client";

import { Button } from "@/components/ui/button";

type CustomerPaginationProps = {
  page: number;
  totalPages: number;
  totalCount: number;
  isDisabled: boolean;
  onPageChange: (page: number) => void;
};

export function CustomerPagination({
  page,
  totalPages,
  totalCount,
  isDisabled,
  onPageChange,
}: CustomerPaginationProps) {
  if (totalCount === 0) {
    return null;
  }

  return (
    <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-4 py-3">
      <p className="text-sm text-slate-600">
        Page {page} of {Math.max(totalPages, 1)} · {totalCount} customers
      </p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={isDisabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={isDisabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
