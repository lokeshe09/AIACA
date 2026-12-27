import { useRef } from 'react';
import { useLocation } from 'react-router-dom';

/** Lifts off each new page. The first page has an entrance of its own. */
const Curtain = () => {
  const { pathname } = useLocation();
  const first = useRef(pathname);
  const moved = useRef(false);
  if (pathname !== first.current) moved.current = true;
  return moved.current ? <div key={pathname} className="curtain" aria-hidden="true" /> : null;
};

export default Curtain;
