"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactElement } from "react";

import { PAYMENT_COLUMNS } from "@/components/payments/payment-columns";
import { ATTEMPT_STATUS_DISPLAY } from "@/components/payments/payment-status";
import { AdminPagination } from "@/components/admin/ui/AdminPagination";
import { DataTable } from "@/components/admin/ui/DataTable";
import type { DataTableColumn } from "@/components/admin/ui/DataTable";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { useGetAdminPaymentsQuery } from "@/features/payments/api/adminPaymentsApi";
import { PAYMENT_ATTEMPT_STATUSES } from "@/features/payments/types/adminPayments.types";
import type {
  AdminPaymentSummary,
  PaymentAttemptStatus,
  RefundFilter,
} from "@/features/payments/types/adminPayments.types";
import { getApiErrorMessage } from "@/lib/api/getApiErrorMessage";

const PAYMENTS_PER_PAGE = 20;

const SELECT_CLASS =
  "h-10 rounded-lg border border-[#E8D8C3] bg-white px-3 text-sm text-[#4B3621] outline-none focus-visible:ring-2 focus-visible:ring-[#D6B58A]/40";

const STATUS_OPTIONS: readonly { label: string; value: string }[] = [
  { label: "All statuses", value: "" },
  ...PAYMENT_ATTEMPT_STATUSES.map((value) => ({
    label: ATTEMPT_STATUS_DISPLAY[value].label,
    value,
  })),
];

const REFUND_OPTIONS: readonly { label: string; value: string }[] = [
  { label: "All payments", value: "" },
  { label: "Refund needed", value: "needed" },
  { label: "No refund needed", value: "not-needed" },
];

const COLUMNS: readonly DataTableColumn<AdminPaymentSummary>[] = [
  ...PAYMENT_COLUMNS,
  {
    header: "Actions",
    className: "text-end",
    cell: (payment) => (
      <div className="flex justify-end">
        <Button asChild variant="outline" size="sm">
          <Link href={`/payments/${payment.id}`}>View</Link>
        </Button>
      </div>
    ),
  },
];

interface PaymentsListProps {
  page: number;
  status?: PaymentAttemptStatus;
  refund?: RefundFilter;
}

/**
 * Builds a link to the payments list that keeps the filters.
 *
 * @param status - Status filter.
 * @param refund - Refund filter.
 * @param page - Page number.
 * @returns The URL.
 */
function buildHref(
  status: PaymentAttemptStatus | undefined,
  refund: RefundFilter | undefined,
  page: number,
): string {
  const params = new URLSearchParams();

  if (status) params.set("status", status);
  if (refund) params.set("refund", refund);
  if (page > 1) params.set("page", String(page));

  const query = params.toString();

  return query ? `/payments?${query}` : "/payments";
}

/**
 * The payment attempts of every order, with a status filter, a "refund
 * needed" filter and pagination. The filters and the page live in the URL.
 *
 * @param props - Component props.
 * @param props.page - Current page.
 * @param props.status - Active status filter.
 * @param props.refund - Active refund filter.
 * @returns The payments screen.
 */
export function PaymentsList({
  page,
  status,
  refund,
}: PaymentsListProps): ReactElement {
  const router = useRouter();

  const { data, isLoading, isFetching, error, refetch } =
    useGetAdminPaymentsQuery(
      {
        page,
        limit: PAYMENTS_PER_PAGE,
        status,
        refundNeeded: refund === undefined ? undefined : refund === "needed",
      },
      { refetchOnMountOrArgChange: true },
    );

  const hasFilters = status !== undefined || refund !== undefined;

  /**
   * Opens the list with a status filter (back to the first page).
   *
   * @param {string} value - Selected status, "" for all.
   * @returns {void}
   */
  const handleStatusChange = (value: string): void => {
    router.push(
      buildHref(
        PAYMENT_ATTEMPT_STATUSES.find((item) => item === value),
        refund,
        1,
      ),
    );
  };

  /**
   * Opens the list with a refund filter (back to the first page).
   *
   * @param {string} value - Selected filter, "" for all.
   * @returns {void}
   */
  const handleRefundChange = (value: string): void => {
    router.push(
      buildHref(
        status,
        value === "needed" || value === "not-needed" ? value : undefined,
        1,
      ),
    );
  };

  return (
    <>
      <PageHeader
        title="Payments"
        description="Every online payment attempt. Money that must be returned is marked, and the refund job retries it every 5 minutes."
        actions={
          refund !== "needed" ? (
            <Button asChild variant="outline">
              <Link href="/payments?refund=needed">Refunds needed</Link>
            </Button>
          ) : undefined
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select
          aria-label="Filter by attempt status"
          value={status ?? ""}
          onChange={(event) => handleStatusChange(event.target.value)}
          className={SELECT_CLASS}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by refund"
          value={refund ?? ""}
          onChange={(event) => handleRefundChange(event.target.value)}
          className={SELECT_CLASS}
        >
          {REFUND_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {hasFilters && (
          <Button asChild variant="ghost" className="text-[#806B56]">
            <Link href="/payments">Clear filters</Link>
          </Button>
        )}
      </div>

      {isLoading ? (
        <p role="status" className="py-12 text-center text-[#806B56]">
          Loading payments...
        </p>
      ) : error !== undefined || !data ? (
        <div role="alert" className="flex flex-col items-center gap-3 py-12">
          <p className="text-sm text-red-700">{getApiErrorMessage(error)}</p>

          <Button type="button" variant="outline" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : data.items.length === 0 ? (
        <p role="status" className="py-12 text-center text-[#806B56]">
          {hasFilters ? "No payments match these filters." : "No payments yet."}
        </p>
      ) : (
        <>
          <DataTable
            caption="Payments"
            columns={COLUMNS}
            rows={data.items}
            getRowKey={(payment) => payment.id}
            isDimmed={isFetching}
          />

          <AdminPagination
            meta={data.meta}
            disabled={isFetching}
            onPageChange={(nextPage) =>
              router.push(buildHref(status, refund, nextPage))
            }
          />
        </>
      )}
    </>
  );
}