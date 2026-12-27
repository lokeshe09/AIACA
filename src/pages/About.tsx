import { Link } from 'react-router-dom';
import MatterStop from '../matter/MatterStop';
import CallToAction from '../components/CallToAction';
import { mission, strengths, vision } from '../data/content';
import { usePageMeta } from '../lib/usePageMeta';

const About = () => {
  usePageMeta(
    'About | AICRAFTALCHEMY',
    'AICRAFTALCHEMY is a technology company in Hyderabad, India, specialising in AI-driven solutions and creative digital experiences.',
  );

  return (
    <>
      <MatterStop
        shape="charminar"
        group="about"
        wide={{ x: 0.24, y: -0.03, size: 0.36 }}
        narrow={{ x: 0, y: -0.23, size: 0.4 }}
        className="hero"
      >
        <div className="wrap hero-text">
          <h1 className="display-xl max-w-[6.6em]">Made in Hyderabad, for businesses everywhere.</h1>
          <p className="lead mt-6 max-w-[29rem] text-slate wide:mt-8">
            We’re a technology company specialising in AI-driven solutions and creative digital experiences.
          </p>
          <div className="mt-8 hidden flex-wrap gap-3 wide:mt-10 wide:flex">
            <Link to="/contact" className="btn btn-ink">
              Work with us
            </Link>
            <Link to="/projects" className="btn btn-line">
              See our projects
            </Link>
          </div>
        </div>
      </MatterStop>

      <section className="above bg-white py-20 wide:py-40">
        <div className="wrap">
          <p className="read display-l max-w-[21em]">
            <span>{mission}</span>
          </p>
        </div>
      </section>

      <section className="above bg-orpiment py-20 wide:py-32">
        <div className="wrap grid gap-6 wide:grid-cols-[1fr_2fr] wide:gap-10">
          <h2 className="title">Our vision</h2>
          <p className="display-m max-w-[24em]">{vision}</p>
        </div>
      </section>

      <section className="above bg-white py-20 wide:py-36">
        <div className="wrap grid gap-10 wide:grid-cols-[1fr_2fr]">
          <h2 className="display-m">What you can expect from us</h2>
          <dl className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
            {strengths.map((strength) => (
              <div key={strength.title}>
                <dt className="title">{strength.title}</dt>
                <dd className="mt-2 max-w-[24rem] text-slate">{strength.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <CallToAction />
    </>
  );
};

export default About;
