import { useEffect, useRef } from 'react';
import { Sheet } from '../../ui/Sheet';
import { BookingDesk } from './BookingDesk';
import styles from './BookingSheet.module.css';
import { PatioWindow } from './PatioWindow';
import { useDesk } from './useDesk';

interface BookingSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BookingSheet({ isOpen, onClose }: BookingSheetProps) {
  const desk = useDesk();
  const content = useRef<HTMLDivElement>(null);

  // El control pulsado desaparece al cambiar de formulario a comprobante.
  useEffect(() => {
    if (desk.moves === 0) return;
    content.current?.focus({ preventScroll: true });
    const panel = content.current?.parentElement;
    if (panel) panel.scrollTop = 0;
  }, [desk.moves]);

  const title = desk.isBooked ? 'Su mesa' : desk.isEditing ? 'Cambiar mesa' : 'Reservar mesa';
  return (
    <Sheet
      isOpen={isOpen}
      onClose={() => {
        desk.stopEditing();
        onClose();
      }}
      title={title}
    >
      <div ref={content} tabIndex={-1} className={styles.content}>
        {desk.isBooked && <PatioWindow isBooked />}
        <BookingDesk desk={desk} />
      </div>
    </Sheet>
  );
}
