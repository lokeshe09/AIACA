import { Link } from 'react-router-dom';
import { company, services, socialLinks } from '../data/content';
import { useOfficeClock } from '../lib/hours';

const pages = [
  { text: 'Services', to: '/services' },
  { text: 'Technology', to: '/technology' },
  { text: 'Students and research', to: '/students' },
  { text: 'About', to: '/about' },
  { text: 'Contact', to: '/contact' },
];

const item = 'inline-block py-1 text-white/75 transition-colors hover:text-white';

const Footer = () => {
  const clock = useOfficeClock();

  return (
    <footer data-tone="black" className="tone above">
      <div className="wrap">
        <div className="grid gap-12 border-t border-white/15 py-16 sm:grid-cols-2 wide:grid-cols-[1.7fr_1fr_1.4fr_1.4fr] wide:py-20">
          <div>
            <p className="title max-w-[15em]">
              {clock
                ? `It’s ${clock.time} in Hyderabad. ${clock.open ? 'We’re at our desks.' : 'We’re away from our desks, but messages wait up.'}`
                : 'In Hyderabad, Monday to Saturday.'}
            </p>
            <p className="mt-4">
              <a href={company.whatsapp} target="_blank" rel="noopener noreferrer" className="link font-semibold">
                Message us on WhatsApp
              </a>
            </p>
          </div>
          <nav aria-label="Pages">
            <h2 className="mb-3 font-semibold">Company</h2>
            <ul>
              {pages.map((page) => (
                <li key={page.to}>
                  <Link to={page.to} className={item}>
                    {page.text}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Services">
            <h2 className="mb-3 font-semibold">Services</h2>
            <ul>
              {services.map((service) => (
                <li key={service.slug}>
                  <Link to={`/services/${service.slug}`} className={item}>
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="mb-3 font-semibold">Get in touch</h2>
            <ul>
              <li>
                <a href={`mailto:${company.email}`} className={item}>
                  {company.email}
                </a>
              </li>
              <li>
                <a href={company.phoneLink} className={item}>
                  {company.phone}
                </a>
              </li>
              <li>
                <a href={company.map} target="_blank" rel="noopener noreferrer" className={item}>
                  {company.city}
                </a>
              </li>
            </ul>
            <ul className="mt-4 flex flex-wrap gap-x-5">
              {socialLinks.map((social) => (
                <li key={social.name}>
                  <a href={social.link} target="_blank" rel="noopener noreferrer" className={item}>
                    {social.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="pb-10 text-sm text-white/70">
          {`© 2024${clock ? ` to ${clock.year}` : ''} ${company.name}. All rights reserved.`}
        </p>
      </div>
    </footer>
  );
};

export default Footer;
