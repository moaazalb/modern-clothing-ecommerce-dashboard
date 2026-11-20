export type ResourceFieldKind =
  | "text"
  | "textarea"
  | "number"
  | "color"
  | "url"
  | "select"
  | "checkbox";

export interface ResourceFieldOption {
  label: string;
  value: string;
}

/**
 * One input of a create / edit form.
 */
export interface ResourceField {
  name: string;
  label: string;
  kind: ResourceFieldKind;
  required?: boolean;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: string;
  placeholder?: string;
  help?: string;
  options?: readonly ResourceFieldOption[];
  /** The value can be set when creating but never changed afterwards. */
  createOnly?: boolean;
}

/** Form values: text for every input, a boolean for checkboxes. */
export type ResourceFormValues = Record<string, string | boolean>;

/**
 * A dropdown filter above the list.
 */
export interface ResourceFilter {
  name: string;
  label: string;
  options: readonly ResourceFieldOption[];
}

/**
 * State of the list: page, search text and the selected filters.
 */
export interface ResourceQuery {
  page: number;
  q: string;
  filters: Record<string, string>;
}