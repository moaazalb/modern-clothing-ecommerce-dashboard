
import type { Metadata } from "next";
import type { ReactElement } from "react";

import { OrdersAdmin } from "@/components/orders/OrdersAdmin";

/**
 * Orders page metadata.
 */
export const metadata: Metadata = {
  title: "Orders",
};

/**
 * Renders the admin orders page.
 *
 * @returns The orders management screen.
 */
export default function OrdersPage(): ReactElement {
  return <OrdersAdmin />;
}
