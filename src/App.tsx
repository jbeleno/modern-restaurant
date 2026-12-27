import { useState } from 'react';
import styles from './App.module.css';
import { Booking } from './features/booking/Booking';
import { BookingSheet } from './features/booking/BookingSheet';
import { Caldero } from './features/caldero/Caldero';
import { Cover } from './features/cover/Cover';
import { Carta } from './features/menu/Carta';
import { OrderSheet } from './features/order/OrderSheet';
import { Team } from './features/place/Team';
import { Tour } from './features/place/Tour';
import { BottomBar } from './features/site/BottomBar';
import { Footer } from './features/site/Footer';
import { Header } from './features/site/Header';

type OpenSheet = 'order' | 'booking' | null;

export function App() {
  const [sheet, setSheet] = useState<OpenSheet>(null);
  const [wasBookingOpened, setWasBookingOpened] = useState(false);
  const openOrder = () => {
    setSheet('order');
  };
  const reserve = () => {
    setSheet('booking');
    setWasBookingOpened(true);
  };
  /** Una hoja avisa de que se cerró cuando ya puede haber otra abierta. */
  const closing = (closed: OpenSheet) => () => {
    setSheet(current => (current === closed ? null : current));
  };

  return (
    <>
      <a className={styles.skip} href="#carta">
        Ir a la carta
      </a>
      <Header onOpenOrder={openOrder} onReserve={reserve} />
      <main>
        <div data-cover>
          <Cover onReserve={reserve} />
          <Caldero onReserve={reserve} />
        </div>
        <Carta />
        <Tour />
        <Team />
        <Booking />
      </main>
      <Footer />
      <BottomBar onOpenOrder={openOrder} onReserve={reserve} />
      <OrderSheet isOpen={sheet === 'order'} onClose={closing('order')} onReserve={reserve} />
      {wasBookingOpened && (
        <BookingSheet isOpen={sheet === 'booking'} onClose={closing('booking')} />
      )}
    </>
  );
}
