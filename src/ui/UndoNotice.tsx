import styles from './UndoNotice.module.css';

interface UndoNoticeProps {
  /** Lo que se acaba de hacer: «Reserva cancelada.» */
  children: string;
  onUndo: () => void;
}

export function UndoNotice({ children, onUndo }: UndoNoticeProps) {
  return (
    <p className={styles.notice} role="status">
      {children}{' '}
      <button type="button" className={styles.undo} onClick={onUndo}>
        Deshacer
      </button>
    </p>
  );
}
