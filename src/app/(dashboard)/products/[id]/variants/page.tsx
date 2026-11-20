
import type { ReactElement } from "react";

import { ProductVariantsPageClient } from "@/components/products/variants/ProductVariantsPageClient";

/**
 * Product variants administration page.
 *
 * @param props - Route parameters.
 * @returns The product variants page.
 */
export default async function ProductVariantsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<ReactElement> {
  const { id } = await params;

  return <ProductVariantsPageClient productId={id} />;
}
