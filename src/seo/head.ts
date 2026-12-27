import type { Restaurant } from '../content/restaurant';

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const escapeHtml = (text: string): string =>
  text.replace(/[&<>"]/g, char => ENTITIES[char] ?? char);

/** `</script>` dentro de un texto cerraría la etiqueta antes de tiempo. */
const jsonLdScript = (data: unknown): string =>
  `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`;

interface HeadOptions {
  restaurant: Restaurant;
  fonts: readonly string[];
  jsonLd: unknown;
}

export const OG_IMAGE = {
  path: '/og.jpg',
  width: 1200,
  height: 630,
  alt: 'El patio de Burdo de noche: la escultura con el dedo en los labios y el letrero «Falta usted»',
};

export function headTags({ restaurant, fonts, jsonLd }: HeadOptions): string {
  const title = `${restaurant.name}: ${restaurant.tagline.toLowerCase()}`;
  const url = `${restaurant.url}/`;
  const meta = (attribute: 'name' | 'property', key: string, content: string) =>
    `<meta ${attribute}="${key}" content="${escapeHtml(content)}">`;

  return [
    `<title>${escapeHtml(title)}</title>`,
    meta('name', 'description', restaurant.description),
    `<link rel="canonical" href="${url}">`,
    ...fonts.map(
      href => `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin>`
    ),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:locale', 'es_CO'),
    meta('property', 'og:site_name', restaurant.name),
    meta('property', 'og:title', title),
    meta('property', 'og:description', restaurant.description),
    meta('property', 'og:url', url),
    meta('property', 'og:image', restaurant.url + OG_IMAGE.path),
    meta('property', 'og:image:width', String(OG_IMAGE.width)),
    meta('property', 'og:image:height', String(OG_IMAGE.height)),
    meta('property', 'og:image:alt', OG_IMAGE.alt),
    meta('name', 'twitter:card', 'summary_large_image'),
    jsonLdScript(jsonLd),
  ].join('\n    ');
}
