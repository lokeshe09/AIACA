import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { company } from '../data/content';
import { afterPaint } from '../lib/afterPaint';
import { startGold } from '../lib/gold';

/** The opening: a sheet of gold in the dark, which scrolling draws up over the screen. */
const Orbit = () => {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const [gold, setGold] = useState(false);

  useEffect(() => {
    const [box, surface] = [section.current, canvas.current];
    if (!box || !surface) return;
    // Preparing the drawing is heavy work, so the words come first.
    let stop: (() => void) | undefined;
    const cancel = afterPaint(() => {
      stop = startGold({
        section: box,
        canvas: surface,
        onReady: () => setLive(true),
        onGold: setGold,
      });
    });
    return () => {
      cancel();
      stop?.();
    };
  }, []);

  return (
    <section ref={section} data-tone={gold ? 'gold' : 'clear'} className={`tone above orbit ${live ? 'is-live' : ''}`}>
      <div className="orbit-stage">
        <canvas ref={canvas} className="orbit-canvas" aria-hidden="true" />
        <div className="wrap orbit-front">
          <h1 className="orbit-tagline">
            {company.tagline.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </h1>
          <div className="orbit-foot">
            <p className="lead">Artificial intelligence, designed, trained and run in Hyderabad.</p>
            <Link to="/services" className="btn btn-gold">
              See what we do
            </Link>
          </div>
        </div>
        <p className="orbit-statement display-xl">If it thinks, sees, speaks, predicts or moves by itself, we build it.</p>
      </div>
    </section>
  );
};

export default Orbit;
