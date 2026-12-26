import { render, waitFor } from '@testing-library/react';
import { usePreloader } from '../usePreloader';

const Harness = () => {
  usePreloader();
  return <div id="preloader" />;
};

describe('usePreloader', () => {
  afterEach(() => {
    document.documentElement.className = '';
    document.body.className = '';
  });

  test('finishes loading when it mounts after the load event', async () => {
    expect(document.readyState).toBe('complete');
    const { container } = render(<Harness />);

    await waitFor(() => expect(document.documentElement).toHaveClass('ss-loaded'));
    expect(document.documentElement).not.toHaveClass('ss-preload');

    const preloader = container.querySelector('#preloader');
    preloader.dispatchEvent(new Event('transitionend', { bubbles: true }));
    expect(document.body).toHaveClass('ss-show');
    expect(preloader.style.display).toBe('none');
  });
});
