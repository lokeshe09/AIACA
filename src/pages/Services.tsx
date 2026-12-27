import { Link } from 'react-router-dom';
import CallToAction from '../components/CallToAction';
import { services } from '../data/content';
import { usePageMeta } from '../lib/usePageMeta';

const photos: Record<string, { file: string; alt: string; credit: string; focus: string }> = {
  'machine-learning': { file: 'delhi', alt: 'Delhi at night from directly above', credit: 'Delhi at night. Photo: NASA/Don Pettit', focus: '50% 50%' },
  robotics: { file: 'robonaut', alt: 'The gold visor of a humanoid robot', credit: 'Robonaut 2. Photo: NASA/Keegan Barber', focus: '64% 30%' },
  'ai-infrastructure': { file: 'sierra', alt: 'An aisle between rows of supercomputer cabinets', credit: 'Sierra supercomputer. Photo: US Department of Energy', focus: '50% 55%' },
  'ai-security': { file: 'discover', alt: 'Supercomputer racks glowing blue', credit: 'Discover supercomputer. Photo: NASA/Bill Hrybyk', focus: '50% 45%' },
};

const Services = () => {
  usePageMeta(
    'Services | AICRAFTALCHEMY',
    'AI agents, generative AI, language and voice, computer vision, machine learning, robotics, software, infrastructure and AI security from AICRAFTALCHEMY.',
  );

  return (
    <>
      <section data-tone="black" className="tone above closing">
        <div className="wrap">
          <h1 className="display-hero max-w-[8em]">All of AI, from one team.</h1>
          <p className="lead soft mt-6 max-w-[31rem] wide:mt-8">
            Nine services. Take one, or put them together into a complete solution.
          </p>
        </div>
      </section>

      {services.map((service) => {
        const photo = photos[service.slug];
        return (
          <section key={service.slug} id={service.slug} data-tone="light" className="tone above service">
            {photo && (
              <figure className="service-photo">
                <img
                  src={`/photos/${photo.file}-1600.webp`}
                  srcSet={[960, 1600, 2560].map((width) => `/photos/${photo.file}-${width}.webp ${width}w`).join(', ')}
                  sizes="100vw"
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: photo.focus }}
                />
                <figcaption className="scene-credit">{photo.credit}</figcaption>
              </figure>
            )}
            <div className="wrap service-text">
              <h2 className="display-l">{service.title}</h2>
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
