import CallToAction from '../components/CallToAction';
import Split from '../components/Split';
import { mission, vision } from '../data/content';
import Rise from '../components/Rise';
import { usePageMeta } from '../lib/usePageMeta';

const About = () => {
  usePageMeta(
    'About | AICRAFTALCHEMY',
    'AICRAFTALCHEMY is an AI company in Hyderabad, India. Where the name comes from, what we’re here to do and where we’re going.',
  );

  return (
    <>
      <Split
        tone="black"
        media={<img src="/photos/atrium.webp" width={960} height={640} decoding="async" alt="Light falling through a tall glass and steel roof" />}
      >
        <h1 className="display-xl"><Rise>Made in Hyderabad, built for everywhere.</Rise></h1>
      </Split>

      <section data-tone="black" className="tone above page-full">
        <div className="wrap grid gap-10 wide:grid-cols-[1fr_1.35fr] wide:gap-20">
          <h2 className="alchemy display-xl">
            <span>Why alchemy?</span>
          </h2>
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
          </div>
        </div>
      </section>

      <section data-tone="paper" className="tone above page-full">
        <div className="wrap">
          <p className="read display-l max-w-[19em]">
            <span>{mission}</span>
          </p>
        </div>
      </section>

      <section data-tone="light" className="tone above page-full">
        <div className="wrap grid gap-6 wide:grid-cols-[1fr_2.4fr] wide:gap-10">
          <h2 className="title">Where we’re going</h2>
          <p className="read display-l max-w-[18em]">
            <span>{vision}</span>
          </p>
        </div>
      </section>

      <CallToAction />
    </>
  );
};

export default About;
