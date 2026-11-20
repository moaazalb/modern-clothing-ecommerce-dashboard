import {
  ATTEMPT_STATUS_DISPLAY,
  ORDER_PAYMENT_STATUS_DISPLAY,
} from "@/components/payments/payment-status";
import type { DataTableColumn } from "@/components/admin/ui/DataTable";
import { StatusPill } from "@/components/admin/ui/StatusPill";
import type { AdminPaymentSummary } from "@/features/payments/types/adminPayments.types";
import { formatDateTime } from "@/lib/utils/date/date";
import { formatPrice } from "@/lib/utils/price/price";

/**
 * Columns of the payments table. Rows that need a refund get an extra pill
 * so they stand out.
 */
export const PAYMENT_COLUMNS: readonly DataTableColumn<AdminPaymentSummary>[] = [
  {
    header: "Order",
    cell: (payment) => (
      <div>
        <p className="font-semibold">{payment.orderNumber}</p>
        <p className="text-xs text-[#806B56]">{payment.provider}</p>
      </div>
    ),
  },
  {
    header: "Attempt",
    cell: (payment) => {
      const status = ATTEMPT_STATUS_DISPLAY[payment.status];

      return (
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusPill label={status.label} tone={status.tone} />

          {payment.refundNeeded && (
            <StatusPill label="Refund needed" tone="warning" />
          )}
        </div>
      );
    },
  },
  {
    header: "Order payment",
    cell: (payment) => {
      const status = ORDER_PAYMENT_STATUS_DISPLAY[payment.orderPaymentStatus];

      return <StatusPill label={status.label} tone={status.tone} />;
    },
  },
  {
    header: "Amount",
    cell: (payment) => (
      <span className="font-semibold">{formatPrice(payment.amount)}</span>
    ),
  },
  {
    header: "Paid",
    cell: (payment) => (payment.paidAt ? formatDateTime(payment.paidAt) : "—"),
  },
  {
    header: "Created",
    cell: (payment) => formatDateTime(payment.createdAt) || "—",
  },
];