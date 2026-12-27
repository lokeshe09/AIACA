/**
 * While <html> has the class "first-look", the browser only works out the parts
 * of the page that are on screen, so a new visitor sees it sooner.
 */
const FIRST = 'first-look';
const whenIdle = (run: () => void) =>
  window.requestIdleCallback ? window.requestIdleCallback(run, { timeout: 600 }) : window.setTimeout(run, 60);

/** Finishes the whole page at once, for when exact positions are needed. */
export const finishPage = () => document.documentElement.classList.remove(FIRST);

/** Finishes the page one section at a time, so it keeps answering taps meanwhile. */
export const finishPageGently = () => {
  const parts = [...document.querySelectorAll<HTMLElement>('main > :nth-child(n + 2), footer')];
  let next = 0;
  const step = () => {
    if (next < parts.length && document.documentElement.classList.contains(FIRST)) {
      parts[next++].style.contentVisibility = 'visible';
      whenIdle(step);
      return;
    }
    finishPage();
    parts.forEach((part) => part.style.removeProperty('content-visibility'));
  };
  whenIdle(step);
};
