import { useSyncExternalStore } from 'react';

import { REDUCED_MOTION } from './media';

function subscribe(onChange: () => void) {
  const media = matchMedia(REDUCED_MOTION);
  media.addEventListener('change', onChange);
  return () => {
    media.removeEventListener('change', onChange);
  };
}

export const usePrefersReducedMotion = () =>
  useSyncExternalStore(
    subscribe,
    () => matchMedia(REDUCED_MOTION).matches,
    () => false
  );
