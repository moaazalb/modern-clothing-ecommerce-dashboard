import type { Metadata } from "next";
import type { ReactElement } from "react";

import { PaymentsList } from "@/components/payments/PaymentsList";
import { PAYMENT_ATTEMPT_STATUSES } from "@/features/payments/types/adminPayments.types";
import type { RefundFilter } from "@/features/payments/types/adminPayments.types";

export const metadata: Metadata = {
  title: "Payments",
};

interface PaymentsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/**
 * Returns the first value of a search parameter.
 *
 * @param value - A string or a list of strings.
 * @returns The first string, or undefined.
 */
function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Payments list. The filters and the page come from the URL; anything
 * invalid is dropped, so a hand-written URL can never make the API answer 400.
 *
 * @param props - Page props.
 * @returns The payments page.
 */
export default async function PaymentsPage({
  searchParams,
}: PaymentsPageProps): Promise<ReactElement> {
  const raw = await searchParams;

  const statusParam = first(raw.status);
  const status = PAYMENT_ATTEMPT_STATUSES.find((value) => value === statusParam);

  const refundParam = first(raw.refund);
  const refund: RefundFilter | undefined =
    refundParam === "needed" || refundParam === "not-needed"
      ? refundParam
      : undefined;

  const parsedPage = Number.parseInt(first(raw.page) ?? "", 10);
  const page =
    Number.isInteger(parsedPage) && parsedPage >= 1 && parsedPage <= 10_000
      ? parsedPage
      : 1;

  return <PaymentsList page={page} status={status} refund={refund} />;
}