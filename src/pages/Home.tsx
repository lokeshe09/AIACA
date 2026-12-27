import { Link } from 'react-router-dom';
import CallToAction from '../components/CallToAction';
import Chapters from '../components/Chapters';
import FourColours from '../components/FourColours';
import Lab from '../components/Lab';
import Opening from '../components/Opening';
import { usePageMeta } from '../lib/usePageMeta';

const Home = () => {
  usePageMeta(
    'AICRAFTALCHEMY | Your vision, our innovation, one solution',
    'AICRAFTALCHEMY is an AI company in Hyderabad, India. We design, train and run machine learning, conversational AI, computer vision and AI agents for businesses.',
  );

  return (
    <>
      <Opening />

      <section data-tone="light" className="tone above py-28 wide:py-52">
        <div className="wrap">
          <p className="read display-l max-w-[17em]">
            <span>
              We build AI from end to end: the data, the model, the software around it, and the servers it runs on.
            </span>
          </p>
          <p className="lead soft mt-8 wide:mt-12">
            Here’s what that covers. For the full parts list, see{' '}
            <Link to="/technology" className="link font-semibold text-ink">
              our technology
            </Link>
            .
          </p>
        </div>
      </section>

      <Chapters />
      <Lab />
      <FourColours />
      <CallToAction group="home" />
    </>
  );
};

export default Home;
