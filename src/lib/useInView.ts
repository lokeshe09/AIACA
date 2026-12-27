import { useEffect, useRef } from 'react';

/** Calls back when the element enters or leaves the screen, without re-rendering. */
export const useInView = <T extends Element>(onChange: (visible: boolean) => void) => {
  const ref = useRef<T>(null);
  const callback = useRef(onChange);
  callback.current = onChange;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => callback.current(entry.isIntersecting), {
      rootMargin: '80px',
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return ref;
};
