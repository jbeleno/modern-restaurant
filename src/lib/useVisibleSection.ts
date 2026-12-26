import { useEffect, useState } from 'react';

/** Franja del tercio superior, donde se está leyendo. */
const READING_LINE = '-33% 0px -66% 0px';

/** Id de la sección que entra en la franja que deja `rootMargin`, o `null`. */
export function useVisibleSection(
  ids: readonly string[],
  rootMargin: string = READING_LINE
): string | null {
  const [visible, setVisible] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        const entering = entries.find(entry => entry.isIntersecting);
        if (entering) setVisible(entering.target.id);
        else
          setVisible(current =>
            entries.some(({ target }) => target.id === current) ? null : current
          );
      },
      { rootMargin }
    );
    for (const id of ids) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => {
      observer.disconnect();
    };
  }, [ids, rootMargin]);

  return visible;
}
