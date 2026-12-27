import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MatterStop from '../matter/MatterStop';
import { company } from '../data/content';

/**
 * The tagline in three acts. An eye (your vision) comes apart into a reaction
 * (our innovation) and settles as the sign for gold (one solution).
 */
const acts = [
  {
    shape: 'iris',
    note: 'AICRAFTALCHEMY is an AI company in Hyderabad. We design, train and run artificial intelligence for businesses.',
  },
  {
    shape: 'swirl',
    note: 'Data, models, code and patience, stirred until something new comes out.',
  },
  {
    shape: 'gold',
    note: 'One team, and one system that works on Monday morning.',
  },
] as const;

const Opening = () => {
  const [act, setAct] = useState(0);
  const markers = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!markers.current) return;
    const stops = [...markers.current.children];
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setAct(stops.indexOf(entry.target))),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    stops.forEach((stop) => observer.observe(stop));
    return () => observer.disconnect();
  }, []);

  return (
    <section className="opening tone" data-tone={act === 0 ? 'light' : 'dark'} data-clear="" data-act={act}>
      <div className="opening-stage">
        <div className="wrap">
          <h1 className="display-hero">
            {company.tagline.map((line, i) => (
              <span key={line} className={`opening-line ${act === 0 || act === i ? 'is-lit' : ''}`}>
                {line}{' '}
              </span>
            ))}
          </h1>
          <div className="opening-notes">
            {acts.map(({ note }, i) => (
              <p key={note} className={`lead soft ${act === i ? 'is-lit' : ''}`}>
                {note}
              </p>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/contact" className="btn btn-solid">
              Start a project
            </Link>
            <a href="#what-we-build" className="btn btn-outline">
              See what we build
            </a>
          </div>
        </div>
      </div>
      <div ref={markers} className="opening-acts" aria-hidden="true">
        {acts.map(({ shape }) => (
          <MatterStop
            key={shape}
            as="div"
            shape={shape}
            group="home"
            wide={{ x: 0.265, y: -0.015, size: shape === 'iris' ? 0.4 : shape === 'gold' ? 0.38 : 0.37 }}
            narrow={{ x: 0, y: -0.27, size: 0.42 }}
          />
        ))}
      </div>
    </section>
  );
};

export default Opening;
