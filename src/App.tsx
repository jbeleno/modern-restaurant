import { useState } from 'react';
import styles from './App.module.css';
import { Booking } from './features/booking/Booking';
import { Cover } from './features/cover/Cover';
import { Carta } from './features/menu/Carta';
import { OrderSheet } from './features/order/OrderSheet';
import { Kitchen } from './features/place/Kitchen';
import { Place } from './features/place/Place';
import { BottomBar } from './features/site/BottomBar';
import { Footer } from './features/site/Footer';
import { Header } from './features/site/Header';

export function App() {
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const openOrder = () => {
    setIsOrderOpen(true);
  };

  return (
    <>
      <a className={styles.skip} href="#carta">
        Ir a la carta
      </a>
      <Header onOpenOrder={openOrder} />
      <main>
        <Cover />
        <Kitchen />
        <Carta />
        <Place />
        <Booking />
      </main>
      <Footer />
      <BottomBar onOpenOrder={openOrder} />
      <OrderSheet
        isOpen={isOrderOpen}
        onClose={() => {
          setIsOrderOpen(false);
        }}
      />
    </>
  );
}
