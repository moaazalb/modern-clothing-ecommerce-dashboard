import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";

import { PaymentDetail } from "@/components/payments/PaymentDetail";
import { isUuid } from "@/lib/utils/uuid/uuid";

export const metadata: Metadata = {
  title: "Payment details",
};

interface PaymentPageProps {
  params: Promise<{ id: string }>;
}

/**
 * One payment attempt. A malformed id is "not found" (the API would answer 400).
 *
 * @param props - Page props.
 * @returns The payment page.
 */
export default async function PaymentPage({
  params,
}: PaymentPageProps): Promise<ReactElement> {
  const { id } = await params;

  if (!isUuid(id)) {
    notFound();
  }

  return <PaymentDetail paymentId={id} />;
}