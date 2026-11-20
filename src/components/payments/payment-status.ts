import type { StatusTone } from "@/components/admin/ui/StatusPill";
import type {
  OrderPaymentStatus,
  PaymentAttemptStatus,
  PaymentOrderStatus,
} from "@/features/payments/types/adminPayments.types";

export interface StatusDisplay {
  label: string;
  tone: StatusTone;
}

export interface OutcomeDisplay extends StatusDisplay {
  hint: string;
}

export const ATTEMPT_STATUS_DISPLAY: Readonly<
  Record<PaymentAttemptStatus, StatusDisplay>
> = {
  PENDING: { label: "Pending", tone: "info" },
  SUCCEEDED: { label: "Paid", tone: "success" },
  FAILED: { label: "Failed", tone: "danger" },
  EXPIRED: { label: "Expired", tone: "neutral" },
  REFUND_PENDING: { label: "Refund pending", tone: "warning" },
  REFUNDED: { label: "Refunded", tone: "neutral" },
};

export const ORDER_PAYMENT_STATUS_DISPLAY: Readonly<
  Record<OrderPaymentStatus, StatusDisplay>
> = {
  UNPAID: { label: "Unpaid", tone: "neutral" },
  PAID: { label: "Paid", tone: "success" },
  REFUND_PENDING: { label: "Refund pending", tone: "warning" },
  REFUNDED: { label: "Refunded", tone: "neutral" },
};

export const ORDER_STATUS_DISPLAY: Readonly<
  Record<PaymentOrderStatus, StatusDisplay>
> = {
  PENDING: { label: "Pending", tone: "warning" },
  CONFIRMED: { label: "Confirmed", tone: "info" },
  SHIPPED: { label: "Shipped", tone: "info" },
  DELIVERED: { label: "Delivered", tone: "success" },
  CANCELLED: { label: "Cancelled", tone: "danger" },
};

/**
 * What the system did with a webhook event, explained for the admin.
 * The keys are the outcomes the backend stores.
 */
const OUTCOME_DISPLAY: Readonly<Record<string, OutcomeDisplay>> = {
  RECEIVED: {
    label: "Received",
    tone: "neutral",
    hint: "The event was stored but its processing did not finish.",
  },
  APPLIED: {
    label: "Applied",
    tone: "success",
    hint: "The event changed the payment as expected.",
  },
  NOOP: {
    label: "No effect",
    tone: "neutral",
    hint: "The payment was already in that state, so nothing changed.",
  },
  IGNORED: {
    label: "Ignored",
    tone: "neutral",
    hint: "An event type the system does not act on.",
  },
  UNKNOWN_PAYMENT: {
    label: "Unknown payment",
    tone: "warning",
    hint: "The event matches no payment of this store.",
  },
  LATE_PAYMENT: {
    label: "Late payment",
    tone: "warning",
    hint: "The money arrived after the order was cancelled. It is refunded automatically.",
  },
  DUPLICATE_PAYMENT: {
    label: "Duplicate payment",
    tone: "warning",
    hint: "The order was already paid. The extra payment is refunded automatically.",
  },
  AMOUNT_MISMATCH: {
    label: "Amount mismatch",
    tone: "danger",
    hint: "The gateway confirmed a different amount or currency. Nothing was applied: check it manually.",
  },
};

const FAILURE_REASONS: Readonly<Record<string, string>> = {
  card_declined: "The card was declined.",
  PROVIDER_ERROR: "The payment service could not be reached.",
};

/**
 * Describes the outcome of a webhook event.
 *
 * @param outcome - Outcome stored by the backend.
 * @returns A label, a tone and an explanation (unknown outcomes are shown as they are).
 */
export function describeOutcome(outcome: string): OutcomeDisplay {
  return Object.hasOwn(OUTCOME_DISPLAY, outcome)
    ? OUTCOME_DISPLAY[outcome]
    : {
        label: outcome,
        tone: "neutral",
        hint: "An outcome this screen does not know yet.",
      };
}

/**
 * Describes why a payment attempt failed.
 *
 * @param reason - Failure reason stored by the backend.
 * @returns A readable sentence, or null when there is no reason.
 */
export function describeFailureReason(reason: string | null): string | null {
  if (!reason) {
    return null;
  }

  return Object.hasOwn(FAILURE_REASONS, reason) ? FAILURE_REASONS[reason] : reason;
}