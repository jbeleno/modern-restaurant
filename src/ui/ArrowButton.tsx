import styles from './ArrowButton.module.css';

interface ArrowButtonProps {
  label: string;
  onClick: () => void;
  /** Ya no hay más por ese lado. No se deshabilita de verdad, para no perder el foco. */
  isAtEnd: boolean;
  isBack?: boolean;
}

export function ArrowButton({ label, onClick, isAtEnd, isBack = false }: ArrowButtonProps) {
  return (
    <button
      type="button"
      className={styles.arrow}
      aria-label={label}
      aria-disabled={isAtEnd}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <path
          d={isBack ? 'M21 12H4m7-8-8 8 8 8' : 'M3 12h17m-7-8 8 8-8 8'}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
    </button>
  );
}
