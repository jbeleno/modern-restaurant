import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useSheetDrag } from './useSheetDrag';
import styles from './Sheet.module.css';

interface SheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/** Hoja inferior en el móvil (se baja con el dedo) y panel lateral en escritorio. */
export function Sheet({ isOpen, onClose, title, children }: SheetProps) {
  const { sheet, handlers } = useSheetDrag<HTMLDialogElement>(onClose);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = sheet.current;
    if (!element) return;
    if (isOpen && !element.open) {
      element.showModal();
      // Lo de arriba puede haber cambiado desde la última vez.
      if (panel.current) panel.current.scrollTop = 0;
    }
    if (!isOpen && element.open) element.close();
  }, [isOpen, sheet]);

  return (
    // El clic cierra al tocar fuera; con teclado, el propio <dialog> atiende Escape.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={sheet}
      className={styles.sheet}
      aria-label={title}
      onClose={onClose}
      onClick={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div ref={panel} className={styles.panel}>
        <header className={styles.header} {...handlers}>
          <h2 className={styles.title}>{title}</h2>
          <button type="button" className={styles.close} aria-label="Cerrar" onClick={onClose}>
            <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
              <path d="m2 2 12 12M14 2 2 14" stroke="currentColor" strokeWidth="2.5" />
            </svg>
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
