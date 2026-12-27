import { useCallback, useRef } from 'react';
import { cover } from '../../content/house';
import { restaurant } from '../../content/restaurant';
import { EVENING, LIGHTS_ON } from '../../domain/light';
import { clamp } from '../../domain/math';
import { openingStatus } from '../../domain/opening';
import { dayRange } from '../../domain/visit';
import { cx } from '../../lib/cx';
import { REDUCED_MOTION, REDUCED_WIDE, WIDE } from '../../lib/media';
import { useStore } from '../../lib/store';
import { useClock } from '../../lib/useClock';
import { ReserveLink } from '../booking/ReserveLink';
import { PatioFrame } from '../patio/PatioFrame';
import { PatioStill } from '../patio/PatioStill';
import { eveningStyle, pickedHour } from '../patio/hour';
import nightWide from '../patio/images/poster-noche-ancha.avif';
import night from '../patio/images/poster-noche.avif';
import duskWide from '../patio/images/poster-ocaso-ancha.avif';
import dusk from '../patio/images/poster-ocaso.avif';
import duskFallback from '../patio/images/poster-ocaso.webp';
import { usePatio } from '../patio/usePatio';
import styles from './Cover.module.css';
import { CoverHeader } from './CoverHeader';
import { Neon } from './Neon';
import { Table } from './Table';
import { TimeDial } from './TimeDial';
import { useDragTime } from './useDragTime';
import { useScrollDown } from './useScrollDown';

const { hours, timeZone } = restaurant;

export function Cover({ onReserve }: { onReserve: () => void }) {
  const clock = useClock(timeZone);
  const picked = useStore(pickedHour);
  const { from, to } = dayRange(hours, clock);
  // De día también se entra de noche: es la hora del patio.
  const isEvening = clock !== null && clock.minutes >= LIGHTS_ON;
  const now = isEvening && openingStatus(hours, clock)?.isOpen ? clock.minutes : null;
  const minutes = clamp(picked ?? now ?? EVENING, from, to);

  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const neon = useRef<HTMLHeadingElement>(null);
  const status = usePatio({ stage, canvas, photo, neon }, minutes);

  const onDrag = useCallback(
    (dx: number) => {
      pickedHour.set(clamp((pickedHour.get() ?? minutes) + dx * (to - from), from, to));
    },
    [minutes, from, to]
  );
  useDragTime(stage, onDrag);
  useScrollDown(stage);

  return (
    <section id="inicio" className={styles.hero} aria-labelledby="titulo">
      <div
        ref={stage}
        className={cx(styles.stage, status === 'alive' && styles.alive)}
        style={status === 'photo' ? eveningStyle(minutes) : undefined}
      >
        <PatioFrame ref={photo}>
          <picture>
            <source type="image/avif" media={REDUCED_WIDE} srcSet={nightWide} />
            <source type="image/avif" media={REDUCED_MOTION} srcSet={night} />
            <source type="image/avif" media={WIDE} srcSet={duskWide} />
            <source type="image/avif" srcSet={dusk} />
            <img
              className={styles.poster}
              src={duskFallback}
              width={1080}
              height={1350}
              fetchPriority="high"
              alt={cover.patioAlt}
            />
          </picture>
          {status === 'photo' && <PatioStill minutes={minutes} />}
        </PatioFrame>
        <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
        <Neon ref={neon} />
        <Table />
        <CoverHeader />
        <div className={styles.controls}>
          <TimeDial
            minutes={minutes}
            isNow={picked === null && now !== null}
            from={from}
            to={to}
            onChange={pickedHour.set}
          />
          <ReserveLink className={styles.reserve} onReserve={onReserve} data-cta />
        </div>
      </div>
    </section>
  );
}
