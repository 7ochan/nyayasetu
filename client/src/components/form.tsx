import { useEffect, useRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import type { ApiError } from '../lib/api';

interface FieldProps {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  /** "unmarked" is for filters, where nothing is ever required and saying so is noise. */
  optional?: boolean | 'unmarked';
}

function Field({ id, label, hint, error, optional, children }: FieldProps & { children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block font-semibold">
        {label}
        {optional === true && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {hint && <p id={`${id}-hint`} className="mt-0.5 text-sm text-muted">{hint}</p>}
      <div className="mt-1.5">{children}</div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm font-semibold text-red-700">{error}</p>}
    </div>
  );
}

const describe = ({ id, hint, error, optional }: FieldProps) => ({
  id,
  name: id,
  'aria-invalid': error ? true : undefined,
  'aria-required': optional ? undefined : true,
  'aria-describedby': [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined,
  className: `control ${error ? 'border-red-700' : ''}`,
});

export function TextField({ label, hint, error, optional, id, ...input }: FieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>) {
  const field = { id, label, hint, error, optional };
  return <Field {...field}><input type="text" {...input} {...describe(field)} /></Field>;
}

export function TextArea({ label, hint, error, optional, id, rows = 4, ...input }: FieldProps & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'>) {
  const field = { id, label, hint, error, optional };
  return <Field {...field}><textarea rows={rows} {...input} {...describe(field)} /></Field>;
}

export function Select({ label, hint, error, optional, id, children, ...input }: FieldProps & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'>) {
  const field = { id, label, hint, error, optional };
  return <Field {...field}><select {...input} {...describe(field)}>{children}</select></Field>;
}

export function Checkbox({ id, checked, onChange, error, children }: { id: string; checked: boolean; onChange: (checked: boolean) => void; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 size-5 shrink-0 accent-navy-900"
        />
        <span>{children}</span>
      </label>
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm font-semibold text-red-700">{error}</p>}
    </div>
  );
}

/** Lists what needs fixing, links to each field, and takes focus so the problem is announced. */
export function FormErrors({ error, labels }: { error: ApiError | undefined; labels: Record<string, string> }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (error) box.current?.focus();
  }, [error]);
  if (!error) return null;
  const fields = Object.entries(error.fields);
  return (
    <div ref={box} tabIndex={-1} role="alert" className="rounded-sm border border-red-700 bg-red-50 p-4">
      <p className="font-semibold text-red-700">{error.message}</p>
      {fields.length > 0 && (
        <ul className="mt-2 space-y-1">
          {fields.map(([key, message]) => {
            // List fields report positions, such as "sources.0.url"; link to the field itself.
            const field = key.split('.')[0]!;
            return (
              <li key={key}>
                <a className="link" href={`#${field}`} onClick={(event) => {
                  event.preventDefault();
                  document.getElementById(field)?.focus();
                }}>
                  {labels[field] ? `${labels[field]}: ` : ''}{message}
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
