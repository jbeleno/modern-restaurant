// Rellena dist/index.html con el HTML de la página y escribe 404, robots.txt y sitemap.xml.
import { readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { renderSite } from '../dist-ssr/entry-server.js';

const DIST = 'dist';

/** Mete la hoja de estilos en el HTML: pesa pocos KB y así la primera pintura no espera otra petición. */
async function inlineStyles(html) {
  const [tag, href] = html.match(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/) ?? [];
  if (!tag) throw new Error('El build no enlaza ninguna hoja de estilos');
  const css = await readFile(path.join(DIST, href), 'utf8');
  return html.replace(tag, () => `<style>${css}</style>`);
}

const template = await inlineStyles(await readFile(path.join(DIST, 'index.html'), 'utf8'));
for (const [file, content] of Object.entries(await renderSite(template))) {
  await writeFile(path.join(DIST, file), content);
}
await rm('dist-ssr', { recursive: true });
