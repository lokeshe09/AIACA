import { Link } from 'react-router-dom';
import MatterStop from '../matter/MatterStop';
import { usePageMeta } from '../lib/usePageMeta';

const NotFound = () => {
  usePageMeta('Page not found | AICRAFTALCHEMY', 'This page does not exist.');

  return (
    <MatterStop
      shape="iris"
      group="missing"
      tone="light"
      wide={{ x: 0.255, y: 0, size: 0.38 }}
      narrow={{ x: 0, y: -0.24, size: 0.42 }}
      className="hero"
    >
      <div data-words className="wrap hero-text">
        <h1 className="display-xl max-w-[6em]">We’ve looked everywhere.</h1>
        <p className="lead soft mt-6 max-w-[25rem]">
          There’s no page at this address. It may have moved, or the link may have a typo.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="btn btn-solid">
            Go to the home page
          </Link>
          <Link to="/contact" className="btn btn-outline">
            Tell us what’s missing
          </Link>
        </div>
      </div>
    </MatterStop>
  );
};

export default NotFound;
