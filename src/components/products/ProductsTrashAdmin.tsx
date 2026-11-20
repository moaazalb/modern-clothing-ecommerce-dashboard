"use client";

import { useState } from "react";
import Link from "next/link";

import {
  useGetAdminProductsTrashQuery,
  useRestoreAdminProductMutation,
} from "@/features/products/api/adminProductsApi";

import type { AdminProduct } from "@/features/products/types/adminProductDetail.types";
import type { DataTableColumn } from "@/components/admin/ui/DataTable";

import { DataTable } from "@/components/admin/ui/DataTable";
import { AdminPagination } from "@/components/admin/ui/AdminPagination";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";
import { PageHeader } from "@/components/admin/ui/PageHeader";

/**
 * Deleted products management screen.
 *
 * @returns Product trash administration screen.
 */
export function ProductsTrashAdmin() {
  const [page, setPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState<AdminProduct | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const trashQuery = useGetAdminProductsTrashQuery({
    page,
    limit: 20,
  });

  const [restoreProduct, restoreState] = useRestoreAdminProductMutation();

  /**
   * Restores the selected product as a draft.
   */
  async function handleRestore(): Promise<void> {
    if (!selectedProduct) {
      return;
    }

    setErrorMessage(null);

    try {
      await restoreProduct(selectedProduct.id).unwrap();
      setSelectedProduct(null);

      if (trashQuery.data?.items.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      }
    } catch {
      setErrorMessage("The product could not be restored.");
    }
  }

  const columns: readonly DataTableColumn<AdminProduct>[] = [
    {
      header: "Product",
      cell: (product) => (
        <div>
          <p className="font-medium text-[#4B3621]">{product.name}</p>
          <p className="text-xs text-[#806B56]">{product.slug}</p>
        </div>
      ),
    },
    {
      header: "Price",
      cell: (product) => (
        <span className="text-[#4B3621]">${product.price}</span>
      ),
    },
    {
      header: "Status before deletion",
      cell: (product) => (
        <span className="text-sm text-[#806B56]">{product.status}</span>
      ),
    },
    {
      header: "Deleted at",
      cell: (product) => (
        <span className="whitespace-nowrap text-sm text-[#806B56]">
          {product.deletedAt
            ? new Date(product.deletedAt).toLocaleDateString("en")
            : "—"}
        </span>
      ),
    },
    {
      header: "Actions",
      cell: (product) => (
        <button
          className="text-sm font-medium text-[#A87945] hover:underline"
          onClick={() => {
            setErrorMessage(null);
            setSelectedProduct(product);
          }}
          type="button"
        >
          Restore
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product trash"
        description="Temporarily deleted products. They can be restored as drafts."
        actions={
          <Link
            className="rounded-md border border-[#D6B58A] px-4 py-2 text-sm text-[#4B3621]"
            href="/products"
          >
            Back to products
          </Link>
        }
      />

      {errorMessage && (
        <p
          className="rounded-md bg-red-50 p-3 text-sm text-red-700"
          role="alert"
        >
          {errorMessage}
        </p>
      )}

      {trashQuery.isError && (
        <p
          className="rounded-md bg-red-50 p-3 text-sm text-red-700"
          role="alert"
        >
          The product trash could not be loaded.
        </p>
      )}

      <DataTable
        caption="Deleted products"
        columns={columns}
        rows={trashQuery.data?.items ?? []}
        getRowKey={(product) => product.id}
        isDimmed={trashQuery.isFetching}
      />

      {trashQuery.data && (
        <AdminPagination
          meta={trashQuery.data.meta}
          onPageChange={setPage}
          disabled={trashQuery.isFetching}
        />
      )}

      {!trashQuery.isLoading &&
        !trashQuery.isError &&
        trashQuery.data?.items.length === 0 && (
          <p className="py-8 text-center text-sm text-[#806B56]">
            The product trash is empty.
          </p>
        )}

      <ConfirmDialog
        open={Boolean(selectedProduct)}
        onOpenChange={(open) => {
          if (!open && !restoreState.isLoading) {
            setSelectedProduct(null);
          }
        }}
        title="Restore product"
        description={`Do you want to restore "${selectedProduct?.name ?? ""}"? The product will return as a draft.`}
        confirmLabel="Restore product"
        isLoading={restoreState.isLoading}
        errorMessage={errorMessage}
        onConfirm={() => {
          void handleRestore();
        }}
      />
    </div>
  );
}
