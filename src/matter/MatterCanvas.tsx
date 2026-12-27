import { useEffect, useRef } from 'react';

/** The single canvas every page shares. It sits above section backgrounds and below text. */
const MatterCanvas = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let stop: (() => void) | null = null;
    let cancelled = false;
    const fallback = () => document.documentElement.classList.add('no-matter');

    // Loaded after the first paint, so text and buttons are ready first.
    import('./engine')
      .then(({ startEngine }) => {
        if (cancelled || !ref.current) return;
        stop = startEngine(ref.current);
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
