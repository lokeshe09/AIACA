import { Link, useSearchParams } from 'react-router-dom';
import CallToAction from '../components/CallToAction';
import ElementTable from '../components/ElementTable';
import { elementGroups, services } from '../data/content';
import { usePageMeta } from '../lib/usePageMeta';

const all = elementGroups.flatMap((group) => group.items);

const Technology = () => {
  usePageMeta(
    'Technology | AICRAFTALCHEMY',
    'The 24 technologies and methods behind our work, from deep learning and computer vision to MLOps and GPU computing.',
  );
  const [params, setParams] = useSearchParams();
  const element = all.find((item) => item.symbol === params.get('element')) ?? all[2];
  const service = services.find((item) => item.slug === element.service);

  return (
    <>
      <section data-tone="light" className="tone above pb-16 pt-32 wide:pb-32 wide:pt-40">
        <div className="wrap">
          <h1 className="display-xl max-w-[8em]">The elements we work with.</h1>
          <p className="lead soft mt-6 max-w-[31rem] wide:mt-8">
            Every compound starts with the right elements. These are our twenty-four. Pick one to see what it’s for.
          </p>
          <div className="mt-12 wide:mt-16">
            <ElementTable
              selected={element.symbol}
              onSelect={(symbol) => setParams({ element: symbol }, { replace: true, preventScrollReset: true })}
            />
          </div>

          <div
            aria-live="polite"
            className="sticky bottom-4 z-10 mt-8 grid gap-x-10 gap-y-1.5 rounded-2xl bg-prussian p-5 text-white shadow-[0_20px_40px_-18px_rgb(0_47_75/0.7)] wide:grid-cols-[1.1fr_1.7fr_1fr] wide:items-center wide:p-7"
          >
            <p className="title">{element.name}</p>
            <p>{element.use}</p>
            {service && (
              <p className="hidden wide:block">
                Part of{' '}
                <Link to={`/services#${service.slug}`} className="link font-semibold">
                  {service.title}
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

export default Technology;
