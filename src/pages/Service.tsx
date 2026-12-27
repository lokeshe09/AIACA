import { Fragment } from 'react';
import { Link, useParams } from 'react-router-dom';
import CallToAction from '../components/CallToAction';
import Questions from '../components/Questions';
import Rise from '../components/Rise';
import Split from '../components/Split';
import { services } from '../data/content';
import { elements } from '../data/elements';
import { pictures } from '../data/pictures';
import { servicePages } from '../data/servicePages';
import NotFound from './NotFound';

const Service = () => {
  const { slug } = useParams();
  const service = services.find((item) => item.slug === slug);
  if (service === undefined) return <NotFound />;

  const page = servicePages[service.slug];
  const { small, alt, focus, full } = pictures[service.slug];
  const methods = elements.filter((element) => element.family.service === service.slug);

  return (
    // The key starts each service afresh, so its opening plays again.
    <Fragment key={service.slug}>
      <Split
        tone="black"
        media={
          <>
            <img src={`/photos/${small}.webp`} width={960} height={640} decoding="async" alt={alt} style={{ objectPosition: focus }} {...{ fetchpriority: 'high' }} />
            {full && <p className="scene-credit">{full.credit}</p>}
          </>
        }
      >
        <nav aria-label="Breadcrumb" className="mb-6">
          <Link to="/services" className="link soft">
            All services
          </Link>
        </nav>
        <h1 className="display-l">
          <Rise>{page.headline}</Rise>
        </h1>
        <p className="lead soft mt-6 max-w-[30rem]">{service.description}</p>
        <p className="mt-8">
          <Link to={`/contact?service=${service.slug}`} className="btn btn-gold">
            Start a project
          </Link>
        </p>
      </Split>

      <section data-tone="light" className="tone above section" aria-labelledby="examples">
        <div className="wrap">
          <h2 id="examples" className="display-l max-w-[9em]">
            What it can do for you.
          </h2>
          <ul className="examples">
            {page.examples.map((example) => (
              <li key={example.title}>
                <h3 className="display-m">{example.title}</h3>
                <p className="lead soft mt-3 max-w-[31rem]">{example.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section data-tone="black" className="tone above section" aria-labelledby="methods">
        <div className="wrap">
          <h2 id="methods" className="display-l max-w-[9em]">
            What goes into it.
          </h2>
          <p className="lead soft mt-6 max-w-[30rem]">
            {methods.length} of the 118 methods in our{' '}
            <Link to="/technology" className="link">
              periodic table of AI
            </Link>
            .
          </p>
          <dl className="methods">
            {methods.map((method) => (
              <div key={method.symbol}>
                <dt>{method.name}</dt>
                <dd className="soft">{method.use}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section data-tone="paper" className="tone above section" aria-labelledby="skip">
        <div className="wrap grid gap-8 wide:grid-cols-2 wide:gap-16">
          <h2 id="skip" className="display-l max-w-[8em]">
            When you don’t need it.
          </h2>
          <p className="display-m max-w-[22em] self-end !leading-[1.25]">{page.skip}</p>
        </div>
      </section>

      <section data-tone="light" className="tone above section" aria-labelledby="questions">
        <div className="wrap">
          <div className="grid gap-10 wide:grid-cols-[1fr_1.5fr] wide:gap-16">
            <h2 id="questions" className="display-l">
              Good questions.
            </h2>
            <Questions items={page.questions} />
          </div>
          <nav aria-labelledby="related" className="mt-20 wide:mt-32">
            <h2 id="related" className="title">
              Often built together
            </h2>
            <ul className="mt-5">
              {page.related.map((other) => (
                <li key={other}>
                  <Link to={`/services/${other}`} className="link display-l inline-block py-1.5">
                    {services.find((item) => item.slug === other)?.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <CallToAction service={service.slug} />
    </Fragment>
  );
};

export default Service;
