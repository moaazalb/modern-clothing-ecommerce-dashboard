
"use client";

import Link from "next/link";
import { useState } from "react";

import {
  useGetAdminProductQuery,
  usePublishAdminProductMutation,
  useUnpublishAdminProductMutation,
  useArchiveAdminProductMutation,
} from "@/features/products/api/adminProductsApi";

import { PageHeader } from "@/components/admin/ui/PageHeader";
import { ProductFormDialog } from "@/components/products/ProductFormDialog";
import { ProductImagesAdmin } from "@/components/products/images/ProductImagesAdmin";
import { ProductRelationsAdmin } from "@/components/products/ProductRelationsAdmin";

interface ProductDetailsAdminProps {
  productId: string;
}

/**
 * Product details and management screen.
 *
 * @param props - Product identifier.
 * @returns Product details administration screen.
 */
export function ProductDetailsAdmin({
  productId,
}: ProductDetailsAdminProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const productQuery = useGetAdminProductQuery(productId);

  const [publishProduct, publishState] = usePublishAdminProductMutation();
  const [unpublishProduct, unpublishState] =
    useUnpublishAdminProductMutation();
  const [archiveProduct, archiveState] = useArchiveAdminProductMutation();

  const product = productQuery.data;

  const isActionLoading =
    publishState.isLoading ||
    unpublishState.isLoading ||
    archiveState.isLoading;

  /**
   * Publishes the current product.
   */
  async function handlePublish(): Promise<void> {
    setActionError(null);

    try {
      await publishProduct(productId).unwrap();
    } catch {
      setActionError(
        "The product could not be published. Please check that its data is complete and that it is eligible for publication."
      );
    }
  }

  /**
   * Changes an active product back to draft.
   */
  async function handleUnpublish(): Promise<void> {
    setActionError(null);

    try {
      await unpublishProduct(productId).unwrap();
    } catch {
      setActionError("It was not possible to cancel the product posting.");
    }
  }

  /**
   * Archives the current product.
   */
  async function handleArchive(): Promise<void> {
    if (!window.confirm("Do you want to archive this product?")) {
      return;
    }

    setActionError(null);

    try {
      await archiveProduct(productId).unwrap();
    } catch {
      setActionError("The product could not be archived.");
    }
  }

  if (productQuery.isLoading) {
    return (
      <p className="py-10 text-center text-sm text-[#806B56]">
       Loading product data...
      </p>
    );
  }

  if (productQuery.isError || !product) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-700">
      The product could not be loaded. Please ensure the link is correct and that the product is available.
        <div className="mt-3">
          <Link className="underline" href="/products">
           Return to Products
          </Link>
        </div>
      </div>
    );
  }

  const statusLabels = {
    DRAFT: "Draft",
    ACTIVE: "Active",
    ARCHIVED: "Archived",
  } as const;

  return (
    <div className="space-y-6">
      <PageHeader
        title={product.name}
        description={` Product ID: ${product.id}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              className="rounded-md border border-[#D6B58A] px-3 py-2 text-sm text-[#4B3621]"
              onClick={() => setFormOpen(true)}
              type="button"
            >
              Edit Data
            </button>

            <Link
              className="rounded-md bg-[#4B3621] px-3 py-2 text-sm text-white"
              href={`/products/${product.id}/variants`}
            >
             Manage Variant
            </Link>
          </div>
        }
      />

      {actionError && (
        <div
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          role="alert"
        >
          {actionError}
        </div>
      )}

      <section className="rounded-xl border border-[#E8D8C3] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-[#806B56]"> Product Status</p>
            <p className="mt-1 text-lg font-semibold text-[#4B3621]">
              {statusLabels[product.status]}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {product.status === "DRAFT" && (
              <button
                className="rounded-md bg-[#4B3621] px-4 py-2 text-sm text-white disabled:opacity-50"
                disabled={isActionLoading}
                onClick={() => void handlePublish()}
                type="button"
              >
                {publishState.isLoading ? "Publishing in progress..." : "Publich Product"}
              </button>
            )}

            {product.status === "ACTIVE" && (
              <button
                className="rounded-md border border-[#D6B58A] px-4 py-2 text-sm text-[#4B3621] disabled:opacity-50"
                disabled={isActionLoading}
                onClick={() => void handleUnpublish()}
                type="button"
              >
                {unpublishState.isLoading
                  ? "Unpublishing in progress..."
                  : "Unpublishing"}
              </button>
            )}

            {product.status !== "ARCHIVED" && (
              <button
                className="rounded-md border border-red-200 px-4 py-2 text-sm text-red-700 disabled:opacity-50"
                disabled={isActionLoading}
                onClick={() => void handleArchive()}
                type="button"
              >
                {archiveState.isLoading ? "Archiving in progress..." : "Archive"}
              </button>
            )}
          </div>
        </div>

        <div className="mt-5 grid gap-4 border-t border-[#E8D8C3] pt-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs text-[#806B56]"> Basic Price</p>
            <p className="mt-1 font-medium text-[#4B3621]">
              ${product.price}
            </p>
          </div>

          <div>
            <p className="text-xs text-[#806B56]">Category</p>
            <p className="mt-1 font-medium text-[#4B3621]">
              {product.category.name}
            </p>
          </div>

          <div>
            <p className="text-xs text-[#806B56]">Brand</p>
            <p className="mt-1 font-medium text-[#4B3621]">
              {product.brand?.name ?? "Unspecified"}
            </p>
          </div>

          <div>
            <p className="text-xs text-[#806B56]">Gender</p>
            <p className="mt-1 font-medium text-[#4B3621]">
              {product.gender}
            </p>
          </div>

          <div>
            <p className="text-xs text-[#806B56]">Size</p>
            <p className="mt-1 font-medium text-[#4B3621]">
              {product.sizeType ?? "Without Size"}
            </p>
          </div>

          <div>
            <p className="text-xs text-[#806B56]">Premium product</p>
            <p className="mt-1 font-medium text-[#4B3621]">
              {product.isFeatured ? "yes" : "NO"}
            </p>
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <p className="text-xs text-[#806B56]">Slug</p>
            <p className="mt-1 break-all font-medium text-[#4B3621]">
              {product.slug}
            </p>
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <p className="text-xs text-[#806B56]">Short Description</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-[#4B3621]">
              {product.shortDescription || "No Short Description"}
            </p>
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <p className="text-xs text-[#806B56]">Description</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-[#4B3621]">
              {product.description || "No Description"}
            </p>
          </div>
        </div>
      </section>

      <ProductRelationsAdmin product={product} />

      <ProductImagesAdmin
        productId={product.id}
        colors={product.colors}
      />

      <ProductFormDialog
        open={formOpen}
        product={product}
        onOpenChange={setFormOpen}
      />
    </div>
  );
}
