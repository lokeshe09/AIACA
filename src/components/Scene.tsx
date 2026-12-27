import type { ReactNode } from 'react';
import Photo from './Photo';

type Props = {
  /** File name in public/photos, without the width. */
  photo: string;
  alt: string;
  credit: string;
  /** Where the subject sits, so narrow screens keep it in view. */
  focus?: string;
  /** Scrolling flies into the photograph instead of moving past it. */
  fly?: boolean;
  /** Drawn over the photograph. */
  overlay?: ReactNode;
  children: ReactNode;
};

/** One photograph filling the whole screen, with a few words on top. */
const Scene = ({ photo, alt, credit, focus, fly, overlay, children }: Props) => {
  const stage = (
    <>
      <div className="scene-photo">
        <Photo name={photo} alt={alt} focus={focus} sizes="max(100vw, 150vh)" />
        {overlay}
      </div>
      <div className="wrap scene-text">{children}</div>
      <p className="scene-credit">{credit}</p>
    </>
  );
  return fly ? (
    <section data-tone="black" className="tone above fly">
      <div className="scene-stage">{stage}</div>
    </section>
  ) : (
    <section data-tone="black" className="tone above scene">
      {stage}
    </section>
  );
};

export default Scene;
