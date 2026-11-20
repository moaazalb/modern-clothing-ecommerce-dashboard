import { baseApi } from "@/lib/api/baseApi";
import type { PaginatedResponse } from "@/lib/api/types";

import type {
  AdminBrand,
  AdminCategory,
  AdminColor,
  AdminSize,
  AdminTag,
  CatalogListParams,
  CreateBrandPayload,
  CreateCategoryPayload,
  CreateColorPayload,
  CreateSizePayload,
  CreateTagPayload,
  UpdateBrandPayload,
  UpdateCategoryPayload,
  UpdateColorPayload,
  UpdateSizePayload,
  UpdateTagPayload,
} from "../types/adminCatalog.types";

type CatalogTag = "Brand" | "Category" | "Color" | "Size" | "Tag";

/**
 * Drops empty values so the API never receives "?q=" (it rejects invalid
 * parameters).
 *
 * @param params - List parameters.
 * @returns The parameters without undefined or empty values.
 */
function compactParams(
  params: CatalogListParams,
): Record<string, string | number | boolean> {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== "",
    ),
  ) as Record<string, string | number | boolean>;
}

/**
 * Admin endpoints of the reference data (categories, brands, colors, sizes
 * and tags). They share one URL shape: GET list, POST, PATCH /:id and
 * DELETE /:id under /admin/<resource>.
 */
export const adminCatalogApi = baseApi.injectEndpoints({
  endpoints: (builder) => {
    const list = <TItem extends { id: string }>(url: string, tag: CatalogTag) =>
      builder.query<PaginatedResponse<TItem>, CatalogListParams>({
        query: (params) => ({ url, params: compactParams(params) }),
        providesTags: (result) => [
          ...(result?.items ?? []).map(({ id }) => ({ type: tag, id })),
          { type: tag, id: "LIST" },
        ],
      });

    const create = <TItem, TBody>(url: string, tag: CatalogTag) =>
      builder.mutation<TItem, TBody>({
        query: (body) => ({ url, method: "POST", body }),
        invalidatesTags: [{ type: tag, id: "LIST" }],
      });

    const update = <TItem, TBody>(url: string, tag: CatalogTag) =>
      builder.mutation<TItem, { id: string; body: TBody }>({
        query: ({ id, body }) => ({
          url: `${url}/${encodeURIComponent(id)}`,
          method: "PATCH",
          body,
        }),
        invalidatesTags: (_result, _error, { id }) => [
          { type: tag, id },
          { type: tag, id: "LIST" },
        ],
      });

    const remove = (url: string, tag: CatalogTag) =>
      builder.mutation<void, string>({
        query: (id) => ({
          url: `${url}/${encodeURIComponent(id)}`,
          method: "DELETE",
        }),
        invalidatesTags: (_result, _error, id) => [
          { type: tag, id },
          { type: tag, id: "LIST" },
        ],
      });

    return {
      getAdminCategories: list<AdminCategory>("admin/categories", "Category"),
      createCategory: create<AdminCategory, CreateCategoryPayload>("admin/categories", "Category"),
      updateCategory: update<AdminCategory, UpdateCategoryPayload>("admin/categories", "Category"),
      deleteCategory: remove("admin/categories", "Category"),

      getAdminBrands: list<AdminBrand>("admin/brands", "Brand"),
      createBrand: create<AdminBrand, CreateBrandPayload>("admin/brands", "Brand"),
      updateBrand: update<AdminBrand, UpdateBrandPayload>("admin/brands", "Brand"),
      deleteBrand: remove("admin/brands", "Brand"),

      getAdminColors: list<AdminColor>("admin/colors", "Color"),
      createColor: create<AdminColor, CreateColorPayload>("admin/colors", "Color"),
      updateColor: update<AdminColor, UpdateColorPayload>("admin/colors", "Color"),
      deleteColor: remove("admin/colors", "Color"),

      getAdminSizes: list<AdminSize>("admin/sizes", "Size"),
      createSize: create<AdminSize, CreateSizePayload>("admin/sizes", "Size"),
      updateSize: update<AdminSize, UpdateSizePayload>("admin/sizes", "Size"),
      deleteSize: remove("admin/sizes", "Size"),

      getAdminTags: list<AdminTag>("admin/tags", "Tag"),
      createTag: create<AdminTag, CreateTagPayload>("admin/tags", "Tag"),
      updateTag: update<AdminTag, UpdateTagPayload>("admin/tags", "Tag"),
      deleteTag: remove("admin/tags", "Tag"),
    };
  },
});

export const {
  useGetAdminCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useGetAdminBrandsQuery,
  useCreateBrandMutation,
  useUpdateBrandMutation,
  useDeleteBrandMutation,
  useGetAdminColorsQuery,
  useCreateColorMutation,
  useUpdateColorMutation,
  useDeleteColorMutation,
  useGetAdminSizesQuery,
  useCreateSizeMutation,
  useUpdateSizeMutation,
  useDeleteSizeMutation,
  useGetAdminTagsQuery,
  useCreateTagMutation,
  useUpdateTagMutation,
  useDeleteTagMutation,
} = adminCatalogApi;