import { useEffect } from 'react';

/** Sets the tab title and search description for a page. */
export const usePageMeta = (title: string, description: string) => {
  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);
};
