"use client";

import { useState } from "react";
import type { FormEvent, ReactElement } from "react";

import { AdminPagination } from "@/components/admin/ui/AdminPagination";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";
import { DataTable } from "@/components/admin/ui/DataTable";
import type { DataTableColumn } from "@/components/admin/ui/DataTable";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getApiErrorMessage } from "@/lib/api/getApiErrorMessage";
import type { PaginationMeta } from "@/lib/api/types";

import { ResourceFormDialog } from "./ResourceFormDialog";
import type {
  ResourceField,
  ResourceFilter,
  ResourceFormValues,
  ResourceQuery,
} from "@/types/resource.types";

type DialogState<T> = { mode: "create" } | { mode: "edit"; row: T } | null;

interface ResourceManagerProps<T extends { id: string }> {
  title: string;
  singular: string;
  description: string;
  rows: readonly T[];
  meta: PaginationMeta | undefined;
  isLoading: boolean;
  isFetching: boolean;
  error: unknown;
  onRetry: () => void;
  query: ResourceQuery;
  onQueryChange: (query: ResourceQuery) => void;
  filters?: readonly ResourceFilter[];
  columns: readonly DataTableColumn<T>[];
  getFields: (row: T | null) => readonly ResourceField[];
  getInitialValues: (row: T | null) => ResourceFormValues;
  getRowLabel: (row: T) => string;
  onCreate: (values: ResourceFormValues) => Promise<void>;
  onUpdate: (row: T, values: ResourceFormValues) => Promise<void>;
  onDelete: (row: T) => Promise<void>;
}

/**
 * A complete admin screen for one resource: search, filters, paginated
 * table, create / edit dialog and delete confirmation.
 *
 * It only presents the data and reports what the user did. The page that
 * uses it owns the RTK Query hooks, so the same screen serves every
 * catalog resource. A failed save or delete throws from the callback and
 * its message is shown in the dialog.
 *
 * @param props - Component props.
 * @returns The screen.
 */
