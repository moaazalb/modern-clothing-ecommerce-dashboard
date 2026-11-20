
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";

import { OrderDetails } from "@/components/orders/OrderDetails";

interface OrderDetailsPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Generates page metadata for an order.
 *
 * @param props - Page route props.
 * @returns Metadata for the requested order.
 */
export async function generateMetadata({
  params,
}: OrderDetailsPageProps): Promise<Metadata> {
  const { id } = await params;

  return {
    title: `Order ${id}`,
  };
}

/**
 * Renders the order details page.
 *
 * @param props - Page route props.
 * @returns The order details screen.
 */
export default async function OrderDetailsPage({
  params,
}: OrderDetailsPageProps): Promise<ReactElement> {
  const { id } = await params;

  if (!id || id.length > 100) {
    notFound();
  }

  return <OrderDetails orderId={id} />;
}
