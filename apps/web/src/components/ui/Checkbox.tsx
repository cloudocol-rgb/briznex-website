import type { ReactNode } from 'react';
import { AlertIcon } from './Icons';

interface CheckboxProps {
  id: string;
  name: string;
  children: ReactNode;
  required?: boolean;
  optional?: boolean;
  disabled?: boolean;
  defaultChecked?: boolean;
  error?: string | undefined;
}

/**
 * Native checkbox with a clickable rich label. Unchecked by default unless `defaultChecked`
 * is set explicitly (marketing consent must never be pre-ticked).
 */
export function Checkbox({
  id,
  name,
  children,
  required,
  optional,
  disabled,
  defaultChecked = false,
  error,
}: CheckboxProps) {
  return (
    <div className="mb-3.5">
      {error && (
        <p
          id={`${id}-error`}
          className="mb-1.5 flex gap-1.5 text-small font-semibold text-error-strong"
        >
          <AlertIcon className="mt-0.5 size-4 flex-none" />
          <span>{error}</span>
        </p>
      )}
      <label
        htmlFor={id}
        className="grid cursor-pointer grid-cols-[24px_minmax(0,1fr)] items-start gap-3 text-[0.9375rem] leading-normal text-fg"
      >
        <input
          id={id}
          name={name}
          type="checkbox"
          className="bx-checkbox"
          required={required}
          disabled={disabled}
          defaultChecked={defaultChecked}
          aria-describedby={error ? `${id}-error` : undefined}
          aria-invalid={error ? true : undefined}
        />
        <span>
          {children}
          {optional && <span className="text-fg-secondary"> (optional)</span>}
        </span>
      </label>
    </div>
  );
}
