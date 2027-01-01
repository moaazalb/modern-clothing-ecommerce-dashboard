"use client";

import { useState, type FormEvent } from "react";

import {
  useCreateAdminProductMutation,
  useUpdateAdminProductMutation,
} from "@/features/products/api/adminProductsApi";

import {
  useGetAdminCategoriesQuery,
  useGetAdminBrandsQuery,
} from "@/features/catalog/api/adminCatalogApi";
import type {
  AdminProduct,
  CreateAdminProductPayload,
  UpdateAdminProductPayload,
} from "@/features/products/types/adminProductDetail.types";

interface ProductFormDialogProps {
  open: boolean;
  product: AdminProduct | null;
  onOpenChange: (open: boolean) => void;
}

interface ProductFormState {
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  price: string;
  categoryId: string;
  brandId: string;
  gender: "MEN" | "WOMEN" | "UNISEX";
  sizeType: "" | "APPAREL" | "FOOTWEAR";
  isFeatured: boolean;
  metaTitle: string;
  metaDescription: string;
}

const INITIAL_FORM: ProductFormState = {
  name: "",
  slug: "",
  description: "",
  shortDescription: "",
  price: "",
  categoryId: "",
  brandId: "",
  gender: "UNISEX",
  sizeType: "",
  isFeatured: false,
  metaTitle: "",
  metaDescription: "",
};

/**
 * Converts a product into editable form values.
 *
 * @param product - Existing product or null for creation.
 * @returns Initial form state.
 */
function getInitialForm(product: AdminProduct | null): ProductFormState {
  if (!product) {
    return INITIAL_FORM;
  }

  return {
    name: product.name,
    slug: product.slug,
    description: product.description ?? "",
    shortDescription: product.shortDescription ?? "",
    price: product.price,
    categoryId: product.categoryId,
    brandId: product.brandId ?? "",
    gender: product.gender,
    sizeType: product.sizeType ?? "",
    isFeatured: product.isFeatured,
    metaTitle: product.metaTitle ?? "",
    metaDescription: product.metaDescription ?? "",
  };
}

/**
 * Product create and update dialog.
 *
 * @param props - Dialog visibility, selected product, and visibility callback.
 * @returns Product form dialog.
 */
export function ProductFormDialog({
  open,
  product,
  onOpenChange,
}: ProductFormDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <ProductForm
      key={product?.id ?? "new-product"}
      product={product}
      onOpenChange={onOpenChange}
    />
  );
}

interface ProductFormProps {
  product: AdminProduct | null;
  onOpenChange: (open: boolean) => void;
}

