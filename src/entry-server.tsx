import londrina from '@fontsource/londrina-solid/files/londrina-solid-latin-900-normal.woff2?url';
import zilla from '@fontsource/zilla-slab/files/zilla-slab-latin-400-normal.woff2?url';
import { StrictMode } from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import { App } from './App';
import { menu } from './content/menu';
import { restaurant } from './content/restaurant';
import { assertContent } from './content/schema';
import { NotFound } from './features/cover/NotFound';
import { robotsTxt, sitemapXml } from './seo/crawlers';
import { OG_IMAGE, headTags } from './seo/head';
import { restaurantJsonLd } from './seo/restaurantJsonLd';
import type { ReactNode } from 'react';

async function toHtml(node: ReactNode): Promise<string> {
  const { prelude } = await prerenderToNodeStream(<StrictMode>{node}</StrictMode>);
  let html = '';
  for await (const chunk of prelude) html += String(chunk);
  return html;
}

/** Ficheros que el build escribe en `dist/`, con los huecos de index.html ya rellenos. */
export async function renderSite(template: string): Promise<Record<string, string>> {
  assertContent(restaurant, menu);

  const fill = (head: string, body: string) =>
    template.replace('<!--head-->', () => head).replace('<!--app-->', () => body);

  const head = headTags({
    restaurant,
    fonts: [londrina, zilla],
    jsonLd: restaurantJsonLd(restaurant, menu, [restaurant.url + OG_IMAGE.path]),
  });

  return {
    'index.html': fill(head, await toHtml(<App />)),
    '404.html': fill(
      `<title>No encontrado | ${restaurant.name}</title>\n    <meta name="robots" content="noindex">`,
      await toHtml(<NotFound />)
    ).replace(/<script type="module".*?<\/script>/, ''),
    'robots.txt': robotsTxt(restaurant.url),
    'sitemap.xml': sitemapXml(restaurant.url, ['/']),
  };
}
