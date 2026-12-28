import type { ReactNode } from 'react';
import styles from './Order.module.css';

// Piezas del formulario: campo de texto, opciones y casilla.
// El "id" es el nombre del dato: sirve para llevar el foco al primer error.

function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={`${id}-error`} className={styles.error}>
      {error}
    </p>
  );
}

const describedBy = (id: string, hint?: ReactNode, error?: string) =>
  [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

type TextProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  required?: boolean;
  lines?: number; // más de 1 = cuadro de texto grande
  type?: 'text' | 'email' | 'tel' | 'date';
  autoComplete?: string;
  min?: string;
};

export function TextField({ id, label, value, onChange, error, hint, required, lines = 1, type = 'text', autoComplete = 'off', min }: TextProps) {
  const common = {
    id,
    value,
    required,
    className: styles.input,
    'aria-invalid': !!error,
    'aria-describedby': describedBy(id, hint, error),
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  };
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label} {!required && <span className={styles.optional}>optional</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
      {lines > 1 ? (
        <textarea {...common} rows={lines} />
      ) : (
        <input {...common} type={type} autoComplete={autoComplete} min={min} />
      )}
      <FieldError id={id} error={error} />
    </div>
  );
}

type ChoicesProps = {
  id: string;
  label: string;
  options: string[];
  selected: string[];
  onToggle: (option: string) => void;
  multiple?: boolean; // true = se puede elegir más de una
  error?: string;
  hint?: ReactNode;
};

export function Choices({ id, label, options, selected, onToggle, multiple, error, hint }: ChoicesProps) {
  return (
    <fieldset className={styles.field} aria-describedby={describedBy(id, hint, error)}>
      <legend className={styles.label}>{label}</legend>
      {hint && (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
      <div className={styles.choices}>
        {options.map((option, i) => (
          <label key={option} className={styles.choice}>
            <input
              id={i === 0 ? id : undefined}
              type={multiple ? 'checkbox' : 'radio'}
              name={id}
              checked={selected.includes(option)}
              onChange={() => onToggle(option)}
              aria-invalid={!!error}
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
      <FieldError id={id} error={error} />
    </fieldset>
  );
}

type CheckProps = {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
  children: ReactNode;
};

export function Check({ id, checked, onChange, error, children }: CheckProps) {
  return (
    <div className={styles.field}>
      <label className={styles.check}>
        <input
          id={id}
          type="checkbox"
          required
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={!!error}
          aria-describedby={describedBy(id, undefined, error)}
        />
        <span>{children}</span>
      </label>
      <FieldError id={id} error={error} />
    </div>
  );
}
