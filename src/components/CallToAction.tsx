import { Link } from 'react-router-dom';
import { company } from '../data/content';

type Props = { title?: string; text?: string; service?: string };

/** Closing section of every page. */
const CallToAction = ({
  title = 'Bring us the raw idea.',
  text = 'Tell us what you want to build. We’ll work out what it takes, and tell you honestly if it doesn’t need AI.',
  service,
}: Props) => (
  <section data-tone="gold" className="tone above closing">
    <div className="wrap">
      <h2 className="closing-title">{title}</h2>
      <div className="closing-foot">
        <p className="lead max-w-[31rem]">{text}</p>
        <div className="flex flex-wrap gap-3">
          <Link to={service ? `/contact?service=${service}` : '/contact'} className="btn btn-solid">
            Start a project
          </Link>
          <a href={company.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </div>
  </section>
);

export default CallToAction;
