
import { baseApi } from "@/lib/api/baseApi";
import type { PaginatedResponse } from "@/lib/api/types";

import type {
  AdminCancelOrderArgs,
  AdminOrderActionArgs,
  AdminOrderDetail,
  AdminOrderListParams,
  AdminOrderSummary,
} from "../types/adminOrders.types";

/**
 * Removes undefined and empty string values from query parameters.
 *
 * @param params - Original order list parameters.
 * @returns Clean query parameters accepted by the backend.
 */
function compactParams(
  params: AdminOrderListParams,
): Record<string, string | number> {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== "",
    ),
  ) as Record<string, string | number>;
}

/**
 * Admin order endpoints.
 *
 * Supports paginated listing, order details and status transitions.
 */
export const adminOrdersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /**
     * Retrieves a paginated list of admin orders.
     */
    getAdminOrders: builder.query<
      PaginatedResponse<AdminOrderSummary>,
      AdminOrderListParams
    >({
      query: (params) => ({
        url: "admin/orders",
        params: compactParams(params),
      }),
      providesTags: (result) => [
        ...(result?.items ?? []).map(({ id }) => ({
          type: "Order" as const,
          id,
        })),
        { type: "Order" as const, id: "LIST" },
      ],
    }),

    /**
     * Retrieves full details of a single order.
     */
    getAdminOrderById: builder.query<AdminOrderDetail, string>({
      query: (id) => ({
        url: `admin/orders/${encodeURIComponent(id)}`,
      }),
      providesTags: (_result, _error, id) => [
        { type: "Order", id },
      ],
    }),

    /**
     * Confirms a pending order.
     */
    confirmAdminOrder: builder.mutation<
      AdminOrderDetail,
      AdminOrderActionArgs
    >({
      query: ({ id, body }) => ({
        url: `admin/orders/${encodeURIComponent(id)}/confirm`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Order", id },
        { type: "Order", id: "LIST" },
      ],
    }),

    /**
     * Marks a confirmed order as shipped.
     */
    shipAdminOrder: builder.mutation<
      AdminOrderDetail,
      AdminOrderActionArgs
    >({
      query: ({ id, body }) => ({
        url: `admin/orders/${encodeURIComponent(id)}/ship`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Order", id },
        { type: "Order", id: "LIST" },
      ],
    }),

    /**
     * Marks a shipped order as delivered.
     */
    deliverAdminOrder: builder.mutation<
      AdminOrderDetail,
      AdminOrderActionArgs
    >({
      query: ({ id, body }) => ({
        url: `admin/orders/${encodeURIComponent(id)}/deliver`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Order", id },
        { type: "Order", id: "LIST" },
      ],
    }),

    /**
     * Cancels a pending or confirmed order.
     */
    cancelAdminOrder: builder.mutation<
      AdminOrderDetail,
      AdminCancelOrderArgs
    >({
      query: ({ id, body }) => ({
        url: `admin/orders/${encodeURIComponent(id)}/cancel`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Order", id },
        { type: "Order", id: "LIST" },
      ],
    }),
  }),
});

/**
 * Generated RTK Query hooks for admin order operations.
 */
export const {
  useGetAdminOrdersQuery,
  useGetAdminOrderByIdQuery,
  useConfirmAdminOrderMutation,
  useShipAdminOrderMutation,
  useDeliverAdminOrderMutation,
  useCancelAdminOrderMutation,
} = adminOrdersApi;
