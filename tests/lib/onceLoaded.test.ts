import { onceLoaded } from '../../src/lib/onceLoaded';

const readyState = (state: DocumentReadyState) =>
  vi.spyOn(document, 'readyState', 'get').mockReturnValue(state);

afterEach(() => {
  vi.restoreAllMocks();
});

describe('onceLoaded', () => {
  it('con la página cargada no espera', () => {
    readyState('complete');
    const run = vi.fn();
    onceLoaded(run, new AbortController().signal);
    expect(run).toHaveBeenCalledOnce();
  });

  it('con la página a medias espera a que cargue, y corre una sola vez', () => {
    readyState('interactive');
    const run = vi.fn();
    onceLoaded(run, new AbortController().signal);
    expect(run).not.toHaveBeenCalled();
    window.dispatchEvent(new Event('load'));
    window.dispatchEvent(new Event('load'));
    expect(run).toHaveBeenCalledOnce();
  });

  it('si se abandona antes, no corre', () => {
    readyState('interactive');
    const run = vi.fn();
    const gone = new AbortController();
    onceLoaded(run, gone.signal);
    gone.abort();
    window.dispatchEvent(new Event('load'));
    expect(run).not.toHaveBeenCalled();
  });
});
