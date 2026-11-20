
/**
 * Supported order lifecycle statuses.
 */
export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

/**
 * Supported payment methods.
 */
export type PaymentMethod = "COD" | "ONLINE";

/**
 * Supported payment statuses.
 */
export type PaymentStatus =
  | "UNPAID"
  | "PAID"
  | "REFUND_PENDING"
  | "REFUNDED";

/**
 * Query parameters used to filter and paginate admin orders.
 */
export interface AdminOrderListParams {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  userId?: string;
  from?: string;
  to?: string;
  q?: string;
}

/**
 * A single product variant included in an order.
 */
export interface AdminOrderItem {
  id: string;
  variantId: string;
  productName: string;
  sku: string;
  colorName: string;
  sizeName: string | null;
  sizeCode: string | null;
  unitPrice: string;
  quantity: number;
  lineTotal: string;
}

/**
 * Shipping information attached to an order.
 */
export interface AdminOrderShipping {
  name: string;
  phone: string;
  country: string;
  city: string;
  address: string;
  notes: string | null;
}

/**
 * An entry in the admin order status history.
 */
export interface AdminOrderStatusEntry {
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  changedByUserId: string | null;
  note: string | null;
  createdAt: string;
}

/**
 * Customer information attached to an admin order.
 */
export interface AdminOrderCustomer {
  userId: string;
  email: string;
}

/**
 * A summarized order returned by the admin list endpoint.
 */
export interface AdminOrderSummary {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  total: string;
  currency: string;
  itemCount: number;
  createdAt: string;
}

/**
 * Full order details returned by the admin details endpoint.
 */
export interface AdminOrderDetail {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  currency: string;
  subtotal: string;
  shippingFee: string;
  total: string;
  shipping: AdminOrderShipping;
  customerNote: string | null;
  items: AdminOrderItem[];
  statusHistory: AdminOrderStatusEntry[];
  cancelledAt: string | null;
  cancelReason: string | null;
  createdAt: string;
  updatedAt: string;
  customer: AdminOrderCustomer;
}

/**
 * Payload for internal admin notes during order transitions.
 */
export interface AdminOrderNotePayload {
  note?: string;
}

/**
 * Payload used when an admin cancels an order.
 */
export interface AdminCancelOrderPayload {
  reason?: string;
}

/**
 * Arguments required to perform a regular order transition.
 */
export interface AdminOrderActionArgs {
  id: string;
  body: AdminOrderNotePayload;
}

/**
 * Arguments required to cancel an order.
 */
export interface AdminCancelOrderArgs {
  id: string;
  body: AdminCancelOrderPayload;
}