function ProductForm({ product, onOpenChange }: ProductFormProps) {
  const [form, setForm] = useState<ProductFormState>(() =>
    getInitialForm(product),
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [createProduct, createState] = useCreateAdminProductMutation();
  const [updateProduct, updateState] = useUpdateAdminProductMutation();

  const categoriesQuery = useGetAdminCategoriesQuery({
    page: 1,
    limit: 100,
    isActive: true,
  });

  const brandsQuery = useGetAdminBrandsQuery({
    page: 1,
    limit: 100,
    isActive: true,
  });

  const isEditing = Boolean(product);
  const isLoading = createState.isLoading || updateState.isLoading;

  /**
   * Updates a single form field.
   *
   * @param field - Form field name.
   * @param value - New field value.
   */
  function updateField<K extends keyof ProductFormState>(
    field: K,
    value: ProductFormState[K],
  ): void {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  /**
   * Validates and submits product data.
   *
   * @param event - Form submission event.
   */
  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    setErrorMessage(null);

    if (!form.name.trim()) {
      setErrorMessage("Product name required.");
      return;
    }

    if (!form.categoryId) {
      setErrorMessage("Please select a product category.");
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(form.price) || Number(form.price) < 0) {
      setErrorMessage(
       "The price must be a valid number with a maximum of two decimal places."
      );
      return;
    }

    const commonPayload = {
      name: form.name.trim(),
      slug: form.slug.trim() || undefined,
      description: form.description.trim() || null,
      shortDescription: form.shortDescription.trim() || null,
      price: form.price,
      categoryId: form.categoryId,
      brandId: form.brandId || null,
      gender: form.gender,
      sizeType: form.sizeType || null,
      isFeatured: form.isFeatured,
      metaTitle: form.metaTitle.trim() || null,
      metaDescription: form.metaDescription.trim() || null,
    };

    try {
      if (product) {
        const payload: UpdateAdminProductPayload = commonPayload;

        await updateProduct({
          productId: product.id,
          body: payload,
        }).unwrap();
      } else {
        const payload: CreateAdminProductPayload = commonPayload;

        await createProduct(payload).unwrap();
      }

      onOpenChange(false);
    } catch {
      setErrorMessage(
      "The product could not be saved. Check the data and ensure that no slug has been previously used."
      );
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isLoading) {
          onOpenChange(false);
        }
      }}
    >
      <div
        aria-labelledby="product-form-title"
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
        role="dialog"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2
              className="text-xl font-semibold text-[#4B3621]"
              id="product-form-title"
            >
              {isEditing ? "Product modification" : "Adding a new product"}
            </h2>
            <p className="mt-1 text-sm text-[#806B56]">
              {isEditing
                ? "Modify the product's basic data."
                : "The product will be created in a draft state."}
            </p>
          </div>

          <button
            aria-label="Close"
            className="text-2xl text-[#806B56] disabled:opacity-40"
            disabled={isLoading}
            onClick={() => onOpenChange(false)}
            type="button"
          >
            ×
          </button>
        </div>

        {errorMessage && (
          <div
            className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            role="alert"
          >
            {errorMessage}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm text-[#4B3621]">
              <span>Product Name *</span>
              <input
                className="w-full rounded-md border border-[#D6B58A] px-3 py-2"
                maxLength={200}
                onChange={(event) => updateField("name", event.target.value)}
                required
                value={form.name}
              />
            </label>

            <label className="space-y-1 text-sm text-[#4B3621]">
              <span>Slug</span>
              <input
                className="w-full rounded-md border border-[#D6B58A] px-3 py-2"
                maxLength={220}
                onChange={(event) => updateField("slug", event.target.value)}
                placeholder="Created automatically from the name"
                value={form.slug}
              />
            </label>

            <label className="space-y-1 text-sm text-[#4B3621]">
              <span>Basic Price*</span>
              <input
                className="w-full rounded-md border border-[#D6B58A] px-3 py-2"
                inputMode="decimal"
                onChange={(event) => updateField("price", event.target.value)}
                placeholder="0.00"
                required
                value={form.price}
              />
            </label>

            <label className="space-y-1 text-sm text-[#4B3621]">
              <span>Category *</span>
              <select
                className="w-full rounded-md border border-[#D6B58A] bg-white px-3 py-2"
                onChange={(event) =>
                  updateField("categoryId", event.target.value)
                }
                required
                value={form.categoryId}
              >
                <option value="">Choose Category</option>
                {(categoriesQuery.data?.items ?? []).map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-sm text-[#4B3621]">
              <span>Brand</span>
              <select
                className="w-full rounded-md border border-[#D6B58A] bg-white px-3 py-2"
                onChange={(event) => updateField("brandId", event.target.value)}
                value={form.brandId}
              >
                <option value="">Without Brand</option>
                {(brandsQuery.data?.items ?? []).map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-sm text-[#4B3621]">
              <span>Gender *</span>
              <select
                className="w-full rounded-md border border-[#D6B58A] bg-white px-3 py-2"
                onChange={(event) =>
                  updateField(
                    "gender",
                    event.target.value as ProductFormState["gender"],
                  )
                }
                value={form.gender}
              >
                <option value="MEN">Men</option>
                <option value="WOMEN">Weomen</option>
                <option value="UNISEX">Unisex</option>
              </select>
            </label>

            <label className="space-y-1 text-sm text-[#4B3621]">
              <span>Size</span>
              <select
                className="w-full rounded-md border border-[#D6B58A] bg-white px-3 py-2"
                onChange={(event) =>
                  updateField(
                    "sizeType",
                    event.target.value as ProductFormState["sizeType"],
                  )
                }
                value={form.sizeType}
              >
                <option value="">Without Size</option>
                <option value="APPAREL">Clothes</option>
                <option value="FOOTWEAR">Shoes</option>
              </select>
              {isEditing && product && (
                <span className="block text-xs text-[#806B56]">
                 The sizing system cannot be changed after sizing has been linked or variables have been created.
                </span>
              )}
            </label>

            <label className="flex items-center gap-2 self-center text-sm text-[#4B3621]">
              <input
                checked={form.isFeatured}
                onChange={(event) =>
                  updateField("isFeatured", event.target.checked)
                }
                type="checkbox"
              />
             Premium product
            </label>
          </div>

          <label className="block space-y-1 text-sm text-[#4B3621]">
            <span>Short Dsecription</span>
            <textarea
              className="w-full rounded-md border border-[#D6B58A] px-3 py-2"
              maxLength={300}
              onChange={(event) =>
                updateField("shortDescription", event.target.value)
              }
              rows={2}
              value={form.shortDescription}
            />
          </label>

          <label className="block space-y-1 text-sm text-[#4B3621]">
            <span>Dsecription</span>
            <textarea
              className="w-full rounded-md border border-[#D6B58A] px-3 py-2"
              maxLength={10000}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              rows={4}
              value={form.description}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm text-[#4B3621]">
              <span>Meta Title</span>
              <input
                className="w-full rounded-md border border-[#D6B58A] px-3 py-2"
                maxLength={70}
                onChange={(event) =>
                  updateField("metaTitle", event.target.value)
                }
                value={form.metaTitle}
              />
            </label>

            <label className="space-y-1 text-sm text-[#4B3621]">
              <span>Meta Description</span>
              <textarea
                className="w-full rounded-md border border-[#D6B58A] px-3 py-2"
                maxLength={160}
                onChange={(event) =>
                  updateField("metaDescription", event.target.value)
                }
                rows={2}
                value={form.metaDescription}
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 border-t border-[#E8D8C3] pt-4">
            <button
              className="rounded-md border border-[#D6B58A] px-4 py-2 text-sm text-[#4B3621] disabled:opacity-50"
              disabled={isLoading}
              onClick={() => onOpenChange(false)}
              type="button"
            >
              Cancel
            </button>

            <button
              className="rounded-md bg-[#4B3621] px-5 py-2 text-sm text-white disabled:opacity-50"
              disabled={
                isLoading ||
                categoriesQuery.isLoading ||
                categoriesQuery.isError
              }
              type="submit"
            >
              {isLoading
                ? "Saving in progress..."
                : isEditing
                  ? "Save changes"
                  : "Product Creation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
