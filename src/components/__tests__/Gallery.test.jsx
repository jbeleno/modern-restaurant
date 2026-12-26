import { fireEvent, render, screen } from '@testing-library/react';
import Gallery from '../Gallery';
import { galleryItems } from '../../data/galleryData';

describe('Gallery', () => {
  test('opens a photo in the lightbox and closes it with Escape', () => {
    render(<Gallery />);
    const [first] = galleryItems;

    fireEvent.click(screen.getByAltText(first.alt));
    expect(document.querySelectorAll(`img[src="${first.largeSrc}"]`)).toHaveLength(2);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.querySelectorAll(`img[src="${first.largeSrc}"]`)).toHaveLength(1);
  });
});
