/** Runs `start` once the visitor can see the page. Returns a function that calls it off. */
export const afterPaint = (start: () => void) => {
  let done = false;
  let observer: PerformanceObserver | undefined;
  const finish = () => {
    done = true;
    observer?.disconnect();
    window.clearTimeout(timer);
  };
  const go = () => {
    if (done) return;
    finish();
    start();
  };
  // For browsers that do not report when they paint.
  const timer = window.setTimeout(go, 1500);
  if (window.PerformanceObserver?.supportedEntryTypes?.includes('paint')) {
    observer = new PerformanceObserver((list) => {
      if (list.getEntriesByName('first-contentful-paint').length) go();
    });
    observer.observe({ type: 'paint', buffered: true });
  }
  return finish;
};
