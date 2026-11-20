/**
 * State of one payment attempt. These values mirror the backend
 * PaymentAttemptStatus enum.
 */
export const PAYMENT_ATTEMPT_STATUSES = [
  "PENDING",
  "SUCCEEDED",
  "FAILED",
  "EXPIRED",
  "REFUND_PENDING",
  "REFUNDED",
] as const;

export type PaymentAttemptStatus = (typeof PAYMENT_ATTEMPT_STATUSES)[number];

/**
 * Payment state of the order itself (mirrors the backend PaymentStatus enum).
 */
export type OrderPaymentStatus =
  | "UNPAID"
  | "PAID"
  | "REFUND_PENDING"
  | "REFUNDED";

/**
 * Status of the order being paid (mirrors the backend OrderStatus enum).
 * If your orders screens already declare it, import that one instead.
 */
export type PaymentOrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

/**
 * A payment attempt in the admin list.
 */
export interface AdminPaymentSummary {
  id: string;
  orderId: string;
  orderNumber: string;
  provider: string;
  status: PaymentAttemptStatus;
  amount: string;
  currency: string;
  orderPaymentStatus: OrderPaymentStatus;
  /** True when the money must be returned and has not been returned yet. */
  refundNeeded: boolean;
  paidAt: string | null;
  createdAt: string;
}

/**
 * A webhook event received for a payment attempt.
 */
export interface AdminPaymentEvent {
  id: string;
  eventId: string;
  type: string;
  /** What the system did with the event (APPLIED, NOOP, LATE_PAYMENT...). */
  outcome: string;
  createdAt: string;
}

/**
 * A payment attempt with everything the admin needs to investigate it.
 */
export interface AdminPaymentDetail extends AdminPaymentSummary {
  providerPaymentId: string | null;
  orderStatus: PaymentOrderStatus;
  expiresAt: string;
  failureReason: string | null;
  refundedAt: string | null;
  refundError: string | null;
  /** Newest first. */
  events: AdminPaymentEvent[];
}

/**
 * Refund filter of the payment list: only the payments whose money must be
 * returned, or only the others.
 */
export type RefundFilter = "needed" | "not-needed";

/**
 * Query parameters of GET /admin/payments. The API rejects any other
 * parameter and any empty value, so unused filters stay undefined.
 */
export interface AdminPaymentListParams {
  page?: number;
  limit?: number;
  status?: PaymentAttemptStatus;
  orderId?: string;
  refundNeeded?: boolean;
}
