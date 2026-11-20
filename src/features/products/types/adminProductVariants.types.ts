import type { ProductSizeType } from "./adminProductDetail.types";

/** Variant returned by the admin API. */
export interface AdminProductVariant {
  id: string;
  productId: string;
  colorId: string;
  sizeId: string | null;
  sku: string;
  price: string | null;
  effectivePrice: string;
  stockQuantity: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Payload used to create a product variant. */
export interface CreateAdminProductVariantPayload {
  colorId: string;
  sizeId?: string | null;
  sku: string;
  price?: string | null;
  stockQuantity?: number;
  isActive?: boolean;
}

/** Editable fields of an existing variant. */
export interface UpdateAdminProductVariantPayload {
  sku?: string;
  price?: string | null;
  isActive?: boolean;
}

/** Payload used to set the exact stock quantity. */
export interface SetAdminProductVariantStockPayload {
  stockQuantity: number;
}

/** Payload used to increase or decrease stock. */
export interface AdjustAdminProductVariantStockPayload {
  delta: number;
}

/** Product data required by the variants management screen. */
export interface AdminProductVariantsContext {
  id: string;
  name: string;
  price: string;
  sizeType: ProductSizeType | null;
}