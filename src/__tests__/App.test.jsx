import { existsSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import App from '../App';
import { galleryItems } from '../data/galleryData';
import { menuItems } from '../data/menuData';

describe('App', () => {
  test('renders every section', async () => {
    const { container } = render(<App />);
    await screen.findByText('Momentos con nosotros');

    for (const id of ['intro', 'about', 'menu', 'gallery', 'footer']) {
      expect(container.querySelector(`#${id}`)).toBeInTheDocument();
    }
  });

  test('every photo in the content files exists in public', () => {
    const paths = [
      ...galleryItems.flatMap(item => [item.src, item.largeSrc]),
      ...menuItems.map(item => item.image),
    ];
    expect(paths.filter(path => !existsSync(`public${path}`))).toEqual([]);
  });
});
