import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { company } from '../data/content';
import { pageAt } from '../data/pages';

const links = [
  { label: 'Services', to: '/services' },
  { label: 'Technology', to: '/technology' },
  { label: 'Students', to: '/students' },
  { label: 'About', to: '/about' },
];

const BAR_COLORS: Record<string, string> = {
  black: '#000000',
  clear: '#000000',
  paper: '#F4F4F4',
  gold: '#F6B01E',
};

/**
 * Finds the section under the menu bar, so the bar can take on its colours.
 * Sections announce themselves with a data-tone attribute.
 */
const useToneBelow = (page: string) => {
  const [tone, setTone] = useState<string>(pageAt(page).tone);

  useEffect(() => {
    const under = new Set<Element>();
    const sections = [...document.querySelectorAll('[data-tone]:not(header)')];
    const read = () => {
      // Pages slide over one another, so the last one in the document is on top.
      const top = sections.filter((el) => under.has(el)).pop();
      if (top) setTone(top.getAttribute('data-tone') ?? 'light');
    };
    const crossing = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          under.delete(entry.target);
          if (entry.isIntersecting) under.add(entry.target);
        });
        read();
      },
      { rootMargin: '-4% 0px -95.5% 0px' },
    );
    const changing = new MutationObserver(read);
    sections.forEach((el) => {
      crossing.observe(el);
      changing.observe(el, { attributes: true, attributeFilter: ['data-tone'] });
    });
    return () => {
      crossing.disconnect();
      changing.disconnect();
    };
  }, [page]);

  return tone;
};

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { key, pathname } = useLocation();
  const tone = useToneBelow(pathname);

  useEffect(() => setOpen(false), [key]);

  // Phone browsers tint their own bars with this colour.
  useEffect(() => {
    const color = BAR_COLORS[tone] ?? '#ffffff';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', open ? '#ffffff' : color);
  }, [tone, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const desktop = window.matchMedia('(min-width: 900px)');
    const onDesktop = () => setOpen(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onDesktop);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onDesktop);
    };
  }, [open]);

  return (
    <header data-tone={open ? 'light' : tone} className={`menu-bar ${open ? 'is-open' : ''}`}>
      <div className="wrap flex h-[4.5rem] items-center justify-between">
        <Link to="/" className="text-[1.05rem] font-bold tracking-[-0.01em] [font-stretch:118%]">
          {company.name}
          <span className="sr-only">, home</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-9 wide:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className="menu-link">
              {link.label}
            </NavLink>
          ))}
          <Link to="/contact" className="btn btn-solid !min-h-[2.65rem] !px-4">
            Start a project
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="-mr-2.5 grid h-11 w-11 place-items-center wide:hidden"
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {open && (
        <nav
          id="menu"
          aria-label="Main"
          className="menu-in flex h-[calc(100dvh-4.5rem)] flex-col justify-between overflow-y-auto bg-white px-5 pb-8 pt-4 text-ink wide:hidden"
        >
          <ul>
            {links.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} className={({ isActive }) => `display-l block py-2 ${isActive ? 'underline decoration-orpiment decoration-4 underline-offset-8' : ''}`}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <Link to="/contact" className="btn btn-solid mt-8 w-full">
            Start a project
          </Link>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
