import { baseApi } from "@/lib/api/baseApi";

import type {
  AdminProductImage,
  UpdateAdminProductImagePayload,
  ReorderAdminProductImagesPayload,
} from "../types/adminProductImages.types";

/**
 * Builds a product images URL.
 *
 * @param productId - Product UUID.
 * @returns Product images resource URL.
 */
function imagesUrl(productId: string): string {
  return `admin/products/${encodeURIComponent(productId)}/images`;
}

/**
 * Builds a single product image URL.
 *
 * @param productId - Product UUID.
 * @param imageId - Image UUID.
 * @returns Single image resource URL.
 */
function imageUrl(productId: string, imageId: string): string {
  return `${imagesUrl(productId)}/${encodeURIComponent(imageId)}`;
}

/**
 * Admin endpoints for uploading, listing, updating, deleting,
 * and reordering product images.
 */
export const adminProductImagesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminProductImages: builder.query<
      AdminProductImage[],
      { productId: string }
    >({
      query: ({ productId }) => imagesUrl(productId),
      providesTags: (result, _error, { productId }) => [
        ...(result ?? []).map(({ id }) => ({
          type: "Product" as const,
          id: `IMAGE-${id}`,
        })),
        { type: "Product", id: `IMAGES-${productId}` },
      ],
    }),

    uploadAdminProductImage: builder.mutation<
      AdminProductImage,
      {
        productId: string;
        file: File;
        colorId?: string;
        altText?: string;
      }
    >({
      query: ({ productId, file, colorId, altText }) => {
        const body = new FormData();

        body.append("file", file);

        if (colorId !== undefined) {
          body.append("colorId", colorId);
        }

        if (altText !== undefined) {
          body.append("altText", altText);
        }

        return {
          url: imagesUrl(productId),
          method: "POST",
          body,
        };
      },
      invalidatesTags: (_result, _error, { productId }) => [
        { type: "Product", id: productId },
        { type: "Product", id: `IMAGES-${productId}` },
      ],
    }),

    updateAdminProductImage: builder.mutation<
      AdminProductImage,
      {
        productId: string;
        imageId: string;
        body: UpdateAdminProductImagePayload;
      }
    >({
      query: ({ productId, imageId, body }) => ({
        url: imageUrl(productId, imageId),
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { productId, imageId }) => [
        { type: "Product", id: productId },
        { type: "Product", id: `IMAGE-${imageId}` },
        { type: "Product", id: `IMAGES-${productId}` },
      ],
    }),

    deleteAdminProductImage: builder.mutation<
      void,
      { productId: string; imageId: string }
    >({
      query: ({ productId, imageId }) => ({
        url: imageUrl(productId, imageId),
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { productId, imageId }) => [
        { type: "Product", id: productId },
        { type: "Product", id: `IMAGE-${imageId}` },
        { type: "Product", id: `IMAGES-${productId}` },
      ],
    }),

    reorderAdminProductImages: builder.mutation<
      void,
      {
        productId: string;
        body: ReorderAdminProductImagesPayload;
      }
    >({
      query: ({ productId, body }) => ({
        url: `${imagesUrl(productId)}/order`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { productId }) => [
        { type: "Product", id: productId },
        { type: "Product", id: `IMAGES-${productId}` },
      ],
    }),
  }),
});

export const {
  useGetAdminProductImagesQuery,
  useUploadAdminProductImageMutation,
  useUpdateAdminProductImageMutation,
  useDeleteAdminProductImageMutation,
  useReorderAdminProductImagesMutation,
} = adminProductImagesApi;