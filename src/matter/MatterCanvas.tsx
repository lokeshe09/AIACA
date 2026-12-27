import { useEffect, useRef } from 'react';

/** The single canvas every page shares. It sits above section backgrounds and below text. */
const MatterCanvas = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let stop: (() => void) | null = null;
    let cancelled = false;
    const fallback = () => document.documentElement.classList.add('no-matter');

    // Text and buttons are painted first; the graphics start right after.
    const painted = new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
    Promise.all([import('./engine'), painted])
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
