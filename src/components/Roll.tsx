import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { services } from '../data/content';
import { pictures } from '../data/pictures';

/** Nine services, one at a time. Scrolling turns the list and changes the photograph. */
const Roll = () => {
  const box = useRef<HTMLElement>(null);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const travel = el.offsetHeight - window.innerHeight;
      const index = Math.floor((-el.getBoundingClientRect().top / travel) * services.length);
      setAt(Math.min(services.length - 1, Math.max(0, index)));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    // Listens only while the list is on the screen.
    const watcher = new IntersectionObserver(([entry]) => {
      read();
      if (entry.isIntersecting) window.addEventListener('scroll', onScroll, { passive: true });
      else window.removeEventListener('scroll', onScroll);
    });
    watcher.observe(el);
    return () => {
      watcher.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  /** Somebody using the Tab key should see the service they have reached. */
  const show = (index: number) => {
    const el = box.current;
    if (!el) return;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY + (travel * (index + 0.5)) / services.length,
      behavior: 'instant',
    });
  };

  return (
    <section ref={box} data-tone="black" className="tone above roll" aria-labelledby="everything">
      <div className="roll-stage">
        <h2 id="everything" className="sr-only">
          What we build
        </h2>
        <div className="roll-photos" aria-hidden="true">
          {services.map((service, i) => (
            <div key={service.slug} className={`roll-photo ${i <= at ? 'is-on' : ''}`}>
              <img
                src={`/photos/${pictures[service.slug].small}.webp`}
                style={{ objectPosition: pictures[service.slug].focus }}
                loading="lazy"
                decoding="async"
                alt=""
              />
            </div>
          ))}
        </div>
        <ul className="roll-list" style={{ '--at': at } as CSSProperties}>
          {services.map((service, i) => (
            <li key={service.slug} className={i === at ? 'is-on' : i < at ? 'is-past' : 'is-next'}>
              <h3>
                <Link
                  to={`/services/${service.slug}`}
                  onFocus={(event) => event.currentTarget.matches(':focus-visible') && show(i)}
                >
                  {service.title}
                </Link>
              </h3>
              <p>{service.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Roll;
