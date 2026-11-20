
import type { ReactElement } from "react";

import type {
  OrderStatus,
  PaymentStatus,
} from "@/features/orders/types/adminOrders.types";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/shared/orders-shared";

interface OrderStatusPillProps {
  status: OrderStatus | PaymentStatus;
  type?: "order" | "payment";
}

/**
 * Returns the visual classes for an order or payment status.
 *
 * @param status - Status to display.
 * @returns Tailwind classes for the status.
 */
function getStatusClasses(
  status: OrderStatus | PaymentStatus,
): string {
  switch (status) {
    case "PENDING":
    case "UNPAID":
      return "bg-amber-50 text-amber-700 ring-amber-200";

    case "CONFIRMED":
    case "PAID":
      return "bg-blue-50 text-blue-700 ring-blue-200";

    case "SHIPPED":
    case "REFUND_PENDING":
      return "bg-violet-50 text-violet-700 ring-violet-200";

    case "DELIVERED":
    case "REFUNDED":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";

    case "CANCELLED":
      return "bg-red-50 text-red-700 ring-red-200";

    default:
      return "bg-gray-50 text-gray-700 ring-gray-200";
  }
}

/**
 * Displays an order or payment status badge.
 *
 * @param props - Component props.
 * @returns The status badge.
 */
export function OrderStatusPill({
  status,
  type = "order",
}: OrderStatusPillProps): ReactElement {
  const label =
    type === "payment"
      ? PAYMENT_STATUS_LABELS[status as PaymentStatus]
      : ORDER_STATUS_LABELS[status as OrderStatus];

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getStatusClasses(status)}`}
    >
      {label ?? status}
    </span>
  );
}
