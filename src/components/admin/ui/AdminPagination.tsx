import type { ReactElement } from "react";

import { Button } from "@/components/ui/button";
import type { PaginationMeta } from "@/lib/api/types";

interface AdminPaginationProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

/**
 * Total count with previous / next buttons.
 *
 * @param props - Component props.
 * @param props.meta - Pagination data returned by the API.
 * @param props.onPageChange - Called with the page to open.
 * @param props.disabled - True while the data is loading.
 * @returns The pagination.
 */
export function AdminPagination({
  meta,
  onPageChange,
  disabled = false,
}: AdminPaginationProps): ReactElement {
  return (
    <nav
      aria-label="Pagination"
      className="mt-4 flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-xs text-[#806B56]" role="status">
        {meta.total} {meta.total === 1 ? "item" : "items"}
        {meta.totalPages > 1 && ` · Page ${meta.page} of ${meta.totalPages}`}
      </p>

      {meta.totalPages > 1 && (
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || meta.page <= 1}
            onClick={() => onPageChange(meta.page - 1)}
          >
            Previous
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || meta.page >= meta.totalPages}
            onClick={() => onPageChange(meta.page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </nav>
  );
}