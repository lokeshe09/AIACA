import type { ReactNode } from 'react';
import Photo from './Photo';

type Props = {
  /** File name in public/photos, without the width. */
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
      <Photo name={photo} alt={alt} focus={focus} sizes="max(100vw, 150vh)" eager={first} />
    </div>
    <div className="wrap scene-text">{children}</div>
    <p className="scene-credit">{credit}</p>
  </section>
);

export default Scene;
