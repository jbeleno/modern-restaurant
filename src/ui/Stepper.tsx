import styles from './Stepper.module.css';

interface StepperProps {
  /** Qué se cuenta: «Sancocho de Gallina», «personas». */
  label: string;
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
}

export function Stepper({ label, value, min = 0, max, onChange }: StepperProps) {
  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <button
        type="button"
        className={styles.step}
        aria-label={`Quitar uno: ${label}`}
        disabled={value <= min}
        onClick={() => {
          onChange(value - 1);
        }}
      >
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <path d="M2 8h12" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      </button>
      <output className={styles.value} aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className={styles.step}
        aria-label={`Añadir uno: ${label}`}
        disabled={value >= max}
        onClick={() => {
          onChange(value + 1);
        }}
      >
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <path d="M2 8h12M8 2v12" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      </button>
    </div>
  );
}
