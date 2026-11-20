
"use client";

import type { ReactElement } from "react";

import { useGetAdminProductQuery } from "@/features/products/api/adminProductsApi";
import { ProductVariantsAdmin } from "./ProductVariantsAdmin";

/**
 * Loads the product details required by the variants administration component.
 *
 * @param props - Product identifier.
 * @returns The variants administration page.
 */
export function ProductVariantsPageClient({
  productId,
}: {
  productId: string;
}): ReactElement {
  const {
    data: product,
    isLoading,
    isError,
  } = useGetAdminProductQuery(productId);

  if (isLoading) {
    return (
      <div className="rounded-xl border border-[#E8DED0] bg-white p-6 text-sm text-[#806B56]">
        Loading product...
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700"
      >
        Unable to load product details.
      </div>
    );
  }

  return <ProductVariantsAdmin product={product} />;
}
