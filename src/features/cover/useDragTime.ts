import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

const START = 8;

/** Arrastrar la escena de lado adelanta o atrasa la hora. En vertical, la página sigue bajando. */
export function useDragTime(target: RefObject<HTMLElement | null>, onDrag: (dx: number) => void) {
  const latest = useRef(onDrag);
  useEffect(() => {
    latest.current = onDrag;
  }, [onDrag]);

  useEffect(() => {
    const element = target.current;
    if (!element) return;
    let from: { x: number; y: number } | null = null;
    let isDragging = false;

    const onDown = (event: PointerEvent) => {
      const isControl = (event.target as Element).closest('button, a, input, dialog');
      from = isControl ? null : { x: event.clientX, y: event.clientY };
      isDragging = false;
    };
    const onMove = (event: PointerEvent) => {
      if (!from) return;
      const dx = event.clientX - from.x;
      if (!isDragging && Math.abs(dx) < START) return;
      isDragging = true;
      from = { x: event.clientX, y: event.clientY };
      latest.current(dx / element.clientWidth);
    };
    const onUp = () => {
      from = null;
    };
    const onClick = (event: MouseEvent) => {
      if (isDragging) event.stopPropagation();
      isDragging = false;
    };

    element.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    element.addEventListener('click', onClick, { capture: true });
    return () => {
      element.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      element.removeEventListener('click', onClick, { capture: true });
    };
  }, [target]);
}