export function ResourceManager<T extends { id: string }>({
  title,
  singular,
  description,
  rows,
  meta,
  isLoading,
  isFetching,
  error,
  onRetry,
  query,
  onQueryChange,
  filters = [],
  columns,
  getFields,
  getInitialValues,
  getRowLabel,
  onCreate,
  onUpdate,
  onDelete,
}: ResourceManagerProps<T>): ReactElement {
  const [searchText, setSearchText] = useState<string>(query.q);
  const [dialog, setDialog] = useState<DialogState<T>>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<T | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const editingRow = dialog?.mode === "edit" ? dialog.row : null;

  /**
   * Applies the search text and goes back to the first page.
   *
   * @param {FormEvent<HTMLFormElement>} event - Form submit event.
   * @returns {void}
   */
  const handleSearch = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onQueryChange({ ...query, q: searchText.trim(), page: 1 });
  };

  /**
   * Applies a dropdown filter and goes back to the first page.
   *
   * @param {string} name - Filter name.
   * @param {string} value - Selected value ("" means all).
   * @returns {void}
   */
  const handleFilterChange = (name: string, value: string): void => {
    onQueryChange({ ...query, filters: { ...query.filters, [name]: value }, page: 1 });
  };

  /**
   * Opens the dialog to create a record.
   *
   * @returns {void}
   */
  const openCreate = (): void => {
    setFormError(null);
    setDialog({ mode: "create" });
  };

  /**
   * Opens the dialog to edit a record.
   *
   * @param {T} row - The record to edit.
   * @returns {void}
   */
  const openEdit = (row: T): void => {
    setFormError(null);
    setDialog({ mode: "edit", row });
  };

  /**
   * Saves the form (create or update) and closes the dialog on success.
   *
   * @param {ResourceFormValues} values - Values read from the form.
   * @returns {Promise<void>}
   */
  const handleSave = async (values: ResourceFormValues): Promise<void> => {
    setIsSaving(true);
    setFormError(null);

    try {
      if (editingRow) {
        await onUpdate(editingRow, values);
      } else {
        await onCreate(values);
      }

      setDialog(null);
    } catch (saveFailure: unknown) {
      setFormError(getApiErrorMessage(saveFailure));
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Deletes the selected record. Removing the last row of a page opens
   * the previous page.
   *
   * @returns {Promise<void>}
   */
  const handleDelete = async (): Promise<void> => {
    if (!deleting) return;

    setIsDeleting(true);
    setDeleteError(null);

    try {
      await onDelete(deleting);

      if (rows.length === 1 && query.page > 1) {
        onQueryChange({ ...query, page: query.page - 1 });
      }

      setDeleting(null);
    } catch (deleteFailure: unknown) {
      setDeleteError(getApiErrorMessage(deleteFailure));
    } finally {
      setIsDeleting(false);
    }
  };

  const allColumns: readonly DataTableColumn<T>[] = [
    ...columns,
    {
      header: "Actions",
      className: "text-end",
      cell: (row) => (
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => openEdit(row)}>
            Edit
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setDeleteError(null);
              setDeleting(row);
            }}
            className="border-red-200 text-red-700 hover:bg-red-50"
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={title}
        description={description}
        actions={
          <Button
            type="button"
            onClick={openCreate}
            className="bg-[#A87945] text-white hover:bg-[#4B3621]"
          >
            New {singular.toLowerCase()}
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <form onSubmit={handleSearch} className="flex gap-2" role="search">
          <Input
            type="search"
            aria-label={`Search ${title.toLowerCase()}`}
            placeholder="Search by name"
            maxLength={100}
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            className="h-10 w-56 border-[#E8D8C3] bg-white text-sm"
          />

          <Button type="submit" variant="outline" className="h-10">
            Search
          </Button>
        </form>

        {filters.map((filter) => (
          <select
            key={filter.name}
            aria-label={filter.label}
            value={query.filters[filter.name] ?? ""}
            onChange={(event) => handleFilterChange(filter.name, event.target.value)}
            className="h-10 rounded-lg border border-[#E8D8C3] bg-white px-3 text-sm text-[#4B3621] outline-none focus-visible:ring-2 focus-visible:ring-[#D6B58A]/40"
          >
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ))}
      </div>

      {isLoading ? (
        <p role="status" className="py-12 text-center text-[#806B56]">
          Loading {title.toLowerCase()}...
        </p>
      ) : error !== undefined ? (
        <div role="alert" className="flex flex-col items-center gap-3 py-12">
          <p className="text-sm text-red-700">{getApiErrorMessage(error)}</p>

          <Button type="button" variant="outline" onClick={onRetry}>
            Try again
          </Button>
        </div>
      ) : rows.length === 0 ? (
        <p role="status" className="py-12 text-center text-[#806B56]">
          No {title.toLowerCase()} found.
        </p>
      ) : (
        <>
          <DataTable
            caption={title}
            columns={allColumns}
            rows={rows}
            getRowKey={(row) => row.id}
            isDimmed={isFetching}
          />

          {meta && (
            <AdminPagination
              meta={meta}
              disabled={isFetching}
              onPageChange={(page) => onQueryChange({ ...query, page })}
            />
          )}
        </>
      )}

      <ResourceFormDialog
        open={dialog !== null}
        onOpenChange={(open) => {
          if (!open && !isSaving) setDialog(null);
        }}
        title={editingRow ? `Edit ${singular.toLowerCase()}` : `New ${singular.toLowerCase()}`}
        fields={getFields(editingRow)}
        initialValues={getInitialValues(editingRow)}
        isEditing={editingRow !== null}
        isSubmitting={isSaving}
        errorMessage={formError}
        onSubmit={(values) => void handleSave(values)}
      />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleting(null);
        }}
        title={`Delete ${singular.toLowerCase()}?`}
        description={
          deleting
            ? `"${getRowLabel(deleting)}" will be deleted permanently. If it is in use you will be asked to disable it instead.`
            : ""
        }
        confirmLabel="Delete"
        isLoading={isDeleting}
        errorMessage={deleteError}
        onConfirm={() => void handleDelete()}
      />
    </>
  );
}