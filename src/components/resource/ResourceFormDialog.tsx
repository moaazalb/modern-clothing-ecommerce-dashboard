"use client";

import type { FormEvent, ReactElement } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

import type { ResourceField, ResourceFormValues } from "@/types/resource.types";

const CONTROL_CLASS =
  "w-full rounded-lg border border-[#E8D8C3] bg-white px-3 text-sm text-[#4B3621] shadow-sm outline-none hover:border-[#D6B58A] focus-visible:border-[#A87945] focus-visible:ring-2 focus-visible:ring-[#D6B58A]/40 disabled:cursor-not-allowed disabled:bg-[#F8F4ED] disabled:opacity-70";

interface ResourceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  fields: readonly ResourceField[];
  initialValues: ResourceFormValues;
  isEditing: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  onSubmit: (values: ResourceFormValues) => void;
}

interface FieldControlProps {
  field: ResourceField;
  value: string | boolean | undefined;
  isDisabled: boolean;
}

/**
 * Renders the input of one field. Inputs are uncontrolled: the form reads
 * their values on submit.
 *
 * @param props - Component props.
 * @returns The input.
 */
function FieldControl({ field, value, isDisabled }: FieldControlProps): ReactElement {
  const id = `field-${field.name}`;
  const text = typeof value === "string" ? value : "";

  switch (field.kind) {
    case "textarea":
      return (
        <textarea
          id={id}
          name={field.name}
          rows={3}
          defaultValue={text}
          required={field.required}
          maxLength={field.maxLength}
          placeholder={field.placeholder}
          disabled={isDisabled}
          className={`${CONTROL_CLASS} py-2`}
        />
      );

    case "select":
      return (
        <select
          id={id}
          name={field.name}
          defaultValue={text}
          required={field.required}
          disabled={isDisabled}
          className={`${CONTROL_CLASS} h-11`}
        >
          {(field.options ?? []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );

    case "color":
      return (
        <input
          id={id}
          name={field.name}
          type="color"
          defaultValue={text || "#000000"}
          disabled={isDisabled}
          className="h-11 w-20 cursor-pointer rounded-lg border border-[#E8D8C3] bg-white p-1 disabled:cursor-not-allowed disabled:opacity-70"
        />
      );

    default:
      return (
        <input
          id={id}
          name={field.name}
          type={field.kind}
          defaultValue={text}
          required={field.required}
          maxLength={field.maxLength}
          min={field.min}
          max={field.max}
          pattern={field.pattern}
          placeholder={field.placeholder}
          disabled={isDisabled}
          className={`${CONTROL_CLASS} h-11`}
        />
      );
  }
}

/**
 * Create / edit dialog built from a list of field definitions.
 *
 * The dialog content is mounted only while it is open, so every opening
 * starts from the initial values. Server errors are shown above the buttons.
 *
 * @param props - Component props.
 * @returns The dialog.
 */
export function ResourceFormDialog({
  open,
  onOpenChange,
  title,
  fields,
  initialValues,
  isEditing,
  isSubmitting,
  errorMessage,
  onSubmit,
}: ResourceFormDialogProps): ReactElement {
  /**
   * Reads the inputs and passes the trimmed values to onSubmit.
   * Fields that cannot be changed are skipped when editing.
   *
   * @param {FormEvent<HTMLFormElement>} event - Form submit event.
   * @returns {void}
   */
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const values: ResourceFormValues = {};

    for (const field of fields) {
      if (field.createOnly && isEditing) continue;

      values[field.name] =
        field.kind === "checkbox"
          ? data.has(field.name)
          : String(data.get(field.name) ?? "").trim();
    }

    onSubmit(values);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto rounded-2xl border border-[#E8D8C3] bg-[#FFFEFC]">
        <DialogHeader>
          <DialogTitle className="text-[#4B3621]">{title}</DialogTitle>
          <DialogDescription className="text-[#806B56]">
            Fields marked with * are required.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {fields.map((field) =>
            field.kind === "checkbox" ? (
              <label
                key={field.name}
                className="flex items-center gap-2 text-sm font-medium text-[#4B3621]"
              >
                <input
                  type="checkbox"
                  name={field.name}
                  defaultChecked={initialValues[field.name] === true}
                  className="size-4 accent-[#A87945]"
                />
                {field.label}
              </label>
            ) : (
              <div key={field.name} className="flex flex-col gap-1.5">
                <Label
                  htmlFor={`field-${field.name}`}
                  className="text-sm font-semibold text-[#4B3621]"
                >
                  {field.label}
                  {field.required && " *"}
                </Label>

                <FieldControl
                  field={field}
                  value={initialValues[field.name]}
                  isDisabled={Boolean(field.createOnly && isEditing)}
                />

                {field.createOnly && isEditing ? (
                  <p className="text-xs text-[#806B56]">This cannot be changed after creation.</p>
                ) : (
                  field.help && <p className="text-xs text-[#806B56]">{field.help}</p>
                )}
              </div>
            ),
          )}

          {errorMessage && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {errorMessage}
            </p>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#A87945] text-white hover:bg-[#4B3621]"
            >
              {isSubmitting ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}