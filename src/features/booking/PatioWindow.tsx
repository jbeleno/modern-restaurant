import { bookingSign } from '../../content/house';
import { NeonText } from '../../ui/NeonText';
import { EmptyTable } from '../patio/EmptyTable';
import { PatioStill } from '../patio/PatioStill';
import { eveningStyle } from '../patio/hour';
import { HourCaption } from './HourCaption';
import styles from './PatioWindow.module.css';
import { ServedBowl } from './ServedBowl';
import { useTableHour } from './useTableHour';

/** El patio con la luz que habrá a la hora de la mesa. Guardada, ya está servida. */
export function PatioWindow({ isBooked }: { isBooked: boolean }) {
  const hour = useTableHour(isBooked);
  return (
    <div className={styles.window} style={eveningStyle(hour.minutes)} data-booked={isBooked}>
      <div className={styles.photo}>
        <PatioStill minutes={hour.minutes} />
      </div>
      {isBooked ? (
        <>
          <EmptyTable className={styles.table} isAlwaysWide />
          <NeonText as="p" className={styles.sign} aria-hidden="true">
            {bookingSign.booked.join(' ')}
          </NeonText>
          <ServedBowl className={styles.bowl} />
        </>
      ) : (
        <HourCaption hour={hour} className={styles.hour} />
      )}
    </div>
  );
}
