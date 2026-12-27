import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { elements, families, findElements, type Element, type FamilyId } from '../data/elements';
import { services } from '../data/content';
import { useInView } from '../lib/useInView';

type CellProps = {
  element: Element;
  active: boolean;
  dim: boolean;
  onPick: (element: Element) => void;
};

const Cell = memo(({ element, active, dim, onPick }: CellProps) => (
  <button
    type="button"
    data-n={element.number}
    tabIndex={active ? 0 : -1}
    aria-pressed={active}
    aria-label={`${element.name}, ${element.family.title}`}
    className={`cell ${dim ? 'is-dim' : ''}`}
    style={
      {
        gridArea: `${element.row} / ${element.column}`,
        '--cell': element.family.color,
        '--cell-ink': element.family.ink,
        '--wait': `${(element.number * 47) % 620}ms`,
        '--dx': element.column - 9.5,
        '--dy': element.row - 4,
      } as CSSProperties
    }
    onPointerEnter={(event) => event.pointerType === 'mouse' && onPick(element)}
    onClick={() => onPick(element)}
  >
    <span className="cell-number">{element.number}</span>
    <span className="cell-symbol">{element.symbol}</span>
    <span className="cell-name">{element.name}</span>
  </button>
));
Cell.displayName = 'Cell';

const steps: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

/** Every method and tool we work with, in the seats of the real periodic table. */
const PeriodicTable = () => {
  const [active, setActive] = useState(elements.find((element) => element.symbol === 'Ag') ?? elements[0]);
  const [query, setQuery] = useState('');
  const [family, setFamily] = useState<FamilyId | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  const found = useMemo(() => findElements(query), [query]);
  const searching = query.trim().length > 1;
  const lit = useMemo(() => {
    if (searching) return new Set(found.map((element) => element.number));
    if (family) return new Set(elements.filter((element) => element.family.id === family).map((element) => element.number));
    return null;
  }, [searching, found, family]);

  /** On phones the table is wider than the screen, so bring the cell into view. */
  const reveal = useCallback((element: Element) => {
    const scroller = grid.current?.parentElement;
    const place = grid.current?.querySelector<HTMLElement>(`[data-n="${element.number}"]`);
    if (!scroller || !place || scroller.scrollWidth <= scroller.clientWidth) return;
    scroller.scrollTo({ left: place.offsetLeft - (scroller.clientWidth - place.offsetWidth) / 2, behavior: 'smooth' });
  }, []);

  const pick = useCallback((element: Element) => {
    touched.current = true;
    setActive(element);
  }, []);

  const search = (text: string) => {
    touched.current = true;
    setQuery(text);
    setFamily(null);
    const [first] = findElements(text);
    if (!first) return;
    setActive(first);
    reveal(first);
  };

  const choose = (id: FamilyId) => {
    touched.current = true;
    setQuery('');
    const next = family === id ? null : id;
    setFamily(next);
    const first = elements.find((element) => element.family.id === next);
    if (!first) return;
    setActive(first);
    reveal(first);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    let [row, column] = [active.row, active.column];
    for (let i = 0; i < 18; i++) {
      row += step[0];
      column += step[1];
      const next = elements.find((element) => element.row === row && element.column === column);
      if (!next) continue;
      pick(next);
      grid.current?.querySelector<HTMLElement>(`[data-n="${next.number}"]`)?.focus();
      return;
    }
  };

  // Until somebody touches it, the table shows what is in it, one by one.
  const visible = useRef(false);
  const box = useInView<HTMLDivElement>((inView) => {
    visible.current = inView;
    if (inView) box.current?.classList.add('is-in');
  });
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      if (visible.current && !touched.current) setActive(elements[Math.floor(Math.random() * elements.length)]);
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  const service = services.find((item) => item.slug === active.family.service);

  return (
    <div ref={box} className="ptable">
      <div className="ptable-panel">
        <label className="ptable-search">
          <span className="sr-only">Describe your problem</span>
          <input
            type="search"
            value={query}
            onChange={(event) => search(event.target.value)}
            placeholder="Type a problem: invoices, fraud, machine breakdowns"
            autoComplete="off"
            enterKeyHint="search"
          />
          <span aria-live="polite" className="ptable-count">
            {searching && found.length > 0 && `${found.length} ${found.length === 1 ? 'fits' : 'fit'}`}
          </span>
        </label>
        {searching && !found.length ? (
          <p className="ptable-detail lead">
            <span>
              No match for that word, which doesn’t mean no.{' '}
              <Link to="/contact" className="link font-semibold">
                Tell us about it
              </Link>
              .
            </span>
          </p>
        ) : (
          <div className="ptable-detail">
            <span key={active.symbol} className="ptable-symbol" style={{ '--cell': active.family.color } as CSSProperties}>
              {active.symbol}
            </span>
            <div className="min-w-0">
              <p className="title">{active.name}</p>
              <p className="ptable-use">{active.use}</p>
              {service && (
                <p className="mt-1">
                  <Link to={`/services/${service.slug}`} className="link text-[0.95rem] font-semibold">
                    {service.title}
                  </Link>
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="ptable-scroll">
        <div ref={grid} role="group" aria-label="Periodic table of AI. Use the arrow keys to move." className={`ptable-grid ${lit ? 'is-filtered' : ''}`} onKeyDown={onKeyDown}>
          {elements.map((element) => (
            <Cell
              key={element.number}
              element={element}
              active={element === active}
              dim={lit !== null && !lit.has(element.number)}
              onPick={pick}
            />
          ))}
          <span className="cell-range" style={{ gridArea: '6 / 3' }}>
            57 to 71
          </span>
          <span className="cell-range" style={{ gridArea: '7 / 3' }}>
            89 to 103
          </span>
        </div>
      </div>

      <div role="group" aria-label="Show one family" className="ptable-families">
        {families.map((item) => (
          <button key={item.id} type="button" aria-pressed={family === item.id} onClick={() => choose(item.id)}>
            {item.title}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PeriodicTable;
