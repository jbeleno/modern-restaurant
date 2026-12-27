import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

const SLACK = 4;

/** Si una tira que se desliza está en su principio o en su final. */
export function useEnds(strip: RefObject<HTMLElement | null>) {
  const [ends, setEnds] = useState({ isAtStart: true, isAtFinish: false });
  useEffect(() => {
    const element = strip.current;
    if (!element) return;
    const measure = () => {
      const isAtStart = element.scrollLeft <= SLACK;
      const isAtFinish =
        element.scrollLeft + element.clientWidth >= element.scrollWidth - SLACK &&
        element.scrollWidth > element.clientWidth;
      setEnds(last =>
        last.isAtStart === isAtStart && last.isAtFinish === isAtFinish
          ? last
          : { isAtStart, isAtFinish }
      );
    };
    element.addEventListener('scroll', measure, { passive: true });
    return () => {
      element.removeEventListener('scroll', measure);
    };
  }, [strip]);
  return ends;
}
