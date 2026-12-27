import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { addressOf, notFound, pageAt } from '../data/pages';

const set = (selector: string, name: string, value: string) =>
  document.head.querySelector(selector)?.setAttribute(name, value);

/** Keeps the tab title and search details right while visitors move between pages. */
export const usePageHead = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = pageAt(pathname);
    document.title = page.title;
    set('meta[name="description"]', 'content', page.description);
    set('meta[property="og:title"]', 'content', page.title);
    set('meta[property="og:description"]', 'content', page.description);
    if (page === notFound) return;
    set('meta[property="og:url"]', 'content', addressOf(page));
    set('link[rel="canonical"]', 'href', addressOf(page));
  }, [pathname]);
};
