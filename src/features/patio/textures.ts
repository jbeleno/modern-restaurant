import patioLarge from './images/patio-2400.avif';
import patio from './images/patio-1350.avif';
import patioMap from './images/patio-map.avif';
import faceLarge from './images/cara-960.avif';
import face from './images/cara-720.avif';
import faceMap from './images/cara-map.avif';
import faceDepth from './images/cara-depth.avif';
import inside from './images/salon.avif';
import globe from './images/farol-globo.avif';
import hex from './images/farol-hex.avif';
import bell from './images/farol-campana.avif';

/** Texturas grandes solo si la pantalla las va a enseñar. */
const needsLargeTextures = () => window.innerWidth * Math.min(window.devicePixelRatio, 2) > 1300;

/** En el orden de las unidades de textura que usa la escena. */
export const patioTextures = (): readonly string[] => [
  needsLargeTextures() ? patioLarge : patio,
  patioMap,
  needsLargeTextures() ? faceLarge : face,
  faceMap,
  faceDepth,
  inside,
  globe,
  hex,
  bell,
];
