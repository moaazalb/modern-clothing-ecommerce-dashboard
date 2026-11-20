"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReactElement } from "react";

import { PaymentDetailView } from "@/components/payments/PaymentDetailView";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";
import { Button } from "@/components/ui/button";
import {
  useGetAdminPaymentQuery,
  useRefundPaymentMutation,
} from "@/features/payments/api/adminPaymentsApi";
import {
  getApiErrorCode,
  getApiErrorMessage,
} from "@/lib/api/getApiErrorMessage";
import { formatPrice } from "@/lib/utils/price/price";

interface PaymentDetailProps {
  paymentId: string;
}

/**
 * Checks whether a failed request means the payment does not exist.
 *
 * @param error - The error returned by RTK Query.
 * @returns True for 404 and 400 (a malformed id).
 */
function isNotFound(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    (error.status === 404 || error.status === 400)
  );
}

/**
 * One payment attempt with its gateway events, and the button that retries
 * the refund when the money must be returned.
 *
 * Retrying is safe: the refund uses a stable idempotency key per payment, so
 * the gateway never returns the money twice.
 *
 * @param props - Component props.
 * @param props.paymentId - Payment UUID from the URL.
 * @returns The screen.
 */
export function PaymentDetail({ paymentId }: PaymentDetailProps): ReactElement {
  const {
    data: payment,
    isLoading,
    error,
    refetch,
  } = useGetAdminPaymentQuery(paymentId, { refetchOnMountOrArgChange: true });

  const [refundPayment, { isLoading: isRefunding }] = useRefundPaymentMutation();

  const [isConfirming, setIsConfirming] = useState<boolean>(false);
  const [refundError, setRefundError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  /**
   * Asks the gateway to return the money.
   *
   * @returns {Promise<void>}
   */
  const handleRefund = async (): Promise<void> => {
    setRefundError(null);
    setNotice(null);

    try {
      const updated = await refundPayment(paymentId).unwrap();

      setIsConfirming(false);
      setNotice(
        updated.status === "REFUNDED"
          ? "The money was returned to the customer."
          : "The refund was requested. The gateway will confirm it shortly.",
      );
    } catch (failure: unknown) {
      // The backend stores the last refund error and the payment may have
      // changed since the page loaded, so it is reloaded in every case.
      void refetch();

      if (getApiErrorCode(failure) === "REFUND_NOT_NEEDED") {
        setIsConfirming(false);
        setNotice("This payment does not need a refund anymore.");
        return;
      }

      setRefundError(getApiErrorMessage(failure));
    }
  };

  if (isLoading) {
    return (
      <p role="status" className="py-16 text-center text-[#806B56]">
        Loading the payment...
      </p>
    );
  }

  if (error !== undefined || !payment) {
    return (
      <div role="alert" className="flex flex-col items-center gap-4 py-16">
        <p className="text-sm text-[#806B56]">
          {isNotFound(error) ? "Payment not found." : getApiErrorMessage(error)}
        </p>

        {isNotFound(error) ? (
          <Button asChild variant="outline">
            <Link href="/payments">Back to payments</Link>
          </Button>
        ) : (
          <Button type="button" variant="outline" onClick={() => void refetch()}>
            Try again
          </Button>
        )}
      </div>
    );
  }

  return (
    <>
      {notice && (
        <p
          role="status"
          className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {notice}
        </p>
      )}

      <PaymentDetailView
        payment={payment}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href="/payments">Back to payments</Link>
            </Button>

            {payment.refundNeeded && (
              <Button
                type="button"
                onClick={() => {
                  setRefundError(null);
                  setIsConfirming(true);
                }}
                className="bg-[#A87945] text-white hover:bg-[#4B3621]"
              >
                Retry refund
              </Button>
            )}
          </div>
        }
      />

      <ConfirmDialog
        open={isConfirming}
        onOpenChange={(open) => {
          if (!open && !isRefunding) setIsConfirming(false);
        }}
        title="Retry the refund?"
        description={`The gateway will be asked to return ${formatPrice(payment.amount)} for order ${payment.orderNumber}. Repeating the request never returns the money twice.`}
        confirmLabel="Refund now"
        isLoading={isRefunding}
        errorMessage={refundError}
        onConfirm={() => void handleRefund()}
      />
    </>
  );
}