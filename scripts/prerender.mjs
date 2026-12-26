// Rellena dist/index.html con el HTML de la página y escribe 404, robots.txt y sitemap.xml.
import { readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { renderSite } from '../dist-ssr/entry-server.js';

const DIST = 'dist';

const template = await readFile(path.join(DIST, 'index.html'), 'utf8');
const [linkTag, href] = template.match(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/) ?? [];
if (!linkTag) throw new Error('El build no enlaza ninguna hoja de estilos');
const css = await readFile(path.join(DIST, href), 'utf8');

/** Una clase de módulo sin regla es una hoja que se quedó fuera del build del navegador. */
function assertStyled(file, html) {
  const names = [...html.matchAll(/class="([^"]+)"/g)].flatMap(match => match[1].split(' '));
  const missing = [...new Set(names)].filter(name => !css.includes(`.${name}`));
  if (missing.length > 0) throw new Error(`${file} usa clases sin estilos: ${missing.join(', ')}`);
}

// El CSS va dentro del HTML: pesa pocos KB y así la primera pintura no espera otra petición.
const pages = await renderSite(template.replace(linkTag, () => `<style>${css}</style>`));
for (const [file, content] of Object.entries(pages)) {
  assertStyled(file, content);
  await writeFile(path.join(DIST, file), content);
}
await rm('dist-ssr', { recursive: true });
