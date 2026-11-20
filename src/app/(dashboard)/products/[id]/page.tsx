
"use client";

import { useParams } from "next/navigation";

import { ProductDetailsAdmin } from "@/components/products/ProductDetailsAdmin";

/**
 * Admin product details route.
 *
 * @returns Product details page.
 */
export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();

  return <ProductDetailsAdmin productId={params.id} />;
}
