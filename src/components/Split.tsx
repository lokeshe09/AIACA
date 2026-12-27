import type { ReactNode } from 'react';

type Props = {
  id?: string;
  tone?: 'light' | 'paper' | 'black';
  /** Puts the picture on the left on wide screens. */
  flip?: boolean;
  media: ReactNode;
  children: ReactNode;
};

/** Half words, half picture, filling the screen. */
const Split = ({ id, tone = 'light', flip, media, children }: Props) => (
  <section id={id} data-tone={tone} className={`tone above split ${flip ? 'split-flip' : ''}`}>
    <div className="split-text">{children}</div>
    <div className="split-media">{media}</div>
  </section>
);

export default Split;
