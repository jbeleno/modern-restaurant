import { restaurant } from '../../content/restaurant';
import { formatDate, formatTime } from '../../domain/clock';
import { openingStatus } from '../../domain/opening';
import type { OpeningStatus } from '../../domain/opening';
import { useClock } from '../../lib/useClock';

function describe(status: OpeningStatus): string {
  if (status.isOpen) return `Abierto ahora, hasta las ${formatTime(status.closesAt)}`;
  const day =
    status.daysAhead === 0
      ? 'hoy'
      : status.daysAhead === 1
        ? 'mañana'
        : `el ${formatDate(status.opensOn, { weekday: 'long' })}`;
  return `Cerrado. Abrimos ${day} a las ${formatTime(status.opensAt)}`;
}

/** Si está abierto a la hora de Neiva. Sin JavaScript no se sabe la hora: queda la ciudad. */
export function OpenStatus({ className }: { className?: string | undefined }) {
  const clock = useClock(restaurant.timeZone);
  const status = clock && openingStatus(restaurant.hours, clock);
  return (
    <p className={className}>
      {status ? describe(status) : `${restaurant.city}, ${restaurant.region}`}
    </p>
  );
}
