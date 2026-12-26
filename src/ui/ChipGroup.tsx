import { useId } from 'react';
import { cx } from '../lib/cx';
import styles from './ChipGroup.module.css';

export interface ChipOption<T extends string | number> {
  value: T;
  label: string;
  /** Segunda línea, más pequeña. */
  detail?: string;
  /** Cómo se lee en voz alta, si `label` va abreviado. */
  spoken?: string;
}

interface ChipRow<T extends string | number> {
  title?: string;
  options: readonly ChipOption<T>[];
}

interface ChipGroupProps<T extends string | number> {
  legend: string;
  /** Con una sola fila, `[{ options }]`. */
  rows: readonly ChipRow<T>[];
  value: T | null;
  onChange: (value: T) => void;
  /** `strip`: una fila que se desliza con el dedo. `grid`: columnas iguales, cuatro si caben. */
  layout: 'strip' | 'grid';
  error?: string | undefined;
}

export function ChipGroup<T extends string | number>({
  legend,
  rows,
  value,
  onChange,
  layout,
  error,
}: ChipGroupProps<T>) {
  const id = useId();
  return (
    <fieldset
      role="radiogroup"
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
    >
      <legend className={styles.legend}>{legend}</legend>
      {error && (
        <p id={`${id}-error`} className={styles.error} role="alert">
          {error}
        </p>
      )}
      {rows.map((row, index) => (
        <div key={row.title ?? index} className={styles.row}>
          {row.title && <p className={styles.title}>{row.title}</p>}
          <div className={cx(styles.options, styles[layout])}>
            {row.options.map(option => (
              <label key={option.value} className={styles.chip}>
                <input
                  className={styles.input}
                  type="radio"
                  name={id}
                  value={option.value}
                  checked={option.value === value}
                  aria-label={option.spoken}
                  onChange={() => {
                    onChange(option.value);
                  }}
                />
                <span className={styles.label}>{option.label}</span>
                {option.detail && <span className={styles.detail}>{option.detail}</span>}
              </label>
            ))}
          </div>
        </div>
      ))}
    </fieldset>
  );
}
