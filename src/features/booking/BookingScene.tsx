import { bookingSign } from '../../content/house';
import { cx } from '../../lib/cx';
import { NeonText } from '../../ui/NeonText';
import { EmptyTable } from '../patio/EmptyTable';
import { PatioFrame } from '../patio/PatioFrame';
import { PatioStill } from '../patio/PatioStill';
import { eveningStyle } from '../patio/hour';
import { HourCaption } from './HourCaption';
import styles from './BookingScene.module.css';
import { ServedBowl } from './ServedBowl';
import { useTableHour } from './useTableHour';

/** El patio de la portada con la luz que habrá a la hora elegida. Al guardar la mesa, sirven. */
export function BookingScene({ isBooked }: { isBooked: boolean }) {
  const hour = useTableHour(isBooked);
  const [first, second] = isBooked ? bookingSign.booked : bookingSign.empty;
  return (
    <div className={styles.scene} style={eveningStyle(hour.minutes)}>
      <div className={styles.patio}>
        <PatioFrame>
          <PatioStill minutes={hour.minutes} />
        </PatioFrame>
      </div>
      <NeonText as="p" className={cx(styles.sign, isBooked && styles.booked)} aria-hidden="true">
        <span>{first}</span> <span>{second}</span>
      </NeonText>
      <EmptyTable className={styles.table} />
      {isBooked && <ServedBowl className={styles.bowl} />}
      {!isBooked && <HourCaption hour={hour} className={styles.hour} />}
    </div>
  );
}
