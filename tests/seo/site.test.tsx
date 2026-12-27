// @vitest-environment node
import { restaurant } from '../../src/content/restaurant';
import { renderSite } from '../../src/entry-server';

const TEMPLATE =
  '<html><head><!--head--></head><body><div id="root"><!--app--></div><script type="module" src="/a.js"></script></body></html>';

const site = await renderSite(TEMPLATE);
const home = site['index.html']!;
const jsonLd = JSON.parse(
  /<script type="application\/ld\+json">(.*?)<\/script>/.exec(home)![1]!
) as Record<string, unknown> & { address: object; openingHoursSpecification: unknown[] };

test('el HTML trae la página antes de ejecutar JavaScript', () => {
  expect(home).toContain('Sancocho de Gallina');
  expect(home).toMatch(/<h1[^>]*><span>Falta<\/span> <span>usted<\/span>/);
  expect(home).toContain('Cocina irreverente');
  expect(home).not.toMatch(/<!--(head|app)-->/);
});

test('no hornea nada que dependa de la hora del build', () => {
  expect(home).not.toMatch(/Abierto hasta|abrimos a las/);
});

test('los datos estructurados describen el restaurante sin los datos de ejemplo', () => {
  expect(jsonLd).toMatchObject({ '@type': 'Restaurant', name: restaurant.name });
  expect(jsonLd.address).toEqual({
    '@type': 'PostalAddress',
    addressLocality: 'Neiva',
    addressRegion: 'Huila',
    addressCountry: 'CO',
  });
  expect(jsonLd).not.toHaveProperty('telephone');
  expect(jsonLd).not.toHaveProperty('email');
  expect(jsonLd.openingHoursSpecification).toHaveLength(7);
});

test('canonical, imagen social, robots y sitemap usan el dominio del sitio', () => {
  expect(home).toContain(`<link rel="canonical" href="${restaurant.url}/">`);
  expect(home).toContain(`content="${restaurant.url}/og.jpg"`);
  expect(site['robots.txt']).toContain(`${restaurant.url}/sitemap.xml`);
  expect(site['sitemap.xml']).toContain(`<loc>${restaurant.url}/</loc>`);
});

test('la página 404 no se indexa ni carga la aplicación', () => {
  expect(site['404.html']).toContain('noindex');
  expect(site['404.html']).not.toContain('type="module"');
});
