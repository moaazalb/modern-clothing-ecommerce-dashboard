

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parentId: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminBrand {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  websiteUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminColor {
  id: string;
  name: string;
  slug: string;
  hexCode: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSize {
  id: string;
  name: string;
  code: string;
  sizeType: SizeType;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminTag {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Query parameters of the admin list endpoints. sizeType is accepted only
 * by the sizes list (the API rejects unknown parameters).
 */
export interface CatalogListParams {
  page?: number;
  limit?: number;
  q?: string;
  isActive?: boolean;
  sizeType?: SizeType;
}

/** Null clears the optional fields; a missing field is left unchanged. */
export interface CreateCategoryPayload {
  name: string;
  slug?: string;
  description?: string | null;
  parentId?: string | null;
  isActive?: boolean;
  sortOrder?: number;
}
export type UpdateCategoryPayload = Partial<CreateCategoryPayload>;

export interface CreateBrandPayload {
  name: string;
  slug?: string;
  description?: string | null;
  logoUrl?: string | null;
  websiteUrl?: string | null;
  isActive?: boolean;
}
export type UpdateBrandPayload = Partial<CreateBrandPayload>;

export interface CreateColorPayload {
  name: string;
  slug?: string;
  hexCode: string;
  isActive?: boolean;
}
export type UpdateColorPayload = Partial<CreateColorPayload>;

export interface CreateSizePayload {
  name: string;
  code: string;
  sizeType: SizeType;
  sortOrder?: number;
  isActive?: boolean;
}
/** The sizing system of an existing size can never change. */
export type UpdateSizePayload = Partial<Omit<CreateSizePayload, "sizeType">>;

export interface CreateTagPayload {
  name: string;
  slug?: string;
  isActive?: boolean;
}
export type UpdateTagPayload = Partial<CreateTagPayload>;

/**
 * Supported sizing systems returned by the backend.
 *
 * These values must match the backend SizeType enum.
 */
export type SizeType = "APPAREL" | "FOOTWEAR";