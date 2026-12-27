import { Link, useSearchParams } from 'react-router-dom';
import MatterStop from '../matter/MatterStop';
import CallToAction from '../components/CallToAction';
import { projects } from '../data/content';
import { usePageMeta } from '../lib/usePageMeta';

const Projects = () => {
  usePageMeta(
    'Projects | AICRAFTALCHEMY',
    'AI Interaction Hub, DeepFake Guardian, PlantCare AI, TweetSense AI and DocChat AI: five AI products built by AICRAFTALCHEMY.',
  );
  const [params, setParams] = useSearchParams();
  const selected = projects.find((project) => project.slug === params.get('project')) ?? projects[0];

  return (
    <>
      <section className="wrap grid items-start pb-20 pt-24 wide:min-h-[100svh] wide:grid-cols-2 wide:gap-10 wide:pb-28 wide:pt-36">
        <MatterStop
          as="div"
          shape={selected.shape}
          group="projects"
          fit="box"
          wide={{ x: 0, y: 0, size: 0.44 }}
          narrow={{ x: 0, y: 0, size: 0.44 }}
          className="matter-box wide:order-2"
        />
        <div className="above mt-4 wide:mt-0">
          <h1 className="lead font-semibold text-slate">What we’ve built</h1>
          <ul className="mt-4 wide:mt-6">
            {projects.map((project) => {
              const open = project === selected;
              return (
                <li key={project.slug} className="border-b border-line">
                  <h2>
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`about-${project.slug}`}
                      onClick={() => setParams({ project: project.slug }, { replace: true, preventScrollReset: true })}
                      className={`display-m w-full py-4 text-left transition-colors ${
                        open ? 'text-ink' : 'text-[#5B7283] hover:text-ink'
                      }`}
                    >
                      {project.title}
                    </button>
                  </h2>
                  <div id={`about-${project.slug}`} className={`fold ${open ? 'is-open' : ''}`}>
                    <div>
                      <p className="lead max-w-[32rem] text-slate">{project.description}</p>
                      <ul className="mt-5 grid max-w-[32rem] gap-x-6 gap-y-1.5 font-medium sm:grid-cols-2">
                        {project.features.map((feature) => (
                          <li key={feature}>{feature}</li>
                        ))}
                      </ul>
                      <ul className="mt-5 flex flex-wrap gap-2 pb-7" aria-label="Fields">
                        {project.tags.map((tag) => (
                          <li key={tag} className="rounded-md bg-chalk px-3 py-1.5 text-[0.95rem]">
                            {tag}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-8 text-slate">
            Need something similar?{' '}
            <Link to="/contact" className="link font-semibold text-ink">
              Tell us about it
            </Link>
          </p>
        </div>
      </section>
      <CallToAction />
    </>
  );
};

export default Projects;
