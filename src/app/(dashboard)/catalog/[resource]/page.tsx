import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ComponentType, ReactElement } from "react";

import { BrandsAdmin } from "@/components/catalog/BrandsAdmin";
import { CategoriesAdmin } from "@/components/catalog/CategoriesAdmin";
import { ColorsAdmin } from "@/components/catalog/ColorsAdmin";
import { SizesAdmin } from "@/components/catalog/SizesAdmin";
import { TagsAdmin } from "@/components/catalog/TagsAdmin";

interface CatalogResource {
  title: string;
  Screen: ComponentType;
}

/**
 * The catalog screens by URL segment: /admin/catalog/<key>.
 */
const RESOURCES: Readonly<Record<string, CatalogResource>> = {
  categories: { title: "Categories", Screen: CategoriesAdmin },
  brands: { title: "Brands", Screen: BrandsAdmin },
  colors: { title: "Colors", Screen: ColorsAdmin },
  sizes: { title: "Sizes", Screen: SizesAdmin },
  tags: { title: "Tags", Screen: TagsAdmin },
};

interface CatalogPageProps {
  params: Promise<{ resource: string }>;
}

/**
 * Finds the screen of a URL segment.
 *
 * @param key - The segment.
 * @returns The resource, or undefined for an unknown segment.
 */
function findResource(key: string): CatalogResource | undefined {
  return Object.hasOwn(RESOURCES, key) ? RESOURCES[key] : undefined;
}

/**
 * Sets the page title from the resource.
 *
 * @param props - Page props.
 * @returns The page metadata.
 */
export async function generateMetadata({
  params,
}: CatalogPageProps): Promise<Metadata> {
  const { resource } = await params;

  return { title: findResource(resource)?.title ?? "Not found" };
}

/**
 * One catalog management screen.
 *
 * @param props - Page props.
 * @returns The screen.
 */
export default async function CatalogResourcePage({
  params,
}: CatalogPageProps): Promise<ReactElement> {
  const { resource } = await params;
  const entry = findResource(resource);

  if (!entry) {
    notFound();
  }

  const { Screen } = entry;

  return <Screen />;
}