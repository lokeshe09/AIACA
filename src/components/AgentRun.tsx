import { useEffect, useState, type CSSProperties } from 'react';
import { useInView } from '../lib/useInView';

type Step = { who: string; does: string; finds: string; lang?: string };
type Answer = { label: string; step: Step };
type Job = { ask: string; steps: Step[]; question: string; answers: [Answer, Answer] };

const colors: Record<string, string> = {
  Reader: '#2743E3',
  Policy: '#7A3E9D',
  Stores: '#0B7D55',
  Planner: '#F6B01E',
  Writer: '#CF2F6E',
  Analyst: '#2743E3',
  Detective: '#D93A26',
  Engineer: '#1199AB',
  Listener: '#7A3E9D',
  Watcher: '#D93A26',
  Scheduler: '#CF2F6E',
};

const jobs: Job[] = [
  {
    ask: 'A customer’s new mixer arrived broken',
    steps: [
      { who: 'Reader', does: 'opens the email and the photo', finds: 'The jar is cracked. Order 4417, delivered nine days ago.' },
      { who: 'Policy', does: 'checks the rules on returns', finds: 'Inside thirty days, so it’s covered.' },
      { who: 'Stores', does: 'looks in the warehouse', finds: 'Three left in Hyderabad. One can leave today.' },
      { who: 'Planner', does: 'weighs up the options', finds: 'A new one costs less than a refund, and arrives tomorrow.' },
    ],
    question: 'Send a new mixer, free of charge?',
    answers: [
      {
        label: 'Yes, send it',
        step: { who: 'Writer', does: 'books the courier and replies in Telugu', finds: 'నమస్తే! మీ కొత్త మిక్సర్ రేపు మీ ఇంటికి వస్తుంది.', lang: 'te' },
      },
      {
        label: 'No, refund it',
        step: { who: 'Writer', does: 'issues the refund and says sorry', finds: '₹3,499 is on its way back to the card.' },
      },
    ],
  },
  {
    ask: 'Sales dropped on Saturday. Find out why',
    steps: [
      { who: 'Analyst', does: 'questions the sales database', finds: 'Down 31%, but only in the Vizag shop.' },
      { who: 'Detective', does: 'compares it with everything else that day', finds: 'Card payments stopped there between two and five.' },
      { who: 'Engineer', does: 'reads the payment machine’s log', finds: 'A software update failed at 1:58 PM.' },
      { who: 'Planner', does: 'looks at what happens next', finds: 'Two more shops get the same update tonight.' },
    ],
    question: 'Stop tonight’s update?',
    answers: [
      {
        label: 'Yes, stop it',
        step: { who: 'Engineer', does: 'pauses the update and reports the fault', finds: 'Both shops will open as normal tomorrow.' },
      },
      {
        label: 'No, let it run',
        step: { who: 'Engineer', does: 'lets it run and keeps watch', finds: 'If payments stop again, it will undo the update by itself.' },
      },
    ],
  },
  {
    ask: 'The packing machine keeps stopping',
    steps: [
      { who: 'Listener', does: 'goes through forty days of vibration', finds: 'One bearing has been getting louder for three weeks.' },
      { who: 'Watcher', does: 'checks the camera footage', finds: 'The belt drifts two millimetres before every stop.' },
      { who: 'Planner', does: 'works out how long it will last', finds: 'About six days before it fails for good.' },
      { who: 'Stores', does: 'looks for the spare part', finds: 'It’s on the shelf, second row.' },
    ],
    question: 'Repair it on Sunday, when the line is idle?',
    answers: [
      {
        label: 'Yes, Sunday',
        step: { who: 'Scheduler', does: 'books the technician and the part', finds: 'Sunday, 9 AM. No production lost.' },
      },
      {
        label: 'No, do it now',
        step: { who: 'Scheduler', does: 'calls the technician and warns the floor', finds: 'The line pauses at the end of this batch, for about two hours.' },
      },
    ],
  },
];

type LineProps = { step: Step; state: 'waiting' | 'working' | 'done' };

const Line = ({ step, state }: LineProps) => (
  <li className={`run-step is-${state}`} style={{ '--agent': colors[step.who] } as CSSProperties}>
    <p>
      <strong className="font-semibold">{step.who}</strong> <span className="soft">{step.does}</span>
    </p>
    <p className="run-find" lang={step.lang}>
      {step.finds}
    </p>
  </li>
);

/** A worked example of agents sharing a job, which waits for the visitor's decision. */
const AgentRun = () => {
  const [picked, setPicked] = useState(0);
  const [at, setAt] = useState(0);
  const [answer, setAnswer] = useState<0 | 1 | null>(null);
  const [finished, setFinished] = useState(false);
  const [visible, setVisible] = useState(false);
  const box = useInView<HTMLElement>(setVisible);

  const job = jobs[picked];
  const asking = at === job.steps.length;

  useEffect(() => {
    if (!visible) return;
    if (!asking) {
      const timer = window.setTimeout(() => setAt(at + 1), at === 0 ? 1500 : 1250);
      return () => window.clearTimeout(timer);
    }
    if (answer !== null && !finished) {
      const timer = window.setTimeout(() => setFinished(true), 1250);
      return () => window.clearTimeout(timer);
    }
  }, [visible, at, asking, answer, finished]);

  const start = (index: number) => {
    setPicked(index);
    setAt(0);
    setAnswer(null);
    setFinished(false);
  };

  return (
    <section ref={box} data-tone="light" className={`tone above run ${visible ? 'is-live' : ''}`} aria-labelledby="run-heading">
      <div className="wrap run-layout">
        <div>
          <h2 id="run-heading" className="display-l">
            Give them a job.
          </h2>
          <p className="lead soft mt-5 max-w-[27rem]">
            A team of agents, working through it in front of you. When it matters, they stop and ask.
          </p>
          <ul className="run-jobs">
            {jobs.map((item, i) => (
              <li key={item.ask}>
                <button type="button" aria-pressed={picked === i} onClick={() => start(i)}>
                  {item.ask}
                </button>
              </li>
            ))}
          </ul>
          <p className="soft mt-6 max-w-[27rem] text-[0.95rem]">
            This one is a scripted example. Yours would use your own tools, data and rules.
          </p>
        </div>

        <ol key={picked} aria-live="polite" className="run-thread">
          {job.steps.map((step, i) => (
            <Line key={step.who} step={step} state={i < at ? 'done' : i === at ? 'working' : 'waiting'} />
          ))}
          <li className={`run-step run-you ${asking ? 'is-done' : 'is-waiting'}`}>
            <p className="title">{job.question}</p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {job.answers.map((option, i) => (
                <button
                  key={option.label}
                  type="button"
                  disabled={!asking || answer !== null}
                  onClick={() => setAnswer(i as 0 | 1)}
                  className={`btn ${answer === i || (answer === null && i === 0) ? 'btn-solid' : 'btn-outline'} ${
                    answer !== null && answer !== i ? 'opacity-40' : ''
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </li>
          <Line
            key={`answer-${answer}`}
            step={job.answers[answer ?? 0].step}
            state={answer === null ? 'waiting' : finished ? 'done' : 'working'}
          />
        </ol>
      </div>
    </section>
  );
};

export default AgentRun;
