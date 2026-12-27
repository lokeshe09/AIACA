import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { finishPage } from '../lib/firstLook';
import { useEarlyPhotos } from '../lib/useEarlyPhotos';

const STORE = 'scroll-positions';

const load = (): Record<string, number> => {
  try {
    return JSON.parse(sessionStorage.getItem(STORE) ?? '{}');
  } catch {
    return {};
  }
};

/** True when this visit started with a reload or the back button, not a fresh link. */
const isReturning = () => {
  const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  return entry?.type === 'reload' || entry?.type === 'back_forward';
};

/**
 * New pages open at the top (or at the linked section), and so does a link to
 * the page you are already on. Going back or reloading returns to where the
 * visitor was.
 */
const ScrollManager = () => {
  const { pathname, search, hash, key } = useLocation();
  const type = useNavigationType();
  useEarlyPhotos(pathname);
  const positions = useRef<Record<string, number> | null>(null);
  positions.current ??= load();
  // The first entry of every visit has the same key, so the path is part of the name.
  const place = `${pathname}${hash}:${key}`;
  const current = useRef(place);
  const firstLoad = useRef(true);
  const address = pathname + search + hash;
  const lastAddress = useRef(address);

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    const remember = () => {
      if (positions.current) positions.current[current.current] = window.scrollY;
    };
    const save = () => {
      remember();
      try {
        sessionStorage.setItem(STORE, JSON.stringify(positions.current));
      } catch {
        // Private browsing can refuse storage; the page still works.
      }
    };
    // Reading the position while scrolling would slow the page down, so it is
    // noted only when somebody is about to leave: a click, or back and forward.
    window.addEventListener('click', remember, { capture: true });
    window.addEventListener('popstate', remember, { capture: true });
    window.addEventListener('pagehide', save);
    return () => {
      window.removeEventListener('click', remember, { capture: true });
      window.removeEventListener('popstate', remember, { capture: true });
      window.removeEventListener('pagehide', save);
    };
  }, []);

  useLayoutEffect(() => {
    current.current = place;
  }, [place]);

  useLayoutEffect(() => {
    // The router also reports a link to the current page as a replacement. Only
    // when the address really changed (a new ?query) should nothing move.
    const updated = type === 'REPLACE' && !firstLoad.current && address !== lastAddress.current;
    lastAddress.current = address;
    if (updated) {
      if (positions.current) positions.current[place] = window.scrollY;
      return;
    }
    const saved = positions.current?.[place];
    const canRestore = type === 'POP' && (!firstLoad.current || isReturning());
    if (hash || canRestore || !firstLoad.current) finishPage();
    firstLoad.current = false;
    if (canRestore && saved !== undefined) {
      window.scrollTo({ top: saved, behavior: 'instant' });
      return;
    }
    const section = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (section) section.scrollIntoView({ behavior: 'instant', block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [place, address, hash, type]);

  return null;
};

export default ScrollManager;
