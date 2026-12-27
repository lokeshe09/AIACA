import { Link } from 'react-router-dom';
import Rise from '../components/Rise';
import { usePageMeta } from '../lib/usePageMeta';

const NotFound = () => {
  usePageMeta('Page not found | AICRAFTALCHEMY', 'This page does not exist.');

  return (
    <section data-tone="light" className="tone above page-full">
      <div className="wrap">
        <h1 className="display-xl max-w-[8em]"><Rise>We’ve looked everywhere.</Rise></h1>
        <p className="lead soft mt-6 max-w-[27rem]">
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
    </section>
  );
};

export default NotFound;
