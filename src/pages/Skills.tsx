import { Link, useSearchParams } from 'react-router-dom';
import CallToAction from '../components/CallToAction';
import ElementTable from '../components/ElementTable';
import { elementGroups, projects, services } from '../data/content';
import { usePageMeta } from '../lib/usePageMeta';

const all = elementGroups.flatMap((group) => group.items);

const Skills = () => {
  usePageMeta(
    'Skills | AICRAFTALCHEMY',
    'The 24 technologies and capabilities behind our work, from deep learning and computer vision to MLOps and GPU computing.',
  );
  const [params, setParams] = useSearchParams();
  const element = all.find((item) => item.symbol === params.get('element')) ?? all[2];
  const usedIn = projects.filter((project) => element.projects?.includes(project.slug));
  const partOf = services.filter((service) => element.services?.includes(service.slug));

  return (
    <>
      <section className="above bg-white pb-16 pt-32 wide:pb-28 wide:pt-40">
        <div className="wrap">
          <h1 className="display-xl max-w-[8em]">The elements we work with.</h1>
          <p className="lead mt-6 max-w-[33rem] text-slate wide:mt-8">
            Twenty-four technologies and capabilities in four families. Choose one to see where we use it.
          </p>
          <div className="mt-12 wide:mt-16">
            <ElementTable
              selected={element.symbol}
              onSelect={(symbol) => setParams({ element: symbol }, { replace: true, preventScrollReset: true })}
            />
          </div>

          <div
            aria-live="polite"
            className="on-dark sticky bottom-4 z-10 mt-8 grid gap-x-10 gap-y-2 rounded-2xl bg-prussian p-5 text-white shadow-[0_20px_40px_-18px_rgb(0_47_75/0.7)] wide:grid-cols-[1.1fr_1.5fr_1.2fr] wide:items-center wide:p-7"
          >
            <p className="title">{element.name}</p>
            <p>
              {usedIn.length > 0 ? 'Used in ' : 'Not in a public project yet'}
              {usedIn.map((project, i) => (
                <span key={project.slug}>
                  {i > 0 && ' and '}
                  <Link to={`/projects?project=${project.slug}`} className="link font-semibold">
                    {project.title}
                  </Link>
                </span>
              ))}
            </p>
            {partOf.length > 0 && (
              <p className="hidden wide:block">
                Part of{' '}
                <Link to={`/services#${partOf[0].slug}`} className="link font-semibold">
                  {partOf[0].title}
                </Link>
              </p>
            )}
          </div>
        </div>
      </section>
      <CallToAction />
    </>
  );
};

export default Skills;
