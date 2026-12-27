import { Link } from 'react-router-dom';
import { elementGroups, type Element, type ElementGroup } from '../data/content';

const tones: Record<ElementGroup['tone'], string> = {
  ultramarine: 'bg-ultramarine text-white',
  malachite: 'bg-malachite text-white',
  madder: 'bg-madder text-white',
  orpiment: 'bg-orpiment text-ink',
};

const Face = ({ element }: { element: Element }) => (
  <>
    <span className="text-[1.9rem] font-semibold leading-none tracking-[-0.03em] wide:text-[2.6rem]">{element.symbol}</span>
    <span className="text-[0.8rem] font-medium leading-tight wide:text-[0.92rem]">{element.name}</span>
  </>
);

type Props = { selected?: string; onSelect?: (symbol: string) => void };

/** Our technologies as a periodic table: one row per family. */
const ElementTable = ({ selected, onSelect }: Props) => (
  <div className="space-y-6 wide:space-y-3">
    {elementGroups.map((group) => (
      <section key={group.title} aria-label={group.title} className="wide:grid wide:grid-cols-[9.5rem_1fr] wide:gap-5">
        <h3 className="mb-2.5 text-[1.05rem] font-semibold leading-snug wide:mb-0 wide:self-center">{group.title}</h3>
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6 wide:gap-3">
          {group.items.map((element) => (
            <li key={element.symbol}>
              {onSelect ? (
                <button
                  type="button"
                  aria-pressed={selected === element.symbol}
                  onClick={() => onSelect(element.symbol)}
                  className={`element w-full ${tones[group.tone]}`}
                >
                  <Face element={element} />
                </button>
              ) : (
                <Link to={`/skills?element=${element.symbol}`} className={`element ${tones[group.tone]}`}>
                  <Face element={element} />
                </Link>
              )}
            </li>
          ))}
        </ul>
      </section>
    ))}
  </div>
);

export default ElementTable;
