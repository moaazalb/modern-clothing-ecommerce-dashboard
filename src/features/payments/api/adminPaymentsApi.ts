import { baseApi } from "@/lib/api/baseApi";
import type { PaginatedResponse } from "@/lib/api/types";

import type {
  AdminPaymentDetail,
  AdminPaymentListParams,
  AdminPaymentSummary,
} from "../types/adminPayments.types";

/**
 * Admin payment endpoints injected into the central API instance.
 */
export const adminPaymentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /**
     * Lists payment attempts, newest first.
     */
    getAdminPayments: builder.query<
      PaginatedResponse<AdminPaymentSummary>,
      AdminPaymentListParams
    >({
      query: (params) => ({ url: "admin/payments", params }),
      providesTags: (result) => [
        ...(result?.items ?? []).map(({ id }) => ({
          type: "Payment" as const,
          id,
        })),
        { type: "Payment" as const, id: "LIST" },
      ],
    }),

    /**
     * Retrieves a payment attempt with its webhook events.
     */
    getAdminPayment: builder.query<AdminPaymentDetail, string>({
      query: (id) => `admin/payments/${encodeURIComponent(id)}`,
      providesTags: (_result, _error, id) => [{ type: "Payment", id }],
    }),

    /**
     * Retries the refund of a payment now.
     * Answers 409 REFUND_NOT_NEEDED when there is nothing to refund and
     * 502 REFUND_FAILED when the gateway refused or is unreachable.
     * The order changes too, so its list is refreshed.
     */
    refundPayment: builder.mutation<AdminPaymentDetail, string>({
      query: (id) => ({
        url: `admin/payments/${encodeURIComponent(id)}/refund`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Payment", id },
        { type: "Payment", id: "LIST" },
        { type: "Order", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetAdminPaymentsQuery,
  useGetAdminPaymentQuery,
  useRefundPaymentMutation,
} = adminPaymentsApi;