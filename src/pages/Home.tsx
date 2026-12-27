import { Link } from 'react-router-dom';
import AgentRun from '../components/AgentRun';
import CallToAction from '../components/CallToAction';
import Chapter from '../components/Chapter';
import Lab from '../components/Lab';
import Opening from '../components/Opening';
import PeriodicTable from '../components/PeriodicTable';
import { usePageMeta } from '../lib/usePageMeta';

const Home = () => {
  usePageMeta(
    'AICRAFTALCHEMY | Your vision, our innovation, one solution',
    'AICRAFTALCHEMY is an AI company in Hyderabad, India. AI agents, generative AI, voice and language, computer vision, machine learning, robotics, infrastructure and AI security.',
  );

  return (
    <>
      <Opening />

      <section data-tone="light" className="tone above py-28 wide:py-48">
        <div className="wrap">
          <p className="read display-xl max-w-[12em]">
            <span>If it thinks, sees, speaks, predicts or moves by itself, we build it.</span>
          </p>
        </div>
      </section>

      <section id="what-we-build" aria-labelledby="what-we-build-heading">
        <h2 id="what-we-build-heading" className="sr-only">
          What we build
        </h2>
        <Chapter service="ai-agents" />
        <AgentRun />
        <Chapter service="generative-ai" />
        <Chapter service="conversational-ai" />
        <Chapter service="computer-vision" />
        <Chapter service="machine-learning" />
        <Lab />
        <Chapter service="robotics" />
        <Chapter service="ai-infrastructure" />
        <Chapter service="ai-security" />
      </section>

      <section data-tone="black" className="tone above pb-14 pt-24 wide:pb-10 wide:pt-36" aria-labelledby="table-heading">
        <div className="wrap wide:flex wide:items-end wide:justify-between wide:gap-16">
          <h2 id="table-heading" className="display-xl max-w-[8em]">
            Every element of AI. We work with all 118.
          </h2>
          <p className="lead soft mt-6 max-w-[25rem] wide:mb-2 wide:mt-0">
            Point at one to see what it’s for, or type a problem and watch which ones light up. See{' '}
            <Link to="/technology" className="link font-semibold text-white">
              what they make together
            </Link>
            .
          </p>
        </div>
        <PeriodicTable />
      </section>

      <CallToAction group="home" />
    </>
  );
};

export default Home;
