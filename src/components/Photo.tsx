import { useState } from 'react';

const WIDTHS = [1280, 1920, 2560];

type Props = {
  /** File name in public/photos, saved at each of the widths. */
  name: string;
  widths?: number[];
  alt: string;
  /** Where the subject sits, so narrow screens keep it in view. */
  focus?: string;
  sizes: string;
  eager?: boolean;
};

/** A large photograph that fades in once all of it has arrived. */
const Photo = ({ name, widths = WIDTHS, alt, focus, sizes, eager }: Props) => {
  const [ready, setReady] = useState(false);
  return (
    <img
      ref={(el) => {
        if (el?.complete && el.naturalWidth && !ready) setReady(true);
      }}
      onLoad={() => setReady(true)}
      sizes={sizes}
      srcSet={widths.map((width) => `/photos/${name}-${width}.webp ${width}w`).join(', ')}
      src={`/photos/${name}-1920.webp`}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={`photo ${ready ? 'is-ready' : ''}`}
      style={focus ? { objectPosition: focus } : undefined}
    />
  );
};

export default Photo;
