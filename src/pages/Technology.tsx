import { Fragment, type CSSProperties } from 'react';
import CallToAction from '../components/CallToAction';
import Lab from '../components/Lab';
import PeriodicTable from '../components/PeriodicTable';
import Rise from '../components/Rise';
import { Link } from 'react-router-dom';
import { compounds, elements, families } from '../data/elements';

const bySymbol = new Map(elements.map((element) => [element.symbol, element]));

const Technology = () => {
  return (
    <>
      <section data-tone="black" className="tone above overflow-clip pb-14 pt-28 wide:pb-10 wide:pt-32">
        <div className="wrap wide:flex wide:items-end wide:justify-between wide:gap-16">
          <h1 className="display-xl max-w-[7em]"><Rise>The periodic table of AI.</Rise></h1>
          <p className="lead soft mt-6 max-w-[27rem] wide:mb-2 wide:mt-0">
            118 methods and tools, and we work with every one. Point at one to see what it’s for, or type a problem and
            watch which ones light up.
          </p>
        </div>
        <PeriodicTable />
        <details className="wrap glossary">
          <summary className="link font-semibold">Read all 118 as a list</summary>
          {families.map((family) => (
            <section key={family.id}>
              <h2 className="display-m">
                <Link to={`/services/${family.service}`}>{family.title}</Link>
              </h2>
              <dl className="methods">
                {elements
                  .filter((element) => element.family.id === family.id)
                  .map((element) => (
                    <div key={element.symbol}>
                      <dt>{element.name}</dt>
                      <dd className="soft">{element.use}</dd>
                    </div>
                  ))}
              </dl>
            </section>
          ))}
        </details>
      </section>

      <Lab />

      <section data-tone="light" className="tone above overflow-clip py-24 wide:py-40" aria-labelledby="compounds">
        <div className="wrap">
          <h2 id="compounds" className="display-xl max-w-[9em]">
            Alone, they’re ingredients.
          </h2>
          <p className="lead soft mt-6 max-w-[33rem] wide:mt-8">
            The work is in the mixing. Here are six compounds, each made from a few elements in the table above.
          </p>
          <ul className="compounds">
            {compounds.map((compound) => (
              <li key={compound.makes}>
                <p className="compound-formula">
                  {compound.of.map((symbol, i) => {
                    const element = bySymbol.get(symbol);
                    if (!element) return null;
                    return (
                      <Fragment key={symbol}>
                        {i > 0 && <span aria-hidden="true">+</span>}
                        <span
                          className="compound-element"
                          style={{ '--cell': element.family.color, '--cell-ink': element.family.ink, '--i': i - (compound.of.length - 1) / 2 } as CSSProperties}
                        >
                          <b aria-hidden="true">{symbol}</b>
                          <small>{element.name}</small>
                        </span>
                      </Fragment>
                    );
                  })}
                </p>
                <div>
                  <h3 className="display-m">{compound.makes}</h3>
                  <p className="soft mt-3 max-w-[32rem]">{compound.how}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CallToAction />
    </>
  );
};

export default Technology;
