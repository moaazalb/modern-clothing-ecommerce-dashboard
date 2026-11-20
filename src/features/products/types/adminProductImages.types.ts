/** Image returned by the admin product-images API. */
export interface AdminProductImage {
  id: string;
  productId: string;
  colorId: string | null;
  url: string;
  altText: string | null;
  sortOrder: number;
  createdAt: string;
}

/** Optional fields accepted when uploading a product image. */
export interface UploadAdminProductImageFields {
  colorId?: string;
  altText?: string;
}

/** Payload used to update an image's alternative text. */
export interface UpdateAdminProductImagePayload {
  altText?: string | null;
}

/** Payload used to reorder product images. */
export interface ReorderAdminProductImagesPayload {
  colorId?: string | null;
  imageIds: string[];
}