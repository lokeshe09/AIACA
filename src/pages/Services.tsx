import { Link } from 'react-router-dom';
import CallToAction from '../components/CallToAction';
import Photo from '../components/Photo';
import { services } from '../data/content';
import { pictures } from '../data/pictures';
import Rise from '../components/Rise';
import { usePageMeta } from '../lib/usePageMeta';

const Services = () => {
  usePageMeta(
    'Services | AICRAFTALCHEMY',
    'AI agents, generative AI, language and voice, computer vision, machine learning, robotics, software, infrastructure and AI security from AICRAFTALCHEMY.',
  );

  return (
    <>
      <section data-tone="black" className="tone above page-full">
        <div className="wrap">
          <h1 className="display-hero max-w-[8em]"><Rise>All of AI, from one team.</Rise></h1>
          <p className="lead soft mt-6 max-w-[31rem] wide:mt-8">
            Nine services. Take one, or put them together into a complete solution.
          </p>
        </div>
      </section>

      {services.map((service) => {
        const { small, full, alt, focus } = pictures[service.slug];
        return (
          <section key={service.slug} id={service.slug} data-tone="light" className="tone above service">
            {full && (
              <figure className="service-photo">
                <Photo name={full.file} alt={alt} focus={focus} sizes="max(100vw, 150vh)" />
                <figcaption className="scene-credit">{full.credit}</figcaption>
              </figure>
            )}
            <div className="wrap service-text">
              <div>
                <h2 className="display-l">
                  <Rise>{service.title}</Rise>
                </h2>
                {!full && (
                  <div className="service-picture">
                    <img src={`/photos/${small}.webp`} width={960} height={640} loading="lazy" decoding="async" alt={alt} />
                  </div>
                )}
              </div>
              <div>
                <p className="lead">{service.description}</p>
                <ul className="features">
                  {service.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <p className="mt-8">
                  <Link to={`/contact?service=${service.slug}`} className="btn btn-solid">
                    Ask about {service.title.replace(/^(?!AI)./, (c) => c.toLowerCase())}
                  </Link>
                </p>
              </div>
            </div>
          </section>
        );
      })}

      <CallToAction />
    </>
  );
};

export default Services;
