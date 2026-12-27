import { Link } from 'react-router-dom';
import MatterStop from '../matter/MatterStop';
import { usePageMeta } from '../lib/usePageMeta';

const NotFound = () => {
  usePageMeta('Page not found | AICRAFTALCHEMY', 'This page does not exist.');

  return (
    <MatterStop
      shape="swirl"
      group="missing"
      wide={{ x: 0.235, y: 0, size: 0.36 }}
      narrow={{ x: 0, y: -0.22, size: 0.44 }}
      className="hero"
    >
      <div className="wrap hero-text">
        <h1 className="display-xl max-w-[7em]">There’s no page here.</h1>
        <p className="lead mt-6 max-w-[27rem] text-slate">The address may be mistyped, or the page may have moved.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="btn btn-ink">
            Go to the home page
          </Link>
          <Link to="/projects" className="btn btn-line">
            See our projects
          </Link>
        </div>
      </div>
    </MatterStop>
  );
};

export default NotFound;
