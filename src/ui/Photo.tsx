import index from '../photos/index.json';

export type PhotoName = keyof typeof index;

const files = import.meta.glob<string>('../photos/generated/*.{avif,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const srcSet = (name: PhotoName, format: 'avif' | 'webp'): string =>
  index[name].widths
    .map(width => `${files[`../photos/generated/${name}-${width}.${format}`] ?? ''} ${width}w`)
    .join(', ');

interface PhotoProps {
  name: PhotoName;
  /** Vacío si es decorativa. */
  alt: string;
  /** Ancho que ocupará en pantalla, como el atributo `sizes`. */
  sizes: string;
  className?: string | undefined;
  /** Para la foto que se ve al abrir la página. */
  priority?: boolean;
}

export function Photo({ name, alt, sizes, className, priority = false }: PhotoProps) {
  const { width, height, widths } = index[name];
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(name, 'avif')} sizes={sizes} />
      <img
        className={className}
        src={files[`../photos/generated/${name}-${widths.at(-1) ?? width}.webp`]}
        srcSet={srcSet(name, 'webp')}
        sizes={sizes}
        width={width}
        height={height}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
      />
    </picture>
  );
}
