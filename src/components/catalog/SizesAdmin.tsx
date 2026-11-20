"use client";

import { useState } from "react";
import type { ReactElement } from "react";

import { ResourceManager } from "@/components/resource/ResourceManager";
import type {
  ResourceField,
  ResourceFilter,
  ResourceFormValues,
  ResourceQuery,
} from "@/types/resource.types";
import type { DataTableColumn } from "@/components/admin/ui/DataTable";
import { StatusPill } from "@/components/admin/ui/StatusPill";
import {
  useCreateSizeMutation,
  useDeleteSizeMutation,
  useGetAdminSizesQuery,
  useUpdateSizeMutation,
} from "@/features/catalog/api/adminCatalogApi";
import type {
  AdminSize,
  UpdateSizePayload,
} from "@/features/catalog/types/adminCatalog.types";

import {
  ACTIVE_FILTER,
  INITIAL_QUERY,
  readBoolean,
  readInteger,
  readText,
  toCatalogListParams,
} from "../../lib/shared/catalog-shared";

const SIZE_TYPE_OPTIONS = [
  { label: "Apparel", value: "APPAREL" },
  { label: "Footwear", value: "FOOTWEAR" },
] as const;

const SIZE_TYPE_FILTER: ResourceFilter = {
  name: "sizeType",
  label: "Sizing system",
  options: [{ label: "All systems", value: "" }, ...SIZE_TYPE_OPTIONS],
};

const FIELDS: readonly ResourceField[] = [
  { name: "name", label: "Name", kind: "text", required: true, maxLength: 20, placeholder: "Small" },
  {
    name: "code",
    label: "Code",
    kind: "text",
    required: true,
    maxLength: 20,
    placeholder: "S",
    help: "Stored in uppercase. The same code can exist in both systems.",
  },
  {
    name: "sizeType",
    label: "Sizing system",
    kind: "select",
    required: true,
    options: SIZE_TYPE_OPTIONS,
    createOnly: true,
  },
  {
    name: "sortOrder",
    label: "Display order",
    kind: "number",
    min: 0,
    max: 1000000,
    help: "Sizes are listed from the smallest order to the largest.",
  },
  { name: "isActive", label: "Active", kind: "checkbox" },
];

const COLUMNS: readonly DataTableColumn<AdminSize>[] = [
  { header: "Name", cell: (size) => <span className="font-semibold">{size.name}</span> },
  { header: "Code", cell: (size) => size.code },
  {
    header: "System",
    cell: (size) => (size.sizeType === "FOOTWEAR" ? "Footwear" : "Apparel"),
  },
  { header: "Order", cell: (size) => size.sortOrder },
  {
    header: "Status",
    cell: (size) => (
      <StatusPill
        label={size.isActive ? "Active" : "Disabled"}
        tone={size.isActive ? "success" : "neutral"}
      />
    ),
  },
];

/**
 * Converts the form values into the fields every request carries.
 * The sizing system is not here: it can only be sent when creating.
 *
 * @param values - Form values.
 * @returns The payload fields shared by create and update.
 */
function toPayload(values: ResourceFormValues): Required<Pick<UpdateSizePayload, "name" | "code" | "isActive">> & Pick<UpdateSizePayload, "sortOrder"> {
  return {
    name: readText(values, "name"),
    code: readText(values, "code"),
    sortOrder: readInteger(values, "sortOrder"),
    isActive: readBoolean(values, "isActive"),
  };
}

/**
 * Sizes management screen.
 *
 * @returns The screen.
 */
export function SizesAdmin(): ReactElement {
  const [query, setQuery] = useState<ResourceQuery>(INITIAL_QUERY);

  const { data, isLoading, isFetching, error, refetch } = useGetAdminSizesQuery(
    toCatalogListParams(query),
  );
  const [createSize] = useCreateSizeMutation();
  const [updateSize] = useUpdateSizeMutation();
  const [deleteSize] = useDeleteSizeMutation();

  return (
    <ResourceManager<AdminSize>
      title="Sizes"
      singular="Size"
      description="Apparel (XS to XXL) and footwear (36 to 46) sizes. A size in use cannot be deleted: disable it instead."
      rows={data?.items ?? []}
      meta={data?.meta}
      isLoading={isLoading}
      isFetching={isFetching}
      error={error}
      onRetry={() => void refetch()}
      query={query}
      onQueryChange={setQuery}
      filters={[ACTIVE_FILTER, SIZE_TYPE_FILTER]}
      columns={COLUMNS}
      getFields={() => FIELDS}
      getInitialValues={(size) => ({
        name: size?.name ?? "",
        code: size?.code ?? "",
        sizeType: size?.sizeType ?? "APPAREL",
        sortOrder: String(size?.sortOrder ?? 0),
        isActive: size?.isActive ?? true,
      })}
      getRowLabel={(size) => `${size.name} (${size.code})`}
      onCreate={async (values) => {
        await createSize({
          ...toPayload(values),
          sizeType: readText(values, "sizeType") === "FOOTWEAR" ? "FOOTWEAR" : "APPAREL",
        }).unwrap();
      }}
      onUpdate={async (size, values) => {
        await updateSize({ id: size.id, body: toPayload(values) }).unwrap();
      }}
      onDelete={async (size) => {
        await deleteSize(size.id).unwrap();
      }}
    />
  );
}