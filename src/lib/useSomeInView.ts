import { useEffect, useState } from 'react';

/** Si se ve algún elemento de los que cumplen `selector`. `null` hasta la primera medida. */
export function useSomeInView(selector: string, rootMargin = '0px'): boolean | null {
  const [isSeen, setIsSeen] = useState<boolean | null>(null);
  useEffect(() => {
    const seen = new Set<Element>();
    const observer = new IntersectionObserver(
      entries => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) seen.add(target);
          else seen.delete(target);
        }
        setIsSeen(seen.size > 0);
      },
      { rootMargin }
    );
    for (const element of document.querySelectorAll(selector)) observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [selector, rootMargin]);
  return isSeen;
}
