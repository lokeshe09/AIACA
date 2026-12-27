import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import type { ShapeId } from './shapes';
import { stage, type Place, type StopConfig } from './stage';
import { palettes } from './palettes';

export type Tone = 'light' | 'dark' | 'black' | 'gold' | 'red' | 'madder' | 'blue' | 'green';

type Props = {
  shape: ShapeId;
  group: string;
  fit?: 'view' | 'box';
  wide?: Place;
  narrow?: Place;
  focus?: number;
  also?: ShapeId[];
  /** Background of the section; the menu bar takes the same colours. */
  tone?: Tone;
  as?: 'section' | 'article' | 'div';
  id?: string;
  className?: string;
  label?: string;
  children?: ReactNode;
};

const FILL: Place = { x: 0, y: 0, size: 0.4 };

/** Marks a part of the page where the pigment takes a certain shape. */
const MatterStop = ({
  shape,
  group,
  fit = 'view',
  wide = FILL,
  narrow = wide,
  focus = -1,
  also,
  tone,
  as: Tag = 'section',
  id,
  className,
  label,
  children,
}: Props) => {
  const ref = useRef<HTMLElement | null>(null);
  const config: StopConfig = { shape, group, fit, wide, narrow, focus, also };
  const latest = useRef(config);
  latest.current = config;

  useLayoutEffect(() => {
    if (!ref.current) return;
    return stage.register(ref.current, latest.current);
  }, []);

  useEffect(() => {
    if (ref.current) stage.update(ref.current, latest.current);
  }, [shape, group, fit, focus]);

  // Marks the section while it fills the screen. Phones fade its text on this,
  // which is much lighter than following every step of the scroll.
  useEffect(() => {
    const el = ref.current;
    if (!el || !tone) return;
    const observer = new IntersectionObserver(
      ([entry]) => el.toggleAttribute('data-near', entry.intersectionRatio >= 0.57),
      { threshold: 0.57 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [tone]);

  return (
    <Tag
      ref={(el: HTMLElement | null) => {
        ref.current = el;
      }}
      id={id}
      aria-label={label}
      data-matter={fit}
      data-tone={tone}
      className={`${tone ? 'tone' : ''} ${className ?? ''}`}
      style={{ '--pigment': palettes[shape][0] } as CSSProperties}
    >
      {children}
    </Tag>
  );
};

export default MatterStop;
