export const robotsTxt = (url: string): string => `User-agent: *
Allow: /

Sitemap: ${url}/sitemap.xml
`;

export const sitemapXml = (url: string, paths: readonly string[]): string =>
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => `  <url><loc>${url}${path}</loc></url>`).join('\n')}
</urlset>
`;
