import { Link } from 'react-router-dom';
import { company } from '../data/content';

type Props = { title?: string; text?: string; service?: string };

/** Closing section of every page. */
const CallToAction = ({
  title = 'Bring us the raw idea.',
  text = 'Tell us what you want to build. We’ll work out what it takes, and tell you honestly if it doesn’t need AI.',
  service,
}: Props) => (
  <section data-tone="black" className="tone above closing">
    <div className="wrap">
      <h2 className="display-xl max-w-[8em]">{title}</h2>
      <p className="lead soft mt-6 max-w-[32rem] wide:mt-8">{text}</p>
      <div className="mt-8 flex flex-wrap gap-3 wide:mt-10">
        <Link to={service ? `/contact?service=${service}` : '/contact'} className="btn btn-gold">
          Start a project
        </Link>
        <a href={company.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
          Chat on WhatsApp
        </a>
      </div>
    </div>
  </section>
);

export default CallToAction;
