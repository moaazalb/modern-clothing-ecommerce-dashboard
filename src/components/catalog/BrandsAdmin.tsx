"use client";

import { useState } from "react";
import type { ReactElement } from "react";

import { ResourceManager } from "@/components/resource/ResourceManager";
import type {
  ResourceField,
  ResourceFormValues,
  ResourceQuery,
} from "@/types/resource.types";
import type { DataTableColumn } from "@/components/admin/ui/DataTable";
import { StatusPill } from "@/components/admin/ui/StatusPill";
import {
  useCreateBrandMutation,
  useDeleteBrandMutation,
  useGetAdminBrandsQuery,
  useUpdateBrandMutation,
} from "@/features/catalog/api/adminCatalogApi";
import type {
  AdminBrand,
  CreateBrandPayload,
} from "@/features/catalog/types/adminCatalog.types";

import {
  ACTIVE_FILTER,
  INITIAL_QUERY,
  readBoolean,
  readNullable,
  readOptional,
  readText,
  toCatalogListParams,
} from "../../lib/shared/catalog-shared";

const FIELDS: readonly ResourceField[] = [
  { name: "name", label: "Name", kind: "text", required: true, maxLength: 100 },
  {
    name: "slug",
    label: "Slug",
    kind: "text",
    maxLength: 120,
    help: "Lowercase letters, digits and hyphens. Leave empty to generate it from the name.",
  },
  { name: "description", label: "Description", kind: "textarea", maxLength: 2000 },
  {
    name: "logoUrl",
    label: "Logo URL",
    kind: "url",
    maxLength: 500,
    pattern: "https://.*",
    placeholder: "https://",
    help: "https only.",
  },
  {
    name: "websiteUrl",
    label: "Website",
    kind: "url",
    maxLength: 500,
    pattern: "https://.*",
    placeholder: "https://",
    help: "https only.",
  },
  { name: "isActive", label: "Active", kind: "checkbox" },
];

const COLUMNS: readonly DataTableColumn<AdminBrand>[] = [
  { header: "Name", cell: (brand) => <span className="font-semibold">{brand.name}</span> },
  {
    header: "Slug",
    cell: (brand) => <code className="text-xs text-[#806B56]">{brand.slug}</code>,
  },
  { header: "Website", cell: (brand) => brand.websiteUrl ?? "—" },
  {
    header: "Status",
    cell: (brand) => (
      <StatusPill
        label={brand.isActive ? "Active" : "Disabled"}
        tone={brand.isActive ? "success" : "neutral"}
      />
    ),
  },
];

/**
 * Converts the form values into the API payload.
 *
 * @param values - Form values.
 * @returns The payload.
 */
function toPayload(values: ResourceFormValues): CreateBrandPayload {
  return {
    name: readText(values, "name"),
    slug: readOptional(values, "slug"),
    description: readNullable(values, "description"),
    logoUrl: readNullable(values, "logoUrl"),
    websiteUrl: readNullable(values, "websiteUrl"),
    isActive: readBoolean(values, "isActive"),
  };
}

/**
 * Brands management screen.
 *
 * @returns The screen.
 */
export function BrandsAdmin(): ReactElement {
  const [query, setQuery] = useState<ResourceQuery>(INITIAL_QUERY);

  const { data, isLoading, isFetching, error, refetch } = useGetAdminBrandsQuery(
    toCatalogListParams(query),
  );
  const [createBrand] = useCreateBrandMutation();
  const [updateBrand] = useUpdateBrandMutation();
  const [deleteBrand] = useDeleteBrandMutation();

  return (
    <ResourceManager<AdminBrand>
      title="Brands"
      singular="Brand"
      description="Brands can be attached to products. A brand in use cannot be deleted: disable it instead."
      rows={data?.items ?? []}
      meta={data?.meta}
      isLoading={isLoading}
      isFetching={isFetching}
      error={error}
      onRetry={() => void refetch()}
      query={query}
      onQueryChange={setQuery}
      filters={[ACTIVE_FILTER]}
      columns={COLUMNS}
      getFields={() => FIELDS}
      getInitialValues={(brand) => ({
        name: brand?.name ?? "",
        slug: brand?.slug ?? "",
        description: brand?.description ?? "",
        logoUrl: brand?.logoUrl ?? "",
        websiteUrl: brand?.websiteUrl ?? "",
        isActive: brand?.isActive ?? true,
      })}
      getRowLabel={(brand) => brand.name}
      onCreate={async (values) => {
        await createBrand(toPayload(values)).unwrap();
      }}
      onUpdate={async (brand, values) => {
        await updateBrand({ id: brand.id, body: toPayload(values) }).unwrap();
      }}
      onDelete={async (brand) => {
        await deleteBrand(brand.id).unwrap();
      }}
    />
  );
}