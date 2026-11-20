import type {
  AdminBrand,
  AdminCategory,
  AdminColor,
  AdminSize,
  AdminTag,
} from "@/features/catalog/types/adminCatalog.types";

import type { AdminProductVariant } from "./adminProductVariants.types";
import type { AdminProductImage } from "./adminProductImages.types";

/** Supported product genders. */
export type ProductGender = "MEN" | "WOMEN" | "UNISEX";

/** Supported product sizing systems. */
export type ProductSizeType = "APPAREL" | "FOOTWEAR";

/** Supported product lifecycle statuses. */
export type ProductStatus = "DRAFT" | "ACTIVE" | "ARCHIVED";

/** Product returned by admin list and write endpoints. */
export interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  shortDescription: string | null;
  price: string;
  categoryId: string;
  brandId: string | null;
  gender: ProductGender;
  sizeType: ProductSizeType | null;
  status: ProductStatus;
  isFeatured: boolean;
  metaTitle: string | null;
  metaDescription: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/** Full product details returned by the admin detail endpoint. */
export interface AdminProductDetail extends AdminProduct {
  category: AdminCategory;
  brand: AdminBrand | null;
  colors: AdminColor[];
  sizes: AdminSize[];
  tags: AdminTag[];
  variants: AdminProductVariant[];
  images: AdminProductImage[];
}

/** Payload used to create a product. New products are always created as drafts. */
export interface CreateAdminProductPayload {
  name: string;
  slug?: string;
  description?: string | null;
  shortDescription?: string | null;
  price: string;
  categoryId: string;
  brandId?: string | null;
  gender: ProductGender;
  sizeType?: ProductSizeType | null;
  isFeatured?: boolean;
  metaTitle?: string | null;
  metaDescription?: string | null;
}

/** Payload used to update editable product fields. */
export type UpdateAdminProductPayload =
  Partial<CreateAdminProductPayload>;

/** Pagination and supported admin product-list filters. */
export interface AdminProductsListParams {
  page?: number;
  limit?: number;
  status?: ProductStatus;
  isFeatured?: boolean;
  minPrice?: string;
  maxPrice?: string;
}

/** Pagination parameters for the deleted-products list. */
export interface AdminProductsTrashParams {
  page?: number;
  limit?: number;
}

/** Request body used to link a color to a product. */
export interface LinkProductColorPayload {
  colorId: string;
}

/** Request body used to link a size to a product. */
export interface LinkProductSizePayload {
  sizeId: string;
}

/** Request body used to replace all product tags. */
export interface SetProductTagsPayload {
  tagIds: string[];
}