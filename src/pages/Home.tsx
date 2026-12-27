import { Link } from 'react-router-dom';
import AgentRun from '../components/AgentRun';
import CallToAction from '../components/CallToAction';
import Detection from '../components/Detection';
import Greetings from '../components/Greetings';
import Orbit from '../components/Orbit';
import Roll from '../components/Roll';
import Split from '../components/Split';
import { studentHelp } from '../data/content';
import { usePageMeta } from '../lib/usePageMeta';

const More = ({ to, children }: { to: string; children: string }) => (
  <p className="mt-6 wide:mt-8">
    <Link to={to} className="link font-semibold">
      {children}
    </Link>
  </p>
);

const Home = () => {
  usePageMeta(
    'AICRAFTALCHEMY | Your vision, our innovation, one solution',
    'AICRAFTALCHEMY is an AI company in Hyderabad, India. AI agents, generative AI, language, vision, machine learning, robotics, infrastructure and security, and project and research guidance for students.',
  );

  return (
    <>
      <Orbit />

      <Roll />

      <AgentRun />

      <Split tone="black" flip media={<Detection />}>
        <h2 className="display-l">Software that can see.</h2>
        <p className="lead soft mt-6 max-w-[30rem]">
          It reads paperwork, counts stock, inspects products and spots the one that’s different, from a photo or a live
          camera.
        </p>
        <More to="/services#computer-vision">Computer vision</More>
      </Split>

      <section data-tone="light" className="tone above page-full">
        <div className="wrap">
          <Greetings />
          <div className="mt-10 grid gap-6 wide:mt-14 wide:grid-cols-2 wide:gap-16">
            <h2 className="display-m max-w-[14em]">Assistants that speak your customer’s language.</h2>
            <div>
              <p className="lead soft max-w-[32rem]">
                On the phone, on WhatsApp or on your website. They listen, understand and answer in the language the customer
                used.
              </p>
              <More to="/services#conversational-ai">Language and voice</More>
            </div>
          </div>
        </div>
      </section>

      <section data-tone="paper" className="tone above page-full">
        <div className="wrap grid gap-12 wide:grid-cols-[1.25fr_1fr] wide:items-end wide:gap-20">
          <div>
            <h2 className="display-xl max-w-[8em]">Students, bring your hardest problem.</h2>
            <p className="lead soft mt-6 max-w-[30rem]">
              An engineer sits beside you until you can explain every line yourself.
            </p>
          </div>
          <div>
            <ul>
              {studentHelp.map((item) => (
                <li key={item.title} className="display-m py-1.5">
                  {item.title}
                </li>
              ))}
            </ul>
            <More to="/students">Students and research</More>
          </div>
        </div>
      </section>

      <CallToAction />
    </>
  );
};

export default Home;
