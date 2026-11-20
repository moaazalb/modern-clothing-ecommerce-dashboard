
"use client";

import Link from "next/link";
import { useState, type ReactElement } from "react";

import { AdminPagination } from "@/components/admin/ui/AdminPagination";
import type { DataTableColumn } from "@/components/admin/ui/DataTable";
import { DataTable } from "@/components/admin/ui/DataTable";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { OrderStatusPill } from "@/components/orders/OrderStatusPill";
import { useGetAdminOrdersQuery } from "@/features/orders/api/adminOrdersApi";
import type {
  AdminOrderSummary,
  OrderStatus,
  PaymentStatus,
} from "@/features/orders/types/adminOrders.types";
import {
  formatOrderDate,
  formatOrderMoney,
} from "@/lib/shared/orders-shared";
import { getApiErrorMessage } from "@/lib/api/getApiErrorMessage";

const PAGE_SIZE = 20;

/**
 * Available order status filter options.
 */
const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

/**
 * Available payment status filter options.
 */
const PAYMENT_STATUSES: PaymentStatus[] = [
  "UNPAID",
  "PAID",
  "REFUND_PENDING",
  "REFUNDED",
];

/**
 * Admin orders listing screen.
 *
 * @returns The orders management screen.
 */
export function OrdersAdmin(): ReactElement {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const query = useGetAdminOrdersQuery({
    page,
    limit: PAGE_SIZE,
    q: search.trim() || undefined,
    status: (status || undefined) as OrderStatus | undefined,
    paymentStatus: (paymentStatus || undefined) as
      | PaymentStatus
      | undefined,
    from: from || undefined,
    to: to || undefined,
  });

  const orders = query.data?.items ?? [];
  const meta = query.data?.meta;

  /**
   * Resets pagination when a filter changes.
   */
  function resetPage(): void {
    setPage(1);
  }

  /**
   * Clears all list filters.
   */
  function clearFilters(): void {
    setSearch("");
    setStatus("");
    setPaymentStatus("");
    setFrom("");
    setTo("");
    setPage(1);
  }

  /**
   * Builds the order table columns.
   *
   * @returns The configured columns.
   */
  function getColumns(): readonly DataTableColumn<AdminOrderSummary>[] {
    return [
      {
        header: "Order",
        cell: (order) => (
          <Link
            href={`/orders/${order.id}`}
            className="font-semibold text-[#4B3621] hover:text-[#A87945] hover:underline"
          >
            {order.orderNumber}
          </Link>
        ),
      },
      {
        header: "Date",
        cell: (order) => (
          <span className="whitespace-nowrap text-xs text-[#806B56]">
            {formatOrderDate(order.createdAt)}
          </span>
        ),
      },
      {
        header: "Items",
        cell: (order) => order.itemCount,
      },
      {
        header: "Total",
        cell: (order) => (
          <span className="whitespace-nowrap font-semibold">
            {formatOrderMoney(order.total, order.currency)}
          </span>
        ),
      },
      {
        header: "Order status",
        cell: (order) => <OrderStatusPill status={order.status} />,
      },
      {
        header: "Payment",
        cell: (order) => (
          <OrderStatusPill status={order.paymentStatus} type="payment" />
        ),
      },
      {
        header: "",
        className: "text-end",
        cell: (order) => (
          <Link
            href={`/orders/${order.id}`}
            className="text-sm font-semibold text-[#A87945] hover:underline"
          >
            View details
          </Link>
        ),
      },
    ];
  }

  const columns = getColumns();

  return (
    <section>
      <PageHeader
        title="Orders"
        description="Review customer orders and manage their fulfillment."
      />

      <div className="mb-5 rounded-xl border border-[#E8D8C3] bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="sm:col-span-2">
            <label
              htmlFor="orders-search"
              className="mb-1.5 block text-xs font-semibold text-[#806B56]"
            >
              Search orders
            </label>

            <input
              id="orders-search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                resetPage();
              }}
              placeholder="Order number, email, name or phone..."
              maxLength={100}
              className="h-10 w-full rounded-lg border border-[#E8D8C3] px-3 text-sm text-[#4B3621] outline-none focus:border-[#A87945] focus:ring-2 focus:ring-[#A87945]/10"
            />
          </div>

          <div>
            <label
              htmlFor="orders-status"
              className="mb-1.5 block text-xs font-semibold text-[#806B56]"
            >
              Order status
            </label>

            <select
              id="orders-status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                resetPage();
              }}
              className="h-10 w-full rounded-lg border border-[#E8D8C3] bg-white px-3 text-sm text-[#4B3621] outline-none focus:border-[#A87945]"
            >
              <option value="">All statuses</option>
              {ORDER_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="orders-payment"
              className="mb-1.5 block text-xs font-semibold text-[#806B56]"
            >
              Payment status
            </label>

            <select
              id="orders-payment"
              value={paymentStatus}
              onChange={(event) => {
                setPaymentStatus(event.target.value);
                resetPage();
              }}
              className="h-10 w-full rounded-lg border border-[#E8D8C3] bg-white px-3 text-sm text-[#4B3621] outline-none focus:border-[#A87945]"
            >
              <option value="">All payment statuses</option>
              {PAYMENT_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="orders-from"
              className="mb-1.5 block text-xs font-semibold text-[#806B56]"
            >
              From date
            </label>

            <input
              id="orders-from"
              type="date"
              value={from}
              max={to || undefined}
              onChange={(event) => {
                setFrom(event.target.value);
                resetPage();
              }}
              className="h-10 w-full rounded-lg border border-[#E8D8C3] px-3 text-sm text-[#4B3621] outline-none focus:border-[#A87945]"
            />
          </div>

          <div>
            <label
              htmlFor="orders-to"
              className="mb-1.5 block text-xs font-semibold text-[#806B56]"
            >
              To date
            </label>

            <input
              id="orders-to"
              type="date"
              value={to}
              min={from || undefined}
              onChange={(event) => {
                setTo(event.target.value);
                resetPage();
              }}
              className="h-10 w-full rounded-lg border border-[#E8D8C3] px-3 text-sm text-[#4B3621] outline-none focus:border-[#A87945]"
            />
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={clearFilters}
              className="h-10 rounded-lg border border-[#E8D8C3] px-4 text-sm font-semibold text-[#806B56] transition-colors hover:bg-[#F8F4ED]"
            >
              Clear filters
            </button>
          </div>
        </div>
      </div>

      {query.isError && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <span>{getApiErrorMessage(query.error)}</span>

          <button
            type="button"
            onClick={() => query.refetch()}
            className="font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {query.isLoading ? (
        <div className="rounded-xl border border-[#E8D8C3] bg-white p-10 text-center text-sm text-[#806B56]">
          Loading orders...
        </div>
      ) : !query.isError && orders.length === 0 ? (
        <div className="rounded-xl border border-[#E8D8C3] bg-white p-10 text-center">
          <p className="font-semibold text-[#4B3621]">
            No orders found
          </p>
          <p className="mt-1 text-sm text-[#806B56]">
            Try changing or clearing your filters.
          </p>
        </div>
      ) : (
        <>
          <DataTable
            caption="Admin orders"
            columns={columns}
            rows={orders}
            getRowKey={(order) => order.id}
            isDimmed={query.isFetching}
          />

          {meta && (
            <AdminPagination
              meta={meta}
              onPageChange={setPage}
              disabled={query.isFetching}
            />
          )}
        </>
      )}
    </section>
  );
}
