import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { services } from '../data/content';
import { pictures } from '../data/pictures';

/** All nine services on one long strip that scrolling pulls sideways. */
const Reel = () => {
  const box = useRef<HTMLElement>(null);

  /** Somebody using the Tab key should see the panel they have reached. */
  const show = (index: number) => {
    const el = box.current;
    if (!el || el.offsetHeight < window.innerHeight * 2) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (travel * index) / (services.length + 1), behavior: 'instant' });
  };

  return (
    <section ref={box} data-tone="light" className="tone above reel" aria-labelledby="everything">
      <div className="reel-stage">
        <div className="reel-track">
          <div className="reel-panel reel-intro">
            <h2 id="everything" className="display-hero">
              Everything AI can do. One team.
            </h2>
          </div>
          {services.map((service, i) => (
            <article key={service.slug} className="reel-panel reel-service">
              <div className="reel-picture">
                <img
                  src={`/photos/${pictures[service.slug].small}.webp`}
                  style={{ objectPosition: pictures[service.slug].focus }}
                  loading="lazy"
                  decoding="async"
                  alt=""
                />
              </div>
              <div>
                <h3 className="display-l">{service.title}</h3>
                <ul className="features">
                  {service.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <p className="mt-7">
                  <Link
                    to={`/services#${service.slug}`}
                    className="link font-semibold"
                    onFocus={(event) => event.currentTarget.matches(':focus-visible') && show(i + 1)}
                  >
                    More about {service.title.replace(/^(?!AI)./, (c) => c.toLowerCase())}
                  </Link>
                </p>
              </div>
            </article>
          ))}
          <div className="reel-panel">
            <p className="display-xl">And 118 ways to do it.</p>
            <p className="mt-7">
              <Link
                to="/technology"
                className="btn btn-solid"
                onFocus={(event) => event.currentTarget.matches(':focus-visible') && show(services.length + 1)}
              >
                See the periodic table of AI
              </Link>
            </p>
          </div>
        </div>
        <div className="reel-progress" aria-hidden="true" />
      </div>
    </section>
  );
};

export default Reel;
