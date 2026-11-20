"use client";

import { useState } from "react";

import {
  useGetAdminProductsQuery,
  useDeleteAdminProductMutation,
} from "@/features/products/api/adminProductsApi";
import type { AdminProduct } from "@/features/products/types/adminProductDetail.types";
import type { DataTableColumn } from "@/components/admin/ui/DataTable";

import { DataTable } from "@/components/admin/ui/DataTable";
import { AdminPagination } from "@/components/admin/ui/AdminPagination";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { ProductFormDialog } from "@/components/products/ProductFormDialog";

/**
 * Returns a readable product status label.
 *
 * @param status - Product lifecycle status.
 * @returns English status label.
 */
function getStatusLabel(status: AdminProduct["status"]): string {
  const labels: Record<AdminProduct["status"], string> = {
    DRAFT: "Draft",
    ACTIVE: "Active",
    ARCHIVED: "Archived",
  };

  return labels[status];
}

/**
 * Admin products list with create, edit, delete, and pagination actions.
 *
 * @returns Products administration screen.
 */
export function ProductsAdmin() {
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<AdminProduct | null>(
    null,
  );
  const [productToDelete, setProductToDelete] = useState<AdminProduct | null>(
    null,
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const productsQuery = useGetAdminProductsQuery({
    page,
    limit: 20,
  });

  const [deleteProduct, deleteState] = useDeleteAdminProductMutation();

  /**
   * Opens the form for creating a new product.
   */
  function handleCreate(): void {
    setSelectedProduct(null);
    setFormOpen(true);
  }

  /**
   * Opens the form for editing an existing product.
   *
   * @param product - Product selected from the table.
   */
  function handleEdit(product: AdminProduct): void {
    setSelectedProduct(product);
    setFormOpen(true);
  }

  /**
   * Executes the product soft-delete operation.
   */
  async function handleDelete(): Promise<void> {
    if (!productToDelete) {
      return;
    }

    setDeleteError(null);

    try {
      await deleteProduct(productToDelete.id).unwrap();
      setProductToDelete(null);

      if (productsQuery.data?.items.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      }
    } catch {
      setDeleteError(
        "The product could not be deleted. Something may be preventing its deletion.",
      );
    }
  }

  /**
   * Defines the products table columns.
   */
  const columns: readonly DataTableColumn<AdminProduct>[] = [
    {
      header: "Product",
      cell: (product) => (
        <div className="min-w-40">
          <p className="font-medium text-[#4B3621]">{product.name}</p>
          <p className="text-xs text-[#806B56]">{product.slug}</p>
        </div>
      ),
    },
    {
      header: "Price",
      cell: (product) => (
        <span className="whitespace-nowrap text-[#4B3621]">
          ${product.price}
        </span>
      ),
    },
    {
      header: "Status",
      cell: (product) => (
        <span className="text-sm text-[#806B56]">
          {getStatusLabel(product.status)}
        </span>
      ),
    },
    {
      header: "Featured",
      cell: (product) => (
        <span className="text-sm text-[#806B56]">
          {product.isFeatured ? "Yes" : "No"}
        </span>
      ),
    },
    {
      header: "Last updated",
      cell: (product) => (
        <span className="whitespace-nowrap text-sm text-[#806B56]">
          {new Date(product.updatedAt).toLocaleDateString("en")}
        </span>
      ),
    },
    {
      header: "Actions",
      className: "w-44",
      cell: (product) => (
        <div className="flex flex-wrap gap-2">
          <button
            className="text-sm font-medium text-[#A87945] hover:underline"
            onClick={() => handleEdit(product)}
            type="button"
          >
            Edit
          </button>

          <a
            className="text-sm font-medium text-[#4B3621] hover:underline"
            href={`/products/${product.id}`}
          >
            Details
          </a>

          <button
            className="text-sm font-medium text-red-700 hover:underline"
            onClick={() => {
              setDeleteError(null);
              setProductToDelete(product);
            }}
            type="button"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Manage the store's products, their data, and their statuses."
        actions={
          <button
            className="rounded-md bg-[#4B3621] px-4 py-2 text-sm font-medium text-white hover:bg-[#806B56]"
            onClick={handleCreate}
            type="button"
          >
            Add product
          </button>
        }
      />

      {productsQuery.isError && (
        <div
          className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          role="alert"
        >
          The products could not be loaded. Try refreshing the page.
        </div>
      )}

      <DataTable
        caption="Store products list"
        columns={columns}
        rows={productsQuery.data?.items ?? []}
        getRowKey={(product) => product.id}
        isDimmed={productsQuery.isFetching}
      />

      {productsQuery.data && (
        <AdminPagination
          meta={productsQuery.data.meta}
          onPageChange={setPage}
          disabled={productsQuery.isFetching}
        />
      )}

      {!productsQuery.isLoading &&
        !productsQuery.isError &&
        productsQuery.data?.items.length === 0 && (
          <p className="py-8 text-center text-sm text-[#806B56]">
            There are no products yet.
          </p>
        )}

      <ProductFormDialog
        open={formOpen}
        product={selectedProduct}
        onOpenChange={(open) => {
          setFormOpen(open);

          if (!open) {
            setSelectedProduct(null);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(productToDelete)}
        onOpenChange={(open) => {
          if (!open && !deleteState.isLoading) {
            setProductToDelete(null);
            setDeleteError(null);
          }
        }}
        title="Delete product"
        description={`Are you sure you want to delete "${productToDelete?.name ?? ""}"? It will be moved to the trash and can be restored later.`}
        confirmLabel="Delete product"
        isLoading={deleteState.isLoading}
        errorMessage={deleteError}
        onConfirm={() => {
          void handleDelete();
        }}
      />
    </div>
  );
}
