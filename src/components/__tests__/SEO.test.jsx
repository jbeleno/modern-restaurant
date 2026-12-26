import { render } from '@testing-library/react';
import SEO from '../SEO';
import { siteConfig } from '../../data/siteConfig';

const meta = selector => document.head.querySelector(selector)?.getAttribute('content');

describe('SEO', () => {
  test('writes the title and social meta tags', () => {
    render(<SEO />);
    const title = `${siteConfig.name} - ${siteConfig.tagline}`;

    expect(document.title).toBe(title);
    expect(meta('meta[name="description"]')).toBe(siteConfig.description);
    expect(meta('meta[property="og:title"]')).toBe(title);
    expect(meta('meta[property="og:image"]')).toBe('/assets/images/logo.png');
    expect(meta('meta[name="twitter:card"]')).toBe('summary_large_image');
  });

  test('publishes the restaurant JSON-LD', () => {
    render(<SEO />);
    const script = document.head.querySelector('script[type="application/ld+json"]');
    const schema = JSON.parse(script.textContent);

    expect(schema['@type']).toBe('Restaurant');
    expect(schema.name).toBe(siteConfig.name);
    expect(schema.address.addressLocality).toBe(siteConfig.address.city);
    expect(schema.openingHoursSpecification).toHaveLength(3);
  });
});
