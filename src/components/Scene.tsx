import type { ReactNode } from 'react';

type Props = {
  /** File name in public/photos, saved at 960, 1600 and 2560 pixels wide. */
  photo: string;
  alt: string;
  credit: string;
  id?: string;
  /** Where the subject sits, so narrow screens keep it in view. */
  focus?: string;
  first?: boolean;
  children: ReactNode;
};

/** One photograph filling the whole screen, with a few words on top. */
const Scene = ({ photo, alt, credit, id, focus, first, children }: Props) => (
  <section id={id} data-tone="black" className={`tone scene ${first ? 'scene-first' : 'above'}`}>
    <div className="scene-photo">
      <img
        src={`/photos/${photo}-1600.webp`}
        srcSet={[960, 1600, 2560].map((width) => `/photos/${photo}-${width}.webp ${width}w`).join(', ')}
        sizes="max(100vw, 150vh)"
        alt={alt}
        loading={first ? 'eager' : 'lazy'}
        decoding="async"
        style={focus ? { objectPosition: focus } : undefined}
      />
    </div>
    <div className="wrap scene-text">{children}</div>
    <p className="scene-credit">{credit}</p>
  </section>
);

export default Scene;
