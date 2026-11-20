
"use client";

import Link from "next/link";
import { useState, type ReactElement } from "react";

import { Button } from "@/components/ui/button";
import {
  useCancelAdminOrderMutation,
  useConfirmAdminOrderMutation,
  useDeliverAdminOrderMutation,
  useGetAdminOrderByIdQuery,
  useShipAdminOrderMutation,
} from "@/features/orders/api/adminOrdersApi";
import type {
  AdminOrderDetail,
  OrderStatus,
} from "@/features/orders/types/adminOrders.types";
import { getApiErrorMessage } from "@/lib/api/getApiErrorMessage";
import {
  formatOrderDate,
  formatOrderMoney,
  getNextOrderAction,
  PAYMENT_METHOD_LABELS,
} from "@/lib/shared/orders-shared";

import { OrderActionDialog } from "./OrderActionDialog";
import { OrderStatusPill } from "./OrderStatusPill";

interface OrderDetailsProps {
  orderId: string;
}

type DialogAction = "confirm" | "ship" | "deliver" | "cancel";

/**
 * Displays one labeled value in the order details page.
 *
 * @param props - Label and value to display.
 * @returns The detail item.
 */
function DetailItem({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}): ReactElement {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-[#806B56]">{label}</p>
      <div className="mt-1 break-words text-sm font-semibold text-[#4B3621]">
        {value}
      </div>
    </div>
  );
}

/**
 * Returns the action dialog configuration.
 *
 * @param action - Selected order action.
 * @returns Dialog labels and descriptions.
 */
function getActionDialogConfig(action: DialogAction): {
  title: string;
  description: string;
  confirmLabel: string;
  fieldLabel: string;
  placeholder: string;
} {
  switch (action) {
    case "confirm":
      return {
        title: "Confirm order",
        description: "Confirm that this order is ready for processing.",
        confirmLabel: "Confirm order",
        fieldLabel: "Internal note (optional)",
        placeholder: "Add an internal note for your team...",
      };

    case "ship":
      return {
        title: "Ship order",
        description: "Mark this order as shipped.",
        confirmLabel: "Mark as shipped",
        fieldLabel: "Internal note (optional)",
        placeholder: "Add shipping details for your team...",
      };

    case "deliver":
      return {
        title: "Deliver order",
        description: "Mark this order as delivered.",
        confirmLabel: "Mark as delivered",
        fieldLabel: "Internal note (optional)",
        placeholder: "Add an internal note for your team...",
      };

    case "cancel":
      return {
        title: "Cancel order",
        description:
          "This action cannot be undone. The cancellation reason will be visible to the customer.",
        confirmLabel: "Cancel order",
        fieldLabel: "Cancellation reason (optional)",
        placeholder: "Explain why this order is being cancelled...",
      };
  }
}

/**
 * Displays the complete details and available actions for an order.
 *
 * @param props - Component props.
 * @returns The order details screen.
 */
