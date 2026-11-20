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
  useCreateColorMutation,
  useDeleteColorMutation,
  useGetAdminColorsQuery,
  useUpdateColorMutation,
} from "@/features/catalog/api/adminCatalogApi";
import type {
  AdminColor,
  CreateColorPayload,
} from "@/features/catalog/types/adminCatalog.types";

import {
  ACTIVE_FILTER,
  INITIAL_QUERY,
  readBoolean,
  readOptional,
  readText,
  toCatalogListParams,
} from "../../lib/shared/catalog-shared";

const FIELDS: readonly ResourceField[] = [
  { name: "name", label: "Name", kind: "text", required: true, maxLength: 50 },
  {
    name: "slug",
    label: "Slug",
    kind: "text",
    maxLength: 70,
    help: "Leave empty to generate it from the name.",
  },
  { name: "hexCode", label: "Color", kind: "color", required: true },
  { name: "isActive", label: "Active", kind: "checkbox" },
];

const COLUMNS: readonly DataTableColumn<AdminColor>[] = [
  {
    header: "Name",
    cell: (color) => (
      <span className="flex items-center gap-2 font-semibold">
        <span
          aria-hidden="true"
          className="inline-block size-4 rounded-full border border-[#D6B58A]"
          style={{ backgroundColor: color.hexCode }}
        />
        {color.name}
      </span>
    ),
  },
  { header: "Slug", cell: (color) => <code className="text-xs text-[#806B56]">{color.slug}</code> },
  { header: "Hex", cell: (color) => color.hexCode },
  {
    header: "Status",
    cell: (color) => (
      <StatusPill
        label={color.isActive ? "Active" : "Disabled"}
        tone={color.isActive ? "success" : "neutral"}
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
function toPayload(values: ResourceFormValues): CreateColorPayload {
  return {
    name: readText(values, "name"),
    slug: readOptional(values, "slug"),
    hexCode: readText(values, "hexCode"),
    isActive: readBoolean(values, "isActive"),
  };
}

/**
 * Colors management screen.
 *
 * @returns The screen.
 */
export function ColorsAdmin(): ReactElement {
  const [query, setQuery] = useState<ResourceQuery>(INITIAL_QUERY);

  const { data, isLoading, isFetching, error, refetch } = useGetAdminColorsQuery(
    toCatalogListParams(query),
  );
  const [createColor] = useCreateColorMutation();
  const [updateColor] = useUpdateColorMutation();
  const [deleteColor] = useDeleteColorMutation();

  return (
    <ResourceManager<AdminColor>
      title="Colors"
      singular="Color"
      description="The color dictionary shared by all products. A color in use cannot be deleted: disable it instead."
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
      getInitialValues={(color) => ({
        name: color?.name ?? "",
        slug: color?.slug ?? "",
        hexCode: color?.hexCode ?? "#000000",
        isActive: color?.isActive ?? true,
      })}
      getRowLabel={(color) => color.name}
      onCreate={async (values) => {
        await createColor(toPayload(values)).unwrap();
      }}
      onUpdate={async (color, values) => {
        await updateColor({ id: color.id, body: toPayload(values) }).unwrap();
      }}
      onDelete={async (color) => {
        await deleteColor(color.id).unwrap();
      }}
    />
  );
}