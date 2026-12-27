import { Link } from 'react-router-dom';
import { company } from '../data/content';
import MatterStop from '../matter/MatterStop';

/** Closing section: the pigment has become gold. */
const CallToAction = () => (
  <section className="on-dark bg-prussian text-white">
    <div className="wrap grid items-center py-20 wide:min-h-[100svh] wide:grid-cols-2 wide:py-24">
      <div className="above order-2 wide:order-1">
        <h2 className="display-l max-w-[8.5em]">{company.tagline}</h2>
        <p className="lead mt-6 max-w-[30rem] text-white/80">
          Tell us what you want to build, and we’ll work out the right AI solution with you.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link to="/contact" className="btn btn-gold">
            Start a project
          </Link>
          <a href={company.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-glass">
            Chat on WhatsApp
          </a>
        </div>
      </div>
      <figure className="order-1 mb-8 wide:order-2 wide:mb-0">
        <MatterStop
          as="div"
          shape="gold"
          group="close"
          fit="box"
          wide={{ x: 0, y: 0, size: 0.4 }}
          narrow={{ x: 0, y: 0, size: 0.42 }}
          className="matter-box"
        />
        <figcaption className="above mt-4 text-center text-sm text-white/60">
          A circle with a point: the alchemists’ sign for gold.
        </figcaption>
      </figure>
    </div>
  </section>
);

export default CallToAction;
