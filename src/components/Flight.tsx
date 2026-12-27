import type { CSSProperties, ReactNode } from 'react';
import { services } from '../data/content';
import { pictures } from '../data/pictures';

/** Where each photograph hangs: across, down (in percent of the screen) and how far away. */
const places = [
  [-37, -27, -150],
  [36, -30, -450],
  [40, 27, -250],
  [-32, 33, -750],
  [-46, 2, -1150],
  [47, -2, -1450],
  [-24, -42, -1800],
  [26, 42, -2100],
  [6, -48, -2450],
];

/** One photograph for each service, hanging in the dark. Scrolling flies between them. */
const Flight = ({ children }: { children: ReactNode }) => (
  <section data-tone="black" className="tone above flight">
    <div className="flight-stage">
      <div className="flight-space" aria-hidden="true">
        {services.map((service, i) => (
          <img
            key={service.slug}
            src={`/photos/${pictures[service.slug].small}.webp`}
            alt=""
            decoding="async"
            style={
              {
                objectPosition: pictures[service.slug].focus,
                '--x': `${places[i][0]}vw`,
                '--y': `${places[i][1]}svh`,
                '--z': `${places[i][2]}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="wrap flight-text">{children}</div>
    </div>
  </section>
);

export default Flight;
