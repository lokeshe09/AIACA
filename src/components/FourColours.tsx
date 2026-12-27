import MatterStop, { type Tone } from '../matter/MatterStop';
import type { ShapeId } from '../matter/shapes';

const stages: { tone: Tone; shape: ShapeId; title: string; text: string; size: number; small: number }[] = [
  {
    tone: 'black',
    shape: 'ore',
    title: 'Break it down',
    text: 'The black stage, nigredo, reduced everything to raw matter. We take your problem apart the same way, until it’s clear which data matters and what the machine has to decide.',
    size: 0.37,
    small: 0.38,
  },
  {
    tone: 'light',
    shape: 'lattice',
    title: 'Purify it',
    text: 'In the white stage, albedo, the impurities were washed out. We clean, label and line up your data, because a model is only as good as what it reads.',
    size: 0.35,
    small: 0.36,
  },
  {
    tone: 'gold',
    shape: 'layers',
    title: 'Let it learn',
    text: 'The yellow stage, citrinitas, was the first hint of gold. Your model trains, then sits an exam on cases it has never seen. If it’s only guessing, it goes back.',
    size: 0.34,
    small: 0.3,
  },
  {
    tone: 'red',
    shape: 'gem',
    title: 'Put it to work',
    text: 'Red, rubedo, meant the work was complete. Ours moves into your systems at this point, where we watch over it and keep improving it.',
    size: 0.4,
    small: 0.4,
  },
];

/** How we work, told in the four colours of the alchemists. */
/** `group` ties these four to the section that follows, so the gem can turn into gold. */
const FourColours = ({ group }: { group: string }) => (
  <section aria-labelledby="four-colours">
    <div data-tone="light" className="tone above py-24 wide:py-44">
      <div className="wrap">
        <h2 id="four-colours" className="display-xl max-w-[9.5em]">
          Alchemists worked in four colours. So do we.
        </h2>
        <p className="lead soft mt-6 max-w-[34rem] wide:mt-10">
          Black, white, yellow and red were the stages on the way to gold. Swap the metal for data, and it’s still a fair
          description of how good AI gets made.
        </p>
      </div>
    </div>
    <ol>
      {stages.map((stage) => (
        <li key={stage.shape}>
          <MatterStop
            as="div"
            shape={stage.shape}
            group={group}
            tone={stage.tone}
            wide={{ x: 0.235, y: 0, size: stage.size }}
            narrow={{ x: 0, y: 0.18, size: stage.small }}
            className="panel panel-left"
          >
            <div className="panel-inner">
              <div data-words className="wrap panel-text">
                <h3 className="display-xl">{stage.title}</h3>
                <div className="panel-body">
                  <p className="lead soft">{stage.text}</p>
                </div>
              </div>
            </div>
          </MatterStop>
        </li>
      ))}
    </ol>
  </section>
);

export default FourColours;
