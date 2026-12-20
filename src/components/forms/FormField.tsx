import type { InputHTMLAttributes, ReactNode, Ref, TextareaHTMLAttributes } from 'react';
import './FormField.scss';

const errorId = (id: string) => `${id}-error`;

/** Polite live region so a message added on blur is announced; empty when valid. */
export function FormError({ id, message }: { id: string; message?: string }) {
  return (
    <p id={errorId(id)} className="form-field__error" aria-live="polite">
      {message}
    </p>
  );
}

/** Label, control and error message for one field (mockup `.field`). */
export function FormField({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className={['form-field', error && 'form-field--invalid'].filter(Boolean).join(' ')}>
      <label className="form-field__label meta" htmlFor={id}>
        {label}
      </label>
      {children}
      <FormError id={id} message={error} />
    </div>
  );
}

interface ControlProps {
  id: string;
  invalid: boolean;
}

export function TextInput({
  id,
  invalid,
  ref,
  ...input
}: ControlProps & InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> }) {
  return (
    <input
      ref={ref}
      id={id}
      className="form-field__control"
      aria-invalid={invalid || undefined}
      aria-describedby={errorId(id)}
      {...input}
    />
  );
}

export function TextArea({
  id,
  invalid,
  ref,
  ...textarea
}: ControlProps &
  TextareaHTMLAttributes<HTMLTextAreaElement> & { ref?: Ref<HTMLTextAreaElement> }) {
  return (
    <textarea
      ref={ref}
      id={id}
      className="form-field__control form-field__control--multiline"
      aria-invalid={invalid || undefined}
      aria-describedby={errorId(id)}
      {...textarea}
    />
  );
}
