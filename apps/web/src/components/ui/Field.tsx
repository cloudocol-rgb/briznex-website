import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { AlertIcon } from './Icons';

interface ShellProps {
  id: string;
  label: ReactNode;
  hint?: string | undefined;
  error?: string | undefined;
  optional?: boolean;
}

const controlBase =
  'block w-full rounded-md border border-line-input bg-surface px-3.5 py-2.5 text-base leading-[1.4] text-fg transition-colors duration-(--motion-fast) ease-standard hover:border-neutral-600 focus:border-focus focus:outline-2 focus:outline-offset-1 focus:outline-(--focus-color) aria-invalid:border-2 aria-invalid:border-error aria-invalid:px-[13px] aria-invalid:py-[9px]';
const readOnly = 'read-only:bg-canvas read-only:text-fg-secondary';

function describedBy(id: string, hint?: string, error?: string): string | undefined {
  const ids = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean);
  return ids.length ? ids.join(' ') : undefined;
}

/** Label, optional hint and error message (above the control), shared by every field type. */
function FieldShell({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: ShellProps & { children: ReactNode }) {
  return (
    <div className="mb-[18px]">
      <label htmlFor={id} className="mb-1 block text-label text-fg">
        {label}
        {optional && <span className="font-normal text-fg-secondary"> (optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mb-1.5 text-small text-fg-secondary">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          className="mb-1.5 flex gap-1.5 text-small font-semibold text-error-strong"
        >
          <AlertIcon className="mt-0.5 size-4 flex-none" />
          <span>{error}</span>
        </p>
      )}
      {children}
    </div>
  );
}

interface TextFieldProps extends ShellProps {
  name: string;
  type?: 'text' | 'email' | 'tel';
  autoComplete?: string;
  inputMode?: 'text' | 'email' | 'tel';
  required?: boolean;
  defaultValue?: string;
  maxLength?: number;
}

export function TextField(props: TextFieldProps) {
  const {
    id,
    name,
    type = 'text',
    autoComplete,
    inputMode,
    required,
    defaultValue,
    maxLength,
    hint,
    error,
  } = props;
  return (
    <FieldShell {...props}>
      <input
        maxLength={maxLength}
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        required={required}
        defaultValue={defaultValue}
        spellCheck={type === 'email' ? false : undefined}
        aria-describedby={describedBy(id, hint, error)}
        aria-invalid={error ? true : undefined}
        className={cx(controlBase, readOnly, 'min-h-(--input-h)')}
      />
    </FieldShell>
  );
}

interface SelectFieldProps extends ShellProps {
  name: string;
  options: readonly string[];
  placeholder: string;
  required?: boolean;
}

export function SelectField(props: SelectFieldProps) {
  const { id, name, options, placeholder, required, hint, error } = props;
  return (
    <FieldShell {...props}>
      <select
        id={id}
        name={name}
        required={required}
        defaultValue=""
        aria-describedby={describedBy(id, hint, error)}
        aria-invalid={error ? true : undefined}
        className={cx(
          controlBase,
          'min-h-(--input-h) appearance-none bg-[url("data:image/svg+xml,%3Csvg_xmlns=%27http://www.w3.org/2000/svg%27_width=%2712%27_height=%278%27_viewBox=%270_0_12_8%27%3E%3Cpath_d=%27M1_1.5l5_5_5-5%27_fill=%27none%27_stroke=%27%23475467%27_stroke-width=%271.8%27_stroke-linecap=%27round%27_stroke-linejoin=%27round%27/%3E%3C/svg%3E")] bg-position-[right_16px_center] bg-no-repeat pr-10',
        )}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </FieldShell>
  );
}

interface TextareaFieldProps extends ShellProps {
  name: string;
  maxLength: number;
}

export function TextareaField(props: TextareaFieldProps) {
  const { id, name, maxLength, hint, error } = props;
  return (
    <FieldShell {...props}>
      <textarea
        id={id}
        name={name}
        maxLength={maxLength}
        aria-describedby={describedBy(id, hint, error)}
        aria-invalid={error ? true : undefined}
        className={cx(controlBase, readOnly, 'min-h-(--textarea-min-h) resize-y')}
      />
    </FieldShell>
  );
}
