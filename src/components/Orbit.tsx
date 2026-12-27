import { Link } from 'react-router-dom';
import { company } from '../data/content';
import Photo from './Photo';

/** The opening: India turning below at night. Scrolling dives towards it. */
const Orbit = () => {
  const [first, second, third] = company.tagline;
  return (
    <section data-tone="black" className="tone above orbit">
      <div className="orbit-stage">
        <div className="orbit-dive">
          <div className="orbit-earth">
            <Photo
              name="earth"
              widths={[1280, 1920, 2880]}
              alt="India at night from orbit, its cities glowing under the curve of the Earth"
              sizes="max(110vw, 150vh)"
              eager
            />
          </div>
        </div>
        <div className="orbit-title">
          <h1 className="orbit-tagline">
            <span>{first} </span>
            <span>{second} </span>
            <span>{third}</span>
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
        <p className="orbit-statement display-xl">If it thinks, sees, speaks, predicts or moves by itself, we build it.</p>
        <p className="scene-credit">India at night. Photo: NASA</p>
      </div>
    </section>
  );
};

export default Orbit;
