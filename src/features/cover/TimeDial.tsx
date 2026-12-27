import { formatTime, fromMinutes } from '../../domain/clock';
import styles from './TimeDial.module.css';

interface TimeDialProps {
  minutes: number;
  isNow: boolean;
  from: number;
  to: number;
  onChange: (minutes: number) => unknown;
}

/** El día entero del patio en una barra: a la izquierda abre, a la derecha cierra. */
export function TimeDial({ minutes, isNow, from, to, onChange }: TimeDialProps) {
  const time = formatTime(fromMinutes(minutes));
  return (
    <div className={styles.dial}>
      <label htmlFor="hora" className={styles.label}>
        {isNow ? 'El patio a esta hora:' : 'El patio a las'} <strong>{time}</strong>
      </label>
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4.5" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
      </svg>
      <input
        id="hora"
        className={styles.range}
        type="range"
        min={from}
        max={to}
        step={5}
        value={minutes}
        aria-valuetext={time}
        onChange={event => {
          onChange(Number(event.target.value));
        }}
      />
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19 14.5A8 8 0 0 1 9.5 5a8 8 0 1 0 9.5 9.5z" />
      </svg>
    </div>
  );
}
