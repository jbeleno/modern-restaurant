import { useEffect, useState } from 'react';

/** Lo que hay que mover la página para que cuente como cambio de sentido. */
const THRESHOLD = 12;
/** Con esto la página vuelve a moverla la persona. */
const OWN_SCROLL = ['wheel', 'touchmove', 'keydown'] as const;

/** Si se está subiendo. Saltar a un enlace de la página no cuenta: quien lo pulsa ya eligió adónde va. */
export function useScrollingUp(): boolean {
  const [isUp, setIsUp] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    let isJumping = false;
    const onScroll = () => {
      const moved = window.scrollY - last;
      if (Math.abs(moved) < THRESHOLD) return;
      last = window.scrollY;
      if (!isJumping) setIsUp(moved < 0);
    };
    const onClick = ({ target }: MouseEvent) => {
      if (!(target instanceof Element) || !target.closest('a[href^="#"]')) return;
      isJumping = true;
      setIsUp(false);
    };
    const onOwnScroll = () => {
      isJumping = false;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('click', onClick);
    for (const name of OWN_SCROLL) window.addEventListener(name, onOwnScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('click', onClick);
      for (const name of OWN_SCROLL) window.removeEventListener(name, onOwnScroll);
    };
  }, []);
  return isUp;
}
