import type { ComponentProps } from 'react';
import { LinkButton } from '../../ui/Button';
import { useActiveReservation } from './useActiveReservation';

interface ReserveLinkProps extends Omit<ComponentProps<'a'>, 'href' | 'onClick'> {
  onReserve: () => void;
  'data-cta'?: boolean;
}

/** Sin JavaScript baja hasta el formulario; con él, lo trae hasta aquí. */
export function ReserveLink({ onReserve, children, ...props }: ReserveLinkProps) {
  const reservation = useActiveReservation();
  return (
    <LinkButton
      {...props}
      href="#reservar"
      aria-haspopup="dialog"
      onClick={event => {
        event.preventDefault();
        onReserve();
      }}
    >
      {reservation ? 'Su mesa' : (children ?? 'Reservar mesa')}
    </LinkButton>
  );
}
