import { Link } from 'react-router-dom';
import { company, services, socialLinks } from '../data/content';
import Logo from './Logo';

const pages = [
  { text: 'Projects', to: '/projects' },
  { text: 'Services', to: '/services' },
  { text: 'Skills', to: '/skills' },
  { text: 'About', to: '/about' },
  { text: 'Contact', to: '/contact' },
];

const item = 'inline-block py-1 text-white/75 transition-colors hover:text-white';

const Footer = () => (
  <footer className="on-dark above bg-prussian text-white">
    <div className="wrap">
      <div className="grid gap-12 border-t border-white/15 py-16 sm:grid-cols-2 wide:grid-cols-[2fr_1fr_1.4fr_1.4fr]">
        <div>
          <Link to="/" aria-label="AICRAFTALCHEMY, home" className="inline-block">
            <Logo />
          </Link>
          <p className="mt-5 max-w-[19rem] text-white/75">{company.tagline}</p>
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
                <Link to={`/services#${service.slug}`} className={item}>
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
      <p className="pb-10 text-sm text-white/60">
        © 2024 to {new Date().getFullYear()} {company.name}. All rights reserved.
      </p>
    </div>
  </footer>
);

export default Footer;
