"use client";

import { useState } from "react";
import type { ReactElement } from "react";

import { ResourceManager } from "@/components/resource/ResourceManager";
import type {
  ResourceField,
  ResourceFieldOption,
  ResourceFormValues,
  ResourceQuery,
} from "@/types/resource.types";
import type { DataTableColumn } from "@/components/admin/ui/DataTable";
import { StatusPill } from "@/components/admin/ui/StatusPill";
import {
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useGetAdminCategoriesQuery,
  useUpdateCategoryMutation,
} from "@/features/catalog/api/adminCatalogApi";
import type {
  AdminCategory,
  CreateCategoryPayload,
} from "@/features/catalog/types/adminCatalog.types";

import {
  ACTIVE_FILTER,
  INITIAL_QUERY,
  readBoolean,
  readInteger,
  readNullable,
  readOptional,
  readText,
  toCatalogListParams,
} from "../../lib/shared/catalog-shared";

/** The tree is at most 4 levels deep, so a parent sits at level 3 or higher up. */
const MAX_PARENT_LEVEL = 3;

/** Largest page the API serves. */
const PARENT_OPTIONS_LIMIT = 100;

const PARENT_QUERY = { page: 1, limit: PARENT_OPTIONS_LIMIT, isActive: true };

/**
 * Returns the chain of categories from the root down to a category.
 *
 * @param category - The category.
 * @param byId - All known categories by id.
 * @returns The chain, root first.
 */
function getChain(
  category: AdminCategory,
  byId: ReadonlyMap<string, AdminCategory>,
): AdminCategory[] {
  const chain: AdminCategory[] = [];
  const seen = new Set<string>();
  let current: AdminCategory | undefined = category;

  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    chain.unshift(current);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }

  return chain;
}

/**
 * Collects a category and every category below it.
 *
 * @param rootId - The category whose subtree is wanted.
 * @param all - All known categories.
 * @returns The ids of the category and its descendants.
 */
function getSubtreeIds(rootId: string, all: readonly AdminCategory[]): Set<string> {
  const ids = new Set<string>([rootId]);
  let added = true;

  while (added) {
    added = false;

    for (const category of all) {
      if (category.parentId && ids.has(category.parentId) && !ids.has(category.id)) {
        ids.add(category.id);
        added = true;
      }
    }
  }

  return ids;
}

/**
 * Builds the options of the "parent category" dropdown.
 *
 * A category cannot be moved under itself or its descendants, and parents
 * deeper than level 3 are left out because the tree allows 4 levels. The
 * current parent is always listed, otherwise saving would silently move
 * the category to the top level.
 *
 * @param all - Active categories (the possible parents).
 * @param editing - The category being edited, or null when creating.
 * @returns The dropdown options.
 */
function buildParentOptions(
  all: readonly AdminCategory[],
  editing: AdminCategory | null,
): ResourceFieldOption[] {
  const byId = new Map(all.map((category) => [category.id, category]));
  const blocked = editing ? getSubtreeIds(editing.id, all) : new Set<string>();

  const options = all
    .filter((category) => !blocked.has(category.id))
    .map((category) => ({ category, chain: getChain(category, byId) }))
    .filter(({ chain }) => chain.length <= MAX_PARENT_LEVEL)
    .map(({ category, chain }) => ({
      label: chain.map((item) => item.name).join(" / "),
      value: category.id,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));

  if (editing?.parentId && !options.some((option) => option.value === editing.parentId)) {
    options.unshift({ label: "Current parent", value: editing.parentId });
  }

  return [{ label: "None (top level)", value: "" }, ...options];
}

/**
 * Converts the form values into the API payload.
 *
 * @param values - Form values.
 * @returns The payload.
 */
function toPayload(values: ResourceFormValues): CreateCategoryPayload {
  return {
    name: readText(values, "name"),
    slug: readOptional(values, "slug"),
    description: readNullable(values, "description"),
    parentId: readNullable(values, "parentId"),
    sortOrder: readInteger(values, "sortOrder"),
    isActive: readBoolean(values, "isActive"),
  };
}

/**
 * Categories management screen (a tree up to 4 levels deep).
 *
 * @returns The screen.
 */
export function CategoriesAdmin(): ReactElement {
  const [query, setQuery] = useState<ResourceQuery>(INITIAL_QUERY);

  const { data, isLoading, isFetching, error, refetch } = useGetAdminCategoriesQuery(
    toCatalogListParams(query),
  );
  const { data: parentCandidates } = useGetAdminCategoriesQuery(PARENT_QUERY);
  const [createCategory] = useCreateCategoryMutation();
  const [updateCategory] = useUpdateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();

  const candidates = parentCandidates?.items ?? [];
  const nameById = new Map(candidates.map((category) => [category.id, category.name]));

  const columns: readonly DataTableColumn<AdminCategory>[] = [
    {
      header: "Name",
      cell: (category) => <span className="font-semibold">{category.name}</span>,
    },
    {
      header: "Slug",
      cell: (category) => <code className="text-xs text-[#806B56]">{category.slug}</code>,
    },
    {
      header: "Parent",
      cell: (category) =>
        category.parentId ? (nameById.get(category.parentId) ?? "Sub-category") : "—",
    },
    { header: "Order", cell: (category) => category.sortOrder },
    {
      header: "Status",
      cell: (category) => (
        <StatusPill
          label={category.isActive ? "Active" : "Disabled"}
          tone={category.isActive ? "success" : "neutral"}
        />
      ),
    },
  ];

  const getFields = (row: AdminCategory | null): readonly ResourceField[] => [
    { name: "name", label: "Name", kind: "text", required: true, maxLength: 100 },
    {
      name: "slug",
      label: "Slug",
      kind: "text",
      maxLength: 120,
      help: "Leave empty to generate it from the name. It never changes by itself.",
    },
    { name: "description", label: "Description", kind: "textarea", maxLength: 2000 },
    {
      name: "parentId",
      label: "Parent category",
      kind: "select",
      options: buildParentOptions(candidates, row),
      help: "Only active categories can be parents. Disabling a category hides its products and its sub-categories' products.",
    },
    { name: "sortOrder", label: "Display order", kind: "number", min: 0, max: 1000000 },
    { name: "isActive", label: "Active", kind: "checkbox" },
  ];

  return (
    <ResourceManager<AdminCategory>
      title="Categories"
      singular="Category"
      description="The category tree (up to 4 levels). A category with sub-categories or products cannot be deleted: disable it instead."
      rows={data?.items ?? []}
      meta={data?.meta}
      isLoading={isLoading}
      isFetching={isFetching}
      error={error}
      onRetry={() => void refetch()}
      query={query}
      onQueryChange={setQuery}
      filters={[ACTIVE_FILTER]}
      columns={columns}
      getFields={getFields}
      getInitialValues={(category) => ({
        name: category?.name ?? "",
        slug: category?.slug ?? "",
        description: category?.description ?? "",
        parentId: category?.parentId ?? "",
        sortOrder: String(category?.sortOrder ?? 0),
        isActive: category?.isActive ?? true,
      })}
      getRowLabel={(category) => category.name}
      onCreate={async (values) => {
        await createCategory(toPayload(values)).unwrap();
      }}
      onUpdate={async (category, values) => {
        await updateCategory({ id: category.id, body: toPayload(values) }).unwrap();
      }}
      onDelete={async (category) => {
        await deleteCategory(category.id).unwrap();
      }}
    />
  );
}