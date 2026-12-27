import { useId } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../lib/cx';
import styles from './ChipGroup.module.css';
import { ChipStrip } from './ChipStrip';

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
  /** `strip`: una fila que se desliza. `grid`: columnas iguales, cuatro si caben. `fives`: de cinco en cinco. */
  layout: 'strip' | 'grid' | 'fives';
  /** Cómo se llama lo que hay en una `strip`, para sus flechas. */
  stripName?: string;
  /** Va entre el enunciado y las fichas. */
  children?: ReactNode;
  error?: string | undefined;
}

/** En escritorio todas las filas comparten columnas: las que pida la más larga. */
const MIN_COLUMNS = 7;

export function ChipGroup<T extends string | number>({
  legend,
  rows,
  value,
  onChange,
  layout,
  stripName = legend,
  children,
  error,
}: ChipGroupProps<T>) {
  const id = useId();
  const columns = Math.max(MIN_COLUMNS, ...rows.map(row => row.options.length));
  const chip = (option: ChipOption<T>) => (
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
  );

  return (
    <fieldset
      role="radiogroup"
      style={{ '--columns': columns } as CSSProperties}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
    >
      <legend className={styles.legend}>{legend}</legend>
      {children}
      {error && (
        <p id={`${id}-error`} className={styles.error} role="alert">
          {error}
        </p>
      )}
      {rows.map((row, index) => (
        <div key={row.title ?? index} className={styles.row}>
          {row.title && <p className={styles.title}>{row.title}</p>}
          {layout === 'strip' ? (
            <ChipStrip className={styles.options} name={stripName} value={value}>
              {row.options.map(chip)}
            </ChipStrip>
          ) : (
            <div className={cx(styles.options, styles[layout])}>{row.options.map(chip)}</div>
          )}
        </div>
      ))}
    </fieldset>
  );
}
