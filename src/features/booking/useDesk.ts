import { useState } from 'react';
import type { Reservation } from '../../domain/booking';
import { reservationStore } from '../site/stores';
import { clearDraft, editReservation } from './draft';
import { useActiveReservation } from './useActiveReservation';

export interface Desk {
  reservation: Reservation | null;
  /** Hay mesa guardada y no se está cambiando. */
  isBooked: boolean;
  isEditing: boolean;
  wasCancelled: boolean;
  isPersisted: boolean;
  /** Cuenta los cambios de formulario a comprobante, para llevar el foco. */
  moves: number;
  save: (reservation: Reservation) => void;
  edit: () => void;
  /** Olvida el cambio a medias: la reserva sigue como estaba. */
  stopEditing: () => void;
  keep: () => void;
  cancel: () => void;
  undo: () => void;
}

/** Los pasos de una reserva: elegir, guardar, cambiar, cancelar y deshacer. */
export function useDesk(): Desk {
  const reservation = useActiveReservation();
  const [isEditing, setIsEditing] = useState(false);
  const [cancelled, setCancelled] = useState<Reservation | null>(null);
  const [isPersisted, setIsPersisted] = useState(true);
  const [moves, setMoves] = useState(0);

  const store = (next: Reservation | null) => {
    setIsPersisted(reservationStore.set(next));
    setIsEditing(false);
    setMoves(count => count + 1);
  };

  const stopEditing = () => {
    if (!isEditing) return;
    clearDraft();
    setIsEditing(false);
  };

  return {
    reservation,
    isBooked: reservation !== null && !isEditing,
    isEditing: reservation !== null && isEditing,
    wasCancelled: cancelled !== null && reservation === null,
    isPersisted,
    moves,
    save: next => {
      setCancelled(null);
      store(next);
      clearDraft();
    },
    edit: () => {
      if (!reservation) return;
      editReservation(reservation);
      setIsEditing(true);
      setMoves(count => count + 1);
    },
    stopEditing,
    keep: () => {
      stopEditing();
      setMoves(count => count + 1);
    },
    cancel: () => {
      setCancelled(reservation);
      store(null);
    },
    undo: () => {
      store(cancelled);
      setCancelled(null);
    },
  };
}
