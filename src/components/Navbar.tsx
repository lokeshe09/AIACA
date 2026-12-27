import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';

const links = [
  { label: 'Projects', to: '/projects' },
  { label: 'Services', to: '/services' },
  { label: 'Skills', to: '/skills' },
  { label: 'About', to: '/about' },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { key } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [key]);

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
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-200 ${
        open ? 'bg-white' : scrolled ? 'bg-white shadow-[0_1px_0_#D5DEE3]' : 'bg-white/0'
      }`}
    >
      <div className="wrap flex h-[4.5rem] items-center justify-between">
        <Link to="/" aria-label="AICRAFTALCHEMY, home">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 wide:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `py-2 font-medium transition-colors hover:text-ultramarine ${isActive ? 'text-ultramarine' : 'text-ink'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Link to="/contact" className="btn btn-ink ml-2 !min-h-[2.65rem] !px-4">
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
          className="menu-in flex h-[calc(100dvh-4.5rem)] flex-col justify-between overflow-y-auto bg-white px-5 pb-8 pt-6 wide:hidden"
        >
          <ul className="space-y-1">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  className={({ isActive }) => `display-l block py-2 ${isActive ? 'text-ultramarine' : 'text-ink'}`}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <Link to="/contact" className="btn btn-ink mt-10 w-full">
            Start a project
          </Link>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
