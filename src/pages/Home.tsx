import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MatterStop from '../matter/MatterStop';
import ServiceTiles from '../components/ServiceTiles';
import ElementTable from '../components/ElementTable';
import CallToAction from '../components/CallToAction';
import { mission, projects } from '../data/content';
import { usePageMeta } from '../lib/usePageMeta';

const goTo = (id: string) => {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById(id)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
};

/** Five pigments at the edge of the screen: where you are, and a way to jump. */
const Rail = () => {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entered = entries.find((entry) => entry.isIntersecting)?.target.id;
        setActive((now) => entered ?? (entries.some((entry) => entry.target.id === now) ? null : now));
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    projects.forEach((project) => {
      const el = document.getElementById(project.slug);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <nav aria-label="Jump to a project" className="sticky top-[50svh] z-[3] hidden h-0 wide:block">
      <ul
        className={`absolute right-3 -translate-y-1/2 transition-[opacity,visibility] duration-300 ${
          active ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
      >
        {projects.map((project) => (
          <li key={project.slug}>
            <button
              type="button"
              onClick={() => goTo(project.slug)}
              aria-label={project.title}
              aria-current={active === project.slug ? 'true' : undefined}
              className="group grid h-10 w-10 place-items-center"
            >
              <span
                className={`block w-2.5 rounded-full transition-[height] duration-300 ${
                  active === project.slug ? 'h-8' : 'h-2.5 group-hover:h-4'
                }`}
                style={{ background: project.color }}
              />
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

const Home = () => {
  usePageMeta(
    'AICRAFTALCHEMY | We turn raw ideas into working AI',
    'AICRAFTALCHEMY builds machine learning, conversational AI, computer vision and custom software for businesses, from Hyderabad, India.',
  );
  const first = useRef(projects[0].slug);

  return (
    <>
      <MatterStop
        shape="swirl"
        group="home"
        wide={{ x: 0.24, y: -0.02, size: 0.345 }}
        narrow={{ x: 0, y: -0.32, size: 0.42 }}
        className="hero"
      >
        <div className="wrap hero-text">
          <h1 className="display-xl max-w-[6.4em]">We turn raw ideas into working AI.</h1>
          <p className="lead mt-6 max-w-[29rem] text-slate wide:mt-8">
            We’re an AI company in Hyderabad. We design, build and deploy machine learning, conversational AI and computer
            vision for businesses.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 wide:mt-10">
            <Link to="/contact" className="btn btn-ink">
              Start a project
            </Link>
            <button type="button" onClick={() => goTo(first.current)} className="btn btn-line">
              See what we’ve built
            </button>
          </div>
        </div>
      </MatterStop>

      <section aria-labelledby="projects-heading">
        <h2 id="projects-heading" className="sr-only">
          Projects
        </h2>
        <Rail />
        {projects.map((project, i) => {
          const right = i % 2 === 1;
          return (
            <MatterStop
              key={project.slug}
              as="article"
              id={project.slug}
              shape={project.shape}
              group="home"
              wide={{ x: right ? -0.235 : 0.235, y: -0.01, size: 0.35 }}
              narrow={{ x: 0, y: 0.17, size: 0.4 }}
              className={`panel ${right ? 'panel-right' : ''}`}
            >
              <div className="panel-inner">
                <div className="wrap">
                  <div className={`max-w-[34rem] ${right ? 'wide:ml-[57%]' : ''}`}>
                    <h3 className="display-l">{project.title}</h3>
                    <p className="lead mt-4 text-slate wide:mt-6">{project.description}</p>
                    <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-1.5 text-[0.98rem] font-medium wide:mt-7">
                      {project.features.map((feature) => (
                        <li key={feature}>{feature}</li>
                      ))}
                    </ul>
                    <p className="mt-5 wide:mt-8">
                      <Link to={`/projects?project=${project.slug}`} className="link font-semibold">
                        More about {project.title}
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            </MatterStop>
          );
        })}
      </section>

      <section className="above bg-white py-20 wide:py-32">
        <div className="wrap">
          <h2 className="display-m mb-10 max-w-[24em] wide:mb-14">
            Six services, one team. <span className="text-slate">See a little of each one at work below.</span>
          </h2>
          <ServiceTiles />
        </div>
      </section>

      <section className="above bg-white pb-20 wide:pb-36">
        <div className="wrap">
          <h2 className="display-m mb-10 max-w-[24em] wide:mb-14">
            Every compound starts with the right elements. <span className="text-slate">These are the ones we work with.</span>
          </h2>
          <div className="scene">
            <div className="scene-body">
              <ElementTable />
            </div>
          </div>
        </div>
      </section>

      <section className="above bg-white pb-24 wide:pb-44">
        <div className="wrap">
          <p className="read display-l max-w-[21em]">
            <span>{mission}</span>
          </p>
        </div>
      </section>

      <CallToAction />
    </>
  );
};

export default Home;
