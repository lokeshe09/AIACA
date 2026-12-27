import { Link } from 'react-router-dom';
import Photo from './Photo';
import Rise from './Rise';
import { company } from '../data/content';

type Props = { title?: string; text?: string; service?: string };

/** Closing section of every page. */
const CallToAction = ({
  title = 'Bring us the raw idea.',
  text = 'Tell us what you want to build. We’ll work out what it takes, and tell you honestly if it doesn’t need AI.',
  service,
}: Props) => (
  <section data-tone="black" className="tone above closing finale">
    <div className="orbit-earth">
      <Photo name="earth" widths={[1280, 1920, 2880]} alt="" sizes="max(110vw, 150vh)" />
    </div>
    <div className="wrap">
      <h2 className="display-xl"><Rise>{title}</Rise></h2>
      <p className="lead soft mx-auto mt-5 max-w-[34rem]">{text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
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
