import { farewell } from '../../content/house';
import { restaurant } from '../../content/restaurant';
import { formatTime, weekdayOf } from '../../domain/clock';
import type { Weekday } from '../../domain/clock';
import { groupHours } from '../../domain/opening';
import { whenToCome } from '../../domain/visit';
import { useClock } from '../../lib/useClock';
import { Logo } from '../../ui/Logo';
import { Photo } from '../../ui/Photo';
import { Sample } from '../../ui/Sample';
import styles from './Footer.module.css';

const DAY_NAMES: Record<Weekday, string> = {
  0: 'domingo',
  1: 'lunes',
  2: 'martes',
  3: 'miércoles',
  4: 'jueves',
  5: 'viernes',
  6: 'sábado',
};

function daysLabel(days: readonly Weekday[]): string {
  const [first, last] = [days[0], days.at(-1)];
  if (first === undefined || last === undefined) return '';
  return first === last ? DAY_NAMES[first] : `${DAY_NAMES[first]} a ${DAY_NAMES[last]}`;
}

export function Footer() {
  const clock = useClock(restaurant.timeZone);
  const today = clock && weekdayOf(clock.date);
  return (
    <footer>
      <div className={styles.mouth}>
        <Photo name="mural" alt="" sizes="(min-width: 52rem) 100vw, 230vw" />
        <p className={styles.farewell}>{farewell}</p>
      </div>
      <div className={styles.facts}>
        <section id="horario" className={styles.hours} aria-labelledby="hours-title">
          <h2 id="hours-title" className={styles.title}>
            Horario
          </h2>
          <p>{(clock && whenToCome(restaurant.hours, clock)) ?? '\u00a0'}</p>
          <dl>
            {groupHours(restaurant.hours).map(({ days, shift }) => (
              <div
                key={days[0]}
                className={today !== null && days.includes(today) ? styles.today : undefined}
              >
                <dt>{daysLabel(days)}</dt>
                <dd>
                  {shift ? `${formatTime(shift.opens)} a ${formatTime(shift.closes)}` : 'Cerrado'}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="contact-title">
          <h2 id="contact-title" className={styles.title}>
            Contacto
          </h2>
          <ul className={styles.contact}>
            <li>
              <Sample contact={restaurant.street} />
            </li>
            <li>
              <Sample contact={restaurant.phone} scheme="tel:" />
            </li>
            <li>
              <Sample contact={restaurant.email} scheme="mailto:" />
            </li>
          </ul>
        </section>
        <div>
          <Logo className={styles.logo} />
          <p>
            {restaurant.tagline} en {restaurant.city}, {restaurant.region}.
          </p>
        </div>
      </div>
    </footer>
  );
}
