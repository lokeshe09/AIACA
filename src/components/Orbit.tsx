import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { company } from '../data/content';
import { startRobot } from '../lib/robot';

/** The opening: a robot wakes, watches the visitor, and lets them in through its visor. */
const Orbit = () => {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const [state, setState] = useState<'waiting' | 'live' | 'plain'>('waiting');

  useEffect(() => {
    if (!section.current || !canvas.current || !photo.current) return;
    return startRobot({
      section: section.current,
      canvas: canvas.current,
      photo: photo.current,
      onReady: () => setState('live'),
      onFail: () => setState('plain'),
    });
  }, []);

  return (
    <section ref={section} data-tone="black" className={`tone above orbit is-${state}`}>
      <div className="orbit-stage">
        <img
          ref={photo}
          className="orbit-robot"
          srcSet="/photos/robot-1200.webp 1200w, /photos/robot-2200.webp 2200w"
          sizes="(min-aspect-ratio: 4/3) min(162vh, 72vw), 165vw"
          src="/photos/robot-2200.webp"
          alt="A humanoid robot with a gold helmet looking out of the dark"
        />
        <canvas ref={canvas} className="orbit-canvas" aria-hidden="true" />
        <div className="orbit-title">
          <div className="wrap">
            <h1 className="orbit-tagline">
              {company.tagline.map((line) => (
                <span key={line}>{line} </span>
              ))}
            </h1>
            <p className="lead soft">Artificial intelligence, designed, trained and run in Hyderabad.</p>
            <div className="orbit-actions">
              <Link to="/contact" className="btn btn-gold">
                Start a project
              </Link>
              <Link to="/services" className="btn btn-outline">
                See what we do
              </Link>
            </div>
          </div>
        </div>
        <p className="orbit-statement display-xl">If it thinks, sees, speaks, predicts or moves by itself, we build it.</p>
        <p className="scene-credit">Robonaut 2 and India at night. Photos: NASA</p>
      </div>
    </section>
  );
};

export default Orbit;
