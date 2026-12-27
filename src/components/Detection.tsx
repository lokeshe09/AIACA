import { useState, type CSSProperties } from 'react';
import { useInView } from '../lib/useInView';

/** What is in the photograph, in percent of its width and height. */
const things = [
  { name: 'Laptop', box: [30.5, 43, 29, 45] },
  { name: 'Flowers', box: [2, 33, 14, 52] },
  { name: 'Plant', box: [22, 57, 10, 21] },
  { name: 'Glass', box: [57, 53, 7.5, 13] },
  { name: 'Cup', box: [75, 41, 7, 14.5] },
];

/** A photograph being read the way a vision model reads it. */
const Detection = () => {
  const [seen, setSeen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const box = useInView<HTMLElement>((visible) => visible && setSeen(true));

  return (
    <figure ref={box} className={`detect ${seen && loaded ? 'is-seen' : ''}`}>
      <div className="detect-frame">
        <img
          ref={(el) => {
            if (el?.complete && el.naturalWidth && !loaded) setLoaded(true);
          }}
          onLoad={() => setLoaded(true)}
          src="/photos/desk.webp"
          width={960}
          height={641}
          loading="lazy"
          decoding="async"
          alt="Someone working on a laptop at a wooden table by a window"
        />
        <span className="detect-beam" />
        {things.map(({ name, box: [left, top, width, height] }) => (
          <span
            key={name}
            className="detect-box"
            style={
              { left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`, '--wait': `${0.35 + (left / 100) * 1.9}s` } as CSSProperties
            }
          >
            <b>{name}</b>
          </span>
        ))}
      </div>
      <figcaption className="soft mt-3 text-[0.9rem]">An illustration of object detection.</figcaption>
    </figure>
  );
};

export default Detection;
