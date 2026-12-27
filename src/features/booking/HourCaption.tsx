import { formatTime, fromMinutes } from '../../domain/clock';
import type { TableHour } from './useTableHour';

interface HourCaptionProps {
  hour: TableHour;
  className: string | undefined;
}

/** Qué hora se está viendo en el patio. */
export function HourCaption({ hour, className }: HourCaptionProps) {
  return (
    <p className={className}>
      {hour.isDefault ? (
        'Elija la hora y mire el patio.'
      ) : (
        <>
          El patio a las <strong>{formatTime(fromMinutes(hour.minutes))}</strong>
        </>
      )}
    </p>
  );
}
