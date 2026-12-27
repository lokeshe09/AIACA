import { useEffect, useRef } from 'react';

/** Resolves once text is on the screen, or soon after if the browser won't say. */
const firstPaint = () =>
  new Promise<void>((resolve) => {
    const done = () => window.setTimeout(resolve, 0);
    if (performance.getEntriesByName('first-contentful-paint').length) {
      done();
      return;
    }
    window.setTimeout(resolve, 1500);
    try {
      new PerformanceObserver((list, observer) => {
        if (!list.getEntriesByName('first-contentful-paint').length) return;
        observer.disconnect();
        done();
      }).observe({ type: 'paint', buffered: true });
    } catch {
      requestAnimationFrame(done);
    }
  });

/** The single canvas every page shares. It sits above section backgrounds and below text. */
const MatterCanvas = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let stop: (() => void) | null = null;
    let cancelled = false;
    const fallback = () => document.documentElement.classList.add('no-matter');

    // Text and buttons are painted first; the graphics start right after.
    Promise.all([import('./engine'), firstPaint()])
      .then(([{ startEngine }]) => {
        if (cancelled || !ref.current) return;
        stop = startEngine(ref.current, fallback);
        if (!stop) fallback();
      })
      .catch(fallback);

    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return <canvas ref={ref} className="matter" aria-hidden="true" />;
};

export default MatterCanvas;
