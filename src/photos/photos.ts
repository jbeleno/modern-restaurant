import index from './index.json';

export type PhotoName = keyof typeof index;

const files = import.meta.glob<string>('./generated/*.{avif,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const url = (name: PhotoName, width: number, format: 'avif' | 'webp') =>
  files[`./generated/${name}-${width}.${format}`] ?? '';

/** Medidas de la foto y sus ficheros, por formato y ancho. */
export function photoSources(name: PhotoName) {
  const { width, height, widths } = index[name];
  const srcSet = (format: 'avif' | 'webp') =>
    widths.map(w => `${url(name, w, format)} ${w}w`).join(', ');
  return {
    width,
    height,
    avif: srcSet('avif'),
    webp: srcSet('webp'),
    fallback: url(name, widths.at(-1) ?? width, 'webp'),
  };
}
