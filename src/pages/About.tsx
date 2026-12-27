import { Link } from 'react-router-dom';
import MatterStop from '../matter/MatterStop';
import CallToAction from '../components/CallToAction';
import FourColours from '../components/FourColours';
import { mission, vision } from '../data/content';
import { usePageMeta } from '../lib/usePageMeta';

const About = () => {
  usePageMeta(
    'About | AICRAFTALCHEMY',
    'AICRAFTALCHEMY is an AI company in Hyderabad, India. Where the name comes from, what we’re here to do and where we’re going.',
  );

  return (
    <>
      <MatterStop
        shape="charminar"
        group="about"
        tone="light"
        wide={{ x: 0.24, y: -0.03, size: 0.38 }}
        narrow={{ x: 0, y: -0.25, size: 0.38 }}
        className="hero"
      >
        <div data-words className="wrap hero-text">
          <h1 className="display-xl max-w-[6.6em]">Made in Hyderabad, built for everywhere.</h1>
          <p className="lead soft mt-6 max-w-[27rem] wide:mt-8">
            The Charminar has stood in the middle of our city since 1591. We like building things that last, too.
          </p>
        </div>
      </MatterStop>

      <section data-tone="light" className="tone above pb-24 pt-20 wide:pb-48 wide:pt-32">
        <div className="wrap grid gap-10 wide:grid-cols-[1fr_1.35fr] wide:gap-20">
          <h2 className="display-l">Why alchemy?</h2>
          <div className="lead max-w-[38rem] space-y-6">
            <p>
              For the best part of two thousand years, alchemists tried to turn ordinary metal into gold. They never
              managed it. What they left behind was better: the flasks, the furnaces, the careful notes and the habit of
              trying again. We call it chemistry now.
            </p>
            <p>
              Good AI is made the same way. You start with something ordinary, usually a pile of data nobody has looked at
              properly. You work on it with care. Most experiments fail. Then one doesn’t.
            </p>
            <p>
              So the name is what it says: AI, craft and alchemy. And the golden circle with a point at its centre, which
              turns up around this site, is the alchemists’ own sign for gold.
            </p>
          </div>
        </div>
      </section>

      <FourColours group="craft" />

      <section data-tone="dark" className="tone above py-28 wide:py-52">
        <div className="wrap">
          <p className="read read-light display-l max-w-[19em]">
            <span>{mission}</span>
          </p>
        </div>
      </section>

      <section data-tone="gold" className="tone above py-24 wide:py-44">
        <div className="wrap grid gap-6 wide:grid-cols-[1fr_2.4fr] wide:gap-10">
          <h2 className="title">Where we’re going</h2>
          <div>
            <p className="display-m max-w-[24em]">{vision}</p>
            <p className="mt-8 wide:mt-12">
              <Link to="/contact" className="btn btn-solid">
                Come along
              </Link>
            </p>
          </div>
        </div>
      </section>

      <CallToAction group="craft" />
    </>
  );
};

export default About;
