"use client";
// TextInput: a labelled field with an optional hint and error. 14px text on wider screens,
// 16px on phones (the global input rule), so iOS never zooms. Works controlled (value +
// onChange) or uncontrolled (defaultValue), like a native input.
//
//   <TextInput label="Axis starts at" hint="The lowest value printed on the axis" />
//   <TextInput label="Axis starts at" error="Enter a number, like 60" />
//
// Errors carry no hue: the status colors are reserved, so an error is an icon and words in
// ink, and the field's edge darkens to ink (docs/decisions/color.md).
import { type InputHTMLAttributes, forwardRef, useId } from "react";
import { cx } from "./cx";
import { AlertIcon } from "./icons";

export type TextInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "style" | "type"> & {
  label: string;
  hint?: string;
  error?: string;
  type?: "text" | "email" | "search" | "url" | "tel" | "number";
};

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  { label, hint, error, type = "text", id, ...props },
  ref,
) {
  const auto = useId();
  const inputId = id ?? auto;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-field-label text-ink">
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        type={type}
        aria-invalid={error ? true : undefined}
        aria-describedby={cx(hintId, errorId) || undefined}
        className={cx(
          "h-input w-full rounded-input border border-control-edge bg-transparent px-3 text-ui text-ink placeholder:text-ink-muted",
          "aria-invalid:border-ink",
          "disabled:cursor-not-allowed disabled:border-disabled disabled:bg-disabled disabled:text-on-disabled",
        )}
        {...props}
      />
      {hint ? (
        <p id={hintId} className="text-caption text-ink-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="flex items-center gap-1.5 text-caption text-ink">
          <AlertIcon />
          {error}
        </p>
      ) : null}
    </div>
  );
});