export function OrderDetails({
  orderId,
}: OrderDetailsProps): ReactElement {
  const orderQuery = useGetAdminOrderByIdQuery(orderId);

  const [confirmOrder, confirmState] = useConfirmAdminOrderMutation();
  const [shipOrder, shipState] = useShipAdminOrderMutation();
  const [deliverOrder, deliverState] = useDeliverAdminOrderMutation();
  const [cancelOrder, cancelState] = useCancelAdminOrderMutation();

  const [activeDialog, setActiveDialog] = useState<DialogAction | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const order = orderQuery.data;
  const isActionLoading =
    confirmState.isLoading ||
    shipState.isLoading ||
    deliverState.isLoading ||
    cancelState.isLoading;

  /**
   * Opens an action dialog and clears its previous error.
   *
   * @param action - Action to perform.
   */
  function openActionDialog(action: DialogAction): void {
    setActionError(null);
    setActiveDialog(action);
  }

  /**
   * Closes the current action dialog.
   *
   * @param open - Whether the dialog should remain open.
   */
  function handleDialogOpenChange(open: boolean): void {
    if (!open && !isActionLoading) {
      setActiveDialog(null);
      setActionError(null);
    }
  }

  /**
   * Executes the selected order action.
   *
   * @param value - Internal note or cancellation reason.
   */
  async function handleActionConfirm(value: string): Promise<void> {
    if (!activeDialog || !order) {
      return;
    }

    setActionError(null);

    try {
      if (activeDialog === "confirm") {
        await confirmOrder({
          id: order.id,
          body: { note: value || undefined },
        }).unwrap();
      }

      if (activeDialog === "ship") {
        await shipOrder({
          id: order.id,
          body: { note: value || undefined },
        }).unwrap();
      }

      if (activeDialog === "deliver") {
        await deliverOrder({
          id: order.id,
          body: { note: value || undefined },
        }).unwrap();
      }

      if (activeDialog === "cancel") {
        await cancelOrder({
          id: order.id,
          body: { reason: value || undefined },
        }).unwrap();
      }

      setActiveDialog(null);
      setActionError(null);
      await orderQuery.refetch();
    } catch (error) {
      setActionError(getApiErrorMessage(error));
    }
  }

  /**
   * Retries loading the order details.
   */
  function retryLoading(): void {
    void orderQuery.refetch();
  }

  if (orderQuery.isLoading) {
    return (
      <div className="rounded-xl border border-[#E8D8C3] bg-white p-10 text-center text-sm text-[#806B56]">
        Loading order details...
      </div>
    );
  }

  if (orderQuery.isError || !order) {
    return (
      <div className="rounded-xl border border-[#E8D8C3] bg-white p-8">
        <p className="font-semibold text-[#4B3621]">
          Could not load this order
        </p>

        <p role="alert" className="mt-2 text-sm text-red-700">
          {orderQuery.error
            ? getApiErrorMessage(orderQuery.error)
            : "Order not found."}
        </p>

        <div className="mt-5 flex gap-2">
          <Button type="button" variant="outline" onClick={retryLoading}>
            Try again
          </Button>

          <Button asChild variant="outline">
            <Link href="/orders">Back to orders</Link>
          </Button>
        </div>
      </div>
    );
  }

  const nextAction = getNextOrderAction(order.status);
  const canCancel =
    order.status === "PENDING" || order.status === "CONFIRMED";

  const dialogConfig = activeDialog
    ? getActionDialogConfig(activeDialog)
    : null;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/orders"
            className="text-sm font-medium text-[#A87945] hover:underline"
          >
            ← Back to orders
          </Link>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#4B3621] sm:text-3xl">
            {order.orderNumber}
          </h1>

          <p className="mt-1 text-sm text-[#806B56]">
            Created {formatOrderDate(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <OrderStatusPill status={order.status} />
          <OrderStatusPill status={order.paymentStatus} type="payment" />
        </div>
      </div>

      <div className="rounded-xl border border-[#E8D8C3] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-semibold text-[#4B3621]">
              Order actions
            </h2>
            <p className="mt-1 text-xs text-[#806B56]">
              Available actions depend on the current order status.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {nextAction === "confirm" && (
              <Button
                type="button"
                disabled={isActionLoading}
                onClick={() => openActionDialog("confirm")}
                className="bg-[#4B3621] text-white hover:bg-[#382817]"
              >
                Confirm order
              </Button>
            )}

            {nextAction === "ship" && (
              <Button
                type="button"
                disabled={isActionLoading}
                onClick={() => openActionDialog("ship")}
                className="bg-[#4B3621] text-white hover:bg-[#382817]"
              >
                Mark as shipped
              </Button>
            )}

            {nextAction === "deliver" && (
              <Button
                type="button"
                disabled={isActionLoading}
                onClick={() => openActionDialog("deliver")}
                className="bg-emerald-700 text-white hover:bg-emerald-800"
              >
                Mark as delivered
              </Button>
            )}

            {canCancel && (
              <Button
                type="button"
                variant="outline"
                disabled={isActionLoading}
                onClick={() => openActionDialog("cancel")}
                className="border-red-200 text-red-700 hover:bg-red-50"
              >
                Cancel order
              </Button>
            )}
          </div>
        </div>

        {order.status === "DELIVERED" && (
          <p className="mt-3 text-sm text-emerald-700">
            This order has been delivered.
          </p>
        )}

        {order.status === "CANCELLED" && (
          <p className="mt-3 text-sm text-red-700">
            This order has been cancelled.
          </p>
        )}
      </div>

      {order.status === "CANCELLED" && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <h2 className="font-semibold text-red-800">
            Cancellation information
          </h2>

          <p className="mt-2 text-sm text-red-700">
            {order.cancelReason || "No cancellation reason was provided."}
          </p>

          {order.cancelledAt && (
            <p className="mt-2 text-xs text-red-600">
              Cancelled at {formatOrderDate(order.cancelledAt)}
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <div className="rounded-xl border border-[#E8D8C3] bg-white p-4 shadow-sm sm:p-5">
            <h2 className="mb-5 font-semibold text-[#4B3621]">
              Order items
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-start text-sm">
                <thead>
                  <tr className="border-b border-[#E8D8C3] text-xs text-[#806B56]">
                    <th className="pb-3 text-start font-semibold">Product</th>
                    <th className="pb-3 text-start font-semibold">SKU</th>
                    <th className="pb-3 text-end font-semibold">Qty</th>
                    <th className="pb-3 text-end font-semibold">Unit price</th>
                    <th className="pb-3 text-end font-semibold">Total</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#E8D8C3]">
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-4 pr-3">
                        <p className="font-semibold text-[#4B3621]">
                          {item.productName}
                        </p>

                        <p className="mt-1 text-xs text-[#806B56]">
                          {item.colorName}
                          {item.sizeName ? ` · ${item.sizeName}` : ""}
                          {item.sizeCode ? ` (${item.sizeCode})` : ""}
                        </p>
                      </td>

                      <td className="py-4 text-xs text-[#806B56]">
                        {item.sku}
                      </td>

                      <td className="py-4 text-end text-[#4B3621]">
                        {item.quantity}
                      </td>

                      <td className="py-4 text-end whitespace-nowrap text-[#4B3621]">
                        {formatOrderMoney(item.unitPrice, order.currency)}
                      </td>

                      <td className="py-4 text-end whitespace-nowrap font-semibold text-[#4B3621]">
                        {formatOrderMoney(item.lineTotal, order.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ml-auto mt-5 max-w-xs space-y-3 border-t border-[#E8D8C3] pt-4">
              <div className="flex justify-between gap-4 text-sm">
                <span className="text-[#806B56]">Subtotal</span>
                <span className="font-medium text-[#4B3621]">
                  {formatOrderMoney(order.subtotal, order.currency)}
                </span>
              </div>

              <div className="flex justify-between gap-4 text-sm">
                <span className="text-[#806B56]">Shipping fee</span>
                <span className="font-medium text-[#4B3621]">
                  {formatOrderMoney(order.shippingFee, order.currency)}
                </span>
              </div>

              <div className="flex justify-between gap-4 border-t border-[#E8D8C3] pt-3">
                <span className="font-semibold text-[#4B3621]">
                  Total
                </span>
                <span className="text-lg font-bold text-[#4B3621]">
                  {formatOrderMoney(order.total, order.currency)}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#E8D8C3] bg-white p-4 shadow-sm sm:p-5">
            <h2 className="mb-4 font-semibold text-[#4B3621]">
              Status history
            </h2>

            {order.statusHistory.length === 0 ? (
              <p className="text-sm text-[#806B56]">
                No status history available.
              </p>
            ) : (
              <ol className="space-y-5">
                {order.statusHistory.map((entry, index) => (
                  <li key={`${entry.createdAt}-${index}`} className="flex gap-3">
                    <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F8F4ED] text-xs font-bold text-[#A87945]">
                      {index + 1}
                    </div>

                    <div className="min-w-0 flex-1 border-b border-[#E8D8C3] pb-4 last:border-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {entry.fromStatus && (
                          <>
                            <OrderStatusPill status={entry.fromStatus} />
                            <span className="text-xs text-[#806B56]">→</span>
                          </>
                        )}

                        <OrderStatusPill status={entry.toStatus} />
                      </div>

                      {entry.note && (
                        <p className="mt-2 text-sm text-[#4B3621]">
                          {entry.note}
                        </p>
                      )}

                      <p className="mt-2 text-xs text-[#806B56]">
                        {formatOrderDate(entry.createdAt)}
                      </p>

                      {entry.changedByUserId && (
                        <p className="mt-1 break-all text-xs text-[#806B56]">
                          Changed by: {entry.changedByUserId}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-xl border border-[#E8D8C3] bg-white p-4 shadow-sm sm:p-5">
            <h2 className="mb-5 font-semibold text-[#4B3621]">
              Customer
            </h2>

            <div className="space-y-4">
              <DetailItem label="Email" value={order.customer.email} />
              <DetailItem label="User ID" value={order.customer.userId} />
            </div>
          </div>

          <div className="rounded-xl border border-[#E8D8C3] bg-white p-4 shadow-sm sm:p-5">
            <h2 className="mb-5 font-semibold text-[#4B3621]">
              Shipping address
            </h2>

            <div className="space-y-4">
              <DetailItem label="Recipient" value={order.shipping.name} />
              <DetailItem label="Phone" value={order.shipping.phone} />
              <DetailItem label="Country" value={order.shipping.country} />
              <DetailItem label="City" value={order.shipping.city} />
              <DetailItem label="Address" value={order.shipping.address} />

              {order.shipping.notes && (
                <DetailItem
                  label="Shipping notes"
                  value={order.shipping.notes}
                />
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[#E8D8C3] bg-white p-4 shadow-sm sm:p-5">
            <h2 className="mb-5 font-semibold text-[#4B3621]">
              Payment
            </h2>

            <div className="space-y-4">
              <DetailItem
                label="Method"
                value={PAYMENT_METHOD_LABELS[order.paymentMethod]}
              />

              <DetailItem
                label="Status"
                value={
                  <OrderStatusPill
                    status={order.paymentStatus}
                    type="payment"
                  />
                }
              />

              <DetailItem
                label="Currency"
                value={order.currency}
              />
            </div>
          </div>

          {order.customerNote && (
            <div className="rounded-xl border border-[#E8D8C3] bg-white p-4 shadow-sm sm:p-5">
              <h2 className="mb-3 font-semibold text-[#4B3621]">
                Customer note
              </h2>

              <p className="whitespace-pre-wrap text-sm text-[#806B56]">
                {order.customerNote}
              </p>
            </div>
          )}

          <div className="rounded-xl border border-[#E8D8C3] bg-white p-4 shadow-sm sm:p-5">
            <h2 className="mb-4 font-semibold text-[#4B3621]">
              Timestamps
            </h2>

            <div className="space-y-4">
              <DetailItem
                label="Created"
                value={formatOrderDate(order.createdAt)}
              />

              <DetailItem
                label="Last updated"
                value={formatOrderDate(order.updatedAt)}
              />
            </div>
          </div>
        </div>
      </div>

      {activeDialog && dialogConfig && (
        <OrderActionDialog
          open
          onOpenChange={handleDialogOpenChange}
          title={dialogConfig.title}
          description={dialogConfig.description}
          confirmLabel={dialogConfig.confirmLabel}
          fieldLabel={dialogConfig.fieldLabel}
          placeholder={dialogConfig.placeholder}
          isLoading={isActionLoading}
          errorMessage={actionError}
          onConfirm={handleActionConfirm}
        />
      )}
    </section>
  );
}
