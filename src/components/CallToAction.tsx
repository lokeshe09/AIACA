import { Link } from 'react-router-dom';
import { company } from '../data/content';
import MatterStop from '../matter/MatterStop';

/** Closing section: the matter has become gold. */
const CallToAction = ({ group = 'close' }: { group?: string }) => (
  <MatterStop
    shape="gold"
    group={group}
    tone="dark"
    wide={{ x: 0.24, y: 0, size: 0.37 }}
    narrow={{ x: 0, y: 0.2, size: 0.38 }}
    className="closing"
  >
    <div data-words className="wrap above">
      <h2 className="display-xl max-w-[6.5em]">Bring us the raw idea.</h2>
      <p className="lead soft mt-6 max-w-[27rem] wide:mt-8">
        Tell us what you want to build. We’ll work out what it takes, and tell you honestly if it doesn’t need AI.
      </p>
      <div className="mt-8 flex flex-wrap gap-3 wide:mt-10">
        <Link to="/contact" className="btn btn-gold">
          Start a project
        </Link>
        <a href={company.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
          Chat on WhatsApp
        </a>
      </div>
    </div>
  </MatterStop>
);

export default CallToAction;
