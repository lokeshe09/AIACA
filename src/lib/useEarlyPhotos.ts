import { useEffect } from 'react';

let settled: Promise<void> | undefined;

/** Resolves once the first page has loaded and settled. */
const whenSettled = () =>
  (settled ??= new Promise((resolve) => {
    const later = () => window.setTimeout(resolve, 1200);
    if (document.readyState === 'complete') later();
    else window.addEventListener('load', later, { once: true });
  }));

/** Fetches the photographs further down before anybody scrolls to them, unless the visitor is saving data. */
export const useEarlyPhotos = (page: string) => {
  useEffect(() => {
    let here = true;
    whenSettled().then(() => {
      const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
      if (!here || connection?.saveData) return;
      document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((image) => {
        image.loading = 'eager';
      });
    });
    return () => {
      here = false;
    };
  }, [page]);
};
