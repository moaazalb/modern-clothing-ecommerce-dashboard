import type { ReactElement, ReactNode } from "react";

import {
  ATTEMPT_STATUS_DISPLAY,
  describeFailureReason,
  describeOutcome,
  ORDER_PAYMENT_STATUS_DISPLAY,
  ORDER_STATUS_DISPLAY,
} from "@/components/payments/payment-status";
import { DataTable } from "@/components/admin/ui/DataTable";
import type { DataTableColumn } from "@/components/admin/ui/DataTable";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { StatusPill } from "@/components/admin/ui/StatusPill";
import type {
  AdminPaymentDetail,
  AdminPaymentEvent,
} from "@/features/payments/types/adminPayments.types";
import { formatDateTime } from "@/lib/utils/date/date";
import { formatPrice } from "@/lib/utils/price/price";

interface PaymentDetailViewProps {
  payment: AdminPaymentDetail;
  /** Buttons shown next to the title (for example "Back to payments"). */
  actions?: ReactNode;
}

interface FieldProps {
  label: string;
  children: ReactNode;
}

const EVENT_COLUMNS: readonly DataTableColumn<AdminPaymentEvent>[] = [
  {
    header: "Received",
    cell: (event) => formatDateTime(event.createdAt) || "—",
  },
  {
    header: "Event",
    cell: (event) => <code className="text-xs">{event.type}</code>,
  },
  {
    header: "Result",
    cell: (event) => {
      const outcome = describeOutcome(event.outcome);

      return (
        <div className="flex flex-col items-start gap-1">
          <StatusPill label={outcome.label} tone={outcome.tone} />
          <span className="max-w-sm text-xs text-[#806B56]">{outcome.hint}</span>
        </div>
      );
    },
  },
  {
    header: "Event ID",
    cell: (event) => (
      <code className="break-all text-xs text-[#806B56]">{event.eventId}</code>
    ),
  },
];

/**
 * A label with its value inside a details card.
 *
 * @param props - Component props.
 * @returns The field.
 */
function Field({ label, children }: FieldProps): ReactElement {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-[#806B56]">
        {label}
      </dt>

      <dd className="mt-1 text-sm text-[#4B3621]">{children}</dd>
    </div>
  );
}

/**
 * Formats an optional date.
 *
 * @param value - ISO date string or null.
 * @returns The formatted date, or a dash.
 */
function formatOptionalDate(value: string | null): string {
  return value ? formatDateTime(value) || "—" : "—";
}

/**
 * One payment attempt in full: money, status, timeline, failure or refund
 * problems, and every webhook event the gateway sent for it.
 *
 * @param props - Component props.
 * @param props.payment - The payment with its events.
 * @param props.actions - Optional buttons for the page header.
 * @returns The payment details.
 */
export function PaymentDetailView({
  payment,
  actions,
}: PaymentDetailViewProps): ReactElement {
  const attempt = ATTEMPT_STATUS_DISPLAY[payment.status];
  const orderPayment = ORDER_PAYMENT_STATUS_DISPLAY[payment.orderPaymentStatus];
  const orderStatus = ORDER_STATUS_DISPLAY[payment.orderStatus];
  const failure = describeFailureReason(payment.failureReason);

  return (
    <>
      <PageHeader
        title={`Payment for ${payment.orderNumber}`}
        description={`${payment.provider} · created ${formatDateTime(payment.createdAt) || "—"}`}
        actions={actions}
      />

      {payment.refundNeeded && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
        >
          <p className="font-semibold">The money must be returned to the customer.</p>

          <p className="mt-1">
            The system retries the refund every 5 minutes while the payment jobs
            are enabled.
          </p>

          {payment.refundError && (
            <p className="mt-2 text-xs">Last refund error: {payment.refundError}</p>
          )}
        </div>
      )}

      {failure && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <p className="font-semibold">The payment failed</p>
          <p className="mt-1">{failure}</p>
        </div>
      )}

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <section
          aria-label="Payment"
          className="rounded-xl border border-[#E8D8C3] bg-white p-5 shadow-sm"
        >
          <dl className="flex flex-col gap-4">
            <Field label="Amount">
              <span className="text-xl font-bold text-[#A87945]">
                {formatPrice(payment.amount)}
              </span>
            </Field>

            <Field label="Attempt">
              <StatusPill label={attempt.label} tone={attempt.tone} />
            </Field>

            <Field label="Provider payment ID">
              {payment.providerPaymentId ? (
                <code className="break-all text-xs">{payment.providerPaymentId}</code>
              ) : (
                "—"
              )}
            </Field>
          </dl>
        </section>

        <section
          aria-label="Order"
          className="rounded-xl border border-[#E8D8C3] bg-white p-5 shadow-sm"
        >
          <dl className="flex flex-col gap-4">
            <Field label="Order">
              <span className="font-semibold">{payment.orderNumber}</span>
            </Field>

            <Field label="Order status">
              <StatusPill label={orderStatus.label} tone={orderStatus.tone} />
            </Field>

            <Field label="Order payment status">
              <StatusPill label={orderPayment.label} tone={orderPayment.tone} />
            </Field>
          </dl>
        </section>

        <section
          aria-label="Timeline"
          className="rounded-xl border border-[#E8D8C3] bg-white p-5 shadow-sm"
        >
          <dl className="flex flex-col gap-4">
            <Field label="Pay before">{formatOptionalDate(payment.expiresAt)}</Field>
            <Field label="Paid">{formatOptionalDate(payment.paidAt)}</Field>
            <Field label="Refunded">{formatOptionalDate(payment.refundedAt)}</Field>
          </dl>
        </section>
      </div>

      <section aria-labelledby="payment-events-title">
        <h2
          id="payment-events-title"
          className="mb-3 text-lg font-bold text-[#4B3621]"
        >
          Gateway events
        </h2>

        {payment.events.length === 0 ? (
          <p role="status" className="py-8 text-center text-sm text-[#806B56]">
            The gateway has not sent any event for this payment yet.
          </p>
        ) : (
          <DataTable
            caption="Webhook events of this payment"
            columns={EVENT_COLUMNS}
            rows={payment.events}
            getRowKey={(event) => event.id}
          />
        )}
      </section>
    </>
  );
}