import { photoSources } from '../photos/photos';
import type { PhotoName } from '../photos/photos';

interface PhotoProps {
  name: PhotoName;
  /** Vacío si es decorativa. */
  alt: string;
  /** Ancho que ocupará en pantalla, como el atributo `sizes`. */
  sizes: string;
  className?: string | undefined;
}

export function Photo({ name, alt, sizes, className }: PhotoProps) {
  const { width, height, avif, webp, fallback } = photoSources(name);
  return (
    <picture>
      <source type="image/avif" srcSet={avif} sizes={sizes} />
      <img
        className={className}
        src={fallback}
        srcSet={webp}
        sizes={sizes}
        width={width}
        height={height}
        alt={alt}
        loading="lazy"
        decoding="async"
      />
    </picture>
  );
}
