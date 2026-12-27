import { Link } from 'react-router-dom';
import AgentRun from '../components/AgentRun';
import CityNetwork from '../components/CityNetwork';
import CallToAction from '../components/CallToAction';
import Detection from '../components/Detection';
import Greetings from '../components/Greetings';
import Orbit from '../components/Orbit';
import Scene from '../components/Scene';
import Split from '../components/Split';
import Reel from '../components/Reel';
import Rise from '../components/Rise';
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

      <AgentRun />

      <Scene
        photo="delhi"
        overlay={<CityNetwork />}
        focus="50% 50%"
        alt="The streets of Delhi lit up at night, seen from directly above"
        credit="Delhi at night. Photo: NASA/Don Pettit"
      >
        <h2 className="display-xl"><Rise>See the pattern in everything.</Rise></h2>
        <p className="lead soft mt-6 max-w-[28rem]">
          Forecast demand, catch what looks wrong and automate the decisions you make a hundred times a day, with models
          trained on your own data.
        </p>
        <More to="/services#machine-learning">Machine learning</More>
      </Scene>

      <Split
        media={
          <img src="/photos/hall.webp" width={960} height={640} loading="lazy" decoding="async" alt="A grand old library, its walls lined with books from floor to ceiling" />
        }
      >
        <h2 className="display-l"><Rise>It has read everything you’ve ever written.</Rise></h2>
        <p className="lead soft mt-6 max-w-[30rem]">
          Generative AI grounded in your own documents. It writes, answers, draws and codes in your voice, and shows where
          every answer came from.
        </p>
        <More to="/services#generative-ai">Generative AI</More>
      </Split>

      <Scene
        fly
        photo="sierra"
        focus="50% 60%"
        alt="A long aisle between two rows of supercomputer cabinets"
        credit="Sierra supercomputer. Photo: US Department of Energy"
      >
        <h2 className="display-xl"><Rise>Built to run at any size.</Rise></h2>
        <p className="lead soft mt-6 max-w-[27rem]">
          Training, deployment and monitoring on the right hardware, so your models stay quick when everyone arrives at
          once.
        </p>
        <More to="/services#ai-infrastructure">AI infrastructure</More>
      </Scene>

      <section data-tone="light" className="tone above page-full">
        <div className="wrap">
          <Greetings />
          <div className="mt-10 grid gap-6 wide:mt-14 wide:grid-cols-2 wide:gap-16">
            <h2 className="display-m max-w-[14em]"><Rise>Assistants that speak your customer’s language.</Rise></h2>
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

      <Split tone="black" flip media={<Detection />}>
        <h2 className="display-l"><Rise>Software that can see.</Rise></h2>
        <p className="lead soft mt-6 max-w-[30rem]">
          It reads paperwork, counts stock, inspects products and spots the one that’s different, from a photo or a live
          camera.
        </p>
        <More to="/services#computer-vision">Computer vision</More>
      </Split>

      <Reel />

      <Scene
        photo="discover"
        focus="42% 50%"
        alt="Supercomputer racks glowing blue in a dark room"
        credit="Discover supercomputer. Photo: NASA/Bill Hrybyk"
      >
        <h2 className="display-xl"><Rise>Private stays private.</Rise></h2>
        <p className="lead soft mt-6 max-w-[27rem]">
          We protect the model, the people whose data trained it, and everything that passes through.
        </p>
        <More to="/services#ai-security">AI security and trust</More>
      </Scene>

      <Split
        media={
          <img src="/photos/board.webp" width={960} height={641} loading="lazy" decoding="async" alt="Close view of the chips on a small circuit board" />
        }
      >
        <h2 className="display-l">
          <Rise>Intelligence on board.</Rise>
        </h2>
        <p className="lead soft mt-6 max-w-[30rem]">
          Robots, cameras, drones and sensors that make up their own minds on the spot, even when the connection drops.
        </p>
        <More to="/services#robotics">Robotics and edge AI</More>
      </Split>

      <Split
        tone="paper"
        flip
        media={
          <img src="/photos/papers.webp" width={960} height={641} loading="lazy" decoding="async" alt="Two people working through handwritten notes beside their laptops" />
        }
      >
        <h2 className="display-l"><Rise>Students, bring your hardest problem.</Rise></h2>
        <p className="lead soft mt-6 max-w-[30rem]">
          Final-year projects, research papers, assignments and AI training, with an engineer beside you until you can
          explain every line yourself.
        </p>
        <More to="/students">Students and research</More>
      </Split>

      <CallToAction />
    </>
  );
};

export default Home;
