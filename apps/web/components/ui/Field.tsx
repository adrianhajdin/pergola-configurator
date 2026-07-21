import { forwardRef, useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";

const inputClass =
  "w-full rounded-[2px] border border-sand-200 bg-white px-3 py-2.5 text-[0.9375rem] min-h-[44px] text-ink-900 placeholder:text-stone-500 focus:border-clay-500";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(
  ({ label, error, id, ...rest }, ref) => {
    const autoId = useId();
    const fieldId = id ?? autoId;
    const errorId = `${fieldId}-error`;
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={fieldId} className="text-[0.9375rem] text-stone-700">
          {label}
        </label>
        <input
          ref={ref}
          id={fieldId}
          className={inputClass}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...rest}
        />
        {error && (
          <p id={errorId} className="text-[0.8125rem] text-clay-600">
            {error}
          </p>
        )}
      </div>
    );
  },
);
Field.displayName = "Field";

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export const TextAreaField = forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(
  ({ label, error, id, ...rest }, ref) => {
    const autoId = useId();
    const fieldId = id ?? autoId;
    const errorId = `${fieldId}-error`;
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={fieldId} className="text-[0.9375rem] text-stone-700">
          {label}
        </label>
        <textarea
          ref={ref}
          id={fieldId}
          rows={3}
          className={`${inputClass} min-h-[88px] py-2`}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...rest}
        />
        {error && (
          <p id={errorId} className="text-[0.8125rem] text-clay-600">
            {error}
          </p>
        )}
      </div>
    );
  },
);
TextAreaField.displayName = "TextAreaField";
