import type {
  ResourceFilter,
  ResourceFormValues,
  ResourceQuery,
} from "@/types/resource.types";
import type { CatalogListParams } from "@/features/catalog/types/adminCatalog.types";

export const CATALOG_PAGE_SIZE = 20;

export const INITIAL_QUERY: ResourceQuery = { page: 1, q: "", filters: {} };

export const ACTIVE_FILTER: ResourceFilter = {
  name: "isActive",
  label: "Status",
  options: [
    { label: "All statuses", value: "" },
    { label: "Active", value: "true" },
    { label: "Disabled", value: "false" },
  ],
};

/**
 * Converts the list state into the API query.
 *
 * @param query - Page, search text and filters of the screen.
 * @returns The query parameters (empty ones are dropped by the API layer).
 */
export function toCatalogListParams(query: ResourceQuery): CatalogListParams {
  const isActive = query.filters.isActive;
  const sizeType = query.filters.sizeType;

  return {
    page: query.page,
    limit: CATALOG_PAGE_SIZE,
    q: query.q || undefined,
    isActive: isActive ? isActive === "true" : undefined,
    sizeType:
      sizeType === "APPAREL" || sizeType === "FOOTWEAR" ? sizeType : undefined,
  };
}

/**
 * Reads a text value of the form.
 *
 * @param values - Form values.
 * @param name - Field name.
 * @returns The text ("" when missing).
 */
export function readText(values: ResourceFormValues, name: string): string {
  const value = values[name];

  return typeof value === "string" ? value : "";
}

/**
 * Reads an optional text value that must be omitted when empty (for
 * example the slug, which the API generates when it is missing).
 *
 * @param values - Form values.
 * @param name - Field name.
 * @returns The text, or undefined when empty.
 */
export function readOptional(
  values: ResourceFormValues,
  name: string,
): string | undefined {
  return readText(values, name) || undefined;
}

/**
 * Reads a text value that must be sent as null when emptied (it clears
 * the stored value).
 *
 * @param values - Form values.
 * @param name - Field name.
 * @returns The text, or null when empty.
 */
export function readNullable(
  values: ResourceFormValues,
  name: string,
): string | null {
  return readText(values, name) || null;
}

/**
 * Reads a checkbox.
 *
 * @param values - Form values.
 * @param name - Field name.
 * @returns True when checked.
 */
export function readBoolean(values: ResourceFormValues, name: string): boolean {
  return values[name] === true;
}

/**
 * Reads a whole number.
 *
 * @param values - Form values.
 * @param name - Field name.
 * @returns The number, or undefined when empty or not a whole number.
 */
export function readInteger(
  values: ResourceFormValues,
  name: string,
): number | undefined {
  const text = readText(values, name);
  const number = Number(text);

  return text !== "" && Number.isInteger(number) ? number : undefined;
}