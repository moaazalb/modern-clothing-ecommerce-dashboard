
import type {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from "@/features/orders/types/adminOrders.types";

/**
 * Human-readable labels for order statuses.
 */
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

/**
 * Human-readable labels for payment statuses.
 */
export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  UNPAID: "Unpaid",
  PAID: "Paid",
  REFUND_PENDING: "Refund pending",
  REFUNDED: "Refunded",
};

/**
 * Human-readable labels for payment methods.
 */
export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  COD: "Cash on delivery",
  ONLINE: "Online payment",
};

/**
 * Returns the available next action for an order.
 *
 * @param status - Current order status.
 * @returns The next action, or null when no transition is available.
 */
export function getNextOrderAction(
  status: OrderStatus,
): "confirm" | "ship" | "deliver" | null {
  switch (status) {
    case "PENDING":
      return "confirm";
    case "CONFIRMED":
      return "ship";
    case "SHIPPED":
      return "deliver";
    default:
      return null;
  }
}

/**
 * Formats a date for admin display.
 *
 * @param value - ISO date string.
 * @returns A localized date and time.
 */
export function formatOrderDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

/**
 * Formats a monetary amount using the order currency.
 *
 * @param amount - Amount returned by the API.
 * @param currency - ISO currency code.
 * @returns Formatted monetary value.
 */
export function formatOrderMoney(
  amount: string,
  currency: string,
): string {
  const numericAmount = Number(amount);

  if (!Number.isFinite(numericAmount)) {
    return `${amount} ${currency}`;
  }

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(numericAmount);
  } catch {
    return `${numericAmount.toFixed(2)} ${currency}`;
  }
}
