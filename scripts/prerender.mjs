// Rellena dist/index.html con el HTML de la página y escribe 404, robots.txt y sitemap.xml.
import { readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { renderSite } from '../dist-ssr/entry-server.js';

const DIST = 'dist';

const template = await readFile(path.join(DIST, 'index.html'), 'utf8');
const [linkTag, href] = template.match(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/) ?? [];
if (!linkTag) throw new Error('El build no enlaza ninguna hoja de estilos');
await rm(path.join(DIST, href));

// La hoja sale del build de servidor, que es el único que conoce también la 404.
const SERVER_ASSETS = 'dist-ssr/static';
const sheets = (await readdir(SERVER_ASSETS)).filter(file => file.endsWith('.css'));
if (sheets.length !== 1) throw new Error(`Se esperaba una hoja de estilos y hay ${sheets.length}`);
const css = await readFile(path.join(SERVER_ASSETS, sheets[0]), 'utf8');

/** Una clase de módulo sin regla es una hoja que se quedó fuera del build. */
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
