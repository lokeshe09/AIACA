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
  const element = all.find((item) => item.symbol === params.get('element'));
  const service = services.find((item) => item.slug === element?.service);

  return (
    <>
      <section data-tone="light" className="tone above pb-16 pt-28 wide:pb-32 wide:pt-32">
        <div className="wrap">
          <div className="wide:flex wide:items-end wide:justify-between wide:gap-16">
            <h1 className="display-xl max-w-[8em]">The elements we work with.</h1>
            <p className="lead soft mt-6 max-w-[27rem] wide:mb-2 wide:mt-0">
              Every compound starts with the right elements. These are our twenty-four. Pick one to see what it’s for.
            </p>
          </div>
          <div className="mt-10 wide:mt-14">
            <ElementTable
              selected={element?.symbol}
              onSelect={(symbol) => setParams({ element: symbol }, { replace: true, preventScrollReset: true })}
            />
          </div>

          <div aria-live="polite" className="sticky bottom-4 z-10">
            {element && (
              <div className="detail-in mt-8 grid gap-x-10 gap-y-1.5 rounded-2xl bg-prussian p-5 text-white shadow-[0_20px_40px_-18px_rgb(0_47_75/0.7)] wide:grid-cols-[1.1fr_1.7fr_1fr] wide:items-center wide:p-7">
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
            )}
          </div>
        </div>
      </section>
      <CallToAction />
    </>
  );
};

export default Technology;
