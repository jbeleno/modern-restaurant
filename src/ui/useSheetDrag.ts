import { useRef } from 'react';
import type { PointerEvent } from 'react';
import { SPRING, projectedTravel, rubberband } from '../lib/spring';

interface Gesture {
  startY: number;
  /** Desplazamiento que tenía la hoja al agarrarla. */
  origin: number;
  offset: number;
  lastY: number;
  lastTime: number;
  velocity: number;
}

/** Pasado este tiempo quieto, el dedo ya no lleva inercia al soltar. */
const STALE_MS = 80;

/** En pantallas anchas la hoja es un panel lateral y no se arrastra. */
const isSidePanel = () => window.matchMedia('(min-width: 52rem)').matches;

const offsetOf = (element: Element) => new DOMMatrix(getComputedStyle(element).transform).m42;

/** Arrastre vertical con el dedo: sigue 1:1, resiste hacia arriba y se cierra si la inercia pasa de media hoja. */
export function useSheetDrag<T extends HTMLElement>(onClose: () => void) {
  const sheet = useRef<T>(null);
  const gesture = useRef<Gesture | null>(null);

  const settle = (element: HTMLElement, from: number, to: number) => {
    element.style.transform = '';
    const animation = element.animate(
      [{ transform: `translateY(${from}px)` }, { transform: `translateY(${to}px)` }],
      { duration: 380, easing: SPRING, fill: to === 0 ? 'none' : 'forwards' }
    );
    if (to === 0) return;
    animation.addEventListener('finish', () => {
      onClose();
      animation.cancel();
    });
  };

  const handlers = {
    onPointerDown: (event: PointerEvent) => {
      const element = sheet.current;
      const onButton = (event.target as Element).closest('button');
      if (!element || event.pointerType === 'mouse' || onButton || isSidePanel()) return;
      const origin = offsetOf(element);
      for (const animation of element.getAnimations()) animation.cancel();
      element.style.transform = `translateY(${origin}px)`;
      event.currentTarget.setPointerCapture(event.pointerId);
      gesture.current = {
        startY: event.clientY,
        origin,
        offset: origin,
        lastY: event.clientY,
        lastTime: event.timeStamp,
        velocity: 0,
      };
    },
    onPointerMove: (event: PointerEvent) => {
      const element = sheet.current;
      const current = gesture.current;
      if (!element || !current) return;
      const travel = current.origin + event.clientY - current.startY;
      current.offset = travel < 0 ? rubberband(travel, element.offsetHeight) : travel;
      const elapsed = event.timeStamp - current.lastTime;
      if (elapsed > 0) current.velocity = (event.clientY - current.lastY) / elapsed;
      current.lastY = event.clientY;
      current.lastTime = event.timeStamp;
      element.style.transform = `translateY(${current.offset}px)`;
    },
    onPointerUp: (event: PointerEvent) => {
      const element = sheet.current;
      const current = gesture.current;
      gesture.current = null;
      if (!element || !current) return;
      const isMoving = event.timeStamp - current.lastTime < STALE_MS;
      const landing = current.offset + (isMoving ? projectedTravel(current.velocity) : 0);
      const height = element.offsetHeight;
      settle(element, current.offset, landing > height / 2 ? height : 0);
    },
    onPointerCancel: () => {
      const element = sheet.current;
      const current = gesture.current;
      gesture.current = null;
      if (element && current) settle(element, current.offset, 0);
    },
  };

  return { sheet, handlers };
}
