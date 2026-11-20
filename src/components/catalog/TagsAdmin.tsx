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
  useCreateTagMutation,
  useDeleteTagMutation,
  useGetAdminTagsQuery,
  useUpdateTagMutation,
} from "@/features/catalog/api/adminCatalogApi";
import type {
  AdminTag,
  CreateTagPayload,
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
  { name: "isActive", label: "Active", kind: "checkbox" },
];

const COLUMNS: readonly DataTableColumn<AdminTag>[] = [
  { header: "Name", cell: (tag) => <span className="font-semibold">{tag.name}</span> },
  { header: "Slug", cell: (tag) => <code className="text-xs text-[#806B56]">{tag.slug}</code> },
  {
    header: "Status",
    cell: (tag) => (
      <StatusPill
        label={tag.isActive ? "Active" : "Disabled"}
        tone={tag.isActive ? "success" : "neutral"}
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
function toPayload(values: ResourceFormValues): CreateTagPayload {
  return {
    name: readText(values, "name"),
    slug: readOptional(values, "slug"),
    isActive: readBoolean(values, "isActive"),
  };
}

/**
 * Tags management screen.
 *
 * @returns The screen.
 */
export function TagsAdmin(): ReactElement {
  const [query, setQuery] = useState<ResourceQuery>(INITIAL_QUERY);

  const { data, isLoading, isFetching, error, refetch } = useGetAdminTagsQuery(
    toCatalogListParams(query),
  );
  const [createTag] = useCreateTagMutation();
  const [updateTag] = useUpdateTagMutation();
  const [deleteTag] = useDeleteTagMutation();

  return (
    <ResourceManager<AdminTag>
      title="Tags"
      singular="Tag"
      description="Free labels for products. A disabled tag disappears from filters but never hides a product."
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
      getInitialValues={(tag) => ({
        name: tag?.name ?? "",
        slug: tag?.slug ?? "",
        isActive: tag?.isActive ?? true,
      })}
      getRowLabel={(tag) => tag.name}
      onCreate={async (values) => {
        await createTag(toPayload(values)).unwrap();
      }}
      onUpdate={async (tag, values) => {
        await updateTag({ id: tag.id, body: toPayload(values) }).unwrap();
      }}
      onDelete={async (tag) => {
        await deleteTag(tag.id).unwrap();
      }}
    />
  );
}